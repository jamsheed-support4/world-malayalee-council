(function () {
  var KEY = 'wmc.cms.v1', SEQ = 'wmc.cms.seq';
  var read = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var write = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  var now = function () { return new Date().toISOString(); };
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };

  var REGIONS = ['Global', 'America', 'Europe', 'Middle East', 'India', 'Far East & Australia', 'Africa'];
  var TYPES = {
    sections: { label: 'Website sections', singular: 'Section', titleKey: 'name', fixed: true, fields: [
      { k: 'name', l: 'Section', t: 'text', r: 1, ro: 1 },
      { k: 'image', l: 'Banner image (replaces the whole hero artwork, including its lettering)', t: 'image', only: 'hero-banner' },
      { k: 'alt', l: 'Banner description for screen readers (include the wording shown in the image)', t: 'textarea', only: 'hero-banner', r: 1 },
      { k: 'texts', l: 'Text on the website (English and Malayalam)', t: 'textmap', not: 'hero-banner', r: 1 }] },
    news: { label: 'News', singular: 'News article', titleKey: 'title', fields: [
      { k: 'title', l: 'Headline', t: 'text', r: 1 }, { k: 'summary', l: 'Summary (one or two sentences)', t: 'textarea', r: 1 },
      { k: 'body', l: 'Article text', t: 'long', r: 1 }, { k: 'date', l: 'Date of the news', t: 'date', r: 1 },
      { k: 'region', l: 'Region', t: 'select', o: REGIONS, r: 1 }, { k: 'image', l: 'Photograph', t: 'image' }, { k: 'imageAlt', l: 'Photo description (alt text)', t: 'text' },
      { k: 'source', l: 'Source / reference for verification', t: 'text', r: 1 }] },
    events: { label: 'Events', singular: 'Event', titleKey: 'title', fields: [
      { k: 'title', l: 'Event name', t: 'text', r: 1 }, { k: 'startAt', l: 'Starts', t: 'datetime', r: 1 }, { k: 'endAt', l: 'Ends', t: 'datetime' },
      { k: 'venue', l: 'Venue', t: 'text', r: 1 }, { k: 'city', l: 'City and country', t: 'text', r: 1 }, { k: 'region', l: 'Region', t: 'select', o: REGIONS, r: 1 },
      { k: 'description', l: 'Description', t: 'textarea', r: 1 }, { k: 'registration', l: 'Registration route', t: 'select', o: ['WMC enquiry form', 'External registration link', 'No registration needed'], r: 1 },
      { k: 'link', l: 'External link (if any)', t: 'text' }, { k: 'image', l: 'Event image', t: 'image' }] },
    leaders: { label: 'Leaders', singular: 'Leader', titleKey: 'name', fields: [
      { k: 'name', l: 'Full name (as authenticated)', t: 'text', r: 1 }, { k: 'role', l: 'Designation', t: 'text', r: 1 }, { k: 'group', l: 'Shown on the website under', t: 'select', o: ['Principal officers', 'Executive', 'Forum presidents', 'Honorary'], r: 1 }, { k: 'order', l: 'Display order (1 = first)', t: 'text' },
      { k: 'region', l: 'Region', t: 'select', o: REGIONS, r: 1 }, { k: 'tenure', l: 'Tenure', t: 'text', r: 1 }, { k: 'bio', l: 'Short biography', t: 'textarea' }, { k: 'photo', l: 'Portrait (consent required)', t: 'image' }] },
    provinces: { label: 'Provinces', singular: 'Province', titleKey: 'name', fields: [
      { k: 'name', l: 'Province name', t: 'text', r: 1 }, { k: 'region', l: 'Region', t: 'select', o: REGIONS.slice(1), r: 1 }, { k: 'country', l: 'Country', t: 'text', r: 1 },
      { k: 'coverage', l: 'Cities / areas covered', t: 'text' }, { k: 'status', l: 'Approval status', t: 'select', o: ['Approved', 'Under formation'], r: 1 },
      { k: 'contact', l: 'Official contact (designation email only)', t: 'text', r: 1 }, { k: 'description', l: 'About the province', t: 'textarea' }] },
    forums: { label: 'Forums', singular: 'Forum', titleKey: 'name', fields: [
      { k: 'name', l: 'Forum name', t: 'text', r: 1 }, { k: 'objective', l: 'Objectives', t: 'textarea', r: 1 }, { k: 'president', l: 'Global Forum President', t: 'text' },
      { k: 'activities', l: 'Activities', t: 'textarea' }, { k: 'image', l: 'Image', t: 'image' }] },
    projects: { label: 'Projects', singular: 'Project', titleKey: 'name', fields: [
      { k: 'name', l: 'Project name', t: 'text', r: 1 }, { k: 'purpose', l: 'Purpose', t: 'textarea', r: 1 }, { k: 'location', l: 'Location', t: 'text', r: 1 },
      { k: 'unit', l: 'Responsible unit', t: 'text', r: 1 }, { k: 'outcomes', l: 'Verified outcomes (figures with year and source)', t: 'textarea' }, { k: 'image', l: 'Project photograph', t: 'image' }] },
    media: { label: 'Images', singular: 'Image', titleKey: 'title', fields: [
      { k: 'title', l: 'Title', t: 'text', r: 1 }, { k: 'file', l: 'Image file', t: 'image', r: 1 }, { k: 'alt', l: 'Description (alt text, English)', t: 'text', r: 1 },
      { k: 'altMl', l: 'Description (alt text, Malayalam)', t: 'text' }, { k: 'credit', l: 'Photographer / credit', t: 'text' }, { k: 'consent', l: 'Consent from people shown', t: 'select', o: ['Obtained', 'Not required (no identifiable people)', 'Not yet obtained'], r: 1 }] },
    documents: { label: 'Documents', singular: 'Document', titleKey: 'title', fields: [
      { k: 'title', l: 'Title', t: 'text', r: 1 }, { k: 'category', l: 'Category', t: 'select', o: ['By-Laws', 'Annual report', 'Circular', 'Form', 'Press release', 'Other'], r: 1 },
      { k: 'file', l: 'File (PDF, Word or image)', t: 'file', r: 1 }, { k: 'summary', l: 'Summary', t: 'textarea' }, { k: 'issuedOn', l: 'Issued on', t: 'date' }] }
  };
  var CHECKS = [
    { k: 'facts', l: 'Names, designations and figures match an authenticated source' },
    { k: 'media', l: 'Images and documents are owned or licensed, with consent where people are shown' },
    { k: 'language', l: 'Wording is non-sectarian, non-political and free of personal contact details' }
  ];
  var BASE_USERS = {
    'owner@wmc.test': { name: 'Global Secretariat (Website owner)', role: 'owner', pwd: 'WMC-Owner-2026' },
    'admin@wmc.test': { name: 'Anil (Administrator)', role: 'admin', pwd: 'WMC-Admin-2026' },
    'author@wmc.test': { name: 'Asha (Author)', role: 'author', pwd: 'WMC-Author-2026' },
    'reviewer@wmc.test': { name: 'Rajan (Reviewer)', role: 'reviewer', pwd: 'WMC-Reviewer-2026' },
    'publisher@wmc.test': { name: 'Priya (Publisher)', role: 'publisher', pwd: 'WMC-Publisher-2026' },
    'website-import': { name: 'Website import', role: 'system', pwd: null }
  };
  var UKEY = 'wmc.cms.users';
  function users() { var extra = read(UKEY, {}); var o = {}; Object.keys(BASE_USERS).forEach(function (k) { o[k] = Object.assign({ active: true, createdAt: '', builtIn: true }, BASE_USERS[k], extra[k] || {}); }); Object.keys(extra).forEach(function (k) { if (!o[k]) o[k] = Object.assign({ active: true }, extra[k]); }); return o; }
  var USERS = users();
  var ROLE_CAN = {
    author: ['create', 'edit', 'submit', 'withdraw', 'update'],
    reviewer: ['verify', 'return'],
    publisher: ['approve', 'publish', 'schedule', 'return', 'archive', 'unpublish', 'restoreArchive'],
    admin: ['manageUsers', 'viewLogs'],
    owner: ['manageUsers', 'viewLogs']
  };

  function effective(it) {
    var t = Date.now();
    if (it.status === 'Scheduled' && it.publishAt && new Date(it.publishAt).getTime() <= t) return it.expireAt && new Date(it.expireAt).getTime() <= t ? 'Expired' : 'Published';
    if (it.status === 'Published' && it.expireAt && new Date(it.expireAt).getTime() <= t) return 'Expired';
    return it.status;
  }
  function all() { return read(KEY, []); }
  function save(list) { return write(KEY, list); }
  function find(list, id) { return list.findIndex(function (x) { return x.id === id; }); }
  function log(it, by, action, note) { it.log = (it.log || []).concat([{ at: now(), by: by, role: (users()[by] || {}).role || 'system', action: action, note: note || '' }]); }
  function snapshot(it, by, reason) { it.versions = (it.versions || []).concat([{ v: (it.versions || []).length + 1, at: now(), by: by, reason: reason, data: clone(it.data) }]); }

  window.WMCCms = {
    TYPES: TYPES, CHECKS: CHECKS, ROLE_CAN: ROLE_CAN, REGIONS: REGIONS,
    ROLES: { author: 'Author', reviewer: 'Reviewer', publisher: 'Publisher', admin: 'Administrator', owner: 'Website owner' },
    logAccess: function (user, action) { var lg = read('wmc.cms.userlog', []); lg.unshift({ at: now(), by: user, user: user, action: action, kind: 'access' }); write('wmc.cms.userlog', lg.slice(0, 500)); },
    activity: function () {
      var U = users(), out = [];
      all().forEach(function (it) { var t = TYPES[it.type] || {}; var title = (it.data && it.data[t.titleKey]) || it.id; (it.log || []).forEach(function (l) { out.push({ at: l.at, by: l.by, role: (U[l.by] || {}).role || l.role || 'system', kind: 'content', action: l.action, note: l.note || '', item: it.id + ' · ' + (t.singular || it.type) + ' · ' + title }); }); });
      read('wmc.cms.userlog', []).forEach(function (l) { out.push({ at: l.at, by: l.by, role: (U[l.by] || {}).role || 'unknown', kind: l.kind || 'team', action: l.action, note: '', item: l.user && l.user !== l.by ? 'Account ' + l.user : '' }); });
      return out.sort(function (a, b) { return a.at < b.at ? 1 : -1; });
    },
    users: users,
    userLog: function () { return read('wmc.cms.userlog', []); },
    saveUser: function (by, id, patch, note) {
      var me = users()[by]; if (!me || (me.role !== 'admin' && me.role !== 'owner') || me.active === false) return { ok: false, err: 'Only an administrator can manage the team.' };
      id = String(id || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(id)) return { ok: false, err: 'User ID must be an email address.' };
      var all0 = users(), exists = !!all0[id], extra = read(UKEY, {});
      if (!exists) {
        if (!String(patch.name || '').trim()) return { ok: false, err: 'Enter the person’s full name.' };
        if (!this.ROLES[patch.role] ) return { ok: false, err: 'Choose a role.' };
        if (!patch.pwd || patch.pwd.length < 10) return { ok: false, err: 'The temporary password must be at least 10 characters.' };
      }
      if (id === by && (patch.active === false || (patch.role && patch.role !== me.role))) return { ok: false, err: 'You cannot deactivate yourself or remove your own administrator role.' };
      if (exists && all0[id].role === 'owner' && me.role !== 'owner') return { ok: false, err: 'Only the website owner can change the owner account.' };
      if (exists && all0[id].role === 'system') return { ok: false, err: 'System accounts cannot be changed.' };
      extra[id] = Object.assign({}, extra[id] || (exists ? {} : { createdAt: now(), createdBy: by, active: true }), patch);
      write(UKEY, extra);
      var lg = read('wmc.cms.userlog', []); lg.unshift({ at: now(), by: by, user: id, action: note || (exists ? 'Updated' : 'Created') }); write('wmc.cms.userlog', lg.slice(0, 200));
      return { ok: true };
    },
    STATUSES: ['Draft', 'In verification', 'Awaiting approval', 'Scheduled', 'Published', 'Expired', 'Archived'],
    SYSTEM: 'website-import',
    can: function (user, action, it) {
      var u = users()[user]; if (!u || u.active === false || !ROLE_CAN[u.role] || ROLE_CAN[u.role].indexOf(action) < 0) return false;
      if (!it) return true;
      var st = effective(it);
      if (action === 'edit') return st === 'Draft';
      if (action === 'create') return true;
      if (action === 'update') return (st === 'Published' || st === 'Scheduled') && !all().some(function (x) { return x.replaces === it.id && ['Draft', 'In verification', 'Awaiting approval'].indexOf(effective(x)) > -1; });
      if (action === 'submit') return st === 'Draft';
      if (action === 'withdraw') return st === 'In verification' && it.author === user;
      if (action === 'verify') return st === 'In verification' && it.author !== user;
      if (action === 'return') return (u.role === 'reviewer' && st === 'In verification') || (u.role === 'publisher' && st === 'Awaiting approval');
      if (action === 'approve' || action === 'publish' || action === 'schedule') return st === 'Awaiting approval' && it.author !== user && it.verifiedBy !== user;
      if (action === 'unpublish') return st === 'Published' || st === 'Scheduled';
      if (action === 'archive') return st === 'Published' || st === 'Expired';
      if (action === 'restoreArchive') return st === 'Archived';
      return false;
    },
    effective: effective,
    list: function (type) { return all().filter(function (x) { return !type || x.type === type; }).map(function (x) { return Object.assign({}, x, { eff: effective(x) }); }); },
    get: function (id) { var x = all().find(function (i) { return i.id === id; }); return x ? Object.assign({}, x, { eff: effective(x) }) : null; },
    create: function (type, by) {
      var list = all(), seq = (read(SEQ, 0) || 0) + 1; write(SEQ, seq);
      var it = { id: type.slice(0, 3).toUpperCase() + '-' + String(seq).padStart(4, '0'), type: type, status: 'Draft', data: {}, checks: {}, author: by, createdAt: now(), updatedAt: now(), publishAt: '', expireAt: '', versions: [], log: [] };
      log(it, by, 'Created draft'); list.unshift(it); save(list); return it.id;
    },
    saveDraft: function (id, data, by, schedule) {
      var list = all(), i = find(list, id); if (i < 0) return { ok: false, err: 'Not found' };
      var it = list[i]; if (effective(it) !== 'Draft') return { ok: false, err: 'Only drafts can be edited. Return it to draft first.' };
      it.data = clone(data); if (schedule) { it.publishAt = schedule.publishAt || ''; it.expireAt = schedule.expireAt || ''; }
      it.updatedAt = now(); snapshot(it, by, 'Saved draft'); log(it, by, 'Saved draft · version ' + it.versions.length);
      return save(list) ? { ok: true } : { ok: false, err: 'Storage is full, remove large images or documents and try again.' };
    },
    transition: function (id, action, by, note, extra) {
      var list = all(), i = find(list, id); if (i < 0) return { ok: false, err: 'Not found' };
      var it = list[i]; if (!this.can(by, action, it)) return { ok: false, err: 'Your role cannot do this at this stage.' };
      var ty = TYPES[it.type], missing = ty.fields.filter(function (f) { var v = (it.data || {})[f.k]; var sec = (it.data || {}).section; if ((f.only && sec !== f.only) || (f.not && sec === f.not)) return false; return f.r && (Array.isArray(v) ? !v.length : !String(v || '').trim()); }).map(function (f) { return f.l; });
      extra = extra || {};
      if (action === 'submit') { if (missing.length) return { ok: false, err: 'Complete the required fields first: ' + missing.join(', ') + '.' }; it.status = 'In verification'; it.submittedAt = now(); log(it, by, 'Submitted for verification', note); }
      else if (action === 'withdraw') { it.status = 'Draft'; log(it, by, 'Withdrawn to draft', note); }
      else if (action === 'verify') {
        var checks = extra.checks || {}; var open = CHECKS.filter(function (c) { return !checks[c.k]; });
        if (open.length) return { ok: false, err: 'Every verification check must be confirmed. Anything unconfirmed stays in draft, use “Return to author”.' };
        it.checks = checks; it.verifiedBy = by; it.verifiedAt = now(); it.status = 'Awaiting approval'; log(it, by, 'Verified, sent for approval', note);
      }
      else if (action === 'return') { if (!String(note || '').trim()) return { ok: false, err: 'Add a note telling the author what to fix.' }; it.status = 'Draft'; it.checks = {}; it.verifiedBy = ''; log(it, by, 'Returned to draft', note); }
      else if (action === 'publish') {
        if (it.replaces) { var oi = find(list, it.replaces); if (oi > -1 && list[oi].status !== 'Archived') { list[oi].status = 'Archived'; list[oi].archivedAt = now(); log(list[oi], by, 'Replaced on the website by update ' + it.id); } }
        it.status = 'Published'; it.approvedBy = by; it.publishedAt = now(); it.publishAt = now(); if (extra.expireAt !== undefined) it.expireAt = extra.expireAt; log(it, by, 'Approved and published' + (it.expireAt ? ' · expires ' + it.expireAt.replace('T', ' ') : ''), note); }
      else if (action === 'schedule') {
        if (!extra.publishAt || new Date(extra.publishAt) <= new Date()) return { ok: false, err: 'Choose a future publication date and time.' };
        if (extra.expireAt && new Date(extra.expireAt) <= new Date(extra.publishAt)) return { ok: false, err: 'Expiry must be after the publication time.' };
        it.status = 'Scheduled'; it.approvedBy = by; it.publishAt = extra.publishAt; it.expireAt = extra.expireAt || ''; log(it, by, 'Approved and scheduled for ' + extra.publishAt.replace('T', ' ') + (it.expireAt ? ' · expires ' + it.expireAt.replace('T', ' ') : ''), note);
      }
      else if (action === 'unpublish') { it.status = 'Draft'; it.checks = {}; it.verifiedBy = ''; log(it, by, 'Unpublished, back to draft for correction', note); }
      else if (action === 'archive') { it.status = 'Archived'; it.archivedAt = now(); log(it, by, 'Archived', note); }
      else if (action === 'restoreArchive') { it.status = 'Draft'; it.checks = {}; it.verifiedBy = ''; log(it, by, 'Restored from archive as draft', note); }
      it.updatedAt = now(); save(list); return { ok: true };
    },
    restoreVersion: function (id, v, by) {
      var list = all(), i = find(list, id); if (i < 0) return { ok: false };
      var it = list[i], ver = (it.versions || []).find(function (x) { return x.v === v; }); if (!ver) return { ok: false, err: 'Version not found' };
      it.data = clone(ver.data); it.status = 'Draft'; it.checks = {}; it.verifiedBy = ''; it.updatedAt = now();
      snapshot(it, by, 'Restored from version ' + v); log(it, by, 'Restored version ' + v + ' as a new draft (version ' + it.versions.length + ')');
      save(list); return { ok: true };
    },
    remove: function (id, by) { var list = all(), i = find(list, id); if (i < 0) return; if (list[i].status !== 'Draft' || list[i].versions.length > 1) return { ok: false, err: 'Only never-submitted drafts can be deleted. Archive published content instead.' }; list.splice(i, 1); save(list); return { ok: true }; },
    startUpdate: function (id, by) {
      var list = all(), i = find(list, id); if (i < 0) return { ok: false, err: 'Not found' };
      var src = list[i]; if (!this.can(by, 'update', src)) return { ok: false, err: 'An update for this item is already in progress, or your role cannot start one.' };
      var seq = (read(SEQ, 0) || 0) + 1; write(SEQ, seq);
      var it = { id: src.type.slice(0, 3).toUpperCase() + '-' + String(seq).padStart(4, '0'), type: src.type, status: 'Draft', data: clone(src.data), checks: {}, author: by, createdAt: now(), updatedAt: now(), publishAt: '', expireAt: src.expireAt || '', replaces: src.id, versions: [], log: [] };
      snapshot(it, by, 'Copied from live ' + src.id); log(it, by, 'Update started from live item ' + src.id + '. The live version stays on the website until this update is approved.');
      log(src, by, 'Update ' + it.id + ' started'); list.unshift(it); save(list); return { ok: true, id: it.id };
    },
    importSite: function (payload) {
      if (read('wmc.cms.imported', false)) return false;
      var list = all(), seq = read(SEQ, 0) || 0, t = now();
      Object.keys(payload).forEach(function (type) {
        payload[type].forEach(function (d) {
          seq++;
          var it = { id: type.slice(0, 3).toUpperCase() + '-' + String(seq).padStart(4, '0'), type: type, status: 'Published', data: clone(d), checks: { facts: true, media: true, language: true }, author: 'website-import', verifiedBy: 'website-import', approvedBy: 'website-import', createdAt: t, updatedAt: t, publishAt: t, publishedAt: t, expireAt: '', imported: true, versions: [], log: [] };
          snapshot(it, 'website-import', 'Imported from the live website'); log(it, 'website-import', 'Imported from the live website as published content');
          list.push(it);
        });
      });
      write(SEQ, seq); save(list); write('wmc.cms.imported', true); return true;
    },
    refreshImported: function (ver, payload) {
      if (read('wmc.cms.dataver', '') === ver) return false;
      var list = all(), seq = read(SEQ, 0) || 0, t = now();
      var touched = {}; list.forEach(function (x) { if (x.replaces) touched[x.replaces] = 1; });
      var types = Object.keys(payload);
      list = list.filter(function (x) { return !(types.indexOf(x.type) > -1 && x.imported && (x.versions || []).length <= 1 && !touched[x.id] && x.status === 'Published'); });
      types.forEach(function (type) {
        payload[type].forEach(function (d) {
          seq++;
          var it = { id: type.slice(0, 3).toUpperCase() + '-' + String(seq).padStart(4, '0'), type: type, status: 'Published', data: clone(d), checks: { facts: true, media: true, language: true }, author: 'website-import', verifiedBy: 'website-import', approvedBy: 'website-import', createdAt: t, updatedAt: t, publishAt: t, publishedAt: t, expireAt: '', imported: true, versions: [], log: [] };
          snapshot(it, 'website-import', 'Imported: IT handover corrections (' + ver + ')'); log(it, 'website-import', 'Refreshed from the IT handover data sheet (' + ver + '). Items edited by staff were kept.');
          list.push(it);
        });
      });
      write(SEQ, seq); save(list); write('wmc.cms.dataver', ver); return true;
    },
    migrateHero: function (alt) {
      var list = all(), changed = false;
      list.forEach(function (it) {
        if (it.type === 'sections' && it.data && it.data.section === 'hero-banner' && Array.isArray(it.data.texts) && it.data.texts.length) {
          it.data.texts = []; if (!it.data.alt) it.data.alt = alt;
          (it.versions || []).forEach(function (v) { if (v.data && v.data.section === 'hero-banner') { v.data.texts = []; if (!v.data.alt) v.data.alt = alt; } });
          log(it, 'website-import', 'Hero banner set up as image-based: edit the banner image and its description');
          changed = true;
        }
      });
      if (changed) save(list); return changed;
    },
    isImported: function (type) { return type ? !!read('wmc.cms.imported.' + type, false) : !!read('wmc.cms.imported', false); },
    importType: function (type, rows) {
      if (read('wmc.cms.imported.' + type, false)) return false;
      var list = all(), seq = read(SEQ, 0) || 0, t = now();
      rows.forEach(function (d) {
        seq++;
        var it = { id: type.slice(0, 3).toUpperCase() + '-' + String(seq).padStart(4, '0'), type: type, status: 'Published', data: clone(d), checks: { facts: true, media: true, language: true }, author: 'website-import', verifiedBy: 'website-import', approvedBy: 'website-import', createdAt: t, updatedAt: t, publishAt: t, publishedAt: t, expireAt: '', imported: true, versions: [], log: [] };
        snapshot(it, 'website-import', 'Imported from the live website'); log(it, 'website-import', 'Imported from the live website as published content'); list.push(it);
      });
      write(SEQ, seq); save(list); write('wmc.cms.imported.' + type, true); return true;
    },
    published: function (type) {
      var nod = function (v) { if (typeof v === 'string') return v.replace(/([,:;(])\s*\u2014\s*/g, '$1 ').replace(/\s*\u2014\s*/g, ', '); if (Array.isArray(v)) return v.map(nod); if (v && typeof v === 'object') { var o = {}; for (var k in v) o[k] = nod(v[k]); return o; } return v; };
      return window.WMCCms._published(type).map(nod);
    },
    _published: function (type) {
      var items = all(), liveRepl = {};
      items.forEach(function (x) { if (x.replaces && effective(x) === 'Published') liveRepl[x.replaces] = 1; });
      return items.filter(function (x) { return x.type === type && effective(x) === 'Published' && !liveRepl[x.id]; }).map(function (x) { return Object.assign({ id: x.id, publishedAt: x.publishedAt || x.publishAt }, x.data); });
    },
    hasDemo: function () { return all().some(function (x) { return x.demo; }); },
    clearDemo: function () { save(all().filter(function (x) { return !x.demo; })); },
    seedDemo: function () {
      var self = this, A = 'author@wmc.test', R = 'reviewer@wmc.test', P = 'publisher@wmc.test';
      var mk = function (type, data, steps) {
        var id = self.create(type, A); self.saveDraft(id, data, A);
        (steps || []).forEach(function (s) { self.transition(id, s[0], s[1], s[2] || '', s[3]); });
        var list = all(), i = find(list, id); list[i].demo = true; save(list);
      };
      var allChecks = { checks: { facts: true, media: true, language: true } };
      var d = function (days) { var x = new Date(Date.now() + days * 86400000); x.setMinutes(0, 0, 0); return x.toISOString().slice(0, 16); };
      mk('news', { title: 'Global Council 2026–28 takes office and sets the two-year agenda', summary: 'The newly elected Global Council met for the first time after the 15th Biennial Global Conference in Dallas.', body: 'The Global Council for 2026–28 held its first meeting and agreed its priorities for the term.', date: '2026-09-12', region: 'Global', source: 'Minutes of the Global Council meeting, 12 September 2026' },
        [['submit', A], ['verify', R, 'Checked against the signed minutes.', allChecks], ['publish', P, 'Approved for the homepage.']]);
      mk('news', { title: 'Kerala Council reviews Wayanad rehabilitation housing progress', summary: 'Provinces reported progress on homes for families displaced by the Wayanad landslides.', body: 'The Kerala Council reviewed contributions and construction progress across provinces.', date: '2026-09-04', region: 'India', source: 'Kerala Council circular (awaiting copy)' }, [['submit', A]]);
      mk('news', { title: 'Youth Forum opens ALTIUS applications across Gulf provinces', summary: 'Applications are open for the next ALTIUS youth leadership cohort.', body: '', date: '2026-08-27', region: 'Middle East', source: '' });
      mk('events', { title: 'Regional Council meeting, Europe', startAt: d(25), endAt: d(25.3), venue: 'Venue to be confirmed', city: 'Frankfurt, Germany', region: 'Europe', description: 'Annual meeting of the Europe Regional Council and its provinces.', registration: 'WMC enquiry form' },
        [['submit', A], ['verify', R, 'Date confirmed by the Europe Regional Secretary.', allChecks]]);
      mk('events', { title: 'Onam and cultural festival', startAt: d(60), endAt: d(60.4), venue: 'Community hall', city: 'Dubai, United Arab Emirates', region: 'Middle East', description: 'Onam celebrations with sadya, thiruvathira and cultural performances.', registration: 'WMC enquiry form' },
        [['submit', A], ['verify', R, '', allChecks], ['schedule', P, 'Go live two weeks before the event.', { publishAt: d(1), expireAt: d(61) }]]);
      mk('leaders', { name: 'John Mathai', role: 'Chairman', body: 'Global Council', region: 'Middle East', tenure: '2026–28' }, [['submit', A], ['verify', R, 'Matches the 2026–28 announcement.', allChecks], ['publish', P]]);
      mk('leaders', { name: 'Johnson Thalachelloor', role: 'Treasurer', body: 'Global Council', region: 'America', tenure: '2026–28' }, [['submit', A], ['return', R, 'Spelling of the surname needs confirmation from the General Secretary.']]);
      mk('provinces', { name: 'Dubai', region: 'Middle East', country: 'United Arab Emirates', coverage: 'Dubai', status: 'Approved', contact: 'dubai.secretary@worldmalayaleecouncil.org', description: '' }, [['submit', A]]);
      mk('projects', { name: 'Karunya Bhavanam', purpose: 'Homes built and handed over to families in need.', location: 'Kerala, India', unit: 'Kerala Council with contributing provinces', outcomes: '' });
      mk('documents', { title: 'WMC By-Laws (amended 2024)', category: 'By-Laws', file: '', summary: 'The approved By-Laws of the World Malayalee Council.' });
    }
  };
})();

Object.defineProperty(window.WMCCms, 'USERS', { get: function () { var r = {}; var raw = JSON.parse(localStorage.getItem('wmc.cms.users') || '{}'); return (function(){ return window.WMCCms.users(); })(); } });
