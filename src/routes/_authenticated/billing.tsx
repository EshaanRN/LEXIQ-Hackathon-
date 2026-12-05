import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { openCustomerPortal } from "@/utils/payments.functions";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";
export const Route = createFileRoute("/_authenticated/billing")({ ssr: false, head: () => ({ meta: [
  { title: "Previous purchases · LEXIQ" }, { name: "description", content: "Manage or cancel a previous LEXIQ subscription. Study tools are now free." }, { property: "og:title", content: "Previous purchases · LEXIQ" }, { property: "og:description", content: "Manage historical payments and subscription cancellation." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
] }), component: BillingPage });
function BillingPage() {
  const portal = useServerFn(openCustomerPortal); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function manage() { setBusy(true); setError(""); try { const result = await portal(); window.location.assign(result.url); } catch (e) { setError(e instanceof Error && e.message.includes("No subscription") ? "No previous subscription was found for this account." : "The billing portal could not be opened. Email support@learnlexiq.com for help cancelling."); } finally { setBusy(false); } }
  return <main className="mx-auto max-w-xl px-5 pb-28 pt-7"><Link to="/avatar" className="text-sm text-muted-foreground">← Profile</Link><h1 className="mt-6 font-display text-2xl font-bold">Previous purchases</h1><p className="mt-4 text-sm leading-relaxed text-muted-foreground">LEXIQ study tools are now free. If you previously subscribed, manage or cancel that subscription below. The app’s change does not automatically stop existing recurring payments.</p><Button onClick={manage} disabled={busy} className="mt-6"><ExternalLink />{busy ? "Opening…" : "Manage or cancel previous subscription"}</Button>{error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}<Link to="/refund" className="mt-5 block text-sm text-primary underline">Refund policy for previous purchases</Link></main>;
}
