
let cached = { offset: 0, ts: 0 };

export async function getServerTimestampOffset() {
  const now = Date.now();
  if (now - cached.ts < 60 * 1000) return cached.offset;
  try {
    const resp = await fetch("https://api.binance.com/api/v3/time");
    const j = await resp.json();
    cached = { offset: Number(j.serverTime) - Date.now(), ts: Date.now() };
    return cached.offset;
  } catch (e) {
    console.warn("timeSync falhou, retornando 0", e);
    return 0;
  }
}
