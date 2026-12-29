// 1000 monet za pierwsze pobranie każdej pozycji
(() => {
  const URL_ = 'https://ieaxhrpooakjmepexsoh.supabase.co', KEY = 'sb_publishable_rZYwXV-AIpYTqbZsT-w4nw_fEM-2zmJ';
  const logged = () => !!localStorage.getItem('sb-ieaxhrpooakjmepexsoh-auth-token');

  function say(text) {
    const box = document.createElement('div');
    box.textContent = text;
    box.setAttribute('role', 'status');
    box.style.cssText = 'position:fixed;left:50%;bottom:74px;transform:translateX(-50%);z-index:41;padding:11px 18px;border-radius:12px;background:#1C1D2B;color:#f2f2f7;border:1px solid #8C6BFF;font-weight:700;max-width:90vw;text-align:center';
    document.body.append(box);
    setTimeout(() => box.remove(), 6000);
  }

  // która pozycja ma ten plik; lista jest w #cpdata
  function item(href) {
    const data = JSON.parse(document.getElementById('cpdata').textContent);
    return Object.values(data.c).flat().find(o => (o.files || (o.file ? [o.file] : [])).some(f => f.u === href));
  }

  let db;
  document.addEventListener('click', async e => {
    const link = e.target.closest('a[download]');
    const found = link && item(link.getAttribute('href'));
    if (!found) return;
    if (!logged()) return say('Zaloguj się (przycisk 👤 u góry), a za pierwsze pobranie dostaniesz 1000 monet.');
    db ||= (await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm')).createClient(URL_, KEY);
    const { data, error } = await db.rpc('nagroda_za_pobranie', { pozycja: String(found.id) });
    if (!error && data > 0) say('+' + data + ' monet za pobranie: ' + found.name);
  });
})();
