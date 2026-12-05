import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Upload, RotateCcw, Check, BookOpen, Sparkles, GraduationCap, Layers, Plus } from "lucide-react";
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
  const sample = SAMPLES[index % SAMPLES.length]!;
  function next(known: boolean) {
    if (known) setWins(value => value + 1);
    setIndex(value => value + 1);
    setFlipped(false);
  }
  return (
    <main className="lexiq-home min-h-dvh bg-background text-foreground">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 sm:px-10 sm:py-7">
        <Link to="/" className="font-display text-3xl font-bold tracking-tight text-primary">lexiq<span className="text-success">.</span></Link>
        <Button asChild variant="outline" className="rounded-xl border-2 font-bold"><Link to="/auth">Sign in <ArrowRight className="size-4" /></Link></Button>
      </header>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-6 pb-12 pt-5 sm:px-10 sm:pt-12 lg:grid-cols-2 lg:gap-16 lg:pb-20">
        <div className="text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary/5 px-3 py-2 text-xs font-bold text-primary"><Sparkles className="size-3.5" /> LITTLE CARDS. BIG AHA MOMENTS.</span>
          <h1 className="mt-6 font-display text-[2.8rem] font-bold leading-[1.08] tracking-tight sm:text-6xl">Less cramming.<br /><span className="text-primary">More “got it.”</span></h1>
          <p className="mx-auto mt-5 max-w-sm text-base leading-relaxed text-muted-foreground lg:mx-0 sm:text-lg">Your class notes, turned into flashcards.<br />Make tricky terms click, one card at a time.</p>
          <div className="mx-auto mt-7 flex max-w-sm flex-col gap-3 lg:mx-0">
            <Button asChild size="lg" className="home-primary h-14 rounded-2xl text-base font-bold"><Link to="/auth">Make my flashcards <ArrowRight className="size-5" /></Link></Button>
            <Button asChild size="lg" variant="outline" className="h-13 rounded-2xl border-2 bg-background font-bold text-primary"><Link to="/auth"><GraduationCap className="size-5" /> Explore SAT & ACT</Link></Button>
          </div>
          <p className="mt-4 text-xs font-medium text-muted-foreground">100% free. Zero ads. Just learning.</p>
        </div>
        <div className="relative mx-auto w-full max-w-[420px]">
          <div className="flex items-center justify-center gap-1">
            <Nox size={150} />
            <div className="relative max-w-[180px] rounded-2xl rounded-bl-none border-2 border-border bg-card px-4 py-3 text-sm font-semibold">Hey, I’m Nox!<br /><span className="font-normal text-muted-foreground">Try a card with me.</span></div>
          </div>
          <div className="relative rounded-[2rem] border-2 border-border bg-card p-5 shadow-[0_8px_0_var(--border)] sm:p-6">
            <div className="mb-5 flex items-center justify-between"><span className="flex items-center gap-2 text-xs font-bold text-primary"><Layers className="size-4" /> A LITTLE PRACTICE</span><span className="text-xs font-semibold text-muted-foreground">{index % SAMPLES.length + 1} / {SAMPLES.length}</span></div>
            <div className="mb-5 grid grid-cols-3 gap-2" aria-hidden>{SAMPLES.map((_, i) => <span key={i} className={`h-2 rounded-full ${i <= index % SAMPLES.length ? 'bg-primary' : 'bg-secondary'}`} />)}</div>
            <section aria-live="polite" aria-label="Practice flashcard" className="flex min-h-[215px] flex-col items-center justify-center rounded-2xl border-2 border-primary/10 bg-secondary/60 px-5 py-6 text-center">
              <span className="rounded-lg bg-card px-3 py-1 text-xs font-bold text-primary">{sample.category}</span>
              <h2 className="mt-4 break-words font-display text-[1.8rem] font-bold leading-tight">{sample.term}</h2>
              {flipped ? <div className="mt-4"><p className="text-sm font-semibold leading-relaxed">{sample.meaning}</p><p className="mt-3 text-xs leading-relaxed text-muted-foreground">{sample.example}</p></div> : <p className="mt-3 text-sm text-muted-foreground">Know this one? Let’s find out.</p>}
            </section>
            {!flipped ? <Button className="home-primary mt-5 h-12 w-full rounded-xl font-bold" onClick={() => setFlipped(true)}>Reveal meaning <Sparkles className="size-4" /></Button> : <div className="mt-5 grid grid-cols-2 gap-3"><Button variant="outline" className="h-12 rounded-xl border-2 text-xs font-bold sm:text-sm" onClick={() => next(false)}><RotateCcw className="size-4" />Still learning</Button><Button className="h-12 rounded-xl bg-success font-bold text-success-foreground hover:bg-success/90" onClick={() => next(true)}><Check className="size-4" />Got it</Button></div>}
          </div>
          <p aria-live="polite" className="mt-5 text-center text-xs font-medium text-muted-foreground">{wins ? `${wins} got it ${wins === 1 ? 'moment' : 'moments'}. Look at you go!` : 'Try it here. No account needed.'}</p>
        </div>
      </section>
      <section className="border-y-2 border-border bg-card">
        <div className="mx-auto grid max-w-6xl gap-6 px-6 py-8 sm:grid-cols-3 sm:px-10">
          {[
            { icon: Upload, title: 'Notes in. Cards out.', copy: 'Import a document. Make a class list.' },
            { icon: BookOpen, title: 'Make it make sense.', copy: 'Clear meanings. Examples that stick.' },
            { icon: Plus, title: 'Whatever you’re learning.', copy: 'Your classes, plus built-in SAT & ACT.' },
          ].map(({ icon: Icon, title, copy }) => <div key={title} className="flex items-center gap-4"><span className="flex size-12 shrink-0 items-center justify-center rounded-2xl border-2 border-primary/10 bg-secondary text-primary"><Icon className="size-5" /></span><div><h2 className="font-display text-sm font-bold">{title}</h2><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{copy}</p></div></div>)}
        </div>
      </section>
      <footer className="mx-auto max-w-6xl px-6 py-8 text-xs text-muted-foreground sm:px-10">
        <nav className="flex flex-wrap gap-x-5 gap-y-3"><Link to="/terms">Terms</Link><Link to="/privacy">Privacy</Link><Link to="/cookies">Cookies</Link><Link to="/trust">Trust & security</Link><Link to="/data-request">Data requests</Link><Button variant="link" size="sm" className="h-auto p-0 text-xs text-muted-foreground" onClick={openCookieSettings}>Cookie settings</Button></nav>
        <p className="mt-5">© {new Date().getFullYear()} LEXIQ · <a href="mailto:support@learnlexiq.com" className="underline">support@learnlexiq.com</a></p>
      </footer>
    </main>
  );
}
