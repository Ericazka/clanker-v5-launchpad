"use client";
import { useEffect, useState } from "react";
import { Clanker } from "clanker-sdk/v5";
import { createPublicClient, createWalletClient, custom, formatEther, http } from "viem";
import { SUPPORTED_CHAINS } from "./chains";
import { buildTokenMetadata } from "./metadata";
import LaunchUI from "./ui";

const PLATFORM = "0x4c296b0c89c817d82c7b560ec813c3964316eb7d" as `0x${string}`;
const TOKENS_API = "https://" + "www.clanker.world/api/tokens";
const PROXIED_CHAINS = new Set([196, 5042, 99901, 4663]);

export default function Home() {
  const [account, setAccount] = useState<`0x${string}` | null>(null);
  const [view, setView] = useState<"explore" | "create" | "claim">("create");
  const [chainKey, setChainKey] = useState("base");
  const [query, setQuery] = useState("");
  const [tokens, setTokens] = useState<any[]>([]);
  const [form, setForm] = useState({
    name: "",
    symbol: "",
    logoUrl: "",
    fee: 3,
    devBuy: "",
    description: "",
    website: "",
    twitter: "",
    telegram: "",
  });
  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [deployed, setDeployed] = useState("");
  const [copied, setCopied] = useState(false);
  const [claim, setClaim] = useState({ token: "", recipient: PLATFORM as string });
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const selected = SUPPORTED_CHAINS.find((c) => c.key === chainKey) ?? SUPPORTED_CHAINS[0];
  const getEth = () => (window as unknown as { ethereum?: Parameters<typeof custom>[0] }).ethereum;

  const getRpcUrl = (target = selected) => {
    if (PROXIED_CHAINS.has(target.chain.id) && typeof window !== "undefined") {
      return `${window.location.origin}/api/rpc?chainId=${target.chain.id}`;
    }
    return target.chain.rpcUrls.default.http[0];
  };

  const sdk = (addr?: `0x${string}`, eth?: Parameters<typeof custom>[0], target = selected) => {
    const rpcUrl = getRpcUrl(target);
    return new Clanker({
      ...(addr && eth
        ? { wallet: createWalletClient({ account: addr, chain: target.chain, transport: custom(eth) }) as any }
        : {}),
      publicClient: createPublicClient({
        chain: target.chain,
        transport: rpcUrl ? http(rpcUrl) : http(),
      }) as any,
    }) as any;
  };

  async function switchToChain(eth: Parameters<typeof custom>[0], target = selected) {
    const hexId = `0x${target.chain.id.toString(16)}`;
    try {
      await eth.request({ method: "wallet_switchEthereumChain", params: [{ chainId: hexId }] });
    } catch (err: any) {
      if (err?.code === 4902) {
        const wc = createWalletClient({ chain: target.chain, transport: custom(eth) });
        await wc.addChain({ chain: target.chain });
      }
    }
  }

  async function onSelectChain(key: string) {
    const next = SUPPORTED_CHAINS.find((c) => c.key === key) ?? SUPPORTED_CHAINS[0];
    setChainKey(next.key);
    setStatus(`Jaringan dipilih: ${next.label}`);
    const eth = getEth();
    if (eth && account) {
      try {
        await switchToChain(eth, next);
      } catch {}
    }
  }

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
    } catch {
      setStatus("Gagal unggah foto.");
    } finally {
      setUploading(false);
    }
  }

  async function connect(target = selected) {
    const eth = getEth();
    if (!eth) return setStatus("Buka lewat browser aplikasi dompet."), null;
    await switchToChain(eth, target);
    const [addr] = (await eth.request({ method: "eth_requestAccounts" })) as `0x${string}`[];
    setAccount(addr ?? null);
    if (addr) setStatus(`Terhubung (${target.label}): ${addr}`);
    return addr ?? null;
  }

  async function reload() {
    try {
      const qs = new URLSearchParams({ limit: "12", ...(query.trim() ? { q: query.trim() } : {}) });
      const data = await (await fetch(`${TOKENS_API}?${qs}`)).json();
      setTokens(Array.isArray(data?.data) ? data.data : Array.isArray(data) ? data : []);
    } catch {
      setTokens([]);
    }
  }

  useEffect(() => {
    reload();
  }, []);

  async function onCopy() {
    if (!deployed) return;
    try {
      await navigator.clipboard.writeText(deployed);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setStatus(`Salin manual: ${deployed}`);
    }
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
      const creator = account ?? (await connect(selected));
      if (!creator) return;
      await switchToChain(eth, selected);
      const meta = buildTokenMetadata({
        description: form.description,
        website: form.website,
        twitter: form.twitter,
        telegram: form.telegram,
      });
      const client = sdk(creator, eth, selected);
      const res = await client.deploy({
        name: form.name,
        symbol: form.symbol,
        image: form.logoUrl,
        ...(meta ? { metadata: meta.payload } : {}),
        ...(selected.key === "base" ? { pool: { pairedToken: "WETH" } } : {}),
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
      if (meta && rc?.address) {
        setStatus("Menyimpan deskripsi & tautan sosial...");
        try {
          await client.updateMetadata({
            token: rc.address as `0x${string}`,
            metadata: meta.json,
          });
        } catch {}
      }
      setDeployed(rc.address);
      setClaim((c) => ({ ...c, token: rc.address }));
      setStatus(`Token berhasil diluncurkan di ${selected.label}.`);
    } catch (err: any) {
      setStatus(`Gagal: ${err?.shortMessage ?? err?.message ?? String(err)}`);
    } finally {
      setBusy(false);
    }
  }

  async function onCheck() {
    if (!claim.token.trim().startsWith("0x")) return setStatus("Isi alamat kontrak token (0x...) dulu.");
    setBusy(true);
    try {
      const amt: bigint = await sdk().availableRewards({
        token: claim.token.trim() as `0x${string}`,
        rewardRecipient: claim.recipient.trim() as `0x${string}`,
      });
      setStatus(`Saldo tersedia (${selected.label}): ${formatEther(amt)}`);
    } catch (err: any) {
      setStatus(`Gagal cek: ${err?.shortMessage ?? err?.message ?? String(err)}`);
    } finally {
      setBusy(false);
    }
  }

  async function onClaim(e: React.FormEvent) {
    e.preventDefault();
    const eth = getEth();
    if (!eth) return setStatus("Buka lewat browser aplikasi dompet.");
    if (!claim.token.trim().startsWith("0x")) return setStatus("Isi alamat kontrak token (0x...) dulu.");
    setBusy(true);
    try {
      const caller = account ?? (await connect(selected));
      if (!caller) return;
      await switchToChain(eth, selected);
      const out = await sdk(caller, eth, selected).claimRewards({
        token: claim.token.trim() as `0x${string}`,
        rewardRecipient: claim.recipient.trim() as `0x${string}`,
      });
      if (out?.error) return setStatus(`Gagal klaim: ${out.error.message ?? String(out.error)}`);
      setStatus(`Klaim berhasil! Tx: ${out.txHash}`);
    } catch (err: any) {
      setStatus(`Gagal klaim: ${err?.shortMessage ?? err?.message ?? String(err)}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <LaunchUI
      account={account}
      view={view}
      setView={setView}
      chainKey={chainKey}
      onSelectChain={onSelectChain}
      selectedChain={selected}
      query={query}
      setQuery={setQuery}
      tokens={tokens}
      reload={reload}
      pickToken={(a: string) => {
        setClaim((c) => ({ ...c, token: a }));
        setView("claim");
      }}
      form={form}
      setForm={setForm}
      preview={preview}
      uploading={uploading}
      onPickPhoto={onPickPhoto}
      deployed={deployed}
      copied={copied}
      onCopy={onCopy}
      claim={claim}
      setClaim={setClaim}
      status={status}
      busy={busy}
      connect={() => connect(selected)}
      onDeploy={onDeploy}
      onCheck={onCheck}
      onClaim={onClaim}
    />
  );
}
