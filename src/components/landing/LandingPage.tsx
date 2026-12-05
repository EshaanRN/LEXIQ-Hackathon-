import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Upload, RotateCcw, Check, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Nox } from "@/components/Nox";
import { openCookieSettings } from "@/components/CookieConsent";

const SAMPLES = [
  { term: "photosynthesis", category: "Biology", meaning: "How plants turn light into stored chemical energy.", example: "A leaf uses sunlight, water, and carbon dioxide to make sugar, releasing oxygen along the way." },
  { term: "tenacious", category: "Vocabulary", meaning: "Determined to keep going, even when it gets hard.", example: "The tenacious player practiced free throws every morning until the shot finally clicked." },
  { term: "opportunity cost", category: "Economics", meaning: "The value of the best alternative you give up when you choose something.", example: "If you spend an hour gaming instead of studying, that study time is your opportunity cost." },
];

export function LandingPage() {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [wins, setWins] = useState(0);
  const sample = SAMPLES[index % SAMPLES.length];
  function next(known: boolean) { if (known) setWins(value => value + 1); setIndex(value => value + 1); setFlipped(false); }
  return <main className="min-h-dvh">
    <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5 sm:px-8"><Link to="/" className="font-display text-2xl font-bold">LEXIQ<span className="text-primary">.</span></Link><Button asChild variant="ghost"><Link to="/auth">Sign in<ArrowRight /></Link></Button></header>
    <section className="mx-auto max-w-4xl px-5 pb-10 pt-3 text-center sm:pt-8">
      <div className="flex justify-center"><Nox size={90} mood={wins ? "happy" : "idle"} playful /></div>
      <p className="mt-3 text-xs font-semibold uppercase text-success">Your classes. Your terms. Your pace.</p>
      <h1 className="mt-3 font-display text-4xl font-bold leading-tight sm:text-5xl">LEXIQ flashcards</h1>
      <p className="mx-auto mt-3 max-w-lg text-base leading-relaxed text-muted-foreground">Turn class notes into words you remember.<br />A little curiosity goes a long way.</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3"><Button asChild size="lg" className="h-12"><Link to="/auth"><Upload />Create my list</Link></Button><Button asChild variant="secondary" size="lg" className="h-12"><Link to="/auth"><BookOpen />Explore SAT & ACT</Link></Button></div>
      <p className="mt-3 text-xs text-muted-foreground">Free to study. No ads. No upgrades.</p>
      <div className="mx-auto mt-7 max-w-md text-left">
        <section aria-live="polite" className="flex min-h-[230px] flex-col justify-center rounded-lg border border-border bg-card px-6 py-5"><div className="flex items-center justify-between text-xs font-semibold"><span className="text-gold">{sample.category}</span><span className="text-muted-foreground">{index % SAMPLES.length + 1} / {SAMPLES.length}</span></div><h2 className="mt-4 break-words font-display text-2xl font-bold">{sample.term}</h2>{flipped && <div className="mt-4"><p className="text-sm font-semibold">{sample.meaning}</p><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{sample.example}</p></div>}</section>
        {!flipped ? <Button className="mt-3 h-11 w-full" onClick={() => setFlipped(true)}>Reveal meaning</Button> : <div className="mt-3 grid grid-cols-2 gap-3"><Button variant="secondary" className="h-11" onClick={() => next(false)}><RotateCcw />Still learning</Button><Button className="h-11" onClick={() => next(true)}><Check />Got it</Button></div>}
      </div>
    </section>
    <section className="border-y border-border"><div className="mx-auto grid max-w-5xl gap-6 px-5 py-8 sm:grid-cols-3 sm:px-8">{[
      ["01", "Bring your words", "Import a document, paste class notes, or write your own cards."],
      ["02", "Make them yours", "Clear meanings, memorable examples, and helpful memory tips."],
      ["03", "Keep them close", "Study your lists across devices. SAT and ACT collections are built in."],
    ].map(([number, title, copy]) => <div key={number}><span className="font-display text-sm font-bold text-primary">{number}</span><h2 className="mt-2 font-display text-lg font-bold">{title}</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy}</p></div>)}</div></section>
    <footer className="mx-auto max-w-5xl px-5 py-7 text-xs text-muted-foreground"><nav className="flex flex-wrap gap-x-5 gap-y-3"><Link to="/terms">Terms</Link><Link to="/privacy">Privacy</Link><Link to="/cookies">Cookies</Link><Link to="/trust">Trust & security</Link><Link to="/data-request">Data requests</Link><Button variant="link" size="sm" className="h-auto p-0 text-xs text-muted-foreground" onClick={openCookieSettings}>Cookie settings</Button></nav><p className="mt-5">© {new Date().getFullYear()} LEXIQ · <a href="mailto:support@learnlexiq.com" className="underline">support@learnlexiq.com</a></p></footer>
  </main>;
}
