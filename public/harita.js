// Sütunlu harita: sütun, Claude'un başladığı yerden kaç adımda ulaştığıdır.
import { cevir } from './dil.js';
const NS = 'http://www.w3.org/2000/svg';
const s = (t, oz = {}, ...c) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(oz)) if (v != null) e.setAttribute(k, v); e.append(...c.flat().filter(Boolean)); return e; };
const kes = (x, n) => (x.length > n ? x.slice(0, n - 1) + '…' : x);

export function haritaCiz(tuval, { D, id, dosya, ac, bagla }) {
  const G = 212, Y = 30, ARA = 9, SUT = 290, UST = 74;
  const durum = D.ajanlar[id], acik = new Set();
  const taban = (d) => d.rel.split('/').at(-1).replace(/\.md$/, ''), kac = new Map();
  for (const d of D.dosyalar) if (durum[d.yol]) kac.set(taban(d), (kac.get(taban(d)) || 0) + 1);
  // aynı ad birden çoksa klasörüyle göster
  const ad = (d) => (kac.get(taban(d)) > 1 && d.rel.includes('/') ? d.rel.split('/').at(-2) + '/' : '') + taban(d);
  const kesOrta = (x, n) => (x.length > n ? x.slice(0, Math.ceil(n / 2) - 1) + '…' + x.slice(-Math.floor(n / 2)) : x);

  function kur() {
    const sutun = [{ b: cevir('alwaysTitle'), a: cevir('stepAlwaysSub'), n: [] }, { b: cevir('stepOne'), a: cevir('stepOneSub'), n: [] }, { b: cevir('stepTwo'), a: cevir('stepTwoSub'), n: [] }, { b: cevir('stepFolder'), a: cevir('stepFolderSub'), n: [] }, { b: cevir('unknownTitle'), a: cevir('stepUnknownSub'), n: [] }];
    const gruplar = new Map();
    for (const d of D.dosyalar) {
      const x = durum[d.yol]; if (!x || (d.hafiza && x.d !== 'bastan')) continue;
      const c = x.d === 'bastan' ? 0 : x.d === 'yol' ? Math.min(x.adim, 2) : x.d === 'klasor' ? 3 : 4;
      if (c >= 3) {
        const k = c + ':' + (d.alan !== id ? D.alanlar.find((a) => a.id === d.alan).ad : d.rel.includes('/') ? d.rel.split('/').slice(0, d.rel.split('/').length > 2 ? 2 : 1).join('/') + '/' : cevir('rootFolder'));
        if (!gruplar.has(k)) gruplar.set(k, { c, k, l: [] }); gruplar.get(k).l.push(d);
      } else sutun[c].n.push({ d, x });
    }
    const sira = D.sira[id]; sutun[0].n.sort((a, b) => sira.indexOf(a.d.yol) - sira.indexOf(b.d.yol));
    for (const g of gruplar.values()) {
      if (g.l.length === 1) { sutun[g.c].n.push({ d: g.l[0], x: durum[g.l[0].yol] }); continue; }
      sutun[g.c].n.push({ grup: g.k, ad: g.k.slice(2), l: g.l });
      if (acik.has(g.k)) for (const d of g.l) sutun[g.c].n.push({ d, x: durum[d.yol], ic: true });
    }
    return sutun.filter((c) => c.n.length);
  }

  function ciz() {
    const sutun = kur(), yer = new Map(), dugumler = [];
    // çaprazlığı azaltmak için her sütunu bir öncekindeki kaynağına göre sırala
    sutun.forEach((c, i) => {
      if (i && c.n.some((n) => n.x?.kim)) c.n.sort((a, b) => (yer.get(a.x?.kim)?.y ?? 1e6) - (yer.get(b.x?.kim)?.y ?? 1e6));
      c.n.forEach((n, j) => { const p = { x: 28 + i * SUT + (n.ic ? 14 : 0), y: UST + j * (Y + ARA), w: G - (n.ic ? 14 : 0), n }; dugumler.push(p); if (n.d) yer.set(n.d.yol, p); else for (const d of n.l) if (!acik.has(n.grup)) yer.set(d.yol, p); });
    });
    const gen = Math.max(28 + sutun.length * SUT, tuval.clientWidth - 2), boy = Math.max(UST + Math.max(...sutun.map((c) => c.n.length)) * (Y + ARA) + 40, tuval.clientHeight - 2);
    const svg = s('svg', { width: gen, height: boy, viewBox: `0 0 ${gen} ${boy}`, role: 'group', 'aria-label': cevir('linkMap') });
    const kenarlar = s('g'), dg = s('g');
    const egri = (x1, y1, x2, y2) => { const k = (x2 - x1) / 2; return `M${x1} ${y1}C${x1 + k} ${y1} ${x2 - k} ${y2} ${x2} ${y2}`; };
    const K = [], gorulen = new Set();
    for (const [p, a] of yer) for (const l of dosya(p).baglar) {
      const b = l.hedef && yer.get(l.hedef); if (!b || a === b) continue;
      const k = dugumler.indexOf(a) + '>' + dugumler.indexOf(b); if (gorulen.has(k)) continue; gorulen.add(k);
      const y1 = a.y + Y / 2, y2 = b.y + Y / 2, asag = a.x + a.w, bsag = b.x + b.w;
      const e = s('path', { class: 'kenar', d: b.x > asag ? egri(asag, y1, b.x, y2) : bsag < a.x ? egri(a.x, y1, bsag, y2) : `M${asag} ${y1}C${asag + 50} ${y1} ${bsag + 50} ${y2} ${bsag} ${y2}` });
      K.push({ a, b, e }); kenarlar.append(e);
    }
    sutun.forEach((c, i) => dg.append(s('text', { class: 'kbas', x: 28 + i * SUT, y: 30 }, c.b), s('text', { class: 'kalt', x: 28 + i * SUT, y: 48 }, c.a)));
    const odakla = (p) => {
      svg.classList.toggle('odak', !!p);
      for (const x of dugumler) x.e.classList.toggle('yakin', x === p);
      for (const k of K) { const y = k.a === p || k.b === p; k.e.classList.toggle('yakin', y); if (y) { k.a.e.classList.add('yakin'); k.b.e.classList.add('yakin'); } }
    };
    let cek = null;
    for (const p of dugumler) {
      const { n } = p, etiket = n.d ? ad(n.d) : n.ad;
      const g = s('g', { class: 'dugum' + (n.d ? (n.x?.d === 'bastan' ? ' bastan' : n.x?.d === 'gizli' ? ' gizli' : '') : ' grup'), tabindex: 0, role: n.d ? 'link' : 'button', transform: `translate(${p.x} ${p.y})`, 'aria-label': n.d ? n.d.rel : `${n.ad}, ${cevir('fileCount', { n: n.l.length })}` },
        s('title', {}, n.d ? `${n.d.baslik}\n${n.d.rel}` : cevir('clickToOpenFiles', { n: n.l.length })),
        s('rect', { width: p.w, height: Y, rx: 6 }), s('text', { x: 10, y: 20 }, (n.d ? kesOrta : kes)(etiket, n.d ? 27 : 22)), !n.d && s('text', { class: 'sy', x: p.w - 10, y: 20, 'text-anchor': 'end' }, String(n.l.length)));
      const gir = () => (n.d ? ac(n.d.yol) : (acik.has(n.grup) ? acik.delete(n.grup) : acik.add(n.grup), ciz()));
      g.addEventListener('click', () => { if (!cek) gir(); });
      g.addEventListener('keydown', (e) => { if (e.key === 'Enter') gir(); });
      g.addEventListener('pointerenter', () => { if (!cek) odakla(p); }); g.addEventListener('focus', () => odakla(p));
      g.addEventListener('pointerleave', () => { if (!cek) odakla(null); }); g.addEventListener('blur', () => odakla(null));
      if (n.d) {
        const t = s('circle', { class: 'tutamac', cx: p.w, cy: Y / 2, r: 6 });
        t.addEventListener('click', (e) => e.stopPropagation());
        t.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation(); odakla(null);
          cek = { p, cizgi: s('path', { class: 'cekilen' }), hedef: null }; svg.append(cek.cizgi);
          const nokta = (o) => { const r = svg.getBoundingClientRect(); return [o.clientX - r.left, o.clientY - r.top]; };
          const hareket = (o) => { const [x, y] = nokta(o); cek.cizgi.setAttribute('d', `M${p.x + p.w} ${p.y + Y / 2}L${x} ${y}`); const h = dugumler.find((q) => q.n.d && q !== p && x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + Y); if (h !== cek.hedef) { cek.hedef?.e.classList.remove('hedef'); h?.e.classList.add('hedef'); cek.hedef = h; } };
          const birak = () => { removeEventListener('pointermove', hareket); removeEventListener('pointerup', birak); const h = cek.hedef; cek.cizgi.remove(); h?.e.classList.remove('hedef'); setTimeout(() => { cek = null; }); if (h) bagla(p.n.d.yol, h.n.d.yol); };
          addEventListener('pointermove', hareket); addEventListener('pointerup', birak);
        });
        g.append(t);
      }
      p.e = g; dg.append(g);
    }
    svg.append(kenarlar, dg); tuval.replaceChildren(svg);
  }
  ciz();
}
