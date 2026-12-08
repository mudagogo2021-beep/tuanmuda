import { applyEthnicPalette, resolveEthnicColor, resolveEthnicEntry, ETHNIC_PALETTE } from '../worker/src/city-schema.js';

const expect = (group, id) => {
  const color = resolveEthnicColor(group);
  const entry = ETHNIC_PALETTE.groups.find((g) => g.id === id);
  const ok = color === entry.color;
  const label = `${JSON.stringify(group)} -> ${id} ${entry.color}`;
  if (!ok) {
    console.error('FAIL', label, 'got', color);
    process.exitCode = 1;
  } else {
    console.log('ok', label);
  }
};

const cases = [
  [{ name: 'Chinese Malaysian' }, 'chinese'],
  [{ name: 'Chinese' }, 'chinese'],
  [{ name: 'Tionghoa' }, 'chinese'],
  [{ name: 'Han' }, 'chinese'],
  [{ name: 'Chinese American' }, 'chinese'],
  [{ name: 'Chinese Singaporean' }, 'chinese'],
  [{ name: 'Peranakan Chinese' }, 'chinese'],
  [{ id: 'chinese', name: 'Whatever', color: '#0000FF' }, 'chinese'],
  [{ name: 'Malay' }, 'malay'],
  [{ name: 'Melayu' }, 'malay'],
  [{ name: 'Other Bumiputera' }, 'other_bumiputera'],
  [{ name: 'Non-Malay Bumiputera' }, 'other_bumiputera'],
  [{ name: 'Orang Asli' }, 'orang_asli'],
  [{ name: 'Dayak' }, 'dayak_kadazan'],
  [{ name: 'Kadazan-Dusun' }, 'dayak_kadazan'],
  [{ id: 'otherBumi', name: 'Other Bumiputera' }, 'other_bumiputera'],
  [{ name: 'Indian Malaysian' }, 'indian'],
  [{ name: 'Indian' }, 'indian'],
  [{ name: 'Tamil' }, 'tamil'],
  [{ name: 'Indian American' }, 'indian'],
  [{ name: 'South Asian' }, 'indian'],
  [{ name: 'Pakistani' }, 'pakistani'],
  [{ name: 'Bengali' }, 'south_asian_other'],
  [{ name: 'Non-Jewish White' }, 'white'],
  [{ id: 'nonJewishWhite', name: 'Non-Jewish White' }, 'white'],
  [{ name: 'White Jewish' }, 'white_jewish'],
  [{ name: 'Non-White Jewish' }, 'non_white_jewish'],
  [{ id: 'whiteJewish', name: 'White Jewish' }, 'white_jewish'],
  [{ id: 'nonWhiteJewish', name: 'Non-White Jewish' }, 'non_white_jewish'],
  [{ name: 'Jewish' }, 'jewish'],
  [{ name: 'Ashkenazi' }, 'white_jewish'],
  [{ name: 'Mizrahi' }, 'non_white_jewish'],
  [{ name: 'Sephardi of color' }, 'non_white_jewish'],
  [{ name: 'Ethiopian Jewish' }, 'non_white_jewish'],
  [{ name: 'Sephardi' }, 'jewish'],
  [{ name: 'NW Jewish', shortName: 'NW Jewish' }, 'non_white_jewish'],
  [{ name: 'W. Jewish' }, 'white_jewish'],
  [{ name: 'Hispanic' }, 'hispanic'],
  [{ name: 'Black' }, 'black'],
  [{ name: 'Other Asian' }, 'other_asian'],
  [{ name: 'Korean' }, 'korean'],
  [{ name: 'Japanese' }, 'japanese'],
  [{ name: 'Filipino' }, 'filipino'],
  [{ name: 'Chinese Singaporeans' }, 'chinese'],
  [{ name: 'Mainland Chinese' }, 'mainland_chinese'],
  [{ name: 'PRC Nationals' }, 'mainland_chinese'],
  [{ name: 'Chinese Nationals' }, 'mainland_chinese'],
  [{ name: 'Malaysian Nationals' }, 'malaysian'],
  [{ name: 'Malaysians' }, 'malaysian'],
  [{ name: 'Indian Nationals (Non-Resident)' }, 'indian_national'],
  [{ name: 'Indian Singaporeans' }, 'indian'],
  [{ name: 'Bangladeshi' }, 'bangladeshi'],
  [{ name: 'Bangladeshi American' }, 'bangladeshi'],
  [{ name: 'Other Nationalities' }, 'others'],
  [{ name: 'Filipino Nationals' }, 'filipino'],
  [{ name: 'Vietnamese' }, 'vietnamese'],
  [{ name: 'Vietnamese Nationals' }, 'vietnamese'],
  [{ name: 'Myanmar Nationals' }, 'burmese'],
  [{ name: 'Indonesian Nationals' }, 'javanese_indonesian'],
  [{ name: 'Japanese Nationals' }, 'japanese'],
  [{ name: 'Korean Nationals' }, 'korean'],
  [{ name: 'American Nationals' }, 'american'],
  [{ name: 'US Nationals' }, 'american'],
  [{ name: 'US Nationals (Non-Resident)' }, 'american'],
  [{ name: 'Australian Nationals' }, 'australian'],
  [{ name: 'Australians' }, 'european'],  // settler-national names -> White/European steel-slate (Muda: no national ancestry groups)
  [{ name: 'Other Malaysian' }, 'others'],
  [{ name: 'Non-Citizen (Expat/Migrant)' }, 'foreigner'],
  [{ id: 'nonCitizen', name: 'Non-Citizen (Expat/Migrant)' }, 'foreigner'],
  [{ name: 'American Indian' }, 'indigenous_american'],
  [{ name: 'Native American' }, 'indigenous_american'],
  [{ name: 'Native Hawaiian' }, 'pacific_islander'],
  [{ name: 'Eurasian' }, 'eurasian'],
  [{ name: 'Mixed' }, 'mixed'],
  [{ name: 'Arab' }, 'arab'],
  [{ name: 'Middle Eastern' }, 'arab'],
  [{ name: 'White' }, 'white'],
  [{ name: 'Other' }, 'others'],
  [{ name: 'Tamil' }, 'tamil'],
  [{ name: 'Sri Lankan Tamil' }, 'tamil'],
  [{ name: 'Punjabi' }, 'punjabi'],
  [{ name: 'North Indian' }, 'north_indian'],
  [{ name: 'Gujarati' }, 'north_indian'],
  [{ name: 'Algerian' }, 'mediterranean'],
  [{ name: 'Moroccan' }, 'mediterranean'],
  [{ name: 'Sicilian' }, 'italian'],
  [{ name: 'Southern Italian' }, 'italian'],
  [{ name: 'Greek' }, 'hellenic'],
  [{ name: 'Maltese' }, 'mediterranean'],
  [{ name: 'North African' }, 'mediterranean'],
  [{ name: 'Egyptian' }, 'egyptian'],
  [{ name: 'West African' }, 'west_african'],
  [{ name: 'Nigerian' }, 'nigerian'],
  [{ name: 'Ethiopian' }, 'ethiopian'],
  [{ name: 'Somali' }, 'somali'],
  [{ name: 'East African' }, 'east_african'],
  [{ name: 'South African' }, 'southern_central_african'],
  [{ name: 'Congolese' }, 'congolese'],
  [{ name: 'White South African' }, 'white'],
  [{ name: 'Afrikaner' }, 'white'],
  [{ name: 'African American' }, 'african_american'],
  [{ name: 'Jamaican' }, 'afro_caribbean'],
  [{ name: 'West Indian' }, 'afro_caribbean'],
  [{ name: 'Afro-Caribbean' }, 'afro_caribbean'],
  [{ name: 'Surinamese' }, 'surinamese'],
  [{ name: 'Suriname' }, 'surinamese'],
  [{ name: 'Dutch Caribbean' }, 'dutch_caribbean'],
  [{ name: 'Nederlandse Cariben' }, 'dutch_caribbean'],
  [{ name: 'Antillean' }, 'dutch_caribbean'],
  [{ name: 'Orang Asli' }, 'orang_asli'],
  [{ name: 'Kadazan-Dusun' }, 'dayak_kadazan'],
  [{ name: 'Iban' }, 'dayak_kadazan'],
  [{ name: 'Dayak' }, 'dayak_kadazan'],
  [{ name: 'Aboriginal Australian' }, 'aboriginal_australian'],
  [{ name: 'Aboriginal' }, 'aboriginal_australian'],
  [{ name: 'Maori' }, 'pacific_islander'],
  [{ name: 'Italian' }, 'italian'],
  // ---- Europe by linguistic family (mirrors Indian -> Tamil / North Indian / Pakistani-Bangladeshi) ----
  [{ name: 'German' }, 'german'],
  [{ name: 'German (Native/Ancestral)' }, 'german'],
  [{ name: 'Austrian' }, 'austrian_swiss'],
  [{ name: 'Swiss German' }, 'austrian_swiss'],
  [{ name: 'Dutch' }, 'dutch_flemish'],
  [{ name: 'English' }, 'english_british'],
  [{ name: 'White British' }, 'english_british'],
  [{ name: 'Germanic' }, 'germanic'],
  [{ name: 'Ethnic Danish' }, 'danish'],
  [{ name: 'Swedish' }, 'swedish'],
  [{ name: 'Norwegian' }, 'norwegian_icelandic'],
  [{ name: 'Icelandic' }, 'norwegian_icelandic'],
  [{ name: 'Scandinavian' }, 'nordic'],
  [{ name: 'French' }, 'french'],
  [{ name: 'Spanish' }, 'iberian'],
  [{ name: 'Portuguese' }, 'iberian'],
  [{ name: 'Romanian' }, 'romanian'],
  [{ name: 'Polish' }, 'west_slavic'],
  [{ name: 'Czech' }, 'west_slavic'],
  [{ name: 'Russian' }, 'russian'],
  [{ name: 'Ukrainian' }, 'ukrainian'],
  [{ name: 'Serbian' }, 'south_slavic'],
  [{ name: 'Croatian' }, 'south_slavic'],
  [{ name: 'Bulgarian' }, 'bulgarian'],
  [{ name: 'Slavic' }, 'slavic'],
  [{ name: 'Lithuanian' }, 'lithuanian'],
  [{ name: 'Latvian' }, 'latvian'],
  [{ name: 'Baltic' }, 'baltic'],
  [{ name: 'Finnish' }, 'finnish'],
  [{ name: 'Estonian' }, 'estonian'],
  [{ name: 'Hungarian' }, 'hungarian'],
  [{ name: 'Irish' }, 'irish'],
  [{ name: 'Welsh' }, 'welsh'],
  [{ name: 'Scottish Gaelic' }, 'scottish_gaelic'],
  [{ name: 'Celtic' }, 'celtic'],
  [{ name: 'Albanian' }, 'albanian'],
  [{ name: 'Turkish Community' }, 'turkic'],
  [{ name: 'Turkish' }, 'turkic'],
  [{ name: 'Kurdish' }, 'kurdish'],
  [{ name: 'Maltese' }, 'mediterranean'],
  // guards: mixed or non-European groups must NOT be pulled into a European family
  [{ name: 'White (British, Irish & European)' }, 'european'],
  [{ id: 'white', name: 'White (Scottish/British/Irish/European)' }, 'european'],
  [{ name: 'Other EU / White Migrants' }, 'european'],
  [{ name: 'Black British' }, 'black'],
  [{ name: 'British Indian' }, 'indian'],
  [{ name: 'Turkish German' }, 'turkic'],
  [{ name: 'Mixed British' }, 'mixed'],
  [{ name: 'Arab & Middle Eastern' }, 'arab'],
];


const table = [
  [{ name: 'White (Non-Hispanic)' }, 'white'],
  [{ name: 'Non-Hispanic White' }, 'white'],
  [{ id: 'white', name: 'White (Non-Hispanic)' }, 'white'],
  [{ name: 'Hispanic or Latino (any race)' }, 'hispanic'],
  [{ name: 'Asian / Pacific Islander' }, 'other_asian'],
  [{ id: 'asian', name: 'Asian / Pacific Islander' }, 'other_asian'],
  [{ name: 'Native Hawaiian & Pacific Islander' }, 'pacific_islander'],
  [{ name: 'Black / African American' }, 'black'],
  [{ id: 'black', name: 'African American' }, 'african_american'],
  [{ name: 'Non-Malay Bumiputera' }, 'other_bumiputera'],
  [{ name: 'Other Bumiputera' }, 'other_bumiputera'],
  [{ name: 'Malay' }, 'malay'],
  [{ name: 'Chinese' }, 'chinese'],
  [{ name: 'Indian' }, 'indian'],
  [{ name: 'Tamil' }, 'tamil'],
  [{ name: 'White Jewish' }, 'white_jewish'],
  [{ name: 'Non-Jewish White' }, 'white'],
  [{ name: 'Middle Eastern / North African' }, 'arab'],
  [{ name: 'Arab American' }, 'arab'],
  [{ name: 'American Indian / Alaska Native' }, 'indigenous_american'],
  [{ name: 'Two or more races' }, 'mixed'],
  [{ name: 'Non-Citizen' }, 'foreigner'],
  [{ id: 'non_citizen', name: 'Non-Citizen' }, 'foreigner'],
];
for (const [g, id] of table) cases.push([g, id]);

for (const [g, id] of cases) expect(g, id);

console.log("--- required table ---");
for (const [g, id] of table) {
  const entry = resolveEthnicEntry(g);
  const ok = entry && entry.id === id;
  const label = [g.id, g.name].filter(Boolean).join(" | ");
  console.log((ok ? "PASS" : "FAIL"), label, "->", entry && entry.id, entry && entry.color, "(want " + id + ")");
}


// Apply to a fake city and ensure overrides
const ds = applyEthnicPalette({
  groups: [
    { id: 'chinese', name: 'Chinese', color: '#1E3A8A' },
    { id: 'malay', name: 'Malay', color: '#ff0000' },
    { id: 'indian', name: 'Indian', color: '#00ff00' },
  ],
});
const want = { chinese: '#B0182F', malay: '#047857', indian: '#7C3AED' };
for (const g of ds.groups) {
  if (g.color !== want[g.id] || g.paletteId !== g.id) {
    console.error('FAIL apply', g);
    process.exitCode = 1;
  }
}
if (!process.exitCode) console.log('all tests passed');


// ---- native majority = national flag colour (Denmark, Germany, the Netherlands) ----
const mk = (cityName, sourceLine, groups) => ({ cityName, sourceLine, groups: groups.map(([id, name, pop2024]) => ({ id, name, pop2024, color: '#000000' })) });
const col = (ds, id) => ds.groups.find((g) => g.id === id).color;
const check = (label, ok) => { console.log((ok ? 'ok ' : 'FAIL ') + label); if (!ok) process.exitCode = 1; };
const dk = applyEthnicPalette(mk('Copenhagen', 'Danmarks Statistik (DST) 2024', [['dan', 'Ethnic Danish', 59.7], ['west', 'Western Expats & EU Nationals', 8.1], ['menap', 'Middle Eastern & North African', 8.1], ['sa', 'South Asian (Indian/Pakistani)', 8.1], ['ea', 'East & Southeast Asian', 8.1], ['o', 'Other Groups & Mixed', 7.9]]));
check('Copenhagen native Danes = flag red #C8102E', col(dk, 'dan') === '#C8102E' && dk.nativeMajority.country === 'Denmark');
check('Copenhagen others unchanged (MENA ochre)', col(dk, 'menap') === '#A16207');
const de2 = applyEthnicPalette(mk('Bremen, Germany', 'Destatis', [['ger', 'German (Native/Ancestral)', 33.3], ['eu', 'Other EU / White Migrants', 16.7], ['tr', 'Turkish Community', 16.7], ['ar', 'Arab & Middle Eastern', 16.7], ['o', 'Other Groups (Asian/African)', 16.6]]));
check('Bremen native Germans = flag red #DD0000', col(de2, 'ger') === '#DD0000');
check('Bremen Turkish = Iznik teal #115E59', col(de2, 'tr') === '#115E59');
const us = applyEthnicPalette(mk('Berlin, NH', 'ACS', [['w', 'White', 80], ['ga', 'German American', 10], ['o', 'Other', 10]]));
check('US "Berlin" keeps palette (no flag rule)', col(us, 'w') === '#0C4A6E' && !us.nativeMajority);
const dkMinor = applyEthnicPalette(mk('Copenhagen', 'DST', [['t', 'Turkish', 40], ['d', 'Danish', 30], ['o', 'Other', 30]]));
check('Danes not the largest group: no flag rule', col(dkMinor, 'd') === '#4DB8EE' || col(dkMinor, 'd') === resolveEthnicColor({ name: 'Danish' }));
const dkCn = applyEthnicPalette(mk('Copenhagen', 'DST', [['d', 'Ethnic Danish', 70], ['c', 'Chinese', 20], ['o', 'Other', 10]]));
check('Chinese stays crimson #B0182F; Danish flag falls back when too close', col(dkCn, 'c') === '#B0182F' && col(dkCn, 'd') !== '#B0182F');
const nyc = applyEthnicPalette(mk('New York City, NY', 'ACS 2024', [['nonJewishWhite', 'Non-Jewish White', 21], ['whiteJewish', 'White Jewish', 10.2], ['nonWhiteJewish', 'Non-White Jewish', 1.8]]));
check('NYC Non-Jewish White stays #0C4A6E; Jewish split', col(nyc, 'nonJewishWhite') === '#0C4A6E' && col(nyc, 'whiteJewish') === '#0284C7' && col(nyc, 'nonWhiteJewish') === '#4F94C0');

// ---- Europe scope: no generic European blue inside Europe; US White stays navy ----
const eu = (city, rows) => applyEthnicPalette(mk(city, 'test', rows));
const bre = eu('Bremen, Germany', [['ger', 'German (Native/Ancestral)', 33.3], ['eu', 'Other EU / White Migrants', 16.7], ['tr', 'Turkish Community', 16.7], ['ar', 'Arab & Middle Eastern', 16.7], ['o', 'Other', 16.6]]);
check('Bremen Other EU = European family base #273B63 (not navy, not gold)', col(bre, 'eu') === '#273B63');
const cph = eu('Copenhagen', [['dan', 'Ethnic Danish', 59.7], ['west', 'Western Expats & EU Nationals', 8.1], ['m', 'Middle Eastern & North African', 8.1]]);
check('Copenhagen Western/EU expats = European family base #273B63 (not foreigner blue)', col(cph, 'west') === '#273B63');
const lon = eu('London, UK', [['w', 'White (British, Irish & European)', 53.2], ['i', 'Indian / South Asian', 15.8]]);
check('London mixed White = European family base #273B63; Indian stays purple', col(lon, 'w') === '#273B63' && col(lon, 'i') === '#7C3AED');
const usw = eu('Chicago, IL', [['w', 'White (Non-Hispanic)', 33], ['h', 'Hispanic or Latino (any race)', 29]]);
check('Chicago White (Non-Hispanic) stays navy #0C4A6E', col(usw, 'w') === '#0C4A6E');
const par = eu('Paris, TX', [['w', 'White (Non-Hispanic)', 60], ['b', 'Black', 25]]);
check('Paris, TX is not Europe: White stays navy', col(par, 'w') === '#0C4A6E');
const lonOn = eu('London, Ontario', [['w', 'White', 60], ['b', 'Black', 10]]);
check('London, Ontario is not Europe: White stays navy', col(lonOn, 'w') === '#0C4A6E');
const nycw = eu('New York City, NY', [['w', 'Non-Jewish White', 30], ['x', 'Black', 20]]);
check('NYC Non-Jewish White stays navy', col(nycw, 'w') === '#0C4A6E');
const rows = (n) => [['x', n, 50], ['o', 'Other', 50]];
for (const [n, id] of [['Polish', 'west_slavic'], ['Turkish', 'turkic'], ['Italian', 'italian'], ['Finnish', 'finnish'], ['Irish', 'irish'], ['Greek', 'hellenic'], ['Albanian', 'albanian'], ['Danish', 'danish'], ['German', 'german']]) {
  const d = eu('Amsterdam, Netherlands', rows(n));
  check(`Europe city: ${n} -> ${id}`, d.groups[0].paletteId === id);
}

const syr = eu('Bremen, Germany', [['ger', 'German citizens', 77], ['sy', 'Syrian citizens', 3], ['af', 'Afghan citizens', 1], ['of', 'Other foreign nationals', 10], ['tr', 'Turkish citizens', 4]]);
check('Bremen Syrian citizens = levantine ochre (not grey)', col(syr, 'sy') === '#854D0E');
check('Bremen Afghan citizens = afghan rust (not grey)', col(syr, 'af') === '#5C2C0E');
check('Bremen Other foreign nationals = foreigner blue (not grey)', col(syr, 'of') === '#2563EB');
check('Bremen Turkish citizens = turkic', col(syr, 'tr') === '#115E59');
check('Bremen German citizens still get flag red', col(syr, 'ger') === '#DD0000');
const ukr = eu('Bremen, Germany', [['u', 'Ukrainian citizens', 10], ['p', 'Polish citizens', 10], ['o', 'Other', 80]]);
check('Ukrainian citizens -> ukrainian', ukr.groups[0].paletteId === 'ukrainian');
check('Polish citizens -> west_slavic', ukr.groups[1].paletteId === 'west_slavic');

const ams = applyEthnicPalette(mk('Amsterdam, Netherlands', 'CBS 85458NED', [
  ['nl', 'Dutch origin', 39.29],
  ['ma', 'Moroccan origin', 8.45],
  ['sr', 'Surinamese origin', 6.57],
  ['car', 'Dutch Caribbean origin', 1.35],
  ['cn', 'Chinese origin', 1.08],
  ['o', 'Other origin countries', 20.00],
]));
check('Amsterdam Dutch origin uses orange-red #C43C14 (flag vermilion too close to Chinese)', col(ams, 'nl') === '#C43C14' && ams.nativeMajority.country === 'the Netherlands');
check('Amsterdam Surinamese = gold #C9A227', col(ams, 'sr') === '#C9A227');
check('Amsterdam Dutch Caribbean = blue #1E3A8A, not Afro-Caribbean', col(ams, 'car') === '#1E3A8A' && ams.groups.find((g) => g.id === 'car').paletteId === 'dutch_caribbean');
check('Amsterdam Chinese stays crimson', col(ams, 'cn') === '#B0182F');

// ---- Global palette: Lahore-type names, new families, no grey except explicit Other ----
const la = applyEthnicPalette(mk('Lahore, Pakistan', 'PBS 2023', [
  ['punjabi', 'Punjabi (Native majority)', 79.7],
  ['mohajir', 'Mohajir (Urdu Speaking)', 8],
  ['pashtun', 'Pashtun', 5.9],
  ['saraiki', 'Saraiki & Regional', 3],
  ['christian', 'Christian Minority', 2],
  ['expat', 'Expats & High Net Worth Others', 1.4],
]));
check('Lahore Punjabi = punjabi wine #6B1438 (not North Indian, not grey)', col(la, 'punjabi') === '#6B1438' && la.groups.find(g=>g.id==='punjabi').paletteId === 'punjabi');
check('Lahore Mohajir = muhajir #C44B70 (not grey)', col(la, 'mohajir') === '#C44B70');
check('Lahore Pashtun = pashtun #A8335C (not grey)', col(la, 'pashtun') === '#A8335C');
check('Lahore Saraiki = saraiki #7A2044 (not grey)', col(la, 'saraiki') === '#7A2044');
check('Lahore Christian Minority is not grey (hashed or closest)', col(la, 'christian') !== '#6B7280' && col(la, 'christian') !== '#78716C');
check('Lahore expats = foreigner blue', col(la, 'expat') === '#2563EB');

const more = [
  [{ name: 'Muhajir (Urdu Speaking)' }, 'muhajir'],
  [{ name: 'Mohajir' }, 'muhajir'],
  [{ name: 'Pashtun' }, 'pashtun'],
  [{ name: 'Pathan' }, 'pashtun'],
  [{ name: 'Saraiki & Regional' }, 'saraiki'],
  [{ name: 'Sindhi' }, 'sindhi'],
  [{ name: 'Baloch' }, 'baloch'],
  [{ name: 'Hindko' }, 'hindko'],
  [{ name: 'Kashmiri' }, 'kashmiri'],
  [{ name: 'Bengali' }, 'south_asian_other'],
  [{ name: 'Bangladeshi' }, 'bangladeshi'],
  [{ name: 'Sinhalese' }, 'sinhalese'],
  [{ name: 'Nepali' }, 'nepali'],
  [{ name: 'Thai' }, 'thai'],
  [{ name: 'Javanese' }, 'javanese_indonesian'],
  [{ name: 'Indonesian' }, 'javanese_indonesian'],
  [{ name: 'Burmese' }, 'burmese'],
  [{ name: 'Khmer' }, 'khmer'],
  [{ name: 'Cambodian' }, 'khmer'],
  [{ name: 'Uzbek' }, 'uzbek'],
  [{ name: 'Kazakh' }, 'kazakh'],
  [{ name: 'Uyghur' }, 'uyghur'],
  [{ name: 'Iranian' }, 'iranian'],
  [{ name: 'Persian' }, 'iranian'],
  [{ name: 'Afghan citizens' }, 'afghan'],
  [{ name: 'Syrian citizens' }, 'levantine'],
  [{ name: 'Lebanese' }, 'levantine'],
  [{ name: 'Saudi' }, 'gulf'],
  [{ name: 'Mexican' }, 'mexican'],
  [{ name: 'Puerto Rican' }, 'puerto_rican'],
  [{ name: 'Dominican' }, 'dominican'],
  [{ name: 'Cuban' }, 'cuban'],
  [{ name: 'Salvadoran' }, 'salvadoran'],
  [{ name: 'Guatemalan' }, 'guatemalan'],
  [{ name: 'Honduran' }, 'central_american'],
  [{ name: 'Armenian' }, 'armenian'],
  [{ name: 'Colombian' }, 'south_american'],
  [{ name: 'Brazilian' }, 'south_american'],
  [{ name: 'Cantonese' }, 'cantonese'],
  [{ name: 'Hokkien' }, 'hokkien_teochew'],
  [{ name: 'Hakka' }, 'hakka'],
  [{ name: 'Inuit' }, 'inuit'],
  [{ name: 'First Nations' }, 'first_nations'],
  [{ name: 'Quechua' }, 'andean'],
  [{ name: 'Maya' }, 'mesoamerican'],
  [{ name: 'Ghanaian' }, 'ghanaian'],
  [{ name: 'Others / Eurasian' }, 'eurasian'],
  [{ id: 'others', name: 'Others (Bumi non-Malay/Eurasians)' }, 'other_bumiputera'],
  [{ name: 'Others & Non-Malay Bumi' }, 'other_bumiputera'],

  [{ id: 'others', name: 'Others / Eurasian' }, 'eurasian'],
  [{ name: 'Other origins' }, 'others'],
  [{ name: 'Unspecified' }, 'others'],
  [{ name: 'Remainder' }, 'others'],
  [{ name: 'Other Malaysian' }, 'others'],
  [{ name: 'North Indian' }, 'north_indian'],
  [{ name: 'Tamil' }, 'tamil'],
  [{ name: 'Gujarati' }, 'north_indian'],
];
for (const [g, id] of more) {
  const entry = resolveEthnicEntry(g);
  const ok = entry && entry.id === id;
  console.log((ok ? 'ok' : 'FAIL'), JSON.stringify(g), '->', entry && entry.id, entry && entry.color, '(want ' + id + ')');
  if (!ok) process.exitCode = 1;
}

// No test label resolves to grey except an explicit Other / Others / Unspecified / Remainder / Other Malaysian.
const greyAllowed = more.concat(cases).filter(([g, id]) => id === 'others');
const allLabels = more.concat(cases);
for (const [g, id] of allLabels) {
  const entry = resolveEthnicEntry(g);
  const grey = entry && (String(entry.color).toUpperCase() === '#6B7280');
  const wantGrey = id === 'others';
  if (grey !== wantGrey) {
    console.error('FAIL grey-guard', g, 'id', entry && entry.id, 'color', entry && entry.color, 'wantGrey', wantGrey);
    process.exitCode = 1;
  }
}
const mystery = resolveEthnicEntry({ name: 'Mystery People' });
check('Mystery People is not grey (hashed unmatched)', mystery && mystery.unmatched && mystery.color.toUpperCase() !== '#6B7280' && mystery.color.toUpperCase() !== '#78716C');
check('Chinese crimson unchanged', resolveEthnicColor({ name: 'Chinese' }) === '#B0182F');
check('Malay teal unchanged', resolveEthnicColor({ name: 'Malay' }) === '#047857');
check('Indian purple unchanged', resolveEthnicColor({ name: 'Indian' }) === '#7C3AED');
check('Tamil unchanged', resolveEthnicColor({ name: 'Tamil' }) === '#7E1E8A');
check('North Indian unchanged', resolveEthnicColor({ name: 'North Indian' }) === '#4C1D95');
check('Hispanic orange unchanged', resolveEthnicColor({ name: 'Hispanic' }) === '#EA580C');
check('Arab ochre unchanged (generic)', resolveEthnicColor({ name: 'Arab' }) === '#A16207');
check('Jewish blues unchanged', resolveEthnicColor({ name: 'White Jewish' }) === '#0284C7' && resolveEthnicColor({ name: 'Non-White Jewish' }) === '#4F94C0');
check('Danish shade unchanged (non-majority path)', resolveEthnicColor({ name: 'Danish' }) === '#3A5A78');
check('Turkish teal unchanged', resolveEthnicColor({ name: 'Turkish' }) === '#115E59');
console.log(process.exitCode ? 'SOME TESTS FAILED' : 'all tests passed');
