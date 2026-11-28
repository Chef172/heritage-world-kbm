/* Chef KBM - shared helpers (used by the public site and the admin panel) */
(function () {
  'use strict';
  const C = (window.CHEF = window.CHEF || {});

  // field: [key, type, required, private]
  C.T = {
    chefs: { sec: 'pc', title: 'full_name', facets: ['country', 'specialty'],
      text: ['full_name', 'specialty', 'city', 'country', 'bio', 'qualifications'],
      fields: [['full_name','text',1],['photo_path','img',0],['country','text',1],['city','text',1],['specialty','text',1],['experience_years','num',0],['qualifications','area',0],['bio','area',1],['phone','tel',1,1],['email','email',0,1]] },
    recipes: { sec: 'pr', title: 'title', facets: ['country', 'wilaya'],
      text: ['title', 'chef_name', 'ingredients', 'wilaya', 'country', 'history'],
      fields: [['title','text',1],['photo_path','img',0],['ingredients','area',1],['steps','area',1],['history','area',0],['chef_name','text',1],['chef_photo_path','img',0],['country','text',1],['wilaya','text',1],['phone','tel',0,1],['email','email',0,1]] },
    job_offers: { sec: 'pj', title: 'position', facets: ['position', 'city', 'country'],
      text: ['position', 'org_name', 'city', 'country', 'description'],
      fields: [['org_name','text',1],['position','text',1],['city','text',1],['country','text',1],['experience','text',0],['salary','text',0],['description','area',0],['contact','text',1],['phone','tel',0,1]] },
    job_requests: { sec: 'pd', title: 'full_name', facets: ['profession', 'country', 'city'],
      text: ['full_name', 'profession', 'city', 'country', 'qualifications'],
      fields: [['full_name','text',1],['photo_path','img',0],['profession','text',1],['experience','text',0],['qualifications','area',0],['country','text',1],['city','text',1],['cv_path','pdf',0],['contact_public','text',0],['phone','tel',1,1],['email','email',0,1]] }
  };

  const L = (ar, fr, en) => ({ ar, fr, en });
  C.LBL = {
    full_name: L('الاسم الكامل','Nom complet','Full name'), photo_path: L('الصورة','Photo','Photo'),
    country: L('البلد','Pays','Country'), city: L('المدينة','Ville','City'),
    specialty: L('التخصص','Spécialité','Specialty'), experience_years: L('سنوات الخبرة','Années d’expérience','Years of experience'),
    qualifications: L('المؤهلات','Qualifications','Qualifications'), bio: L('نبذة تعريفية','Présentation','About'),
    phone: L('رقم الهاتف','Téléphone','Phone'), email: L('البريد الإلكتروني','E-mail','Email'),
    title: L('اسم الوصفة','Nom de la recette','Recipe name'), ingredients: L('المكونات (كل مكوّن في سطر)','Ingrédients (un par ligne)','Ingredients (one per line)'),
    steps: L('طريقة التحضير (كل خطوة في سطر)','Préparation (une étape par ligne)','Method (one step per line)'),
    history: L('تاريخ الوصفة وأصلها','Histoire et origine','History and origin'),
    chef_name: L('اسم الطاهي صاحب الوصفة','Nom du chef','Chef’s name'), chef_photo_path: L('صورة الطاهي','Photo du chef','Chef’s photo'),
    wilaya: L('الولاية','Wilaya','Wilaya'), org_name: L('اسم المؤسسة','Établissement','Organization'),
    position: L('المنصب','Poste','Position'), experience: L('الخبرة المطلوبة / الخبرة','Expérience','Experience'),
    salary: L('الراتب (إن توفر)','Salaire (si disponible)','Salary (if available)'),
    description: L('وصف','Description','Description'), contact: L('طريقة التواصل (تظهر للعموم)','Moyen de contact (public)','Contact method (public)'),
    profession: L('المهنة','Métier','Profession'), cv_path: L('السيرة الذاتية PDF (لا تظهر للعموم)','CV en PDF (non public)','CV as PDF (not public)'),
    contact_public: L('وسيلة تواصل اختيارية (تظهر للعموم)','Contact facultatif (public)','Optional contact (public)'),
    status: L('الحالة','Statut','Status')
  };

  C.h = (tag, p, ...kids) => {
    const e = document.createElement(tag);
    for (const [a, v] of Object.entries(p || {})) {
      if (v == null || v === false) continue;
      if (a === 'class') e.className = v;
      else if (a === 'text') e.textContent = v;
      else if (a.slice(0, 2) === 'on') e.addEventListener(a.slice(2), v);
      else e.setAttribute(a, v === true ? '' : v);
    }
    for (const c of kids.flat()) {
      if (c == null || c === false) continue;
      e.append(c.nodeType ? c : document.createTextNode(String(c)));
    }
    return e;
  };

  C.compress = (file, max = 900) => new Promise((res, rej) => {
    if (!/^image\//.test(file.type)) return rej(new Error('type'));
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      URL.revokeObjectURL(url);
      const r = Math.min(1, max / Math.max(im.width, im.height));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.width * r)); c.height = Math.max(1, Math.round(im.height * r));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      c.toBlob(b => (b ? res(b) : rej(new Error('blob'))), 'image/jpeg', 0.82);
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('img')); };
    im.src = url;
  });

  // Build a form for a table. opts: {admin, values, consentText, privNote, honeypot}
  C.buildForm = (table, lang, opts = {}) => {
    const m = C.T[table], v = opts.values || {};
    const lb = k => (C.LBL[k] && (C.LBL[k][lang] || C.LBL[k].ar)) || k;
    const f = C.h('form', { class: 'form', novalidate: true, 'data-table': table });
    m.fields.forEach(([k, t, req, priv]) => {
      const id = 'f_' + table + '_' + k;
      let el;
      if (t === 'area') el = C.h('textarea', { id, name: k, rows: 4, maxlength: 4000 });
      else if (t === 'img') el = C.h('input', { id, name: k, type: 'file', accept: 'image/*' });
      else if (t === 'pdf') el = C.h('input', { id, name: k, type: 'file', accept: 'application/pdf' });
      else el = C.h('input', { id, name: k, type: t === 'num' ? 'number' : t, maxlength: 200, min: t === 'num' ? 0 : null, max: t === 'num' ? 70 : null });
      if (t === 'tel' || t === 'email') el.setAttribute('dir', 'ltr');
      if (t !== 'img' && t !== 'pdf' && v[k] != null) el.value = v[k];
      f.append(C.h('label', { for: id }, lb(k) + (req && !opts.admin ? ' *' : '') + (priv ? ' (' + (opts.privNote || '') + ')' : '')), el);
      if ((t === 'img' || t === 'pdf') && v[k]) f.append(C.h('p', { class: 'hint', text: '✓ ' + v[k] }));
    });
    if (!opts.admin) {
      f.append(C.h('input', { name: 'website', type: 'text', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true', style: 'position:absolute;top:0;inset-inline-start:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden' }));
      f.append(C.h('label', { class: 'chk' }, C.h('input', { type: 'checkbox', name: 'consent' }), C.h('span', { text: opts.consentText || '' })));
    }
    return f;
  };

  C.readForm = (form, table) => {
    const m = C.T[table], out = { vals: {}, files: {}, priv: {}, missing: [], hp: '', consent: true };
    m.fields.forEach(([k, t, req, priv]) => {
      const el = form.elements[k];
      if (!el) return;
      if (t === 'img' || t === 'pdf') { out.files[k] = el.files && el.files[0] ? el.files[0] : null; return; }
      let val = el.value.trim();
      if (req && !val) out.missing.push(k);
      if (t === 'num') val = val === '' ? null : Number(val);
      else if (val === '') val = null;
      (priv ? out.priv : out.vals)[k] = val;
    });
    if (form.elements.website) out.hp = form.elements.website.value;
    if (form.elements.consent) out.consent = form.elements.consent.checked;
    return out;
  };

  // Save (insert or update). Visitors can only insert; the database forces status = pending.
  C.save = async (db, table, rd, o = {}) => {
    const m = C.T[table], id = o.id || crypto.randomUUID(), row = { ...rd.vals };
    for (const [k, t] of m.fields) {
      if (t !== 'img' && t !== 'pdf') continue;
      const file = rd.files[k];
      if (!file) continue;
      const isPdf = t === 'pdf';
      if (isPdf && (file.type !== 'application/pdf' || file.size > 3 * 1024 * 1024)) throw new Error('pdf');
      const body = isPdf ? file : await C.compress(file);
      const path = table + '/' + id + '-' + k + (isPdf ? '.pdf' : '.jpg');
      const { error } = await db.storage.from(isPdf ? 'cv' : 'media').upload(path, body, { contentType: isPdf ? 'application/pdf' : 'image/jpeg', upsert: !!o.existing });
      if (error) throw error;
      row[k] = path;
    }
    const hasPriv = Object.values(rd.priv).some(x => x);
    if (o.existing) {
      const { error } = await db.from(table).update(row).eq('id', id);
      if (error) throw error;
      if (hasPriv || o.admin) {
        const { data } = await db.from('private_contacts').select('id').eq('ref_table', table).eq('ref_id', id).limit(1);
        if (data && data[0]) { const r = await db.from('private_contacts').update(rd.priv).eq('id', data[0].id); if (r.error) throw r.error; }
        else if (hasPriv) { const r = await db.from('private_contacts').insert({ ref_table: table, ref_id: id, ...rd.priv }); if (r.error) throw r.error; }
      }
    } else {
      row.id = id;
      if (o.admin) row.status = 'approved';
      const { error } = await db.from(table).insert(row);
      if (error) throw error;
      if (hasPriv) { const r = await db.from('private_contacts').insert({ ref_table: table, ref_id: id, ...rd.priv }); if (r.error) throw r.error; }
    }
    return id;
  };
})();
