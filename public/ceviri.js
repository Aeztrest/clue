// Metin bulucu. Sayfa ve sunucu aynı kodu kullanır.
// Metin yoksa İngilizcesi, o da yoksa anahtarın kendisi döner. Sayıya göre değişen metinler { one, other } gibi yazılır.
export function cevirici(dil, metinler, yedek) {
  const kural = new Intl.PluralRules(dil);
  return (anahtar, deger = {}) => {
    let m = metinler[anahtar] || yedek[anahtar] || anahtar;
    if (typeof m === 'object') m = m[kural.select(deger.n)] || m.other;
    return m.replace(/\{(\w+)\}/g, (ham, ad) => (ad in deger ? deger[ad] : ham));
  };
}
// Tercih listesindeki ilk eldeki dil: önce tam eşleşme (pt-BR), sonra dilin kendisi (pt).
export function dilBul(tercihler, eldeki) {
  const kok = (x) => x.toLowerCase().split('-')[0];
  for (const t of tercihler) { const d = eldeki.find((x) => x.toLowerCase() === t.toLowerCase()) || eldeki.find((x) => kok(x) === kok(t)); if (d) return d; }
  return 'en';
}
