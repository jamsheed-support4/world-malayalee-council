(function () {
  var C = [
    ['Afghanistan','+93'],['Albania','+355'],['Algeria','+213'],['Andorra','+376'],['Angola','+244'],['Antigua and Barbuda','+1'],['Argentina','+54'],['Armenia','+374'],['Australia','+61'],['Austria','+43'],['Azerbaijan','+994'],
    ['Bahamas','+1'],['Bahrain','+973'],['Bangladesh','+880'],['Barbados','+1'],['Belarus','+375'],['Belgium','+32'],['Belize','+501'],['Benin','+229'],['Bhutan','+975'],['Bolivia','+591'],['Bosnia and Herzegovina','+387'],['Botswana','+267'],['Brazil','+55'],['Brunei','+673'],['Bulgaria','+359'],['Burkina Faso','+226'],['Burundi','+257'],
    ['Cambodia','+855'],['Cameroon','+237'],['Canada','+1'],['Cape Verde','+238'],['Central African Republic','+236'],['Chad','+235'],['Chile','+56'],['China','+86'],['Colombia','+57'],['Comoros','+269'],['Congo','+242'],['Costa Rica','+506'],['Croatia','+385'],['Cuba','+53'],['Cyprus','+357'],['Czech Republic','+420'],
    ['Democratic Republic of the Congo','+243'],['Denmark','+45'],['Djibouti','+253'],['Dominica','+1'],['Dominican Republic','+1'],['Ecuador','+593'],['Egypt','+20'],['El Salvador','+503'],['Equatorial Guinea','+240'],['Eritrea','+291'],['Estonia','+372'],['Eswatini','+268'],['Ethiopia','+251'],
    ['Fiji','+679'],['Finland','+358'],['France','+33'],['Gabon','+241'],['Gambia','+220'],['Georgia','+995'],['Germany','+49'],['Ghana','+233'],['Greece','+30'],['Grenada','+1'],['Guatemala','+502'],['Guinea','+224'],['Guyana','+592'],['Haiti','+509'],['Honduras','+504'],['Hong Kong','+852'],['Hungary','+36'],
    ['Iceland','+354'],['India','+91'],['Indonesia','+62'],['Iran','+98'],['Iraq','+964'],['Ireland','+353'],['Israel','+972'],['Italy','+39'],['Ivory Coast','+225'],['Jamaica','+1'],['Japan','+81'],['Jordan','+962'],
    ['Kazakhstan','+7'],['Kenya','+254'],['Kuwait','+965'],['Kyrgyzstan','+996'],['Laos','+856'],['Latvia','+371'],['Lebanon','+961'],['Lesotho','+266'],['Liberia','+231'],['Libya','+218'],['Liechtenstein','+423'],['Lithuania','+370'],['Luxembourg','+352'],
    ['Macau','+853'],['Madagascar','+261'],['Malawi','+265'],['Malaysia','+60'],['Maldives','+960'],['Mali','+223'],['Malta','+356'],['Mauritania','+222'],['Mauritius','+230'],['Mexico','+52'],['Moldova','+373'],['Monaco','+377'],['Mongolia','+976'],['Montenegro','+382'],['Morocco','+212'],['Mozambique','+258'],['Myanmar','+95'],
    ['Namibia','+264'],['Nepal','+977'],['Netherlands','+31'],['New Zealand','+64'],['Nicaragua','+505'],['Niger','+227'],['Nigeria','+234'],['North Macedonia','+389'],['Norway','+47'],['Oman','+968'],
    ['Pakistan','+92'],['Panama','+507'],['Papua New Guinea','+675'],['Paraguay','+595'],['Peru','+51'],['Philippines','+63'],['Poland','+48'],['Portugal','+351'],['Qatar','+974'],['Romania','+40'],['Russia','+7'],['Rwanda','+250'],
    ['Saint Lucia','+1'],['Samoa','+685'],['Saudi Arabia','+966'],['Senegal','+221'],['Serbia','+381'],['Seychelles','+248'],['Sierra Leone','+232'],['Singapore','+65'],['Slovakia','+421'],['Slovenia','+386'],['Solomon Islands','+677'],['Somalia','+252'],['South Africa','+27'],['South Korea','+82'],['South Sudan','+211'],['Spain','+34'],['Sri Lanka','+94'],['Sudan','+249'],['Suriname','+597'],['Sweden','+46'],['Switzerland','+41'],['Syria','+963'],
    ['Taiwan','+886'],['Tajikistan','+992'],['Tanzania','+255'],['Thailand','+66'],['Timor-Leste','+670'],['Togo','+228'],['Tonga','+676'],['Trinidad and Tobago','+1'],['Tunisia','+216'],['Turkey','+90'],['Turkmenistan','+993'],
    ['Uganda','+256'],['Ukraine','+380'],['United Arab Emirates','+971'],['United Kingdom','+44'],['United States','+1'],['Uruguay','+598'],['Uzbekistan','+998'],['Vanuatu','+678'],['Vatican City','+39'],['Venezuela','+58'],['Vietnam','+84'],['Yemen','+967'],['Zambia','+260'],['Zimbabwe','+263']
  ];
  var S = {
    'India': { label: 'State / union territory', list: ['Andaman and Nicobar Islands','Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chandigarh','Chhattisgarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Goa','Gujarat','Haryana','Himachal Pradesh','Jammu and Kashmir','Jharkhand','Karnataka','Kerala','Ladakh','Lakshadweep','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Puducherry','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal'] },
    'United States': { label: 'State', list: ['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','District of Columbia','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming'] },
    'Canada': { label: 'Province / territory', list: ['Alberta','British Columbia','Manitoba','New Brunswick','Newfoundland and Labrador','Northwest Territories','Nova Scotia','Nunavut','Ontario','Prince Edward Island','Quebec','Saskatchewan','Yukon'] },
    'United Arab Emirates': { label: 'Emirate', list: ['Abu Dhabi','Ajman','Dubai','Fujairah','Ras Al Khaimah','Sharjah','Umm Al Quwain'] },
    'Saudi Arabia': { label: 'Region', list: ['Al Bahah','Al Jawf','Al Madinah','Al Qassim','Asir','Eastern Province','Ha\'il','Jazan','Makkah','Najran','Northern Borders','Riyadh','Tabuk'] },
    'Oman': { label: 'Governorate', list: ['Ad Dakhiliyah','Ad Dhahirah','Al Batinah North','Al Batinah South','Al Buraimi','Al Wusta','Ash Sharqiyah North','Ash Sharqiyah South','Dhofar','Musandam','Muscat'] },
    'Qatar': { label: 'Municipality', list: ['Al Daayen','Al Khor','Al Rayyan','Al Shahaniya','Al Shamal','Al Wakrah','Doha','Umm Salal'] },
    'Kuwait': { label: 'Governorate', list: ['Al Ahmadi','Al Asimah','Al Farwaniyah','Al Jahra','Hawalli','Mubarak Al-Kabeer'] },
    'Bahrain': { label: 'Governorate', list: ['Capital','Muharraq','Northern','Southern'] },
    'United Kingdom': { label: 'Country / region', list: ['England – East Midlands','England – East of England','England – London','England – North East','England – North West','England – South East','England – South West','England – West Midlands','England – Yorkshire and the Humber','Northern Ireland','Scotland','Wales'] },
    'Ireland': { label: 'Province', list: ['Connacht','Leinster','Munster','Ulster (Republic)'] },
    'Germany': { label: 'State', list: ['Baden-Württemberg','Bavaria','Berlin','Brandenburg','Bremen','Hamburg','Hesse','Lower Saxony','Mecklenburg-Vorpommern','North Rhine-Westphalia','Rhineland-Palatinate','Saarland','Saxony','Saxony-Anhalt','Schleswig-Holstein','Thuringia'] },
    'Australia': { label: 'State / territory', list: ['Australian Capital Territory','New South Wales','Northern Territory','Queensland','South Australia','Tasmania','Victoria','Western Australia'] },
    'New Zealand': { label: 'Region', list: ['Auckland','Bay of Plenty','Canterbury','Gisborne','Hawke\'s Bay','Manawatū-Whanganui','Marlborough','Nelson','Northland','Otago','Southland','Taranaki','Tasman','Waikato','Wellington','West Coast'] },
    'Malaysia': { label: 'State / territory', list: ['Johor','Kedah','Kelantan','Kuala Lumpur','Labuan','Malacca','Negeri Sembilan','Pahang','Penang','Perak','Perlis','Putrajaya','Sabah','Sarawak','Selangor','Terengganu'] },
    'Sri Lanka': { label: 'Province', list: ['Central','Eastern','North Central','North Western','Northern','Sabaragamuwa','Southern','Uva','Western'] },
    'South Africa': { label: 'Province', list: ['Eastern Cape','Free State','Gauteng','KwaZulu-Natal','Limpopo','Mpumalanga','North West','Northern Cape','Western Cape'] },
    'Kenya': { label: 'County', list: ['Kiambu','Kisumu','Machakos','Mombasa','Nairobi','Nakuru','Uasin Gishu','Other county'] },
    'Nigeria': { label: 'State', list: ['Abuja (FCT)','Kano','Lagos','Oyo','Rivers','Other state'] },
    'Italy': { label: 'Region', list: ['Abruzzo','Apulia','Basilicata','Calabria','Campania','Emilia-Romagna','Friuli-Venezia Giulia','Lazio','Liguria','Lombardy','Marche','Molise','Piedmont','Sardinia','Sicily','Trentino-Alto Adige','Tuscany','Umbria','Valle d\'Aosta','Veneto'] },
    'Switzerland': { label: 'Canton', list: ['Aargau','Basel-Landschaft','Basel-Stadt','Bern','Fribourg','Geneva','Graubünden','Lucerne','Neuchâtel','St. Gallen','Ticino','Vaud','Zug','Zürich','Other canton'] },
    'Philippines': { label: 'Region', list: ['Calabarzon','Central Luzon','Central Visayas','Davao Region','Metro Manila','Western Visayas','Other region'] },
    'Brazil': { label: 'State', list: ['Bahia','Minas Gerais','Paraná','Rio de Janeiro','Rio Grande do Sul','São Paulo','Other state'] },
    'Mexico': { label: 'State', list: ['Jalisco','Mexico City','Nuevo León','State of Mexico','Other state'] }
  };
  window.WMC_GEO = {
    countries: C.map(function (c) { return { name: c[0], dial: c[1] }; }),
    dialCodes: (function () { var seen = {}; return C.map(function (c) { return c[1]; }).filter(function (d) { if (seen[d]) return false; seen[d] = 1; return true; }).sort(function (a, b) { return parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10); }); })(),
    dialFor: function (name) { var c = C.find(function (x) { return x[0] === name; }); return c ? c[1] : ''; },
    states: S,
    getStates: function (name) {
      if (!name) return null;
      if (S[name]) return S[name];
      var all = window.WMC_GEO_STATES || {}, lab = window.WMC_GEO_LABELS || {};
      return all[name] && all[name].length ? { label: lab[name] || 'State / province / region', list: all[name] } : null;
    },
    guessCountry: function () {
      var map = { US: 'United States', GB: 'United Kingdom', IN: 'India', AE: 'United Arab Emirates', SA: 'Saudi Arabia', QA: 'Qatar', KW: 'Kuwait', OM: 'Oman', BH: 'Bahrain', CA: 'Canada', AU: 'Australia', NZ: 'New Zealand', DE: 'Germany', IE: 'Ireland', SG: 'Singapore', MY: 'Malaysia', ZA: 'South Africa', KE: 'Kenya', NG: 'Nigeria', LK: 'Sri Lanka', IT: 'Italy', FR: 'France', CH: 'Switzerland', AT: 'Austria', NL: 'Netherlands' };
      var langs = (navigator.languages || [navigator.language || '']);
      for (var i = 0; i < langs.length; i++) { var m = /-([A-Z]{2})$/i.exec(langs[i] || ''); if (m && map[m[1].toUpperCase()]) return map[m[1].toUpperCase()]; }
      return '';
    }
  };
})();
