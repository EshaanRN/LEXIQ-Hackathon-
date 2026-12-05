import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
const STORAGE_KEY = "lexiq:cookie-consent";
const OPEN_EVENT = "lexiq:open-cookie-settings";
export type ConsentValue = { necessary: true; analytics: boolean; ads: boolean; at: string };
export function readConsent(): ConsentValue | null {
  if (typeof window === "undefined") return null;
  try { const raw = localStorage.getItem(STORAGE_KEY); if (!raw) return null; const parsed = JSON.parse(raw); return { necessary: true, analytics: false, ads: false, at: typeof parsed.at === "string" ? parsed.at : "" }; } catch { return null; }
}
export function hasAdConsent() { return false; }
export function openCookieSettings() { window.dispatchEvent(new Event(OPEN_EVENT)); }
export function CookieConsent() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    document.getElementById("adsense-script")?.remove();
    if (readConsent()) localStorage.setItem(STORAGE_KEY, JSON.stringify({ necessary: true, analytics: false, ads: false, at: new Date().toISOString() }));
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, onOpen); return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);
  function close() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ necessary: true, analytics: false, ads: false, at: new Date().toISOString() })); } catch {} setOpen(false); }
  if (!open) return null;
  return <div role="dialog" aria-labelledby="cookie-consent-title" className="fixed inset-x-0 bottom-0 z-[60] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"><div className="mx-auto max-w-2xl rounded-lg border border-border bg-card p-5 shadow-xl"><h2 id="cookie-consent-title" className="font-display text-lg font-bold">Cookies on LEXIQ</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Only necessary cookies and storage are used to sign you in and save your study progress. There are no advertising or optional analytics cookies. See our <Link to="/cookies" className="text-primary underline">Cookie Policy</Link>.</p><Button onClick={close} className="mt-4">Done</Button></div></div>;
}
