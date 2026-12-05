import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { LoadingScreen } from "@/components/LoadingScreen";
import { LandingPage } from "@/components/landing/LandingPage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LEXIQ | Vocabulary & Class Flashcards" },
      {
        name: "description",
        content:
          "Create vocabulary flashcards from your class documents. Study definitions, examples, and built-in SAT and ACT collections with LEXIQ.",
      },
      {
        property: "og:title",
        content: "LEXIQ — Vocabulary & Class Flashcards",
      },
      {
        property: "og:description",
        content:
          "Your own class lists, memorable examples, and built-in SAT and ACT vocabulary — all free, without ads.",
      },
      { property: "og:url", content: "https://learnlexiq.com/" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://learnlexiq.com/" }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: "LearnLexiq",
          url: "https://learnlexiq.com",
          description:
            "Vocabulary and term memorization with document-imported class flashcards.",
          publisher: {
            "@type": "Organization",
            name: "LearnLexiq",
            url: "https://learnlexiq.com",
          },
        }),
      },
    ],
  }),
  component: HomePage,
});

type AuthState = "checking" | "authed" | "guest";

function HomePage() {
  const navigate = useNavigate();
  const navigatedRef = useRef(false);
  const [authState, setAuthState] = useState<AuthState>("checking");

  useEffect(() => {
    let cancelled = false;
    // Capture referral code from ?ref=XYZ so we can claim it after onboarding.
    try {
      const params = new URLSearchParams(window.location.search);
      const ref = params.get("ref");
      if (ref && /^[A-Za-z0-9]{3,16}$/.test(ref)) {
        localStorage.setItem("lexiq:pending-ref", ref.toUpperCase());
      }
    } catch { /* noop */ }


    async function checkAuth() {
      // Dynamic import avoids SSR issues with browser-only Supabase client
      const { supabase } = await import("@/integrations/supabase/client");

      function go(dest: "/welcome" | "/lists" | "/onboarding") {
        if (cancelled || navigatedRef.current) return;
        navigatedRef.current = true;
        navigate({ to: dest, replace: true });
      }

      const { data } = await supabase.auth.getSession();
      if (cancelled) return;

      if (!data.session) {
        setAuthState("guest");
        return;
      }

      // Signed in — resolve onboarding vs app
      try {
        const profilePromise = supabase
          .from("profiles")
          .select("onboarding_complete")
          .eq("id", data.session.user.id)
          .maybeSingle();
        const result = await Promise.race([
          profilePromise,
          new Promise<{ data: null }>((resolve) =>
            setTimeout(() => resolve({ data: null }), 1500),
          ),
        ]);
        const profile = (result as { data: { onboarding_complete?: boolean } | null }).data;
        const dest = profile?.onboarding_complete ? "/lists" : "/onboarding";
        go(dest);
      } catch {
        go("/onboarding");
      }
    }

    checkAuth();

    const hardTimeout = setTimeout(() => {
      if (cancelled || navigatedRef.current) return;
      setAuthState("guest");
    }, 4000);

    return () => {
      cancelled = true;
      clearTimeout(hardTimeout);
    };
  }, [navigate]);

  // While checking auth, show loading overlay on top of the landing content
  // so crawlers (and users with JS off) still see the content in the DOM.
  const isRedirecting = authState === "checking" || authState === "authed";

  return (
    <>
      {isRedirecting && <LoadingScreen message="Loading Lexiq…" />}
      <LandingPage />
    </>
  );
}

