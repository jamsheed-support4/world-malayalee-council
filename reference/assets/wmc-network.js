(function () {
  var build = function () {
  var REG = [
    { key: 'america', name: 'America', territory: 'The continent of North and South America and the Caribbean Islands.' },
    { key: 'europe', name: 'Europe', territory: 'The continent of Europe.' },
    { key: 'africa', name: 'Africa', territory: 'The continent of Africa.' },
    { key: 'middle-east', name: 'Middle East', territory: 'All Gulf countries, Israel, Lebanon, Syria, Iraq and Iran.' },
    { key: 'india', name: 'India', territory: 'India, Srilanka, Mali, Bangladesh, Myanmar, Nepal, Pakistan, Afghanistan, Uzbekistan. [“Mali” as printed in the By-Laws; probably Maldives.]' },
    { key: 'far-east', name: 'Far East & Australia', territory: 'Malaysia, Singapore, Indonesia, Australia, the Philippines, New Zealand, Papua New Guinea, Thailand, Vietnam, Laos, Cambodia, China, Japan and the Fiji Islands.' }
  ];
  var KERALA = ['South Kerala', 'North Kerala', 'Central Kerala', 'North Central Kerala'];
  var U = window.WMC_UNITS || {};
  var NAMED = {};
  var unitFor = function (short) { return U[short + ' Province'] || null; };
  var SOUV = 'Europe Region report';
  var LIST = 'Official WMC province list, 2026';
  var src = (window.WMC_FINDER && window.WMC_FINDER.provinces) || [];
  var slug = function (s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  var provinces = src.map(function (p) {
    var region = REG.find(function (r) { return r.name === p[1]; }) || { name: p[1], key: slug(p[1]) };
    return {
      id: slug(p[0]), name: p[0] + ' Province', short: p[0], region: region.name, regionKey: region.key, country: p[2],
      council: region.name === 'India' && KERALA.indexOf(p[0]) > -1 ? 'Kerala Council' : '',
      cc: '', status: NAMED[p[0]] ? 'Proposed' : 'Active', named: !!NAMED[p[0]], formed: 'Need data from WMC', precision: 'unknown',
      source: (unitFor(p[0]) && unitFor(p[0]).src ? 'WMC records' : LIST) + (NAMED[p[0]] ? '' : ''),
      prev: unitFor(p[0]) ? unitFor(p[0]).ob : [], acts: unitFor(p[0]) ? unitFor(p[0]).acts : [], e2628: unitFor(p[0]) ? (unitFor(p[0]).e2628 || '') : '',
      units: [], aliases: p[3] || ''
    };
  });
  var REGION_UNIT = { 'America': 'America Region', 'Europe': 'Europe Region', 'Middle East': 'Middle East Region', 'India': 'India Region' };
  window.WMC_NETWORK = {
    regionUnit: function (name) { return U[REGION_UNIT[name]] || null; }, units: U,
    regions: REG, provinces: provinces,
    ambassadors: [],
    statuses: ['Active', 'Inactive', 'Under formation', 'Proposed'],
    summary: { source: 'Same figures as the home page', items: [['Regional Councils', '6'], ['Provinces', '46'], ['Countries', '30+'], ['Members', 'Need data from WMC']] },
    contactFor: function (p) { return 'mailto:helpdesk@worldmalayaleecouncil.org?subject=' + encodeURIComponent('Contact request: ' + p.name + ' (' + p.region + ')'); }
  };
  };
  var tries = 0;
  var ready = function () { return window.WMC_FINDER && window.WMC_FINDER.provinces && window.WMC_UNITS; };
  if (ready()) build();
  else { var iv = setInterval(function () { tries++; if (ready() || tries > 200) { clearInterval(iv); build(); } }, 25); }
})();
