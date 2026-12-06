import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Mic, X, Heart, Keyboard, Sparkles, CheckCircle2, XCircle, Loader2, RotateCcw, Pencil } from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { XPToast } from "@/components/XPToast";
import {
  applyMasteryScore,
  clearCheckpointSession,
  completeCheckpoint,
  loadCheckpointSession,
  pickCheckpointWords,
  saveCheckpointSession,
  setCheckpointInterval,
  useGame,
} from "@/lib/game-store";
import { gradeAnswerField, gradeCheckpointAnswer } from "@/lib/grade.functions";
import { VOCAB, type VocabWord } from "@/data/vocab";
import owlAsset from "@/assets/lexiq-owl-transparent.png.asset.json";
import { createPortal } from "react-dom";
const owlMascot = owlAsset.url;

export const Route = createFileRoute("/_authenticated/checkpoint")({
  ssr: false,
  head: () => ({ meta: [
    { title: "Vocabulary checkpoint · LEXIQ" }, { name: "description", content: "Test vocabulary recall with typing or speaking checkpoints." },
    { property: "og:title", content: "Vocabulary checkpoint · LEXIQ" }, { property: "og:description", content: "Test vocabulary recall with typing or speaking checkpoints." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: CheckpointPage,
});

const INTERVALS = [5, 10, 15, 20, 25, 50, 75, 100];
const COUNTS = [3, 5, 8, 10, 15, 20, 25];


type Mode = "typing" | "speaking";
type Phase = "intro" | "test" | "results";

interface Scored {
  word: VocabWord;
  pronunciationScore: number;
  definitionScore: number;
  contextScore: number;
  totalScore: number;
  feedback: string;
}

interface SavedSession {
  mode: Mode;
  count: number;
  phase: Phase;
  queueIds: string[];
  idx: number;
  results: Scored[];
  inProgress?: {
    pron: string;
    def: string;
    sent: string;
  };
}

function CheckpointPage() {
  const g = useGame();
  const [mode, setMode] = useState<Mode>("typing");
  const [count, setCount] = useState(5);
  const [phase, setPhase] = useState<Phase>("intro");
  const [queue, setQueue] = useState<VocabWord[]>([]);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<Scored[]>([]);
  const [lastScored, setLastScored] = useState<Scored | null>(null);
  const [levelBefore, setLevelBefore] = useState(g.level);
  const [restoreOffer, setRestoreOffer] = useState<SavedSession | null>(null);
  const [initialAnswers, setInitialAnswers] = useState<{ pron: string; def: string; sent: string } | null>(null);

  // Detect a saved-in-progress session on mount and offer to resume.
  useEffect(() => {
    const saved = loadCheckpointSession<SavedSession>();
    if (saved && saved.phase === "test" && saved.queueIds.length > 0 && saved.idx < saved.queueIds.length) {
      setRestoreOffer(saved);
    }
  }, []);

  // Persist whenever in test phase so an accidental exit can be resumed exactly.
  useEffect(() => {
    if (phase === "test") {
      saveCheckpointSession({
        mode, count, phase,
        queueIds: queue.map((w) => w.id),
        idx, results,
      } satisfies SavedSession);
    }
    if (phase === "results") {
      clearCheckpointSession();
    }
  }, [phase, mode, count, queue, idx, results]);

  function resume(saved: SavedSession) {
    const restored = saved.queueIds
      .map((id) => VOCAB.find((w) => w.id === id))
      .filter((w): w is VocabWord => !!w);
    if (restored.length === 0) {
      clearCheckpointSession();
      setRestoreOffer(null);
      return;
    }
    setLevelBefore(g.level);
    setMode(saved.mode);
    setCount(saved.count);
    setQueue(restored);
    setIdx(Math.min(saved.idx, restored.length - 1));
    setResults(saved.results);
    setInitialAnswers(saved.inProgress ?? null);
    setPhase("test");
    setRestoreOffer(null);
  }

  function discardSaved() {
    clearCheckpointSession();
    setRestoreOffer(null);
  }

  function start() {
    const words = pickCheckpointWords(count);
    if (words.length === 0) return;
    setLevelBefore(g.level);
    if (typeof Notification !== "undefined" && Notification.permission === "default") void Notification.requestPermission().catch(() => {});
    setQueue(words);
    setIdx(0);
    setResults([]);
    setLastScored(null);
    setInitialAnswers(null);
    setPhase("test");
  }

  function handleScored(s: Scored) {
    applyMasteryScore(s.word.id, s.totalScore);
    setResults((prev) => [...prev, s]);
    setLastScored(s);
    setInitialAnswers(null);
  }

  function advance() {
    const next = results;
    if (idx + 1 >= queue.length) {
      const perfect = next.every((r) => r.totalScore >= 95);
      const scoreMap: Record<string, number> = {};
      next.forEach((r) => (scoreMap[r.word.id] = r.totalScore));
      completeCheckpoint(scoreMap, perfect);
      setPhase("results");
    } else {
      setIdx((i) => i + 1);
    }
    setLastScored(null);
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5 pt-6 pb-24">
      <div className="flex items-center gap-3">
        <Link
          to="/app"
          aria-label="Back to app"
          className="grid h-9 w-9 place-items-center rounded-full bg-surface-2 ring-1 ring-border"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="font-display text-xl font-bold">Test yourself</h1>
      </div>

      {restoreOffer && phase === "intro" && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-primary/50 bg-primary/10 p-3">
          <RotateCcw className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" />
          <div className="flex-1">
            <p className="text-sm font-semibold">Resume your checkpoint?</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {restoreOffer.queueIds.length} words · on word {restoreOffer.idx + 1}. Nothing has been changed.
            </p>
            <div className="mt-2 flex gap-2">
              <button onClick={() => resume(restoreOffer)} className="rounded-full bg-primary px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-primary-foreground">
                Resume
              </button>
              <button onClick={discardSaved} className="rounded-full bg-surface-2 px-4 py-1.5 text-xs font-bold uppercase tracking-widest ring-1 ring-border">
                Start fresh
              </button>
            </div>
          </div>
        </div>
      )}

      {phase === "intro" && (
        <div className="mt-6 space-y-6">
          <div className="rounded-2xl bg-card p-5 ring-1 ring-border">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Progress to next prompt</p>
            {(() => {
              const since = Math.max(0, g.wordsLearnedTotal - g.wordsAtLastCheckpoint);
              const pct = Math.min(100, (since / Math.max(1, g.checkpointInterval)) * 100);
              return (
                <>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full bg-gradient-to-r from-primary to-accent" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {since} / {g.checkpointInterval} new words learned since last checkpoint
                  </p>
                </>
              );
            })()}
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Pick a mode</p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <ModeCard active={mode === "typing"} onClick={() => setMode("typing")} icon={<Keyboard className="h-5 w-5" />} title="Quiet mode" desc="Type each answer. Great for libraries." />
              <ModeCard active={mode === "speaking"} onClick={() => setMode("speaking")} icon={<Mic className="h-5 w-5" />} title="Speak & type" desc="Say the word out loud, then speak or type the meaning and a sentence." />
            </div>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Words per checkpoint</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {COUNTS.map((n) => {
                const available = pickCheckpointWords(n).length;
                const disabled = available === 0;
                return (
                  <button key={n} onClick={() => setCount(n)} disabled={disabled}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 disabled:opacity-30 ${count === n ? "bg-primary text-primary-foreground ring-primary" : "bg-surface-2 ring-border"}`}>
                    {n}
                  </button>
                );
              })}
            </div>
            <p className="mt-1 text-[10px] text-muted-foreground">We'll quiz the {Math.min(count, pickCheckpointWords(count).length)} words you most recently learned.</p>
          </div>


          <div>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">Prompt me every…</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {INTERVALS.map((n) => (
                <button key={n} type="button" onClick={() => setCheckpointInterval(n)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition active:scale-95 ${g.checkpointInterval === n ? "bg-primary text-primary-foreground ring-primary" : "bg-surface-2 ring-border hover:bg-surface-3"}`}>
                  {n} words
                </button>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-muted-foreground">Currently: every <span className="font-bold text-foreground">{g.checkpointInterval}</span> words</p>
          </div>

          <button onClick={start}
            disabled={pickCheckpointWords(count).length === 0}
            className="duo-btn duo-green h-14 w-full rounded-2xl font-display text-base font-bold uppercase tracking-widest disabled:opacity-40">
            Start lesson
          </button>
          {pickCheckpointWords(count).length === 0 && (
            <p className="text-center text-xs text-muted-foreground">Learn a few words first, then come back!</p>
          )}

          <div className="pt-2">
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground">More ways to test yourself</p>
            <div className="mt-2 space-y-2">
              <StudyToolCard
                to="/custom-test"
                icon={<Pencil className="h-4 w-4 text-primary" />}
                title="Custom Test"
                desc="Build a quiz from your own word list."
              />
              <StudyToolCard
                to="/sat-practice"
                icon={<Sparkles className="h-4 w-4 text-gold" />}
                title="Adaptive SAT Practice"
                desc="AI SAT questions on words you struggle with."
              />
            </div>
          </div>
        </div>
      )}

      {phase === "test" && createPortal(
        <div className="fixed inset-0 z-[60] flex flex-col bg-background">
          <div className="mx-auto flex w-full max-w-xl items-center gap-4 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-2">
            <button type="button" aria-label="Quit lesson" onClick={() => { const saved = loadCheckpointSession<SavedSession>(); setPhase("intro"); if (saved) setRestoreOffer(saved); }}
              className="grid size-9 place-items-center rounded-full text-muted-foreground hover:bg-secondary"><X className="h-6 w-6" /></button>
            <div className="h-4 flex-1 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuemin={0} aria-valuemax={queue.length} aria-valuenow={idx + (lastScored ? 1 : 0)}>
              <div className="duo-progress h-full rounded-full bg-success transition-[width] duration-500" style={{ width: `${((idx + (lastScored ? 1 : 0)) / Math.max(1, queue.length)) * 100}%` }} />
            </div>
            <span className="flex items-center gap-1 font-display font-bold text-danger"><Heart className="h-5 w-5 fill-current" />{Math.max(0, 5 - results.filter(r => r.totalScore < 76).length)}</span>
          </div>
      {phase === "test" && queue[idx] && !lastScored && (
            <CheckpointQuestion
              key={queue[idx].id}
              word={queue[idx]}
              mode={mode}
              index={idx}
              total={queue.length}
              initial={initialAnswers ?? undefined}
              onProgress={(p) => {
                saveCheckpointSession({
                  mode, count, phase: "test",
                  queueIds: queue.map((w) => w.id),
                  idx, results,
                  inProgress: p,
                } satisfies SavedSession);
              }}
              onScored={handleScored}
              onSkip={() => {
                // Skip = mark as not learned and move on so user never gets stuck.
                handleScored({
                  word: queue[idx],
                  pronunciationScore: 0,
                  definitionScore: 0,
                  contextScore: 0,
                  totalScore: 0,
                  feedback: "Skipped — we'll show this word again soon.",
                });
              }}
            />
      )}

              {phase === "test" && lastScored && (
            <QuestionFeedback
              scored={lastScored}
              isLast={idx + 1 >= queue.length}
              onNext={advance}
            />
      )}
        </div>,
        document.body,
      )}

      {phase === "results" && <CheckpointResults results={results} levelBefore={levelBefore} onDone={() => setPhase("intro")} />}

      <XPToast />
    </main>
  );
}

function ModeCard({ active, onClick, icon, title, desc }: { active: boolean; onClick: () => void; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <button onClick={onClick}
      className={`rounded-2xl p-4 text-left ring-1 ${active ? "bg-primary/15 ring-primary glow-primary" : "bg-surface-2 ring-border"}`}>
      <div className="flex items-center gap-2 font-display text-base font-bold">{icon}{title}</div>
      <p className="mt-1 text-[11px] text-muted-foreground">{desc}</p>
    </button>
  );
}

function StudyToolCard({ to, icon, title, desc }: { to: "/custom-test" | "/sat-practice"; icon: React.ReactNode; title: string; desc: string }) {
  return (
    <Link to={to} className="flex items-center justify-between rounded-2xl bg-card p-4 ring-1 ring-border transition hover:border-primary">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-display text-base font-bold">{title}</span>
        </div>
        <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
      </div>
      <span className="ml-3 flex-shrink-0">{icon}</span>
    </Link>
  );
}

interface FieldFeedback { score: number; correct: boolean; feedback: string; loading?: boolean }

function CheckpointQuestion({ word, mode, index, total, initial, onProgress, onScored, onSkip }: {
  word: VocabWord;
  mode: Mode;
  index: number;
  total: number;
  initial?: { pron: string; def: string; sent: string };
  onProgress: (p: { pron: string; def: string; sent: string }) => void;
  onScored: (s: Scored) => void;
  onSkip: () => void;
}) {
  const grade = useServerFn(gradeCheckpointAnswer);
  const gradeField = useServerFn(gradeAnswerField);
  const [pronunciationTranscript, setPron] = useState(initial?.pron ?? "");
  const [definition, setDef] = useState(initial?.def ?? "");
  const [sentence, setSent] = useState(initial?.sent ?? "");
  const [listening, setListening] = useState<null | "pron" | "def" | "sent">(null);
  const [grading, setGrading] = useState(false);
  const [pronFb, setPronFb] = useState<FieldFeedback | null>(null);
  const [defFb, setDefFb] = useState<FieldFeedback | null>(null);
  const [sentFb, setSentFb] = useState<FieldFeedback | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [forceTyping, setForceTyping] = useState(false);
  const recRef = useRef<{ stop: () => void; abort?: () => void } | null>(null);
  const watchdogRef = useRef<number | null>(null);

  const Recognition: typeof window extends { SpeechRecognition: infer T } ? T : unknown =
    typeof window !== "undefined" ? ((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition) : undefined;
  const speechSupported = typeof window !== "undefined" && !!Recognition && !forceTyping;

  // Save in-progress answers on every change so a refresh restores them exactly.
  const progressRef = useRef({ pron: pronunciationTranscript, def: definition, sent: sentence });
  useEffect(() => {
    progressRef.current = { pron: pronunciationTranscript, def: definition, sent: sentence };
    onProgress(progressRef.current);
  }, [pronunciationTranscript, definition, sentence]); // eslint-disable-line react-hooks/exhaustive-deps

  // Cleanup any in-flight recognition / watchdog when unmounting or word changes.
  useEffect(() => {
    return () => {
      if (watchdogRef.current) window.clearTimeout(watchdogRef.current);
      try { recRef.current?.stop(); } catch { /* noop */ }
      recRef.current = null;
    };
  }, []);

  async function checkField(field: "pronunciation" | "definition" | "sentence", answer: string) {
    if (!answer.trim()) return;
    const setter = field === "pronunciation" ? setPronFb : field === "definition" ? setDefFb : setSentFb;
    setter({ score: 0, correct: false, feedback: "", loading: true });
    try {
      const fb = await gradeField({ data: {
        word: word.word,
        definition: word.studentDefinition,
        partOfSpeech: word.partOfSpeech,
        field, answer,
      }});
      setter({ ...fb, loading: false });
      playFeedbackTone(fb.correct);
    } catch {
      setter(null);
    }
  }

  function clearWatchdog() {
    if (watchdogRef.current) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
  }

  async function listen(target: "pron" | "def" | "sent") {
    if (!Recognition) {
      setVoiceError("Voice input isn't supported on this browser. Type your answer instead.");
      return;
    }
    setVoiceError(null);

    // Pre-flight mic permission on mobile so we get a clear error instead of
    // silent recognition that never fires onresult.
    try {
      if (typeof navigator !== "undefined" && navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Release immediately; SpeechRecognition opens its own stream.
        stream.getTracks().forEach((t) => t.stop());
      }
    } catch (err) {
      const name = (err as { name?: string })?.name ?? "";
      if (name === "NotAllowedError" || name === "SecurityError") {
        setVoiceError("Microphone blocked. Allow mic access in your browser settings, or type your answer.");
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        setVoiceError("No microphone found. Type your answer instead.");
      } else {
        setVoiceError("Couldn't access the microphone. Type your answer instead.");
      }
      return;
    }

    const R = Recognition as unknown as { new (): {
      lang: string; interimResults: boolean; continuous: boolean; maxAlternatives?: number;
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onend: (() => void) | null;
      onerror: ((e: { error?: string; message?: string }) => void) | null;
      onaudiostart?: (() => void) | null;
      onspeechend?: (() => void) | null;
      start: () => void; stop: () => void; abort?: () => void;
    } };

    let rec: InstanceType<typeof R>;
    try {
      rec = new R();
    } catch {
      setVoiceError("Voice input failed to start. Type your answer instead.");
      return;
    }
    rec.lang = "en-US";
    rec.interimResults = false;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    recRef.current = rec;
    setListening(target);
    let captured = "";
    let ended = false;

    const finish = () => {
      if (ended) return;
      ended = true;
      clearWatchdog();
      setListening(null);
      recRef.current = null;
      if (mode === "speaking" && captured) {
        const map = { pron: "pronunciation", def: "definition", sent: "sentence" } as const;
        checkField(map[target], captured);
      } else if (!captured) {
        setVoiceError("We didn't catch that. Try again or type your answer.");
      }
    };

    rec.onresult = (e) => {
      const t = Array.from(e.results).map((r) => r[0].transcript).join(" ").trim();
      captured = t;
      if (target === "pron") { setPron(t); setPronFb(null); }
      if (target === "def") { setDef(t); setDefFb(null); }
      if (target === "sent") { setSent(t); setSentFb(null); }
    };
    rec.onerror = (e) => {
      const code = e?.error ?? "";
      if (code === "not-allowed" || code === "service-not-allowed") {
        setVoiceError("Microphone permission denied. Allow mic access or type your answer.");
      } else if (code === "no-speech") {
        setVoiceError("We didn't hear anything. Try again or type your answer.");
      } else if (code === "audio-capture") {
        setVoiceError("No microphone detected. Type your answer instead.");
      } else if (code === "network") {
        setVoiceError("Network issue with speech recognition. Try again or type your answer.");
      } else if (code === "aborted") {
        // user-cancelled, no error
      } else if (code) {
        setVoiceError("Voice input had a problem. Try again or type your answer.");
      }
      finish();
    };
    rec.onend = () => finish();

    // Watchdog: if nothing happens within 8s, stop and surface a fallback.
    clearWatchdog();
    watchdogRef.current = window.setTimeout(() => {
      try { rec.stop(); } catch { /* noop */ }
      // If stop didn't trigger onend quickly, force-finish.
      window.setTimeout(() => finish(), 500);
    }, 8000);

    try {
      rec.start();
    } catch (err) {
      // Some browsers throw if start() is called twice in quick succession.
      const msg = (err as { message?: string })?.message ?? "";
      setVoiceError(msg.includes("already") ? "Already listening — please wait a moment." : "Voice input failed to start. Type your answer instead.");
      finish();
    }
  }

  function cancelListening() {
    try { recRef.current?.stop(); } catch { /* noop */ }
    clearWatchdog();
    setListening(null);
  }


  async function submit() {
    setGrading(true);
    try {
      const out = await grade({ data: {
        word: word.word,
        definition: word.studentDefinition,
        partOfSpeech: word.partOfSpeech,
        mode,
        pronunciationTranscript: pronunciationTranscript || undefined,
        definitionAnswer: definition,
        sentenceAnswer: sentence,
      }});
      onScored({ word, ...out });
    } finally {
      setGrading(false);
    }
  }

  const steps: Array<"pron" | "def" | "sent"> = mode === "speaking" ? ["pron", "def", "sent"] : ["def", "sent"];
  const [stepIdx, setStepIdx] = useState(0);
  const step = steps[stepIdx]!;
  const value = step === "pron" ? pronunciationTranscript : step === "def" ? definition : sentence;
  const ready = step === "pron" ? value.trim().length > 0 : step === "def" ? value.trim().length > 3 : value.trim().length > 5;
  const isLastStep = stepIdx === steps.length - 1;
  const [typingOpen, setTypingOpen] = useState(!speechSupported);

  function setValue(v: string) {
    if (step === "pron") { setPron(v); setPronFb(null); }
    else if (step === "def") { setDef(v); setDefFb(null); }
    else { setSent(v); setSentFb(null); }
  }
  function continueStep() {
    if (!ready || grading) return;
    cancelListening();
    if (isLastStep) { void submit(); return; }
    setStepIdx(i => i + 1);
    setVoiceError(null);
    setTypingOpen(!speechSupported);
  }

  const prompt = step === "pron"
    ? { title: "Say this word", bubble: word.word, hint: `${word.pronunciation} · ${word.partOfSpeech}` }
    : step === "def"
      ? { title: "What does this mean?", bubble: word.word, hint: "Explain it in your own words." }
      : { title: "Use it in a sentence", bubble: word.word, hint: "Show you know what it means." };
  const isListening = listening === step;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col overflow-y-auto px-5 pt-6">
        <p className="text-[11px] font-bold uppercase tracking-widest text-primary">Word {index + 1} of {total} · step {stepIdx + 1} of {steps.length}</p>
        <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">{prompt.title}</h2>

        <div className="mt-6 flex items-end gap-3">
          <LexiqMascot listening={isListening} />
          <div className="relative mb-3 rounded-2xl border-2 border-border bg-card px-4 py-3">
            <span aria-hidden className="absolute -left-2 bottom-4 h-3.5 w-3.5 rotate-45 border-b-2 border-l-2 border-border bg-card" />
            <p className="font-display text-2xl font-bold">{prompt.bubble}</p>
            <p className="text-xs text-muted-foreground">{prompt.hint}</p>
          </div>
        </div>

        <div className="mt-8">
          {speechSupported && !typingOpen ? (
            <button type="button" onClick={isListening ? cancelListening : () => listen(step)}
              className={`duo-btn flex h-24 w-full items-center justify-center gap-3 rounded-2xl border-2 font-display text-base font-bold uppercase tracking-widest transition active:translate-y-1 ${isListening ? "border-primary bg-primary/10 text-primary" : "border-border bg-card text-primary"}`}>
              {isListening ? <span className="flex items-end gap-1" aria-hidden>{[0,1,2,3,4].map(i => <span key={i} className="duo-wave w-1.5 rounded-full bg-primary" style={{ animationDelay: `${i * 0.12}s` }} />)}</span> : <Mic className="h-7 w-7" />}
              {isListening ? "Listening… tap to stop" : "Tap to speak"}
            </button>
          ) : (
            <div className="relative">
              <textarea autoFocus value={value} onChange={e => setValue(e.target.value)}
                onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); continueStep(); } }}
                rows={step === "pron" ? 1 : 3}
                placeholder={step === "pron" ? `Type "${word.word}"` : step === "def" ? "Type the meaning…" : "Type your sentence…"}
                className="w-full resize-none rounded-2xl border-2 border-border bg-card px-4 py-3 pr-14 text-base focus:border-primary focus:outline-none" />
              {speechSupported && (
                <button type="button" aria-label={isListening ? "Stop listening" : "Speak your answer"} onClick={isListening ? cancelListening : () => listen(step)}
                  className={`absolute right-3 top-3 grid size-9 place-items-center rounded-full ${isListening ? "bg-primary text-primary-foreground animate-pulse" : "bg-secondary text-primary"}`}><Mic className="h-4 w-4" /></button>
              )}
            </div>
          )}

          {value && !typingOpen && <p className="mt-3 rounded-xl bg-secondary px-4 py-2 text-sm">“{value}”</p>}
          {voiceError && <p className="mt-3 text-sm font-semibold text-danger">{voiceError}</p>}

          <button type="button" onClick={() => { cancelListening(); setTypingOpen(o => !o); if (!speechSupported) setForceTyping(true); }}
            className="mt-5 flex w-full items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground">
            {typingOpen ? (speechSupported ? <><Mic className="h-4 w-4" /> Use my voice instead</> : null) : <><Keyboard className="h-4 w-4" /> Can't speak now? Type instead</>}
          </button>
        </div>
      </div>

      <div className="border-t-2 border-border bg-background px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex w-full max-w-xl gap-3">
          <button type="button" onClick={() => { cancelListening(); onSkip(); }}
            className="duo-btn h-12 flex-1 rounded-2xl border-2 border-border bg-card font-display text-sm font-bold uppercase tracking-widest text-muted-foreground">Skip</button>
          <button type="button" onClick={continueStep} disabled={!ready || grading}
            className="duo-btn duo-green h-12 flex-[2] rounded-2xl font-display text-sm font-bold uppercase tracking-widest disabled:opacity-40">
            {grading ? <><Loader2 className="mr-2 inline h-4 w-4 animate-spin" />Checking…</> : isLastStep ? "Check" : "Continue"}
          </button>
        </div>
      </div>
    </div>
  );
}

function DuoSpeakingHeader({ word, listening, transcript, supported, onSpeak, onCancel, feedback, voiceError, onUseTyping }: {
  word: VocabWord;
  listening: boolean;
  transcript: string;
  supported: boolean;
  onSpeak: () => void;
  onCancel: () => void;
  feedback: FieldFeedback | null;
  voiceError: string | null;
  onUseTyping: () => void;
}) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5">
      <div className="flex items-end gap-3">
        <LexiqMascot listening={listening} />
        <div className="relative mb-1 flex-1 rounded-2xl rounded-bl-sm bg-surface-2 px-4 py-3 ring-1 ring-border">
          <span className="absolute -left-1.5 bottom-2 h-3 w-3 rotate-45 bg-surface-2 ring-1 ring-border" style={{ clipPath: "polygon(0 100%, 100% 100%, 100% 0)" }} />
          <p className="text-[10px] uppercase tracking-widest text-primary">Tap the mic and say</p>
          <p className="mt-0.5 font-display text-2xl font-bold">{word.word}</p>
          <p className="text-[11px] text-muted-foreground">{word.pronunciation} · {word.partOfSpeech}</p>
        </div>
      </div>

      {!supported ? (
        <div className="mt-4 space-y-2">
          <p className="text-xs text-danger">Speech recognition isn't supported on this browser.</p>
          <button onClick={onUseTyping} className="rounded-full bg-primary px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-primary-foreground">
            Type the answer instead
          </button>
        </div>
      ) : (
        <div className="mt-5 flex flex-col items-center">
          <button onClick={listening ? onCancel : onSpeak}
            aria-label={listening ? "Stop listening" : "Tap to speak"}
            className={`relative grid h-20 w-20 place-items-center rounded-full text-primary-foreground transition active:scale-95 ${
              listening
                ? "bg-danger animate-pulse ring-4 ring-danger/30"
                : "bg-primary glow-primary hover:scale-105 ring-4 ring-primary/20"
            }`}>
            {listening && <span className="absolute inset-0 animate-ping rounded-full bg-danger/40" />}
            <Mic className="relative h-9 w-9" />
          </button>
          <p className="mt-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
            {listening ? "Listening… tap to stop" : "Tap to speak"}
          </p>
          {transcript && (
            <p className="mt-2 max-w-xs truncate text-center text-xs italic text-muted-foreground">"{transcript}"</p>
          )}
          {feedback && <InlineFeedback fb={feedback} />}

          {voiceError && (
            <div className="mt-3 w-full max-w-sm rounded-2xl border border-danger/40 bg-danger/10 p-3 text-center">
              <p className="text-[11px] text-danger">{voiceError}</p>
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                <button onClick={onSpeak} className="rounded-full bg-primary px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-primary-foreground">
                  Retry
                </button>
                <button onClick={onUseTyping} className="rounded-full bg-surface-2 px-3 py-1 text-[10px] font-bold uppercase tracking-widest ring-1 ring-border">
                  Type instead
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function InlineFeedback({ fb }: { fb: FieldFeedback }) {
  if (fb.loading) {
    return <p className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" />Checking…</p>;
  }
  return (
    <div className={`mt-2 flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${fb.correct ? "bg-success/15 text-success" : "bg-danger/15 text-danger"}`}>
      {fb.correct ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
      <span>{fb.correct ? "Correct" : "Not quite"} · {fb.score}</span>
      <span className="hidden text-muted-foreground sm:inline">— {fb.feedback}</span>
    </div>
  );
}

function LexiqMascot({ listening, mood = "idle" }: { listening: boolean; mood?: "idle" | "happy" | "sad" }) {
  return (
    <div className={`relative h-24 w-24 shrink-0 select-none ${mood === "happy" ? "knox-hop" : mood === "sad" ? "knox-shake" : listening ? "knox-listen" : ""}`}>
      <span aria-hidden className={`absolute inset-1 -z-10 rounded-full blur-2xl ${listening ? "bg-primary/60" : mood === "happy" ? "bg-success/50" : "bg-primary/30"}`} />
      <img src={owlMascot} alt="Knox the owl" width={96} height={96} className="h-full w-full object-contain" draggable={false} />
    </div>
  );
}

function Block({ title, children, feedback }: { title: string; children: React.ReactNode; feedback?: FieldFeedback | null }) {
  return (
    <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-primary">{title}</p>
        {feedback && <InlineFeedback fb={feedback} />}
      </div>
      {children}
    </div>
  );
}

function playFeedbackTone(correct: boolean) {
  if (typeof window === "undefined") return;
  try {
    const Ctx = (window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext);
    if (!Ctx) return;
    const ctx = new Ctx();
    const now = ctx.currentTime;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.0001, now);
    if (correct) {
      [880, 1320].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, now + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.25, now + i * 0.08 + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.35);
        osc.connect(g).connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.4);
      });
    } else {
      const osc = ctx.createOscillator();
      osc.type = "square";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.linearRampToValueAtTime(110, now + 0.35);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.2, now + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    }
    setTimeout(() => ctx.close().catch(() => {}), 800);
  } catch {
    /* ignore audio errors */
  }
}

function QuestionFeedback({ scored, isLast, onNext }: { scored: Scored; isLast: boolean; onNext: () => void }) {
  const correct = scored.totalScore >= 76;
  useEffect(() => { playFeedbackTone(correct); }, [correct]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Enter") onNext(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onNext]);
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-5 text-center">
        <LexiqMascot listening={false} mood={correct ? "happy" : "sad"} />
        {correct && <p className="knox-xp mt-2 font-display text-lg font-bold text-gold">+{Math.round(scored.totalScore / 10)} XP</p>}
        <h2 className="mt-4 font-display text-4xl font-bold">{scored.word.word}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{scored.word.pronunciation} · {scored.word.partOfSpeech}</p>
        <p className="mt-4 max-w-sm text-sm">{scored.word.studentDefinition}</p>
      </div>
      <div className={`animate-in slide-in-from-bottom duration-300 px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] ${correct ? "bg-success/15" : "bg-danger/15"}`}>
        <div className="mx-auto w-full max-w-xl">
          <div className={`flex items-center gap-2 font-display text-xl font-bold ${correct ? "text-success" : "text-danger"}`}>
            {correct ? <CheckCircle2 className="h-7 w-7" /> : <XCircle className="h-7 w-7" />}
            {correct ? ["Amazing!", "Nicely done!", "You got it!"][scored.word.word.length % 3] : "Not quite — keep going!"}
            <span className="ml-auto tabular-nums">{scored.totalScore}</span>
          </div>
          <p className="mt-2 text-sm">{scored.feedback}</p>
          <p className="mt-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Say {scored.pronunciationScore} · Meaning {scored.definitionScore} · Sentence {scored.contextScore}</p>
          <button onClick={onNext} className={`duo-btn mt-4 h-12 w-full rounded-2xl font-display text-sm font-bold uppercase tracking-widest ${correct ? "duo-green" : "duo-red"}`}>
            {isLast ? "Finish" : "Continue"}
          </button>
        </div>
      </div>
    </div>
  );
}

function CheckpointResults({ results, onDone, levelBefore }: { results: Scored[]; onDone: () => void; levelBefore: number }) {
  const g = useGame();
  const leveledUp = g.level > levelBefore;
  useEffect(() => {
    playFeedbackTone(true);
    if (leveledUp && typeof Notification !== "undefined" && Notification.permission === "granted") {
      try { new Notification("Level up! 🎉", { body: `You reached level ${g.level} on LEXIQ. Keep going!` }); } catch { /* ignore */ }
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const avg = useMemo(() => Math.round(results.reduce((s, r) => s + r.totalScore, 0) / Math.max(1, results.length)), [results]);
  const perfect = avg >= 95;
  const right = results.filter(r => r.totalScore >= 76).length;
  return (
    <div className="mt-6 space-y-6 text-center">
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0">{Array.from({ length: 30 }).map((_, i) => <span key={i} className="duo-confetti" style={{ left: `${(i * 37) % 100}%`, animationDelay: `${(i % 10) * 0.08}s`, background: ["var(--success)", "var(--primary)", "var(--gold)", "var(--accent)"][i % 4] }} />)}</div>
      <div className="flex justify-center"><LexiqMascot listening={false} mood="happy" /></div>
      <h2 className="font-display text-3xl font-bold text-success">{perfect ? "Perfect lesson!" : "Lesson complete!"}</h2>
      {leveledUp && (
        <div role="status" className="duo-levelup mx-auto flex max-w-xs items-center gap-3 rounded-2xl border-2 border-gold bg-card p-4 text-left">
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-gold font-display text-2xl font-bold text-background">{g.level}</span>
          <div><p className="font-display text-lg font-bold text-gold">Level up!</p><p className="text-sm text-muted-foreground">You reached level {g.level}. +{(g.level - levelBefore) * 100} coins</p></div>
        </div>
      )}
      <div className="grid grid-cols-3 gap-3">
        {[{ label: "Total XP", value: perfect ? 250 : 100, cls: "border-gold text-gold" }, { label: "Score", value: `${avg}%`, cls: "border-success text-success" }, { label: "Correct", value: `${right}/${results.length}`, cls: "border-primary text-primary" }].map(t => (
          <div key={t.label} className={`overflow-hidden rounded-2xl border-2 ${t.cls}`}>
            <p className="bg-current/0 py-1 text-[10px] font-bold uppercase tracking-widest">{t.label}</p>
            <p className="bg-card py-3 font-display text-xl font-bold text-foreground">{t.value}</p>
          </div>
        ))}
      </div>
      <div className="space-y-2 text-left">
        {results.map((r) => (
          <div key={r.word.id} className="flex items-start gap-3 rounded-2xl border-2 border-border bg-card p-3">
            {r.totalScore >= 76 ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-danger" />}
            <div className="min-w-0 flex-1"><p className="font-display font-bold">{r.word.word} <span className="text-sm text-muted-foreground tabular-nums">· {r.totalScore}</span></p><p className="mt-0.5 text-xs text-muted-foreground">{r.feedback}</p></div>
          </div>
        ))}
      </div>
      <button onClick={onDone} className="duo-btn duo-green h-12 w-full rounded-2xl font-display text-sm font-bold uppercase tracking-widest">Continue</button>
    </div>
  );
}
