(function () {
  var O = 'https://worldmalayaleecouncil.org', W = O + '/wmc/index.php';
  var rows = [];
  var add = function (src, oldUrl, title, kind, decision, target, note, keep) {
    rows.push({ id: 'M' + String(rows.length + 1).padStart(3, '0'), source: src, oldUrl: oldUrl, title: title, kind: kind, decision: decision, target: target || '', note: note || '', historical: !!keep });
  };
  var ORG = 'worldmalayaleecouncil.org (current)';
  add(ORG, O + '/', 'Home — 2026 conference landing page', 'Page', 'Update', '/', 'Replaced by the new home page. Its canonical tag currently points to the staging host wmc.creativeclub.in — fixed at launch.');
  add(ORG, O + '/register.html', 'Conference registration', 'Page', 'Redirect', '/events', 'Registration for the August 2026 conference has closed.');
  add(ORG, O + '/memberships/events/1/register', 'Register and pay (conference packages)', 'Payment flow', 'Archive', '/history/2026-dallas', 'Payments are outside the new site’s approved scope. Keep the payment system and its records with the Treasurer; redirect the public URL once reconciliation is complete.', true);
  add(ORG, O + '/WyndhamDFWAirportWMC.jpg', 'Conference venue photograph', 'Media', 'Migrate', '/media/2026-dallas-venue.jpg', 'Move to the media library with credit and alt text.', true);
  add(ORG, O + '/image1.png', 'Conference cover image 1', 'Media', 'Archive', '/media/archive/2026-cover-1.png', '', true);
  add(ORG, O + '/image2.png', 'Conference cover image 2', 'Media', 'Archive', '/media/archive/2026-cover-2.png', '', true);
  add(ORG, O + '/confrence.mp4', 'Conference promotional video', 'Media', 'Archive', '/media/archive/2026-conference-promo.mp4', 'Consider moving to the official YouTube channel and embedding.', true);
  add(ORG, O + '/wmc/', 'Old WordPress home', 'Page', 'Redirect', '/', '');
  add(ORG, W + '/about-wmc/', 'About WMC', 'Page', 'Update', '/about', 'Verify founding date (3 or 5 July 1995) and wording against the Bylaws.');
  add(ORG, W + '/teams/', 'Global team', 'Page', 'Update', '/governance', 'Replace with the authenticated Global Council 2026–28.');
  add(ORG, W + '/regions/', 'Regions', 'Page', 'Migrate', '/global-network', '');
  add(ORG, W + '/regions/america-region/', 'America Region', 'Page', 'Migrate', '/global-network/america', '');
  [['philadelphia', 'Philadelphia'], ['florida', 'Florida'], ['houston', 'Houston']].forEach(function (p) { add(ORG, W + '/regions/america-region/' + p[0] + '/', p[1] + ' Province', 'Province page', 'Migrate', '/global-network/america/' + p[0], ''); });
  add(ORG, W + '/north-texas-province/', 'North Texas Province', 'Province page', 'Migrate', '/global-network/america/north-texas', '');
  add(ORG, W + '/regions/europe-region/', 'Europe Region', 'Page', 'Migrate', '/global-network/europe', '');
  add(ORG, W + '/regions/middle-east/', 'Middle East & Africa', 'Page', 'Update', '/global-network/middle-east', 'Split: Africa becomes its own region page (/global-network/africa).');
  [['ajman-province', 'ajman', 'Ajman'], ['sharjah-province', 'sharjah', 'Sharjah'], ['damam', 'dammam', 'Dammam'], ['riyadh', 'riyadh', 'Riyadh'], ['bahrain', 'bahrain', 'Bahrain'], ['dubai', 'dubai', 'Dubai'], ['ras-al-khaimah', 'ras-al-khaimah', 'Ras Al Khaimah'], ['jeddah', 'jeddah', 'Jeddah'], ['umm-al-quwain', 'umm-al-quwain', 'Umm Al Quwain'], ['abu-dhabi', 'abu-dhabi', 'Abu Dhabi'], ['oman', 'oman', 'Oman']].forEach(function (p) {
    add(ORG, W + '/regions/middle-east/' + p[0] + '/', p[2] + ' Province', 'Province page', 'Migrate', '/global-network/middle-east/' + p[1], p[0] === 'damam' ? 'Old slug misspelt — new URL uses “dammam”.' : '');
  });
  add(ORG, W + '/regions/middle-east/al-ain/', 'Al Ain Province', 'Province page', 'Update', '/global-network/middle-east/al-ain', 'Not in the official 2026 province list — confirm status. If not approved, archive and redirect to /global-network/middle-east.');
  add(ORG, W + '/regions/far-east-australia/', 'Far East & Australia', 'Page', 'Migrate', '/global-network/far-east-australia', '');
  add(ORG, W + '/regions/india/', 'India Region', 'Page', 'Migrate', '/global-network/india', '');
  add(ORG, W + '/regions/kerala-council/', 'Kerala Council', 'Page', 'Migrate', '/global-network/india/kerala-council', '');
  add(ORG, W + '/services/', 'Services', 'Page', 'Update', '/get-involved', 'Merge useful content into Get involved; remove duplicated text.');
  add(ORG, W + '/events/', 'Events', 'Page', 'Migrate', '/events', '');
  add(ORG, W + '/forums/', 'Forums', 'Page', 'Migrate', '/forums', '');
  [['wmc-tourism-forum', 'tourism', 'Tourism Forum', 'Status to be confirmed — archive if inactive.'], ['wmc-legal-forum', 'legal', 'Legal Forum', 'Status to be confirmed — archive if inactive.'], ['international-business-forum', 'business', 'International Business Forum', 'Status to be confirmed — archive if inactive.'], ['educational-forum', 'education', 'Education Forum', ''], ['wmc-nrk-forum', 'nrk', 'NRK Forum', ''], ['wmc-international-arts-culture', 'art-culture', 'Art & Cultural Forum', ''], ['wmc-international-health-and-medicine', 'health-medical', 'International Health & Medical Forum', 'Link to wmchealthtourism.org once ownership is confirmed.']].forEach(function (p) {
    add(ORG, W + '/' + p[0] + '/', p[2], 'Forum page', p[3] && p[3].indexOf('Status') === 0 ? 'Update' : 'Migrate', '/forums/' + p[1], p[3]);
  });
  add(ORG, W + '/15th-biennial-global-conference-aug-21-24-2026-dallas-texas-usa/', '15th Biennial Global Conference, Dallas 2026', 'Event', 'Archive', '/history/2026-dallas', 'Held 21–24 August 2026. Keep as a permanent historical record with photographs and outcomes.', true);
  add(ORG, W + '/contact-us/', 'Contact us', 'Page', 'Migrate', '/contact', 'Remove personal phone numbers; use designation-based addresses.');
  [['general-council-meeting-north-provice-kerala-council', 'General Council Meeting, North Province — Kerala Council', 'Correct the spelling “Provice” in the new title.'], ['charity-drive-by-bahrain-province-committee', 'Charity Drive by Bahrain Province Committee', ''], ['biennial-conference-2026-at-bth-kochi', 'Biennial Conference 2026 at BTH, Kochi', 'Verify: conflicts with the Dallas 2026 Global Conference — probably a Kerala Council conference.'], ['general-council-meeting-2026-central-province-kerala-council', 'General Council Meeting 2026, Central Province — Kerala Council', ''], ['general-council-meeting-2026-south-province-kerala-council', 'General Council Meeting 2026, South Province — Kerala Council', '']].forEach(function (p) {
    add(ORG, W + '/2026/02/19/' + p[0] + '/', p[1], 'News article', 'Migrate', '/news/2026/' + p[0].replace('provice', 'province'), p[2], true);
  });
  add(ORG, W + '/category/wmc-news/', 'News category archive', 'Listing', 'Redirect', '/news', '');
  add(ORG, W + '/2026/02/', 'Date archive February 2026', 'Listing', 'Redirect', '/news', '');
  add(ORG, W + '/author/wmcadmin/', 'Author archive (exposes admin username)', 'Listing', 'Redirect', '/news', 'Security: the old site publishes the admin username.');
  add(ORG, O + '/wmc/wp-content/uploads/', 'Uploaded images and files (all)', 'Media', 'Migrate', '/media/', 'Export the full uploads folder; import into the media library with alt text, credit and consent status. Keep originals in cold storage.', true);
  add(ORG, 'https://wmc.creativeclub.in/', 'Staging / development host (currently set as canonical)', 'Host', 'Redirect', '/', 'Password-protect and add noindex now; after launch, 301 every path to production and request removal in Google Search Console.');

  var REL = 'Related WMC domains (ownership to confirm)';
  add(REL, 'https://www.worldmalayaleecouncil.net/', 'worldmalayaleecouncil.net — separate WordPress site', 'Domain', 'Review', '', 'Lists different office bearers and contacts. Do not redirect, copy or link until the General Secretary confirms who controls this domain.');
  add(REL, 'https://www.worldmalayaleecouncil.net/office-bearer-2025-2027/', 'Office bearers by term, 2017–2027 (series of pages)', 'Historical record', 'Review', '/history/office-bearers', 'If authorised, migrate each term as an archived record. If not, rebuild from the Council’s own authenticated records.', true);
  add(REL, 'https://www.worldmalayaleecouncil.net/wmc-byelaws/', 'WMC Bye-laws page', 'Document', 'Review', '/governance/by-laws', 'Compare with the approved By-Laws before any use.', true);
  add(REL, 'https://www.worldmalayaleecouncil.net/videos/', 'Videos and YouTube embeds', 'Media', 'Review', '/news/videos', 'Confirm which YouTube channel is official.', true);
  add(REL, 'https://www.worldmalayaleecouncilglobal.com/', 'worldmalayaleecouncilglobal.com (Framer site)', 'Domain', 'Review', '', 'Uses unverified figures (53 countries, 1M+ members). Confirm ownership; if controlled by the Council, 301 to the new site.');
  add(REL, 'https://wmcamerica.org/', 'America Region website', 'Regional site', 'Review', '/global-network/america', 'If confirmed official: keep and link from the region page (no redirect).');
  add(REL, 'https://wmcmiddleeast.com/', 'Middle East Region website', 'Regional site', 'Review', '/global-network/middle-east', 'Contains template placeholder text. If official: link once cleaned up, or retire and redirect.');
  add(REL, 'https://wmchealthtourism.org/', 'Health and medical tourism portal', 'Forum site', 'Review', '/forums/health-medical', 'If official: link from the forum page.');
  add(REL, 'https://wmc-bwdc.com/', 'Washington DC Province website', 'Province site', 'Review', '/global-network/america', 'Contains “lorem ipsum” placeholder text. Link only after it is cleaned up and the province is verified.');

  window.WMC_MIGRATION = rows;
})();
