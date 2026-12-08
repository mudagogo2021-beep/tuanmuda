/* Colour resolver for the Census Flow Chart Maker.
 * The matching code below (foldEthnic ... resolveEthnicEntry) is copied unchanged from explorer/index.html so a group name
 * gets the same palette entry here as in the city explorer. The palette is flow/ethnic-palette.json (same schema/version as
 * explorer/ethnic-palette.json) plus flow/palette-extra.json (two extra shades the Sydney preset needs).
 * Palette colours always win: nothing in a CSV can set a colour. */
(function (root) {
'use strict';
let ETHNIC_PALETTE = { groups: [], matchOrder: [] };
function foldEthnic(s) {
  return String(s || '')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[_./-]+/g, ' ')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
// Only strip negations of ethnic/group words, so "Non-Citizen" stays intact.
const ETHNIC_NEGATABLE = 'hispanic|latino|latinx|latina|malay|jewish|white|black|asian|indian|chinese|arab|european|african|bumipute?ra|bumi';
function stripNegatedTerms(s) {
  return String(s || '')
    .replace(new RegExp('\\b(?:non|not)\\s+(?:' + ETHNIC_NEGATABLE + ')\\b', 'g'), ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function ethnicSegments(group) {
  const raw = [group && group.name, group && group.shortName].filter(Boolean).join(' / ');
  return String(raw || '')
    .split(/[\/|&,;()]+/)
    .map((p) => stripNegatedTerms(foldEthnic(p)))
    .filter(Boolean);
}
function paletteEntry(id) {
  return ETHNIC_PALETTE.groups.find((g) => g.id === id) || null;
}
function paletteFamilyId(entry) {
  if (!entry) return '';
  return entry.family || entry.parentId || entry.id;
}
function matchesEthnicEntry(entry, blob) {
  if (!blob) return false;
  if (entry.excludePatterns) {
    for (let i = 0; i < entry.excludePatterns.length; i++) {
      if (new RegExp(entry.excludePatterns[i], 'i').test(blob)) return false;
    }
  }
  const aliases = entry.aliases || [];
  for (let i = 0; i < aliases.length; i++) {
    const fa = foldEthnic(aliases[i]);
    if (fa && new RegExp('\\b' + fa.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(blob)) return true;
  }
  const patterns = entry.patterns || [];
  for (let i = 0; i < patterns.length; i++) {
    if (new RegExp(patterns[i], 'i').test(blob)) return true;
  }
  return false;
}
function longestMatchLen(entry, blob) {
  if (!entry || !blob) return 0;
  let best = 0;
  const aliases = entry.aliases || [];
  for (let i = 0; i < aliases.length; i++) {
    const fa = foldEthnic(aliases[i]);
    if (!fa) continue;
    const m = blob.match(new RegExp('\\b' + fa.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b'));
    if (m) best = Math.max(best, m[0].length);
  }
  const patterns = entry.patterns || [];
  for (let i = 0; i < patterns.length; i++) {
    const m = blob.match(new RegExp(patterns[i], 'i'));
    if (m) best = Math.max(best, m[0].length);
  }
  return best;
}
function firstMatchingEntry(blob, pred) {
  const order = ETHNIC_PALETTE.matchOrder || ETHNIC_PALETTE.groups.map((g) => g.id);
  let best = null, bestLen = -1, bestIdx = 1e9;
  for (let i = 0; i < order.length; i++) {
    const entry = paletteEntry(order[i]);
    if (!entry || (pred && !pred(entry)) || !matchesEthnicEntry(entry, blob)) continue;
    const len = longestMatchLen(entry, blob);
    if (len > bestLen || (len === bestLen && i < bestIdx)) {
      best = entry; bestLen = len; bestIdx = i;
    }
  }
  return best;
}
function resolveByExactId(group) {
  const raw = String((group && group.id) || '').trim();
  if (!raw) return null;
  if (paletteEntry(raw)) return paletteEntry(raw);
  const idKey = foldEthnic(raw).replace(/ /g, '_');
  if (!idKey) return null;
  return paletteEntry(idKey) || ETHNIC_PALETTE.groups.find((g) => foldEthnic(g.id).replace(/ /g, '_') === idKey) || null;
}
// TM-ADD: raw-name matches that must run before negation stripping ("Non-White Jewish" would otherwise lose "non white").
function rawNameBlob(group) {
  return foldEthnic([group && group.name, group && group.shortName, group && group.id].filter(Boolean).join(' '));
}
function firstRawMatch(blob) {
  if (!blob) return null;
  const order = ETHNIC_PALETTE.matchOrder || ETHNIC_PALETTE.groups.map((g) => g.id);
  for (let i = 0; i < order.length; i++) {
    const entry = paletteEntry(order[i]);
    if (entry && entry.rawPatterns) {
      for (let k = 0; k < entry.rawPatterns.length; k++) {
        if (new RegExp(entry.rawPatterns[k], 'i').test(blob)) return entry;
      }
    }
  }
  return null;
}
// A group that mixes several European language families ("White (British, Irish & European)") stays generic White / European.
function languageBranch(e) {
  const branches = { germanic:1, nordic:1, romance:1, slavic:1, baltic:1, finno_ugric:1, celtic:1, hellenic:1, albanian:1 };
  if (e && branches[e.id]) return e.id;
  if (e && e.parentId && branches[e.parentId]) return e.parentId;
  return null;
}
function isMixedEuropean(group) {
  const blob = stripNegatedTerms(rawNameBlob(group));
  if (!blob) return false;
  const fams = {};
  let n = 0;
  ETHNIC_PALETTE.groups.forEach((e) => {
    if (e.region === 'europe' && matchesEthnicEntry(e, blob)) {
      const f = languageBranch(e);
      if (f && !fams[f]) { fams[f] = 1; n++; }
    }
  });
  return n >= 2;
}

function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const col = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
    return Math.round(255 * col);
  };
  const r = f(0), g = f(8), b = f(4);
  return '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
}
function fnv1a(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
// Hue bands that sit in the gaps between canonical family hues (crimson, orange, ochre, olive, Malay/Turkish teal, Jewish/White blue, Indian purple, Eurasian magenta).
const HASH_HUE_BANDS = [[80, 110], [128, 152], [186, 196], [238, 252], [312, 338]];
function unmatchedHashColor(key) {
  const n = fnv1a(foldEthnic(key || 'group') || 'group');
  const band = HASH_HUE_BANDS[n % HASH_HUE_BANDS.length];
  const span = Math.max(1, band[1] - band[0]);
  const hue = band[0] + ((n >>> 8) % span);
  return hslToHex(hue, 0.46, 0.34);
}
function unmatchedHashEntry(group) {
  const key = String((group && group.name) || (group && group.shortName) || (group && group.id) || 'group');
  const color = unmatchedHashColor(key);
  return { id: 'unmatched', color: color, unmatched: true, label: 'Unmatched (hashed)', family: 'unmatched' };
}
function firstHintMatch(blob) {
  if (!blob) return null;
  const order = ETHNIC_PALETTE.matchOrder || ETHNIC_PALETTE.groups.map((g) => g.id);
  for (let i = 0; i < order.length; i++) {
    const entry = paletteEntry(order[i]);
    const hints = entry && entry.hintPatterns;
    if (!hints) continue;
    for (let k = 0; k < hints.length; k++) {
      if (new RegExp(hints[k], 'i').test(blob)) return entry;
    }
  }
  return null;
}
function isExplicitOtherLabel(group) {
  const others = paletteEntry('others');
  if (!others) return false;
  const segs = ethnicSegments(group || {});
  const raw = stripNegatedTerms(rawNameBlob(group || {}));
  const primary = segs[0] || raw;
  if (!matchesEthnicEntry(others, primary) && !matchesEthnicEntry(others, raw)) return false;
  const text = (segs.join(' ') || primary);
  const otherHit = firstMatchingEntry(text, (e) => e && e.id !== 'others' && e.id !== 'mixed');
  return !otherHit;
}

function resolveEthnicEntry(group) {
  const rawHit = firstRawMatch(rawNameBlob(group || {}));
  if (rawHit) return rawHit;
  if (isMixedEuropean(group || {})) return paletteEntry("european") || paletteEntry("white");
  const exact = resolveByExactId(group || {});
  const segments = ethnicSegments(group || {});
  const fromId = stripNegatedTerms(foldEthnic(group && group.id));
  const text = segments.join(' ') || fromId;
  const primary = segments[0] || text;
  const isSubshade = (e) => !!(e && e.parentId);
  const specificPrimary = primary ? firstMatchingEntry(primary, isSubshade) : null;
  const anyPrimary = primary ? firstMatchingEntry(primary, null) : null;
  if (exact) {
    if (exact.id === 'others' || exact.id === 'mixed') {
      if (specificPrimary && specificPrimary.id !== 'others' && specificPrimary.id !== 'mixed') return specificPrimary;
      if (anyPrimary && anyPrimary.id !== 'others' && anyPrimary.id !== 'mixed') return anyPrimary;
      for (let i = 1; i < segments.length; i++) {
        const later = firstMatchingEntry(segments[i], isSubshade)
          || firstMatchingEntry(segments[i], (e) => e && e.id !== 'others' && e.id !== 'mixed');
        if (later) return later;
      }
    }
    if (specificPrimary && paletteFamilyId(specificPrimary) === paletteFamilyId(exact)) return specificPrimary;
    return exact;
  }
  if (specificPrimary) return specificPrimary;
  if (anyPrimary) {
    if (anyPrimary.id === 'others' || anyPrimary.id === 'mixed') {
      for (let i = 1; i < segments.length; i++) {
        const later = firstMatchingEntry(segments[i], isSubshade)
          || firstMatchingEntry(segments[i], (e) => e && e.id !== 'others' && e.id !== 'mixed');
        if (later) return later;
      }
    }
    return anyPrimary;
  }
  if (text && text !== primary) {
    const specificFull = firstMatchingEntry(text, isSubshade);
    if (specificFull) return specificFull;
    const anyFull = firstMatchingEntry(text, null);
    if (anyFull) return anyFull;
  }
  const hintBlob = text || primary || stripNegatedTerms(rawNameBlob(group || {}));
  const hintHit = firstHintMatch(hintBlob);
  if (hintHit) return hintHit;
  if (isExplicitOtherLabel(group || {})) return paletteEntry('others');
  return unmatchedHashEntry(group || {});
}
function init(palette, extra) {
  const groups = palette.groups.concat((extra && extra.groups) || []);
  const order = (palette.matchOrder || palette.groups.map((g) => g.id)).concat(((extra && extra.groups) || []).map((g) => g.id));
  ETHNIC_PALETTE = Object.assign({}, palette, { groups: groups, matchOrder: order });
  return ETHNIC_PALETTE;
}
root.TMPalette = {
  init: init, entry: (id) => paletteEntry(id), resolve: resolveEthnicEntry, fold: foldEthnic,
  isExplicitOther: isExplicitOtherLabel, groups: () => ETHNIC_PALETTE.groups
};
})(typeof window !== 'undefined' ? window : globalThis);
