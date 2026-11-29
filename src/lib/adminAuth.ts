export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function verifyAdminPasscode(
  passcode: unknown
): { ok: true } | { ok: false; status: number; error: string } {
  const configured =
    process.env.ADMIN_DASHBOARD_PASSWORD || process.env.ADMIN_CMA_PASSWORD;

  if (process.env.NODE_ENV === 'production') {
    if (!configured) {
      return {
        ok: false,
        status: 503,
        error: 'ADMIN_DASHBOARD_PASSWORD is not configured on the server.',
      };
    }
    if (String(passcode ?? '') !== configured) {
      return {
        ok: false,
        status: 401,
        error: '管理密码错误 / Invalid admin passcode.',
      };
    }
    return { ok: true };
  }

  const expected = configured || 'jaycma2026';
  if (String(passcode ?? '') !== expected) {
    return {
      ok: false,
      status: 401,
      error:
        '管理密码错误（本地默认测试密码：jaycma2026） / Invalid admin passcode.',
    };
  }
  return { ok: true };
}
