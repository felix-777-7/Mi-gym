// Versión instalable: guarda todo en este dispositivo y abre sin conexión.
(() => {
  const K = 'migym-db/', oyentes = [];
  const leer = p => { const t = localStorage.getItem(K + p); return t ? JSON.parse(t) : undefined; };
  const snap = (id, d) => ({ id, exists: d !== undefined, data: () => d, metadata: { fromCache: false, hasPendingWrites: false } });
  const lista = c => ({ docs: Object.keys(localStorage).filter(k => k.startsWith(K + c + '/')).sort().map(k => { const id = k.slice((K + c + '/').length); return snap(id, leer(c + '/' + id)); }), metadata: { fromCache: false } });
  const obj = v => v && typeof v === 'object' && !Array.isArray(v);
  const unir = (a, b) => { const o = { ...a }; for (const k in b) o[k] = obj(o[k]) && obj(b[k]) ? unir(o[k], b[k]) : b[k]; return o; };
  const avisar = c => oyentes.filter(o => o[0] === c).forEach(o => o[1](lista(c)));
  const doc = p => {
    const [c, id] = p.split('/'), poner = d => { localStorage.setItem(K + p, JSON.stringify(d)); avisar(c); };
    return { get: async () => snap(id, leer(p)), set: async d => poner(d), update: async d => { const a = leer(p); if (!a) throw { code: 'invalid_argument' }; poner(unir(a, d)); } };
  };
  const db = { doc, collection: c => ({ onSnapshot(f) { oyentes.push([c, f]); setTimeout(() => f(lista(c)), 0); return () => {}; } }) };
  window.MIGYM_LOCAL = true;
  window.claude = { use: async n => n === 'db' ? db : null };
  navigator.storage?.persist?.().catch(() => {});
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
