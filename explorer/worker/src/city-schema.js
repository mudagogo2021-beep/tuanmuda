// GENERATED from Muda's explorer page code (explorer/index.html) by build_explorer.py.
// The prompt, response schema, post-processing and sanitizer below are copied verbatim from the page,
// so cities cached by the Worker have exactly the same shape as cities generated in the browser.
// The page (and this Worker) append "AI-modelled estimates, not published figures." to sourceLine.

export const PILLARS = [
        { id: 'equities', name: 'Equities' },
        { id: 'realEstate', name: 'Real estate' },
        { id: 'pensions', name: 'Pensions' },
        { id: 'privateBiz', name: 'Private biz' },
        { id: 'otherNet', name: 'Other net' }
      ];

function normalizeObj(obj, keys) {
        const sum = keys.reduce((s, k) => s + Math.max(0.1, Number(obj[k]) || 0), 0) || 1;
        const out = {};
        let running = 0;
        keys.forEach((k, idx) => {
          if (idx === keys.length - 1) {
            out[k] = Number(Math.max(0.1, 100 - running).toFixed(2));
          } else {
            const v = Number(((Math.max(0.1, Number(obj[k]) || 0) / sum) * 100).toFixed(2));
            out[k] = v;
            running += v;
          }
        });
        return out;
      }

      function sanitizeDataset(raw) {
        const ds = JSON.parse(JSON.stringify(raw));
        const regionIds = ds.subRegions.map((r) => r.id);
        const bpIds = ['local', 'domestic', 'foreign'];
        const pilIds = PILLARS.map((p) => p.id);

        // Normalize 1980 pop, 2024 pop, income, wealth across groups to sum to 100.0%
        ['pop1980', 'pop2024', 'income', 'wealth'].forEach((field) => {
          const total = ds.groups.reduce((s, g) => s + Math.max(0.2, Number(g[field]) || 0), 0) || 1;
          let acc = 0;
          ds.groups.forEach((g, idx) => {
            if (idx === ds.groups.length - 1) {
              g[field] = Number(Math.max(0.2, 100 - acc).toFixed(1));
            } else {
              const v = Number(((Math.max(0.2, Number(g[field]) || 0) / total) * 100).toFixed(1));
              g[field] = v;
              acc += v;
            }
          });
        });

        // Normalize per-group distributions & derive aggregate pillars strictly
        ds.groups.forEach((g) => {
          g.birthplace = normalizeObj(g.birthplace || { local: 45, domestic: 30, foreign: 25 }, bpIds);
          g.birthplaceIncome = normalizeObj(g.birthplaceIncome || g.birthplace, bpIds);
          g.birthplaceWealth = normalizeObj(g.birthplaceWealth || g.birthplaceIncome, bpIds);
          g.subRegions = normalizeObj(g.subRegions || {}, regionIds);

          g.birthplacePillars = g.birthplacePillars || {};
          bpIds.forEach((bpId) => {
            g.birthplacePillars[bpId] = normalizeObj(
              g.birthplacePillars[bpId] || { equities: 30, realEstate: 35, pensions: 17, privateBiz: 10, otherNet: 8 },
              pilIds
            );
          });

          const derivedPillars = {};
          pilIds.forEach((pilId) => {
            let sum = 0;
            bpIds.forEach((bpId) => {
              sum += (g.birthplaceWealth[bpId] / 100) * g.birthplacePillars[bpId][pilId];
            });
            derivedPillars[pilId] = Number(sum.toFixed(2));
          });
          g.pillars = derivedPillars;
        });

        // Ensure birthplaceMeta has opacities
        const defaultOpacities = [0.92, 0.62, 0.36];
        ds.birthplaceMeta = ds.birthplaceMeta.slice(0, 3).map((b, i) => ({
          id: bpIds[i],
          name: b.name || ['Local Born', 'Domestic Migrant', 'Foreign Born'][i],
          short: b.short || ['Local', 'Domestic', 'Foreign'][i],
          opacity: defaultOpacities[i]
        }));

        // Ensure subRegion popShares exist
        const groupIds = ds.groups.map((g) => g.id);
        ds.subRegions.forEach((sr) => {
          if (!sr.popShares || Object.keys(sr.popShares).length === 0) {
            sr.popShares = {};
            ds.groups.forEach((g) => { sr.popShares[g.id] = g.pop2024; });
          } else {
            sr.popShares = normalizeObj(sr.popShares, groupIds);
          }
        });

        return ds;
      }



export function buildPayload(cityQuery) {
        const systemPrompt = `You are a senior urban demographer and financial economist.
Generate a realistic, closed-system parametric demographic & wealth dataset for the requested city/metro area, following the exact methodology of our NYC/Bay Area/Klang Valley Sankey charts:
- Identify 5 to 7 mutually exclusive majority/minority racial or ethnic groups relevant to that specific city (for US cities, use ACS 2024 categories such as White, Hispanic, Black, Asian [or Chinese/Indian/Other Asian if large], Multiracial/Other; for international metros, use that country's official census ethnic/nationality groups).
- Order groups with the largest or economically dominant groups near the top.
- Use distinct, high-contrast publication-grade hex colors (e.g., #1E3A8A, #EA580C, #047857, #B91C1C, #CA8A04, #0284C7, #7C3AED, #0D9488).
- Anchor 1980 Population vs. 2024 Population (in millions), Aggregate Annual Income (in billions of local currency, or USD '$' for US cities), and Modeled Net Wealth (in trillions, scaled by Federal Reserve DFA / national wealth-to-income multipliers).
- For every group, model realistic birthplace shares (local state/metro born vs. domestic out-of-state migrant vs. foreign born) across Population, Income, and Net Wealth, AND birthplace-specific asset pillar mixes (local-born higher Real estate & Pensions; domestic transplants higher Equities).
- Choose 5 real, recognizable sub-regions (boroughs, counties, districts, or city quadrants) for that metro area, and distribute each group's wealth across those 5 sub-regions.
- Provide 2 concise micro-callouts highlighting the most interesting geographic/demographic contrast in that city.
- Every percentage set MUST sum to 100.`;

        const userPrompt = `Build the complete 1980–2024 Demographics, Birthplace, Income, Net Wealth, Asset Pillars, and 5 Sub-Regions Sankey dataset for: "${cityQuery}".`;

        const payload = {
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          systemInstruction: { parts: [{ text: systemPrompt }] },
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: 'OBJECT',
              properties: {
                cityName: { type: 'STRING' },
                headline: { type: 'STRING' },
                subtitle: { type: 'STRING' },
                currency: { type: 'STRING', description: 'e.g. "$" or "RM " or "£" or "€"' },
                pop1980Label: { type: 'STRING', description: 'e.g. "3.01M"' },
                pop2024M: { type: 'NUMBER', description: '2024 population in millions, e.g. 2.74' },
                incomeTotalB: { type: 'NUMBER', description: 'Total annual aggregate household income in billions' },
                wealthTotalT: { type: 'NUMBER', description: 'Estimated total household net wealth in trillions' },
                regionLabel: { type: 'STRING', description: 'e.g. "District", "County", "Side", "Borough"' },
                regionSub: { type: 'STRING', description: 'e.g. "5 metro counties"' },
                sourceLine: { type: 'STRING' },
                birthplaceMeta: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      id: { type: 'STRING' },
                      name: { type: 'STRING' },
                      short: { type: 'STRING' }
                    },
                    required: ['id', 'name', 'short']
                  }
                },
                subRegions: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      id: { type: 'STRING' },
                      name: { type: 'STRING' },
                      short: { type: 'STRING' }
                    },
                    required: ['id', 'name', 'short']
                  }
                },
                callouts: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      groupId: { type: 'STRING' },
                      title: { type: 'STRING' },
                      line1: { type: 'STRING' },
                      line2: { type: 'STRING' }
                    },
                    required: ['groupId', 'title', 'line1', 'line2']
                  }
                },
                groups: {
                  type: 'ARRAY',
                  items: {
                    type: 'OBJECT',
                    properties: {
                      id: { type: 'STRING' },
                      name: { type: 'STRING' },
                      shortName: { type: 'STRING' },
                      miniName: { type: 'STRING' },
                      color: { type: 'STRING' },
                      pop1980: { type: 'NUMBER' },
                      pop2024: { type: 'NUMBER' },
                      popHatched: { type: 'BOOLEAN' },
                      income: { type: 'NUMBER' },
                      incomeHatched: { type: 'BOOLEAN' },
                      wealth: { type: 'NUMBER' },
                      birthplace: {
                        type: 'OBJECT',
                        properties: { local: { type: 'NUMBER' }, domestic: { type: 'NUMBER' }, foreign: { type: 'NUMBER' } },
                        required: ['local', 'domestic', 'foreign']
                      },
                      birthplaceIncome: {
                        type: 'OBJECT',
                        properties: { local: { type: 'NUMBER' }, domestic: { type: 'NUMBER' }, foreign: { type: 'NUMBER' } },
                        required: ['local', 'domestic', 'foreign']
                      },
                      birthplaceWealth: {
                        type: 'OBJECT',
                        properties: { local: { type: 'NUMBER' }, domestic: { type: 'NUMBER' }, foreign: { type: 'NUMBER' } },
                        required: ['local', 'domestic', 'foreign']
                      },
                      birthplacePillars: {
                        type: 'OBJECT',
                        properties: {
                          local: {
                            type: 'OBJECT',
                            properties: { equities: { type: 'NUMBER' }, realEstate: { type: 'NUMBER' }, pensions: { type: 'NUMBER' }, privateBiz: { type: 'NUMBER' }, otherNet: { type: 'NUMBER' } },
                            required: ['equities', 'realEstate', 'pensions', 'privateBiz', 'otherNet']
                          },
                          domestic: {
                            type: 'OBJECT',
                            properties: { equities: { type: 'NUMBER' }, realEstate: { type: 'NUMBER' }, pensions: { type: 'NUMBER' }, privateBiz: { type: 'NUMBER' }, otherNet: { type: 'NUMBER' } },
                            required: ['equities', 'realEstate', 'pensions', 'privateBiz', 'otherNet']
                          },
                          foreign: {
                            type: 'OBJECT',
                            properties: { equities: { type: 'NUMBER' }, realEstate: { type: 'NUMBER' }, pensions: { type: 'NUMBER' }, privateBiz: { type: 'NUMBER' }, otherNet: { type: 'NUMBER' } },
                            required: ['equities', 'realEstate', 'pensions', 'privateBiz', 'otherNet']
                          }
                        },
                        required: ['local', 'domestic', 'foreign']
                      },
                      subRegionShares: {
                        type: 'ARRAY',
                        description: '5 numbers matching the order of subRegions array, summing to 100',
                        items: { type: 'NUMBER' }
                      }
                    },
                    required: [
                      'id', 'name', 'shortName', 'miniName', 'color',
                      'pop1980', 'pop2024', 'popHatched', 'income', 'incomeHatched', 'wealth',
                      'birthplace', 'birthplaceIncome', 'birthplaceWealth', 'birthplacePillars', 'subRegionShares'
                    ]
                  }
                }
              },
              required: [
                'cityName', 'headline', 'subtitle', 'currency', 'pop1980Label',
                'pop2024M', 'incomeTotalB', 'wealthTotalT', 'regionLabel', 'regionSub',
                'sourceLine', 'birthplaceMeta', 'subRegions', 'callouts', 'groups'
              ]
            }
          }
        };

        return payload;
}

export function finishCity(parsed) {
        // Convert subRegionShares array to keyed subRegions map
        parsed.slug = parsed.cityName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        parsed.subRegions = parsed.subRegions.slice(0, 5);
        parsed.groups.forEach((g) => {
          const map = {};
          parsed.subRegions.forEach((sr, idx) => {
            map[sr.id] = (g.subRegionShares && g.subRegionShares[idx] != null) ? g.subRegionShares[idx] : 20;
          });
          g.subRegions = map;
        });

        // Estimate subRegion popShares from group pop2024 * subRegion spatial weight
        parsed.subRegions.forEach((sr) => {
          const popMap = {};
          parsed.groups.forEach((g) => {
            popMap[g.id] = g.pop2024 * (g.subRegions[sr.id] / 100);
          });
          sr.popShares = popMap;
        });

        // TM-ADD: generated cities are AI-modelled
        parsed.sourceLine = String(parsed.sourceLine || '').slice(0, 300) + ' AI-modelled estimates, not published figures.';
        return sanitizeDataset(parsed);
}
