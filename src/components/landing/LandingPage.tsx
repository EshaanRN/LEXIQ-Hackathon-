import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Upload, RotateCcw, Check, Sparkles, GraduationCap, Flame, Star, Lock, Zap, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Nox } from "@/components/Nox";
import { openCookieSettings } from "@/components/CookieConsent";

const SAMPLES = [
  { term: "photosynthesis", category: "Biology", meaning: "How plants turn light into stored chemical energy.", example: "A leaf uses sunlight, water, and carbon dioxide to make sugar, releasing oxygen along the way." },
  { term: "tenacious", category: "Vocabulary", meaning: "Determined to keep going, even when it gets hard.", example: "The tenacious player practiced free throws every morning until the shot finally clicked." },
  { term: "opportunity cost", category: "Economics", meaning: "The value of the best alternative you give up when you choose something.", example: "If you spend an hour gaming instead of studying, that study time is your opportunity cost." },
];

const FLOATING = ["ephemeral", "mitosis", "benevolent", "catalyst", "allegory", "inertia", "candid", "osmosis", "zealous", "metaphor", "entropy", "pragmatic"];

const PATH = [
  { label: "Import notes", icon: Upload, state: "done" },
  { label: "Meet your cards", icon: Sparkles, state: "done" },
  { label: "Daily streak", icon: Flame, state: "current" },
  { label: "Quiz yourself", icon: Zap, state: "locked" },
  { label: "Test-day ready", icon: Star, state: "locked" },
] as const;

const REACTIONS = {
  idle: "Hey, I’m Knox! Tap the card and let’s learn one together.",
  flipped: "Ooh, now you know it. Did it click?",
  got: ["Nice! That one’s yours now.", "Hoo-ray! You’re on a roll.", "Sharp! Keep that streak alive."],
  again: ["No worries. Hard words take a few looks.", "That’s how learning works. We’ll see it again!"],
};

export function LandingPage() {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [streak, setStreak] = useState(0);
  const [xp, setXp] = useState(0);
  const [line, setLine] = useState(REACTIONS.idle);
  const [pop, setPop] = useState(0);
  const sample = SAMPLES[index % SAMPLES.length]!;

  function flip() {
    setFlipped(value => !value);
    if (!flipped) setLine(REACTIONS.flipped);
  }
  function next(known: boolean) {
    if (known) {
      setStreak(v => v + 1);
      setXp(v => v + 10);
      setPop(v => v + 1);
      setLine(REACTIONS.got[streak % REACTIONS.got.length]!);
    } else {
      setStreak(0);
      setLine(REACTIONS.again[index % REACTIONS.again.length]!);
    }
    setIndex(v => v + 1);
    setFlipped(false);
  }

  return (
    <main className="lexiq-home min-h-dvh overflow-x-hidden bg-background text-foreground">
      <section className="home-sky relative isolate overflow-hidden text-primary-foreground">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          {Array.from({ length: 28 }).map((_, i) => (
            <span key={i} className="home-star" style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 90}%`, animationDelay: `${(i % 7) * 0.6}s` }} />
          ))}
          {FLOATING.map((word, i) => (
            <span key={word} className="home-float-word" style={{ left: `${(i * 29 + 4) % 92}%`, top: `${(i * 41 + 8) % 85}%`, animationDelay: `${i * -2.3}s` }}>{word}</span>
          ))}
          <div className="home-hill" />
        </div>

        <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 sm:px-10">
          <Link to="/" className="font-display text-3xl font-bold tracking-tight">lexiq<span className="text-success">.</span></Link>
          <Button asChild variant="secondary" className="rounded-xl font-bold"><Link to="/auth">Sign in <ArrowRight className="size-4" /></Link></Button>
        </header>

        <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-24 pt-4 sm:px-10 lg:grid-cols-2 lg:gap-16 lg:pb-32 lg:pt-10">
          <div className="text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary-foreground/10 px-3 py-2 text-xs font-bold backdrop-blur-sm"><Sparkles className="size-3.5" /> STEP INTO YOUR STUDY WORLD</span>
            <h1 className="mt-6 font-display text-[2.8rem] font-bold leading-[1.05] tracking-tight sm:text-6xl">Every word is<br /><span className="home-glow-text">a level to beat.</span></h1>
            <p className="mx-auto mt-5 max-w-sm text-base leading-relaxed text-primary-foreground/80 lg:mx-0 sm:text-lg">Turn class notes into flashcards, build a streak, and learn with Knox by your side.</p>
            <div className="mx-auto mt-7 flex max-w-sm flex-col gap-3 lg:mx-0">
              <Button asChild size="lg" className="home-cta h-14 rounded-2xl text-base font-bold"><Link to="/auth">Start my adventure <ArrowRight className="size-5" /></Link></Button>
              <Button asChild size="lg" variant="ghost" className="h-12 rounded-2xl border-2 border-primary-foreground/25 font-bold hover:bg-primary-foreground/10 hover:text-primary-foreground"><Link to="/auth"><GraduationCap className="size-5" /> Explore ready-made flashcard sets</Link></Button>
            </div>
            <p className="mt-4 text-xs font-medium text-primary-foreground/70">100% free. Zero ads. Just learning.</p>
          </div>

          <div className="relative mx-auto w-full max-w-[420px]">
            <div className="mb-3 flex items-end justify-center gap-2">
              <Nox size={140} />
              <div aria-live="polite" key={line} className="home-bubble relative mb-6 max-w-[200px] rounded-2xl rounded-bl-none bg-card px-4 py-3 text-sm font-semibold text-card-foreground">{line}</div>
            </div>

            <div className="mb-3 flex items-center justify-between gap-3 text-sm font-bold">
              <span className="flex items-center gap-1.5 rounded-full bg-primary-foreground/10 px-3 py-1.5"><Flame className={`size-4 ${streak ? "text-success" : "opacity-60"}`} /> {streak} streak</span>
              <div className="h-3 flex-1 overflow-hidden rounded-full bg-primary-foreground/15" aria-label={`${xp} XP`}><div className="h-full rounded-full bg-success transition-[width] duration-500" style={{ width: `${Math.min(100, (xp % 50) * 2 || (xp ? 100 : 0))}%` }} /></div>
              <span key={pop} className="home-xp rounded-full bg-primary-foreground/10 px-3 py-1.5">{xp} XP</span>
            </div>

            <button type="button" onClick={flip} aria-label={flipped ? "Show the word" : "Reveal the meaning"} className="home-card-scene block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary-foreground">
              <div className={`home-card ${flipped ? "is-flipped" : ""}`}>
                <div className="home-face flex flex-col items-center justify-center bg-card p-6 text-center text-card-foreground">
                  <span className="rounded-lg bg-secondary px-3 py-1 text-xs font-bold text-primary">{sample.category}</span>
                  <h2 className="mt-4 break-words font-display text-[2rem] font-bold leading-tight">{sample.term}</h2>
                  <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground"><Wand2 className="size-4" /> Tap to flip</p>
                </div>
                <div className="home-face home-back flex flex-col justify-center bg-card p-6 text-card-foreground">
                  <span className="text-xs font-bold uppercase tracking-wide text-primary">{sample.term}</span>
                  <p className="mt-3 text-base font-semibold leading-relaxed">{sample.meaning}</p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{sample.example}</p>
                </div>
              </div>
            </button>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Button variant="secondary" disabled={!flipped} className="h-12 rounded-xl font-bold" onClick={() => next(false)}><RotateCcw className="size-4" />Still learning</Button>
              <Button disabled={!flipped} className="h-12 rounded-xl bg-success font-bold text-success-foreground hover:bg-success/90" onClick={() => next(true)}><Check className="size-4" />Got it</Button>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-16 text-center sm:px-10">
        <h2 className="font-display text-3xl font-bold sm:text-4xl">Your path to <span className="text-primary">“I know this.”</span></h2>
        <p className="mt-3 text-muted-foreground">Small steps. Real progress. Every day.</p>
        <ol className="mx-auto mt-10 flex max-w-xs flex-col items-center gap-5">
          {PATH.map(({ label, icon: Icon, state }, i) => (
            <li key={label} className="flex w-full flex-col items-center" style={{ transform: `translateX(${[0, 48, 0, -48, 0][i]}px)` }}>
              <span className={`home-node ${state}`}>{state === "locked" ? <Lock className="size-6" /> : <Icon className="size-7" />}</span>
              <span className={`mt-2 text-sm font-bold ${state === "locked" ? "text-muted-foreground" : ""}`}>{label}</span>
            </li>
          ))}
        </ol>
        <Button asChild size="lg" className="home-primary mt-10 h-14 rounded-2xl px-8 text-base font-bold"><Link to="/auth">Begin level one <ArrowRight className="size-5" /></Link></Button>
      </section>

      <footer className="mx-auto max-w-6xl border-t-2 border-border px-6 py-8 text-xs text-muted-foreground sm:px-10">
        <nav className="flex flex-wrap gap-x-5 gap-y-3"><Link to="/terms">Terms</Link><Link to="/privacy">Privacy</Link><Link to="/cookies">Cookies</Link><Link to="/trust">Trust & security</Link><Link to="/data-request">Data requests</Link><Button variant="link" size="sm" className="h-auto p-0 text-xs text-muted-foreground" onClick={openCookieSettings}>Cookie settings</Button></nav>
        <p className="mt-5">© {new Date().getFullYear()} LEXIQ · <a href="mailto:support@learnlexiq.com" className="underline">support@learnlexiq.com</a></p>
      </footer>
    </main>
  );
}
