// Darstellung (Hell/Dunkel/Automatisch + Farbthema). Läuft im <head>, damit beim Start nichts aufblitzt.
// Gespeichert pro Gerät in localStorage und pro Person in den Supabase-Benutzerdaten (app.js gleicht beides ab).
(() => {
  const THEMES = [
    { id: 'standard', label: 'Standard' },
    { id: 'rose', label: 'Rosé' },
    { id: 'ozean', label: 'Ozean' },
    { id: 'wald', label: 'Wald' },
    { id: 'lavendel', label: 'Lavendel' },
    { id: 'winter', label: 'Winter ❄️' },
  ];
  const MODES = [
    { id: 'light', label: 'Hell', icon: '☀️' },
    { id: 'dark', label: 'Dunkel', icon: '🌙' },
    { id: 'auto', label: 'Auto', icon: '🌓' },
  ];
  const KEY = 'nptest_look';
  // Einmalig: was in der Testversion schon ausprobiert wurde (Kätzchen, Farben), mitnehmen
  try { for (const k of ['petTest3', 'look']) { const v = localStorage.getItem('np_' + k); if (v !== null && localStorage.getItem('nptest_' + k) === null) localStorage.setItem('nptest_' + k, v); } } catch {}
  const DEF = { mode: 'auto', theme: 'standard' };
  const clean = l => ({
    mode: MODES.some(m => m.id === l?.mode) ? l.mode : DEF.mode,
    theme: THEMES.some(t => t.id === l?.theme) ? l.theme : DEF.theme,
  });
  const get = () => { try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return { ...DEF }; } };
  const root = document.documentElement;

  // Browser-Leiste (theme-color) an den tatsächlichen Hintergrund anpassen
  function meta() {
    if (!document.body) return;
    const bg = getComputedStyle(document.body).backgroundColor;
    for (const m of document.querySelectorAll('meta[name=theme-color]')) m.content = bg;
  }
  function apply(l) {
    l = clean(l);
    root.dataset.theme = l.theme;
    root.dataset.mode = l.mode;
    meta();
    return l;
  }
  function set(l) {
    l = apply(l);
    try { localStorage.setItem(KEY, JSON.stringify(l)); } catch {}
    return l;
  }
  apply(get());
  document.addEventListener('DOMContentLoaded', meta);
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (get().mode === 'auto') meta(); });
  window.npLook = { THEMES, MODES, get, set, apply, clean, meta, same: (a, b) => a?.mode === b?.mode && a?.theme === b?.theme };
})();
