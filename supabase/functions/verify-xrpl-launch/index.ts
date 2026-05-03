import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const XRPL_RPC_URL = Deno.env.get("XRPL_RPC_URL")!;
const PLATFORM_WALLET = Deno.env.get("RAMP_PLATFORM_WALLET")!;
const REQUIRED_AMOUNT = Deno.env.get("LAUNCH_FEE_DROPS") || "15000000";

serve(async (req) => {
  try {
    const body = await req.json();
    const { tx_hash, wallet_address, launch_ref, token } = body;

    if (!tx_hash || !wallet_address || !launch_ref) {
      return new Response(JSON.stringify({ error: "Missing parameters" }), { status: 400 });
    }

    // Query XRPL
    const xrplRes = await fetch(XRPL_RPC_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        method: "tx",
        params: [{ transaction: tx_hash, binary: false }]
      })
    });

    const xrplData = await xrplRes.json();
    const tx = xrplData?.result;

    if (!tx || tx?.validated !== true) {
      return new Response(JSON.stringify({ error: "Transaction not validated" }), { status: 400 });
    }

    if (tx.TransactionType !== "Payment") {
      return new Response(JSON.stringify({ error: "Invalid transaction type" }), { status: 400 });
    }

    if (tx.Destination !== PLATFORM_WALLET) {
      return new Response(JSON.stringify({ error: "Invalid destination" }), { status: 400 });
    }

    if (tx.Account !== wallet_address) {
      return new Response(JSON.stringify({ error: "Sender mismatch" }), { status: 400 });
    }

    if (tx.Amount !== REQUIRED_AMOUNT) {
      return new Response(JSON.stringify({ error: "Incorrect amount" }), { status: 400 });
    }

    const memoHex = tx.Memos?.[0]?.Memo?.MemoData;
    const decodedMemo = memoHex ? new TextDecoder().decode(Uint8Array.from(memoHex.match(/.{1,2}/g).map((b: string) => parseInt(b, 16)))) : null;

    if (decodedMemo !== launch_ref) {
      return new Response(JSON.stringify({ error: "Memo mismatch" }), { status: 400 });
    }

    if (tx.meta?.TransactionResult !== "tesSUCCESS") {
      return new Response(JSON.stringify({ error: "Transaction failed" }), { status: 400 });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Duplicate checks
    const { data: existingTx } = await supabase.from("launches").select("id").eq("tx_hash", tx_hash).maybeSingle();
    if (existingTx) {
      return new Response(JSON.stringify({ error: "Duplicate transaction" }), { status: 400 });
    }

    const { data: existingRef } = await supabase.from("launches").select("id").eq("launch_ref", launch_ref).maybeSingle();
    if (existingRef) {
      return new Response(JSON.stringify({ error: "Duplicate launch_ref" }), { status: 400 });
    }

    // Insert launch
    await supabase.from("launches").insert({
      launch_ref,
      wallet: wallet_address,
      tx_hash,
      fee_paid: 15
    });

    const { data: tokenInsert } = await supabase.from("tokens").insert({
      name: token.name,
      ticker: token.ticker,
      issuer_address: token.issuer_address,
      description: token.description,
      logo_url: token.logo_url,
      social_links: token.social_links,
      xrpl_tx_hash: tx_hash,
      launcher_wallet: wallet_address,
      launch_ref
    }).select().single();

    return new Response(JSON.stringify({ success: true, token_id: tokenInsert.id }), { status: 200 });

  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), { status: 500 });
  }
});
