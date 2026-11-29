import { NextResponse } from 'next/server';
import { verifyAdminPasscode } from '@/lib/adminAuth';
import {
  deleteLead,
  getStorageMode,
  LeadStatus,
  listLeads,
  updateLead,
} from '@/lib/leadStore';

const VALID_STATUSES = new Set<LeadStatus>(['new', 'contacted', 'hot', 'archived']);

export async function GET(request: Request) {
  const passcode = request.headers.get('x-admin-passcode');
  const auth = verifyAdminPasscode(passcode);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const leads = await listLeads();
    return NextResponse.json({
      leads,
      storageMode: getStorageMode(),
    });
  } catch (err) {
    console.error('[ADMIN_LEADS_GET_ERROR]', err);
    return NextResponse.json(
      { error: 'Failed to load leads from storage.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const passcode = request.headers.get('x-admin-passcode');
  const auth = verifyAdminPasscode(passcode);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { id?: string; status?: LeadStatus; agentNotes?: string };
  try {
    body = (await request.json()) as {
      id?: string;
      status?: LeadStatus;
      agentNotes?: string;
    };
  } catch {
    return NextResponse.json({ error: 'Invalid request JSON.' }, { status: 400 });
  }

  const id = typeof body.id === 'string' ? body.id.trim() : '';
  if (!id) {
    return NextResponse.json({ error: 'Missing lead id.' }, { status: 400 });
  }

  const status =
    body.status && VALID_STATUSES.has(body.status) ? body.status : undefined;
  const agentNotes =
    typeof body.agentNotes === 'string' ? body.agentNotes.slice(0, 2000) : undefined;

  try {
    const updated = await updateLead({ id, status, agentNotes });
    if (!updated) {
      return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
    }
    return NextResponse.json({ lead: updated });
  } catch (err) {
    console.error('[ADMIN_LEADS_PATCH_ERROR]', err);
    return NextResponse.json({ error: 'Failed to update lead.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const passcode = request.headers.get('x-admin-passcode');
  const auth = verifyAdminPasscode(passcode);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  let body: { id?: string };
  try {
    body = (await request.json()) as { id?: string };
  } catch {
    return NextResponse.json({ error: 'Invalid request JSON.' }, { status: 400 });
  }

  const id = typeof body.id === 'string' ? body.id.trim() : '';
  if (!id) {
    return NextResponse.json({ error: 'Missing lead id.' }, { status: 400 });
  }

  try {
    const deleted = await deleteLead(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Lead not found.' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[ADMIN_LEADS_DELETE_ERROR]', err);
    return NextResponse.json({ error: 'Failed to delete lead.' }, { status: 500 });
  }
}
