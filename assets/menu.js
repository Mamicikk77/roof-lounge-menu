(() => {
  const { allergens: AL, tags: TG, money, esc } = window.RL;
  const $ = s => document.querySelector(s);

  const UI = {
    tr: { menu: 'Menü', search: 'Ürün ara…', cancel: 'Vazgeç', filters: 'Filtreler', diet: 'Beslenme', allergenEx: 'Şunları içermesin', allergenHint: 'Seçtiğiniz alerjenleri içeren ürünler gizlenir.', clear: 'Temizle', apply: 'Uygula', kcal: 'Kalori', portion: 'Porsiyon', allergens: 'Alerjenler', noAllergen: 'Bilinen alerjen içermez', noResult: 'Sonuç bulunamadı', noResultHint: 'Aramanızı veya filtreleri değiştirmeyi deneyin.', items: 'ürün', soldOut: 'Tükendi', age: 'Alkollü içecekler ve nargile 18 yaş altına satılmaz.', disclaimer: 'Kalori değerleri ortalama tahmini değerlerdir. Alerjen bilgileri tedarikçi bilgilerine dayanır; çapraz bulaşma riski için lütfen personelimize danışın.', phone: 'Telefon', address: 'Adres', hours: 'Çalışma Saatleri', wifi: 'Wi-Fi', password: 'Şifre', copy: 'Kopyala', copied: 'Kopyalandı', updated: 'Son güncelleme', results: 'Arama sonuçları', noalc: 'Alkolsüz' },
    en: { menu: 'Menu', search: 'Search the menu…', cancel: 'Cancel', filters: 'Filters', diet: 'Diet', allergenEx: 'Exclude allergens', allergenHint: 'Items containing the selected allergens will be hidden.', clear: 'Clear', apply: 'Apply', kcal: 'Calories', portion: 'Portion', allergens: 'Allergens', noAllergen: 'No known allergens', noResult: 'No results', noResultHint: 'Try a different search or adjust filters.', items: 'items', soldOut: 'Sold out', age: 'Alcohol and hookah are not served to under-18s.', disclaimer: 'Calorie values are average estimates. Allergen information is based on supplier data; please ask our staff about cross-contamination.', phone: 'Phone', address: 'Address', hours: 'Opening Hours', wifi: 'Wi-Fi', password: 'Password', copy: 'Copy', copied: 'Copied', updated: 'Last updated', results: 'Search results', noalc: 'Alcohol-free' },
    ru: { menu: 'Меню', search: 'Поиск по меню…', cancel: 'Отмена', filters: 'Фильтры', diet: 'Питание', allergenEx: 'Исключить аллергены', allergenHint: 'Блюда с выбранными аллергенами будут скрыты.', clear: 'Сбросить', apply: 'Применить', kcal: 'Калории', portion: 'Порция', allergens: 'Аллергены', noAllergen: 'Без известных аллергенов', noResult: 'Ничего не найдено', noResultHint: 'Измените запрос или фильтры.', items: 'поз.', soldOut: 'Нет в наличии', age: 'Алкоголь и кальян не продаются лицам младше 18 лет.', disclaimer: 'Калорийность указана приблизительно. Информация об аллергенах основана на данных поставщиков; о перекрёстном контакте уточняйте у персонала.', phone: 'Телефон', address: 'Адрес', hours: 'Часы работы', wifi: 'Wi-Fi', password: 'Пароль', copy: 'Копировать', copied: 'Скопировано', updated: 'Обновлено', results: 'Результаты поиска', noalc: 'Без алкоголя' },
  };

  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
  const detectLang = () => { const n = (navigator.language || 'tr').slice(0, 2); return ['tr', 'en', 'ru'].includes(n) ? n : (['uk', 'be', 'kk'].includes(n) ? 'ru' : 'en'); };
  const params = new URLSearchParams(location.search);
  const qsLang = params.get('lang');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const S = {
    data: null,
    lang: ['tr', 'en', 'ru'].includes(qsLang) ? qsLang : (store.get('rl_lang') || detectLang()),
    section: params.get('s'),
    q: '',
    exclude: new Set(),
    diet: new Set(),
  };
  const t = k => UI[S.lang][k];
  const L = o => (o && (o[S.lang] || o.tr)) || '';
  const sec = () => S.data.sections.find(s => s.id === S.section);

  /* ---------- Yükleme ---------- */
  async function load() {
    try {
      const r = await fetch('data/menu.json?v=' + Date.now());
      S.data = await r.json();
      const usable = S.data.sections.filter(s => S.data.categories.some(c => c.active && c.section === s.id));
      if (!usable.some(s => s.id === S.section)) S.section = usable[0]?.id;
      S.data.sections = usable;
      renderAll(); setVideo();
    } catch {
      $('#list').innerHTML = '<div class="empty"><b>:(</b>Menü yüklenemedi / Menu could not be loaded</div>';
    }
  }

  /* ---------- Bölüm videosu ---------- */
  const video = $('#heroVideo');
  function setVideo() {
    const s = sec(); if (!s) return;
    const ver = s.ver || 3, src = (s.video || '') + '?v=' + ver, poster = s.poster ? s.poster + '?v=' + ver : '';
    if (video.dataset.src === src) return;
    video.classList.add('swap');
    setTimeout(() => {
      video.dataset.src = src;
      video.poster = poster;
      video.style.backgroundImage = poster ? `url("${poster}")` : '';
      video.src = src;
      if (!reduced) video.play?.().catch(() => {});
      video.classList.remove('swap');
    }, video.dataset.src ? 250 : 0);
  }
  ['pointerdown', 'touchstart'].forEach(ev => document.addEventListener(ev, () => { if (!reduced && video.paused) video.play?.().catch(() => {}); }, { once: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !reduced) video.play?.().catch(() => {}); });

  /* ---------- Filtreler ---------- */
  const passes = p => {
    if (!p.active) return false;
    if (S.diet.has('vegan') && !p.tags.includes('vegan')) return false;
    if (S.diet.has('veg') && !(p.tags.includes('veg') || p.tags.includes('vegan'))) return false;
    if (S.diet.has('noalc') && p.tags.includes('alc')) return false;
    for (const a of S.exclude) if (p.allergens.includes(a)) return false;
    if (S.q) {
      const hay = [p.name.tr, p.name.en, p.name.ru, p.desc.tr, p.desc.en, p.desc.ru].join(' ').toLocaleLowerCase('tr');
      if (!S.q.split(/\s+/).every(w => hay.includes(w))) return false;
    }
    return true;
  };

  /* ---------- Render ---------- */
  function renderAll() {
    document.documentElement.lang = S.lang;
    document.querySelectorAll('.langs button').forEach(b => b.classList.toggle('on', b.dataset.lang === S.lang));
    const st = S.data.settings, s = sec();
    $('#heroKicker').textContent = S.q ? t('results') : t('menu');
    $('#heroTitle').textContent = S.q ? '“' + $('#searchInput').value.trim() + '”' : L(s?.name);
    $('#heroSub').textContent = S.q ? '' : L(s?.sub);
    document.title = `${L(s?.name) || t('menu')} · Roof Lounge`;
    $('#notice').textContent = L(st.notice);
    $('#footMeta').textContent = S.data.updatedAt ? `${t('updated')}: ${new Date(S.data.updatedAt).toLocaleDateString(S.lang === 'en' ? 'en-GB' : S.lang)}` : '';
    $('#searchInput').placeholder = t('search');
    $('#searchClose').textContent = t('cancel');
    $('#filterDot').hidden = !(S.exclude.size || S.diet.size);
    $('#backBtn').href = `index.html?lang=${S.lang}#menu`;
    renderSections();
    renderList();
  }

  function renderSections() {
    $('#sections').innerHTML = S.data.sections.map(s => `<button role="tab" aria-selected="${s.id === S.section && !S.q}" data-sec="${esc(s.id)}" class="${s.id === S.section && !S.q ? 'on' : ''}">${esc(L(s.name))}</button>`).join('');
  }

  function itemHTML(p) {
    const cur = S.data.settings.currency;
    const multi = p.variants.length > 1;
    const priceTxt = multi ? `<small>${esc(L(p.variants[0].label))}</small>${money(p.variants[0].price, cur)}` : money(p.price, cur);
    const badges = [
      p.soldOut ? `<span class="badge sold">${t('soldOut')}</span>` : '',
      ...p.tags.filter(x => x !== 'alc' && TG[x]).slice(0, 2).map(x => `<span class="badge ${x}">${esc(TG[x][S.lang])}</span>`),
    ].join('');
    const kcal = p.kcal != null && p.kcal !== '' ? `<span class="kcal">${p.kcal} kcal</span>` : '';
    const al = p.allergens.length ? `<span class="al" aria-label="${esc(t('allergens'))}">${p.allergens.slice(0, 6).map(a => `<span title="${esc(AL[a][S.lang])}">${AL[a].i}</span>`).join('')}</span>` : '';
    const meta = badges + kcal + al;
    return `<button class="item${p.soldOut ? ' sold' : ''}" data-id="${esc(p.id)}">
      <div class="it-text">
        <div class="it-head"><h3>${esc(L(p.name))}</h3><span class="lead" aria-hidden="true"></span><span class="price">${priceTxt}</span></div>
        ${L(p.desc) ? `<p>${esc(L(p.desc))}</p>` : ''}
        ${meta ? `<div class="meta">${meta}</div>` : ''}
      </div>
      ${p.image ? `<div class="thumb"><img src="${esc(p.image)}" alt="" loading="lazy" decoding="async"></div>` : ''}
    </button>`;
  }

  function renderList() {
    const { categories, products } = S.data;
    const cats = categories.filter(c => c.active && (S.q || c.section === S.section)).sort((a, b) => a.order - b.order);
    let html = '', chips = '', n = 0, ageShown = false;
    for (const c of cats) {
      const items = products.filter(p => p.category === c.id && passes(p)).sort((a, b) => a.order - b.order);
      if (!items.length) continue;
      n++;
      chips += `<button class="chip" data-cat="${esc(c.id)}">${esc(L(c.name))}</button>`;
      const needsAge = !S.q && !ageShown && (c.section === 'hookah' || items.some(p => p.tags.includes('alc')));
      if (needsAge) ageShown = true;
      html += `<section class="cat" id="c-${esc(c.id)}" data-cat="${esc(c.id)}">
        <div class="cat-head"><span class="cat-no">${String(n).padStart(2, '0')}</span><h2>${esc(L(c.name))}</h2><span class="count">${items.length} ${t('items')}</span></div>
        <div class="cat-rule"></div>
        ${needsAge ? `<div class="age-note"><b>18+</b>${t('age')}</div>` : ''}
        ${items.map(itemHTML).join('')}</section>`;
    }
    $('#list').innerHTML = html || `<div class="empty"><b>${t('noResult')}</b>${t('noResultHint')}</div>`;
    $('#chips').innerHTML = chips;
    observe();
  }

  /* ---------- Kategori takibi ---------- */
  let io;
  function observe() {
    io && io.disconnect();
    io = new IntersectionObserver(entries => {
      const vis = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (!vis) return;
      const id = vis.target.dataset.cat;
      document.querySelectorAll('.chip').forEach(ch => {
        const on = ch.dataset.cat === id; ch.classList.toggle('on', on);
        if (on) { const box = $('#chips'); box.scrollTo({ left: ch.offsetLeft - box.clientWidth / 2 + ch.clientWidth / 2 }); }
      });
    }, { rootMargin: '-140px 0px -60% 0px' });
    document.querySelectorAll('.cat').forEach(s => io.observe(s));
  }

  /* ---------- Sayfalar (sheet) ---------- */
  function openSheet(id) { $(id).hidden = false; document.body.classList.add('lock'); }
  function closeSheets() { document.querySelectorAll('.sheet').forEach(s => s.hidden = true); document.body.classList.remove('lock'); }
  document.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeSheets(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheets(); });

  function openProduct(id) {
    const p = S.data.products.find(x => x.id === id); if (!p) return;
    const cat = S.data.categories.find(c => c.id === p.category);
    const cur = S.data.settings.currency;
    const media = $('#pdMedia');
    media.classList.toggle('none', !p.image);
    media.innerHTML = p.image ? `<img src="${esc(p.image)}" alt="${esc(L(p.name))}">` : '';
    $('#pdCat').textContent = L(cat?.name);
    $('#pdName').textContent = L(p.name);
    $('#pdTags').innerHTML = [p.soldOut ? `<span class="badge sold">${t('soldOut')}</span>` : '', ...p.tags.filter(x => TG[x]).map(x => `<span class="badge ${x}">${esc(TG[x][S.lang])}</span>`)].join('');
    $('#pdDesc').textContent = L(p.desc);
    $('#pdDesc').hidden = !L(p.desc);
    $('#pdPrices').innerHTML = (p.variants.length ? p.variants : [{ label: null, price: p.price }])
      .map(v => `<div class="row"><span>${v.label ? esc(L(v.label)) : esc(L(p.name))}</span><span class="lead" aria-hidden="true"></span><b>${money(v.price, cur)}</b></div>`).join('');
    const facts = [];
    if (p.kcal != null && p.kcal !== '') facts.push(`<div class="fact"><span>${t('kcal')}</span><b>~${p.kcal} kcal</b></div>`);
    if (p.portion) facts.push(`<div class="fact"><span>${t('portion')}</span><b>${esc(p.portion)}</b></div>`);
    $('#pdFacts').innerHTML = facts.join('');
    $('#pdAllergens').innerHTML = cat?.section === 'hookah' ? '' : `<h3>${t('allergens')}</h3>` + (p.allergens.length
      ? `<ul>${p.allergens.map(a => `<li><span>${AL[a].i}</span>${esc(AL[a][S.lang])}</li>`).join('')}</ul>`
      : `<div class="none">✓ ${t('noAllergen')}</div>`) + `<p class="disclaimer">${t('disclaimer')}</p>`;
    openSheet('#productSheet');
    $('#productSheet .sheet-panel').scrollTop = 0;
  }

  function renderFilter() {
    $('#fTitle').textContent = t('filters');
    $('#fDietTitle').textContent = t('diet');
    $('#fAllergenTitle').textContent = t('allergenEx');
    $('#fAllergenHint').textContent = t('allergenHint');
    $('#fClear').textContent = t('clear');
    $('#fApply').textContent = t('apply');
    $('#fDiet').innerHTML = [['veg', TG.veg[S.lang], TG.veg.i], ['vegan', TG.vegan[S.lang], TG.vegan.i], ['noalc', t('noalc'), '🚫']].map(([k, label, i]) =>
      `<button class="tgl${S.diet.has(k) ? ' on' : ''}" data-diet="${k}"><span>${i}</span>${esc(label)}</button>`).join('');
    $('#fAllergens').innerHTML = Object.entries(AL).map(([k, v]) =>
      `<button class="tgl ex${S.exclude.has(k) ? ' on' : ''}" data-al="${k}"><span>${v.i}</span>${esc(v[S.lang])}</button>`).join('');
  }

  function renderInfo() {
    const s = S.data.settings, rows = [];
    if (s.phone) rows.push(`<div class="info-row"><div class="ico">☏</div><div><span>${t('phone')}</span><a href="tel:${esc(s.phone.replace(/\s/g, ''))}">${esc(s.phone)}</a></div></div>`);
    const wa = (s.whatsapp || '').replace(/[^\d]/g, '');
    if (wa) rows.push(`<div class="info-row"><div class="ico">✆</div><div><span>WhatsApp</span><a href="https://wa.me/${wa}" target="_blank" rel="noopener">+${esc(wa)}</a></div></div>`);
    if (s.address) rows.push(`<div class="info-row"><div class="ico">⌖</div><div><span>${t('address')}</span><a href="${esc(s.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.name + ' ' + s.address))}" target="_blank" rel="noopener">${esc(s.address)}</a></div></div>`);
    if (s.hours) rows.push(`<div class="info-row"><div class="ico">◷</div><div><span>${t('hours')}</span>${esc(s.hours)}</div></div>`);
    if (s.wifiName) rows.push(`<div class="info-row"><div class="ico">≋</div><div><span>${t('wifi')}</span>${esc(s.wifiName)}${s.wifiPass ? `<br><span>${t('password')}</span>${esc(s.wifiPass)}` : ''}</div>${s.wifiPass ? `<button class="copy" data-copy="${esc(s.wifiPass)}">${t('copy')}</button>` : ''}</div>`);
    if (s.instagram) { const ig = s.instagram.replace(/^@/, ''); rows.push(`<div class="info-row"><div class="ico">◎</div><div><span>Instagram</span><a href="https://instagram.com/${esc(ig)}" target="_blank" rel="noopener">@${esc(ig)}</a></div></div>`); }
    $('#infoBody').innerHTML = `<h2 class="info-title">${esc(s.name)}</h2><p class="hint">${esc(L(s.tagline))}</p>${rows.join('')}`;
  }

  /* ---------- Olaylar ---------- */
  document.querySelector('.langs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    S.lang = b.dataset.lang; store.set('rl_lang', S.lang); renderAll();
  });
  $('#sections').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    S.section = b.dataset.sec;
    if (S.q) { S.q = ''; $('#searchInput').value = ''; $('#searchbar').hidden = true; }
    history.replaceState(null, '', `menu.html?s=${encodeURIComponent(S.section)}`);
    renderAll(); setVideo();
    const top = $('#sticky').getBoundingClientRect().top + scrollY;
    if (scrollY > top) window.scrollTo({ top, behavior: 'smooth' });
  });
  $('#chips').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    const el = document.getElementById('c-' + b.dataset.cat);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - $('#sticky').offsetHeight + 8, behavior: 'smooth' });
  });
  $('#list').addEventListener('click', e => { const b = e.target.closest('.item'); if (b) openProduct(b.dataset.id); });
  $('#searchBtn').addEventListener('click', () => { $('#searchbar').hidden = false; $('#searchInput').focus(); });
  $('#searchClose').addEventListener('click', () => { S.q = ''; $('#searchInput').value = ''; $('#searchbar').hidden = true; renderAll(); });
  let tmr;
  $('#searchInput').addEventListener('input', e => {
    clearTimeout(tmr);
    tmr = setTimeout(() => { S.q = e.target.value.trim().toLocaleLowerCase('tr'); renderAll(); }, 160);
  });
  $('#filterBtn').addEventListener('click', () => { renderFilter(); openSheet('#filterSheet'); });
  $('#filterSheet').addEventListener('click', e => {
    const d = e.target.closest('[data-diet]'), a = e.target.closest('[data-al]');
    if (d) { const k = d.dataset.diet; S.diet.has(k) ? S.diet.delete(k) : S.diet.add(k); }
    if (a) { const k = a.dataset.al; S.exclude.has(k) ? S.exclude.delete(k) : S.exclude.add(k); }
    if (e.target.id === 'fClear') { S.diet.clear(); S.exclude.clear(); }
    if (d || a || e.target.id === 'fClear') { renderFilter(); renderList(); $('#filterDot').hidden = !(S.exclude.size || S.diet.size); }
  });
  $('#infoBtn').addEventListener('click', () => { renderInfo(); openSheet('#infoSheet'); });
  $('#infoSheet').addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = t('copied'); } catch {}
  });

  load();
})();
