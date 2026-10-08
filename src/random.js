export const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
export function seedNumber(value) {
  let h = 2166136261;
  for (const c of String(value)) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0 || 1;
}
// The state is serializable: presentation never draws from this stream.
export function random(state) {
  let x = state.rng >>> 0;
  x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
  state.rng = x >>> 0 || 1;
  return state.rng / 4294967296;
}
export const integer = (s, lo, hi) => lo + Math.floor(random(s) * (hi - lo + 1));
export const pick = (s, list) => list[integer(s, 0, list.length - 1)];
export const bell = s => (random(s) + random(s) + random(s)) / 3;
export function shuffled(s, values) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = integer(s, 0, i); [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
export const addDays = (date, days) => new Date(Date.parse(date + 'T12:00:00Z') + days * 86400000).toISOString().slice(0,10);
export const daysBetween = (a,b) => Math.round((Date.parse(b+'T12:00:00Z')-Date.parse(a+'T12:00:00Z'))/86400000);
export const yearOf = date => Number(date.slice(0,4));
export const academicYear = date => yearOf(date) - (Number(date.slice(5,7)) < 4 ? 1 : 0);
export function weighted(s, items, weight) {
  const weights = items.map(item => Math.max(0.001, weight(item)));
  let n = random(s) * weights.reduce((a,b)=>a+b,0);
  for(let i=0;i<items.length;i++) { n-=weights[i]; if(n<=0) return items[i]; }
  return items.at(-1);
}
