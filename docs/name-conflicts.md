> **Parked. Not used for the build.** Names follow the reference site exactly as it displays them; see [content-inventory.md](content-inventory.md), section 2.

# Name conflicts

Every person or province name that is spelled more than one way across the WMC sources, where each spelling appears, and the spelling the site will use.

Last updated: 7 November 2026 (third pass, with the final rule).

## The rule

1. **Explicitly WMC-confirmed facts** in the knowledge base ("WMC confirmed", "Confirmed by WMC") win over everything.
2. **2026–28 roles:** official poster, exactly as printed > 2026–28 lists in the mockup > `handover.json` > Souvenir
3. **2024–26 and older roles:** `handover.json` > Souvenir
4. **"Never shorten"** only decides between sources at the same level (use the fuller form). It never overrides a higher-ranked source.

Questions the rule can't settle are in [questions-for-wmc.md](questions-for-wmc.md). Until WMC answers, the site uses the spelling the current site shows.

### How I applied it
- **One person, one name.** People are stored separately from their roles (CLAUDE.md, architecture rule 3), so each person gets one spelling. That spelling is decided by the ranking for their **most recent** role. For example, Johnson Thalachelloor is Treasurer 2026–28, so the 2026–28 ranking also sets how he is named as America Region President 2024–26.
- **The poster.** The poster file itself isn't in the repo. Poster spellings come from handover sheet 3, column "Name (as on official poster)", and from KB §5.2.
- **2026–28 lists in the mockup.** These are in `WMC Global Network.dc.html`: regional committees (`REG2628`), the India Region list (`IND2628`), the Kerala Council cards (`kcCards`), province presidents (`PRES2628`) and full province committees (`FULL2628`).
- **handover.json.** This means the names it lists in its office-bearer sheets (3, 4, 5, 6, 9, 10, 11, 12, 17). Sheets 13 and 14 quote report text from the Souvenir, so spellings found only there count as Souvenir spellings.
- **WMC-confirmed facts.** In the knowledge base these are §5.3 (regional committees 2026–28, "Confirmed by WMC", including the Kerala Council and the extra India Region posts) and §4.2 (first Chairman "Dr. T.N. Seshan IAS — WMC confirmed"). For every name in §5.3 the mockup's 2026–28 lists print the same spelling, so the two agree.
- **"Fuller form".** The fuller form contains everything the shorter one has, plus more: a given name, middle name, initial, surname or professional title (Dr., Prof., Adv.). It decides only between sources at the same level, for example two of the mockup's 2026–28 lists, or two handover sheets. When two forms each have something the other lacks (for example "Prof. Sam Mannikarottu" and "Sam Luke Mannikarottu"), neither is fuller. Spacing, full stops and word order aren't "fuller" either.
- **Courtesy titles** (Mr., Mrs., Ms., Hon.) aren't treated as part of the name.
- **Same person or not.** Two spellings count as the same person when the sources say so, or when they hold **the same role in the same unit** (for example a province president re-elected for 2026–28). When the role or unit differs, it's a question for WMC. Until then they stay as separate entries, spelled the way the current site shows them.
- **Authored articles** (`wmc-articles.js`): names inside article text and bylines stay as printed (the author's words).

### Abbreviations
- **Pages:** "Governance" means `reference/WMC Governance.dc.html`, "Global Network" means `reference/WMC Global Network.dc.html`, and so on.
- **units** = `assets/wmc-units.js`; **articles** = `assets/wmc-articles.js`; **KB** = `reference/WMC Project Knowledge Base.md`.
- **H*n*** = `handover.json` sheet *n* (H3 Leadership 2026–28, H4 Past Global 2024–26, H5 Past Chairs & Presidents, H6 Youth Forum, H9 Dallas 2026 Committee, H10 Forums, H11 Regions & Provinces, H12 Regional-Provincial OB, H13 Activities, H14 Verification Notes, H17 Articles).
- **S p*n*** = Souvenir page, as cited by the handover.
- **Changed** = the site will show a different spelling from at least one place the current site uses.

---

## 1. Resolved by the rule

### People with a 2026–28 role on the poster
| Person (most recent role) | Spellings and where each appears | Use | Decided by |
|---|---|---|---|
| Treasurer 2026–28 (also America Region President 2024–26) | **Johnson Thalachelloor**: poster (H3), KB, H9, H17, Events, Global Network, Governance, Impact, Landing, Resources · **Johnson Thalachellor**: H11, H12, units, S p64, p117 | Johnson Thalachelloor | Poster |
| Vice Chairman 2026–28 | **Dr. Jimmy Lonappan Moyalan**: poster, KB, H10, H17, Forums, Governance, Impact, Landing, Resources · **Dr Jimmy Lonappan Moyalan**: units, H13 | Dr. Jimmy Lonappan Moyalan | Poster |
| Vice Chairman 2026–28 | **Dr. Jero Varghese**: poster, KB, Global Network, Governance, Landing, Resources, units · **Dr Jero Varghese**: H11, H12, units, S p188 | Dr. Jero Varghese | Poster |
| Vice Chairperson 2026–28 | **Prof. Lalitha Mathew**: poster (H3), KB, Governance, Landing · **Prof Lalitha Mathew**: H3 note quoting the poster · **Prof. Dr. Lalitha Mathew**: H4, H10, Forums, Governance, Landing, Resources, S p27 | **Prof. Lalitha Mathew** (changed) | Poster (the name column of H3 and KB §5.2; WMC question 3a) |
| VP Administration 2026–28 | **Gregory Medayil**: poster, KB, Governance, Landing, units, H4 · **Joseph Gregory Medayil**: H4 (in brackets), Governance, Resources, S p32, p145 | **Gregory Medayil** (changed) | Poster (WMC question 3b) |
| Auditor 2026–28 (also Global Treasurer 2024–26) | **Sasikumar Nair**: poster, KB, Governance, Landing · **Sasikumar R Nair**: H4, H9, H17, Governance, Landing, Resources, S p23 | **Sasikumar Nair** (changed) | Poster (WMC question 3c) |
| Associate Treasurer 2026–28 | **Prof. Sam Mannikarottu**: poster, KB, H9, H11, H12, H17, Events, Governance, History, Landing, Resources, units · **Sam Luke Mannikarottu**: Impact, S p117 · "Mannikkarottu": S p101 (Malayalam) | Prof. Sam Mannikarottu | Poster. Neither form is fuller: one has "Prof.", the other has "Luke". |
| Youth Forum Secretary 2026–28 | **Jithin Aravindakshan**: poster, KB, H4, H6, H10, Forums, Governance, Landing, Resources · **Jithin Aravindhakshan**: units, S p223 · **Aravindakshnan**: S p48 | Jithin Aravindakshan | Poster |
| VP Organisation 2026–28 | **Dr. P. B. Boss**: poster, KB, Governance, Landing · **Dr. P.B. Boss**: Events, Global Network, Landing, News, Resources, units · **Dr. P.B. Bose**: units, S p155, p157 | Dr. P. B. Boss | Poster |
| Women's Forum Secretary 2026–28 | **Salini Binoy**: KB §5.2 (poster table), H12, Forums, Global Network, Governance, Landing, units · **Shalini Binoy**: units, S p205 (Malayalam) | Salini Binoy | Poster (as listed in KB §5.2; handover sheet 3 doesn't list her, see questions for WMC) |

### People with a WMC-confirmed or listed 2026–28 role
"WMC-confirmed" marks names in KB §5.3. The mockup's 2026–28 lists print the same spelling for all of them.
| Person (most recent role) | Spellings and where each appears | Use | Decided by |
|---|---|---|---|
| Europe Region Chairman 2026–28 | **Jolly M Padayattil**: `REG2628`, KB, H9, H11, H12, Events, Global Network, Governance, Landing, units · **Jolly M. Padayattil**: H17, Global Network, Resources, units · **Jolly Padayattil**: H10, Events, Forums, Impact, Landing, units, articles | Jolly M Padayattil | WMC-confirmed (KB §5.3) |
| America Region Chairman 2026–28 | **Johny Kunnumpuram**: `REG2628`, KB, Landing, S p65 · **Johnny Kunnumpuram**: H12, units, S p64 | Johny Kunnumpuram | WMC-confirmed (KB §5.3) |
| Europe Region Treasurer 2026–28 | **Sam David Mathew**: `REG2628`, KB, H12, units · **Sam David**: S p135 | Sam David Mathew | WMC-confirmed (KB §5.3) |
| India Region Chairman 2026–28 | **Adv. K.V. Sabu**: `REG2628`, `IND2628`, KB, Events, Forums, Landing, News, Resources · **Adv KV Sabu**: H11, H12, units | Adv. K.V. Sabu | WMC-confirmed (KB §5.3) |
| India Region President 2026–28 | **Adv. M.G. Sreejith**: `REG2628`, `IND2628`, KB, H9, Events, Forums, Governance, Landing, News, Resources · **Adv MG Sreejith**: H11, H12, units | Adv. M.G. Sreejith | WMC-confirmed (KB §5.3) |
| India Region Secretary 2026–28 | **Dr. R.K. Nair**: `REG2628`, `IND2628`, KB, Events, Landing, News, Resources · **Dr. R. K. Nair**: H11, units, S p157 · **R.K Nair**: H11, H12, units, S p156 | Dr. R.K. Nair | WMC-confirmed (KB §5.3) |
| India Region Treasurer 2026–28 | **Ginnymon Thomas**: `REG2628`, `IND2628`, KB, Events, Landing, News, Resources, units, S p157 · **Ginnymon V Thomas**: H11, H12, units, S p156 · **Ginnymon V. Thomas**: Global Network (2024–26 list) | Ginnymon Thomas | WMC-confirmed (KB §5.3) |
| India Region Associate Secretary 2026–28 | **Adv. Charles T. David**: `IND2628`, KB, Resources · **Adv. Charles T David**: H11, units, S p157 | Adv. Charles T. David | WMC-confirmed (KB §5.3) |
| India Region Associate Secretary 2026–28; Central Kerala President 2026–28 | **K.V. Shaji**: `IND2628`, `PRES2628`, KB, Resources · **K.V Shaji**: H11, units, Global Network, S p157 · **KV Shaji**: H11, H12 (Central Kerala President 2024–26), units | K.V. Shaji | WMC-confirmed (KB §5.3) |
| India Region Women's Forum President 2026–28 | **Prof. Monamma Kokkatt**: `IND2628`, KB, H11, Forums, Resources, units, S p157 · **Kokkad**: S p35 | Prof. Monamma Kokkatt | WMC-confirmed (KB §5.3) |
| India Region Youth Forum President 2026–28 | **Adv. Akhil Kattadi**: `IND2628`, KB, H6, H11, Forums, Resources, units, S p155 · **Akhil Kattadi**: S p33 | Adv. Akhil Kattadi | WMC-confirmed (KB §5.3) |
| Kerala Council Chairperson 2026–28 | **Prasad Kuzhikkala**: `kcCards`, KB · **Prasad Kuzhikala**: H11, H12, H13, Global Network, Resources, units | Prasad Kuzhikkala | WMC-confirmed (KB §5.3) |
| Kerala Council President 2026–28 | **Dr. Sankar Iyer**: `kcCards`, KB, H11, H12, units, S p174 · **Dr. Shankar Iyer**: Global Network (India Region news text), units, S p157 | Dr. Sankar Iyer | WMC-confirmed (KB §5.3) |
| Kerala Council Secretary 2026–28 | **Adv. Asha Paul**: `kcCards`, KB · **Adv Asha Paul**: H11, H12, units · **Asha Paul**: Global Network, units | Adv. Asha Paul | WMC-confirmed (KB §5.3) |
| Abu Dhabi Province President 2026–28 | **A.M. Shareef Anchal**: `FULL2628`, H11, H12, Landing, News, units · **A. M. Shareef Anchal**: units, H13 · **A.M. Shareef**: `PRES2628`, KB §5.4 | A.M. Shareef Anchal | 2026–28 lists: `FULL2628` and `PRES2628` are the same level, so the fuller form decides |
| Cork Ireland Treasurer 2026–28 | **Sibin K Abraham**: H11, H12, Global Network, units · **Sibin Abraham**: `FULL2628`, S p135 | **Sibin Abraham** (changed) | 2026–28 list (`FULL2628`) |
| Frankfurt Province President 2026–28 | **Prof. Dr. Benesh Joseph**: `PRES2628`, H11, H12, units · **Benesh Joseph**: Global Network (photo lookup key) | Prof. Dr. Benesh Joseph | 2026–28 list |
| North Texas Province President 2026–28 | **Ancy Thalachalloor**: `PRES2628`, KB §5.4 · **Ancy Thalachelloor**: H9, H11, H12, Governance, units | **Ancy Thalachalloor** (changed) | 2026–28 list |
| Alberta Province President 2026–28 | **Benoy Kurien Joseph**: `PRES2628` · **Benoy Joseph**: H11, H12, units | Benoy Kurien Joseph | 2026–28 list |
| Delhi Province President 2026–28 | **Casius C. Issac**: `PRES2628` · **Casius**: H11, H12, units | Casius C. Issac | 2026–28 list |
| California Province President 2026–28 | **Jacob Ephrem**: `PRES2628`, H14 · **Jacob-Ephrem**: H11, H12, units (H14: printed in capitals with a hyphen) | **Jacob Ephrem** (changed) | 2026–28 list |
| Mumbai Province President 2026–28 | **Jinu Jacob**: `PRES2628` · **Jinu M Jacob**: H11, H12, units | Jinu Jacob | 2026–28 list |
| Jeddah Province President 2026–28 | **Denson**: `PRES2628` · **Denson Chacko**: H11, H12, units | Denson | 2026–28 list |
| South Kerala Province President 2026–28 | **K.N. Sasikumar**: `PRES2628` · **Sasikumar N**: H11, H12, units · **K. N. Sasikumar**: S p185 | **K.N. Sasikumar** (changed) | 2026–28 list |
| North Central Kerala Province President 2026–28 | **Kesavan V**: `PRES2628` · **V Kesavan**: H11, H12, units | **Kesavan V** (changed) | 2026–28 list (word order only) |
| Mysuru Province President 2026–28 | **K.A. Varghese**: `PRES2628` · **K. A. Varghese**: H11, H12, units | **K.A. Varghese** (changed) | 2026–28 list (spacing only) |
| North Kerala Province President 2026–28 | **Swapnalekha**: `PRES2628` · **Swapna Lekha KT**: H11, H12, units | Swapnalekha | 2026–28 list (WMC question 20 checks the full name) |

### People whose most recent role is 2024–26 or older
| Person (most recent role) | Spellings and where each appears | Use | Decided by |
|---|---|---|---|
| Education Forum President 2024–26 | **Dr. Shemily P. John**: H10, H17, Forums, Landing, Resources, S p35, p57, p58 · **Dr. Sheimely John**: Landing (old website form) · **Shemily P John**: articles (art-3 byline) | Dr. Shemily P. John | Handover |
| Arts & Cultural Forum President 2024–26 | **Sooraj Lal T.S.**: H3 (not-on-poster list), H10, Forums, Governance, Landing, Resources · **Sooraj Lal**: Landing, units, S p205 | Sooraj Lal T.S. | Handover |
| Associate Treasurer 2024–26; Dallas 2026 co-convener | **Babu Thanglathil**: H4, H9, Events, Governance · **Babu Thangalathil**: Governance, Resources, Global Network, KB §8.3, S p206 (advertisement) | **Babu Thanglathil** (changed) | Handover (if he is also the Bahrain President 2026–28, the 2026–28 list's "Babu Thangalathil" would apply instead; see questions for WMC) |
| Global Chairman 2024–26 | **Gopala Pillai**: H3, H4, H5, H9, H17, Events, Governance, Impact, Landing, Resources, articles · **Gopal Pillai**: units, H13, S p65 | Gopala Pillai | Handover |
| Past Global Chairperson | **Padmavibhushan Dr. E.C.G. Sudarshan**: H5, Governance · **Sudarsan**: S p28 · **E.C.G. Sudarsan**: articles (art-1 text) | Padmavibhushan Dr. E.C.G. Sudarshan | Handover |
| America Region Treasurer 2024–26 | **Saji Pulimmottil**: H11, H12, units, S p64 · **Saji B. Pulimoottil**: Global Network (2024–26 list), S p65 | **Saji Pulimmottil** (changed) | Handover. "Saji B. Pulimoottil" isn't purely fuller: the surname is spelled differently too. |
| America Region Women's Forum President 2024–26 | **Alice Manchery**: H12, Forums, Global Network, Resources, units, S p65, p68 · **Alice Mancherry**: units, S p69 | Alice Manchery | Handover |
| German Province Secretary 2024–26 | **Chinu Padayattil**: H11, H12, units, S p140 · **Chinnu Padayattil**: units, H13, S p141, p127 | Chinu Padayattil | Handover |
| Europe Region Treasurer 2024–26 | **Shybu Joseph Kattikatt**: H11, H12, Global Network, units, S p126 · **Shybu Joseph Kattikkattu**: units, H13, S p127, p135 | Shybu Joseph Kattikatt | Handover |
| Europe Region Vice President 2024–26 | **Biju Joseph**: H12, Global Network, units, S p126 · **Baiju Joseph**: S p127, p135 | Biju Joseph | Handover |
| Cork Ireland Secretary 2024–26 | **Jacob Varghese**: H11, H12, units · **Jacob Varughese**: S p135 | Jacob Varghese | Handover |
| Florida Women's Forum President 2024–26 | **Roshni Crisnoel**: H12, units · **Roshini**: S p96 (advertisement) | Roshni Crisnoel | Handover |
| New York Province officer 2024–26 | **Rachael David**: H12, units · **Rachel David**: S p101 | Rachael David | Handover |
| North Kerala Province Treasurer 2024–26 | **Mohamed Zahir PC**: H11, H12, units · **Muhammad Saheer P.C.**: S p183 | Mohamed Zahir PC | Handover |
| Umm Al Quwain Province Secretary 2024–26 | **Sankar Narayanan**: H11, H12, units · **Sankaranarayanan**: S p223 | Sankar Narayanan | Handover |
| Jeddah Province Secretary 2024–26 | **Mansoor Manu**: H11, H12, units · **Mansoor Wayanad**: S p211 | Mansoor Manu | Handover |
| Jeddah Province Treasurer 2024–26 | **Anvar KS**: H11, H12, units · **Anvar**: S p211 | Anvar KS | Handover |
| Riyadh Province President 2024–26 | **Thankachan**: H11, H12, units · **Thankachan Varghese**: S p215 | Thankachan | Handover |
| NRK Forum President 2024–26 | **E.A. Hakkim**: H3, H10, H11, H12, Forums, Global Network, Landing, News, units · **Hakkeem**: S p193 | E.A. Hakkim | Handover |
| North Central Kerala Treasurer 2024–26 | **Sasikumar. N.R**: H11, H12, units · **Sasikumar N.R.**: S p181 | Sasikumar. N.R | Handover (as written; the stray full stop is in the questions for WMC) |
| California Province Chairperson 2024–26 | **Reenu-Cherian**: H11, H12, units · **Reenu Cherian**: H14 | Reenu-Cherian | Handover (H14 says the hyphen is probably a print artefact; in the questions for WMC) |

### Decided by an explicitly WMC-confirmed fact (rule 1)
| Person (role) | Spellings and where each appears | Use | Decided by |
|---|---|---|---|
| First Global Chairman (1995) | **Dr. T.N. Seshan IAS**: KB §4.2 ("WMC confirmed"), About, Governance · **T.N. Seshan**: H1, H5, H18 · **N.K. Seshan**: S p28, H5 ("as printed"), articles (art-1 text) | Dr. T.N. Seshan IAS | WMC-confirmed (KB §4.2). Article text stays as printed. |

---

## 2. Waiting for WMC (current-site spelling until answered)

Each of these is a question in [questions-for-wmc.md](questions-for-wmc.md). "If the same person" shows what the rule gives once WMC answers.

| # | Names | Shown for now | If the same person |
|---|---|---|---|
| 1 | **Smitha Sony** (poster; Associate Secretary 2026–28) · **Smithamol G. Thomas** (Global Network 2024–26 America list, S p65) | Each as currently shown | Smitha Sony (poster) |
| 2 | **Raju Kunnakkatt** (H12, Europe VP; Global Network, units, S p126) · **Raju Kunnakkattu** (H10, Arts & Cultural Forum Secretary; units, S p127, p133, p135) · **Raju Kunnakattu** (Events, Forums, Landing, Resources, units, S p145) | Raju Kunnakattu (most pages) | Whatever WMC confirms |
| 3 | **Jose Puthusery** (H12, German Province VP; units, S p138) · **Jose Puthussery** (H5, Germany pioneers; About, articles, S p68) | Each as currently shown | Whatever WMC confirms |
| 4 | **George Joseph Choorapoykayil** (H11/H12, Frankfurt Chairman; units) · **George Choorapoykayil** (H5, Germany pioneers; About, articles) | Each as currently shown | George Joseph Choorapoykayil (fuller form) |
| 5 | **Dileep Ravuthar Thamarakkulam** (Jeddah Vice Chairman) · **Dileep Ravuthar** (Jeddah Vice President); both H12, units | Each as currently shown | Dileep Ravuthar Thamarakkulam (fuller form) |
| 6 | **Lidheshraj Thomas** (`PRES2628`, UK North West President 2026–28) · **Lidheeshraj Thomas** (H11/H12, Chairman 2024–26; units) · **Litheesh Raj P Thomas** (S p127, Malayalam) | Each as currently shown | Lidheshraj Thomas (2026–28 list) |
| 7 | **Jose Kumbiluvelil** (`REG2628`, Europe Secretary 2026–28; KB) · **Jose Kumpiluvelil** (H11/H12, German Province President 2024–26; units) | Each as currently shown | Jose Kumbiluvelil (WMC-confirmed, KB §5.3) |
| 8 | **K.V. Shaji** (India Region Associate Secretary 2026–28 and Central Kerala President 2026–28) | K.V. Shaji | No spelling change; it only decides whether the site lists one person or two |
| 9 | **Saji B Pulimoottil** (`PRES2628`, Houston President 2026–28) · **Saji Pulimmottil** (America Treasurer 2024–26) | Each as currently shown | Saji B Pulimoottil (2026–28 list) |
| 10 | **Babu Thomas Thottapillil** (`PRES2628`, UK President 2026–28) · **Babu Thottapilly** (H11/H12, Europe General Secretary 2024–26) | Each as currently shown | Babu Thomas Thottapillil (2026–28 list) |
| 11 | **Shybu Joseph** (`PRES2628`, Ireland President 2026–28) · **Shybu Joseph Kattikatt** (Europe Treasurer 2024–26) | Each as currently shown | Shybu Joseph (2026–28 list; the fuller form is lower-ranked, so it doesn't override) |
| 12 | **Jayakumar Balakrishna** (`PRES2628`, Riyadh President 2026–28) · **Jayakumar Balakrishnan** (H11/H12, Riyadh Secretary 2024–26) | Each as currently shown | Jayakumar Balakrishna (2026–28 list) |
| 13 | **Reshma Puthen** (`PRES2628`, Florida President 2026–28) · **Reshma Puthan** (H12, Florida Women's Forum Treasurer 2024–26) | Each as currently shown | Reshma Puthen (2026–28 list) |
| 14 | **Anil Thalavady** (`PRES2628`, Ras Al Khaimah President 2026–28; shown with Anil Placheril's photo) · **Anil Thalavadi** (H12, Middle East Vice Chairman 2024–26) · **Anil Placheril** (H11/H12, Ras Al Khaimah President 2024–26) | Each as currently shown | Depends on who the 2026–28 president is |
| 15 | **Babu Thangalathil** (`PRES2628`, Bahrain President 2026–28) · **Babu Thanglathil** (Associate Treasurer 2024–26) | Each as shown in section 1 and the 2026–28 list | Babu Thangalathil (2026–28 list) |
| 16 | **Rajesh Nair** (H11/H12, Alberta Secretary 2024–26) · **Rajesh Aravindan** (report signature, S p75; units activity text) | Each as currently shown | Rajesh Nair stays for the office; only the activity text is affected |
| 17 | **Swapnalekha** (`PRES2628`, North Kerala President 2026–28) · **Swapna Lekha KT** (H11/H12, President 2024–26) | Swapnalekha | Settled by the rule (the 2026–28 list outranks the handover, and "never shorten" can't override it). The question stays as a check on the full name. |
| 18 | **Sasikumar. N.R** (North Central Kerala Treasurer 2024–26) | Sasikumar. N.R | Confirm whether the full stop after "Sasikumar" is intended |
| 19 | **Reenu-Cherian** (California Chairperson 2024–26) | Reenu-Cherian | Confirm whether the hyphen is part of the name |
| 20 | **Salini Binoy**: listed as a poster office bearer in KB §5.2, but not in the handover's 16-name poster transcription (H3) | Shown as today | Confirms whether she belongs in the Global Council 2026–28 group |

---

## 3. Province names

The ranking above is for people. The five province names below differ between the handover and WMC's own province list (`reference/assets/provinces.pdf`). Until WMC answers, the site uses the spelling it shows now.

| Province | Spellings and where each appears | Shown for now |
|---|---|---|
| Alberta | **Alberta**: H11, units, KB §5.1, finder, S p72 heading · **Southern Alberta**: WMC province list, `province-coords.json`, S p73 report | Alberta |
| UK North West | **UK North West**: H11, units, KB §5.1, finder · **Northwest UK**: WMC province list, `province-coords.json` | UK North West |
| Cork | **Cork Ireland**: H11, units, KB §5.1, finder · **CORK PROVINCE**: WMC province list · **Cork**: `province-coords.json` | Cork Ireland |
| Mysuru | **Mysuru**: H11, units, KB §5.1, finder · **Mysore**: WMC province list, `province-coords.json`, S p157 | Mysuru |
| North Central Kerala | **North Central Kerala**: H11, units, KB §5.1, finder · **North Central**: WMC province list, `province-coords.json` | North Central Kerala |

These need no question:

| Province | Spellings | Use | Why |
|---|---|---|---|
| German | German Province (H11, finder, WMC list) · Germany (`province-coords.json` key) | German Province | All named sources agree; the coordinate file key is internal |
| Baden Württemberg | Baden Württemberg (H11, finder, WMC list) · Baden-Württemberg (KB §5.1, `province-coords.json`) | Baden Württemberg | Handover and WMC list agree |
| UK | UK Province (H11, finder, WMC list) · United Kingdom (`province-coords.json` key) | UK Province | All named sources agree |
| Abu Dhabi | Abu Dhabi (all sources) · Adudhabi (WMC list typo) | Abu Dhabi | Typo |
| Umm Al Quwain | Umm Al Quwain (all sources) · UAQ (WMC list abbreviation) | Umm Al Quwain | Abbreviation |
| Dadra and Nagar Haveli & Daman and Diu | as written (H11, units, finder) · Dadra & Nagar Haveli and Daman & Diu (KB §5.1) · Daddar & Haveli (S p157) | Dadra and Nagar Haveli & Daman and Diu | Handover |

"Provice" in WMC's list ("German Provice", "Riyadh Provice" and others) is a typo for "Province" and isn't treated as a name variant.
