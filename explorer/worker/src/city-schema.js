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

// TM-ADD: canonical ethnic colour palette (explorer/ethnic-palette.json)
      export const ETHNIC_PALETTE = {
  "version": 2,
  "title": "Tuan Muda canonical ethnic colour palette",
  "note": "One colour per demographic group, used on every city chart. Sub-group shades stay inside their parent family so the families stay readable. The resolver picks the most specific match and falls back to the parent family colour. The sanitizer overrides any colour from built-in cities, saved city files, the Worker, or a visitor's own Gemini key. Unknown groups use Others.",
  "fallbackId": "others",
  "matchOrder": [
    "jewish",
    "chinese",
    "eurasian",
    "orang_asli",
    "dayak_kadazan",
    "aboriginal_australian",
    "indigenous_american",
    "pacific_islander",
    "mediterranean",
    "west_african",
    "east_african",
    "southern_central_african",
    "african_american",
    "afro_caribbean",
    "tamil",
    "north_indian",
    "south_asian_other",
    "indian",
    "malay",
    "other_bumiputera",
    "hispanic",
    "black",
    "arab",
    "other_asian",
    "mixed",
    "foreigner",
    "white",
    "others"
  ],
  "groups": [
    {
      "id": "chinese",
      "label": "Chinese",
      "color": "#B0182F",
      "family": "chinese",
      "description": "Crimson. Used for Chinese, Tionghoa, Han, Chinese American, Chinese Malaysian, Chinese Singaporean, and Peranakan Chinese.",
      "aliases": [
        "Chinese",
        "Tionghoa",
        "Han",
        "Han Chinese",
        "Chinese American",
        "Chinese Malaysian",
        "Chinese Singaporean",
        "Peranakan Chinese",
        "Peranakan",
        "Huaqiao",
        "Taiwanese",
        "Sino",
        "Chin"
      ],
      "patterns": [
        "\\bchinese\\b",
        "\\btionghoa\\b",
        "\\bhan chinese\\b",
        "\\bhuaqiao\\b",
        "\\bperanakan\\b",
        "\\btaiwanese\\b",
        "\\bsino[- ]?(?:ethnic|malaysian|singaporean|american)?\\b",
        "\\bprc chinese\\b"
      ]
    },
    {
      "id": "malay",
      "label": "Malay",
      "color": "#047857",
      "family": "malay",
      "description": "Teal green. Malay / Melayu, including Malay Singaporean and Malay Malaysian.",
      "aliases": [
        "Malay",
        "Melayu",
        "Malay Singaporean",
        "Malay Malaysian",
        "Malay Bumiputera",
        "Cape Malay"
      ],
      "patterns": [
        "\\bmalay\\b",
        "\\bmelayu\\b"
      ],
      "excludePatterns": [
        "\\bnon[- ]malay\\b"
      ]
    },
    {
      "id": "indian",
      "label": "Indian / South Asian",
      "color": "#7C3AED",
      "family": "indian",
      "description": "Purple. Generic Indian and South Asian groups, including Indian American, Indian Malaysian and Indian Singaporean. Tamil, North Indian and Pakistani/Bangladeshi use the family sub-shades when the dataset splits them.",
      "aliases": [
        "Indian",
        "South Asian",
        "Indian American",
        "Indian Malaysian",
        "Indian Singaporean",
        "Malayalee",
        "Malayali",
        "Telugu",
        "Kannada",
        "Desi",
        "Indo",
        "Ind"
      ],
      "patterns": [
        "\\bindian\\b",
        "\\bsouth asian\\b",
        "\\bmalayal(?:ee|i)\\b",
        "\\btelugu\\b",
        "\\bkannada\\b",
        "\\bdesi\\b"
      ],
      "excludePatterns": [
        "\\bamerican indian\\b",
        "\\bwest indian\\b"
      ]
    },
    {
      "id": "tamil",
      "label": "Tamil",
      "color": "#7E1E8A",
      "parentId": "indian",
      "family": "indian",
      "description": "Magenta-purple. Tamil, including Sri Lankan Tamil, Indian Tamil, Tamil Malaysian and Tamil Singaporean.",
      "aliases": [
        "Tamil",
        "Tamizh",
        "Ceylon Tamil",
        "Indian Tamil",
        "Sri Lankan Tamil",
        "Tamil Malaysian",
        "Tamil Singaporean",
        "Tamil American"
      ],
      "patterns": [
        "\\btamil\\b",
        "\\btamizh\\b"
      ]
    },
    {
      "id": "north_indian",
      "label": "North Indian",
      "color": "#4C1D95",
      "parentId": "indian",
      "family": "indian",
      "description": "Deep indigo-violet. North Indian and Hindi-belt groups, including Punjabi, Gujarati, Sikh and other northern states, when split from Tamil or a generic Indian group.",
      "aliases": [
        "North Indian",
        "Northern Indian",
        "Punjabi",
        "Gujarati",
        "Hindi",
        "Hindi-belt",
        "Hindi belt",
        "Rajasthani",
        "Haryanvi",
        "Kashmiri",
        "Marwari",
        "Sikh",
        "Delhi",
        "Uttar Pradesh"
      ],
      "patterns": [
        "\\bnorth(?:ern)? indian\\b",
        "\\bpunjabi\\b",
        "\\bgujarati\\b",
        "\\bhindi(?:[- ]belt)?\\b",
        "\\brajasthani\\b",
        "\\bharyanvi\\b",
        "\\bkashmiri\\b",
        "\\bmarwari\\b",
        "\\bsikh\\b"
      ]
    },
    {
      "id": "south_asian_other",
      "label": "Pakistani / Bangladeshi",
      "color": "#5B21B6",
      "parentId": "indian",
      "family": "indian",
      "description": "Deeper plum. Only when the dataset splits Pakistani or Bangladeshi from Indian.",
      "aliases": [
        "Pakistani",
        "Bangladeshi",
        "Pakistani American",
        "Bangladeshi American",
        "Pakistan",
        "Bangladesh"
      ],
      "patterns": [
        "\\bpakistani\\b",
        "\\bbangladeshi\\b"
      ]
    },
    {
      "id": "other_bumiputera",
      "label": "Non-Malay Bumiputera / Indigenous",
      "color": "#312E81",
      "family": "indigenous",
      "description": "Indigo. Combined non-Malay Bumiputera when the dataset does not split Orang Asli, Dayak, Kadazan or other Indigenous groups. Parent of the Indigenous family.",
      "aliases": [
        "Other Bumiputera",
        "Non-Malay Bumiputera",
        "Other Bumi",
        "O.Bumi",
        "Pribumi",
        "Native Sabahan",
        "Native Sarawakian"
      ],
      "patterns": [
        "\\bbumipute?ra\\b",
        "\\bpribumi\\b",
        "\\bnative sabah",
        "\\bnative sarawak",
        "\\bother bumi"
      ]
    },
    {
      "id": "orang_asli",
      "label": "Orang Asli",
      "color": "#3F4A1E",
      "parentId": "other_bumiputera",
      "family": "indigenous",
      "description": "Olive earth. Orang Asli of Peninsular Malaysia, when distinguished from Malay Bumiputera and from Borneo indigenous groups.",
      "aliases": [
        "Orang Asli",
        "Semai",
        "Temiar",
        "Jakun",
        "Negrito",
        "Senoi"
      ],
      "patterns": [
        "\\borang asli\\b",
        "\\bsemai\\b",
        "\\btemiar\\b",
        "\\bjakun\\b"
      ]
    },
    {
      "id": "dayak_kadazan",
      "label": "Dayak / Kadazan",
      "color": "#6B4A22",
      "parentId": "other_bumiputera",
      "family": "indigenous",
      "description": "Chestnut earth. Dayak, Iban, Kadazan, Dusun, Bidayuh and other Borneo indigenous groups, when distinguished from Malay Bumiputera and Orang Asli.",
      "aliases": [
        "Dayak",
        "Iban",
        "Kadazan",
        "Dusun",
        "Kadazan-Dusun",
        "Kadazan Dusun",
        "Murut",
        "Bidayuh",
        "Orang Ulu",
        "Melanau"
      ],
      "patterns": [
        "\\bdayak\\b",
        "\\biban\\b",
        "\\bkadazan\\b",
        "\\bdusun\\b",
        "\\bmurut\\b",
        "\\bbidayuh\\b",
        "\\borang ulu\\b",
        "\\bmelanau\\b"
      ]
    },
    {
      "id": "indigenous_american",
      "label": "Native American",
      "color": "#9A3412",
      "parentId": "other_bumiputera",
      "family": "indigenous",
      "description": "Rust. Native American, American Indian, Alaska Native and First Nations.",
      "aliases": [
        "Indigenous American",
        "Native American",
        "American Indian",
        "Alaska Native",
        "First Nations",
        "First Peoples"
      ],
      "patterns": [
        "\\bnative american\\b",
        "\\bindigenous american\\b",
        "\\bamerican indian\\b",
        "\\balaska native\\b",
        "\\bfirst nations\\b",
        "\\bfirst peoples\\b"
      ],
      "excludePatterns": [
        "\\bnative hawaiian\\b",
        "\\bnative sabah",
        "\\bnative sarawak"
      ]
    },
    {
      "id": "aboriginal_australian",
      "label": "Aboriginal Australian",
      "color": "#7A5116",
      "parentId": "other_bumiputera",
      "family": "indigenous",
      "description": "Dusty ochre earth. Aboriginal Australian and Torres Strait Islander, when the dataset distinguishes them.",
      "aliases": [
        "Aboriginal Australian",
        "Aboriginal",
        "Indigenous Australian",
        "Torres Strait Islander",
        "Torres Strait",
        "First Nations Australian"
      ],
      "patterns": [
        "\\baboriginal\\b",
        "\\bindigenous australian\\b",
        "\\btorres strait\\b"
      ]
    },
    {
      "id": "pacific_islander",
      "label": "Māori / Pacific Islander",
      "color": "#5C3D2E",
      "parentId": "other_bumiputera",
      "family": "indigenous",
      "description": "Volcanic umber. Pacific Islander, Native Hawaiian, Samoan, Māori and Pasifika, as an earthy Indigenous-family shade.",
      "aliases": [
        "Pacific Islander",
        "Native Hawaiian",
        "Samoan",
        "Tongan",
        "Guamanian",
        "Chamorro",
        "Maori",
        "Māori",
        "Pasifika",
        "NHPI"
      ],
      "patterns": [
        "\\bpacific islander\\b",
        "\\bnative hawaiian\\b",
        "\\bsamoan\\b",
        "\\btongan\\b",
        "\\bchamorro\\b",
        "\\bguamanian\\b",
        "\\bmaori\\b",
        "\\bpasifika\\b",
        "\\bnhpi\\b"
      ]
    },
    {
      "id": "white",
      "label": "White / European",
      "color": "#0C4A6E",
      "family": "white",
      "description": "Dark sky blue. White, European, Caucasian, and Non-Jewish White.",
      "aliases": [
        "White",
        "European",
        "Caucasian",
        "Non-Hispanic White",
        "Non-Jewish White",
        "Anglo",
        "White American",
        "White British",
        "Non-J. White",
        "NJW",
        "White South African",
        "Afrikaner",
        "Italian"
      ],
      "patterns": [
        "\\bwhite\\b",
        "\\beuropean\\b",
        "\\bcaucasian\\b",
        "\\banglo\\b",
        "\\bnon hispanic white\\b",
        "\\bnon jewish white\\b",
        "\\bafrikaner\\b",
        "\\bitalian\\b"
      ]
    },
    {
      "id": "mediterranean",
      "label": "Mediterranean",
      "color": "#A85A3A",
      "family": "mediterranean",
      "description": "Terracotta, sitting visually between White/European navy and Arab/Middle Eastern ochre. Maghreb North Africans (Algerian, Tunisian, Moroccan, Libyan) plus Sicilians, Southern Italians, Maltese and Greeks when a dataset splits them.",
      "aliases": [
        "Mediterranean",
        "Maghreb",
        "Maghrebi",
        "North African",
        "Algerian",
        "Tunisian",
        "Moroccan",
        "Libyan",
        "Berber",
        "Amazigh",
        "Sicilian",
        "Southern Italian",
        "South Italian",
        "Calabrian",
        "Neapolitan",
        "Maltese",
        "Greek",
        "Hellenic",
        "Cretan"
      ],
      "patterns": [
        "\\bmediterranean\\b",
        "\\bmaghreb\\b",
        "\\bmaghrebi\\b",
        "\\bnorth african\\b",
        "\\balgerian\\b",
        "\\btunisian\\b",
        "\\bmoroccan\\b",
        "\\blibyan\\b",
        "\\bberber\\b",
        "\\bamazigh\\b",
        "\\bsicilian\\b",
        "\\bsouthern italian\\b",
        "\\bsouth italian\\b",
        "\\bcalabrian\\b",
        "\\bneapolitan\\b",
        "\\bmaltese\\b",
        "\\bgreek\\b",
        "\\bhellenic\\b",
        "\\bcretan\\b"
      ]
    },
    {
      "id": "arab",
      "label": "Arab / Middle Eastern",
      "color": "#A16207",
      "family": "arab",
      "description": "Ochre. Arab, Middle Eastern, MENA, Levantine, Persian / Iranian and Egyptian. Maghreb North Africans use Mediterranean when split.",
      "aliases": [
        "Arab",
        "Middle Eastern",
        "MENA",
        "Levantine",
        "Persian",
        "Iranian",
        "Egyptian"
      ],
      "patterns": [
        "\\barab\\b",
        "\\bmiddle eastern\\b",
        "\\bmena\\b",
        "\\blevantine\\b",
        "\\bpersian\\b",
        "\\biranian\\b",
        "\\begyptian\\b"
      ]
    },
    {
      "id": "jewish",
      "label": "Jewish",
      "color": "#0369A1",
      "family": "jewish",
      "description": "Cerulean. Jewish, including White Jewish and Non-White Jewish.",
      "aliases": [
        "Jewish",
        "White Jewish",
        "Non-White Jewish",
        "Ashkenazi",
        "Sephardi",
        "Mizrahi",
        "W. Jewish",
        "NW Jewish"
      ],
      "patterns": [
        "\\bjewish\\b",
        "\\bashkenazi\\b",
        "\\bsephardic?\\b",
        "\\bmizrahi\\b"
      ],
      "excludePatterns": [
        "\\bnon[- ]jewish\\b"
      ]
    },
    {
      "id": "black",
      "label": "Black / African",
      "color": "#1C1917",
      "family": "black",
      "description": "Espresso. Generic Black or African groups when the dataset does not split West, East, Southern/Central African, African American or Afro-Caribbean.",
      "aliases": [
        "Black",
        "African",
        "Black African",
        "Sub-Saharan"
      ],
      "patterns": [
        "\\bblack\\b",
        "\\bafrican\\b",
        "\\bsub[- ]saharan\\b"
      ],
      "excludePatterns": [
        "\\bwhite south african\\b",
        "\\bafrikaner\\b"
      ]
    },
    {
      "id": "west_african",
      "label": "West African",
      "color": "#3D2B1F",
      "parentId": "black",
      "family": "black",
      "description": "Warm cocoa, a dark Black-family shade. West African groups such as Nigerian, Ghanaian, Senegalese, Yoruba and Igbo, when split.",
      "aliases": [
        "West African",
        "Nigerian",
        "Ghanaian",
        "Senegalese",
        "Ivorian",
        "Liberian",
        "Sierra Leonean",
        "Yoruba",
        "Igbo",
        "Akan",
        "Mandinka",
        "Wolof",
        "Malian",
        "Guinean"
      ],
      "patterns": [
        "\\bwest african\\b",
        "\\bnigerian\\b",
        "\\bghanaian\\b",
        "\\bsenegalese\\b",
        "\\bivorian\\b",
        "\\bliberian\\b",
        "\\bsierra leone",
        "\\byoruba\\b",
        "\\bigbo\\b",
        "\\bakan\\b",
        "\\bwolof\\b",
        "\\bmalian\\b"
      ]
    },
    {
      "id": "east_african",
      "label": "East African / Horn",
      "color": "#1E293B",
      "parentId": "black",
      "family": "black",
      "description": "Cool blue-black, a dark Black-family shade. East African and Horn of Africa groups, including Ethiopian, Eritrean, Somali, Kenyan and Ugandan, when split.",
      "aliases": [
        "East African",
        "Horn of Africa",
        "Horn African",
        "Ethiopian",
        "Eritrean",
        "Somali",
        "Kenyan",
        "Ugandan",
        "Tanzanian",
        "Rwandan",
        "Amhara",
        "Oromo"
      ],
      "patterns": [
        "\\beast african\\b",
        "\\bhorn of africa\\b",
        "\\bhorn african\\b",
        "\\bethiopian\\b",
        "\\beritrean\\b",
        "\\bsomali\\b",
        "\\bkenyan\\b",
        "\\bugandan\\b",
        "\\btanzanian\\b",
        "\\brwandan\\b",
        "\\bamhara\\b",
        "\\boromo\\b"
      ]
    },
    {
      "id": "southern_central_african",
      "label": "Southern / Central African",
      "color": "#3F3F2A",
      "parentId": "black",
      "family": "black",
      "description": "Olive-black, a dark Black-family shade. Southern and Central African groups, when split. White South African stays under White / European.",
      "aliases": [
        "Southern African",
        "Central African",
        "South African",
        "Zimbabwean",
        "Zambian",
        "Congolese",
        "Angolan",
        "Mozambican",
        "Motswana",
        "Namibian",
        "Malawian"
      ],
      "patterns": [
        "\\bsouthern african\\b",
        "\\bcentral african\\b",
        "\\bsouth african\\b",
        "\\bzimbabwean\\b",
        "\\bzambian\\b",
        "\\bcongolese\\b",
        "\\bangolan\\b",
        "\\bmozambican\\b",
        "\\bnamibian\\b",
        "\\bmalawian\\b"
      ],
      "excludePatterns": [
        "\\bwhite south african\\b",
        "\\bafrikaner\\b"
      ]
    },
    {
      "id": "african_american",
      "label": "African American",
      "color": "#0A0A0A",
      "parentId": "black",
      "family": "black",
      "description": "Pure black, a dark Black-family shade. African American, when split from African regional groups or from Afro-Caribbean.",
      "aliases": [
        "African American",
        "Afro-American",
        "Black American",
        "Afroamerican"
      ],
      "patterns": [
        "\\bafrican american\\b",
        "\\bafro[- ]american\\b",
        "\\bblack american\\b"
      ]
    },
    {
      "id": "afro_caribbean",
      "label": "Afro-Caribbean",
      "color": "#451A1A",
      "parentId": "black",
      "family": "black",
      "description": "Dark burgundy-brown, a Black-family shade. Afro-Caribbean and West Indian groups, including Jamaican, Haitian and Trinidadian, when split.",
      "aliases": [
        "Afro-Caribbean",
        "Caribbean",
        "West Indian",
        "Jamaican",
        "Haitian",
        "Trinidadian",
        "Barbadian",
        "Bajan"
      ],
      "patterns": [
        "\\bafro[- ]caribbean\\b",
        "\\bwest indian\\b",
        "\\bjamaican\\b",
        "\\bhaitian\\b",
        "\\btrinidadian\\b",
        "\\bbarbadian\\b",
        "\\bbajan\\b",
        "\\bcaribbean\\b"
      ]
    },
    {
      "id": "hispanic",
      "label": "Hispanic / Latino",
      "color": "#EA580C",
      "family": "hispanic",
      "description": "Orange. Hispanic, Latino, Latina, Latinx and Latin American.",
      "aliases": [
        "Hispanic",
        "Latino",
        "Latina",
        "Latinx",
        "Latin American",
        "Puerto Rican",
        "Mexican",
        "Cuban",
        "Dominican",
        "Hisp"
      ],
      "patterns": [
        "\\bhispanic\\b",
        "\\blatin[oax]\\b",
        "\\blatin american\\b",
        "\\bpuerto rican\\b",
        "\\bmexican\\b",
        "\\bcuban\\b",
        "\\bdominican\\b"
      ]
    },
    {
      "id": "other_asian",
      "label": "Other Asian",
      "color": "#365314",
      "family": "other_asian",
      "description": "Dark olive. Korean, Japanese, Filipino, Vietnamese and other East or Southeast Asian groups that are not Chinese, Malay or Indian.",
      "aliases": [
        "Other Asian",
        "Oth. Asian",
        "O.Asn",
        "Korean",
        "Japanese",
        "Filipino",
        "Vietnamese",
        "Thai",
        "Cambodian",
        "Laotian",
        "Burmese",
        "Indonesian",
        "Mongolian",
        "Hmong",
        "East Asian",
        "Southeast Asian",
        "Asian"
      ],
      "patterns": [
        "\\bother asian\\b",
        "\\bkorean\\b",
        "\\bjapanese\\b",
        "\\bfilipin[oa]\\b",
        "\\bvietnamese\\b",
        "\\bthai\\b",
        "\\bcambodian\\b",
        "\\blaotian\\b",
        "\\bburmese\\b",
        "\\bindonesian\\b",
        "\\bmongolian\\b",
        "\\bhmong\\b",
        "\\beast asian\\b",
        "\\bsoutheast asian\\b",
        "\\basian\\b"
      ]
    },
    {
      "id": "mixed",
      "label": "Mixed / Multiracial",
      "color": "#78716C",
      "family": "mixed",
      "description": "Warm stone. Mixed, multiracial, biracial and two or more races.",
      "aliases": [
        "Mixed",
        "Multiracial",
        "Mixed Race",
        "Two or more races",
        "Biracial"
      ],
      "patterns": [
        "\\bmixed\\b",
        "\\bmultiracial\\b",
        "\\bmulti racial\\b",
        "\\btwo or more\\b",
        "\\bbiracial\\b",
        "\\bmore races\\b"
      ]
    },
    {
      "id": "eurasian",
      "label": "Eurasian",
      "color": "#A21CAF",
      "family": "eurasian",
      "description": "Magenta. Eurasian, Kristang and Serani.",
      "aliases": [
        "Eurasian",
        "Kristang",
        "Serani"
      ],
      "patterns": [
        "\\beurasian\\b",
        "\\bkristang\\b",
        "\\bserani\\b"
      ]
    },
    {
      "id": "foreigner",
      "label": "Foreigners / Expats / Non-citizens",
      "color": "#2563EB",
      "family": "foreigner",
      "description": "Royal blue. Foreigners, expats, non-citizens and migrant workers shown as their own group.",
      "aliases": [
        "Foreigner",
        "Foreigners",
        "Expat",
        "Expats",
        "Non-Citizen",
        "Non-Citizens",
        "Non-Citizen (Expat/Migrant)",
        "Non-Malaysian",
        "Migrant",
        "Non-Cit"
      ],
      "patterns": [
        "\\bnon[- ]citizens?\\b",
        "\\bforeigners?\\b",
        "\\bexpats?\\b",
        "\\bnon[- ]malaysian\\b",
        "\\bmigrant worker",
        "\\bnon[- ]residents?\\b"
      ]
    },
    {
      "id": "others",
      "label": "Others",
      "color": "#6B7280",
      "family": "others",
      "description": "Neutral grey. Other, unspecified, remainder, and any group that does not match another entry.",
      "aliases": [
        "Other",
        "Others",
        "Other Malaysian",
        "Remainder",
        "Unspecified"
      ],
      "patterns": [
        "^other$",
        "^others$",
        "\\bother malaysian\\b",
        "\\bunspecified\\b",
        "\\bremainder\\b"
      ]
    }
  ]
};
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
          .split(/[\/|&,;]+/)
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
      function firstMatchingEntry(blob, pred) {
        const order = ETHNIC_PALETTE.matchOrder || ETHNIC_PALETTE.groups.map((g) => g.id);
        for (let i = 0; i < order.length; i++) {
          const entry = paletteEntry(order[i]);
          if (entry && (!pred || pred(entry)) && matchesEthnicEntry(entry, blob)) return entry;
        }
        return null;
      }
      function resolveByExactId(group) {
        const raw = String((group && group.id) || '').trim();
        if (!raw) return null;
        if (paletteEntry(raw)) return paletteEntry(raw);
        const idKey = foldEthnic(raw).replace(/ /g, '_');
        if (!idKey) return null;
        return paletteEntry(idKey) || ETHNIC_PALETTE.groups.find((g) => foldEthnic(g.id).replace(/ /g, '_') === idKey) || null;
      }
      export function resolveEthnicEntry(group) {
        const exact = resolveByExactId(group || {});
        const segments = ethnicSegments(group || {});
        const fromId = stripNegatedTerms(foldEthnic(group && group.id));
        const text = segments.join(' ') || fromId;
        const primary = segments[0] || text;
        const isSubshade = (e) => !!(e && e.parentId);
        const specificPrimary = primary ? firstMatchingEntry(primary, isSubshade) : null;
        const anyPrimary = primary ? firstMatchingEntry(primary, null) : null;
        if (exact) {
          if (specificPrimary && paletteFamilyId(specificPrimary) === paletteFamilyId(exact)) return specificPrimary;
          return exact;
        }
        if (specificPrimary) return specificPrimary;
        if (anyPrimary) return anyPrimary;
        if (text && text !== primary) {
          const specificFull = firstMatchingEntry(text, isSubshade);
          if (specificFull) return specificFull;
          const anyFull = firstMatchingEntry(text, null);
          if (anyFull) return anyFull;
        }
        return paletteEntry(ETHNIC_PALETTE.fallbackId || 'others');
      }
      export function resolveEthnicColor(group) {
        const entry = resolveEthnicEntry(group);
        return (entry && entry.color) || '#6B7280';
      }
      export function applyEthnicPalette(ds) {
        if (!ds || !Array.isArray(ds.groups)) return ds;
        ds.groups.forEach((g) => {
          const entry = resolveEthnicEntry(g);
          if (entry) {
            g.color = entry.color;
            g.paletteId = entry.id;
          }
        });
        return ds;
      }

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

        return applyEthnicPalette(ds);
      }



export function buildPayload(cityQuery) {
        const systemPrompt = `You are a senior urban demographer and financial economist.
Generate a realistic, closed-system parametric demographic & wealth dataset for the requested city/metro area, following the exact methodology of our NYC/Bay Area/Klang Valley Sankey charts:
- Identify 5 to 7 mutually exclusive majority/minority racial or ethnic groups relevant to that specific city (for US cities, use ACS 2024 categories such as White, Hispanic, Black, Asian [or Chinese/Indian/Other Asian if large], Multiracial/Other; for international metros, use that country's official census ethnic/nationality groups).
- Order groups with the largest or economically dominant groups near the top.
- Assign each group's color from the Tuan Muda canonical ethnic palette, not a new hex. Use the most specific shade when the dataset splits a family, otherwise the parent: Chinese #B0182F, Malay #047857, Indian/South Asian #7C3AED (Tamil #7E1E8A, North Indian/Punjabi/Gujarati #4C1D95, Pakistani/Bangladeshi #5B21B6), non-Malay Bumiputera/Indigenous parent #312E81 (Orang Asli #3F4A1E, Dayak/Kadazan #6B4A22, Native American #9A3412, Aboriginal Australian #7A5116, Maori/Pacific Islander #5C3D2E), White/European #0C4A6E, Mediterranean (Maghreb, Sicilian, Southern Italian, Maltese, Greek) #A85A3A, Arab/Middle Eastern #A16207, Black/African #1C1917 (West African #3D2B1F, East African/Horn #1E293B, Southern/Central African #3F3F2A, African American #0A0A0A, Afro-Caribbean #451A1A), Hispanic/Latino #EA580C, Jewish #0369A1, Other Asian (Korean, Japanese, Filipino, Vietnamese, etc.) #365314, Mixed/Multiracial #78716C, Eurasian #A21CAF, Foreigners/Expats/Non-citizens #2563EB, Others #6B7280. The sanitizer will override any other colour to this palette.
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
