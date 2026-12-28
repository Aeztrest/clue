// Claude sohbet kutusu. Sağ panel ve haritadaki küçük pencereler aynı kodu kullanır.
import { h, doldur, api, md, ikon, isin, ANAHTAR } from './ortak.js';
const ARAC = { Read: 'okudu', Edit: 'değiştirdi', Write: 'yazdı', Grep: 'arandı', Glob: 'dosya arandı' };

// ctx: { D, dosya, alan, ajanlar, ac, suankiAjan, acikDosya, kayitBekle }
export function sohbetYap(kap, ctx, { sabit = null, oturum = null, baslik = '', kapat }) {
  const S = { alan: sabit, oturum, catalla: !!oturum, mod: 'oku', model: '', id: null, calisiyor: false, dosyaEkle: true, oturumAlan: sabit };
  const secim = (ad, l, is) => h('select', { 'aria-label': ad, onchange: (e) => is(e.target.value) }, l.map(([v, t]) => h('option', { value: v }, t)));
  const akis = h('div.akis'), dosyaSat = h('p.acikdosya');
  const ajanSec = h('select', { 'aria-label': 'Hangi ajan', onchange: (e) => { S.alan = e.target.value; ust(); } });
  const modSec = secim('Yetki', [['oku', 'Sadece okur'], ['duzenle', 'Düzenleyebilir']], (v) => { S.mod = v; });
  const modelSec = secim('Model', [['', 'Varsayılan model'], ['opus', 'Opus'], ['sonnet', 'Sonnet'], ['haiku', 'Haiku']], (v) => { S.model = v; });
  const gonderD = h('button.gonder', { onclick: () => (S.calisiyor ? dur() : gonder()) });
  const gonderCiz = () => { const ne = S.calisiyor ? 'Durdur' : 'Gönder'; gonderD.replaceChildren(ikon(S.calisiyor ? 'dur' : 'gonder')); gonderD.title = ne; gonderD.setAttribute('aria-label', ne); };
  gonderCiz();
  const yazi = h('textarea', { placeholder: 'Claude\'a yaz', 'aria-label': 'Mesaj',
    onkeydown: (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); if (!S.calisiyor) gonder(); } },
    oninput: (e) => { e.target.style.height = 'auto'; e.target.style.height = e.target.scrollHeight + 2 + 'px'; } });
  const ad = h('h2', isin(), sabit ? ctx.alan(sabit).ad : 'Claude');
  kap.classList.add('sohbet');
  doldur(kap, h('header', ad, !sabit && ajanSec, h('button.ikd.itici', { title: 'Yeni sohbet', 'aria-label': 'Yeni sohbet', onclick: () => { if (S.calisiyor) dur(); S.oturum = null; S.catalla = false; baslik = ''; bos(); } }, ikon('yeni')), h('button.ikd', { title: 'Kapat', 'aria-label': 'Sohbeti kapat', onclick: kapat }, ikon('carpi'))),
    akis, h('div.kutu', dosyaSat, yazi, h('div.alt_', modSec, modelSec, gonderD)));

  function bos() {
    if (baslik) return doldur(akis, h('p.bos', `"${baslik}" sohbetinin kaldığı yerden bir kopyası açılır. Asıl sohbete dokunulmaz. Uzun sohbette ilk yanıt yavaş gelir ve kotandan çok yer.`));
    doldur(akis, h('p.bos', 'Claude bu klasörün kurallarıyla açılır, kendi hesabını kullanır. "Düzenleyebilir" dersen dosyaları değiştirir, eski hâli Geçmiş\'te kalır.'),
      ['Hangi kuralları biliyorsun?', 'Birbiriyle çelişen kurallar var mı?', 'Aynı şeyi söyleyen dosyaları bul.'].map((m) => h('button.kalem', { onclick: () => { yazi.value = m; yazi.focus(); } }, m)));
  }
  function ust() {
    if (!sabit) {
      if (!S.oturum && !S.calisiyor && ctx.suankiAjan()) S.alan = ctx.suankiAjan();
      S.alan ??= ctx.ajanlar()[0]?.id;
      doldur(ajanSec, ctx.ajanlar().map((a) => h('option', { value: a.id, selected: a.id === S.alan }, a.ad)));
    }
    modSec.value = S.mod;
    const d = !sabit && ctx.acikDosya();
    doldur(dosyaSat, d && [h('span', S.dosyaEkle ? 'Açık dosyayı da görür: ' + d.rel : 'Açık dosyadan haberi yok'), h('button', { style: 'text-decoration:underline', onclick: () => { S.dosyaEkle = !S.dosyaEkle; ust(); } }, S.dosyaEkle ? 'Çıkar' : 'Ekle')]);
  }
  const dur = () => S.id && api('dur', { id: S.id }).catch(() => {});
  async function gonder() {
    const mesaj = yazi.value.trim(); if (!mesaj) return;
    await ctx.kayitBekle();
    if (S.oturum && S.oturumAlan !== S.alan) { S.oturum = null; akis.append(h('p.arac', `${ctx.alan(S.alan).ad} ile yeni sohbet`)); }
    if (!akis.querySelector('.ben')) akis.replaceChildren();
    yazi.value = ''; yazi.style.height = '';
    akis.append(h('div.ben', mesaj));
    const bekle = h('p.arac', 'Claude açılıyor…'); akis.append(bekle);
    const asagi = (zor) => { if (zor || akis.scrollHeight - akis.scrollTop - akis.clientHeight < 120) akis.scrollTop = akis.scrollHeight; };
    asagi(true);
    S.calisiyor = true; S.oturumAlan = S.alan; gonderCiz();
    const bagBul = (ref) => { const l = ctx.D().dosyalar.filter((d) => d.yol === ref || d.yol.endsWith('/' + ref.replace(/^~\/|^\.\//, ''))); const x = l.find((d) => d.alan === S.oturumAlan) || l[0]; return x ? { hedef: x.yol } : null; };
    let kutu = null;
    const ciz = (k) => { if (k.bekliyor) return; k.bekliyor = true; setTimeout(() => { k.bekliyor = false; k.innerHTML = md(k.metin, bagBul); asagi(); }, 60); };
    const yeniKutu = () => { bekle.remove(); kutu = h('div.o.md'); kutu.metin = ''; akis.append(kutu); };
    try {
      const d = !sabit && S.dosyaEkle && ctx.acikDosya();
      const r = await fetch('/api/sohbet', { method: 'POST', headers: { 'x-anahtar': ANAHTAR, 'content-type': 'application/json' }, body: JSON.stringify({ alan: S.alan, mesaj, oturum: S.oturum, catalla: S.catalla, mod: S.mod, model: S.model, dosya: d ? d.yol : null }) });
      if (!r.ok) throw new Error((await r.json()).hata);
      const o = r.body.getReader(), c = new TextDecoder(); let kalan = '';
      for (;;) {
        const { done, value } = await o.read(); if (done) break;
        kalan += c.decode(value, { stream: true }); const s = kalan.split('\n'); kalan = s.pop();
        for (const x of s.filter(Boolean).map(JSON.parse)) {
          if (x.t === 'id') S.id = x.id;
          else if (x.t === 'oturum') { S.oturum = x.oturum; S.catalla = false; bekle.textContent = 'Düşünüyor…'; }
          else if (x.t === 'yeni') yeniKutu();
          else if (x.t === 'metin') { if (!kutu) yeniKutu(); kutu.metin += x.s; ciz(kutu); }
          else if (x.t === 'arac') { const f = x.yol && ctx.dosya(x.yol); akis.append(h('p.arac', f ? h('button', { onclick: () => ctx.ac(x.yol) }, f.rel) : x.yol ? x.yol.split('/').at(-1) : x.ne ? `"${x.ne}"` : x.ad, ' ' + (ARAC[x.ad] || '')), bekle); bekle.textContent = 'Çalışıyor…'; kutu = null; asagi(); }
          else if (x.t === 'son' && x.hata) akis.append(h('p.hata', x.hata));
        }
      }
    } catch (e) { akis.append(h('p.hata', e.message)); }
    bekle.remove(); S.calisiyor = false; S.id = null; gonderCiz(); setTimeout(() => asagi(), 80);
  }
  kap.addEventListener('click', (e) => { const a = e.target.closest?.('.bag'); if (a) ctx.ac(a.dataset.p); });
  bos(); ust();
  // başka bir sohbetin kopyasından sürdür
  function devam(s) { if (S.calisiyor) dur(); S.alan = s.alan; S.oturumAlan = s.alan; S.oturum = s.cli; S.catalla = true; baslik = s.baslik; bos(); ust(); yazi.focus(); }
  return { ust, devam, odak: () => yazi.focus(), kapat: dur, sec: (a, mod) => { S.alan = a; if (mod) S.mod = mod; ust(); }, yaz: (m) => { yazi.value = m; yazi.focus(); yazi.dispatchEvent(new Event('input')); } };
}
