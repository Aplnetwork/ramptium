import { useEffect, useState } from "react";
import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/integrations/supabase/client";

export default function Tokens() {
  const [tokens, setTokens] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("tokens" as never).select("*").order("created_at", { ascending: false });
      setTokens(data || []);
    })();
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO title="Token Directory — Ramptium" />
      <Navbar />
      <main className="container pt-24 pb-20">
        <h1 className="text-3xl font-bold mb-8">XRPL Token Directory</h1>
        <div className="grid md:grid-cols-3 gap-4">
          {tokens.map((t) => (
            <a key={t.id} href={`/token/${t.id}`} className="terminal-border p-4">
              <p className="font-semibold">{t.name} ({t.ticker})</p>
              <p className="text-xs text-muted-foreground mt-1">{t.issuer_address}</p>
            </a>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
