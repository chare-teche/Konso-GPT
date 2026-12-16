export async function api(base: string, path: string, init: RequestInit = {}, token?: string) {
  const headers: Record<string, string> = { ...((init.headers as Record<string, string>) || {}) };
  if (!(init.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const r = await fetch(base.replace(/\/$/, '') + path, { ...init, headers });
  const text = await r.text();
  let j: any = null; try { j = JSON.parse(text); } catch { /* not json */ }
  if (!r.ok) throw new Error(j?.detail ? (typeof j.detail === 'string' ? j.detail : JSON.stringify(j.detail)) : `HTTP ${r.status}`);
  return j;
}
