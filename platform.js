/* HERITAGE WORLD - public platform sections (chefs, recipes, job offers, job requests) */
(function () {
  'use strict';
  const C = window.CHEF, h = C.h;
  const CFG = window.CHEF_CONFIG || {};
  const ready = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && /^https:\/\//.test(CFG.SUPABASE_URL) && window.supabase && window.supabase.createClient);
  const db = ready ? window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY, { auth: { persistSession: false } }) : null;
  const lang = () => (typeof LANG !== 'undefined' ? LANG : 'ar');
  const base = () => String(CFG.SUPABASE_URL || '').replace(/\/$/, '');
  const pub = p => (p && /^[a-z_]+\/[0-9a-f-]{36}-[a-z_]+\.jpg$/.test(p) ? base() + '/storage/v1/object/public/media/' + p : '');

  const S = {
    ar: { pc_t:'شخصيات بارزة', pc_i:'سجّل نفسك كطاهٍ جزائري من داخل الجزائر أو خارجها. يظهر ملفك بعد مراجعة الإدارة.', pr_t:'وصفات الطهاة', pr_i:'شارك وصفة من وصفات الطهاة الجزائريين. تُنشر بعد موافقة الإدارة.', pj_t:'عروض العمل', pj_i:'للمطاعم والفنادق وشركات الإطعام والمؤسسات: انشر عرض عمل ليراه الطهاة.', pd_t:'طلبات العمل', pd_i:'للطهاة والمهنيين: انشر طلب عمل ليراه أصحاب العمل.',
      add_pc:'سجّل كطاهٍ', add_pr:'أضف وصفة', add_pj:'انشر عرض عمل', add_pd:'انشر طلب عمل', search:'ابحث...', all:'الكل', none:'لا توجد نتائج بعد.', loading:'جارٍ التحميل...', err:'تعذّر الاتصال بقاعدة البيانات. حاول لاحقًا.', ok:'تم الإرسال. سيظهر بعد مراجعة الإدارة.', consent:'أوافق على نشر البيانات المعروضة في هذا النموذج بعد مراجعة الإدارة. رقم هاتفي وبريدي لا يظهران للعموم.', priv:'خاص: لا يظهر للعموم', send:'إرسال', cancel:'إلغاء', wait:'انتظر قليلًا قبل إرسال طلب آخر.', req:'أكمل الحقول المطلوبة: ', needc:'يجب الموافقة على الشرط.', bigfile:'ملف غير صالح أو كبير جدًا.', soon:'هذه الأقسام ستعمل فور ربط قاعدة البيانات (انظر ملف README).', years:'سنة خبرة', by:'صاحب الوصفة', ing:'المكونات', stp:'الطريقة', his:'التاريخ', contact:'للتواصل' },
    fr: { pc_t:'Personnalités marquantes', pc_i:'Inscrivez-vous comme chef algérien, en Algérie ou à l’étranger. Votre profil apparaît après validation par l’administration.', pr_t:'Recettes des Chefs', pr_i:'Partagez une recette de chef algérien. Elle est publiée après validation.', pj_t:'Offres d’emploi', pj_i:'Restaurants, hôtels, sociétés de restauration et institutions: publiez une offre pour les chefs.', pd_t:'Demandes d’emploi', pd_i:'Chefs et professionnels: publiez une demande d’emploi visible par les employeurs.',
      add_pc:'M’inscrire comme chef', add_pr:'Ajouter une recette', add_pj:'Publier une offre', add_pd:'Publier une demande', search:'Rechercher...', all:'Tous', none:'Aucun résultat pour l’instant.', loading:'Chargement...', err:'Connexion à la base de données impossible. Réessayez plus tard.', ok:'Envoyé. Ce sera visible après validation.', consent:'J’accepte la publication des données affichées dans ce formulaire après validation. Mon téléphone et mon e-mail ne sont pas publics.', priv:'privé: non public', send:'Envoyer', cancel:'Annuler', wait:'Patientez avant d’envoyer une autre demande.', req:'Complétez les champs obligatoires : ', needc:'Vous devez accepter la condition.', bigfile:'Fichier invalide ou trop volumineux.', soon:'Ces sections fonctionneront dès que la base de données sera connectée (voir README).', years:'ans d’expérience', by:'Auteur', ing:'Ingrédients', stp:'Préparation', his:'Histoire', contact:'Contact' },
    en: { pc_t:'Notable Figures', pc_i:'Register as an Algerian chef, in Algeria or abroad. Your profile appears after administrator review.', pr_t:'Chefs’ Recipes', pr_i:'Share a recipe from Algerian chefs. It is published after approval.', pj_t:'Job Offers', pj_i:'Restaurants, hotels, catering companies and institutions: post a job offer for chefs.', pd_t:'Job Requests', pd_i:'Chefs and professionals: post a job request for employers to see.',
      add_pc:'Register as a chef', add_pr:'Add a recipe', add_pj:'Post a job offer', add_pd:'Post a job request', search:'Search...', all:'All', none:'No results yet.', loading:'Loading...', err:'Could not reach the database. Try again later.', ok:'Sent. It will appear after review.', consent:'I agree to publish the data shown in this form after review. My phone and email are not made public.', priv:'private: not public', send:'Send', cancel:'Cancel', wait:'Please wait before sending another request.', req:'Fill in the required fields: ', needc:'You must accept the condition.', bigfile:'Invalid or too large file.', soon:'These sections will work as soon as the database is connected (see README).', years:'years of experience', by:'Recipe by', ing:'Ingredients', stp:'Method', his:'History', contact:'Contact' }
  };
  const s = k => (S[lang()] && S[lang()][k]) || S.ar[k] || k;
  const lb = k => (C.LBL[k] && (C.LBL[k][lang()] || C.LBL[k].ar)) || k;

  const st = {};
  Object.keys(C.T).forEach(t => (st[t] = { rows: [], loaded: false, loading: false, error: false, f: { q: '' }, open: false, msg: '', box: null, list: null }));

  async function load(t) {
    const x = st[t];
    if (!db || x.loaded || x.loading) return;
    x.loading = true; renderList(t);
    const { data, error } = await db.from(t).select('*').eq('status', 'approved').order('created_at', { ascending: false }).limit(300);
    x.loading = false;
    if (error) { x.error = true; console.error(error); } else { x.rows = data || []; x.loaded = true; x.error = false; }
    renderTab(t);
  }

  function lines(txt) { return String(txt || '').split('\n').map(z => z.trim()).filter(Boolean); }

  function card(t, r) {
    const img = (p, cls) => { const u = pub(p); return u ? h('img', { class: cls || 'pimg', src: u, alt: '', loading: 'lazy' }) : null; };
    if (t === 'chefs') return h('article', { class: 'pcard' }, img(r.photo_path), h('div', { class: 'pin' },
      h('h3', { text: r.full_name }), h('p', { class: 'reg', text: r.specialty }),
      h('p', { class: 'meta', text: r.city + ' · ' + r.country + (r.experience_years != null ? ' · ' + r.experience_years + ' ' + s('years') : '') }),
      r.qualifications && h('p', { class: 'meta', text: r.qualifications }), h('p', { text: r.bio })));
    if (t === 'recipes') return h('article', { class: 'pcard' }, img(r.photo_path), h('div', { class: 'pin' },
      h('h3', { text: r.title }),
      h('div', { class: 'by' }, img(r.chef_photo_path, 'av'), h('span', { text: s('by') + ': ' + r.chef_name + ' — ' + r.wilaya + ', ' + r.country })),
      r.history && h('p', { class: 'meta', text: s('his') + ': ' + r.history }),
      h('h4', { text: s('ing') }), h('ul', {}, lines(r.ingredients).map(z => h('li', { text: z }))),
      h('h4', { text: s('stp') }), h('ol', {}, lines(r.steps).map(z => h('li', { text: z })))));
    if (t === 'job_offers') return h('article', { class: 'pcard' }, h('div', { class: 'pin' },
      h('h3', { text: r.position }), h('p', { class: 'reg', text: r.org_name }),
      h('p', { class: 'meta', text: r.city + ' · ' + r.country + (r.experience ? ' · ' + r.experience : '') + (r.salary ? ' · ' + r.salary : '') }),
      r.description && h('p', { text: r.description }), h('p', { class: 'meta', text: s('contact') + ': ' + r.contact })));
    return h('article', { class: 'pcard' }, img(r.photo_path), h('div', { class: 'pin' },
      h('h3', { text: r.full_name }), h('p', { class: 'reg', text: r.profession }),
      h('p', { class: 'meta', text: r.city + ' · ' + r.country + (r.experience ? ' · ' + r.experience : '') }),
      r.qualifications && h('p', { text: r.qualifications }),
      r.contact_public && h('p', { class: 'meta', text: s('contact') + ': ' + r.contact_public })));
  }

  function renderList(t) {
    const x = st[t], m = C.T[t];
    if (!x.list) return;
    x.list.textContent = '';
    if (!ready) { x.list.append(h('p', { class: 'note2', text: s('soon') })); return; }
    if (x.loading) { x.list.append(h('p', { class: 'note2', text: s('loading') })); return; }
    if (x.error) { x.list.append(h('p', { class: 'note2', text: s('err') })); return; }
    const q = (x.f.q || '').toLowerCase();
    const rows = x.rows.filter(r => m.facets.every(k => !x.f[k] || r[k] === x.f[k]) && (!q || m.text.some(k => String(r[k] || '').toLowerCase().includes(q))));
    if (!rows.length) x.list.append(h('p', { class: 'note2', text: s('none') }));
    rows.forEach(r => x.list.append(card(t, r)));
  }

  function filters(t) {
    const x = st[t], m = C.T[t];
    const bar = h('div', { class: 'pbar' }, h('input', { type: 'search', placeholder: s('search'), 'aria-label': s('search'), value: x.f.q || '', oninput: e => { x.f.q = e.target.value; renderList(t); } }));
    m.facets.forEach(k => {
      const vals = [...new Set(x.rows.map(r => r[k]).filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b)));
      const sel = h('select', { 'aria-label': lb(k), onchange: e => { x.f[k] = e.target.value; renderList(t); } }, h('option', { value: '', text: lb(k) + ': ' + s('all') }), vals.map(v => h('option', { value: v, text: v })));
      sel.value = x.f[k] || '';
      bar.append(sel);
    });
    return bar;
  }

  function renderTab(t) {
    const x = st[t], m = C.T[t], sec = document.getElementById(m.sec);
    if (!sec) return;
    if (!ready) return;   // بلا قاعدة بيانات تبقى الأقسام كما كُتبت في index.html (بطاقات الطهاة والوصفات)
    // البطاقات الثابتة المكتوبة في index.html (مثل بطاقات الطهاة المميزين) تبقى ولا تُمسح
    if (!x.keep) x.keep = [...sec.querySelectorAll(':scope > article')];
    sec.textContent = '';
    sec.append(h('h2', { class: 'serif', text: s(m.sec + '_t') }), h('p', { class: 'lead2', text: s(m.sec + '_i') }), ...x.keep);
    const msg = h('p', { class: 'fmsg', role: 'status', 'aria-live': 'polite', text: x.msg || '' });
    if (ready) {
      const wrap = h('div', { class: 'pform' });
      const btn = h('button', { type: 'button', class: 'fbtn main', text: s('add_' + m.sec), onclick: () => { x.open = !x.open; renderTab(t); } });
      sec.append(btn);
      if (x.open) {
        const form = C.buildForm(t, lang(), { consentText: s('consent'), privNote: s('priv') });
        const go = h('button', { type: 'submit', class: 'fbtn main', text: s('send') });
        form.append(h('div', { class: 'fb' }, go, h('button', { type: 'button', class: 'fbtn', text: s('cancel'), onclick: () => { x.open = false; renderTab(t); } })), msg);
        form.addEventListener('submit', async ev => {
          ev.preventDefault();
          const rd = C.readForm(form, t);
          if (rd.hp) return; // bot
          if (rd.missing.length) { msg.textContent = s('req') + rd.missing.map(lb).join(', '); return; }
          if (!rd.consent) { msg.textContent = s('needc'); return; }
          let last = 0; try { last = +localStorage.getItem('chef_last') || 0; } catch (e) {}
          if (Date.now() - last < 30000) { msg.textContent = s('wait'); return; }
          go.disabled = true;
          try {
            await C.save(db, t, rd);
            try { localStorage.setItem('chef_last', String(Date.now())); } catch (e) {}
            x.open = false; x.msg = s('ok'); renderTab(t);
          } catch (e) {
            console.error(e); go.disabled = false;
            msg.textContent = (e && (e.message === 'pdf' || e.message === 'type' || e.message === 'img')) ? s('bigfile') : s('err');
          }
        });
        wrap.append(form);
        sec.append(wrap);
      } else if (x.msg) sec.append(msg);
    }
    sec.append(filters(t));
    x.list = h('div', { class: 'plist' });
    sec.append(x.list);
    renderList(t);
  }

  function renderAll() { Object.keys(C.T).forEach(t => { st[t].msg = ''; renderTab(t); }); }

  Object.keys(C.T).forEach(t => {
    const b = document.querySelector('#tabs [data-t="' + C.T[t].sec + '"]');
    if (b) b.addEventListener('click', () => load(t));
  });
  const orig = window.setLang;
  if (typeof orig === 'function') window.setLang = function (l) { orig(l); renderAll(); };
  renderAll();

  /* «شارك وصفتك»: إرسال مباشر إلى المنصة بدل البريد.
     يعمل فقط عند ربط قاعدة البيانات؛ وبدونه يبقى الإرسال بالبريد كما كان.
     الوصفة تُحفظ بحالة pending ولا تظهر للزوار حتى تقبلها من لوحة الإدارة. */
  (function () {
    const $ = id => document.getElementById(id);
    const send = $('b_send');
    if (!send || !ready) return;
    window.CHEF_DIRECT = true;   // يمنع معالج Netlify Forms في index.html من التكرار
    const msg = $('fmsg'), form = send.closest('.form');
    send.style.display = '';
    ['b_mail', 'b_copy'].forEach(id => { const e = $(id); if (e) e.style.display = 'none'; });
    ['f_vid'].forEach(id => { const e = $(id), l = document.querySelector('label[for="' + id + '"]'); if (e) e.style.display = 'none'; if (l) l.style.display = 'none'; });
    const note = $('sh_direct'); if (note) note.style.display = '';
    const hp = h('input', { name: 'website', type: 'text', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true', style: 'position:absolute;width:1px;height:1px;opacity:0;pointer-events:none' });
    form.append(hp);
    // رسالة «أرفق الملف بالبريد» لا معنى لها في الإرسال المباشر
    $('f_img').addEventListener('change', () => { msg.textContent = ''; });
    const v = id => ($(id).value || '').trim();
    send.addEventListener('click', async () => {
      const need = ['f_name', 'f_phone', 'f_addr', 'f_dish', 'f_ing', 'f_steps'];
      const miss = need.filter(id => !v(id));
      if (miss.length) { msg.textContent = s('req') + miss.map(id => document.querySelector('label[for="' + id + '"]').textContent).join(', '); return; }
      if (!$('f_ok').checked) { msg.textContent = s('needc'); return; }
      if (hp.value) return; // bot
      let last = 0; try { last = +localStorage.getItem('chef_last') || 0; } catch (e) {}
      if (Date.now() - last < 30000) { msg.textContent = s('wait'); return; }
      const vl = v('f_vlink');
      const history = [v('f_hist'), v('f_story'), vl ? '🎥 ' + vl : ''].filter(Boolean).join('\n\n').slice(0, 4000);
      const rd = {
        vals: { title: v('f_dish').slice(0, 200), chef_name: v('f_name').slice(0, 200), wilaya: v('f_addr').slice(0, 200), country: 'الجزائر',
                ingredients: v('f_ing').slice(0, 4000), steps: v('f_steps').slice(0, 4000), history: history || null },
        files: { photo_path: $('f_img').files[0] || null },
        priv: { phone: v('f_phone').slice(0, 200) }
      };
      send.disabled = true; msg.textContent = s('loading');
      try {
        await C.save(db, 'recipes', rd);
        try { localStorage.setItem('chef_last', String(Date.now())); } catch (e) {}
        ['f_name', 'f_phone', 'f_addr', 'f_dish', 'f_hist', 'f_story', 'f_ing', 'f_steps', 'f_vlink', 'f_img'].forEach(id => { $(id).value = ''; });
        $('f_ok').checked = false; const pv = $('f_prev'); if (pv) pv.hidden = true;
        msg.textContent = s('ok');
      } catch (e) {
        console.error(e);
        msg.textContent = (e && (e.message === 'type' || e.message === 'img')) ? s('bigfile') : s('err');
      }
      send.disabled = false;
    });
  })();

  /* إحصاءات الزيارات المجهولة (تعمل فقط عند ربط قاعدة البيانات).
     معرّف عشوائي محفوظ في المتصفح، بلا IP ولا بيانات شخصية، وتحترم Do Not Track. */
  (function () {
    if (!ready || navigator.doNotTrack === '1') return;
    let vid = '';
    try {
      vid = localStorage.getItem('chef_vid') || '';
      if (!/^[0-9a-f-]{36}$/.test(vid)) { vid = crypto.randomUUID(); localStorage.setItem('chef_vid', vid); }
    } catch (e) { return; }
    const log = page => { try { db.rpc('log_view', { p_vid: vid, p_page: page, p_lang: lang() }).then(() => {}, () => {}); } catch (e) {} };
    log('home');
    document.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => log(b.dataset.t)));
  })();
})();
