import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import type { AutomatedValuationReport } from '@/lib/valuationEngine';

export type LeadStatus = 'new' | 'contacted' | 'hot' | 'archived';

export interface LeadRecord {
  id: string;
  createdAt: string;
  source: string;
  language: 'zh' | 'en';
  status: LeadStatus;
  name: string;
  email: string;
  phone: string;
  wechat: string;
  preferredTime: string;
  notes: string;
  agentNotes: string;
  context: Record<string, string | number | boolean | undefined>;
  valuation?: AutomatedValuationReport | null;
}

type CreateLeadInput = Omit<LeadRecord, 'id' | 'createdAt' | 'status' | 'agentNotes'>;

interface SupabaseLeadRow {
  id: string;
  created_at: string;
  source: string;
  language: string;
  status: string;
  name: string;
  email: string;
  phone: string;
  wechat: string;
  preferred_time: string;
  notes: string;
  agent_notes: string;
  context: Record<string, string | number | boolean | undefined> | null;
  valuation: AutomatedValuationReport | null;
}

const LOCAL_STORE_PATH = path.join(process.cwd(), '.local-leads.json');

export function getStorageMode(): 'supabase' | 'local-file' {
  return process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY
    ? 'supabase'
    : 'local-file';
}

function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/rest\/v1$/i, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return { url, key };
}

function buildSupabaseHeaders(
  key: string,
  extra: Record<string, string> = {}
): Record<string, string> {
  const isLegacyJwt = !key.startsWith('sb_secret_') && key.split('.').length === 3;
  return {
    apikey: key,
    ...(isLegacyJwt ? { Authorization: `Bearer ${key}` } : {}),
    ...extra,
  };
}

function fromSupabaseRow(row: SupabaseLeadRow): LeadRecord {
  const status: LeadStatus =
    row.status === 'contacted' || row.status === 'hot' || row.status === 'archived'
      ? row.status
      : 'new';

  return {
    id: row.id,
    createdAt: row.created_at,
    source: row.source,
    language: row.language === 'en' ? 'en' : 'zh',
    status,
    name: row.name || '',
    email: row.email || '',
    phone: row.phone || '',
    wechat: row.wechat || '',
    preferredTime: row.preferred_time || '',
    notes: row.notes || '',
    agentNotes: row.agent_notes || '',
    context: row.context || {},
    valuation: row.valuation || null,
  };
}

async function readLocalLeads(): Promise<LeadRecord[]> {
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LeadRecord[]) : [];
  } catch {
    return [];
  }
}

async function writeLocalLeads(leads: LeadRecord[]): Promise<void> {
  await fs.writeFile(LOCAL_STORE_PATH, JSON.stringify(leads, null, 2), 'utf-8');
}

export async function createLead(input: CreateLeadInput): Promise<LeadRecord> {
  const now = new Date().toISOString();
  const mode = getStorageMode();

  if (mode === 'supabase') {
    const { url, key } = getSupabaseConfig();
    const response = await fetch(`${url}/rest/v1/leads`, {
      method: 'POST',
      headers: buildSupabaseHeaders(key, {
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      }),
      body: JSON.stringify({
        source: input.source,
        language: input.language,
        status: 'new',
        name: input.name,
        email: input.email,
        phone: input.phone,
        wechat: input.wechat,
        preferred_time: input.preferredTime,
        notes: input.notes,
        agent_notes: '',
        context: input.context,
        valuation: input.valuation || null,
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Supabase insert failed (${response.status}): ${errText}`);
    }

    const rows = (await response.json()) as SupabaseLeadRow[];
    if (rows[0]) {
      return fromSupabaseRow(rows[0]);
    }
  }

  const record: LeadRecord = {
    id: crypto.randomUUID(),
    createdAt: now,
    status: 'new',
    agentNotes: '',
    ...input,
  };

  const leads = await readLocalLeads();
  leads.unshift(record);
  await writeLocalLeads(leads);
  return record;
}

export async function listLeads(): Promise<LeadRecord[]> {
  if (getStorageMode() === 'supabase') {
    const { url, key } = getSupabaseConfig();
    const response = await fetch(
      `${url}/rest/v1/leads?select=*&order=created_at.desc&limit=500`,
      {
        method: 'GET',
        headers: buildSupabaseHeaders(key),
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Supabase select failed (${response.status}): ${errText}`);
    }

    const rows = (await response.json()) as SupabaseLeadRow[];
    return rows.map(fromSupabaseRow);
  }

  const leads = await readLocalLeads();
  return leads.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

export async function updateLead(params: {
  id: string;
  status?: LeadStatus;
  agentNotes?: string;
}): Promise<LeadRecord | null> {
  if (getStorageMode() === 'supabase') {
    const { url, key } = getSupabaseConfig();
    const patchBody: Record<string, unknown> = {};
    if (params.status) patchBody.status = params.status;
    if (typeof params.agentNotes === 'string') patchBody.agent_notes = params.agentNotes;

    const response = await fetch(
      `${url}/rest/v1/leads?id=eq.${encodeURIComponent(params.id)}`,
      {
        method: 'PATCH',
        headers: buildSupabaseHeaders(key, {
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        }),
        body: JSON.stringify(patchBody),
      }
    );

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Supabase update failed (${response.status}): ${errText}`);
    }

    const rows = (await response.json()) as SupabaseLeadRow[];
    return rows[0] ? fromSupabaseRow(rows[0]) : null;
  }

  const leads = await readLocalLeads();
  const idx = leads.findIndex((item) => item.id === params.id);
  if (idx === -1) return null;

  const updated: LeadRecord = {
    ...leads[idx],
    ...(params.status ? { status: params.status } : {}),
    ...(typeof params.agentNotes === 'string' ? { agentNotes: params.agentNotes } : {}),
  };
  leads[idx] = updated;
  await writeLocalLeads(leads);
  return updated;
}

export async function deleteLead(id: string): Promise<boolean> {
  if (getStorageMode() === 'supabase') {
    const { url, key } = getSupabaseConfig();
    const response = await fetch(
      `${url}/rest/v1/leads?id=eq.${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        headers: buildSupabaseHeaders(key),
      }
    );

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(`Supabase delete failed (${response.status}): ${errText}`);
    }

    return true;
  }

  const leads = await readLocalLeads();
  const next = leads.filter((item) => item.id !== id);
  if (next.length === leads.length) return false;
  await writeLocalLeads(next);
  return true;
}
