import { Clock, Moon, Sun } from "lucide-react";
import { setTheme, useThemePref } from "@/lib/theme";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const pref = useThemePref();
  return (
    <div role="radiogroup" aria-label="Color theme" className={`inline-flex rounded-full border-2 border-border bg-card p-1 ${className}`}>
      {([["auto", Clock, "Auto"], ["light", Sun, "Light"], ["dark", Moon, "Dark"]] as const).map(([value, Icon, label]) => (
        <button key={value} type="button" role="radio" aria-checked={pref === value} onClick={() => setTheme(value)}
          title={value === "auto" ? "Dark at night (7 PM–7 AM), light during the day" : undefined}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition ${pref === value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
          <Icon className="h-3.5 w-3.5" />{label}
        </button>
      ))}
    </div>
  );
}
