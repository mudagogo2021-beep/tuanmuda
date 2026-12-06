import { applyEthnicPalette, resolveEthnicColor, ETHNIC_PALETTE } from '../worker/src/city-schema.js';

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
  [{ name: 'Orang Asli' }, 'other_bumiputera'],
  [{ name: 'Dayak' }, 'other_bumiputera'],
  [{ name: 'Kadazan-Dusun' }, 'other_bumiputera'],
  [{ id: 'otherBumi', name: 'Other Bumiputera' }, 'other_bumiputera'],
  [{ name: 'Indian Malaysian' }, 'indian'],
  [{ name: 'Indian' }, 'indian'],
  [{ name: 'Tamil' }, 'indian'],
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
];

for (const [g, id] of cases) expect(g, id);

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
