import { todayKey } from './rewards';

export function exportProgress(): void {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith('mom_')) {
      const v = localStorage.getItem(k);
      if (v !== null) data[k] = v;
    }
  }
  const payload = JSON.stringify({ app: 'cozy-garden', version: 1, data }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `uyutny-sad-${todayKey()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function importProgress(text: string): boolean {
  try {
    const p = JSON.parse(text);
    if (!p || p.app !== 'cozy-garden' || typeof p.data !== 'object' || p.data === null) return false;
    const entries = Object.entries(p.data as Record<string, unknown>).filter(
      ([k, v]) => k.startsWith('mom_') && typeof v === 'string'
    );
    if (entries.length === 0) return false;
    for (const [k, v] of entries) {
      localStorage.setItem(k, v as string);
    }
    return true;
  } catch {
    return false;
  }
}
