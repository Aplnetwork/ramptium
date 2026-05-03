import { Link } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { ArrowRight, BarChart3, KeyRound, Network, ShieldCheck, Route, Database, Rocket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CodeBlock } from "@/components/shared/CodeBlock";
import { StatusDot } from "@/components/shared/StatusDot";

const apiExample = `curl -X POST https://ramptium.com/api/rpc/ethereum \\
  -H "Authorization: Bearer rtm_your_api_key" \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'`;

const primitives = [
  {
    icon: Network,
    title: "RPC routing",
    desc: "One gateway for blockchain requests, provider routing, and bounded failover.",
  },
  {
    icon: BarChart3,
    title: "Usage metering",
    desc: "Request-level telemetry, monthly aggregates, quota visibility, and billing state.",
  },
  {
    icon: KeyRound,
    title: "API control",
    desc: "Project-scoped API keys, hashed validation, request logs, and revoke controls.",
  },
];

const rails = [
  { label: "Gateway", value: "/api/rpc" },
  { label: "Control plane", value: "/app" },
  { label: "Launch rail", value: "XRPL" },
  { label: "Billing", value: "Quota enforced" },
];

export default function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      <SEO
        title="Ramptium — Web3 Infrastructure Operating Layer"
        description="Ramptium unifies RPC routing, usage metering, API key control, Stripe-backed billing, and XRPL launch verification on one production domain."
        keywords="web3 infrastructure, rpc routing, blockchain api, xrpl launch, developer control plane"
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: "Ramptium",
          url: "https://ramptium.com",
          description: "Web3 infrastructure operating layer for routing, metering, billing, and XRPL launch verification.",
          logo: "https://ramptium.com/favicon.png",
        }}
      />
      <Navbar />

      <main>
        <section className="relative border-b border-border/70 pt-28 pb-18 sm:pt-32 sm:pb-24 lg:pt-40 lg:pb-28">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute inset-0 grid-pattern opacity-[0.12]" />
            <div className="absolute left-1/2 top-0 h-px w-[80%] -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
          </div>

          <div className="container relative">
            <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs font-mono text-muted-foreground">
                  <StatusDot status="operational" />
                  One domain · infrastructure and app unified
                </div>

                <h1 className="mt-6 text-4xl font-semibold tracking-[-0.04em] leading-[1.02] text-foreground sm:text-5xl lg:text-7xl">
                  Web3 infrastructure.
                  <br />
                  <span className="text-gradient">Quiet by design.</span>
                </h1>

                <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                  Ramptium gives builders one operating layer for RPC routing, API-key control, usage metering, billing enforcement, and XRPL-native launch verification.
                </p>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link to="/app/dashboard" className="w-full sm:w-auto">
                    <Button size="lg" className="h-12 w-full bg-primary px-6 text-primary-foreground hover:bg-primary/90 sm:w-auto">
                      Open control plane <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link to="/developers" className="w-full sm:w-auto">
                    <Button size="lg" variant="outline" className="h-12 w-full border-border/90 px-6 sm:w-auto">
                      Read docs
                    </Button>
                  </Link>
                  <Link to="/launch" className="w-full sm:w-auto">
                    <Button size="lg" variant="ghost" className="h-12 w-full px-6 text-muted-foreground sm:w-auto">
                      Launch on XRPL
                    </Button>
                  </Link>
                </div>

                <p className="mt-4 text-sm text-muted-foreground">
                  Built for production teams that need routing, visibility, and economic control without operational noise.
                </p>
              </div>

              <div className="min-w-0">
                <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
                  <div className="mb-4 flex items-center justify-between gap-3 border-b border-border pb-3">
                    <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                      <Route className="h-3.5 w-3.5 text-primary" />
                      gateway request
                    </div>
                    <span className="text-[10px] sm:text-xs font-mono text-muted-foreground">POST /api/rpc/ethereum</span>
                  </div>
                  <CodeBlock code={apiExample} language="bash" />
                  <div className="mt-4 grid grid-cols-1 gap-3 text-xs font-mono sm:grid-cols-3">
                    <div className="rounded-lg border border-border bg-secondary/40 p-3">
                      <p className="text-muted-foreground">Auth</p>
                      <p className="mt-1 text-foreground">API key</p>
                    </div>
                    <div className="rounded-lg border border-border bg-secondary/40 p-3">
                      <p className="text-muted-foreground">Metering</p>
                      <p className="mt-1 text-foreground">usage</p>
                    </div>
                    <div className="rounded-lg border border-border bg-secondary/40 p-3">
                      <p className="text-muted-foreground">Billing</p>
                      <p className="mt-1 text-foreground">quota</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border/70 bg-card/20">
          <div className="container grid gap-3 py-6 sm:grid-cols-2 lg:grid-cols-4">
            {rails.map((item) => (
              <div key={item.label} className="rounded-xl border border-border bg-background/60 p-4">
                <p className="text-xs font-mono uppercase tracking-wider text-muted-foreground">{item.label}</p>
                <p className="mt-2 text-sm font-medium text-foreground">{item.value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="container py-20 lg:py-28">
          <div className="mb-10 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary">Operating primitives</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">One surface for the systems that matter.</h2>
            <p className="mt-4 text-muted-foreground">Ramptium keeps the infrastructure path understandable: authenticate, route, meter, enforce, observe.</p>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {primitives.map((feature) => (
              <div key={feature.title} className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-border/80">
                <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-secondary/60">
                  <feature.icon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{feature.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-y border-border/70 bg-card/20">
          <div className="container grid gap-8 py-20 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.2em] text-primary">Verified launch rail</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">XRPL launches with proof before publication.</h2>
              <p className="mt-4 text-muted-foreground">Token listings are published only after the verification engine confirms exact payment, destination wallet, successful transaction, and launch_ref memo binding.</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link to="/launch"><Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 sm:w-auto">Start launch</Button></Link>
                <Link to="/tokens"><Button variant="outline" className="w-full sm:w-auto">Explore tokens</Button></Link>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-background/70 p-5">
              <div className="grid gap-3 text-sm">
                {[
                  ["Payment", "15 XRP"],
                  ["Identity", "launch_ref memo"],
                  ["Verification", "XRPL transaction result"],
                  ["Registry", "tokens + launches"],
                ].map(([label, value]) => (
                  <div key={label} className="flex items-center justify-between rounded-lg border border-border bg-secondary/30 p-3">
                    <span className="text-muted-foreground">{label}</span>
                    <span className="font-mono text-foreground">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="container py-20 lg:py-28">
          <div className="rounded-2xl border border-border bg-card p-8 sm:p-10 lg:p-12">
            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
              <div>
                <div className="mb-4 flex items-center gap-2 text-xs font-mono uppercase tracking-[0.2em] text-primary">
                  <ShieldCheck className="h-4 w-4" /> Production posture
                </div>
                <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">Build, launch, route, and measure from one Web3 operating layer.</h2>
                <p className="mt-4 max-w-2xl text-muted-foreground">Open the control plane to manage routing, keys, usage, billing, and verified XRPL launch activity.</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Link to="/app/dashboard"><Button size="lg" className="w-full bg-primary text-primary-foreground hover:bg-primary/90">Open control plane</Button></Link>
                <Link to="/developers"><Button size="lg" variant="outline" className="w-full">Read docs</Button></Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
