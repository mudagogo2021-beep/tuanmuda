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
  [{ name: 'Pakistani' }, 'south_asian_other'],
  [{ name: 'Bangladeshi American' }, 'south_asian_other'],
  [{ name: 'Non-Jewish White' }, 'white'],
  [{ id: 'nonJewishWhite', name: 'Non-Jewish White' }, 'white'],
  [{ name: 'White Jewish' }, 'jewish'],
  [{ name: 'Non-White Jewish' }, 'jewish'],
  [{ id: 'whiteJewish', name: 'White Jewish' }, 'jewish'],
  [{ id: 'nonWhiteJewish', name: 'Non-White Jewish' }, 'jewish'],
  [{ name: 'Hispanic' }, 'hispanic'],
  [{ name: 'Black' }, 'black'],
  [{ name: 'Other Asian' }, 'other_asian'],
  [{ name: 'Korean' }, 'other_asian'],
  [{ name: 'Japanese' }, 'other_asian'],
  [{ name: 'Filipino' }, 'other_asian'],
  [{ name: 'Vietnamese' }, 'other_asian'],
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
  [{ name: 'Mystery People' }, 'others'],
  [{ name: 'Tamil' }, 'tamil'],
  [{ name: 'Sri Lankan Tamil' }, 'tamil'],
  [{ name: 'Punjabi' }, 'north_indian'],
  [{ name: 'North Indian' }, 'north_indian'],
  [{ name: 'Gujarati' }, 'north_indian'],
  [{ name: 'Algerian' }, 'mediterranean'],
  [{ name: 'Moroccan' }, 'mediterranean'],
  [{ name: 'Sicilian' }, 'mediterranean'],
  [{ name: 'Southern Italian' }, 'mediterranean'],
  [{ name: 'Greek' }, 'mediterranean'],
  [{ name: 'Maltese' }, 'mediterranean'],
  [{ name: 'North African' }, 'mediterranean'],
  [{ name: 'Egyptian' }, 'arab'],
  [{ name: 'West African' }, 'west_african'],
  [{ name: 'Nigerian' }, 'west_african'],
  [{ name: 'Ethiopian' }, 'east_african'],
  [{ name: 'Somali' }, 'east_african'],
  [{ name: 'East African' }, 'east_african'],
  [{ name: 'South African' }, 'southern_central_african'],
  [{ name: 'Congolese' }, 'southern_central_african'],
  [{ name: 'White South African' }, 'white'],
  [{ name: 'Afrikaner' }, 'white'],
  [{ name: 'African American' }, 'african_american'],
  [{ name: 'Jamaican' }, 'afro_caribbean'],
  [{ name: 'West Indian' }, 'afro_caribbean'],
  [{ name: 'Afro-Caribbean' }, 'afro_caribbean'],
  [{ name: 'Orang Asli' }, 'orang_asli'],
  [{ name: 'Kadazan-Dusun' }, 'dayak_kadazan'],
  [{ name: 'Iban' }, 'dayak_kadazan'],
  [{ name: 'Dayak' }, 'dayak_kadazan'],
  [{ name: 'Aboriginal Australian' }, 'aboriginal_australian'],
  [{ name: 'Aboriginal' }, 'aboriginal_australian'],
  [{ name: 'Maori' }, 'pacific_islander'],
  [{ name: 'Italian' }, 'white'],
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
  [{ name: 'White Jewish' }, 'jewish'],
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
