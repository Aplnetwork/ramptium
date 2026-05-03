import { SEO } from "@/components/SEO";
import { motion } from "framer-motion";
import { Check, ArrowRight, Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { cn } from "@/lib/utils";

const fade = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };
const stagger = { show: { transition: { staggerChildren: 0.1 } } };

const plans = [
  {
    name: "Developer",
    price: "Free",
    period: "",
    desc: "For testing, early development, and first integrations.",
    features: ["100K requests/month", "API key access", "Request logs", "Usage dashboard", "Standard routing", "Community support"],
    cta: "Start free",
    href: "/signup",
    highlighted: false,
  },
  {
    name: "Growth",
    price: "$299",
    period: "/mo",
    desc: "For production teams routing real application traffic.",
    features: ["25M requests/month", "Adaptive routing", "Quota enforcement", "Billing dashboard", "Request-level telemetry", "Stripe billing portal"],
    cta: "Upgrade to Growth",
    href: "/app/billing",
    highlighted: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    desc: "For teams needing custom limits, support, and infrastructure terms.",
    features: ["Custom request volume", "Custom rate limits", "Dedicated routing policy", "Security review", "SLA options", "Custom contract"],
    cta: "Contact sales",
    href: "mailto:enterprise@ramptium.com",
    highlighted: false,
    external: true,
  },
];

export default function Pricing() {
  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Pricing — Ramptium"
        description="Simple pricing for Ramptium infrastructure: Developer, Growth, and Enterprise. Growth is the active Stripe-backed plan."
        keywords="web3 infrastructure pricing, blockchain API pricing, RPC provider pricing"
      />
      <Navbar />
      <section className="pt-32 pb-16">
        <div className="container text-center">
          <motion.div initial="hidden" animate="show" variants={stagger}>
            <motion.p variants={fade} className="text-xs font-mono text-primary uppercase tracking-widest mb-4">Pricing</motion.p>
            <motion.h1 variants={fade} className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
              Pricing aligned to real usage.
            </motion.h1>
            <motion.p variants={fade} className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
              Start free, move to Growth when traffic becomes production, and contact us for enterprise-scale infrastructure.
            </motion.p>
          </motion.div>
        </div>
      </section>

      <section className="pb-20">
        <div className="container">
          <motion.div initial="hidden" whileInView="show" viewport={{ once: true }} variants={stagger} className="grid md:grid-cols-3 gap-4">
            {plans.map((plan) => (
              <motion.div
                key={plan.name}
                variants={fade}
                className={cn("terminal-border p-6 flex flex-col", plan.highlighted && "border-primary/50 glow-primary")}
              >
                <div className="mb-6">
                  {plan.highlighted && <div className="mb-3 inline-flex rounded-full border border-primary/30 px-2.5 py-1 text-xs font-mono text-primary">Stripe-backed plan</div>}
                  <h3 className="text-lg font-semibold text-foreground">{plan.name}</h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-foreground">{plan.price}</span>
                    {plan.period && <span className="text-sm text-muted-foreground">{plan.period}</span>}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{plan.desc}</p>
                </div>
                <ul className="space-y-3 flex-1 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="h-4 w-4 text-accent mt-0.5 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                {plan.external ? (
                  <a href={plan.href}>
                    <Button className="w-full bg-secondary text-foreground hover:bg-secondary/80">
                      {plan.cta} <Mail className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                ) : (
                  <Link to={plan.href}>
                    <Button className={cn("w-full", plan.highlighted ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-secondary text-foreground hover:bg-secondary/80")}>
                      {plan.cta} <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                )}
              </motion.div>
            ))}
          </motion.div>

          <div className="mt-8 rounded-xl border border-border bg-card/60 p-5 text-sm text-muted-foreground">
            <p><span className="font-mono text-foreground">Developer</span> is handled inside Ramptium as the default free fallback. <span className="font-mono text-foreground">Growth</span> is the active Stripe-backed subscription tier using <span className="font-mono text-foreground">STRIPE_GROWTH_PRICE_ID</span>. Enterprise is contact-only until custom contracts are enabled.</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
