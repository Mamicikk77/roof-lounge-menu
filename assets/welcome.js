(() => {
  const { esc } = window.RL;
  const $ = s => document.querySelector(s);
  const UI = {
    tr: { kicker: 'Hoş geldiniz', sub: 'Lounge · Cafe', menu: 'Menüyü Görüntüle', choose: 'Menü seçin', map: 'Konum', wifiName: 'Ağ adı', wifiPass: 'Şifre', copy: 'Kopyala', copied: 'Şifre kopyalandı', noWifi: 'Wi-Fi bilgisi için lütfen personelimize danışın.', soon: 'Bu bilgi yakında eklenecek.' },
    en: { kicker: 'Welcome', sub: 'Lounge · Cafe', menu: 'View Menu', choose: 'Choose a menu', map: 'Location', wifiName: 'Network', wifiPass: 'Password', copy: 'Copy', copied: 'Password copied', noWifi: 'Please ask our staff for the Wi-Fi details.', soon: 'Coming soon.' },
    ru: { kicker: 'Добро пожаловать', sub: 'Lounge · Cafe', menu: 'Открыть меню', choose: 'Выберите меню', map: 'На карте', wifiName: 'Сеть', wifiPass: 'Пароль', copy: 'Копировать', copied: 'Пароль скопирован', noWifi: 'Данные Wi-Fi уточните у персонала.', soon: 'Скоро появится.' },
  };
  // Veri yüklenemezse de bölümler görünsün
  const FALLBACK_SECTIONS = [
    { id: 'bar', name: { tr: 'Bar', en: 'Bar', ru: 'Бар' }, sub: { tr: 'Kahve · Kokteyl · İçecek', en: 'Coffee · Cocktails · Drinks', ru: 'Кофе · Коктейли · Напитки' }, video: 'assets/video/bar.mp4', poster: 'assets/video/bar.jpg' },
    { id: 'kitchen', name: { tr: 'Mutfak', en: 'Kitchen', ru: 'Кухня' }, sub: { tr: 'Kahvaltı · Izgara · Tatlı', en: 'Breakfast · Grill · Desserts', ru: 'Завтрак · Гриль · Десерты' }, video: 'assets/video/kitchen.mp4', poster: 'assets/video/kitchen.jpg' },
    { id: 'hookah', name: { tr: 'Nargile', en: 'Hookah', ru: 'Кальян' }, sub: { tr: 'Klasik · Premium · Özel Karışım', en: 'Classic · Premium · Signature', ru: 'Классика · Премиум · Миксы' }, video: 'assets/video/hookah.mp4', poster: 'assets/video/hookah.jpg' },
  ];
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
  const detect = () => { const n = (navigator.language || 'tr').slice(0, 2); return ['tr', 'en', 'ru'].includes(n) ? n : (['uk', 'be', 'kk'].includes(n) ? 'ru' : 'en'); };
  const qs = new URLSearchParams(location.search).get('lang');
  let lang = ['tr', 'en', 'ru'].includes(qs) ? qs : (store.get('rl_lang') || detect());
  let S = null, sections = FALLBACK_SECTIONS;
  const t = k => UI[lang][k];
  const L = o => (o && (o[lang] || o.tr)) || '';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  let toastT;
  const toast = m => { const el = $('#toast'); el.textContent = m; el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => el.hidden = true, 2400); };

  /* ---------- Video yardımcıları ---------- */
  const play = v => { if (!reduced && v && v.paused) v.play?.().catch(() => {}); };
  const welcomeVideo = $('#welcomeVideo');
  if (reduced) welcomeVideo.removeAttribute('autoplay');
  play(welcomeVideo);
  welcomeVideo.addEventListener('canplay', () => play(welcomeVideo));
  ['pointerdown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { if (!$('#welcome').hidden) play(welcomeVideo); }, { once: true, passive: true }));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (!$('#chooser').hidden) document.querySelectorAll('.panel video').forEach(play); else play(welcomeVideo);
  });

  /* ---------- Bağlantılar ---------- */
  function links() {
    const wa = (S?.whatsapp || '').replace(/[^\d]/g, '');
    $('#waBtn').href = wa ? `https://wa.me/${wa}` : '#';
    const ig = (S?.instagram || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?instagram\.com\//, '').replace(/\/$/, '');
    $('#igBtn').href = ig ? `https://instagram.com/${ig}` : '#';
    $('#mapBtn').href = S?.mapsUrl?.trim() || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(`${S?.name || 'Roof Lounge Cafe'} ${S?.city || 'Alanya'}`));
  }

  /* ---------- Bölüm panelleri ---------- */
  function renderPanels() {
    $('#panels').innerHTML = sections.map((s, i) => `
      <a class="panel" href="menu.html?s=${encodeURIComponent(s.id)}&lang=${lang}" data-sec="${esc(s.id)}">
        <video muted loop playsinline preload="none" poster="${esc(s.poster || '')}?v=${esc(s.ver || 3)}" aria-hidden="true"><source src="${esc(s.video || '')}?v=${esc(s.ver || 3)}" type="video/mp4"></video>
        <span class="panel-num">0${i + 1}</span>
        <span class="panel-body">
          <span class="panel-name">${esc(L(s.name))}</span>
          <span class="panel-sub">${esc(L(s.sub))}</span>
          <span class="panel-go"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
        </span>
      </a>`).join('');
    if (!$('#chooser').hidden) document.querySelectorAll('.panel video').forEach(play);
  }
  $('#panels').addEventListener('click', e => {
    const p = e.target.closest('.panel'); if (!p) return;
    e.preventDefault();
    store.set('rl_lang', lang);
    p.classList.add('pressed');
    setTimeout(() => { location.href = p.href; }, reduced ? 0 : 380);
  });

  /* ---------- Ekran geçişleri ---------- */
  function showChooser(push) {
    $('#welcome').classList.add('leave');
    setTimeout(() => { $('#welcome').hidden = true; welcomeVideo.pause(); }, reduced ? 0 : 450);
    $('#chooser').hidden = false;
    document.querySelectorAll('.panel video').forEach(v => { v.preload = 'auto'; play(v); });
    if (push) history.pushState({ v: 'menu' }, '', '#menu');
  }
  function showWelcome() {
    $('#chooser').hidden = true;
    document.querySelectorAll('.panel video').forEach(v => v.pause());
    $('#welcome').hidden = false;
    requestAnimationFrame(() => $('#welcome').classList.remove('leave'));
    play(welcomeVideo);
  }
  $('#openMenu').addEventListener('click', () => showChooser(true));
  $('#backToWelcome').addEventListener('click', () => { if (history.state?.v === 'menu') history.back(); else { history.replaceState(null, '', location.pathname + location.search); showWelcome(); } });
  window.addEventListener('popstate', () => { location.hash === '#menu' ? showChooser(false) : showWelcome(); });
  // Menü sayfasından "geri" ile gelindiğinde panelleri durdurulmuş halde bırakma
  window.addEventListener('pageshow', e => { if (e.persisted) document.querySelectorAll('.panel').forEach(p => p.classList.remove('pressed')); });

  /* ---------- Metinler ---------- */
  function render() {
    document.documentElement.lang = lang;
    document.querySelectorAll('.langs button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
    $('#kicker').textContent = t('kicker');
    $('#markSub').textContent = S?.name ? (S.name.replace(/^Roof\s*/i, '').trim() || t('sub')) : t('sub');
    $('#menuLabel').textContent = t('menu');
    $('#mapLabel').textContent = t('map');
    $('#chooseTitle').textContent = t('choose');
    $('#tagline').textContent = L(S?.tagline);
    renderPanels();
  }

  function openWifi() {
    const name = S?.wifiName, pass = S?.wifiPass;
    $('#wifiBody').innerHTML = name || pass
      ? `${name ? `<div class="wifi-row"><div><span>${t('wifiName')}</span><b>${esc(name)}</b></div></div>` : ''}
         ${pass ? `<div class="wifi-row"><div><span>${t('wifiPass')}</span><b>${esc(pass)}</b></div><button class="copy" id="copyPass">${t('copy')}</button></div>` : ''}`
      : `<p class="note">${t('noWifi')}</p>`;
    $('#wifiSheet').hidden = false;
  }

  document.querySelectorAll('.langs').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    lang = b.dataset.lang; store.set('rl_lang', lang); render();
  }));
  $('#wifiBtn').addEventListener('click', openWifi);
  $('#wifiSheet').addEventListener('click', async e => {
    if (e.target.closest('[data-close]')) $('#wifiSheet').hidden = true;
    if (e.target.id === 'copyPass') { try { await navigator.clipboard.writeText(S.wifiPass); toast(t('copied')); } catch {} }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') $('#wifiSheet').hidden = true; });
  ['#waBtn', '#igBtn'].forEach(sel => $(sel).addEventListener('click', e => { if ($(sel).getAttribute('href') === '#') { e.preventDefault(); toast(t('soon')); } }));

  render(); links();
  if (location.hash === '#menu') showChooser(false);
  fetch('data/menu.json?v=' + Date.now()).then(r => r.json()).then(d => {
    S = d.settings;
    if (S.welcomeVer && !welcomeVideo.dataset.ver) {
      welcomeVideo.dataset.ver = S.welcomeVer;
      welcomeVideo.poster = 'assets/video/welcome.jpg?v=' + S.welcomeVer;
      welcomeVideo.src = 'assets/video/welcome.mp4?v=' + S.welcomeVer;
      if (!$('#welcome').hidden) play(welcomeVideo);
    }
    if (Array.isArray(d.sections) && d.sections.every(s => s.video)) sections = d.sections;
    render(); links();
  }).catch(() => {});
})();
