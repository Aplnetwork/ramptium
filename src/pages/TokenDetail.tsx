import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { SEO } from "@/components/SEO";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { supabase } from "@/integrations/supabase/client";

export default function TokenDetail() {
  const { id } = useParams();
  const [token, setToken] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("tokens" as never).select("*").eq("id", id).single();
      setToken(data);
    })();
  }, [id]);

  if (!token) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SEO title={`${token.name} — Token`} />
      <Navbar />
      <main className="container pt-24 pb-20">
        <h1 className="text-3xl font-bold">{token.name} ({token.ticker})</h1>
        <p className="text-sm text-muted-foreground mt-2">Issuer: {token.issuer_address}</p>
        <p className="mt-4">{token.description}</p>
        <p className="mt-4 text-xs text-muted-foreground">TX: {token.xrpl_tx_hash}</p>
      </main>
      <Footer />
    </div>
  );
}
