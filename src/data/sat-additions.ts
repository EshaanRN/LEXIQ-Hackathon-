import type { VocabWord } from "./vocab";

/** Original teaching content. Reported terms: August 2026 student-recap survey.
 * Official terms: College Board Digital SAT Practice Test 6, module 1 Q2–7.
 * Sources and evidence categories are recorded in trending-sat.ts. */
export const SAT_ADDITIONS: VocabWord[] = [
  {
    id: "proxy", word: "Proxy", pronunciation: "PROK-see", partOfSpeech: "noun", difficulty: "hard", frequency: 3, exam: "sat",
    definition: "A person or thing that stands in for another. In research, a proxy is an indirect measure used when the thing researchers really want to measure is difficult to observe directly; it is useful only if the two are meaningfully related.",
    studentDefinition: "A stand-in: something you use or measure instead of the real thing.",
    satContext: "Researchers used tree-ring width as a proxy for past rainfall because weather records were unavailable.",
    root: "procurare", rootMeaning: "Latin procurare: to manage or take care of", mnemonic: "Your proxy picks up your prize in your place.", example: "The coach used sprint times as a proxy for speed, not basketball skill.", synonyms: ["stand-in", "substitute", "representative"],
  },
  {
    id: "imbue", word: "Imbue", pronunciation: "im-BYOO", partOfSpeech: "verb", difficulty: "hard", frequency: 3, exam: "sat",
    definition: "To fill something with a particular feeling, quality, or idea so that it strongly influences its character. Usually used as 'imbue something with something,' it describes a quality spreading throughout a work, experience, or person rather than being added in one small spot.",
    studentDefinition: "To fill something with a feeling or quality.", satContext: "The recurring images of spring imbue the poem with hope.", root: "imbuere", rootMeaning: "Latin imbuere: to soak or saturate", mnemonic: "Imagine a sponge soaked in a mood.", example: "The crowd's chants imbued the final quarter with playoff energy.", synonyms: ["infuse", "permeate", "instill"],
  },
  {
    id: "nominal", word: "Nominal", pronunciation: "NOM-uh-nul", partOfSpeech: "adjective", difficulty: "hard", frequency: 3, exam: "sat",
    definition: "Existing in name or title but not fully in reality, as with a leader who has little actual power. It can also describe a very small charge compared with the usual cost. Context determines whether it means 'in name only' or 'small in amount.'",
    studentDefinition: "Either in name only, or very small—check what it describes.", satContext: "Although the director retained nominal authority, the committee made every important decision.", root: "nomen", rootMeaning: "Latin nomen: name", mnemonic: "A nominal captain has the name, not the power.", example: "The club charged a nominal one-dollar fee for its gaming tournament.", synonyms: ["in name only", "token", "minimal"],
  },
  {
    id: "tentative", word: "Tentative", pronunciation: "TEN-tuh-tiv", partOfSpeech: "adjective", difficulty: "medium", frequency: 3, exam: "sat",
    definition: "Not yet certain, final, or firmly established, and therefore open to revision. A tentative conclusion is a cautious first explanation based on limited evidence; a tentative plan may change when more information becomes available.",
    studentDefinition: "A first idea or plan that is not final yet.", satContext: "The small sample allowed only a tentative conclusion about the treatment's effectiveness.", root: "tentare", rootMeaning: "Latin tentare: to try or test", mnemonic: "Tentative = trying it, not promising it.", example: "Our tentative movie plan depended on whether basketball practice ended early.", synonyms: ["provisional", "uncertain", "preliminary"],
  },
  {
    id: "heterogeneous", word: "Heterogeneous", pronunciation: "het-er-uh-JEE-nee-us", partOfSpeech: "adjective", difficulty: "hard", frequency: 3, exam: "sat",
    definition: "Made up of parts that differ from one another in type, background, or composition. A heterogeneous group contains varied members rather than one uniform kind; the word describes diversity of components, not necessarily disagreement between them.",
    studentDefinition: "Made of different kinds of things, not all the same.", satContext: "The heterogeneous sample included participants from several age groups and regions.", root: "heteros + genos", rootMeaning: "Greek heteros: different; genos: kind", mnemonic: "Hetero = different; a mixed playlist is heterogeneous.", example: "Our heterogeneous playlist jumped from K-pop to jazz to video-game soundtracks.", synonyms: ["diverse", "varied", "mixed"], antonyms: ["homogeneous", "uniform"],
  },
  {
    id: "habituate", word: "Habituate", pronunciation: "huh-BICH-oo-ayt", partOfSpeech: "verb", difficulty: "hard", frequency: 3, exam: "sat",
    definition: "To become accustomed to something through repeated exposure, or to make someone accustomed to it. In behavioral science, an organism may habituate to a repeated harmless stimulus and respond less strongly over time; this does not mean that it loses the ability to detect it.",
    studentDefinition: "To get used to something after experiencing it repeatedly.", satContext: "The birds habituated to the harmless recorded noise and eventually stopped fleeing.", root: "habitus", rootMeaning: "Latin habitus: condition or customary behavior", mnemonic: "Habituate turns a surprise into a habit.", example: "After a week, I habituated to my roommate's loud keyboard clicks.", synonyms: ["accustom", "acclimate", "condition"],
  },
  {
    id: "regale", word: "Regale", pronunciation: "rih-GAYL", partOfSpeech: "verb", difficulty: "hard", frequency: 3, exam: "sat",
    definition: "To entertain or delight someone with stories, conversation, or enjoyable food and drink. In the common phrase 'regale someone with tales,' the emphasis is on giving the audience pleasure rather than merely delivering information.",
    studentDefinition: "To entertain someone with a great story or enjoyable treat.", satContext: "The explorer regaled the audience with accounts of her expeditions.", root: "régaler", rootMeaning: "French régaler: to entertain or feast", mnemonic: "Regale your friends with a legendary tale.", example: "Sam regaled the team with the story of his accidental half-court shot.", synonyms: ["entertain", "delight", "amuse"],
  },
  {
    id: "precipitation", word: "Precipitation", pronunciation: "prih-sip-ih-TAY-shun", partOfSpeech: "noun", difficulty: "medium", frequency: 3, exam: "sat",
    definition: "Water that falls from clouds to the ground as rain, snow, sleet, or hail. In chemistry, precipitation instead means the formation of an insoluble solid from substances dissolved in a solution; the surrounding passage tells you which meaning applies.",
    studentDefinition: "Rain or snow falling from clouds—or a solid forming in a chemical solution.", satContext: "Annual precipitation influences which plant species can survive in the region.", root: "praeceps", rootMeaning: "Latin praeceps: headlong or falling steeply", mnemonic: "Precipitation plummets from the sky.", example: "Heavy precipitation turned the soccer field into a giant splash zone.", synonyms: ["rainfall", "rain", "snowfall"],
  },
  {
    id: "supplement", word: "Supplement", pronunciation: "SUP-luh-ment", partOfSpeech: "verb", difficulty: "medium", frequency: 3, exam: "sat",
    definition: "To add something to what already exists in order to complete it, strengthen it, or make up for a shortage. Supplementing a resource does not replace the original resource; it provides extra support alongside it.",
    studentDefinition: "To add extra help, not replace what is already there.", satContext: "The researchers supplemented their interviews with archival records.", root: "supplere", rootMeaning: "Latin supplere: to fill up", mnemonic: "Supplement = supply something extra.", example: "Maya supplemented basketball practice with short strength workouts.", synonyms: ["augment", "add to", "reinforce"],
  },
  {
    id: "complicate", word: "Complicate", pronunciation: "KOM-plih-kayt", partOfSpeech: "verb", difficulty: "easy", frequency: 3, exam: "sat",
    definition: "To make something harder to understand, solve, or carry out by introducing additional factors or difficulties. A finding that complicates a theory may show that the explanation is incomplete without necessarily proving it entirely wrong.",
    studentDefinition: "To make something more difficult or less straightforward.", satContext: "The new fossil complicates the theory by revealing an unexpected combination of traits.", root: "com + plicare", rootMeaning: "Latin com: together; plicare: to fold", mnemonic: "Extra folds make the plan harder to unfold.", example: "A surprise update complicated our plan to finish the game before dinner.", synonyms: ["confound", "make harder", "entangle"],
  },
  {
    id: "overtly", word: "Overtly", pronunciation: "oh-VURT-lee", partOfSpeech: "adverb", difficulty: "medium", frequency: 3, exam: "sat",
    definition: "In an open, explicit, or readily noticeable way rather than secretly or indirectly. If a work is overtly political, its political position is clearly expressed instead of being left for the reader to infer.", studentDefinition: "Openly and clearly, without hiding it.", satContext: "The later poems were overtly political, explicitly criticizing government policies.", root: "overt", rootMeaning: "Old French overt: open", mnemonic: "Overtly puts the message out in the open.", example: "Her overtly competitive victory dance left no doubt about who won Mario Kart.", synonyms: ["openly", "explicitly", "plainly"], antonyms: ["covertly", "secretly"],
  },
  {
    id: "prudently", word: "Prudently", pronunciation: "PROO-dunt-lee", partOfSpeech: "adverb", difficulty: "medium", frequency: 3, exam: "sat",
    definition: "With careful judgment about risks and future consequences. Acting prudently means choosing a sensible course after considering what could go wrong, not simply being timid or refusing to act.", studentDefinition: "Carefully and sensibly, with the risks in mind.", satContext: "The team prudently delayed its conclusion until the measurements were repeated.", root: "prudens", rootMeaning: "Latin prudens: foreseeing or wise", mnemonic: "Prudently = plan before you plunge.", example: "Jules prudently saved game currency instead of buying the first flashy skin.", synonyms: ["wisely", "cautiously", "judiciously"],
  },
  {
    id: "cordially", word: "Cordially", pronunciation: "KOR-juh-lee", partOfSpeech: "adverb", difficulty: "medium", frequency: 3, exam: "sat",
    definition: "In a warm, friendly, and polite manner. People can treat one another cordially even when they disagree, because the word describes how they interact rather than whether their opinions match.", studentDefinition: "Warmly and politely, even if you disagree.", satContext: "The rival scholars corresponded cordially despite their conflicting interpretations.", root: "cor", rootMeaning: "Latin cor: heart", mnemonic: "Cordial kindness comes from the heart.", example: "The captains cordially shook hands before battling for the trophy.", synonyms: ["warmly", "amiably", "graciously"],
  },
  {
    id: "inadvertently", word: "Inadvertently", pronunciation: "in-ud-VUR-tunt-lee", partOfSpeech: "adverb", difficulty: "hard", frequency: 3, exam: "sat",
    definition: "Without intending to do so, often because of an oversight or a lack of attention. An inadvertent effect is accidental; it does not establish that a person acted deliberately or wanted the outcome.", studentDefinition: "By accident, not on purpose.", satContext: "The restoration inadvertently removed traces of the painting's original pigments.", root: "in + advertere", rootMeaning: "Latin in: not; advertere: to turn attention toward", mnemonic: "Not paying attention? You might do it inadvertently.", example: "I inadvertently sent my silly selfie to the class group instead of my best friend.", synonyms: ["accidentally", "unintentionally", "unwittingly"], antonyms: ["deliberately", "intentionally"],
  },
];