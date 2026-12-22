"use client";
import { useEffect, useState } from "react";
import { Clanker } from "clanker-sdk/v5";
import { createPublicClient, createWalletClient, custom, formatEther, http } from "viem";
import { base } from "viem/chains";
import LaunchUI from "./ui";

const PLATFORM = "0x4c296b0c89c817d82c7b560ec813c3964316eb7d" as `0x${string}`;
const TOKENS_API = "https://" + "www.clanker.world/api/tokens";

export default function Home() {
  const [account, setAccount] = useState<`0x${string}` | null>(null);
  const [view, setView] = useState<"explore" | "create" | "claim">("create");
  const [query, setQuery] = useState("");
  const [tokens, setTokens] = useState<any[]>([]);
  const [form, setForm] = useState({ name: "", symbol: "", logoUrl: "", fee: 3, devBuy: "" });
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deployed, setDeployed] = useState("");
  const [copied, setCopied] = useState(false);
  const [claim, setClaim] = useState({ token: "", recipient: PLATFORM as string });
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const getEth = () => (window as unknown as { ethereum?: Parameters<typeof custom>[0] }).ethereum;
  const sdk = (addr?: `0x${string}`, eth?: Parameters<typeof custom>[0]) =>
    new Clanker({
      ...(addr && eth ? { wallet: createWalletClient({ account: addr, chain: base, transport: custom(eth) }) as any } : {}),
      publicClient: createPublicClient({ chain: base, transport: http() }) as any,
    }) as any;

  async function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    setStatus("Mengunggah foto ke IPFS...");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const json = await (await fetch("/api/upload", { method: "POST", body: fd })).json();
      if (!json?.uri) return setStatus(json?.error ?? "Gagal unggah foto.");
      setForm((f) => ({ ...f, logoUrl: json.uri }));
      setStatus("Logo siap diunggah.");
    } catch { setStatus("Gagal unggah foto."); }
    finally { setUploading(false); }
  }

  async function connect() {
    const eth = getEth();
    if (!eth) return setStatus("Buka lewat browser aplikasi dompet."), null;
    try { await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: "0x2105" }] }); } catch {}
    const [addr] = (await eth.request({ method: "eth_requestAccounts" })) as `0x${string}`[];
    setAccount(addr ?? null);
    if (addr) setStatus(`Terhubung: ${addr}`);
    return addr ?? null;
  }

  async function reload() {
    try {
      const qs = new URLSearchParams({ limit: "12", ...(query.trim() ? { q: query.trim() } : {}) });
      const data = await (await fetch(`${TOKENS_API}?${qs}`)).json();
      setTokens(Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []);
    } catch { setTokens([]); }
  }

  useEffect(() => { reload(); }, []);

  async function onCopy() {
    if (!deployed) return;
    try {
      await navigator.clipboard.writeText(deployed);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { setStatus(`Salin manual: ${deployed}`); }
  }

  async function onDeploy(e: React.FormEvent) {
    e.preventDefault();
    const eth = getEth();
    if (!eth) return setStatus("Buka lewat browser aplikasi dompet.");
    if (!form.logoUrl || form.logoUrl === "ipfs://") return setStatus("Pilih foto logo dari galeri dulu.");
    const buyEth = Number(form.devBuy);
    setBusy(true);
    setDeployed("");
    try {
      const creator = account ?? (await connect());
      if (!creator) return;
      const res = await sdk(creator, eth).deploy({
        name: form.name,
        symbol: form.symbol,
        image: form.logoUrl,
        pool: { pairedToken: "WETH" },
        buyFee: form.fee,
        sellFee: form.fee,
        ...(buyEth > 0 ? { devBuy: { ethAmount: form.devBuy.trim() } } : {}),
        rewards: {
          recipients: [
            { admin: creator, recipient: creator, bps: 8000 },
            { admin: PLATFORM, recipient: PLATFORM, bps: 2000 },
          ],
        },
      });
      if (res?.error) return setStatus(`Gagal: ${res.error.message ?? String(res.error)}`);
      const rc = await res.waitForTransaction();
      if (rc?.error) return setStatus(`Gagal: ${rc.error.message ?? String(rc.error)}`);
      setDeployed(rc.address);
      setClaim((c) => ({ ...c, token: rc.address }));
      setStatus("Token berhasil diluncurkan.");
    } catch (err: any) { setStatus(`Gagal: ${err?.shortMessage ?? err?.message ?? String(err)}`); }
    finally { setBusy(false); }
  }

  async function onCheck() {
    if (!claim.token.trim().startsWith("0x")) return setStatus("Isi alamat kontrak token (0x...) dulu.");
    setBusy(true);
    try {
      const amt: bigint = await sdk().availableRewards({ token: claim.token.trim() as `0x${string}`, rewardRecipient: claim.recipient.trim() as `0x${string}` });
      setStatus(`Saldo tersedia: ${formatEther(amt)} WETH`);
    } catch (err: any) { setStatus(`Gagal cek: ${err?.shortMessage ?? err?.message ?? String(err)}`); }
    finally { setBusy(false); }
  }

  async function onClaim(e: React.FormEvent) {
    e.preventDefault();
    const eth = getEth();
    if (!eth) return setStatus("Buka lewat browser aplikasi dompet.");
    if (!claim.token.trim().startsWith("0x")) return setStatus("Isi alamat kontrak token (0x...) dulu.");
    setBusy(true);
    try {
      const caller = account ?? (await connect());
      if (!caller) return;
      const out = await sdk(caller, eth).claimRewards({ token: claim.token.trim() as `0x${string}`, rewardRecipient: claim.recipient.trim() as `0x${string}` });
      if (out?.error) return setStatus(`Gagal klaim: ${out.error.message ?? String(out.error)}`);
      setStatus(`Klaim berhasil! Tx: ${out.txHash}`);
    } catch (err: any) { setStatus(`Gagal klaim: ${err?.shortMessage ?? err?.message ?? String(err)}`); }
    finally { setBusy(false); }
  }

  return <LaunchUI account={account} view={view} setView={setView} query={query} setQuery={setQuery} tokens={tokens} reload={reload} pickToken={(a: string) => { setClaim((c) => ({ ...c, token: a })); setView("claim"); }} form={form} setForm={setForm} preview={preview} uploading={uploading} onPickPhoto={onPickPhoto} deployed={deployed} copied={copied} onCopy={onCopy} claim={claim} setClaim={setClaim} status={status} busy={busy} connect={connect} onDeploy={onDeploy} onCheck={onCheck} onClaim={onClaim} />;
}
