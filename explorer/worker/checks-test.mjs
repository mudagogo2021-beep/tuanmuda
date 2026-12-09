import { resolvePopLaterYear, checkV2 } from './src/city-schema-v2.js';
let ok = true; const c = (b, m) => { console.log((b ? 'PASS ' : 'FAIL ') + m); ok = ok && b; };
c(resolvePopLaterYear({ popLaterYear: 2024, popLaterSource: 'BPS DKI Jakarta Population Projection 2025' }).year === 2025, 'projection 2025 in source -> 2025');
c(resolvePopLaterYear({ popLaterYear: 2024, popLaterSource: 'BPS Proyeksi Penduduk 2020-2035, 2025 projection' }).year === 2025, 'range + target 2025 -> 2025');
c(resolvePopLaterYear({ popLaterYear: 2024, popLaterSource: 'BPS DKI Jakarta Population Projection 2024' }).year === 2024, 'no target year: keeps model year');
c(resolvePopLaterYear({ popLaterYear: 2023, popLaterSource: 'ONS mid-2023 population estimates' }).year === 2023, 'non-projection: model year');
const base = { cityName: 'Jakarta', cityAreaName: 'DKI Jakarta', metroPopM: 33, popLaterYear: 2025, officialForeignerSharePct: 0.18,
  keyTakeaways: ['Javanese are the largest group at 36%', 'Betawi second at 27%', 'Foreign nationals earn 3x the average'],
  groups: [{ name: 'Javanese', residency: 'citizen', pop2024: 98 },
    { name: 'Japanese nationals', residency: 'foreign', pop2024: 1 }, { name: 'Other foreign nationals', residency: 'foreign', pop2024: 1 }] };
const iss = checkV2(base);
c(iss.some((i) => /far above the official foreigner share/.test(i)), 'foreign total 2% vs official 0.18% -> issue');
const lump = checkV2({ ...base, groups: [...base.groups.slice(0, 1), { name: 'Bugis & Eastern Indonesian', residency: 'citizen', pop2024: 1 }, ...base.groups.slice(1)] });
c(lump.some((i) => /combined\/regional lump/.test(i)), '"Bugis & Eastern Indonesian" -> lump issue');
const rem = checkV2({ ...base, groups: [...base.groups.slice(0, 1), { name: 'Other Indonesian citizens', residency: 'citizen', pop2024: 1 }, ...base.groups.slice(1)] });
c(!rem.some((i) => /lump/.test(i)), '"Other Indonesian citizens" is an allowed remainder');
const vg = checkV2({ ...base, keyTakeaways: ['South Jakarta holds 38% of high-net-worth wealth, concentrated among South Jakarta residents & expats', 'x', 'y'] });
c(vg.filter((i) => /takeaway/.test(i)).length >= 3, 'vague takeaway rejected (vague words, repeated place, no number)');
process.exit(ok ? 0 : 1);
