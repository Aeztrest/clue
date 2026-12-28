// Dosya, klasör ve ajan simgeleri. Değer: emoji, "ikon:ad:#renk" veya küçük PNG.
import { cevir } from './dil.js';
import { h, ikon } from './ortak.js';

const RENKLER = ['#d97757', '#e5484d', '#c2459b', '#7c5cfc', '#0a84d0', '#1f9d6b', '#b8860b', '#7d7d88'];
const CIZGI = ['dosya', 'klasor', 'simsek', 'yildiz', 'kalp', 'bayrak', 'hedef', 'kalkan', 'ampul', 'kitap', 'kalem', 'kamera', 'oynat', 'mikrofon', 'nota', 'makas', 'resim', 'kod', 'sohbet', 'takvim', 'grafik', 'para', 'kilit', 'dunya'];
const EMOJI = [...new Intl.Segmenter('tr', { granularity: 'grapheme' }).segment('🎬🎥📹🎙️🎧🎵✂️🖼️🎨📺📱💻🤖🧠⚡️🔥⭐️💎🚀🎯📌📎📝📚📅✅❗️⚠️🔒🔑💡🛠️⚙️🧪📊📈💰🌍🐦👑')].map((x) => x.segment);

export function simgeCiz(s, varsayilan) {
  if (!s) return ikon(varsayilan);
  if (s.startsWith('data:')) return h('img.simg', { src: s, alt: '' });
  if (s.startsWith('ikon:')) { const [, ad, renk] = s.split(':'), e = ikon(ad, 'ozelik'); e.style.color = renk; return e; }
  return h('span.emo', { 'aria-hidden': 'true' }, s);
}

const kucultulmus = (f) => new Promise((ok, no) => {
  const o = new FileReader(); o.onerror = () => no(new Error(cevir('imageUnreadable')));
  o.onload = () => {
    const r = new Image(); r.onerror = () => no(new Error(cevir('notAnImage')));
    r.onload = () => {
      const B = 96, t = h('canvas', { width: B, height: B }), k = Math.min(B / (r.width || B), B / (r.height || B)), w = (r.width || B) * k, y = (r.height || B) * k;
      const c = t.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(r, (B - w) / 2, (B - y) / 2, w, y); ok(t.toDataURL('image/png'));
    };
    r.src = o.result;
  };
  o.readAsDataURL(f);
});

// ver(deger | null): seçilince çağrılır
export function simgePenceresi({ pencere, ad, simdiki, ver, hata }) {
  let renk = simdiki?.startsWith('ikon:') ? simdiki.split(':')[2] : RENKLER[0];
  const sec = (s) => { w.close(); ver(s); };
  const cizgi = h('div.simizgara'), renkler = h('div.renkler', { role: 'group', 'aria-label': cevir('color') });
  const ciz = () => {
    renkler.replaceChildren(...RENKLER.map((r, i) => h('button', { type: 'button', style: `--r:${r}`, 'aria-label': cevir('colorNumber', { n: i + 1 }), 'aria-pressed': String(r === renk), onclick: () => { renk = r; ciz(); renkler.children[i].focus(); } })));
    cizgi.replaceChildren(...CIZGI.map((x) => { const s = `ikon:${x}:${renk}`; return h('button', { type: 'button', title: x, 'aria-label': x, 'aria-pressed': String(s === simdiki), onclick: () => sec(s) }, simgeCiz(s)); }));
  };
  const kendi = h('input', { type: 'text', placeholder: cevir('pasteOtherEmoji'), 'aria-label': cevir('otherEmoji') });
  const dosya = h('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async () => { if (!dosya.files[0]) return; try { sec(await kucultulmus(dosya.files[0])); } catch (e) { hata(e.message); } } });
  const w = pencere('.simsec', h('form.ic', { onsubmit: (e) => { e.preventDefault(); const s = kendi.value.trim(); if (s) sec(s); } },
    h('h2', cevir('iconOf', { name: ad })),
    h('div.simust', h('h3', cevir('lineIcons')), renkler), cizgi,
    h('h3', cevir('emoji')), h('div.simizgara', EMOJI.map((x) => h('button', { type: 'button', 'aria-label': x, 'aria-pressed': String(x === simdiki), onclick: () => sec(x) }, simgeCiz(x)))),
    h('div.simkendi', kendi, h('button.dugme', cevir('use'))), dosya,
    h('div.alt_', simdiki && h('button.dugme', { type: 'button', style: 'margin-right:auto', onclick: () => sec(null) }, cevir('restoreIcon')), h('button.dugme', { type: 'button', onclick: () => dosya.click() }, ikon('resim'), cevir('chooseImage')), h('button.dugme', { type: 'button', onclick: () => w.close() }, cevir('cancel')))));
  ciz();
}
