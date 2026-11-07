(function () {
  var KEY_E = 'wmc.enquiries.v1', KEY_N = 'wmc.newsletter.v1', KEY_SEQ = 'wmc.enquiries.seq';
  var read = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var write = function (k, v) { localStorage.setItem(k, JSON.stringify(v)); };
  var now = function () { return new Date().toISOString(); };
  var addWorkingDays = function (iso, n) { var d = new Date(iso); while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) n--; } return d.toISOString(); };

  var OFFICES = {
    'America': 'America Regional Council · Secretary', 'Europe': 'Europe Regional Council · Secretary', 'Middle East': 'Middle East Regional Council · Secretary',
    'India': 'India Regional Council · Secretary', 'Far East & Australia': 'Far East & Australia Regional Council · Secretary', 'Africa': 'Africa Regional Council · Secretary'
  };
  var TOPIC_OFFICE = {
    support: 'Global Projects Office', partner: 'Office of the General Secretary', event: 'Global Events Desk',
    volunteer: 'Global Forums Coordinator', general: 'Global Helpdesk', media: 'Media and Communications Office', technical: 'Website Support', ambassador: 'Office of the General Secretary (Global office)'
  };
  var regionFor = function (country, city) {
    var d = window.WMC_FINDER; if (!d) return '';
    var q = (country + ',' + (city || '')).toLowerCase();
    var p = d.provinces.find(function (r) { return q.indexOf(r[2].toLowerCase()) > -1 || r[3].split(',').some(function (a) { return a && q.indexOf(a) > -1; }); });
    if (p) return p[1];
    return Object.keys(d.territory).find(function (r) { return d.territory[r].split(',').some(function (t) { return t && q.indexOf(t) > -1; }); }) || '';
  };
  var assign = function (topic, country, city) {
    if (topic === 'membership' || topic === 'province') { var r = regionFor(country, city); return r ? OFFICES[r] : 'Global Helpdesk'; }
    return TOPIC_OFFICE[topic] || 'Global Helpdesk';
  };

  window.WMCStore = {
    officeFor: function (topic, region, country, city) {
      if ((topic === 'membership' || topic === 'province') && region && OFFICES[region]) return OFFICES[region];
      return assign(topic, country || '', city || '');
    },
    STATUSES: ['New', 'Acknowledged', 'Assigned', 'In follow-up', 'Closed'],
    OWNERS: ['Global Helpdesk', 'Office of the General Secretary', 'Global Projects Office', 'Global Events Desk', 'Global Forums Coordinator', 'Media and Communications Office', 'Website Support'].concat(Object.keys(OFFICES).map(function (k) { return OFFICES[k]; })),
    listEnquiries: function () { return read(KEY_E, []); },
    getEnquiry: function (ref) { return read(KEY_E, []).find(function (e) { return e.ref === ref; }); },
    addEnquiry: function (data) {
      var seq = (read(KEY_SEQ, 0) || 0) + 1; write(KEY_SEQ, seq);
      var created = now();
      var ref = 'WMC-ENQ-' + new Date(created).getFullYear() + '-' + String(seq).padStart(6, '0');
      var owner = data.owner || assign(data.topic, data.country, data.city);
      var rec = {
        ref: ref, createdAt: created, topic: data.topic, topicLabel: data.topicLabel, priority: 'Normal',
        extra: data.extra || null, name: data.name, email: data.email, dial: data.dial || '', phone: data.phone || '', country: data.country, state: data.state || '', city: data.city || '', message: data.message || '',
        consentAt: created, owner: owner, status: 'Assigned', dueAt: addWorkingDays(created, 5), notify: 'queued',
        history: [
          { at: created, by: 'System', action: 'Submitted and validated' },
          { at: created, by: 'System', action: 'Reference ' + ref + ' issued; acknowledgment shown to sender' },
          { at: created, by: 'System', action: 'Assigned to ' + owner + ' · response due in 5 working days' }
        ]
      };
      // record is saved BEFORE any notification is attempted
      var all = read(KEY_E, []); all.unshift(rec); write(KEY_E, all);
      var failed = /fail/i.test(data.email);
      this.update(ref, { notify: failed ? 'failed' : 'sent' }, failed ? 'Email notification failed, record retained, retry queued' : 'Acknowledgment email sent to sender and owner', 'Mailer');
      return this.getEnquiry(ref);
    },
    update: function (ref, patch, note, by) {
      var all = read(KEY_E, []);
      var i = all.findIndex(function (e) { return e.ref === ref; }); if (i < 0) return null;
      all[i] = Object.assign({}, all[i], patch);
      if (note) all[i].history = all[i].history.concat([{ at: now(), by: by || 'Staff', action: note }]);
      write(KEY_E, all); return all[i];
    },
    subscribe: function (email) {
      var list = read(KEY_N, []); var ex = list.find(function (s) { return s.email === email; });
      var token = Math.random().toString(36).slice(2, 10);
      if (ex) { ex.status = 'pending'; ex.token = token; ex.at = now(); } else list.push({ email: email, status: 'pending', token: token, at: now() });
      write(KEY_N, list); return token;
    },
    confirm: function (token) {
      var list = read(KEY_N, []); var s = list.find(function (x) { return x.token === token; }); if (!s) return false;
      s.status = 'confirmed'; s.confirmedAt = now(); write(KEY_N, list); return true;
    },
    unsubscribe: function (email) {
      var list = read(KEY_N, []); var s = list.find(function (x) { return x.email === email; }); if (!s) return false;
      s.status = 'unsubscribed'; s.unsubscribedAt = now(); write(KEY_N, list); return true;
    },
    listSubscribers: function () { return read(KEY_N, []); },
    TOPICS: { membership: 'Membership interest', volunteer: 'Volunteering', support: 'Project support', partner: 'Partnership', province: 'No province near me', event: 'Event registration or enquiry', general: 'General enquiry' },
    PRIORITIES: ['Normal', 'High', 'Urgent'],
    seedDemo: function () {
      var T = Object.keys(this.TOPICS), self = this;
      var people = [['Anu Mathew','anu.mathew@example.com','United Arab Emirates','Dubai'],['Rahul Nair','rahul.nair@example.com','United States','Dallas'],['Priya Menon','priya.menon@example.com','United Kingdom','Manchester'],['Joseph Varghese','joseph.v@example.com','Germany','Frankfurt'],['Lakshmi Pillai','lakshmi.p@example.com','India','Kochi'],['Thomas Kurian','t.kurian@example.com','Qatar','Doha'],['Meera Das','meera.das@example.com','Singapore','Singapore'],['Arun George','arun.george@fail.example.com','Canada','Toronto'],['Sneha Joseph','sneha.j@example.com','Australia','Melbourne'],['Vinod Kumar','vinod.k@example.com','Kenya','Nairobi'],['Divya Raj','divya.raj@example.com','Oman','Muscat'],['Sam Philip','sam.philip@example.com','Ireland','Cork'],['Reshma Ali','reshma.ali@example.com','Saudi Arabia','Riyadh'],['George Chacko','g.chacko@example.com','United States','New York'],['Nisha Thomas','nisha.t@example.com','India','Bangalore'],['Ajay Menon','ajay.menon@example.com','Bahrain','Manama'],['Fathima Rahman','fathima.r@example.com','Malaysia','Kuala Lumpur'],['Kiran Babu','kiran.b@example.com','South Africa','Johannesburg']];
      var msgs = {membership:'I would like to join the nearest province and take part in its activities.',volunteer:'I can volunteer for events and youth programmes on weekends.',support:'Our company would like to support the Karunya Bhavanam housing project.',partner:'We are a university and would like to explore a scholarship partnership.',province:'There is no province in my city. How can we start one?',event:'Please share registration details for the upcoming Onam festival.',general:'Could you share the Secretariat postal address for official letters?'};
      var all = read(KEY_E, []), seq = read(KEY_SEQ, 0) || 0;
      people.forEach(function (p, i) {
        var topic = T[i % T.length];
        var created = new Date(Date.now() - (i * 1.7 + (i % 3) * 0.4) * 86400000 - (i * 37 % 600) * 60000).toISOString();
        seq++; var ref = 'WMC-ENQ-' + new Date(created).getFullYear() + '-' + String(seq).padStart(6, '0');
        var owner = assign(topic, p[2], p[3]);
        var st = ['Assigned','In follow-up','Assigned','Closed','In follow-up','Acknowledged'][i % 6];
        var h = [{ at: created, by: 'System', action: 'Submitted and validated' },{ at: created, by: 'System', action: 'Reference ' + ref + ' issued; acknowledgment shown to sender' },{ at: created, by: 'System', action: 'Assigned to ' + owner + ' · response due in 5 working days' }];
        var notify = /fail/.test(p[1]) ? 'failed' : 'sent';
        h.push({ at: created, by: 'Mailer', action: notify === 'failed' ? 'Email notification failed, record retained, retry queued' : 'Acknowledgment email sent to sender and owner' });
        if (st === 'In follow-up' || st === 'Closed') h.push({ at: new Date(new Date(created).getTime() + 86400000).toISOString(), by: 'Secretariat staff', action: 'Follow-up: contacted the sender by email.' });
        var rec = { ref: ref, createdAt: created, topic: topic, topicLabel: self.TOPICS[topic], name: p[0], email: p[1], dial: (window.WMC_GEO && window.WMC_GEO.dialFor(p[2])) || '', phone: String(500000000 + i * 7654321).slice(0, 9), country: p[2], state: ({ 'United Arab Emirates': 'Dubai', 'United States': p[3] === 'Dallas' ? 'Texas' : 'New York', 'United Kingdom': 'England – North West', 'Germany': 'Hesse', 'India': p[3] === 'Kochi' ? 'Kerala' : 'Karnataka', 'Canada': 'Ontario', 'Australia': 'Victoria', 'Oman': 'Muscat', 'Ireland': 'Munster', 'Saudi Arabia': 'Riyadh', 'Bahrain': 'Capital', 'Malaysia': 'Kuala Lumpur', 'South Africa': 'Gauteng', 'Kenya': 'Nairobi', 'Qatar': 'Doha' })[p[2]] || '', city: p[3], message: msgs[topic], consentAt: created, owner: owner, status: st, priority: i % 7 === 0 ? 'Urgent' : i % 4 === 0 ? 'High' : 'Normal', dueAt: addWorkingDays(created, 5), notify: notify, demo: true, history: h };
        if (st === 'Closed') { rec.closedAt = new Date(new Date(created).getTime() + 2 * 86400000).toISOString(); rec.history.push({ at: rec.closedAt, by: 'Secretariat staff', action: 'Closed, sender connected with the province secretary.' }); }
        all.push(rec);
      });
      all.sort(function (a, b) { return a.createdAt < b.createdAt ? 1 : -1; });
      write(KEY_E, all); write(KEY_SEQ, seq);
    },
    clearDemo: function () { write(KEY_E, read(KEY_E, []).filter(function (e) { return !e.demo; })); },
    hasDemo: function () { return read(KEY_E, []).some(function (e) { return e.demo; }); }
  };
})();
