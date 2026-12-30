"use client";
import { useState } from "react";
import { SUPPORTED_CHAINS } from "./chains";
import TokenDetail, { CHAIN_BADGE, fmtPct, fmtUsd } from "./market";

const BRAND = "NusaLaunch v5";
const TOKEN_PAGE = "https://" + "www.clanker.world/clanker/";
const box = { width: "100%", boxSizing: "border-box" as const, padding: 11, borderRadius: 9, border: "1px solid #262936", background: "#0d0f14", color: "#f5f7fa" };
const btn = (bg: string, color = "#fff") => ({ padding: "10px 12px", borderRadius: 9, border: "none", background: bg, color, fontWeight: 700, cursor: "pointer", textAlign: "center" as const, textDecoration: "none", fontSize: 13 });
const short = (a: string) => `${a.slice(0, 6)}...${a.slice(-4)}`;

export default function LaunchUI(p: any) {
  const [selectedToken, setSelectedToken] = useState<any | null>(null);
  const activeKey = p.chainKey ?? "base";
  const chainLabel = p.selectedChain?.label ?? "Base";
  const quoteLabel = p.selectedChain?.quoteLabel ?? "WETH Base";

  return (
    <main style={{ background: "#090a0f", color: "#f5f7fa", minHeight: "100vh", padding: 14, borderRadius: 14 }}>
      <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <strong>● {BRAND}</strong>
        <button type="button" onClick={p.connect} style={btn(p.account ? "#12291f" : "#1f2432", p.account ? "#4ade80" : "#fff")}>{p.account ? short(p.account) : "Connect"}</button>
      </header>
      <p style={{ fontSize: 12, color: "#98a2b3", margin: "0 0 10px" }}>Clanker v5 • {chainLabel} ({quoteLabel}) • Kreator 80% / Platform 20%</p>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6, marginBottom: 12 }}>
        {SUPPORTED_CHAINS.map((c) => {
          const active = activeKey === c.key;
          return (
            <button key={c.key} type="button" onClick={() => p.onSelectChain?.(c.key)} style={{ ...btn(active ? "#2b215a" : "#151823", active ? "#e9d5ff" : "#cbd5e1"), border: active ? "1px solid #7c5cff" : "1px solid #262936", fontSize: 12, padding: "9px 8px" }}>
              {c.label}
            </button>
          );
        })}
      </div>
      <nav style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, marginBottom: 12 }}>
        {(["explore", "create", "claim"] as const).map((k) => (
          <button key={k} type="button" onClick={() => { setSelectedToken(null); p.setView(k); }} style={btn(p.view === k ? "#7c5cff" : "#151823")}>
            {k === "claim" ? "Rewards" : k === "create" ? "Create" : "Explore"}
          </button>
        ))}
      </nav>
      {p.view === "explore" && !selectedToken && (
        <div style={{ display: "grid", gap: 8 }}>
          <div style={{ display: "flex", gap: 6 }}>
            <input style={box} placeholder="Cari token, @creator, atau 0x..." value={p.query} onChange={(e) => p.setQuery(e.target.value)} />
            <button type="button" onClick={p.reload} style={btn("#1f2432")}>Cari</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1.6fr 0.7fr 0.7fr 0.7fr", fontSize: 11, color: "#667085", padding: "0 8px" }}>
            <span>Token</span><span style={{ textAlign: "right" }}>24j</span><span style={{ textAlign: "right" }}>Vol</span><span style={{ textAlign: "right" }}>MCap</span>
          </div>
          {p.tokens.map((t: any, i: number) => {
            const addr = t?.contract_address ?? t?.address ?? "";
            const img = typeof t?.img_url === "string" && t.img_url.startsWith("http") ? t.img_url : "";
            const badge = CHAIN_BADGE[Number(t?.chain_id ?? t?.chainId ?? 8453)]?.label ?? "Base";
            const pct = fmtPct(t?.priceChange24h ?? t?.related?.market?.priceChange24h);
            return (
              <div key={addr || i} onClick={() => addr && setSelectedToken(t)} style={{ display: "grid", gridTemplateColumns: "1.6fr 0.7fr 0.7fr 0.7fr", alignItems: "center", gap: 6, background: "#12151e", padding: 9, borderRadius: 10, border: "1px solid #1e2230", cursor: addr ? "pointer" : "default" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                  {img ? <img src={img} alt={t?.symbol ?? "tok"} style={{ width: 32, height: 32, borderRadius: 8, objectFit: "cover", flexShrink: 0 }} /> : <div style={{ width: 32, height: 32, borderRadius: 8, background: "#1f2432", display: "grid", placeItems: "center", fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{(t?.symbol ?? "?").slice(0, 2)}</div>}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t?.symbol ?? "TKN"} <span style={{ fontSize: 10, color: "#a78bfa", fontWeight: 600 }}>{badge} • V5</span></div>
                    <div style={{ fontSize: 11, color: "#98a2b3", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{t?.name ?? "Token"}</div>
                  </div>
                </div>
                <span style={{ fontSize: 11, textAlign: "right", color: pct.color, fontWeight: 600 }}>{pct.text}</span>
                <span style={{ fontSize: 11, textAlign: "right", color: "#cbd5e1" }}>{fmtUsd(t?.volume24h ?? t?.related?.market?.volume24h)}</span>
                <span style={{ fontSize: 11, textAlign: "right", fontWeight: 700 }}>{fmtUsd(t?.marketCap ?? t?.related?.market?.marketCap)}</span>
              </div>
            );
          })}
        </div>
      )}
      {p.view === "explore" && selectedToken && (
        <TokenDetail token={selectedToken} chainId={p.selectedChain?.chain?.id} quoteLabel={quoteLabel} onBack={() => setSelectedToken(null)} onRewards={(a: string) => p.pickToken(a)} />
      )}
      {p.view === "create" && (
        <form onSubmit={p.onDeploy} style={{ display: "grid", gap: 9, background: "#12151e", padding: 12, borderRadius: 12 }}>
          <label style={{ ...box, display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            {p.preview && <img src={p.preview} alt="logo" style={{ width: 40, height: 40, borderRadius: 8, objectFit: "cover" }} />}
            <span style={{ fontSize: 13 }}>{p.uploading ? "Mengunggah foto..." : p.form.logoUrl ? "Foto siap (ketuk untuk ganti)" : "Pilih Foto dari Galeri HP"}</span>
            <input type="file" accept="image/*" onChange={p.onPickPhoto} style={{ display: "none" }} />
          </label>
          <input style={box} placeholder="Nama token" value={p.form.name} onChange={(e) => p.setForm({ ...p.form, name: e.target.value })} required />
          <input style={box} placeholder="Simbol (mis. NSR)" value={p.form.symbol} onChange={(e) => p.setForm({ ...p.form, symbol: e.target.value })} required />
          <textarea style={{ ...box, minHeight: 74, resize: "vertical" as const, fontFamily: "inherit" }} maxLength={500} placeholder="Deskripsi token (opsional)" value={p.form.description ?? ""} onChange={(e) => p.setForm({ ...p.form, description: e.target.value })} />
          <input style={box} placeholder="Link Website (opsional, mis. nusalaunch.xyz)" value={p.form.website ?? ""} onChange={(e) => p.setForm({ ...p.form, website: e.target.value })} />
          <input style={box} placeholder="Link X / Twitter atau @username (opsional)" value={p.form.twitter ?? ""} onChange={(e) => p.setForm({ ...p.form, twitter: e.target.value })} />
          <input style={box} placeholder="Link Telegram atau @grup (opsional)" value={p.form.telegram ?? ""} onChange={(e) => p.setForm({ ...p.form, telegram: e.target.value })} />
          <input style={box} type="number" min={1} max={10} placeholder="Pajak % (1-10)" value={p.form.fee} onChange={(e) => p.setForm({ ...p.form, fee: Math.min(10, Math.max(1, Number(e.target.value) || 1)) })} />
          <input style={box} type="number" step="any" min="0" placeholder={`Dev buy awal ${quoteLabel} (opsional, mis. 0.01)`} value={p.form.devBuy} onChange={(e) => p.setForm({ ...p.form, devBuy: e.target.value })} />
          <button type="submit" disabled={p.busy || p.uploading} style={btn("#7c5cff")}>{p.busy ? "Memproses..." : `Deploy di ${chainLabel}`}</button>
        </form>
      )}
      {p.view === "claim" && (
        <form onSubmit={p.onClaim} style={{ display: "grid", gap: 9, background: "#12151e", padding: 12, borderRadius: 12 }}>
          <input style={box} placeholder="Alamat token v5 (0x...)" value={p.claim.token} onChange={(e) => p.setClaim({ ...p.claim, token: e.target.value })} required />
          <input style={box} placeholder="Alamat penerima (0x...)" value={p.claim.recipient} onChange={(e) => p.setClaim({ ...p.claim, recipient: e.target.value })} required />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button type="button" disabled={p.busy} onClick={p.onCheck} style={btn("#1f2432")}>Cek Saldo</button>
            <button type="submit" disabled={p.busy} style={btn("#22c55e", "#052e16")}>Klaim Reward</button>
          </div>
        </form>
      )}
      {p.deployed && (
        <div style={{ marginTop: 10, padding: 10, borderRadius: 10, background: "#12151e", display: "grid", gap: 8 }}>
          <span style={{ fontSize: 12, wordBreak: "break-all" }}>{p.deployed}</span>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button type="button" onClick={p.onCopy} style={btn("#1f2432")}>{p.copied ? "Tersalin" : "Salin Alamat"}</button>
            <a href={`${TOKEN_PAGE}${p.deployed}`} target="_blank" rel="noreferrer" style={btn("#2563eb")}>Buka Clanker</a>
          </div>
        </div>
      )}
      {p.status && <p style={{ fontSize: 12, wordBreak: "break-all", marginTop: 10 }}>{p.status}</p>}
    </main>
  );
}
