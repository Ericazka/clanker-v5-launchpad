"use client";
import { useState } from "react";

const TOKEN_PAGE = "https://" + "www.clanker.world/clanker/";
const SWAP_BASE = "https://" + "app.uniswap.org/swap?chain=";
const CHART_BASE = "https://" + "https://dexscreener.com";
const box = { width: "100%", boxSizing: "border-box" as const, padding: 11, borderRadius: 9, border: "1px solid #262936", background: "#0d0f14", color: "#f5f7fa" };
const btn = (bg: string, color = "#fff") => ({ padding: "10px 12px", borderRadius: 9, border: "none", background: bg, color, fontWeight: 700, cursor: "pointer", textAlign: "center" as const, textDecoration: "none", fontSize: 13 });
const short = (a: string) => `${a.slice(0, 6)}...${a.slice(-4)}`;

export const CHAIN_BADGE: Record<number, { label: string; slug: string }> = {
  8453: { label: "Base", slug: "base" },
  56: { label: "BNB", slug: "bsc" },
  143: { label: "Monad", slug: "monad" },
  196: { label: "X Layer", slug: "xlayer" },
  57073: { label: "Ink", slug: "ink" },
  5042: { label: "Arc", slug: "arc" },
  99901: { label: "Elysium", slug: "elysium" },
  4663: { label: "Robinhood", slug: "robinhood" },
};

export function fmtUsd(v: any) {
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return "$0";
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export function fmtPct(v: any) {
  const n = Number(v);
  if (!Number.isFinite(n)) return { text: "0.0%", color: "#98a2b3" };
  return {
    text: `${n > 0 ? "+" : ""}${n.toFixed(1)}%`,
    color: n > 0 ? "#4ade80" : n < 0 ? "#f87171" : "#98a2b3",
  };
}

export default function TokenDetail({ token, chainId, quoteLabel, onBack, onRewards }: any) {
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("0.01");

  const addr = token?.contract_address ?? token?.address ?? "";
  const cid = Number(token?.chain_id ?? token?.chainId ?? chainId ?? 8453);
  const chain = CHAIN_BADGE[cid] ?? { label: "Base", slug: "base" };
  const swapUrl =
    side === "buy"
      ? `${SWAP_BASE}${chain.slug}&inputCurrency=NATIVE&outputCurrency=${addr}`
      : `${SWAP_BASE}${chain.slug}&inputCurrency=${addr}&outputCurrency=NATIVE`;
  const chartUrl = `${CHART_BASE}${chain.slug}/${addr}?embed=1&theme=dark&info=0`;

  return (
    <div style={{ display: "grid", gap: 10, background: "#12151e", padding: 12, borderRadius: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <button type="button" onClick={onBack} style={btn("#1f2432")}>← Daftar</button>
        <button type="button" onClick={() => onRewards(addr)} style={btn("#1f2432")}>Rewards</button>
      </div>
      <div>
        <div style={{ fontSize: 16, fontWeight: 800 }}>
          {token?.symbol} <span style={{ fontSize: 13, color: "#98a2b3", fontWeight: 500 }}>{token?.name}</span>
        </div>
        <div style={{ fontSize: 11, color: "#a78bfa", marginTop: 2 }}>{chain.label} • V5 • {short(addr)}</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6 }}>
        <div style={{ ...box, padding: 8 }}>
          <div style={{ fontSize: 10, color: "#98a2b3" }}>MCap</div>
          <div style={{ fontSize: 12, fontWeight: 700 }}>{fmtUsd(token?.marketCap ?? token?.related?.market?.marketCap)}</div>
        </div>
        <div style={{ ...box, padding: 8 }}>
          <div style={{ fontSize: 10, color: "#98a2b3" }}>Vol 24j</div>
          <div style={{ fontSize: 12, fontWeight: 700 }}>{fmtUsd(token?.volume24h ?? token?.related?.market?.volume24h)}</div>
        </div>
        <div style={{ ...box, padding: 8 }}>
          <div style={{ fontSize: 10, color: "#98a2b3" }}>Pajak</div>
          <div style={{ fontSize: 12, fontWeight: 700 }}>3% / 3%</div>
        </div>
      </div>
      <iframe title="Grafik Harga" src={chartUrl} style={{ width: "100%", height: 260, border: "1px solid #262936", borderRadius: 10, background: "#0d0f14" }} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <button type="button" onClick={() => setSide("buy")} style={btn(side === "buy" ? "#16a34a" : "#1f2432")}>Buy</button>
        <button type="button" onClick={() => setSide("sell")} style={btn(side === "sell" ? "#dc2626" : "#1f2432")}>Sell</button>
      </div>
      <input style={box} type="number" step="any" min="0" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={side === "buy" ? `Jumlah beli (${quoteLabel})` : `Jumlah jual (${token?.symbol ?? "Token"})`} />
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        <a href={swapUrl} target="_blank" rel="noreferrer" style={btn(side === "buy" ? "#16a34a" : "#dc2626")}>
          {side === "buy" ? `Beli ${token?.symbol ?? ""}` : `Jual ${token?.symbol ?? ""}`} (Uniswap)
        </a>
        <a href={`${TOKEN_PAGE}${addr}`} target="_blank" rel="noreferrer" style={btn("#2563eb")}>Trade di Clanker</a>
      </div>
      {token?.description && <p style={{ fontSize: 12, color: "#cbd5e1", margin: 0, lineHeight: 1.5 }}>{token.description}</p>}
    </div>
  );
}
