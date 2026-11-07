# Name conflicts

Every person or province name that is spelled more than one way across the WMC sources, where each spelling appears, and the spelling the site will use.

Last updated: 7 November 2026.

## The rule

Spelling priority (decision 5 in [audit.md](audit.md)):

1. **Official 2026–28 poster**
2. **WMC-confirmed facts in the knowledge base**
3. **`handover.json`**
4. **Souvenir 2026**

If the rule can't settle a name, it is marked **Ask WMC**. Nothing is guessed.

### How I applied it
- **Poster.** The poster file itself isn't in the repo. Poster spellings come from handover sheet 3, column "Name (as on official poster)", and from KB §5.2, which says it is taken from the official poster.
- **WMC-confirmed KB facts.** These are KB statements the KB itself attributes to WMC: §5.3 regional committees ("Confirmed by WMC") and §4.2 "Dr. T.N. Seshan IAS — WMC confirmed". KB items tagged only "[Confirmed]" (§5.1 province list, §5.4 province presidents) are **not** counted, because the KB's legend defines "[Confirmed]" as "present in the project files or supplied by WMC". If you want §5.4 counted, rows marked † below flip to the KB spelling.
- **handover.json.** This means the names the handover lists in its office-bearer sheets (3, 4, 5, 6, 9, 10, 11, 12, 17). Sheets 13 (Activities) and 14 (Verification Notes) quote report text from the Souvenir, so spellings found only there count as Souvenir spellings.
- **Souvenir.** Page numbers come from the handover's notes. I did not search the 61 MB PDF; the handover says its text layer drops letters.
- **The mockup is not in the priority list.** A spelling that appears only in the mockup loses to any ranked source. Several names on the current site change because of this; they are listed under "Where it appears".
- **Same person or not.** The rule picks a spelling for one person. I treat two spellings as the same person when the sources say so, or when they hold **the same role in the same unit**, as with a province president re-elected for 2026–28. When the role or unit differs (for example a 2024–26 region officer who appears as a 2026–28 province president), that's marked **Ask WMC**, because treating them as one person would be a guess.
- **Titles** (Dr., Prof., Adv.) and punctuation are part of the printed name and follow the same rule.
- **Authored articles** (`wmc-articles.js`): names in article text and bylines stay as printed, because they are the author's words. The chosen spelling applies everywhere else.

### Abbreviations
- **Pages:** "Governance" means `reference/WMC Governance.dc.html`, "Global Network" means `reference/WMC Global Network.dc.html`, and so on.
- **units** = `assets/wmc-units.js`; **articles** = `assets/wmc-articles.js`; **KB** = `reference/WMC Project Knowledge Base.md`.
- **H*n*** = `handover.json` sheet *n* (H3 Leadership 2026–28, H4 Past Global 2024–26, H5 Past Chairs & Presidents, H6 Youth Forum, H9 Dallas 2026 Committee, H10 Forums, H11 Regions & Provinces, H12 Regional-Provincial OB, H13 Activities, H14 Verification Notes, H17 Articles).
- **S p*n*** = Souvenir page, as cited by the handover.

---

## 1. Resolved by the rule

### Decided by the poster
| Person (role) | Spellings and where each appears | Use |
|---|---|---|
| Global Treasurer 2026–28; America Region President 2024–26 | **Johnson Thalachelloor**: poster (H3), KB, H9, H17, Events, Global Network, Governance, Impact, Landing, Resources · **Johnson Thalachellor**: H11, H12, units, S p64, p117 | Johnson Thalachelloor |
| Vice Chairman 2026–28 | **Dr. Jimmy Lonappan Moyalan**: poster, KB, H10, H17, Forums, Governance, Impact, Landing, Resources · **Dr Jimmy Lonappan Moyalan**: units, H13 | Dr. Jimmy Lonappan Moyalan |
| Vice Chairman 2026–28 | **Dr. Jero Varghese**: poster, KB, Global Network, Governance, Landing, Resources, units · **Dr Jero Varghese**: H11, H12, units, S p188 caption | Dr. Jero Varghese |
| Vice Chairperson 2026–28; Women's Forum President 2024–26 | **Prof. Lalitha Mathew**: poster (H3 name column), KB, Governance, Landing · **Prof Lalitha Mathew** (no full stop): H3 note quoting the poster · **Prof. Dr. Lalitha Mathew**: H4, H10, Forums, Governance, Landing, Resources, S p27 | Prof. Lalitha Mathew (the H3 name column. The H3 note says the poster itself prints it without the full stop; if WMC wants that exact form, it's a one-character change.) |
| VP Administration 2026–28 | **Gregory Medayil**: poster, KB, Governance, Landing, units, H4 · **Joseph Gregory Medayil**: H4 (in brackets), Governance, Resources, S p32, p145 | Gregory Medayil |
| Associate Treasurer 2026–28 | **Prof. Sam Mannikarottu**: poster, KB, H9, H11, H12, H17, Events, Governance, History, Landing, Resources, units · **Sam Luke Mannikarottu**: Impact, S p117 · Malayalam "Mannikkarottu": S p101 | Prof. Sam Mannikarottu |
| Auditor 2026–28; Global Treasurer 2024–26 (same person per H3) | **Sasikumar Nair**: poster, KB, Governance, Landing · **Sasikumar R Nair**: H4, H9, H17, Governance, Landing, Resources, S p23 | Sasikumar Nair |
| Youth Forum Secretary 2026–28 | **Jithin Aravindakshan**: poster, KB, H4, H6, H10, Forums, Governance, Landing, Resources · **Jithin Aravindhakshan**: units, S p223 · **Aravindakshnan**: S p48 (H6) | Jithin Aravindakshan |
| VP Organisation 2026–28 | **Dr. P. B. Boss**: poster, KB, Governance, Landing · **Dr. P.B. Boss**: Events, Global Network, Landing, News, Resources, units · **Dr. P.B. Bose**: units, S p155, p157 | Dr. P. B. Boss |
| Women's Forum Secretary 2026–28 | **Salini Binoy**: KB §5.2 (poster table), H12, Forums, Global Network, Governance, Landing, units · **Shalini Binoy**: units, S p205 (Malayalam) | Salini Binoy. Note: KB §5.2 lists her as a poster office bearer, but handover sheet 3, the poster transcription, has only 16 names and she is not one of them. WMC should confirm she is on the poster. |

### Decided by WMC-confirmed KB facts (§5.3 regional committees; §4.2 founder)
| Person (role) | Spellings and where each appears | Use |
|---|---|---|
| Europe Region Chairman 2026–28 | **Jolly M Padayattil**: KB, H9, H11, H12, Events, Global Network, Governance, Landing, units · **Jolly M. Padayattil**: H17, Global Network, Resources, units · **Jolly Padayattil**: H10, Events, Forums, Impact, Landing, units, articles | Jolly M Padayattil |
| America Region Chairman 2026–28 | **Johny Kunnumpuram**: KB, Global Network, Landing, S p65 · **Johnny Kunnumpuram**: H12, units, S p64 | Johny Kunnumpuram |
| Europe Region Treasurer 2026–28 | **Sam David Mathew**: KB, H12, Global Network, units · **Sam David**: S p135 | Sam David Mathew |
| India Region Chairman 2026–28 | **Adv. K.V. Sabu**: KB, Events, Forums, Global Network, Landing, News, Resources · **Adv KV Sabu**: H11, H12, units | Adv. K.V. Sabu |
| India Region President 2026–28 | **Adv. M.G. Sreejith**: KB, H9, Events, Forums, Global Network, Governance, Landing, News, Resources · **Adv MG Sreejith**: H11, H12, units | Adv. M.G. Sreejith |
| India Region Secretary 2026–28 | **Dr. R.K. Nair**: KB, Events, Global Network, Landing, News, Resources · **Dr. R. K. Nair**: H11, units, S p157 · **R.K Nair**: H11, H12, units, S p156 | Dr. R.K. Nair |
| India Region Treasurer 2026–28 | **Ginnymon Thomas**: KB, Events, Global Network, Landing, News, Resources, units, S p157 · **Ginnymon V Thomas**: H11, H12, units, S p156 · **Ginnymon V. Thomas**: Global Network | Ginnymon Thomas |
| India Region Associate Secretary 2026–28 | **Adv. Charles T. David**: KB, Global Network, Resources · **Adv. Charles T David**: H11, units, S p157 | Adv. Charles T. David |
| India Region Women's Forum President 2026–28 | **Prof. Monamma Kokkatt**: KB, H11, Forums, Global Network, Resources, units, S p157 · **Kokkad**: S p35 | Prof. Monamma Kokkatt |
| India Region Youth Forum President 2026–28 | **Adv. Akhil Kattadi**: KB, H6, H11, Forums, Global Network, Resources, units, S p155 · **Akhil Kattadi** (no "Adv."): S p33 | Adv. Akhil Kattadi |
| Kerala Council Chairperson 2026–28; Chairman 2024–26 | **Prasad Kuzhikkala**: KB, Global Network · **Prasad Kuzhikala**: H11, H12, H13, Global Network, Resources, units | Prasad Kuzhikkala |
| Kerala Council President (both terms) | **Dr. Sankar Iyer**: KB, H11, H12, Global Network, units, S p174 · **Dr. Shankar Iyer**: Global Network (India Region news text), units, S p157 | Dr. Sankar Iyer |
| Kerala Council Secretary (both terms) | **Adv. Asha Paul**: KB, Global Network · **Adv Asha Paul**: H11, H12, units · **Asha Paul**: Global Network, units | Adv. Asha Paul |
| First Global Chairman (1995) | **Dr. T.N. Seshan IAS**: KB ("WMC confirmed"), About, Governance · **T.N. Seshan**: H1, H5, H18 (asking to confirm) · **N.K. Seshan**: S p28 (H5), articles (art-1 text) | Dr. T.N. Seshan IAS (article text stays as printed) |

### Decided by handover.json
| Person (role) | Spellings and where each appears | Use |
|---|---|---|
| Education Forum President 2024–26 | **Dr. Shemily P. John**: H10, H17, Forums, Landing, Resources, S p35, p57, p58 · **Dr. Sheimely John**: Landing (old website form, per H2/H3) · **Shemily P John**: articles (art-3 byline) | Dr. Shemily P. John |
| Arts & Cultural Forum President | **Sooraj Lal T.S.**: H3 (non-poster list), H10, Forums, Governance, Landing, Resources · **Sooraj Lal**: Landing, units, S p205 | Sooraj Lal T.S. |
| Associate Treasurer 2024–26; Dallas co-convener | **Babu Thanglathil**: H4, H9, Events, Governance · **Babu Thangalathil**: Global Network, Governance, Resources, KB §8.3 (a "still needed" list, not a WMC-confirmed fact), S p206 (advertisement) | Babu Thanglathil (whether the Bahrain 2026–28 president is the same person is in section 2) |
| Global Chairman 2024–26 | **Gopala Pillai**: H3, H4, H5, H9, H17, Events, Governance, Impact, Landing, Resources, articles · **Gopal Pillai**: units, H13, S p65 (the "election agent"; H14 says the identity is unconfirmed) | Gopala Pillai |
| Past Global Chairperson | **Padmavibhushan Dr. E.C.G. Sudarshan**: H5, Governance · **Sudarsan**: S p28 (H5) · **E.C.G. Sudarsan**: articles (art-1 text) | Padmavibhushan Dr. E.C.G. Sudarshan (article text stays as printed) |
| America Region Treasurer 2024–26 | **Saji Pulimmottil**: H11, H12, units, S p64 · **Saji B. Pulimoottil**: Global Network (2024–26 committee list), S p65 | Saji Pulimmottil (the Houston 2026–28 entry is in section 2) |
| America Region Women's Forum President 2024–26 | **Alice Manchery**: H12, Forums, Global Network, Resources, units, S p65, p68 · **Alice Mancherry**: units, S p69 (signature) | Alice Manchery |
| North Texas Province President (both terms) † | **Ancy Thalachelloor**: H9, H11, H12, Global Network, Governance, units · **Ancy Thalachalloor**: KB §5.4, Global Network (2026–28 list) | Ancy Thalachelloor † |
| Cork Ireland Treasurer (both terms) | **Sibin K Abraham**: H11, H12, Global Network, units · **Sibin Abraham**: Global Network (2026–28 committee), S p135 | Sibin K Abraham |
| Frankfurt Province President | **Prof. Dr. Benesh Joseph**: H11, H12, Global Network, units · **Benesh Joseph**: Global Network (photo lookup key) | Prof. Dr. Benesh Joseph |
| German Province Secretary 2024–26 | **Chinu Padayattil**: H11, H12, units, S p140 · **Chinnu Padayattil**: units, H13, S p141 (signature), p127 (Malayalam) | Chinu Padayattil |
| Europe Region Treasurer 2024–26 | **Shybu Joseph Kattikatt**: H11, H12, Global Network, units, S p126 · **Shybu Joseph Kattikkattu**: units, H13, S p127, p135 (Malayalam) | Shybu Joseph Kattikatt (the Ireland 2026–28 entry is in section 2) |
| Europe Region Vice President 2024–26 | **Biju Joseph**: H12, Global Network, units, S p126 · **Baiju Joseph**: S p127, p135 (Malayalam) | Biju Joseph |
| Cork Ireland Secretary 2024–26 | **Jacob Varghese**: H11, H12, units · **Jacob Varughese**: S p135 (report) | Jacob Varghese |
| Florida Women's Forum President 2024–26 | **Roshni Crisnoel**: H12, units · **Roshini**: S p96 (advertisement) | Roshni Crisnoel |
| New York Province officer 2024–26 | **Rachael David**: H12, units · **Rachel David**: S p101 (Malayalam) | Rachael David |
| North Kerala Province Treasurer 2024–26 | **Mohamed Zahir PC**: H11, H12, units · **Muhammad Saheer P.C.**: S p183 (Malayalam report) | Mohamed Zahir PC |
| Umm Al Quwain Province Secretary 2024–26 | **Sankar Narayanan**: H11, H12, units · **Sankaranarayanan**: S p223 (Malayalam) | Sankar Narayanan |
| Jeddah Province Secretary 2024–26 | **Mansoor Manu**: H11, H12, units · **Mansoor Wayanad**: S p211 (Malayalam report; H14 says probably the same person and lists him once) | Mansoor Manu |
| Jeddah Province Treasurer 2024–26 | **Anvar KS**: H11, H12, units · **Anvar**: S p211 | Anvar KS |
| Riyadh Province President 2024–26 | **Thankachan**: H11, H12, units · **Thankachan Varghese**: S p215 (Malayalam report) | Thankachan |
| NRK Forum President 2024–26 | **E.A. Hakkim**: H3, H10, H11, H12, Forums, Global Network, Landing, News, units · **Hakkeem**: S p193 (Malayalam) | E.A. Hakkim |
| Abu Dhabi Province President | **A.M. Shareef Anchal**: H11, H12, Global Network, Landing, News, units · **A. M. Shareef Anchal**: units, H13 · **A.M. Shareef**: KB §5.4, Global Network | A.M. Shareef Anchal |
| North Central Kerala Treasurer 2024–26 | **Sasikumar. N.R**: H11, H12, units · **Sasikumar N.R.**: S p181 | Sasikumar. N.R (the rule gives the handover form as written. The stray full stop looks like a typo; WMC can confirm.) |

### Same role, same province, re-elected: 2026–28 list (Global Network) vs handover
These only differ between the mockup's 2026–28 province-president list (`PRES2628` in `WMC Global Network.dc.html`) and the handover. The mockup isn't ranked, so the handover form wins.

| Province President | Handover (H11/H12, units) | Mockup 2026–28 list | Use |
|---|---|---|---|
| Alberta | Benoy Joseph | Benoy Kurien Joseph | Benoy Joseph |
| Mumbai | Jinu M Jacob | Jinu Jacob | Jinu M Jacob |
| Delhi | Casius | Casius C. Issac | Casius |
| Jeddah | Denson Chacko | Denson | Denson Chacko |
| North Kerala | Swapna Lekha KT | Swapnalekha | Swapna Lekha KT |
| North Central Kerala | V Kesavan | Kesavan V | V Kesavan |
| Mysuru | K. A. Varghese | K.A. Varghese | K. A. Varghese |
| South Kerala | Sasikumar N (S p185 report: "K. N. Sasikumar") | K.N. Sasikumar | Sasikumar N |

In several of these rows the 2026–28 list has the fuller name (Benoy Kurien Joseph, Casius C. Issac). If WMC sent that list after the handover, you may prefer to rank it above the handover. That needs a change to the rule, so I haven't made it.

---

## 2. Ask WMC

| # | Question | Spellings and where each appears | If answered |
|---|---|---|---|
| 1 | Is "Smithamol G. Thomas" the same person as Smitha Sony (America Region Joint Secretary 2024–26)? | **Smitha Sony**: poster, KB, H9, H12, Governance, History, Landing, Resources, units, S p64 · **Smithamol G. Thomas**: Global Network (2024–26 committee list), S p65. H14: "possibly same person, unconfirmed". | Same person: Smitha Sony (poster). |
| 2 | Raju Kunnakkatt or Kunnakkattu? Two handover sheets disagree, and so do the Souvenir pages. | **Raju Kunnakkatt**: H12 (Europe VP), Global Network, units, S p126 · **Raju Kunnakkattu**: H10 (Arts & Cultural Forum Secretary), units, H13, S p127, p133, p135 · **Raju Kunnakattu**: Events, Forums, Landing, Resources, units, S p145 | Use WMC's spelling everywhere. |
| 3 | Jose Puthusery or Puthussery, and is the German Province VP the same person as the 1995 Germany pioneer? | **Jose Puthusery**: H12 (German Province VP 2024–26), units, S p138 · **Jose Puthussery**: H5 (Germany pioneers), About, articles, S p68 (Malayalam article) | |
| 4 | Is the Frankfurt Chairman the same person as the Germany pioneer, and which form is right? | **George Joseph Choorapoykayil**: H11, H12 (Frankfurt Chairman 2024–26), units · **George Choorapoykayil**: H5 (pioneers), About, articles | |
| 5 | Jeddah: is "Dileep Ravuthar" one person (printed twice) or two? | **Dileep Ravuthar Thamarakkulam**: H12 (Vice Chairman), units · **Dileep Ravuthar**: H12 (Vice President), units, H14 | |
| 6 | California President: is the hyphen part of the name? | **Jacob-Ephrem**: H11, H12, units (H14: printed in capitals with a hyphen, "likely intended Jacob Ephrem") · **Jacob Ephrem**: Global Network (2026–28 list), H14 | The rule would give "Jacob-Ephrem", but the handover itself says this is probably a print artifact. |
| 7 | California Chairperson: same hyphen question. | **Reenu-Cherian**: H11, H12, units · **Reenu Cherian**: H14 | As above. |
| 8 | Is the UK North West President 2026–28 the same person as the 2024–26 Chairman? | **Lidheeshraj Thomas**: H11, H12 (Chairman 2024–26), units · **Lidheshraj Thomas**: Global Network (President 2026–28; photo `lidheshraj-thomas`) · **Litheesh Raj P Thomas**: S p127 (Malayalam, transliterated) | Same person: Lidheeshraj Thomas (handover). |
| 9 | Is the Europe Region Secretary 2026–28 the same person as the German Province President 2024–26? | **Jose Kumbiluvelil**: KB §5.3 (Europe Secretary 2026–28), Global Network · **Jose Kumpiluvelil**: H11, H12, H13 (German President 2024–26), units | Same person: Jose Kumbiluvelil (WMC-confirmed KB). |
| 10 | Is the Central Kerala President the same person as the India Region Associate Secretary? (H14: "likely same, not confirmed") | **K.V. Shaji**: KB §5.3 (Associate Secretary 2026–28), Global Network (Central Kerala 2026–28 list), Resources · **K.V Shaji**: H11, units, Global Network, S p157 · **KV Shaji**: H11, H12 (Central Kerala President 2024–26), units | Same person: K.V. Shaji (WMC-confirmed KB). |
| 11 | Is the Houston President 2026–28 the same person as the America Region Treasurer 2024–26? | **Saji B Pulimoottil**: Global Network (Houston 2026–28 list) · see "Saji Pulimmottil" in section 1 | Same person: Saji Pulimmottil (handover). Different person: keep "Saji B Pulimoottil" for Houston. |
| 12 | Is the UK Province President 2026–28 the same person as the Europe Region General Secretary 2024–26? | **Babu Thomas Thottapillil**: Global Network (UK 2026–28 list; photo `babu-thomas-thottapillil`) · **Babu Thottapilly**: H11, H12, Global Network, Impact, units, articles | Same person: Babu Thottapilly (handover). |
| 13 | Is the Ireland President 2026–28 the same person as the Europe Region Treasurer 2024–26? | **Shybu Joseph**: Global Network (Ireland 2026–28 list), Impact, units, articles (art-17 byline "ഷൈബു, WMC Ireland") · **Shybu Joseph Kattikatt**: see section 1 | Same person: Shybu Joseph Kattikatt (handover). |
| 14 | Is the Riyadh President 2026–28 the same person as the Riyadh Secretary 2024–26? | **Jayakumar Balakrishna**: Global Network (President 2026–28) · **Jayakumar Balakrishnan**: H11, H12, H13 (Secretary 2024–26), units | Same person: Jayakumar Balakrishnan (handover). |
| 15 | Is the Florida President 2026–28 the same person as the Florida Women's Forum Treasurer 2024–26? | **Reshma Puthen**: Global Network (President 2026–28) · **Reshma Puthan**: H12 (Women's Forum Treasurer 2024–26), units | Same person: Reshma Puthan (handover). |
| 16 | Ras Al Khaimah President 2026–28: who is it, and which spelling? The mockup shows "Anil Thalavady" with the photo file of Anil Placheril (the RAK President 2024–26). | **Anil Thalavady**: KB §5.4, Global Network · **Anil Thalavadi**: H12 (Middle East Region Vice Chairman 2024–26), Global Network, units · **Anil Placheril**: H11, H12 (RAK President 2024–26), units | Name and photo both depend on the answer. |
| 17 | Is the Bahrain President 2026–28 the same person as the Associate Treasurer 2024–26? The mockup uses one photo for both. | **Babu Thangalathil**: Global Network (Bahrain 2026–28 list) · see "Babu Thanglathil" in section 1 | Same person: Babu Thanglathil (handover). |
| 18 | Alberta Secretary 2024–26: is the report signer "Rajesh Aravindan" the same person? (H14: possibly, unconfirmed.) This only affects activity text. | **Rajesh Nair**: H11, H12, units · **Rajesh Aravindan**: units (activity text), H13, S p75 | The office-bearer spelling stays "Rajesh Nair" either way. |

---

## 3. Province names

The ranking is about people, but province names have the same problem. Applied the same way: there's no poster for provinces, and KB §5.1 is tagged only "[Confirmed]", so the handover (H11) is the ranked source. WMC's own province list (`reference/assets/provinces.pdf`, also `reference/uploads/List of Provinces.pdf`) isn't in the ranking. Where it disagrees with the handover, I've marked **Ask WMC** instead of overriding WMC's own document.

| Province | Spellings and where each appears | Use |
|---|---|---|
| Alberta | **Alberta Province**: H11, units, KB §5.1, `wmc-finder.js`, S p72 heading · **Southern Alberta Province**: WMC province list, `province-coords.json`, S p73 report ("WMC Southern Alberta"). H2 #20 already asks WMC to confirm. | **Ask WMC** |
| UK North West | **UK North West Province**: H11, units, KB §5.1, finder · **Northwest UK Province**: WMC province list, `province-coords.json` | **Ask WMC** |
| Cork | **Cork Ireland Province**: H11, units, KB §5.1, finder · **CORK PROVINCE**: WMC province list · **Cork**: `province-coords.json` | **Ask WMC** |
| Mysuru | **Mysuru Province**: H11, units, KB §5.1, finder · **Mysore Province**: WMC province list, `province-coords.json`, S p157 | **Ask WMC** |
| North Central Kerala | **North Central Kerala Province**: H11, units, KB §5.1, finder · **North Central Provice**: WMC province list · **North Central**: `province-coords.json`, old site text (H2 #18) | **Ask WMC** |
| German | **German Province**: H11, units, KB §5.1, finder, WMC province list ("German Provice") · **Germany**: `province-coords.json` key | German Province |
| Baden Württemberg | **Baden Württemberg**: H11, units, finder, WMC province list · **Baden-Württemberg**: KB §5.1, `province-coords.json` | Baden Württemberg |
| UK | **UK Province**: H11, units, KB §5.1, finder, WMC province list · **United Kingdom**: `province-coords.json` key | UK Province |
| Abu Dhabi | **Abu Dhabi**: H11 and all other sources · **Adudhabi Provice**: WMC province list (typo) | Abu Dhabi |
| Umm Al Quwain | **Umm Al Quwain**: H11 and all other sources · **UAQ**: WMC province list (abbreviation) | Umm Al Quwain |
| Dadra and Nagar Haveli & Daman and Diu | **Dadra and Nagar Haveli & Daman and Diu Province**: H11, units, finder · **Dadra & Nagar Haveli and Daman & Diu**: KB §5.1, H2 · **Daddar & Haveli**: S p157 | Dadra and Nagar Haveli & Daman and Diu |

The "Provice" spellings in WMC's list ("German Provice", "Riyadh Provice", "Fujairah Provice", "Ras Al Khaimah Provice", "North Central Provice") are typos for "Province" and aren't treated as name variants.
