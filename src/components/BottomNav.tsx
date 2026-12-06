import { Link, useRouterState } from "@tanstack/react-router";
import { Layers, Library, Target, BarChart3, User } from "lucide-react";
import owlAsset from "@/assets/lexiq-owl-transparent.png.asset.json";

const owl = owlAsset.url;

export function BottomNav() {
  const isTransitioning = useRouterState({ select: (s) => s.isLoading });
  const onCoach = useRouterState({ select: (s) => s.location.pathname.startsWith("/coach") || s.location.pathname.startsWith("/lists") });

  return (
    <>
      {!onCoach && (
        <Link
          to="/coach"
          preload="intent"
          aria-label="Ask Knox about a word"
          title="Ask Knox"
          style={{ bottom: "calc(4.75rem + env(safe-area-inset-bottom))" }}
          className="fixed left-3 z-40 flex size-12 items-center justify-center rounded-full border-2 border-primary/40 bg-card shadow-lg transition hover:scale-105 hover:border-primary active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
        >
          <img src={owl} alt="" className="size-9 object-contain" />
        </Link>
      )}
      <nav className="fixed inset-x-0 bottom-0 z-30 mx-auto w-full max-w-2xl border-t border-border bg-background/85 px-2 py-2 backdrop-blur-xl supports-[backdrop-filter]:bg-background/70 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="flex items-center justify-around">
          <NavLink to="/lists" icon={<Library className="h-5 w-5" />} label="Lists" disabled={isTransitioning} />
          <NavLink to="/app" icon={<Layers className="h-5 w-5" />} label="Words" disabled={isTransitioning} />
          <NavLink to="/checkpoint" icon={<Target className="h-5 w-5" />} label="Test" disabled={isTransitioning} />
          <NavLink to="/dashboard" icon={<BarChart3 className="h-5 w-5" />} label="Stats" disabled={isTransitioning} />
          <NavLink to="/avatar" icon={<User className="h-5 w-5" />} label="Profile" disabled={isTransitioning} />
        </div>
      </nav>
    </>
  );
}


function NavLink({ to, icon, label, disabled }: { to: string; icon: React.ReactNode; label: string; disabled: boolean }) {
  return (
    <Link
      to={to}
      preload="intent"
      preloadDelay={20}
      viewTransition
      disabled={disabled}
      className="group relative flex min-w-12 flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-muted-foreground transition-all duration-200 ease-out hover:text-foreground hover:-translate-y-0.5 active:scale-95 disabled:pointer-events-none disabled:opacity-70"
      activeProps={{
        className:
          "text-primary [&_span]:text-primary before:absolute before:-top-2 before:left-1/2 before:h-1 before:w-6 before:-translate-x-1/2 before:rounded-full before:bg-primary before:shadow-[0_0_12px_var(--color-primary)] before:animate-in before:fade-in before:zoom-in-75 before:duration-200",
      }}
    >
      <span className="transition-transform duration-200 ease-out group-hover:scale-110 group-active:scale-95">{icon}</span>
      <span className="text-[10px] font-semibold uppercase tracking-widest transition-colors">{label}</span>
    </Link>
  );
}
