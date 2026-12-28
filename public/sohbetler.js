// Claude'daki bütün sohbetler: sabitlenen, tarihe göre, arşiv.
import { h, api, ikon, tost, dene } from './ortak.js';

let L = [], suzgec = '', menu = null, bolumu = localStorage.getItem('sohbetTuru') === 'chat' ? 'chat' : 'code'; // Claude'daki gibi: Sohbet ve Code ayrı
const acik = new Set(), dinleyen = new Set();
const TUR = (s) => (s.arsiv ? 'arsiv' : s.baskaHesap ? 'hesap' : s.terminal ? 'terminal' : 'acik');
export const sohbetleri = (alan) => L.filter((s) => s.alan === alan && ['acik', 'terminal'].includes(TUR(s))).sort((a, b) => (b.sabit || 0) - (a.sabit || 0) || b.mtime - a.mtime);
export function sohbetDinle(f) { dinleyen.add(f); return () => dinleyen.delete(f); }
let son = null, tekrar = false;
export function sohbetYenile() {
  if (son) { tekrar = true; return son; }
  son = api('sohbetler').then((l) => { L = l; for (const f of dinleyen) f(); }).catch(() => {}).finally(() => { son = null; if (tekrar) { tekrar = false; sohbetYenile(); } });
  return son;
}

function menuKapat() { menu?.remove(); menu = null; removeEventListener('pointerdown', disari, true); removeEventListener('keydown', tus, true); }
const disari = (e) => { if (!menu?.contains(e.target)) menuKapat(); };
const tus = (e) => {
  if (!menu) return; const l = [...menu.children], i = l.indexOf(document.activeElement);
  if (e.key === 'Escape') { e.preventDefault(); menuKapat(); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus(); }
};
function menuAc(e, ogeler) {
  e.preventDefault(); e.stopPropagation(); menuKapat();
  const r = e.type === 'contextmenu' && e.clientX ? { left: e.clientX, bottom: e.clientY, top: e.clientY } : e.currentTarget.getBoundingClientRect();
  menu = h('div.menu', { role: 'menu' }, ogeler.filter(Boolean).map(([ik, ad, alt, is]) => h('button', { role: 'menuitem', onclick: () => { menuKapat(); is(); } }, ikon(ik), h('span', ad, alt && h('small', alt)))));
  document.body.append(menu);
  menu.style.left = Math.max(8, Math.min(innerWidth - menu.offsetWidth - 8, r.left)) + 'px';
  menu.style.top = (r.bottom + menu.offsetHeight + 12 > innerHeight ? Math.max(8, r.top - menu.offsetHeight - 4) : r.bottom + 4) + 'px';
  menu.firstChild.focus(); addEventListener('pointerdown', disari, true); addEventListener('keydown', tus, true);
}

const claudedaAc = dene((s) => api('claude-ac', { id: s.id }));
const bul = (id) => L.find((x) => x.id === id);
// Claude uygulaması işareti kendi zamanında okur: uyguladığı görülmeden "oldu" denmez.
async function claudeyiBekle(id, arsivli) {
  for (const bitis = Date.now() + 20e3; Date.now() < bitis;) { await sohbetYenile(); if ((bul(id)?.arsiv === 'claude') === arsivli) return true; await new Promise((r) => setTimeout(r, 1000)); }
  return false;
}
const arsivle = dene(async (s, nerede) => {
  const claudede = nerede === 'claude' || ['claude', 'bekliyor'].includes(s.arsiv);
  await api('arsiv', { id: s.id, nerede }); await sohbetYenile();
  const geri = () => arsivle(bul(s.id), s.arsiv === null ? 'cikar' : s.arsiv === 'defter' ? 'defter' : 'claude');
  if (nerede === 'defter') return tost(`"${s.baslik}" burada arşivlendi.`, 'Geri al', geri);
  if (!claudede) return tost(`"${s.baslik}" arşivden çıktı.`, 'Geri al', geri);
  tost(nerede === 'claude' ? 'Arşivleniyor, Claude bekleniyor…' : 'Arşivden çıkıyor, Claude bekleniyor…');
  if (await claudeyiBekle(s.id, nerede === 'claude')) tost(nerede === 'claude' ? `"${s.baslik}" iki tarafta da arşivlendi.` : `"${s.baslik}" iki tarafta da arşivden çıktı.`, 'Geri al', geri);
  else tost('Burada oldu. Claude işareti aldı ama henüz uygulamadı, Claude\'u öne getirince değişebilir.', 'Geri al', geri);
});
const arsivOgeleri = (s) => (s.arsiv ? [['arsiv', 'Arşivden çıkar', s.arsiv === 'defter' ? 'Claude\'da zaten açık' : 'Claude\'da da çıkar', () => arsivle(s, 'cikar')], s.arsiv === 'defter' && ['arsiv', 'Claude\'da da arşivle', null, () => arsivle(s, 'claude')]]
  : [['arsiv', 'Yalnız burada arşivle', 'Claude\'da görünmeye devam eder', () => arsivle(s, 'defter')], ['arsiv', 'Claude\'da da arşivle', 'İki taraftan da kalkar', () => arsivle(s, 'claude')]]);
// Taşı: sohbet seçilen ajanın altına geçer, burada sürdürülünce o klasörde çalışır. Claude'un kaydı değişmez.
const tasi = dene(async (ctx, s, alan) => {
  const once = s.tasindi ? s.alan : null;
  await api('sohbet-tasi', { id: s.id, alan }); await sohbetYenile();
  tost(alan ? `"${s.baslik}" ${ctx.alan(alan).ad} klasörüne taşındı.` : `"${s.baslik}" kendi klasörüne döndü.`, 'Geri al', () => tasi(ctx, bul(s.id), once));
});
function yeniKlasor(ctx, s) {
  const ad = h('input', { type: 'text', value: s.alan ? '' : (s.klasor || '').trim(), placeholder: 'yeni-proje' });
  const w = ctx.pencere('', h('form.ic', { onsubmit: dene(async (e) => { e.preventDefault(); const r = await api('yeni-klasor', { ad: ad.value }); w.close(); await ctx.yenile(); await tasi(ctx, s, r.alan); }) },
    h('h2', 'Yeni klasör'), h('p', 'Masaüstünde açılır, içine boş bir AGENTS.md konur ve sohbet oraya taşınır.'), h('label', 'Ad', ad),
    h('div.alt_', h('button.dugme', { type: 'button', onclick: () => w.close() }, 'Vazgeç'), h('button.dugme.ana', 'Oluştur ve taşı'))));
  ad.focus(); ad.select();
}
const tasiAc = (ctx, e, s) => menuAc(e, [s.tasindi && ['gecmis', 'Kendi klasörüne geri al', s.tasindi, () => tasi(ctx, s, null)],
  ...ctx.ajanlar().filter((a) => a.id !== s.alan).map((a) => ['klasor', a.ad, null, () => tasi(ctx, s, a.id)]), ['yeni', 'Yeni klasör…', 'Masaüstünde oluşturur', () => yeniKlasor(ctx, s)]]);
export function sohbetMenu(ctx, e, s) {
  const yer = { type: 'contextmenu', clientX: e.clientX || 80, clientY: e.clientY || 120, preventDefault() {}, stopPropagation() {} };
  if (s.chat) return menuAc(e, [['disari', 'Claude\'da aç', null, () => claudedaAc(s)]]);
  menuAc(e, [!s.terminal && !s.baskaHesap && ['disari', 'Claude\'da aç', null, () => claudedaAc(s)], s.alan && s.cli && ['sohbet', 'Burada kopyasını sürdür', 'Asıl sohbete dokunulmaz', () => ctx.devamEt(s)], !s.baskaHesap && ['tasi', 'Klasöre taşı', null, () => tasiAc(ctx, yer, s)], ...(s.terminal || s.baskaHesap ? [] : arsivOgeleri(s))]);
}

const GUN = 864e5;
const zamanYaz = (t) => { const d = new Date(t), g = new Date().setHours(0, 0, 0, 0); return t >= g ? d.toLocaleTimeString('tr', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('tr', { day: 'numeric', month: 'short', ...(d.getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) }); };
export function sohbetListesi(ctx) {
  const kutu = h('div'), ara = h('input.sohara', { type: 'search', value: suzgec, placeholder: 'Sohbetlerde ara', 'aria-label': 'Sohbetlerde ara', oninput: () => { suzgec = ara.value; ciz(); } });
  const satir = (s) => {
    const dogrudan = !s.terminal && !s.baskaHesap, ek = s.arsiv === 'defter' ? ' · yalnız burada' : s.arsiv === 'bekliyor' ? ' · Claude bekleniyor' : '';
    return h('div.sohsat', { oncontextmenu: (e) => sohbetMenu(ctx, e, s) },
      h('button.g', { title: `${s.baslik}\n${dogrudan ? 'Claude\'da açılır' : 'Kopyası burada sürer'}`, onclick: () => (dogrudan ? claudedaAc(s) : s.alan && s.cli ? ctx.devamEt(s) : tost('Bu sohbet başka bir Claude hesabında, buradan açılamaz.')) }, h('span', s.baslik), h('small.kisa', `${s.chat ? (s.klasor ? s.klasor + ' · ' : '') : (s.klasor || 'Klasörsüz') + ' · '}${zamanYaz(s.mtime)}${ek}`)),
      !s.chat && h('div.d', s.alan && s.cli && h('button', { title: 'Burada kopyasını sürdür', 'aria-label': `${s.baslik}: burada kopyasını sürdür`, onclick: () => ctx.devamEt(s) }, ikon('sohbet')),
        !s.baskaHesap && h('button', { title: 'Klasöre taşı', 'aria-label': `${s.baslik}: klasöre taşı`, onclick: (e) => tasiAc(ctx, e, s) }, ikon('tasi')),
        dogrudan && h('button', { title: s.arsiv ? 'Arşivden çıkar' : 'Arşivle', 'aria-label': `${s.baslik}: ${s.arsiv ? 'arşivden çıkar' : 'arşivle'}`, onclick: (e) => menuAc(e, arsivOgeleri(s)) }, ikon('arsiv'))));
  };
  const katla = (k, ad, l) => { const a = acik.has(k) || !!suzgec; return l.length > 0 && [h('button.yanbas.katla', { 'aria-expanded': String(a), onclick: () => { acik.has(k) ? acik.delete(k) : acik.add(k); ciz(); } }, ikon('ok', 'ok'), ad, h('span.sayi', l.length)), a && l.map(satir)]; };
  const secici = h('div.sekme.yansekme.sohtur', { role: 'group', 'aria-label': 'Sohbet türü' });
  function ciz() {
    secici.replaceChildren(...[['chat', 'Sohbet'], ['code', 'Code']].map(([v, t]) => h('button', { 'aria-pressed': String(bolumu === v), onclick: () => { bolumu = v; localStorage.setItem('sohbetTuru', v); ciz(); } }, t)));
    const T = L.filter((s) => !!s.chat === (bolumu === 'chat'));
    const q = suzgec.toLocaleLowerCase('tr').trim(), l = q ? T.filter((s) => `${s.baslik} ${s.klasor || ''}`.toLocaleLowerCase('tr').includes(q)) : T;
    const t = (k) => l.filter((s) => TUR(s) === k), a = t('acik'), bugun = new Date().setHours(0, 0, 0, 0), kalan = a.filter((s) => !s.sabit);
    const bolum = [['Sabitlenen', a.filter((s) => s.sabit)], ['Bugün', kalan.filter((s) => s.mtime >= bugun)], ['Dün', kalan.filter((s) => s.mtime < bugun && s.mtime >= bugun - GUN)], ['Son 7 gün', kalan.filter((s) => s.mtime < bugun - GUN && s.mtime >= bugun - 7 * GUN)], ['Daha eski', kalan.filter((s) => s.mtime < bugun - 7 * GUN)]];
    kutu.replaceChildren(...[bolum.map(([b, x]) => x.length > 0 && [h('div.yanbas', b), x.map(satir)]), katla('arsiv', 'Arşiv', t('arsiv')), katla('terminal', 'Terminalden ve buradan açılanlar', t('terminal')), katla('hesap', 'Başka Claude hesabı', t('hesap')), !l.length && h('p.bos', { style: 'padding:0 8px' }, T.length ? 'Eşleşen sohbet yok.' : 'Claude uygulamasında sohbet bulunamadı.'), bolumu === 'chat' && T.length > 0 && h('p.bos', { style: 'padding:8px;font-size:11.5px' }, 'Claude bu bilgisayarda yalnız son sohbetleri tutuyor. Eskileri için Claude\'a bak.')].flat(Infinity).filter(Boolean));
  }
  const birak = sohbetDinle(() => (kutu.isConnected ? ciz() : birak()));
  ciz(); return [secici, ara, kutu];
}
