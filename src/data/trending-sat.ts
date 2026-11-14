/** Curated SAT vocabulary, not a verified list of live exam answers.
 * Includes official practice terms, unverified student reports, and editorial picks. */
export const SAT_WORD_SOURCES = [
  {
    url: "https://satsuite.collegeboard.org/media/pdf/sat-practice-test-6-digital.pdf",
    evidence: "official-practice",
    words: ["overtly", "prudently", "cordially", "inadvertently"],
    location: "Reading and Writing, module 1, question 2 (answer choices)",
  },
  {
    url: "https://www.mrjohnstestprep.com/the-august-2026-sat-vocab-survey-quiz-int-version/",
    evidence: "student-reported",
    words: ["precipitation", "supplement", "complicate", "habituate", "regale", "tentative", "nominal", "imbue", "heterogeneous"],
    location: "August 2026 recap based on r/SAT reports; not verified by College Board",
  },
] as const;

export const TRENDING_SAT_WORDS: string[] = [
  "precipitation", "overtly", "prudently", "cordially", "inadvertently",
  "eschew", "ubiquitous", "ubiquity", "substantiate", "unequivocal", "equivocal",
  "perfunctory", "proxy", "iconoclastic", "iconoclasm", "contrived", "contrivance",
  "precipitate", "precipitating", "engender", "elicit", "assuage", "supplement",
  "reconcile", "abstruse", "complicate", "habituate", "regale", "tentative", "nominal",
  "imbue", "idiosyncratic", "belie", "heterogeneous", "incongruous", "anomalous",
  "detrimental", "exacerbate", "rectify", "portentous", "mitigate", "corroborate",
  "undermine", "pragmatic", "ambivalent", "scrutinize", "tenuous", "salient",
  "arbitrary", "discern", "plausible", "robust", "underscore", "hamper", "bolster",
  "preclude", "delineate", "ostensibly", "inane", "ameliorate", "candid", "concede",
  "disparate", "dubious", "elusive", "empirical", "galvanize", "impede", "innocuous",
  "meticulous", "negligible", "obsolete", "paradox", "prolific", "reticent",
  "skeptical", "superfluous", "ephemeral", "pervasive", "lament", "conjecture",
];
