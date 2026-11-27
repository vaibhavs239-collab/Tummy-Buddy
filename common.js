import { CONFIG, firebaseConfig } from './config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import * as A from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import * as F from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

export { A, F, CONFIG };
export const app = initializeApp(firebaseConfig);
export const auth = A.getAuth(app);
export const db = F.getFirestore(app);

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const rupee = n => '₹' + Math.round(Number(n) || 0).toLocaleString('en-IN');
const pad = n => String(n).padStart(2, '0');
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
export const niceDate = d => `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
export const cutoffOf = k => new Date(fromKey(k).getTime() - CONFIG.CUTOFF_HOURS_BEFORE_MIDNIGHT * 3600e3);
export const canChange = k => Date.now() < cutoffOf(k).getTime();
export const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'all';

export const SLOTS = (() => {
  const out = [], t = m => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
  for (let m = 8 * 60; m < 17 * 60; m += 15) out.push(`${t(m)}–${t(m + 15)}`);
  return out;
})();

export async function loadSettings() {
  const s = await F.getDoc(F.doc(db, 'config', 'settings'));
  const d = s.exists() ? s.data() : {};
  return { ...CONFIG.DEFAULTS, ...d, prices: { ...CONFIG.DEFAULTS.prices, ...(d.prices || {}) } };
}

export const perDay = (kid, st) => st.prices.fruit + st.prices.lunch + (kid.snack ? st.prices.snack : 0);
export const schoolName = kid => kid.school === 'Other' ? (kid.otherSchool || 'Other school') : kid.school;

export function isServiceDay(kid, d, holidays) {
  const w = d.getDay();
  if (w === 0) return false; // no tiffin service on Sunday
  if (w === 6 && !kid.saturday) return false;
  const k = keyOf(d);
  return !holidays.some(h => h.date === k && (h.school === 'ALL' || h.school === schoolName(kid)));
}

const digits10 = p => String(p || '').replace(/\D/g, '').slice(-10);
export const waLink = (phone, text) => `https://wa.me/91${digits10(phone)}?text=${encodeURIComponent(text)}`;
export const smsLink = (phone, text) => `sms:+91${digits10(phone)}?body=${encodeURIComponent(text)}`;
export const upiLink = (st, amount, note) =>
  `upi://pay?pa=${encodeURIComponent(st.upiId)}&pn=${encodeURIComponent(st.payeeName)}&am=${Number(amount).toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;

export function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
}

export const logo = (size = 40) => `<svg width="${size}" height="${size}" viewBox="0 0 200 200" aria-hidden="true">
<path d="M72 52 V36 Q72 24 84 24 H116 Q128 24 128 36 V52" fill="none" stroke="#1E7A3A" stroke-width="12" stroke-linecap="round"/>
<rect x="38" y="76" width="124" height="100" rx="24" fill="#FFC93C"/><rect x="28" y="46" width="144" height="40" rx="18" fill="#EE7A1A"/>
<path d="M68 120 Q80 108 92 120" fill="none" stroke="#3B1F0E" stroke-width="7" stroke-linecap="round"/><circle cx="124" cy="117" r="9" fill="#3B1F0E"/>
<path d="M84 138 Q100 158 116 138" fill="none" stroke="#3B1F0E" stroke-width="7" stroke-linecap="round"/>
<circle cx="66" cy="140" r="8" fill="#FF9AAE"/><circle cx="134" cy="140" r="8" fill="#FF9AAE"/>
<path d="M156 46 C162 24 184 18 192 22 C190 42 174 54 156 46 Z" fill="#1E7A3A"/></svg>`;

// ---------- Loyalty rewards ----------
export const monthKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
const prevMonth = mk => { const [y, m] = mk.split('-').map(Number); return monthKey(new Date(y, m - 2, 1)); };

// Continuous months with at least one delivery, counting back from this month
// (or last month, if nothing has been delivered yet this month).
export function streakOf(kid) {
  const set = new Set(kid.activeMonths || []);
  let mk = monthKey(new Date());
  if (!set.has(mk)) mk = prevMonth(mk);
  let n = 0;
  while (set.has(mk)) { n++; mk = prevMonth(mk); }
  return n;
}
export const rewardsOf = st => [...(st.rewards || [])].sort((a, b) => a.months - b.months);
export const rewardId = r => `${r.months}-${slug(r.name)}`;
export const earned = (kid, st) => rewardsOf(st).filter(r => streakOf(kid) >= r.months);
export const nextReward = (kid, st) => rewardsOf(st).find(r => streakOf(kid) < r.months);

export function badgeSVG(name, childName, months) {
  const e = esc;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="420" viewBox="0 0 360 420" role="img" aria-label="${e(name)} badge for ${e(childName)}">
<rect width="360" height="420" rx="28" fill="#FFF8EC"/>
<path d="M130 300 L110 400 L150 378 L180 410 L190 300 Z" fill="#D9650A"/><path d="M230 300 L250 400 L210 378 L180 410 L170 300 Z" fill="#1E7A3A"/>
<circle cx="180" cy="170" r="128" fill="#1E7A3A"/><circle cx="180" cy="170" r="108" fill="#FFC93C"/>
<g transform="translate(120 92) scale(0.6)">
<path d="M72 52 V36 Q72 24 84 24 H116 Q128 24 128 36 V52" fill="none" stroke="#1E7A3A" stroke-width="12" stroke-linecap="round"/>
<rect x="38" y="76" width="124" height="100" rx="24" fill="#FFFFFF"/><rect x="28" y="46" width="144" height="40" rx="18" fill="#EE7A1A"/>
<path d="M68 120 Q80 108 92 120" fill="none" stroke="#3B1F0E" stroke-width="7" stroke-linecap="round"/><circle cx="124" cy="117" r="9" fill="#3B1F0E"/>
<path d="M84 138 Q100 158 116 138" fill="none" stroke="#3B1F0E" stroke-width="7" stroke-linecap="round"/></g>
<text x="180" y="236" text-anchor="middle" font-family="Trebuchet MS, Arial, sans-serif" font-size="26" font-weight="800" fill="#3B1F0E">${e(name)}</text>
<text x="180" y="264" text-anchor="middle" font-family="Trebuchet MS, Arial, sans-serif" font-size="16" font-weight="700" fill="#3B1F0E">${months} month${months > 1 ? 's' : ''} of healthy meals</text>
<text x="180" y="340" text-anchor="middle" font-family="Trebuchet MS, Arial, sans-serif" font-size="22" font-weight="800" fill="#1E7A3A">${e(childName)}</text>
<text x="180" y="366" text-anchor="middle" font-family="Trebuchet MS, Arial, sans-serif" font-size="14" font-weight="700" fill="#5E4E40">Tummy Buddy</text>
</svg>`;
}

export function downloadBadge(name, childName, months) {
  const svg = badgeSVG(name, childName, months);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas'); c.width = 720; c.height = 840;
    const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, 720, 840);
    const a = document.createElement('a'); a.download = `${slug(childName)}-${slug(name)}.png`; a.href = c.toDataURL('image/png'); a.click();
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

export const friendlyError = e => {
  const c = (e && e.code) || '';
  if (c.includes('permission-denied')) return 'You don’t have access to this. Please sign in with the right account.';
  if (c.includes('unavailable') || c.includes('network')) return 'No internet connection. Please try again.';
  if (c.includes('invalid-verification-code')) return 'That OTP is not correct.';
  if (c.includes('too-many-requests')) return 'Too many attempts. Please wait a few minutes.';
  if (c.includes('popup-closed')) return 'Sign-in was closed before finishing.';
  return 'Something went wrong. Please try again.';
};
