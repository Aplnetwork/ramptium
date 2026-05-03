import { useMemo, useState } from "react";
import { Copy, ExternalLink, Loader2, ShieldCheck } from "lucide-react";
import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const PLATFORM_WALLET = "RAMP_PLATFORM_WALLET_SET_IN_SUPABASE";
const LAUNCH_FEE_XRP = "15";

type LaunchStage = "metadata" | "payment" | "verification" | "live";

export default function Launch() {
  const { toast } = useToast();
  const [stage, setStage] = useState<LaunchStage>("metadata");
  const [submitting, setSubmitting] = useState(false);
  const [txHash, setTxHash] = useState("");
  const [wallet, setWallet] = useState("");
  const [liveTokenId, setLiveTokenId] = useState<string | null>(null);
  const [metadata, setMetadata] = useState({
    name: "",
    ticker: "",
    issuer_address: "",
    description: "",
    logo_url: "",
    website: "",
    x: "",
    community: "",
  });

  const launchRef = useMemo(() => `rpt_${crypto.randomUUID()}`, []);

  const copy = async (value: string, label: string) => {
    await navigator.clipboard.writeText(value);
    toast({ title: `${label} copied` });
  };

  const verifyLaunch = async () => {
    if (!txHash || !wallet) {
      toast({ title: "Missing transaction details", description: "Add the sending wallet and XRPL transaction hash.", variant: "destructive" });
      return;
    }

    setSubmitting(true);
    const { data, error } = await supabase.functions.invoke("verify-xrpl-launch", {
      body: {
        tx_hash: txHash,
        wallet_address: wallet,
        launch_ref: launchRef,
        token: {
          ...metadata,
          social_links: {
            website: metadata.website,
            x: metadata.x,
            community: metadata.community,
          },
        },
      },
    });
    setSubmitting(false);

    if (error) {
      toast({ title: "Verification failed", description: error.message, variant: "destructive" });
      return;
    }

    setLiveTokenId(data?.token_id ?? data?.id ?? null);
    setStage("live");
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO title="Launch on XRPL — Ramptium" description="Launch an XRPL token listing through a verified 15 XRP payment and launch_ref memo flow." />
      <Navbar />
      <main className="container pt-28 pb-20">
        <div className="mx-auto max-w-5xl">
          <div className="mb-10 max-w-3xl">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary">XRPL launch rail</p>
            <h1 className="mt-4 text-4xl md:text-6xl font-bold tracking-tight">Verified token launch infrastructure.</h1>
            <p className="mt-5 text-muted-foreground md:text-lg">A deterministic publishing flow: metadata, exact 15 XRP payment, launch_ref memo binding, on-chain verification, and token directory publication.</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
            <aside className="terminal-border p-5 h-fit">
              {["metadata", "payment", "verification", "live"].map((s, i) => (
                <div key={s} className="flex items-center gap-3 py-3 border-b border-border last:border-0">
                  <div className={`h-7 w-7 rounded-full border flex items-center justify-center text-xs font-mono ${stage === s ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>{i + 1}</div>
                  <span className="capitalize text-sm">{s}</span>
                </div>
              ))}
            </aside>

            <section className="terminal-border p-5 md:p-6">
              {stage === "metadata" && (
                <div className="space-y-5">
                  <h2 className="text-xl font-semibold">Token metadata</h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div><Label>Name</Label><Input value={metadata.name} onChange={(e) => setMetadata({ ...metadata, name: e.target.value })} placeholder="Ramptium Token" /></div>
                    <div><Label>Ticker</Label><Input value={metadata.ticker} onChange={(e) => setMetadata({ ...metadata, ticker: e.target.value.toUpperCase() })} placeholder="RMP" /></div>
                    <div className="md:col-span-2"><Label>Issuer address</Label><Input value={metadata.issuer_address} onChange={(e) => setMetadata({ ...metadata, issuer_address: e.target.value })} placeholder="r..." /></div>
                    <div className="md:col-span-2"><Label>Description</Label><Textarea value={metadata.description} onChange={(e) => setMetadata({ ...metadata, description: e.target.value })} placeholder="Short token description" /></div>
                    <div><Label>Logo URL</Label><Input value={metadata.logo_url} onChange={(e) => setMetadata({ ...metadata, logo_url: e.target.value })} /></div>
                    <div><Label>Website</Label><Input value={metadata.website} onChange={(e) => setMetadata({ ...metadata, website: e.target.value })} /></div>
                    <div><Label>X / Twitter</Label><Input value={metadata.x} onChange={(e) => setMetadata({ ...metadata, x: e.target.value })} /></div>
                    <div><Label>Community</Label><Input value={metadata.community} onChange={(e) => setMetadata({ ...metadata, community: e.target.value })} /></div>
                  </div>
                  <Button onClick={() => setStage("payment")} className="bg-primary text-primary-foreground hover:bg-primary/90">Continue to payment</Button>
                </div>
              )}

              {stage === "payment" && (
                <div className="space-y-5">
                  <h2 className="text-xl font-semibold">Payment instruction</h2>
                  <p className="text-sm text-muted-foreground">Send exactly 15 XRP to the platform wallet with this launch_ref as the transaction memo.</p>
                  <div className="grid gap-3">
                    {[{ label: "Amount", value: `${LAUNCH_FEE_XRP} XRP` }, { label: "Destination", value: PLATFORM_WALLET }, { label: "Memo", value: launchRef }].map((item) => (
                      <div key={item.label} className="rounded-xl border border-border bg-secondary/30 p-4 flex items-center justify-between gap-3">
                        <div className="min-w-0"><p className="text-xs font-mono uppercase text-muted-foreground">{item.label}</p><p className="mt-1 font-mono text-sm truncate">{item.value}</p></div>
                        <Button size="sm" variant="outline" onClick={() => copy(item.value, item.label)}><Copy className="h-3.5 w-3.5" /></Button>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-border bg-background/60 p-4 text-sm text-muted-foreground">Wallet integrations are intentionally contract-based here. Connect GemWallet/Xaman in the next backend pack after the verification function is live.</div>
                  <Button onClick={() => setStage("verification")} className="bg-primary text-primary-foreground hover:bg-primary/90">I sent the payment</Button>
                </div>
              )}

              {stage === "verification" && (
                <div className="space-y-5">
                  <h2 className="text-xl font-semibold">Verify XRPL payment</h2>
                  <p className="text-sm text-muted-foreground">The verifier checks transaction type, sender, destination, exact amount, memo binding, success result, duplicate tx, and duplicate launch_ref.</p>
                  <div className="grid gap-4">
                    <div><Label>Sending wallet</Label><Input value={wallet} onChange={(e) => setWallet(e.target.value)} placeholder="r..." /></div>
                    <div><Label>Transaction hash</Label><Input value={txHash} onChange={(e) => setTxHash(e.target.value)} placeholder="XRPL tx hash" /></div>
                  </div>
                  <Button disabled={submitting} onClick={verifyLaunch} className="bg-primary text-primary-foreground hover:bg-primary/90">
                    {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Verifying…</> : "Verify and publish"}
                  </Button>
                </div>
              )}

              {stage === "live" && (
                <div className="space-y-5 text-center py-10">
                  <ShieldCheck className="mx-auto h-12 w-12 text-accent" />
                  <h2 className="text-2xl font-semibold">Payment verified. Token published.</h2>
                  <p className="text-muted-foreground">Your token is now part of the Ramptium XRPL discovery layer.</p>
                  <div className="flex justify-center gap-3">
                    <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90"><a href={liveTokenId ? `/token/${liveTokenId}` : "/tokens"}>View token <ExternalLink className="ml-2 h-4 w-4" /></a></Button>
                    <Button asChild variant="outline"><a href="/tokens">Explore tokens</a></Button>
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
