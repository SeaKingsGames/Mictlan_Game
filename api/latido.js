/**
 * Latido de Supabase: hace unas consultas reales a la base para que el plan gratis no pause el proyecto
 * por inactividad (lo pausa tras 7 días con poca actividad).
 * Vercel la llama sola dos veces al día ("crons" en vercel.json). También se puede abrir a mano: /api/latido
 * Solo lee datos públicos con la llave anon (la misma del juego); no cambia nada.
 */
const CONSULTAS = [
  ['jugadores', 'rpc/player_count', { method: 'POST', body: '{}' }],
  ['ofertas', 'store_offers?select=*&limit=1', { method: 'GET' }],
];

export default async function handler(_req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const url = process.env.VITE_SUPABASE_URL?.replace(/\/+$/, '');
  const key = process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !key) return res.status(500).json({ ok: false, error: 'Faltan VITE_SUPABASE_URL o VITE_SUPABASE_ANON_KEY en Vercel' });

  const consultas = {};
  for (const [nombre, ruta, opciones] of CONSULTAS) {
    try {
      const r = await fetch(`${url}/rest/v1/${ruta}`, {
        ...opciones,
        headers: { apikey: key, 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(4000),
      });
      consultas[nombre] = r.status;
      if (!r.ok) console.error(`latido: ${nombre} respondió ${r.status}`, await r.text());
    } catch (e) {
      consultas[nombre] = 'sin respuesta';
      console.error(`latido: ${nombre} falló`, e);
    }
  }
  // Con una consulta que llegue a la base ya cuenta como actividad.
  const ok = Object.values(consultas).some(s => s >= 200 && s < 300);
  return res.status(ok ? 200 : 502).json({ ok, consultas });
}
