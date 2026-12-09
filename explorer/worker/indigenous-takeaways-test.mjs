// Offline tests: Indigenous peoples are never lumps and are required for countries with a census-recognised
// Indigenous population; takeaway numbers; deterministic takeaways.
import { checkV2, finishCityV2, takeawayMismatches, deterministicTakeaways } from './src/city-schema-v2.js';
import { resolveEthnicEntry } from './src/city-schema.js';
let ok = true; const c = (b, m) => { console.log((b ? 'PASS ' : 'FAIL ') + m); ok = ok && b; };
const g = (name, pop, extra = {}) => ({ id: name.toLowerCase().replace(/\W+/g, '_'), name, shortName: name, residency: 'citizen', pop2024: pop, pop1980: pop, income: pop, wealth: pop, ...extra });
const syd = (groups) => ({ query: 'Sydney', cityName: 'Greater Sydney', cityAreaName: 'Greater Sydney GCCSA', metroPopM: 5.5, popLaterYear: 2024,
  pop2024M: 5.58, sourceLine: 'ABS Census 2021', keyTakeaways: ['a 1%', 'b 2%', 'c 3%'], groups });
const lump = (iss) => iss.some((i) => /combined\/regional lump/.test(i));
const missing = (iss) => iss.some((i) => /no Indigenous group/.test(i));

// lump whitelist
c(!lump(checkV2(syd([g('English citizens', 60), g('Aboriginal and Torres Strait Islander Australians', 2, { sourceNote: 'ABS 2021 Indigenous status' }), g('Other Australian citizens', 38)]))), '"Aboriginal and Torres Strait Islander Australians" is not a lump');
c(!lump(checkV2(syd([g('English citizens', 60), g('Aboriginal & Torres Strait Islander people', 2)]))), '"Aboriginal & Torres Strait Islander people" is not a lump');
c(!lump(checkV2({ ...syd([g('White', 60), g('American Indian and Alaska Native', 2)]), query: 'Los Angeles', cityName: 'Los Angeles', cityAreaName: 'Los Angeles', sourceLine: 'ACS' })), '"American Indian and Alaska Native" is not a lump');
c(!lump(checkV2(syd([g('English and British citizens', 60), g('Aboriginal and Torres Strait Islander Australians', 2)]))), '"English and British citizens" is one European heritage, not a lump');
c(!lump(checkV2(syd([g('English & British heritage Australians', 38), g('Aboriginal and Torres Strait Islander Australians', 2)]))), '"English & British heritage Australians" is one European heritage, not a lump');
c(lump(checkV2(syd([g('English and Irish citizens', 60), g('Aboriginal and Torres Strait Islander Australians', 2)]))), '"English and Irish citizens" is still a lump');
c(lump(checkV2(syd([g('Bugis & Eastern Indonesian', 5), g('Aboriginal and Torres Strait Islander Australians', 2)]))), '"Bugis & Eastern Indonesian" is still a lump');

// missing Indigenous group -> re-ask
const folded = checkV2(syd([g('English citizens', 60), g('Other Australian citizens', 40, { sourceNote: 'Includes Aboriginal, Greek, Scottish' })]));
c(missing(folded) && folded.some((i) => /folded into "Other Australian citizens"/.test(i)), 'Sydney with Aboriginal folded into Other -> re-ask');
c(!missing(checkV2(syd([g('English citizens', 60), g('Aboriginal and Torres Strait Islander Australians', 1.7), g('Other Australian citizens', 38.3)]))), 'Sydney with its own Indigenous group -> no Indigenous issue');
const mel = checkV2({ ...syd([g('English ancestry citizens', 60), g('Other Australian citizens', 40)]), query: 'Melbourne', cityName: 'Melbourne', cityAreaName: 'Greater Melbourne', sourceLine: 'ABS' });
c(missing(mel), 'Melbourne (no source text "Australia") detected as Australia -> re-ask');
const jkt = checkV2({ query: 'Jakarta', cityName: 'Jakarta', cityAreaName: 'DKI Jakarta', metroPopM: 33, popLaterYear: 2025, keyTakeaways: ['a 1%', 'b 2%', 'c 3%'], groups: [g('Javanese', 40), g('Betawi', 30)] });
c(!missing(jkt) && !jkt.some((i) => /Indigenous/.test(i)), 'Jakarta is not asked for an Indigenous group');
const akl = checkV2({ query: 'Auckland', cityName: 'Auckland', cityAreaName: 'Auckland', metroPopM: 1.7, popLaterYear: 2024, keyTakeaways: ['a 1%', 'b 2%', 'c 3%'], groups: [g('European', 50), g('Other', 50)] });
c(akl.some((i) => /New Zealand .* "Māori"/.test(i)), 'Auckland without Māori -> re-ask for Māori');

// palette
const col = (n) => resolveEthnicEntry({ name: n });
c(col('Aboriginal and Torres Strait Islander Australians').id === 'aboriginal_australian', 'palette: Aboriginal and Torres Strait Islander Australians -> aboriginal_australian');
c(col('Indigenous Australians').id === 'aboriginal_australian', 'palette: Indigenous Australians -> aboriginal_australian');
c(col('UK nationals').id === 'english_british', 'palette: UK nationals -> english_british (not hashed)');
c(col('Other Australian citizens').color === '#6B7280', 'palette: Other Australian citizens -> grey Others');
c(col('Australian citizens').id === 'european', `palette: Australian citizens -> White/European steel-slate (${col('Australian citizens').id})`);
c(col('Other foreign nationals').id === 'foreigner', 'palette: Other foreign nationals stays foreigner blue');

// takeaway numbers (simple rule) on the saved Sydney v2 preview (normalised shares)
import { readFileSync } from 'node:fs';
const saved = JSON.parse(readFileSync(new URL('../../../city-posts/sydney/sydney_v2_preview.json', import.meta.url))).city;
const mm = (t) => takeawayMismatches({ ...saved, keyTakeaways: [t] }).length > 0;
c(!mm('English citizens hold 25.5% of net wealth.'), 'takeaway number equal to a group share is kept');
c(!mm('English citizens hold 25% of net wealth.'), 'rounded share within 0.5 is kept');
c(!mm('English citizens are 20.6% of the population.'), '20.6% vs chart 20.25% (within 0.5) is kept');
c(mm('English citizens hold 24.2% of net wealth.'), 'Sydney model takeaway 24.2% (chart wealth 25.5%) is a mismatch');
// Known limit of the simple "number appears anywhere" rule: 22.4% is within 0.5 of an unrelated figure (Other Australian citizens income 21.9%),
// so it is not caught. Displayed takeaways are deterministic, so this cannot reach the chart.
c(!mm('Western Sydney is the population hub at 35%, yet holds only 22.4% of total wealth.'), 'known limit: simple rule can pass 22.4% via an unrelated figure (deterministic takeaways avoid it)');
const savedM = JSON.parse(readFileSync(new URL('../../../city-posts/melbourne/melbourne_v2_preview.json', import.meta.url))).city;
c(takeawayMismatches(savedM).some((x) => x.bad.includes('31.4%')), 'Melbourne model takeaway 31.4% (chart East 22.6%) is a mismatch');
c(!mm('Greater Sydney has 5.6 million residents.'), 'rounded population "5.6 million" matches 5.58M');
c(!mm('In 2021 English citizens were 20.3% of residents.'), 'years are ignored');

// deterministic takeaways: every number must be in the record
for (const [name, rec] of [['Sydney', saved], ['Melbourne', savedM]]) {
  const fin = finishCityV2(JSON.parse(JSON.stringify(rec)), []);
  c(fin.keyTakeaways.length >= 3 && takeawayMismatches(fin).length === 0 && fin.validation.takeawaysSource === 'deterministic from record',
    `${name}: finishCityV2 takeaways are deterministic and match the record: ${JSON.stringify(fin.keyTakeaways)}`);
}
// TM-ADD: "<origin> Australians" names keep their own people's colour, not Australian blue
for (const [n, want] of [['Chinese Australians', 'chinese'], ['Indian Australians', 'indian'], ['Vietnamese Australians', 'vietnamese'],
  ['Australian citizens', 'european'], ['Australian ancestry', 'european']]) {
  const id = col(n).id;
  c(id === want, `palette: ${n} -> ${id} (want ${want})`);
}

// TM-ADD: settler-national identity is not an ethnicity
const settler = (iss) => iss.some((i) => /bare settler-national identity/.test(i));
const ind = g('Aboriginal and Torres Strait Islander Australians', 1.7);
for (const n of ['Australian ancestry', 'Australian citizens', 'Australians', 'Australian', 'American', 'Canadian', 'New Zealander', 'Kiwi'])
  c(settler(checkV2(syd([g('English Australians', 30), g(n, 20), ind]))), `"${n}" -> re-ask (bare settler-national identity)`);
c(settler(checkV2(syd([g('English Australians', 30), g('White Australian (European, heritage unstated)', 20, { shortName: 'Australian' }), ind]))),
  'short label "Australian" on the White Australian fallback -> re-ask');
for (const n of ['Chinese Australians', 'Indian Australians', 'Lebanese Australians', 'English Australians', 'Irish Australians',
  'Aboriginal and Torres Strait Islander Australians', 'Other Australian citizens', 'White Australian (European, heritage unstated)'])
  c(!settler(checkV2(syd([g(n, 20), ind]))), `"${n}" is allowed (heritage-qualified, Indigenous, Other remainder or White fallback)`);
c(checkV2(syd([g('White Australian (European, heritage unstated)', 20, { popOfficial: true }), ind])).some((i) => /heritage unstated.*hatched/.test(i)),
  'White Australian fallback marked official -> issue (must be hatched)');
{
  const base = JSON.parse(JSON.stringify(savedM));
  const fin = finishCityV2(base, []);
  c(/melbourne/i.test(fin.headline), `v2 title names the city: "${fin.headline}"`);
  const s2 = finishCityV2(JSON.parse(JSON.stringify(saved)), []);
  c((s2.headline.match(/sydney/ig) || []).length === 1, `v2 title with city already named is unchanged: "${s2.headline}"`);
}
for (const [n, want] of [['White Australian (European, heritage unstated)', 'european'], ['Anglo-Australian', 'european'], ['Canadian', 'european'],
  ['Scottish Australians', 'scottish_gaelic'], ['Australian Nationals', 'australian']]) {
  const id = col(n).id;
  c(id === want, `palette: ${n} -> ${id} (want ${want})`);
}
c(!settler(checkV2({ query: 'Melbourne', cityName: 'Melbourne', groups: [g('New Zealand nationals', 1.7, { residency: 'foreign' })] })), 'foreign "New Zealand nationals" is a citizenship split, not flagged');

// TM-ADD (v2d): Other-bucket cap, "(Citizen)" suffix, final validation flags
{
  const otherBig = checkV2(syd([g('English Australians', 30), g('Other Australian citizens', 41.5), ind]));
  c(otherBig.some((m) => /"Other Australian citizens" is \d+(\.\d)?% of residents and the largest group/.test(m)), 'Other bucket 41.5% and largest -> re-ask to split into European heritages');
  const otherMid = checkV2(syd([g('English Australians', 40), g('Irish Australians', 20), g('Other Australian citizens', 12), ind]));
  c(otherMid.some((m) => /"Other Australian citizens" is \d+(\.\d)?% of residents/.test(m)), 'Other bucket over 10% -> re-ask');
  const otherSmall = checkV2(syd([g('English Australians', 50), g('Irish Australians', 30), g('Other Australian citizens', 8), ind]));
  c(!otherSmall.some((m) => /Other\" remainder must stay small/.test(m)), 'Other bucket 8% and not largest -> no Other-cap issue');
  c(!checkV2(syd([g('English Australians', 50), g('Other foreign nationals', 30, { residency: 'foreign' }), ind])).some((m) => /remainder must stay small/.test(m)),
    'foreign "Other foreign nationals" is not capped by the citizen Other rule');
  const base = JSON.parse(JSON.stringify(saved));
  base.groups[0].name = base.groups[0].name + ' (Citizen)';
  const fin = finishCityV2(base, []);
  c(!fin.groups.some((x) => /\(citizens?\)/i.test(`${x.name} ${x.shortName}`)) && !fin.keyTakeaways.some((t) => /\(citizens?\)/i.test(t)),
    '"(Citizen)" suffix dropped from names and takeaways');
  c(!/^Largest citizen groups: Other/.test(fin.keyTakeaways[0]), `Other bucket never leads the takeaways: "${fin.keyTakeaways[0]}"`);
  const mel = JSON.parse(JSON.stringify(savedM));
  const stale = ['"English & British heritage Australians" is a combined/regional lump; split it'];
  mel.groups.forEach((x) => { if (/English & British/.test(x.name)) x.lumpFlag = 'stale'; });
  const fm = finishCityV2(mel, stale);
  c(!fm.groups.some((x) => x.lumpFlag) && !fm.validation.issues.some((m) => /combined\/regional lump/.test(m)),
    'stale lump flag from before the whitelist is cleared by the final check');
}
for (const [n, want] of [['New Zealand nationals', 'european'], ['NZ nationals', 'european'], ['Chinese heritage Australians', 'chinese'], ['Indian heritage Australians', 'indian']]) {
  const id = col(n).id;
  c(id === want, `palette: ${n} -> ${id} (want ${want})`);
}

// TM-ADD (v2e): foreign country splits are hatched unless a specific published table + year is named
{
  const fh = (note) => {
    const rec = JSON.parse(JSON.stringify(saved));
    const f = rec.groups.find((x) => x.residency === 'foreign');
    f.popOfficial = true; f.pop1980Official = true; f.sourceNote = note; delete f.foreignTable;
    const fin = finishCityV2(rec, []);
    return fin.groups.find((x) => x.name === f.name).popHatched;
  };
  c(fh('ABS 2021 Non-citizen Resident Count (China passport)') === true, 'generic "ABS 2021 Non-citizen Resident Count" -> foreign bar hatched');
  c(fh('ABS Census 2021') === true, 'generic "ABS Census 2021" -> foreign bar hatched');
  c(fh('ABS Census 2021 Table G09: Ancestry by Country of Birth of Person') === false, 'specific "Table G09" + 2021 -> foreign bar solid');
}
process.exit(ok ? 0 : 1);
