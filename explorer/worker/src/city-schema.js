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
  "version": 7,
  "title": "Tuan Muda canonical ethnic colour palette",
  "note": "One colour per demographic group, used on every city chart. Sub-group shades stay inside their parent family so the families stay readable. The resolver picks the most specific match and falls back to the parent family colour. If a name still matches no entry, it is mapped to the closest family by a hint keyword, or given a deterministic hashed non-grey colour and logged as unmatched — never grey. Grey (Others #6B7280) is only for an explicitly labelled tiny Other / unspecified remainder. Mixed / Multiracial stays warm stone #78716C. The sanitizer overrides any colour from built-in cities, saved city files, the Worker, or a visitor's own Gemini key. All White Europeans share one steel-slate family (european), with a lighter or darker shade for each language family and nationality. The Pakistani family (wine/berry) is related to but distinct from Indian purple; Tamil and North Indian shades are unchanged. Generic White / EU inside a European city takes the family base shade; outside Europe, generic White stays navy #0C4A6E. Turkish/Turkic, Kurdish, Iranian/Persian, Mediterranean Maghrebi, Arab, Jewish (still blue), Chinese crimson, Malay, Hispanic orange, and the Black family keep their canonical anchors. In Denmark, Germany and the Netherlands the native majority uses the national flag colour. Official Netherlands flag vermilion is #AE1C28; when that sits too close to another group on the same chart (notably Chinese crimson #B0182F), the rule uses Dutch orange-red #C43C14 instead. Expat / foreigner / non-resident groups must be split by country of origin; do not map a lumped foreigner block when origin is known. Malaysian nationals, Mainland Chinese / PRC nationals, Indian nationals and Bangladeshi nationals have their own shades, distinct from Malay, Chinese Singaporean and Indian Singaporean. Other nationalities (an explicit residual) may use grey. US and Australian nationals have their own navy/slate shades, distinct from Native American, Aboriginal Australian, and generic White. Colour families (all cities): European descendants (incl. Maltese, British/UK/NZ nationals, White Australian heritage unstated) = steel-slate european family; all Chinese groups and sub-groups (incl. Hong Kong, Taiwanese, dialect and province groups, Malaysian Chinese, Chinese Indonesian) = crimson family; Southeast Asian groups (incl. Malay, Betawi, Indonesian ethnic groups, Vietnamese, Filipino, Thai, Khmer, Burmese, Lao) = one green family built around Malay teal green #047857; South Asian (Indian purple, Pakistani wine, Sri Lankan) ordered together; Middle Eastern / Arab = ochre, with Levantine mustard #A18517 kept apart from Indigenous ochre.",
  "fallbackId": "others",
  "matchOrder": [
    "non_white_jewish",
    "white_jewish",
    "jewish",
    "eurasian",
    "german",
    "austrian_swiss",
    "dutch_flemish",
    "english_british",
    "danish",
    "swedish",
    "norwegian_icelandic",
    "italian",
    "french",
    "iberian",
    "romanian",
    "west_slavic",
    "ukrainian",
    "russian",
    "east_slavic",
    "bulgarian",
    "south_slavic",
    "lithuanian",
    "latvian",
    "finnish",
    "estonian",
    "hungarian",
    "irish",
    "welsh",
    "scottish_gaelic",
    "nigerian",
    "ghanaian",
    "somali",
    "ethiopian",
    "kenyan",
    "congolese",
    "indian_national",
    "tamil",
    "north_indian",
    "bangladeshi",
    "south_asian_other",
    "orang_asli",
    "dayak_kadazan",
    "indigenous_american",
    "aboriginal_australian",
    "pacific_islander",
    "germanic",
    "nordic",
    "romance",
    "slavic",
    "baltic",
    "finno_ugric",
    "celtic",
    "hellenic",
    "albanian",
    "west_african",
    "east_african",
    "southern_central_african",
    "african_american",
    "dutch_caribbean",
    "afro_caribbean",
    "surinamese",
    "punjabi",
    "pashtun",
    "sindhi",
    "muhajir",
    "saraiki",
    "baloch",
    "hindko",
    "mewati",
    "y1981",
    "kashmiri",
    "mainland_chinese",
    "cantonese",
    "hokkien_teochew",
    "hakka",
    "japanese",
    "korean",
    "mongolian",
    "thai",
    "vietnamese",
    "filipino",
    "betawi",
    "sundanese",
    "batak",
    "minangkabau",
    "madurese",
    "south_sumatran",
    "bugis",
    "javanese_indonesian",
    "burmese",
    "khmer",
    "lao",
    "hmong",
    "uzbek",
    "kazakh",
    "uyghur",
    "turkmen",
    "kyrgyz",
    "azeri",
    "afghan",
    "tajik",
    "hazara",
    "levantine",
    "gulf",
    "egyptian",
    "mexican",
    "puerto_rican",
    "dominican",
    "cuban",
    "salvadoran",
    "guatemalan",
    "armenian",
    "central_american",
    "south_american",
    "inuit",
    "first_nations",
    "mesoamerican",
    "andean",
    "amazonian",
    "papuan_melanesian",
    "ainu",
    "taiwanese_indigenous",
    "san_khoisan",
    "anhui",
    "jiangsu",
    "henan",
    "sichuan",
    "zhejiang",
    "jiangxi",
    "shandong",
    "hubei",
    "fujian",
    "hunan",
    "shanghai_hukou",
    "chinese",
    "malaysian",
    "malay",
    "indian",
    "other_bumiputera",
    "turkic",
    "kurdish",
    "mediterranean",
    "arab",
    "black",
    "hispanic",
    "other_asian",
    "pakistani",
    "sinhalese",
    "nepali",
    "iranian",
    "mixed",
    "foreigner",
    "european",
    "american",
    "australian",
    "white",
    "y1980",
    "others"
  ],
  "groups": [
    {
      "id": "chinese",
      "label": "Chinese",
      "color": "#B0182F",
      "family": "chinese",
      "description": "Crimson. Used for Chinese, Tionghoa, Han, Chinese American, Chinese Malaysian, Chinese Singaporean, and Peranakan Chinese. Cantonese, Hokkien/Teochew and Hakka use crimson sub-shades when a dataset splits them.",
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
        "Chin",
        "Malaysian Chinese",
        "Hong Kong",
        "Hongkongers",
        "Hong Kong nationals"
      ],
      "patterns": [
        "\\bchinese\\b",
        "\\btionghoa\\b",
        "\\bhan chinese\\b",
        "\\bhuaqiao\\b",
        "\\bperanakan\\b",
        "\\btaiwanese\\b",
        "\\bsino[- ]?(?:ethnic|malaysian|singaporean|american)?\\b",
        "\\bmalaysian[- ]chinese\\b",
        "\\bhong ?kong(?:ers)?\\b",
        "\\bhongkongers?\\b"
      ],
      "excludePatterns": [
        "\\bmainland chinese\\b",
        "\\bprc\\b",
        "\\bchinese nationals?\\b"
      ]
    },
    {
      "id": "mainland_chinese",
      "label": "Mainland Chinese / PRC nationals",
      "color": "#7A1020",
      "parentId": "chinese",
      "family": "chinese",
      "description": "Deeper crimson in the Chinese family. People’s Republic of China nationals and Mainland Chinese, kept separate from Chinese Singaporeans (and from Taiwanese / Hong Kong when those are split).",
      "aliases": [
        "Mainland Chinese",
        "PRC",
        "PRC Nationals",
        "PRC Chinese",
        "Chinese Nationals",
        "Chinese (PRC)",
        "China Nationals",
        "People's Republic of China"
      ],
      "patterns": [
        "\\bmainland chinese\\b",
        "\\bprc\\b",
        "\\bprc chinese\\b",
        "\\bchinese nationals?\\b",
        "\\bchina nationals?\\b",
        "\\bpeople\\'?s republic of china\\b"
      ],
      "excludePatterns": [
        "\\bchinese singaporeans?\\b",
        "\\bchinese malaysian\\b",
        "\\bchinese american\\b"
      ]
    },
    {
      "id": "malay",
      "label": "Malay",
      "color": "#047857",
      "family": "other_asian",
      "description": "Teal green. Malay / Melayu, including Malay Singaporean and Malay Malaysian.",
      "aliases": [
        "Malay",
        "Melayu",
        "Malay Singaporean",
        "Malay Malaysian",
        "Malay Bumiputera",
        "Cape Malay",
        "Malays"
      ],
      "patterns": [
        "\\bmalays?\\b",
        "\\bmelayu\\b"
      ],
      "excludePatterns": [
        "\\bnon[- ]malay\\b",
        "\\bmalaysians?\\b"
      ]
    },
    {
      "id": "malaysian",
      "label": "Malaysian nationals",
      "color": "#B45309",
      "family": "malaysian",
      "description": "Amber-bronze, distinct from Malay teal and from Chinese/Indian Malaysian ethnic shades. Use for Malaysian nationals / Malaysia-born foreigners when a city splits expats by origin country, not for Malay ethnicity.",
      "aliases": [
        "Malaysian",
        "Malaysians",
        "Malaysian Nationals",
        "Malaysian nationals",
        "Malaysia Nationals",
        "Malaysian Nationals (Non-Resident)"
      ],
      "patterns": [
        "\\bmalaysians?\\b",
        "\\bmalaysia nationals?\\b",
        "\\bmalaysian nationals?\\b"
      ],
      "excludePatterns": [
        "\\b(?:chinese|indian|malay|tamil|punjabi) malaysians?\\b",
        "\\bother malaysian\\b",
        "\\bnon[- ]malaysian\\b",
        "\\bmalaysian[- ](?:chinese|indians?)\\b"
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
        "\\bwest indian\\b",
        "\\bindian nationals?\\b",
        "\\bindian \\(non[- ]resident\\)\\b"
      ]
    },
    {
      "id": "indian_national",
      "label": "Indian nationals",
      "color": "#6D28D9",
      "parentId": "indian",
      "family": "indian",
      "description": "Violet in the Indian family, slightly deeper than Indian Singaporean purple. Use for Indian nationals / India-born non-residents when expats are split by origin, not for Indian Singaporeans or Indian Malaysians.",
      "aliases": [
        "Indian Nationals",
        "Indian nationals",
        "Indian (Non-Resident)",
        "Indian Nationals (Non-Resident)",
        "NRI",
        "NRIs",
        "India Nationals"
      ],
      "patterns": [
        "\\bindian nationals?\\b",
        "\\bindia nationals?\\b",
        "\\bindian \\(non[- ]resident\\)\\b",
        "\\bnris?\\b"
      ],
      "excludePatterns": [
        "\\bindian singaporeans?\\b",
        "\\bindian malaysian\\b",
        "\\bindian american\\b"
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
      "description": "Deep indigo-violet. North Indian and Hindi-belt groups, including Gujarati, Sikh and other northern states, when split from Tamil or a generic Indian group. Punjabi (Indian or Pakistani) uses the Punjabi shade in the Pakistani family — same ethnolinguistic group.",
      "aliases": [
        "North Indian",
        "Northern Indian",
        "Gujarati",
        "Hindi",
        "Hindi-belt",
        "Hindi belt",
        "Rajasthani",
        "Haryanvi",
        "Marwari",
        "Sikh",
        "Delhi",
        "Uttar Pradesh"
      ],
      "patterns": [
        "\\bnorth(?:ern)? indian\\b",
        "\\bgujarati\\b",
        "\\bhindi(?:[- ]belt)?\\b",
        "\\brajasthani\\b",
        "\\bharyanvi\\b",
        "\\bmarwari\\b",
        "\\bsikh\\b"
      ]
    },
    {
      "id": "south_asian_other",
      "label": "Bengali / Bangladeshi",
      "color": "#5B21B6",
      "parentId": "indian",
      "family": "indian",
      "description": "Deeper plum (kept from the old Pakistani/Bangladeshi shade). Bengali and Bangladeshi groups when split from Indian. Generic Pakistani groups now use the Pakistani family.",
      "aliases": [
        "Bengali",
        "Bangladeshi",
        "Bangladeshi American",
        "Bangla",
        "Bengali American",
        "Bangladesh"
      ],
      "patterns": [
        "\\bbengalis?\\b",
        "\\bbangladeshi\\b",
        "\\bbangladesh\\b",
        "\\bbangla\\b"
      ]
    },
    {
      "id": "bangladeshi",
      "label": "Bangladeshi",
      "color": "#5B21B6",
      "parentId": "indian",
      "family": "indian",
      "description": "Deep violet, same shade as the Bengali / Bangladeshi family sub-shade. Bangladeshi nationals when a city splits South Asians or expats by origin country.",
      "aliases": [
        "Bangladeshi",
        "Bangladeshis",
        "Bangladeshi Nationals",
        "Bangladeshi American",
        "Bangladesh"
      ],
      "patterns": [
        "\\bbangladeshis?\\b",
        "\\bbangladesh\\b"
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
        "Native Sarawakian",
        "Bumi"
      ],
      "patterns": [
        "\\bbumipute?ra\\b",
        "\\bpribumi\\b",
        "\\bnative sabah",
        "\\bnative sarawak",
        "\\bother bumi",
        "\\bnon[- ]malay bumi\\b",
        "\\bbumi non[- ]malay\\b",
        "\\bother bumi\\b",
        "\\bbumi\\b"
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
      "description": "Rust. Native American, American Indian and Alaska Native. First Nations (Canada) uses its own Indigenous sub-shade.",
      "aliases": [
        "Indigenous American",
        "Native American",
        "American Indian",
        "Alaska Native"
      ],
      "patterns": [
        "\\bnative american\\b",
        "\\bindigenous american\\b",
        "\\bamerican indian\\b",
        "\\balaska native\\b"
      ],
      "excludePatterns": [
        "\\bnative hawaiian\\b",
        "\\bnative sabah",
        "\\bnative sarawak",
        "\\bamerican nationals?\\b",
        "\\bus nationals?\\b"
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
        "First Nations Australian",
        "Indigenous Australians",
        "Aboriginal and Torres Strait Islander Australians",
        "Aboriginal and Torres Strait Islander peoples",
        "Aboriginal and/or Torres Strait Islander"
      ],
      "patterns": [
        "\\baboriginal\\b",
        "\\bindigenous australian\\b",
        "\\btorres strait\\b",
        "\\bindigenous australians?\\b",
        "\\baboriginal and torres strait\\b"
      ],
      "excludePatterns": [
        "\\baustralian nationals?\\b",
        "^australians?$"
      ]
    },
    {
      "id": "australian",
      "label": "Australian nationals",
      "color": "#2A4A6E",
      "family": "white",
      "description": "Steel slate, related to the European steel family, not Aboriginal Australian brown and not EU gold. Use for Australian nationals when expats are split by origin.",
      "aliases": [
        "Australian",
        "Australians",
        "Australian Nationals",
        "Australian nationals",
        "Australia Nationals"
      ],
      "patterns": [
        "\\baustralians?\\b",
        "\\baustralia nationals?\\b",
        "\\baustralian nationals?\\b"
      ],
      "excludePatterns": [
        "\\baboriginal australian\\b",
        "\\bindigenous australians?\\b",
        "\\bfirst nations australian\\b",
        "\\baboriginal\\b",
        "\\btorres strait\\b",
        "\\b(?:chinese|indian|vietnamese|filipino|korean|greek|italian|lebanese|arab|maltese|sri lankan|nepalese|pakistani|japanese|indonesian|malaysian)(?: [a-z]+){0,2} australians?\\b",
        "\\b(?:white|anglo|european)[- ]australians?\\b",
        "^(?=.*\\b(?:australians?|americans?|canadians?|new zealanders?|kiwis?)\\b)(?:(?:australians?|americans?|canadians?|new zealanders?|kiwis?)|(?:citizens?|ancestry|ancestries|peoples?|people|residents?|born|origin|aus|au|usa|us|nz))(?: (?:(?:australians?|americans?|canadians?|new zealanders?|kiwis?)|(?:citizens?|ancestry|ancestries|peoples?|people|residents?|born|origin|aus|au|usa|us|nz)))*$"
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
      "label": "White / European (generic, outside Europe)",
      "color": "#0C4A6E",
      "family": "white",
      "description": "Dark sky blue / navy. Generic 'White' and 'Non-Hispanic White' outside Europe (e.g. US, Canada, Australia). Inside a European city the europeScope rule remaps a generic White / Other EU group to the European family base instead, so charts in Europe use one steel-slate family rather than this navy.",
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
        "Afrikaner"
      ],
      "patterns": [
        "\\bwhite\\b",
        "\\beuropean\\b",
        "\\bcaucasian\\b",
        "\\banglo\\b",
        "\\bnon hispanic white\\b",
        "\\bnon jewish white\\b",
        "\\bafrikaner\\b"
      ]
    },
    {
      "id": "european",
      "label": "White / European (Europe, family base)",
      "color": "#273B63",
      "family": "european",
      "description": "Steel-slate. The base shade of the European family, used in European cities for a generic White / mixed-European / Other EU / Western-expat group. Named nationalities and language families use the lighter and darker shades below. This is not the same chip as US 'White (Non-Hispanic)', which stays navy #0C4A6E outside Europe. In Denmark and Germany the native majority takes the national flag colour instead.",
      "aliases": [
        "Other European",
        "Other Europeans",
        "Other EU",
        "EU Migrants",
        "Western Expats & EU Nationals",
        "Western (EU/US/UK)",
        "Other Western (EU/US/UK)",
        "New Zealand nationals",
        "NZ nationals",
        "Maltese"
      ],
      "patterns": [
        "\\bother europeans?\\b",
        "\\bother eu\\b",
        "\\beu migrants?\\b",
        "\\bwestern expats?\\b",
        "\\bother european\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ],
      "rawPatterns": [
        "\\b(?:white|anglo|european)[- ](?:australian|american|canadian|new zealander|kiwi)s?\\b",
        "^(?=.*\\b(?:australians?|americans?|canadians?|new zealanders?|kiwis?)\\b)(?:(?:australians?|americans?|canadians?|new zealanders?|kiwis?)|(?:citizens?|ancestry|ancestries|peoples?|people|residents?|born|origin|aus|au|usa|us|nz))(?: (?:(?:australians?|americans?|canadians?|new zealanders?|kiwis?)|(?:citizens?|ancestry|ancestries|peoples?|people|residents?|born|origin|aus|au|usa|us|nz)))*$",
        "\\b(?:new zealand|nz|kiwi) (?:nationals?|citizens?|born)\\b",
        "\\bmaltese\\b"
      ]
    },
    {
      "id": "germanic",
      "label": "Germanic (West Germanic)",
      "color": "#375376",
      "family": "european",
      "description": "Teal-cyan parent for West Germanic peoples when a dataset does not split them further.",
      "aliases": [
        "Germanic",
        "West Germanic",
        "Anglo-Saxon"
      ],
      "patterns": [
        "\\bgermanic\\b",
        "\\bwest germanic\\b",
        "\\banglo saxon\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ],
      "parentId": "european"
    },
    {
      "id": "german",
      "label": "German",
      "color": "#2C455E",
      "parentId": "germanic",
      "family": "european",
      "description": "Dark teal. Germans.",
      "aliases": [
        "German",
        "Germans",
        "Deutsche",
        "Ethnic German",
        "German citizens"
      ],
      "patterns": [
        "\\bgermans?\\b",
        "\\bdeutsch(?:e|er)?\\b",
        "\\bgerman citizens?\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "austrian_swiss",
      "label": "Austrian / Swiss German",
      "color": "#456589",
      "parentId": "germanic",
      "family": "european",
      "description": "Mid cyan. Austrians and German-speaking Swiss.",
      "aliases": [
        "Austrian",
        "Austrians",
        "Swiss German",
        "Swiss"
      ],
      "patterns": [
        "\\baustrians?\\b",
        "\\bswiss(?: german)?\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "dutch_flemish",
      "label": "Dutch / Flemish",
      "color": "#557898",
      "parentId": "germanic",
      "family": "european",
      "description": "Light cyan. Dutch, Flemish, Frisian, Luxembourgish.",
      "aliases": [
        "Dutch",
        "Flemish",
        "Frisian",
        "Luxembourgish",
        "Netherlander"
      ],
      "patterns": [
        "\\bdutch\\b",
        "\\bflemish\\b",
        "\\bfrisian\\b",
        "\\bluxembourg(?:er|ish)\\b",
        "\\bnetherlanders?\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "english_british",
      "label": "English / British",
      "color": "#1C3048",
      "parentId": "germanic",
      "family": "european",
      "description": "Deep teal. English and British (Germanic by language).",
      "aliases": [
        "English",
        "British",
        "English British",
        "White British",
        "Briton",
        "Britons",
        "UK",
        "U.K.",
        "United Kingdom",
        "UK nationals",
        "British nationals"
      ],
      "patterns": [
        "\\benglish\\b",
        "\\bbritish\\b",
        "\\bbritons?\\b",
        "\\buk\\b",
        "\\bu k\\b",
        "\\bunited kingdom\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "nordic",
      "label": "Nordic (North Germanic)",
      "color": "#4B6B86",
      "family": "european",
      "description": "Ice blue parent for North Germanic / Scandinavian peoples.",
      "aliases": [
        "Nordic",
        "North Germanic",
        "Scandinavian"
      ],
      "patterns": [
        "\\bnordic\\b",
        "\\bnorth germanic\\b",
        "\\bscandinavian\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ],
      "parentId": "european"
    },
    {
      "id": "danish",
      "label": "Danish",
      "color": "#3A5A78",
      "parentId": "nordic",
      "family": "european",
      "description": "Bright sky blue. Danes (in Denmark the native majority takes the national flag red instead, see nativeMajority).",
      "aliases": [
        "Danish",
        "Dane",
        "Danes",
        "Ethnic Danish",
        "Persons of Danish origin"
      ],
      "patterns": [
        "\\bdanish\\b",
        "\\bdanes?\\b",
        "\\bpersons of danish origin\\b",
        "\\bdanish origin\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "swedish",
      "label": "Swedish",
      "color": "#7A9AAD",
      "parentId": "nordic",
      "family": "european",
      "description": "Pale ice blue. Swedes.",
      "aliases": [
        "Swedish",
        "Swede",
        "Swedes"
      ],
      "patterns": [
        "\\bswedish\\b",
        "\\bswedes?\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "norwegian_icelandic",
      "label": "Norwegian / Icelandic / Faroese",
      "color": "#2E4E68",
      "parentId": "nordic",
      "family": "european",
      "description": "Deeper sky blue. Norwegians, Icelanders, Faroese (West Nordic).",
      "aliases": [
        "Norwegian",
        "Norwegians",
        "Icelandic",
        "Icelander",
        "Faroese"
      ],
      "patterns": [
        "\\bnorwegians?\\b",
        "\\bicelandic\\b",
        "\\bicelanders?\\b",
        "\\bfaroese\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "romance",
      "label": "Romance",
      "color": "#3A4A70",
      "family": "european",
      "description": "Rose parent for Romance-language peoples.",
      "aliases": [
        "Romance",
        "Latin European"
      ],
      "patterns": [
        "\\bromance\\b",
        "\\blatin european\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ],
      "parentId": "european"
    },
    {
      "id": "italian",
      "label": "Italian",
      "color": "#4A5C80",
      "parentId": "romance",
      "family": "european",
      "description": "Pink. Italians, including Sicilians and Southern Italians.",
      "aliases": [
        "Italian",
        "Italians",
        "Sicilian",
        "Southern Italian",
        "South Italian",
        "Calabrian",
        "Neapolitan",
        "Sardinian"
      ],
      "patterns": [
        "\\bitalians?\\b",
        "\\bsicilian\\b",
        "\\bsouthern italian\\b",
        "\\bsouth italian\\b",
        "\\bcalabrian\\b",
        "\\bneapolitan\\b",
        "\\bsardinian\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "french",
      "label": "French / Occitan",
      "color": "#627494",
      "parentId": "romance",
      "family": "european",
      "description": "Light pink. French and Occitan.",
      "aliases": [
        "French",
        "Occitan",
        "Walloon"
      ],
      "patterns": [
        "\\bfrench\\b",
        "\\boccitan\\b",
        "\\bwalloon\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "iberian",
      "label": "Spanish / Portuguese / Catalan",
      "color": "#2A3858",
      "parentId": "romance",
      "family": "european",
      "description": "Deep rose. Spanish, Portuguese, Catalan, Galician.",
      "aliases": [
        "Spanish",
        "Spaniard",
        "Portuguese",
        "Catalan",
        "Galician",
        "Iberian"
      ],
      "patterns": [
        "\\bspanish\\b",
        "\\bspaniards?\\b",
        "\\bportuguese\\b",
        "\\bcatalan\\b",
        "\\bgalician\\b",
        "\\biberian\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "romanian",
      "label": "Romanian / Moldovan",
      "color": "#1E2A42",
      "parentId": "romance",
      "family": "european",
      "description": "Wine. Romanians and Moldovans.",
      "aliases": [
        "Romanian",
        "Moldovan",
        "Aromanian"
      ],
      "patterns": [
        "\\bromanians?\\b",
        "\\bmoldovans?\\b",
        "\\baromanian\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "slavic",
      "label": "Slavic",
      "color": "#5A7388",
      "family": "european",
      "description": "Lime parent for Slavic peoples.",
      "aliases": [
        "Slavic",
        "Slav",
        "Slavs"
      ],
      "patterns": [
        "\\bslavic\\b",
        "\\bslavs?\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ],
      "parentId": "european"
    },
    {
      "id": "west_slavic",
      "label": "West Slavic (Polish, Czech, Slovak)",
      "color": "#6E879A",
      "parentId": "slavic",
      "family": "european",
      "description": "Bright lime. Poles, Czechs, Slovaks (West Slavic).",
      "aliases": [
        "Polish",
        "Pole",
        "Poles",
        "Czech",
        "Slovak",
        "Sorbian",
        "Silesian",
        "Kashubian",
        "Polish citizens"
      ],
      "patterns": [
        "\\bpolish\\b",
        "\\bpoles?\\b",
        "\\bczechs?\\b",
        "\\bslovaks?\\b",
        "\\bsorbian\\b",
        "\\bsilesian\\b",
        "\\bkashubian\\b",
        "\\bpoland\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "east_slavic",
      "label": "East Slavic (Russian, Ukrainian, Belarusian)",
      "color": "#3E5364",
      "parentId": "slavic",
      "family": "european",
      "description": "Dark olive-lime. Russians, Ukrainians, Belarusians (East Slavic).",
      "aliases": [
        "Russian",
        "Russians",
        "Ukrainian",
        "Ukrainians",
        "Belarusian",
        "Belarusians",
        "Rusyn",
        "Ukrainian citizens",
        "Russian and other former-Soviet citizens"
      ],
      "patterns": [
        "\\brussians?\\b",
        "\\bukrainians?\\b",
        "\\bbelarusians?\\b",
        "\\brusyn\\b",
        "\\bukraine\\b",
        "\\brussia\\b",
        "\\bformer[- ]soviet\\b",
        "\\bsoviet\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "russian",
      "label": "Russian",
      "color": "#2F4556",
      "parentId": "east_slavic",
      "family": "european",
      "aliases": [
        "Russian",
        "Russians",
        "Russian citizens"
      ],
      "patterns": [
        "\\brussians?\\b",
        "\\brussia\\b",
        "\\brussian federation\\b"
      ],
      "region": "europe",
      "description": "Darker steel-slate, East Slavic sub-shade. Russians when split from Ukrainians.",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "ukrainian",
      "label": "Ukrainian",
      "color": "#5B8A9A",
      "parentId": "east_slavic",
      "family": "european",
      "aliases": [
        "Ukrainian",
        "Ukrainians",
        "Ukrainian citizens"
      ],
      "patterns": [
        "\\bukrainians?\\b",
        "\\bukraine\\b"
      ],
      "region": "europe",
      "description": "Lighter steel-slate, East Slavic sub-shade. Ukrainians when split from Russians.",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "south_slavic",
      "label": "South Slavic (Serbian, Croatian, Bulgarian...)",
      "color": "#7E96A6",
      "parentId": "slavic",
      "family": "european",
      "description": "Pale lime. Serbs, Croats, Bosnians, Bulgarians, Slovenes, Macedonians (South Slavic).",
      "aliases": [
        "Serbian",
        "Serb",
        "Serbs",
        "Croatian",
        "Croat",
        "Croats",
        "Bosnian",
        "Bosniak",
        "Bulgarian",
        "Slovene",
        "Slovenian",
        "Macedonian",
        "Montenegrin",
        "Yugoslav",
        "Bulgarian citizens"
      ],
      "patterns": [
        "\\bserb(?:ian|s)?\\b",
        "\\bcroat(?:ian|s)?\\b",
        "\\bbosnian\\b",
        "\\bbosniaks?\\b",
        "\\bbulgarians?\\b",
        "\\bsloven(?:e|es|ian|ians)\\b",
        "\\bmacedonians?\\b",
        "\\bmontenegrin\\b",
        "\\byugoslav\\b",
        "\\bbulgaria\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "bulgarian",
      "label": "Bulgarian",
      "color": "#4E7380",
      "parentId": "south_slavic",
      "family": "european",
      "aliases": [
        "Bulgarian",
        "Bulgarians",
        "Bulgarian citizens"
      ],
      "patterns": [
        "\\bbulgarians?\\b",
        "\\bbulgaria\\b"
      ],
      "region": "europe",
      "description": "Teal-slate, South Slavic sub-shade. Bulgarians when split from Serbs and other South Slavs.",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "baltic",
      "label": "Baltic",
      "color": "#8AA3B5",
      "family": "european",
      "description": "Amber parent for Baltic-language peoples.",
      "aliases": [
        "Baltic"
      ],
      "patterns": [
        "\\bbaltic\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ],
      "parentId": "european"
    },
    {
      "id": "lithuanian",
      "label": "Lithuanian",
      "color": "#A0B6C4",
      "parentId": "baltic",
      "family": "european",
      "description": "Light amber. Lithuanians.",
      "aliases": [
        "Lithuanian",
        "Lithuanians"
      ],
      "patterns": [
        "\\blithuanians?\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "latvian",
      "label": "Latvian",
      "color": "#6A8496",
      "parentId": "baltic",
      "family": "european",
      "description": "Dark amber. Latvians.",
      "aliases": [
        "Latvian",
        "Latvians"
      ],
      "patterns": [
        "\\blatvians?\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "finno_ugric",
      "label": "Finno-Ugric",
      "color": "#2A5560",
      "family": "european",
      "description": "Mint parent for Finno-Ugric / Uralic peoples.",
      "aliases": [
        "Finno-Ugric",
        "Finnic",
        "Uralic"
      ],
      "patterns": [
        "\\bfinno ugric\\b",
        "\\bfinnic\\b",
        "\\buralic\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ],
      "parentId": "european"
    },
    {
      "id": "finnish",
      "label": "Finnish / Karelian / Sami",
      "color": "#1C444C",
      "parentId": "finno_ugric",
      "family": "european",
      "description": "Green-mint. Finns, Karelians, Sami.",
      "aliases": [
        "Finnish",
        "Finn",
        "Finns",
        "Karelian",
        "Sami",
        "Saami"
      ],
      "patterns": [
        "\\bfinnish\\b",
        "\\bfinns?\\b",
        "\\bkarelians?\\b",
        "\\bsaami\\b",
        "\\bsami\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "estonian",
      "label": "Estonian",
      "color": "#3A6C78",
      "parentId": "finno_ugric",
      "family": "european",
      "description": "Pale mint. Estonians.",
      "aliases": [
        "Estonian",
        "Estonians"
      ],
      "patterns": [
        "\\bestonians?\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "hungarian",
      "label": "Hungarian",
      "color": "#244850",
      "parentId": "finno_ugric",
      "family": "european",
      "description": "Sea green. Hungarians.",
      "aliases": [
        "Hungarian",
        "Hungarians",
        "Magyar"
      ],
      "patterns": [
        "\\bhungarians?\\b",
        "\\bmagyars?\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "celtic",
      "label": "Celtic",
      "color": "#4A5A88",
      "family": "european",
      "description": "Lilac parent for Celtic-language peoples.",
      "aliases": [
        "Celtic"
      ],
      "patterns": [
        "\\bceltic\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ],
      "parentId": "european"
    },
    {
      "id": "irish",
      "label": "Irish",
      "color": "#5E6E9A",
      "parentId": "celtic",
      "family": "european",
      "description": "Light lilac. Irish.",
      "aliases": [
        "Irish"
      ],
      "patterns": [
        "\\birish\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "welsh",
      "label": "Welsh / Cornish / Breton",
      "color": "#384668",
      "parentId": "celtic",
      "family": "european",
      "description": "Mid lilac. Welsh, Cornish, Bretons.",
      "aliases": [
        "Welsh",
        "Cornish",
        "Breton",
        "Cornish"
      ],
      "patterns": [
        "\\bwelsh\\b",
        "\\bcornish\\b",
        "\\bbreton\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "scottish_gaelic",
      "label": "Scottish Gaelic / Manx",
      "color": "#7080A4",
      "parentId": "celtic",
      "family": "european",
      "description": "Pale lilac. Scottish Gaelic and Manx.",
      "aliases": [
        "Scottish Gaelic",
        "Gaelic",
        "Manx",
        "Scottish"
      ],
      "patterns": [
        "\\bscottish gaelic\\b",
        "\\bgaelic\\b",
        "\\bmanx\\b",
        "\\bscottish\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ]
    },
    {
      "id": "hellenic",
      "label": "Greek / Hellenic",
      "color": "#95B1C6",
      "family": "european",
      "description": "Aegean azure. Greeks / Hellenic. Moved out of Mediterranean.",
      "aliases": [
        "Greek",
        "Hellenic",
        "Greek Cypriot",
        "Cretan",
        "Pontic Greek"
      ],
      "patterns": [
        "\\bgreeks?\\b",
        "\\bhellenic\\b",
        "\\bgreek cypriot\\b",
        "\\bcretan\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ],
      "parentId": "european"
    },
    {
      "id": "albanian",
      "label": "Albanian",
      "color": "#253441",
      "family": "european",
      "description": "Mauve. Albanians and Kosovars.",
      "aliases": [
        "Albanian",
        "Albanians",
        "Kosovar",
        "Kosovo Albanian"
      ],
      "patterns": [
        "\\balbanians?\\b",
        "\\bkosovars?\\b"
      ],
      "region": "europe",
      "excludePatterns": [
        "\\b(?:black|african|asian|caribbean|indian|pakistani|bangladeshi|chinese|arab|hispanic|latino|jewish|turkish|kurdish|mixed|multiracial)\\b"
      ],
      "parentId": "european"
    },
    {
      "id": "turkic",
      "label": "Turkish / Turkic",
      "color": "#115E59",
      "family": "turkic",
      "description": "Iznik deep teal. Generic Turkish / Turkic. Uzbek, Kazakh, Uyghur, Turkmen, Kyrgyz and Azeri use family sub-shades when split. Not part of the European family.",
      "aliases": [
        "Turkish",
        "Turk",
        "Turks",
        "Turkic",
        "Turkish Cypriot"
      ],
      "patterns": [
        "\\bturk(?:ish|s)?\\b",
        "\\bturkic\\b"
      ]
    },
    {
      "id": "kurdish",
      "label": "Kurdish",
      "color": "#F59E0B",
      "family": "kurdish",
      "description": "Sun amber. Kurds (Iranian-language people).",
      "aliases": [
        "Kurdish",
        "Kurd",
        "Kurds"
      ],
      "patterns": [
        "\\bkurd(?:ish|s)?\\b"
      ]
    },
    {
      "id": "mediterranean",
      "label": "Mediterranean",
      "color": "#A85A3A",
      "family": "mediterranean",
      "description": "Terracotta, sitting visually between Arab/Middle Eastern ochre and the European language families. Now covers Maghreb / North African (Algerian, Tunisian, Moroccan, Libyan, Berber) and Maltese (a Semitic-language people) plus a literal 'Mediterranean' label. Greeks moved to the Hellenic family and Sicilians / Southern Italians to Romance (Italian), because European groups are now split by linguistic family.",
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
        "Amazigh"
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
        "\\bamazigh\\b"
      ]
    },
    {
      "id": "arab",
      "label": "Arab / Middle Eastern",
      "color": "#A16207",
      "family": "arab",
      "description": "Ochre. Generic Arab / Middle Eastern / MENA. Levantine, Gulf and Egyptian use family sub-shades when split. Persian/Iranian is its own family. Maghrebi / North African stays Mediterranean terracotta.",
      "aliases": [
        "Arab",
        "Middle Eastern",
        "MENA",
        "Middle East"
      ],
      "patterns": [
        "\\barab\\b",
        "\\bmiddle eastern\\b",
        "\\bmena\\b",
        "\\bmiddle east\\b"
      ]
    },
    {
      "id": "jewish",
      "label": "Jewish",
      "color": "#0369A1",
      "family": "jewish",
      "description": "Cerulean. Plain 'Jewish' when the dataset does not split by race. White Jewish (Ashkenazi) and Non-White Jewish (Mizrahi, Sephardi of color, Ethiopian Jewish, etc.) use the two sub-shades.",
      "aliases": [
        "Jewish",
        "Sephardi",
        "Sephardic",
        "Jews"
      ],
      "patterns": [
        "\\bjewish\\b",
        "\\bjews\\b",
        "\\bsephardic?\\b"
      ],
      "excludePatterns": [
        "\\bnon[- ]jewish\\b"
      ]
    },
    {
      "id": "white_jewish",
      "label": "White Jewish",
      "color": "#0284C7",
      "parentId": "jewish",
      "family": "jewish",
      "description": "Brighter cerulean. White Jewish, including Ashkenazi.",
      "aliases": [
        "White Jewish",
        "Ashkenazi",
        "Ashkenazic",
        "W. Jewish"
      ],
      "patterns": [
        "\\bwhite jewish\\b",
        "\\bashkenazi\\b",
        "\\bashkenazic\\b",
        "\\bw jewish\\b"
      ],
      "rawPatterns": [
        "\\bwhite jewish\\b",
        "\\bashkenazi\\b",
        "\\bashkenazic\\b",
        "\\bw jewish\\b"
      ]
    },
    {
      "id": "non_white_jewish",
      "label": "Non-White Jewish",
      "color": "#4F94C0",
      "parentId": "jewish",
      "family": "jewish",
      "description": "Steel blue. Non-White Jewish, including Mizrahi, Sephardi of color, Ethiopian (Beta Israel), Black Jewish, Indian Jewish and Jewish of color.",
      "aliases": [
        "Non-White Jewish",
        "Jewish of Color",
        "Mizrahi",
        "Ethiopian Jewish",
        "Beta Israel",
        "Black Jewish",
        "Indian Jewish",
        "Sephardi of Color",
        "NW Jewish"
      ],
      "patterns": [
        "\\bnon white jewish\\b",
        "\\bjewish of colou?r\\b",
        "\\bmizrahi\\b",
        "\\bethiopian jewish\\b",
        "\\bbeta israel\\b",
        "\\bblack jewish\\b",
        "\\bindian jewish\\b",
        "\\bsephardic? of colou?r\\b",
        "\\bnw jewish\\b"
      ],
      "rawPatterns": [
        "\\bnon white jewish\\b",
        "\\bjewish of colou?r\\b",
        "\\bmizrahi\\b",
        "\\bethiopian jewish\\b",
        "\\bbeta israel\\b",
        "\\bblack jewish\\b",
        "\\bindian jewish\\b",
        "\\bsephardic? of colou?r\\b",
        "\\bnw jewish\\b",
        "\\bjews? of colou?r\\b"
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
      "id": "american",
      "label": "US / American nationals",
      "color": "#185A8C",
      "family": "white",
      "description": "Mid navy, slightly brighter than generic White navy and distinct from British teal-navy. Use for US / American nationals when expats are split by origin, not for Native American, African American, or hyphenated Asian American groups.",
      "aliases": [
        "American Nationals",
        "American nationals",
        "Americans",
        "US Nationals",
        "US nationals",
        "U.S. Nationals",
        "US Nationals (Non-Resident)",
        "United States Nationals",
        "USA Nationals"
      ],
      "patterns": [
        "\\bamerican nationals?\\b",
        "\\bamericans\\b",
        "\\bus nationals?\\b",
        "\\bu\\.s\\. nationals?\\b",
        "\\bunited states nationals?\\b",
        "\\busa nationals?\\b"
      ],
      "excludePatterns": [
        "\\bamerican indian\\b",
        "\\bnative american\\b",
        "\\bindigenous american\\b",
        "\\bafrican american\\b",
        "\\basian american\\b",
        "\\blatin american\\b"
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
      ],
      "excludePatterns": [
        "\\bdutch caribbean\\b",
        "\\bnederlandse cariben\\b",
        "\\bnetherlands antilles\\b",
        "\\bcaribbean netherlands\\b",
        "\\bnl cariben\\b"
      ]
    },
    {
      "id": "surinamese",
      "label": "Surinamese",
      "color": "#C9A227",
      "family": "surinamese",
      "description": "Suriname-flag gold (from the flag star), distinct from Malaysian amber, Gulf gold, and Dutch orange-red. Use for people of Surinamese origin (herkomstland Suriname), not for generic South American or Hindustani Indian groups.",
      "aliases": [
        "Surinamese",
        "Suriname",
        "Surinamer",
        "Surinamers",
        "Surinaams"
      ],
      "patterns": [
        "\\bsurinamese\\b",
        "\\bsuriname\\b",
        "\\bsurinamers?\\b",
        "\\bsurinaams\\b"
      ]
    },
    {
      "id": "dutch_caribbean",
      "label": "Dutch Caribbean",
      "color": "#1E3A8A",
      "family": "dutch_caribbean",
      "description": "Curaçao/Aruba blue, distinct from US navy, British teal-navy, and Afro-Caribbean burgundy. Use for Nederlandse Cariben / Dutch Caribbean / Antillean / Aruban origin in Dutch statistics.",
      "aliases": [
        "Dutch Caribbean",
        "Nederlandse Cariben",
        "Netherlands Antilles",
        "Antillean",
        "Aruban",
        "Curaçaoan",
        "Curacaoan",
        "Caribbean Netherlands"
      ],
      "patterns": [
        "\\bdutch caribbean\\b",
        "\\bnederlandse cariben\\b",
        "\\bnetherlands antilles\\b",
        "\\bantilleans?\\b",
        "\\barubans?\\b",
        "\\bcura(?:ç|c)aoans?\\b",
        "\\bcaribbean netherlands\\b",
        "\\bnl cariben\\b"
      ]
    },
    {
      "id": "hispanic",
      "label": "Hispanic / Latino",
      "color": "#EA580C",
      "family": "hispanic",
      "description": "Orange. Generic Hispanic / Latino / Latin American. Mexican, Puerto Rican, Dominican, Cuban, Central American and South American use family sub-shades when the dataset splits them.",
      "aliases": [
        "Hispanic",
        "Latino",
        "Latina",
        "Latinx",
        "Latin American",
        "Hisp"
      ],
      "patterns": [
        "\\bhispanic\\b",
        "\\blatin[oax]\\b",
        "\\blatin american\\b",
        "\\blatin americans?\\b"
      ]
    },
    {
      "id": "other_asian",
      "label": "Other Asian",
      "color": "#365314",
      "family": "other_asian",
      "description": "Dark olive. Generic Other Asian, East Asian or Southeast Asian when the dataset does not split Japanese, Korean, Thai, Vietnamese, Filipino, Javanese/Indonesian, Burmese or Khmer — those use the family sub-shades.",
      "aliases": [
        "Other Asian",
        "Oth. Asian",
        "O.Asn",
        "East Asian",
        "Southeast Asian",
        "Asian"
      ],
      "patterns": [
        "\\bother asian\\b",
        "\\beast asian\\b",
        "\\bsoutheast asian\\b",
        "\\basian\\b"
      ]
    },
    {
      "id": "mixed",
      "label": "Mixed / Multiracial",
      "color": "#C026D3",
      "family": "mixed",
      "description": "Magenta-violet, distinct from Eurasian #A21CAF. Mixed, multiracial, biracial and two or more races. Not grey.",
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
        "Serani",
        "Eurasians"
      ],
      "patterns": [
        "\\beurasian\\b",
        "\\bkristang\\b",
        "\\bserani\\b",
        "\\beurasians?\\b"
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
        "Non-Cit",
        "Other foreign nationals",
        "US, Canadian and Oceanian"
      ],
      "patterns": [
        "\\bnon[- ]citizens?\\b",
        "\\bforeigners?\\b",
        "\\bexpats?\\b",
        "\\bnon[- ]malaysian\\b",
        "\\bmigrant worker",
        "\\bnon[- ]residents?\\b",
        "\\bother foreign\\b",
        "\\bforeign nationals?\\b",
        "\\bus, canadian and oceanian\\b",
        "\\bcanadian and oceanian\\b"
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
        "Unspecified",
        "Other Nationalities",
        "Other nationalities",
        "Other Nationality",
        "Other Indonesian groups"
      ],
      "patterns": [
        "^other$",
        "^others$",
        "\\bother malaysian\\b",
        "\\bunspecified\\b",
        "\\bremainder\\b",
        "\\bother nationalit",
        "^other nationalities$",
        "^other indonesian"
      ],
      "rawPatterns": [
        "^other (?!.*\\b(foreign|nationals?|expats?|non citizens?)\\b).+\\b(citizens?|groups?|ancestr(y|ies)|peoples?)\\b"
      ]
    },
    {
      "id": "pakistani",
      "label": "Pakistani",
      "color": "#8E1B4A",
      "family": "pakistani",
      "description": "Wine rose. Generic Pakistani when the dataset does not split Punjabi, Pashtun, Sindhi, Muhajir, Saraiki, Baloch, Hindko or Kashmiri. Related to but distinct from Indian purple.",
      "aliases": [
        "Pakistani",
        "Pakistani American",
        "Pakistan"
      ],
      "patterns": [
        "\\bpakistani\\b",
        "\\bpakistan\\b"
      ]
    },
    {
      "id": "punjabi",
      "label": "Punjabi",
      "color": "#6B1438",
      "family": "pakistani",
      "description": "Deep wine. Punjabi (Pakistani or Indian Punjab) when split from a generic Indian or Pakistani group.",
      "aliases": [
        "Punjabi",
        "Punjab",
        "Panjabi"
      ],
      "patterns": [
        "\\bpunjabis?\\b",
        "\\bpunjab\\b",
        "\\bpanjabis?\\b"
      ],
      "parentId": "pakistani"
    },
    {
      "id": "pashtun",
      "label": "Pashtun",
      "color": "#A8335C",
      "family": "pakistani",
      "description": "Rose. Pashtun / Pakhtun / Pathan, including Afghan Pashtun when so labelled.",
      "aliases": [
        "Pashtun",
        "Pakhtun",
        "Pashto",
        "Pathan",
        "Pashtoon"
      ],
      "patterns": [
        "\\bpashtuns?\\b",
        "\\bpakhtuns?\\b",
        "\\bpashto\\b",
        "\\bpathans?\\b",
        "\\bpashtoon\\b"
      ],
      "parentId": "pakistani"
    },
    {
      "id": "sindhi",
      "label": "Sindhi",
      "color": "#4E1029",
      "family": "pakistani",
      "description": "Dark burgundy. Sindhi.",
      "aliases": [
        "Sindhi",
        "Sindh"
      ],
      "patterns": [
        "\\bsindhis?\\b",
        "\\bsindh\\b"
      ],
      "parentId": "pakistani"
    },
    {
      "id": "muhajir",
      "label": "Muhajir / Urdu-speaking",
      "color": "#C44B70",
      "family": "pakistani",
      "description": "Lighter rose. Muhajir / Mohajir and Urdu-speaking communities.",
      "aliases": [
        "Muhajir",
        "Mohajir",
        "Mohajirs",
        "Urdu-speaking",
        "Urdu Speaking",
        "Urdu"
      ],
      "patterns": [
        "\\bmuhajirs?\\b",
        "\\bmohajirs?\\b",
        "\\burdu[- ]speaking\\b",
        "\\burdu\\b"
      ],
      "parentId": "pakistani"
    },
    {
      "id": "saraiki",
      "label": "Saraiki",
      "color": "#7A2044",
      "family": "pakistani",
      "description": "Mid wine. Saraiki, including 'Saraiki & Regional' labels.",
      "aliases": [
        "Saraiki",
        "Seraiki",
        "Siraiki"
      ],
      "patterns": [
        "\\bsaraikis?\\b",
        "\\bseraikis?\\b",
        "\\bsiraikis?\\b"
      ],
      "parentId": "pakistani"
    },
    {
      "id": "baloch",
      "label": "Baloch",
      "color": "#3A0C1F",
      "family": "pakistani",
      "description": "Very dark burgundy. Baloch / Baluchi.",
      "aliases": [
        "Baloch",
        "Baluch",
        "Baluchi",
        "Balochistan"
      ],
      "patterns": [
        "\\bbalochs?\\b",
        "\\bbaluch(?:i|is)?\\b",
        "\\bbalochistan\\b"
      ],
      "parentId": "pakistani"
    },
    {
      "id": "hindko",
      "label": "Hindko",
      "color": "#B33E62",
      "family": "pakistani",
      "description": "Mid rose. Hindko.",
      "aliases": [
        "Hindko",
        "Hindkowan"
      ],
      "patterns": [
        "\\bhindko\\b",
        "\\bhindkowans?\\b"
      ],
      "parentId": "pakistani"
    },
    {
      "id": "mewati",
      "label": "Mewati",
      "color": "#8A2750",
      "family": "pakistani",
      "description": "Wine rose. Mewati, counted separately in PBS Census 2023.",
      "aliases": [
        "Mewati",
        "Mewat"
      ],
      "patterns": [
        "\\bmewati\\b",
        "\\bmewat\\b"
      ],
      "parentId": "pakistani"
    },
    {
      "id": "y1981",
      "label": "1981 census (language not split)",
      "color": "#6A5A3A",
      "family": "pakistani",
      "description": "Olive brown. A single earlier-census total when the language split is not published, as on the Lahore 1981 bar. Not a grey Other.",
      "aliases": [
        "1981 census (language not split)",
        "1981 (unsplit)"
      ],
      "patterns": [
        "\\b1981 census \\(language not split\\)\\b",
        "\\b1981 \\(unsplit\\)\\b"
      ]
    },
    {
      "id": "kashmiri",
      "label": "Kashmiri",
      "color": "#5A1834",
      "family": "pakistani",
      "description": "Dark raspberry. Kashmiri (either side of the Line of Control) when split from North Indian or Pakistani.",
      "aliases": [
        "Kashmiri",
        "Kashmir",
        "Kashmiri American"
      ],
      "patterns": [
        "\\bkashmiris?\\b",
        "\\bkashmir\\b"
      ],
      "parentId": "pakistani"
    },
    {
      "id": "sinhalese",
      "label": "Sinhalese",
      "color": "#4A044E",
      "family": "sinhalese",
      "description": "Dark plum-violet, related to Indian purple but much deeper so the two stay distinct. Sinhalese / Sinhala.",
      "aliases": [
        "Sinhalese",
        "Sinhala",
        "Sinhalese Sri Lankan",
        "Sri Lankan",
        "Sri Lankans",
        "Sri Lanka",
        "Sri Lankan nationals"
      ],
      "patterns": [
        "\\bsinhalese\\b",
        "\\bsinhala\\b",
        "\\bsri lankans?\\b",
        "\\bsri lanka\\b"
      ],
      "excludePatterns": [
        "\\bsri lankan tamils?\\b",
        "\\btamil\\b"
      ]
    },
    {
      "id": "nepali",
      "label": "Nepali",
      "color": "#3B0764",
      "family": "nepali",
      "description": "Deep court-purple, related to Indian purple. Nepali / Nepalese, including Gurkha when so labelled.",
      "aliases": [
        "Nepali",
        "Nepalese",
        "Nepal",
        "Gurkha"
      ],
      "patterns": [
        "\\bnepali\\b",
        "\\bnepalese\\b",
        "\\bnepal\\b",
        "\\bgurkhas?\\b"
      ]
    },
    {
      "id": "cantonese",
      "label": "Cantonese",
      "color": "#8B1524",
      "family": "chinese",
      "description": "Darker crimson. Cantonese / Yue, including Hong Kong and Guangzhou groups when split from a generic Chinese group.",
      "aliases": [
        "Cantonese",
        "Yue",
        "Hong Kong Chinese",
        "Guangdong"
      ],
      "patterns": [
        "\\bcantonese\\b",
        "\\byue\\b",
        "\\bhong kong chinese\\b",
        "\\bguangdong\\b"
      ],
      "parentId": "chinese"
    },
    {
      "id": "hokkien_teochew",
      "label": "Hokkien / Teochew",
      "color": "#C42B3D",
      "family": "chinese",
      "description": "Brighter crimson. Hokkien, Teochew, Hoklo and Minnan, including many Peranakan and Straits dialect groups when named.",
      "aliases": [
        "Hokkien",
        "Teochew",
        "Hoklo",
        "Minnan",
        "Fujianese"
      ],
      "patterns": [
        "\\bhokkien\\b",
        "\\bteochew\\b",
        "\\bhoklo\\b",
        "\\bminnan\\b",
        "\\bfujianese\\b"
      ],
      "parentId": "chinese"
    },
    {
      "id": "hakka",
      "label": "Hakka",
      "color": "#9F1C2E",
      "family": "chinese",
      "description": "Mid crimson. Hakka.",
      "aliases": [
        "Hakka",
        "Kejia"
      ],
      "patterns": [
        "\\bhakka\\b",
        "\\bkejia\\b"
      ],
      "parentId": "chinese"
    },
    {
      "id": "anhui",
      "label": "Anhui origin",
      "color": "#C0597E",
      "family": "chinese",
      "parentId": "chinese",
      "description": "Rose crimson, a shade in the Chinese crimson family. People in a Chinese city whose hukou or origin province is Anhui.",
      "aliases": [
        "Anhui",
        "Anhui origin",
        "From Anhui",
        "Anhui migrants",
        "Anhui hukou",
        "Anhui residents"
      ],
      "patterns": [
        "\\banhui\\b"
      ]
    },
    {
      "id": "jiangsu",
      "label": "Jiangsu origin",
      "color": "#6B0F2A",
      "family": "chinese",
      "parentId": "chinese",
      "description": "Dark rose. People in a Chinese city whose hukou or origin province is Jiangsu.",
      "aliases": [
        "Jiangsu",
        "Jiangsu origin",
        "From Jiangsu",
        "Jiangsu migrants",
        "Jiangsu hukou"
      ],
      "patterns": [
        "\\bjiangsu\\b"
      ]
    },
    {
      "id": "henan",
      "label": "Henan origin",
      "color": "#431928",
      "family": "chinese",
      "parentId": "chinese",
      "description": "Very dark crimson, a shade in the Chinese crimson family. People in a Chinese city whose hukou or origin province is Henan.",
      "aliases": [
        "Henan",
        "Henan origin",
        "From Henan",
        "Henan migrants",
        "Henan hukou"
      ],
      "patterns": [
        "\\bhenan\\b"
      ]
    },
    {
      "id": "sichuan",
      "label": "Sichuan origin",
      "color": "#E96797",
      "family": "chinese",
      "parentId": "chinese",
      "description": "Light pink crimson, a shade in the Chinese crimson family. People in a Chinese city whose hukou or origin province is Sichuan.",
      "aliases": [
        "Sichuan",
        "Sichuan origin",
        "From Sichuan",
        "Sichuan migrants",
        "Sichuan hukou"
      ],
      "patterns": [
        "\\bsichuan\\b"
      ]
    },
    {
      "id": "zhejiang",
      "label": "Zhejiang origin",
      "color": "#BB201B",
      "family": "chinese",
      "parentId": "chinese",
      "description": "Bright red, a shade in the Chinese crimson family. People in a Chinese city whose hukou or origin province is Zhejiang.",
      "aliases": [
        "Zhejiang",
        "Zhejiang origin",
        "From Zhejiang",
        "Zhejiang migrants",
        "Zhejiang hukou"
      ],
      "patterns": [
        "\\bzhejiang\\b"
      ]
    },
    {
      "id": "jiangxi",
      "label": "Jiangxi origin",
      "color": "#A32D4E",
      "family": "chinese",
      "parentId": "chinese",
      "description": "Plum. People in a Chinese city whose hukou or origin province is Jiangxi.",
      "aliases": [
        "Jiangxi",
        "Jiangxi origin",
        "From Jiangxi",
        "Jiangxi migrants",
        "Jiangxi hukou"
      ],
      "patterns": [
        "\\bjiangxi\\b"
      ]
    },
    {
      "id": "shandong",
      "label": "Shandong origin",
      "color": "#DC749A",
      "family": "chinese",
      "parentId": "chinese",
      "description": "Soft rose crimson, a shade in the Chinese crimson family. People in a Chinese city whose hukou or origin province is Shandong.",
      "aliases": [
        "Shandong",
        "Shandong origin",
        "From Shandong",
        "Shandong migrants",
        "Shandong hukou"
      ],
      "patterns": [
        "\\bshandong\\b"
      ]
    },
    {
      "id": "hubei",
      "label": "Hubei origin",
      "color": "#7F1D1D",
      "family": "chinese",
      "parentId": "chinese",
      "description": "Dark maroon. People in a Chinese city whose hukou or origin province is Hubei.",
      "aliases": [
        "Hubei",
        "Hubei origin",
        "From Hubei",
        "Hubei migrants",
        "Hubei hukou"
      ],
      "patterns": [
        "\\bhubei\\b"
      ]
    },
    {
      "id": "fujian",
      "label": "Fujian origin",
      "color": "#C0264B",
      "family": "chinese",
      "parentId": "chinese",
      "description": "Raspberry. People in a Chinese city whose hukou or origin province is Fujian.",
      "aliases": [
        "Fujian",
        "Fujian origin",
        "From Fujian",
        "Fujian migrants",
        "Fujian hukou"
      ],
      "patterns": [
        "\\bfujian\\b"
      ]
    },
    {
      "id": "hunan",
      "label": "Hunan origin",
      "color": "#E11D48",
      "family": "chinese",
      "parentId": "chinese",
      "description": "Rose red. People in a Chinese city whose hukou or origin province is Hunan.",
      "aliases": [
        "Hunan",
        "Hunan origin",
        "From Hunan",
        "Hunan migrants",
        "Hunan hukou"
      ],
      "patterns": [
        "\\bhunan\\b"
      ]
    },
    {
      "id": "shanghai_hukou",
      "label": "Shanghai hukou residents",
      "color": "#B0182F",
      "family": "chinese",
      "parentId": "chinese",
      "description": "House Chinese crimson. People in Shanghai whose official household registration is in Shanghai. Same swatch as Han / Chinese so the local majority stays crimson, not a hashed teal.",
      "aliases": [
        "Shanghai hukou",
        "Shanghai hukou residents",
        "Shanghai local hukou",
        "Local Shanghai hukou",
        "Shanghai hukou holders"
      ],
      "patterns": [
        "\\bshanghai hukou\\b",
        "\\bshanghai local hukou\\b"
      ]
    },
    {
      "id": "japanese",
      "label": "Japanese",
      "color": "#1F3D0F",
      "family": "other_asian",
      "description": "Very dark olive. Japanese, including Japanese American and Nikkei when split from a generic Asian group.",
      "aliases": [
        "Japanese",
        "Japanese American",
        "Nikkei",
        "Japan"
      ],
      "patterns": [
        "\\bjapanese\\b",
        "\\bnikkei\\b",
        "\\bjapan\\b"
      ],
      "parentId": "other_asian"
    },
    {
      "id": "korean",
      "label": "Korean",
      "color": "#4B6B24",
      "family": "other_asian",
      "description": "Mid olive. Korean, including Korean American.",
      "aliases": [
        "Korean",
        "Korean American",
        "Korea"
      ],
      "patterns": [
        "\\bkoreans?\\b",
        "\\bkorea\\b"
      ],
      "parentId": "other_asian"
    },
    {
      "id": "mongolian",
      "label": "Mongolian",
      "color": "#243810",
      "family": "other_asian",
      "description": "Dark forest olive. Mongolian / Mongol.",
      "aliases": [
        "Mongolian",
        "Mongol"
      ],
      "patterns": [
        "\\bmongolians?\\b",
        "\\bmongols?\\b"
      ],
      "parentId": "other_asian"
    },
    {
      "id": "thai",
      "label": "Thai",
      "color": "#4D7C0F",
      "family": "other_asian",
      "description": "Pea-olive. Thai.",
      "aliases": [
        "Thai",
        "Thailand",
        "Siamese"
      ],
      "patterns": [
        "\\bthais?\\b",
        "\\bthailand\\b",
        "\\bsiamese\\b"
      ],
      "parentId": "other_asian"
    },
    {
      "id": "vietnamese",
      "label": "Vietnamese",
      "color": "#2A4A14",
      "family": "other_asian",
      "description": "Deep olive. Vietnamese, including Vietnamese American.",
      "aliases": [
        "Vietnamese",
        "Vietnamese American",
        "Viet",
        "Vietnam"
      ],
      "patterns": [
        "\\bvietnamese\\b",
        "\\bviet\\b",
        "\\bvietnam\\b"
      ],
      "parentId": "other_asian"
    },
    {
      "id": "filipino",
      "label": "Filipino",
      "color": "#5B7C2A",
      "family": "other_asian",
      "description": "Lighter olive. Filipino / Filipina / Philippine, including Filipino American.",
      "aliases": [
        "Filipino",
        "Filipina",
        "Filipinx",
        "Philippine",
        "Pinoy",
        "Pinay"
      ],
      "patterns": [
        "\\bfilipin[oax]\\b",
        "\\bphilippine\\b",
        "\\bpinoys?\\b",
        "\\bpinays?\\b"
      ],
      "parentId": "other_asian"
    },
    {
      "id": "javanese_indonesian",
      "label": "Javanese / Indonesian",
      "color": "#2C4A12",
      "family": "other_asian",
      "description": "Forest olive. Javanese and generic Indonesian (not Malay). Sundanese has its own lighter olive shade (sundanese).",
      "aliases": [
        "Javanese",
        "Indonesian",
        "Indonesia"
      ],
      "patterns": [
        "\\bjavanese\\b",
        "\\bindonesians?\\b",
        "\\bindonesia\\b"
      ],
      "parentId": "other_asian",
      "hintPatterns": [
        "\\bjakarta\\b",
        "\\bjava\\b"
      ],
      "excludePatterns": [
        "\\btionghoa\\b",
        "\\bperanakan\\b",
        "\\b(?:chinese|arab|indian|other|sundanese|sunda|batak|minangkabau|minang|betawi|madurese|bugis|balinese|ambonese|papuan|dayak) indonesians?\\b"
      ]
    },
    {
      "id": "betawi",
      "label": "Betawi",
      "color": "#41AA52",
      "family": "other_asian",
      "description": "Leaf green, a shade in the Southeast Asian green family (olive to Malay teal green). Betawi, the native ethnic group of Jakarta (BPS 2010 ethnicity table). Distinct from the olive Javanese / Sundanese shades and from Malay teal green.",
      "aliases": [
        "Betawi",
        "Orang Betawi",
        "Suku Betawi"
      ],
      "patterns": [
        "\\bbetawi\\b"
      ]
    },
    {
      "id": "sundanese",
      "label": "Sundanese",
      "color": "#7DA832",
      "family": "other_asian",
      "description": "Mid olive, lighter than Javanese #2C4A12. Sundanese / Suku Sunda (BPS 2010 ethnicity table, DKI Jakarta).",
      "aliases": [
        "Sundanese",
        "Sunda",
        "Suku Sunda",
        "Orang Sunda",
        "Balinese",
        "Ambonese",
        "Acehnese"
      ],
      "patterns": [
        "\\bsundanese\\b",
        "\\bsuku sunda\\b",
        "\\borang sunda\\b",
        "\\bbalinese\\b",
        "\\bambonese\\b",
        "\\bacehnese\\b"
      ],
      "parentId": "javanese_indonesian"
    },
    {
      "id": "batak",
      "label": "Batak",
      "color": "#A9CC63",
      "family": "other_asian",
      "description": "Light olive. Batak (BPS 2010 ethnicity table, DKI Jakarta).",
      "aliases": [
        "Batak",
        "Suku Batak"
      ],
      "patterns": [
        "\\bbatak\\b"
      ],
      "parentId": "javanese_indonesian"
    },
    {
      "id": "minangkabau",
      "label": "Minangkabau",
      "color": "#C3DC8C",
      "family": "other_asian",
      "description": "Pale olive. Minangkabau / Minang (BPS 2010 ethnicity table, DKI Jakarta).",
      "aliases": [
        "Minangkabau",
        "Minang",
        "Suku Minang",
        "Padang"
      ],
      "patterns": [
        "\\bminangkabau\\b",
        "\\bminang\\b"
      ],
      "parentId": "javanese_indonesian"
    },
    {
      "id": "madurese",
      "label": "Madurese",
      "color": "#5E8C6A",
      "family": "other_asian",
      "description": "Grey-green. Madurese / Madura (BPS 2010 ethnicity table, DKI Jakarta).",
      "aliases": [
        "Madurese",
        "Madura",
        "Suku Madura"
      ],
      "patterns": [
        "\\bmadurese\\b",
        "\\bmadura\\b"
      ]
    },
    {
      "id": "south_sumatran",
      "label": "South Sumatran",
      "color": "#3E7C5A",
      "family": "other_asian",
      "description": "Deep green. Groups from South Sumatra / asal Sumsel (BPS 2010 ethnicity table, DKI Jakarta).",
      "aliases": [
        "South Sumatran",
        "South Sumatra",
        "Asal Sumsel",
        "Sumsel",
        "Palembang"
      ],
      "patterns": [
        "\\bsouth sumatra",
        "\\basal sumsel\\b",
        "\\bsumsel\\b",
        "\\bpalembang\\b"
      ]
    },
    {
      "id": "bugis",
      "label": "Bugis",
      "color": "#2A6F62",
      "family": "other_asian",
      "description": "Deep teal-green. Bugis (BPS 2010 ethnicity table, DKI Jakarta).",
      "aliases": [
        "Bugis",
        "Suku Bugis"
      ],
      "patterns": [
        "\\bbugis\\b"
      ]
    },
    {
      "id": "y1980",
      "label": "1980 census (ethnicity not split)",
      "color": "#6A5A3A",
      "family": "other_asian",
      "description": "Olive brown, same as the Lahore 1981-unsplit bar. A single earlier-census total when no ethnicity split is published, as on the Jakarta 1980 bar. Not a grey Other.",
      "aliases": [
        "1980 census (ethnicity not split)",
        "1980 (unsplit)"
      ],
      "patterns": [
        "\\b1980 census \\(ethnicity not split\\)\\b",
        "\\b1980 \\(unsplit\\)\\b"
      ]
    },
    {
      "id": "burmese",
      "label": "Burmese",
      "color": "#6B8A30",
      "family": "other_asian",
      "description": "Khaki-olive. Burmese / Myanmar, including Rohingya when not given its own group.",
      "aliases": [
        "Burmese",
        "Myanmar",
        "Burman",
        "Rohingya"
      ],
      "patterns": [
        "\\bburmese\\b",
        "\\bmyanmar\\b",
        "\\bburmans?\\b",
        "\\brohingya\\b"
      ],
      "parentId": "other_asian"
    },
    {
      "id": "khmer",
      "label": "Khmer / Cambodian",
      "color": "#1A2E08",
      "family": "other_asian",
      "description": "Near-black olive. Khmer / Cambodian.",
      "aliases": [
        "Khmer",
        "Cambodian",
        "Cambodia",
        "Kampuchean"
      ],
      "patterns": [
        "\\bkhmers?\\b",
        "\\bcambodians?\\b",
        "\\bcambodia\\b",
        "\\bkampuchean\\b"
      ],
      "parentId": "other_asian"
    },
    {
      "id": "lao",
      "label": "Lao",
      "color": "#557020",
      "family": "other_asian",
      "description": "Sage-olive. Lao / Laotian.",
      "aliases": [
        "Lao",
        "Laotian",
        "Laos"
      ],
      "patterns": [
        "\\blaotians?\\b",
        "\\blaos\\b",
        "\\blao\\b"
      ],
      "parentId": "other_asian"
    },
    {
      "id": "hmong",
      "label": "Hmong",
      "color": "#3A5618",
      "family": "other_asian",
      "description": "Mid forest. Hmong.",
      "aliases": [
        "Hmong",
        "Miao"
      ],
      "patterns": [
        "\\bhmong\\b",
        "\\bmiao\\b"
      ],
      "parentId": "other_asian"
    },
    {
      "id": "uzbek",
      "label": "Uzbek",
      "color": "#0F766E",
      "family": "turkic",
      "description": "Brighter Iznik teal. Uzbek.",
      "aliases": [
        "Uzbek",
        "Uzbekistan",
        "Uzbekistani"
      ],
      "patterns": [
        "\\buzbeks?\\b",
        "\\buzbekistan\\b",
        "\\buzbekistani\\b"
      ],
      "parentId": "turkic"
    },
    {
      "id": "kazakh",
      "label": "Kazakh",
      "color": "#134E4A",
      "family": "turkic",
      "description": "Darker Iznik. Kazakh / Kazakhstan.",
      "aliases": [
        "Kazakh",
        "Kazakhstan",
        "Kazakhstani"
      ],
      "patterns": [
        "\\bkazakhs?\\b",
        "\\bkazakhstan\\b",
        "\\bkazakhstani\\b"
      ],
      "parentId": "turkic"
    },
    {
      "id": "uyghur",
      "label": "Uyghur",
      "color": "#164E63",
      "family": "turkic",
      "description": "Teal leaning slightly blue. Uyghur / Uighur.",
      "aliases": [
        "Uyghur",
        "Uighur",
        "Uygur",
        "Uyghur American"
      ],
      "patterns": [
        "\\buyghurs?\\b",
        "\\buighurs?\\b",
        "\\buygurs?\\b"
      ],
      "parentId": "turkic"
    },
    {
      "id": "turkmen",
      "label": "Turkmen",
      "color": "#0C4A48",
      "family": "turkic",
      "description": "Dark tide-teal. Turkmen / Turkmenistan.",
      "aliases": [
        "Turkmen",
        "Turkmenistani",
        "Turkmenistan"
      ],
      "patterns": [
        "\\bturkmens?\\b",
        "\\bturkmenistan\\b"
      ],
      "parentId": "turkic"
    },
    {
      "id": "kyrgyz",
      "label": "Kyrgyz",
      "color": "#1C6B64",
      "family": "turkic",
      "description": "Mid tide-teal. Kyrgyz.",
      "aliases": [
        "Kyrgyz",
        "Kirghiz",
        "Kyrgyzstan"
      ],
      "patterns": [
        "\\bkyrgyz\\b",
        "\\bkirghiz\\b",
        "\\bkyrgyzstan\\b"
      ],
      "parentId": "turkic"
    },
    {
      "id": "azeri",
      "label": "Azeri / Azerbaijani",
      "color": "#155E5A",
      "family": "turkic",
      "description": "Near-parent teal. Azeri / Azerbaijani.",
      "aliases": [
        "Azeri",
        "Azerbaijani",
        "Azerbaijan"
      ],
      "patterns": [
        "\\bazeris?\\b",
        "\\bazerbaijani\\b",
        "\\bazerbaijan\\b"
      ],
      "parentId": "turkic"
    },
    {
      "id": "iranian",
      "label": "Iranian / Persian",
      "color": "#7C3A12",
      "family": "iranian",
      "description": "Dark rust. Generic Iranian / Persian when the dataset does not split further. Distinct from Arab ochre, Kurdish amber and Hispanic orange.",
      "aliases": [
        "Iranian",
        "Persian",
        "Iran",
        "Persia",
        "Farsi"
      ],
      "patterns": [
        "\\biranians?\\b",
        "\\biran\\b",
        "\\bpersians?\\b",
        "\\bpersia\\b",
        "\\bfarsi\\b"
      ]
    },
    {
      "id": "afghan",
      "label": "Afghan",
      "color": "#5C2C0E",
      "family": "iranian",
      "description": "Deeper rust. Afghan / Afghanistan as a catch-all (Pashtun, Tajik, Hazara keep their own shades when named).",
      "aliases": [
        "Afghan",
        "Afghanistan",
        "Afghan citizens"
      ],
      "patterns": [
        "\\bafghans?\\b",
        "\\bafghanistan\\b"
      ],
      "parentId": "iranian"
    },
    {
      "id": "tajik",
      "label": "Tajik",
      "color": "#9A4A1A",
      "family": "iranian",
      "description": "Lighter rust. Tajik.",
      "aliases": [
        "Tajik",
        "Tajikistan",
        "Tajikistani"
      ],
      "patterns": [
        "\\btajiks?\\b",
        "\\btajikistan\\b"
      ],
      "parentId": "iranian"
    },
    {
      "id": "hazara",
      "label": "Hazara",
      "color": "#4A240C",
      "family": "iranian",
      "description": "Espresso rust. Hazara.",
      "aliases": [
        "Hazara",
        "Hazaras"
      ],
      "patterns": [
        "\\bhazaras?\\b"
      ],
      "parentId": "iranian"
    },
    {
      "id": "levantine",
      "label": "Levantine",
      "color": "#A18517",
      "family": "arab",
      "description": "Darker ochre. Levantine: Syrian, Lebanese, Jordanian, Palestinian, Iraqi when split from a generic Arab group.",
      "aliases": [
        "Levantine",
        "Syrian",
        "Lebanese",
        "Jordanian",
        "Palestinian",
        "Iraqi",
        "Levant"
      ],
      "patterns": [
        "\\blevantine\\b",
        "\\blevant\\b",
        "\\bsyrians?\\b",
        "\\bsyria\\b",
        "\\blebanese\\b",
        "\\blebanon\\b",
        "\\bjordanians?\\b",
        "\\bjordan\\b",
        "\\bpalestinians?\\b",
        "\\bpalestine\\b",
        "\\biraqis?\\b",
        "\\biraq\\b"
      ],
      "parentId": "arab"
    },
    {
      "id": "gulf",
      "label": "Gulf Arab",
      "color": "#C27803",
      "family": "arab",
      "description": "Lighter gold-ochre. Gulf: Saudi, Emirati, Qatari, Kuwaiti, Bahraini, Omani, Yemeni when split.",
      "aliases": [
        "Gulf",
        "Gulf Arab",
        "Saudi",
        "Emirati",
        "Qatari",
        "Kuwaiti",
        "Bahraini",
        "Omani",
        "Yemeni"
      ],
      "patterns": [
        "\\bgulf\\b",
        "\\bsaudi\\b",
        "\\bemiratis?\\b",
        "\\buae\\b",
        "\\bqataris?\\b",
        "\\bqatar\\b",
        "\\bkuwaitis?\\b",
        "\\bkuwait\\b",
        "\\bbahrainis?\\b",
        "\\bomanis?\\b",
        "\\boman\\b",
        "\\byemenis?\\b",
        "\\byemen\\b"
      ],
      "parentId": "arab"
    },
    {
      "id": "egyptian",
      "label": "Egyptian",
      "color": "#92610A",
      "family": "arab",
      "description": "Near-parent ochre. Egyptian.",
      "aliases": [
        "Egyptian",
        "Egypt"
      ],
      "patterns": [
        "\\begyptians?\\b",
        "\\begypt\\b"
      ],
      "parentId": "arab"
    },
    {
      "id": "nigerian",
      "label": "Nigerian",
      "color": "#2B1B14",
      "family": "black",
      "description": "Dark cocoa. Nigerian, including Yoruba, Igbo and Hausa when not further split.",
      "aliases": [
        "Nigerian",
        "Nigeria",
        "Yoruba",
        "Igbo",
        "Hausa"
      ],
      "patterns": [
        "\\bnigerians?\\b",
        "\\bnigeria\\b",
        "\\byoruba\\b",
        "\\bigbo\\b",
        "\\bhausa\\b"
      ],
      "parentId": "west_african"
    },
    {
      "id": "ghanaian",
      "label": "Ghanaian",
      "color": "#4A3224",
      "family": "black",
      "description": "Lighter cocoa. Ghanaian, including Akan / Ashanti when so labelled.",
      "aliases": [
        "Ghanaian",
        "Ghana",
        "Akan",
        "Ashanti"
      ],
      "patterns": [
        "\\bghanaians?\\b",
        "\\bghana\\b",
        "\\bakan\\b",
        "\\bashanti\\b"
      ],
      "parentId": "west_african"
    },
    {
      "id": "somali",
      "label": "Somali",
      "color": "#0F172A",
      "family": "black",
      "description": "Near-navy black. Somali.",
      "aliases": [
        "Somali",
        "Somalia",
        "Somali American"
      ],
      "patterns": [
        "\\bsomalis?\\b",
        "\\bsomalia\\b"
      ],
      "parentId": "east_african"
    },
    {
      "id": "ethiopian",
      "label": "Ethiopian",
      "color": "#243044",
      "family": "black",
      "description": "Slate-black. Ethiopian, including Amhara and Oromo when not further split.",
      "aliases": [
        "Ethiopian",
        "Ethiopia",
        "Amhara",
        "Oromo"
      ],
      "patterns": [
        "\\bethiopians?\\b",
        "\\bethiopia\\b",
        "\\bamhara\\b",
        "\\boromo\\b"
      ],
      "parentId": "east_african"
    },
    {
      "id": "kenyan",
      "label": "Kenyan",
      "color": "#334155",
      "family": "black",
      "description": "Blue-slate black. Kenyan.",
      "aliases": [
        "Kenyan",
        "Kenya",
        "Kikuyu",
        "Luo"
      ],
      "patterns": [
        "\\bkenyans?\\b",
        "\\bkenya\\b",
        "\\bkikuyu\\b",
        "\\bluo\\b"
      ],
      "parentId": "east_african"
    },
    {
      "id": "congolese",
      "label": "Congolese",
      "color": "#2F2F1C",
      "family": "black",
      "description": "Dark khaki-black. Congolese (DRC or Republic of the Congo).",
      "aliases": [
        "Congolese",
        "Congo",
        "Kinshasa",
        "DRC"
      ],
      "patterns": [
        "\\bcongolese\\b",
        "\\bcongo\\b",
        "\\bkinshasa\\b",
        "\\bdrc\\b"
      ],
      "parentId": "southern_central_african"
    },
    {
      "id": "mexican",
      "label": "Mexican",
      "color": "#C2410C",
      "family": "hispanic",
      "description": "Darker orange. Mexican / Mexican American / Chicano when split from a generic Hispanic group.",
      "aliases": [
        "Mexican",
        "Mexican American",
        "Chicano",
        "Chicana",
        "Mex"
      ],
      "patterns": [
        "\\bmexicans?\\b",
        "\\bmexico\\b",
        "\\bchican[oa]s?\\b"
      ],
      "parentId": "hispanic"
    },
    {
      "id": "puerto_rican",
      "label": "Puerto Rican",
      "color": "#F97316",
      "family": "hispanic",
      "description": "Lighter orange. Puerto Rican.",
      "aliases": [
        "Puerto Rican",
        "Puerto Rico",
        "Boricua"
      ],
      "patterns": [
        "\\bpuerto ricans?\\b",
        "\\bpuerto rico\\b",
        "\\bboricuas?\\b"
      ],
      "parentId": "hispanic"
    },
    {
      "id": "dominican",
      "label": "Dominican",
      "color": "#D97706",
      "family": "hispanic",
      "description": "Amber-orange. Dominican (Dominican Republic — not Dominica / Dominican religious order).",
      "aliases": [
        "Dominican",
        "Dominican American",
        "Dominican Republic"
      ],
      "patterns": [
        "\\bdominicans?\\b",
        "\\bdominican republic\\b"
      ],
      "parentId": "hispanic"
    },
    {
      "id": "cuban",
      "label": "Cuban",
      "color": "#7C2D12",
      "family": "hispanic",
      "description": "Dark russet-orange. Cuban / Cuban American when split from a generic Hispanic group.",
      "aliases": [
        "Cuban",
        "Cuban American",
        "Cuba"
      ],
      "patterns": [
        "\\bcubans?\\b",
        "\\bcuba\\b"
      ],
      "parentId": "hispanic"
    },
    {
      "id": "salvadoran",
      "label": "Salvadoran",
      "color": "#FDBA74",
      "family": "hispanic",
      "description": "Light peach. Salvadoran when split from Central American, as in the Los Angeles origin split.",
      "aliases": [
        "Salvadoran",
        "Salvadorean",
        "El Salvador"
      ],
      "patterns": [
        "\\bsalvadora?ns?\\b",
        "\\bsalvadore[ao]ns?\\b",
        "\\bel salvador\\b"
      ],
      "parentId": "central_american"
    },
    {
      "id": "guatemalan",
      "label": "Guatemalan",
      "color": "#F27D79",
      "family": "hispanic",
      "description": "Coral. Guatemalan when split from Central American, as in the Los Angeles origin split.",
      "aliases": [
        "Guatemalan",
        "Guatemala"
      ],
      "patterns": [
        "\\bguatemalans?\\b",
        "\\bguatemala\\b"
      ],
      "parentId": "central_american"
    },
    {
      "id": "armenian",
      "label": "Armenian",
      "color": "#14B8A6",
      "family": "armenian",
      "description": "Bright teal. Armenian ancestry / Armenia-born, split from White in Los Angeles. Not the hashed fallback teal.",
      "aliases": [
        "Armenian",
        "Armenia"
      ],
      "patterns": [
        "\\barmenians?\\b",
        "\\barmenia\\b"
      ]
    },
    {
      "id": "central_american",
      "label": "Central American",
      "color": "#E05A1A",
      "family": "hispanic",
      "description": "Mid-bright orange. Central American: Salvadoran, Guatemalan, Honduran, Nicaraguan, Costa Rican, Panamanian when not further split.",
      "aliases": [
        "Central American",
        "Salvadoran",
        "Guatemalan",
        "Honduran",
        "Nicaraguan",
        "Costa Rican",
        "Panamanian"
      ],
      "patterns": [
        "\\bcentral american\\b",
        "\\bsalvadorans?\\b",
        "\\bel salvador\\b",
        "\\bguatemalans?\\b",
        "\\bguatemala\\b",
        "\\bhondurans?\\b",
        "\\bhonduras\\b",
        "\\bnicaraguans?\\b",
        "\\bnicaragua\\b",
        "\\bcosta ricans?\\b",
        "\\bpanamanians?\\b"
      ],
      "parentId": "hispanic"
    },
    {
      "id": "south_american",
      "label": "South American",
      "color": "#BE4A0A",
      "family": "hispanic",
      "description": "Burnt orange. South American: Colombian, Venezuelan, Peruvian, Ecuadorian, Bolivian, Chilean, Argentine, Uruguayan, Paraguayan, Brazilian when grouped as Latino.",
      "aliases": [
        "South American",
        "Colombian",
        "Venezuelan",
        "Peruvian",
        "Ecuadorian",
        "Bolivian",
        "Chilean",
        "Argentine",
        "Argentinian",
        "Uruguayan",
        "Paraguayan",
        "Brazilian"
      ],
      "patterns": [
        "\\bsouth american\\b",
        "\\bcolombians?\\b",
        "\\bcolombia\\b",
        "\\bvenezuelans?\\b",
        "\\bvenezuela\\b",
        "\\bperuvians?\\b",
        "\\bperu\\b",
        "\\becuadorians?\\b",
        "\\becuador\\b",
        "\\bbolivians?\\b",
        "\\bbolivia\\b",
        "\\bchileans?\\b",
        "\\bchile\\b",
        "\\bargentin(?:e|ian|ians)\\b",
        "\\bargentina\\b",
        "\\buruguayans?\\b",
        "\\bparaguayans?\\b",
        "\\bbrazilians?\\b",
        "\\bbrazil\\b"
      ],
      "parentId": "hispanic"
    },
    {
      "id": "inuit",
      "label": "Inuit",
      "color": "#1E1B4B",
      "family": "other_bumiputera",
      "description": "Deep indigo. Inuit, including Inupiat, Inuvialuit and Kalaallit when so labelled.",
      "aliases": [
        "Inuit",
        "Inupiat",
        "Inuvialuit",
        "Kalaallit",
        "Eskimo"
      ],
      "patterns": [
        "\\binuits?\\b",
        "\\binupiat\\b",
        "\\binuvialuit\\b",
        "\\bkalaallit\\b",
        "\\beskimos?\\b"
      ],
      "parentId": "other_bumiputera"
    },
    {
      "id": "first_nations",
      "label": "First Nations",
      "color": "#2A2160",
      "family": "other_bumiputera",
      "description": "Mid indigo. First Nations / Canadian Indigenous, distinct from Native American when so labelled.",
      "aliases": [
        "First Nations",
        "First Nation",
        "Canadian Indigenous",
        "First Peoples"
      ],
      "patterns": [
        "\\bfirst nations?\\b",
        "\\bcanadian indigenous\\b",
        "\\bfirst peoples\\b"
      ],
      "parentId": "other_bumiputera"
    },
    {
      "id": "mesoamerican",
      "label": "Mesoamerican Indigenous",
      "color": "#4A1942",
      "family": "other_bumiputera",
      "description": "Plum-indigo. Maya, Nahua / Aztec, Zapotec, Mixtec and other Mesoamerican Indigenous peoples.",
      "aliases": [
        "Maya",
        "Mayan",
        "Nahua",
        "Aztec",
        "Zapotec",
        "Mixtec",
        "Mesoamerican",
        "Indigenous Mexican"
      ],
      "patterns": [
        "\\bmayans?\\b",
        "\\bmaya\\b",
        "\\bnahuas?\\b",
        "\\baztecs?\\b",
        "\\bzapotecs?\\b",
        "\\bmixtecs?\\b",
        "\\bmesoamerican\\b",
        "\\bindigenous mexican\\b"
      ],
      "parentId": "other_bumiputera"
    },
    {
      "id": "andean",
      "label": "Andean Indigenous",
      "color": "#5B2C6F",
      "family": "other_bumiputera",
      "description": "Amethyst. Quechua, Aymara and other Andean Indigenous peoples.",
      "aliases": [
        "Quechua",
        "Aymara",
        "Andean",
        "Indigenous Andean"
      ],
      "patterns": [
        "\\bquechuas?\\b",
        "\\baymaras?\\b",
        "\\bandean\\b"
      ],
      "parentId": "other_bumiputera"
    },
    {
      "id": "amazonian",
      "label": "Amazonian Indigenous",
      "color": "#3B2150",
      "family": "other_bumiputera",
      "description": "Dark amethyst. Amazonian Indigenous peoples, including Guarani when so labelled.",
      "aliases": [
        "Amazonian",
        "Guarani",
        "Amazonian Indigenous"
      ],
      "patterns": [
        "\\bamazonian\\b",
        "\\bguaran[ií]\\b"
      ],
      "parentId": "other_bumiputera"
    },
    {
      "id": "papuan_melanesian",
      "label": "Papuan / Melanesian",
      "color": "#3B2F2F",
      "family": "other_bumiputera",
      "description": "Warm charcoal. Papuan, Melanesian, Kanak and New Guinean Indigenous peoples.",
      "aliases": [
        "Papuan",
        "Papua",
        "Melanesian",
        "Kanak",
        "New Guinean"
      ],
      "patterns": [
        "\\bpapuans?\\b",
        "\\bpapua\\b",
        "\\bmelanesians?\\b",
        "\\bkanaks?\\b",
        "\\bnew guinean\\b"
      ],
      "parentId": "other_bumiputera"
    },
    {
      "id": "ainu",
      "label": "Ainu / Ryukyuan",
      "color": "#4C1D3D",
      "family": "other_bumiputera",
      "description": "Dark raspberry-indigo. Ainu and Ryukyuan / Okinawan Indigenous peoples.",
      "aliases": [
        "Ainu",
        "Ryukyuan",
        "Okinawan"
      ],
      "patterns": [
        "\\bainu\\b",
        "\\bryukyuans?\\b",
        "\\bokinawans?\\b"
      ],
      "parentId": "other_bumiputera"
    },
    {
      "id": "taiwanese_indigenous",
      "label": "Taiwanese Indigenous",
      "color": "#3A2060",
      "family": "other_bumiputera",
      "description": "Blue-violet. Taiwanese Indigenous / Formosan peoples (not Taiwanese Han, who stay Chinese).",
      "aliases": [
        "Taiwanese Indigenous",
        "Formosan",
        "Amis",
        "Atayal",
        "Paiwan"
      ],
      "patterns": [
        "\\btaiwanese indigenous\\b",
        "\\bformosan\\b",
        "\\bamis\\b",
        "\\batayal\\b",
        "\\bpaiwan\\b"
      ],
      "parentId": "other_bumiputera"
    },
    {
      "id": "san_khoisan",
      "label": "San / Khoisan",
      "color": "#4A3C2A",
      "family": "other_bumiputera",
      "description": "Warm earth. San, Khoisan, Khoikhoi and Bushman when so labelled.",
      "aliases": [
        "San",
        "Khoisan",
        "Khoikhoi",
        "Bushman"
      ],
      "patterns": [
        "\\bkhoisans?\\b",
        "\\bkhoikhoi\\b",
        "\\bbushmen\\b",
        "\\bsan people\\b",
        "\\bthe san\\b"
      ],
      "parentId": "other_bumiputera"
    }
  ],
  "europeScope": {
    "note": "Scoped rule. Inside a European city (matched on the city name / region label; US-state and Canadian-province names are excluded) a generic White group and any EU / Western expat group take the European family base (steel-slate) instead of navy White or Foreigner blue. Named nationalities keep their language-family shades; non-European families (Black, Arab, Indian, Chinese, Turkish...) are untouched.",
    "colorId": "european",
    "remapPaletteIds": [
      "white"
    ],
    "remapForeignerPatterns": [
      "\\beu\\b",
      "\\beuropean",
      "\\bwestern\\b"
    ],
    "countryPatterns": [
      "\\bunited kingdom\\b",
      "\\buk\\b",
      "\\bengland\\b",
      "\\bscotland\\b",
      "\\bwales\\b",
      "\\bnorthern ireland\\b",
      "\\bireland\\b",
      "\\bfrance\\b",
      "\\bgermany\\b",
      "\\bdeutschland\\b",
      "\\bspain\\b",
      "\\bportugal\\b",
      "\\bitaly\\b",
      "\\bnetherlands\\b",
      "\\bbelgium\\b",
      "\\bluxembourg\\b",
      "\\bswitzerland\\b",
      "\\baustria\\b",
      "\\bdenmark\\b",
      "\\bsweden\\b",
      "\\bnorway\\b",
      "\\bfinland\\b",
      "\\biceland\\b",
      "\\bestonia\\b",
      "\\blatvia\\b",
      "\\blithuania\\b",
      "\\bpoland\\b",
      "\\bczech\\b",
      "\\bslovakia\\b",
      "\\bhungary\\b",
      "\\bromania\\b",
      "\\bbulgaria\\b",
      "\\bgreece\\b",
      "\\bcroatia\\b",
      "\\bserbia\\b",
      "\\bslovenia\\b",
      "\\bbosnia\\b",
      "\\balbania\\b",
      "\\bnorth macedonia\\b",
      "\\bmontenegro\\b",
      "\\bkosovo\\b",
      "\\bukraine\\b",
      "\\bbelarus\\b",
      "\\bmoldova\\b",
      "\\bmalta\\b",
      "\\bcyprus\\b",
      "\\bcopenhagen\\b",
      "\\baarhus\\b",
      "\\bodense\\b",
      "\\baalborg\\b",
      "\\bedinburgh\\b",
      "\\bglasgow\\b",
      "\\blondon\\b",
      "\\bmanchester\\b",
      "\\bbirmingham\\b",
      "\\bliverpool\\b",
      "\\bleeds\\b",
      "\\bbristol\\b",
      "\\bcardiff\\b",
      "\\bbelfast\\b",
      "\\bdublin\\b",
      "\\bcork\\b",
      "\\bparis\\b",
      "\\bmarseille\\b",
      "\\blyon\\b",
      "\\btoulouse\\b",
      "\\bberlin\\b",
      "\\bhamburg\\b",
      "\\bmunich\\b",
      "\\bmunchen\\b",
      "\\bcologne\\b",
      "\\bkoln\\b",
      "\\bfrankfurt\\b",
      "\\bbremen\\b",
      "\\bstuttgart\\b",
      "\\bdusseldorf\\b",
      "\\bleipzig\\b",
      "\\bdresden\\b",
      "\\bhannover\\b",
      "\\bnuremberg\\b",
      "\\bdortmund\\b",
      "\\bmadrid\\b",
      "\\bbarcelona\\b",
      "\\bvalencia\\b",
      "\\bseville\\b",
      "\\blisbon\\b",
      "\\bporto\\b",
      "\\brome\\b",
      "\\bmilan\\b",
      "\\bnaples\\b",
      "\\bturin\\b",
      "\\bamsterdam\\b",
      "\\brotterdam\\b",
      "\\bthe hague\\b",
      "\\bbrussels\\b",
      "\\bantwerp\\b",
      "\\bzurich\\b",
      "\\bgeneva\\b",
      "\\bvienna\\b",
      "\\bstockholm\\b",
      "\\bgothenburg\\b",
      "\\bmalmo\\b",
      "\\boslo\\b",
      "\\bbergen\\b",
      "\\bhelsinki\\b",
      "\\breykjavik\\b",
      "\\btallinn\\b",
      "\\briga\\b",
      "\\bvilnius\\b",
      "\\bwarsaw\\b",
      "\\bkrakow\\b",
      "\\bprague\\b",
      "\\bbratislava\\b",
      "\\bbudapest\\b",
      "\\bbucharest\\b",
      "\\bsofia\\b",
      "\\bathens\\b",
      "\\bthessaloniki\\b",
      "\\bzagreb\\b",
      "\\bbelgrade\\b",
      "\\bljubljana\\b",
      "\\bsarajevo\\b",
      "\\btirana\\b",
      "\\bskopje\\b",
      "\\bkyiv\\b",
      "\\bkiev\\b",
      "\\bminsk\\b"
    ],
    "excludePatterns": [
      "\\busa\\b",
      "united states",
      "\\bamerica\\b",
      "canada",
      "australia",
      "new zealand",
      "ontario",
      "quebec",
      "british columbia",
      "alberta",
      "manitoba",
      "nova scotia",
      "\\balabama\\b",
      "\\balaska\\b",
      "\\barizona\\b",
      "\\barkansas\\b",
      "\\bcalifornia\\b",
      "\\bcolorado\\b",
      "\\bconnecticut\\b",
      "\\bdelaware\\b",
      "\\bflorida\\b",
      "\\bhawaii\\b",
      "\\bidaho\\b",
      "\\billinois\\b",
      "\\bindiana\\b",
      "\\biowa\\b",
      "\\bkansas\\b",
      "\\bkentucky\\b",
      "\\blouisiana\\b",
      "\\bmaine\\b",
      "\\bmaryland\\b",
      "\\bmassachusetts\\b",
      "\\bmichigan\\b",
      "\\bminnesota\\b",
      "\\bmississippi\\b",
      "\\bmissouri\\b",
      "\\bmontana\\b",
      "\\bnebraska\\b",
      "\\bnevada\\b",
      "\\bnew hampshire\\b",
      "\\bnew jersey\\b",
      "\\bnew mexico\\b",
      "\\bnew york\\b",
      "\\bnorth carolina\\b",
      "\\bnorth dakota\\b",
      "\\bohio\\b",
      "\\boklahoma\\b",
      "\\boregon\\b",
      "\\bpennsylvania\\b",
      "\\brhode island\\b",
      "\\bsouth carolina\\b",
      "\\bsouth dakota\\b",
      "\\btennessee\\b",
      "\\btexas\\b",
      "\\butah\\b",
      "\\bvermont\\b",
      "\\bvirginia\\b",
      "\\bwest virginia\\b",
      "\\bwisconsin\\b",
      "\\bwyoming\\b"
    ],
    "excludeRawPatterns": [
      ",\\s*(?!UK\\b)[A-Z]{2}\\s*$"
    ]
  },
  "nativeMajority": {
    "note": "Scoped override for nation-state cities. When a city is in one of these countries and its largest group is that country's native group, that group takes the national flag colour instead of its language-family shade. Every other group keeps its canonical colour, so the second-largest group (Turkish, Pakistani, Arab, etc.) stays clearly contrasting. If the flag colour sits within deltaE 14 of another group in the same city, the next altColor is tried.",
    "minDeltaE": 14,
    "rules": [
      {
        "id": "denmark",
        "country": "Denmark",
        "flag": "Danish flag red",
        "color": "#C8102E",
        "altColors": [
          "#8B0D20"
        ],
        "countryPatterns": [
          "\\bdenmark\\b",
          "\\bdanmark\\b",
          "\\bcopenhagen\\b",
          "\\bkobenhavn\\b",
          "\\baarhus\\b",
          "\\bodense\\b",
          "\\baalborg\\b",
          "\\bdanmarks statistik\\b",
          "\\bstatistics denmark\\b"
        ],
        "nativePatterns": [
          "\\bdanish\\b",
          "\\bdanes?\\b"
        ]
      },
      {
        "id": "germany",
        "country": "Germany",
        "flag": "German flag red",
        "color": "#DD0000",
        "altColors": [
          "#FFCE00",
          "#000000"
        ],
        "countryPatterns": [
          "\\bgermany\\b",
          "\\bdeutschland\\b",
          "\\bbundesrepublik\\b",
          "\\bberlin\\b",
          "\\bhamburg\\b",
          "\\bmunich\\b",
          "\\bmunchen\\b",
          "\\bbremen\\b",
          "\\bcologne\\b",
          "\\bkoln\\b",
          "\\bfrankfurt am main\\b",
          "\\bstuttgart\\b",
          "\\bdusseldorf\\b",
          "\\bleipzig\\b",
          "\\bdresden\\b",
          "\\bhannover\\b",
          "\\bnuremberg\\b",
          "\\bnurnberg\\b",
          "\\bdortmund\\b",
          "\\bessen\\b",
          "\\bdestatis\\b",
          "\\bstatistisches bundesamt\\b"
        ],
        "nativePatterns": [
          "\\bgermans?\\b"
        ]
      },
      {
        "id": "netherlands",
        "country": "the Netherlands",
        "flag": "Dutch flag orange-red (official vermilion #AE1C28 is too close to Chinese crimson, so the working swatch is orange-red)",
        "color": "#AE1C28",
        "altColors": [
          "#C43C14",
          "#C2410C"
        ],
        "countryPatterns": [
          "\\bnetherlands\\b",
          "\\bnederland\\b",
          "\\bholland\\b",
          "\\bamsterdam\\b",
          "\\brotterdam\\b",
          "\\butrecht\\b",
          "\\bthe hague\\b",
          "\\bden haag\\b",
          "\\b's-gravenhage\\b",
          "\\beindhoven\\b",
          "\\bgroningen\\b",
          "\\btilburg\\b",
          "\\bbreda\\b",
          "\\bnijmegen\\b",
          "\\barnhem\\b",
          "\\bhaarlem\\b",
          "\\bcentraal bureau voor de statistiek\\b",
          "\\bcbs statline\\b",
          "\\bonderzoek en statistiek\\b",
          "\\bstatistics netherlands\\b"
        ],
        "nativePatterns": [
          "\\bdutch origin\\b",
          "\\bdutch\\b",
          "\\bdutchmen\\b",
          "\\bnetherlanders?\\b",
          "\\bnederlanders?\\b",
          "\\bnederlandse herkomst\\b"
        ]
      }
    ],
    "notNativePatterns": [
      "\\bamerican\\b",
      "\\bcanadian\\b",
      "\\baustralian\\b",
      "\\bbrazilian\\b",
      "\\bdescend",
      "\\bmigrant",
      "\\bimmigrant",
      "\\bturkish\\b"
    ]
  }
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

      export function resolveEthnicEntry(group) {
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
      export function resolveEthnicColor(group) {
        const entry = resolveEthnicEntry(group);
        return (entry && entry.color) || '#6B7280';
      }
      // TM-ADD: scoped nation-state rule. The native majority of Denmark / Germany takes the national flag colour.
      function labOf(hex) {
        const h = String(hex || '').replace('#', '');
        if (h.length !== 6) return [0, 0, 0];
        const c = [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16) / 255)
          .map((v) => (v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92));
        const x = (0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2]) / 0.95047;
        const y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
        const z = (0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]) / 1.08883;
        const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
        return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
      }
      function deltaE(a, b) {
        const p = labOf(a), q = labOf(b);
        return Math.sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2);
      }
      function nativeMajorityRule(ds) {
        const nm = ETHNIC_PALETTE.nativeMajority;
        if (!nm || !nm.rules || !ds || !Array.isArray(ds.groups) || !ds.groups.length) return;
        const place = foldEthnic([ds.cityName, ds.slug, ds.regionLabel, ds.sourceLine, ds.headline, ds.subtitle].filter(Boolean).join(' '));
        const rule = nm.rules.find((r) => (r.countryPatterns || []).some((pat) => new RegExp(pat, 'i').test(place)));
        if (!rule) return;
        const byPop = ds.groups.slice().sort((a, b) => (Number(b.pop2024) || 0) - (Number(a.pop2024) || 0));
        const top = byPop[0];
        const label = foldEthnic([top.name, top.shortName].filter(Boolean).join(' '));
        if (!(rule.nativePatterns || []).some((pat) => new RegExp(pat, 'i').test(label))) return;
        if ((nm.notNativePatterns || []).some((pat) => new RegExp(pat, 'i').test(label))) return;
        const others = ds.groups.filter((g) => g !== top).map((g) => g.color);
        const min = Number(nm.minDeltaE) || 14;
        const tryList = [rule.color].concat(rule.altColors || []);
        let pick = rule.color;
        for (let i = 0; i < tryList.length; i++) {
          if (others.every((c) => deltaE(tryList[i], c) >= min)) { pick = tryList[i]; break; }
        }
        top.color = pick;
        top.paletteId = 'native_' + rule.id;
        top.flagRule = rule.flag;
        const second = byPop[1];
        ds.nativeMajority = { country: rule.country, groupId: top.id, color: pick, secondLargestGroupId: second ? second.id : null };
      }
      // TM-ADD: scoped Europe rule. In a European city a generic White / EU-expat group takes the "Mixed / other European" gold, so no chart in Europe uses a generic European blue.
      function europeScopeRule(ds) {
        const es = ETHNIC_PALETTE.europeScope;
        if (!es || !ds || !Array.isArray(ds.groups)) return;
        const place = foldEthnic([ds.cityName, ds.slug, ds.regionLabel].filter(Boolean).join(' '));
        if (!place) return;
        if ((es.excludeRawPatterns || []).some((pat) => new RegExp(pat).test(String(ds.cityName || '').trim()))) return;
        if ((es.excludePatterns || []).some((pat) => new RegExp(pat, 'i').test(place))) return;
        if (!(es.countryPatterns || []).some((pat) => new RegExp(pat, 'i').test(place))) return;
        const target = paletteEntry(es.colorId);
        if (!target) return;
        ds.groups.forEach((g) => {
          const pid = g.paletteId;
          let remap = (es.remapPaletteIds || []).indexOf(pid) >= 0;
          if (!remap && pid === 'foreigner') {
            const label = foldEthnic([g.name, g.shortName].filter(Boolean).join(' '));
            remap = (es.remapForeignerPatterns || []).some((pat) => new RegExp(pat, 'i').test(label));
          }
          if (remap) { g.color = target.color; g.paletteId = target.id; }
        });
      }
      export function applyEthnicPalette(ds) {
        if (!ds || !Array.isArray(ds.groups)) return ds;
        ds.groups.forEach((g) => {
          const entry = resolveEthnicEntry(g);
          if (entry) {
            g.color = entry.color;
            g.paletteId = entry.id;
            if (entry.unmatched) {
              try { console.warn('[ethnic-palette] unmatched group, hashed colour', g.name || g.id, entry.color); } catch (e) {}
            }
          }
        });
        europeScopeRule(ds);
        nativeMajorityRule(ds);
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

      // TM-ADD (v2f): v2 stack order. Top to bottom: Indigenous groups first; then colour families from largest to
      // smallest (family size = sum of 2024 population, foreign nationals included); inside a family the citizen groups
      // by size, then that family's foreign-national groups by size (foreign nationals sit straight after their own
      // family); then the citizen "Other …" remainder; then "Other foreign nationals" last. v1 records keep their order.
      // Runs at the end of sanitizeDataset, after the rounding step (which gives the last group the remainder to 100%).
      const V2_ORDER_INDIGENOUS_RE = /\b(aboriginal|torres strait|indigenous australians?|first nations|native americans?|american indians?|alaska natives?|m[aā]ori|orang asli|orang asal|dayak|kadazan|inuit|m[eé]tis|s[aá]mi|native hawaiians?)\b/i;
      const V2_ORDER_INDIGENOUS_IDS = ['aboriginal_australian', 'orang_asli', 'indigenous_american', 'dayak_kadazan', 'pacific_islander', 'inuit', 'first_nations'];
      const V2_ORDER_FAMILY = {
        european: 'european', white: 'european',
        chinese: 'chinese',
        other_asian: 'southeast_asian', malay: 'southeast_asian', betawi: 'southeast_asian',
        indian: 'south_asian', pakistani: 'south_asian', sinhalese: 'south_asian', nepali: 'south_asian',
        arab: 'middle_eastern', levantine: 'middle_eastern', gulf: 'middle_eastern', egyptian: 'middle_eastern'
      };
      const V2_ORDER_EAST_ASIAN_IDS = ['japanese', 'korean', 'mongolian'];
      function v2GroupLabel(g) { return `${g && g.name || ''} ${g && g.shortName || ''}`; }
      function v2IsForeignGroup(g) {
        if (g && g.residency) return g.residency === 'foreign';
        return /\b(nationals?|foreign|expats?|non[- ]citizens?)\b/i.test(v2GroupLabel(g));
      }
      function v2IsOtherRemainder(g) { return /^other\b/i.test(String(g && (g.name || g.shortName) || '').trim()); }
      function v2IsIndigenous(g) {
        if (v2IsOtherRemainder(g)) return false;
        return V2_ORDER_INDIGENOUS_RE.test(v2GroupLabel(g)) || V2_ORDER_INDIGENOUS_IDS.indexOf(g && g.paletteId) >= 0;
      }
      function v2ColourFamily(g) {
        const pid = String(g && g.paletteId || '');
        if (V2_ORDER_EAST_ASIAN_IDS.indexOf(pid) >= 0) return 'east_asian';
        const entry = paletteEntry(pid);
        const fam = entry ? (entry.family || entry.id) : pid;
        return V2_ORDER_FAMILY[fam] || V2_ORDER_FAMILY[pid] || fam || 'unmatched';
      }
      // TM-ADD (v2f): foreign nationals get their own shade within their colour family when the same chart also has a
      // citizen group of the same heritage and the two colours are closer than dE 8 (e.g. Sydney "British nationals" vs
      // "English heritage", both english_british; "Indian nationals" vs "Indian Australians"). PRC Chinese nationals
      // already differ from Chinese Australians (dE 20). v2 only; the hatch stays as the official/modelled marker.
      const V2_HERITAGE_OF = { indian_national: 'indian', mainland_chinese: 'chinese' };
      const V2_FOREIGN_SHADES = {
        european: ['#95A5D0', '#6F84B8'],
        south_asian: ['#9B7FE8', '#5A3FBF'],
        chinese: ['#E96797', '#5C0C1A', '#DC749A']
      };
      function v2HeritageKey(g) {
        const pid = String(g && g.paletteId || '');
        return V2_HERITAGE_OF[pid] || pid;
      }
      function v2DeltaE(a, b) {
        const p = labOf(a), q = labOf(b);
        return Math.sqrt((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2);
      }
      function separateForeignShadesV2(ds) {
        if (!ds || !Array.isArray(ds.groups) || !(Number(ds.schemaVersion) >= 2)) return ds;
        const citizens = ds.groups.filter((g) => !v2IsForeignGroup(g) && !v2IsOtherRemainder(g));
        ds.groups.forEach((f) => {
          if (!v2IsForeignGroup(f) || v2IsOtherRemainder(f)) return;
          const same = citizens.filter((c) => v2HeritageKey(c) === v2HeritageKey(f));
          if (!same.length) return;
          if (same.every((c) => v2DeltaE(c.color, f.color) >= 8)) return;
          const fam = v2ColourFamily(f);
          const ladder = V2_FOREIGN_SHADES[fam] || [];
          const others = ds.groups.filter((g) => g !== f).map((g) => g.color);
          let best = null, bestMin = -1;
          ladder.forEach((cand) => {
            const m = Math.min.apply(null, others.map((o) => v2DeltaE(cand, o)));
            if (m > bestMin) { bestMin = m; best = cand; }
          });
          if (best && bestMin >= 8) {
            f.baseColor = f.color;
            f.color = best;
            f.foreignShade = `Foreign nationals of the same heritage as a citizen group: own ${fam} shade`;
          }
        });
        return ds;
      }
      function orderGroupsV2(ds) {
        if (!ds || !Array.isArray(ds.groups) || !(Number(ds.schemaVersion) >= 2)) return ds;
        const pop = (g) => Number(g.pop2024) || 0;
        const items = ds.groups.map((g, i) => {
          let bucket = 'family';
          if (v2IsIndigenous(g)) bucket = 'indigenous';
          else if (v2IsOtherRemainder(g)) bucket = v2IsForeignGroup(g) ? 'other_foreign' : 'other_citizen';
          else if (v2IsForeignGroup(g) && (g.paletteId === 'foreigner' || g.paletteId === 'others')) bucket = 'other_foreign';
          return { g, i, bucket, foreign: v2IsForeignGroup(g), family: v2ColourFamily(g) };
        });
        const famSize = {};
        items.forEach((it) => { if (it.bucket === 'family') famSize[it.family] = (famSize[it.family] || 0) + pop(it.g); });
        const bucketRank = { indigenous: 0, family: 1, other_citizen: 2, other_foreign: 3 };
        items.sort((a, b) => {
          if (bucketRank[a.bucket] !== bucketRank[b.bucket]) return bucketRank[a.bucket] - bucketRank[b.bucket];
          if (a.bucket === 'family') {
            if (a.family !== b.family) {
              const d = (famSize[b.family] || 0) - (famSize[a.family] || 0);
              if (Math.abs(d) > 1e-9) return d;
              return a.family < b.family ? -1 : 1;
            }
            if (a.foreign !== b.foreign) return a.foreign ? 1 : -1;
          }
          const d = pop(b.g) - pop(a.g);
          if (Math.abs(d) > 1e-9) return d;
          return a.i - b.i;
        });
        ds.groups = items.map((it) => it.g);
        ds.groupOrderRule = 'v2f: Indigenous first; colour families largest first; within a family citizens by size then that family\'s foreign nationals by size; citizen Other remainder; Other foreign nationals last';
        return ds;
      }

      function sanitizeDataset(raw) {
        const ds = JSON.parse(JSON.stringify(raw));
        const regionIds = ds.subRegions.map((r) => r.id);
        const bpIds = ['local', 'domestic', 'foreign'];
        const pilIds = PILLARS.map((p) => p.id);

        // Normalize 1980 pop, 2024 pop, income, wealth across groups to sum to 100.0%
        // v2 (schemaVersion 2) records keep tiny real shares, e.g. 0.05% foreign nationals, instead of a 0.2% floor.
        const V2 = Number(ds.schemaVersion) >= 2;
        const MINV = V2 ? 0.01 : 0.2, DP = V2 ? 2 : 1;
        ['pop1980', 'pop2024', 'income', 'wealth'].forEach((field) => {
          const total = ds.groups.reduce((s, g) => s + Math.max(MINV, Number(g[field]) || 0), 0) || 1;
          let acc = 0;
          ds.groups.forEach((g, idx) => {
            if (idx === ds.groups.length - 1) {
              g[field] = Number(Math.max(MINV, 100 - acc).toFixed(DP));
            } else {
              const v = Number(((Math.max(MINV, Number(g[field]) || 0) / total) * 100).toFixed(DP));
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

        applyEthnicPalette(ds);
        separateForeignShadesV2(ds);
  return orderGroupsV2(ds);
      }



export function buildPayload(cityQuery) {
        const systemPrompt = `You are a senior urban demographer and financial economist.
Generate a realistic, closed-system parametric demographic & wealth dataset for the requested city/metro area, following the exact methodology of our NYC/Bay Area/Klang Valley Sankey charts:
- Identify the mutually exclusive majority/minority racial, ethnic or linguistic groups relevant to that specific city. Prefer official census or population-register categories. Use 5 to 9 groups as the data requires; if an official table names more origins, include the large named ones rather than capping at 7. For US cities, use ACS categories such as White, Hispanic, Black, Asian (or Chinese/Indian/Other Asian if large), Multiracial/Other — and when the city publishes Hispanic origin splits, break out Mexican, Puerto Rican, Dominican, Cuban, Central American or South American. For international metros, use that country's official census ethnic or nationality groups, and split large ethnolinguistic communities instead of dumping them into a generic remainder: e.g. Lahore or other Pakistani cities — Punjabi, Muhajir/Urdu-speaking, Pashtun, Saraiki, Sindhi, Baloch; South Asian cities — Tamil, North Indian, Bengali/Bangladeshi, Sinhalese, Nepali as relevant; East and Southeast Asian cities — Chinese, Malay, Japanese, Korean, Thai, Vietnamese, Filipino, Javanese/Indonesian, Burmese, Khmer; Central Asian — Uzbek, Kazakh, Uyghur alongside Turkish; Iranian/Persian, Kurdish, and Arab sub-regions (Levantine, Gulf, Egyptian; Maghrebi stays Mediterranean). Others is only a small unspecified leftover, never a bucket for a named people.
- Order groups with the largest or economically dominant groups near the top.
- Assign each group's color from the Tuan Muda canonical ethnic palette, not a new hex. Use the most specific shade when the dataset splits a family, otherwise the parent. Chinese #B0182F (Cantonese #8B1524, Hokkien/Teochew #C42B3D, Hakka #9F1C2E), Malay #047857, Indian/South Asian #7C3AED (Tamil #7E1E8A, North Indian/Gujarati/Sikh #4C1D95), Pakistani family #8E1B4A (Punjabi #6B1438, Pashtun #A8335C, Sindhi #4E1029, Muhajir/Urdu-speaking #C44B70, Saraiki #7A2044, Baloch #3A0C1F, Hindko #B33E62, Kashmiri #5A1834), Bengali/Bangladeshi #5B21B6, Sinhalese #4A044E, Nepali #3B0764, non-Malay Bumiputera/Indigenous parent #312E81 (Orang Asli #3F4A1E, Dayak/Kadazan #6B4A22, Native American #9A3412, Aboriginal Australian #7A5116, Maori/Pacific Islander #5C3D2E, Inuit #1E1B4B, First Nations #2A2160, Mesoamerican #4A1942, Andean #5B2C6F, Amazonian #3B2150, Papuan/Melanesian #3B2F2F, Ainu/Ryukyuan #4C1D3D, Taiwanese Indigenous #3A2060, San/Khoisan #4A3C2A), generic/mixed White/European #0C4A6E outside Europe (inside a European city a generic White / Other EU / Western-expat group takes the European family base, steel-slate #273B63, and named nationalities use the family's lighter and darker language shades; the sanitizer applies this), European family #273B63 (Germanic #375376: German #2C455E, Austrian/Swiss German #456589, Dutch/Flemish #557898, English/British #1C3048; Nordic #4B6B86: Danish #3A5A78, Swedish #7A9AAD, Norwegian/Icelandic #2E4E68; Romance #3A4A70: Italian #4A5C80, French #627494, Spanish/Portuguese #2A3858, Romanian #1E2A42; Slavic #5A7388: West Slavic Polish/Czech/Slovak #6E879A, East Slavic Russian/Ukrainian/Belarusian #3E5364, South Slavic Serbian/Croatian/Bulgarian #7E96A6; Baltic #8AA3B5: Lithuanian #A0B6C4, Latvian #6A8496; Finno-Ugric #2A5560: Finnish #1C444C, Estonian #3A6C78, Hungarian #244850; Celtic #4A5A88: Irish #5E6E9A, Welsh #384668, Scottish Gaelic #7080A4; Greek #586890, Albanian #253441), Turkish/Turkic #115E59 (Uzbek #0F766E, Kazakh #134E4A, Uyghur #164E63, Turkmen #0C4A48, Kyrgyz #1C6B64, Azeri #155E5A), Kurdish #F59E0B, Iranian/Persian #7C3A12 (Afghan #5C2C0E, Tajik #9A4A1A, Hazara #4A240C), Mediterranean (Maghreb/North African, Maltese) #A85A3A, Arab/Middle Eastern #A16207 (Levantine #854D0E, Gulf #C27803, Egyptian #92610A), Black/African #1C1917 (West African #3D2B1F: Nigerian #2B1B14, Ghanaian #4A3224; East African/Horn #1E293B: Somali #0F172A, Ethiopian #243044, Kenyan #334155; Southern/Central African #3F3F2A: Congolese #2F2F1C; African American #0A0A0A, Afro-Caribbean #451A1A), Hispanic/Latino #EA580C (Mexican #C2410C, Puerto Rican #F97316, Dominican #D97706, Cuban #7C2D12, Central American #E05A1A, South American #BE4A0A), Jewish #0369A1 (White Jewish #0284C7, Non-White Jewish #4F94C0), Other Asian #365314 (Japanese #1F3D0F, Korean #4B6B24, Mongolian #243810, Thai #4D7C0F, Vietnamese #2A4A14, Filipino #5B7C2A, Javanese/Indonesian #2C4A12, Burmese #6B8A30, Khmer/Cambodian #1A2E08, Lao #557020, Hmong #3A5618), Mixed/Multiracial #78716C, Eurasian #A21CAF, Foreigners/Expats/Non-citizens #2563EB, Others #6B7280 only for a tiny labelled Other/unspecified remainder. Never invent a new grey, and never put a named people in Others. The sanitizer will override any other colour to this palette; unmatched names get a hashed non-grey colour rather than grey.
- For European cities, never lump Europeans into one 'White' group. Split them by linguistic family and name each group by its nationality or language (for example 'Ethnic Danish', 'German', 'Polish', 'Turkish', 'Romanian'), and always break out the second-largest group from the national statistics office (Statistics Denmark, Destatis, ONS, etc.) as its own group. Where the data splits Jewish people, use White Jewish and Non-White Jewish. In a nation-state (Denmark, Germany) the native majority is drawn in the national flag colour by the sanitizer.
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
