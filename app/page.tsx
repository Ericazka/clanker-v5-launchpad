"use client";

import { useState } from "react";
import { Clanker } from "clanker-sdk/v5";
import { createPublicClient, createWalletClient, custom, http } from "viem";
import { base } from "viem/chains";

const DOMPET_PLATFORM = "0x4c296b0c89c817d82c7b560ec813c3964316eb7d" as `0x${string}`;
const WETH_BASE = "0x4200000000000000000000000000000000000006" as `0x${string}`;

export default function Home() {
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const imageState = useState("ipfs://");
  const image = imageState.at(0) ?? "ipfs://";
  const setImage = imageState.at(1) as (v: string) => void;
  const [fee, setFee] = useState(3);
  const [status, setStatus] = useState("");

  async function deployToken(e: React.FormEvent) {
    e.preventDefault();
    const eth = (window as unknown as { ethereum?: Parameters<typeof custom>[0] }).ethereum;
    if (!eth) return setStatus("Buka halaman ini lewat browser aplikasi dompet.");

    setStatus("Menghubungkan dompet...");
    const accounts = (await eth.request({ method: "eth_requestAccounts" })) as `0x${string}`[];
    const creator = accounts[0];
    if (!creator) return setStatus("Alamat dompet tidak ditemukan.");

    const wallet = createWalletClient({ account: creator, chain: base, transport: custom(eth) });
    const publicClient = createPublicClient({ chain: base, transport: http() });

    setStatus("Mengirim transaksi deploy...");
    const clanker = new Clanker({ wallet: wallet as any, publicClient: publicClient as any });
    const res = await (clanker as any).deploy({
      name,
      symbol,
      image,
      pair: WETH_BASE,
      buyFee: fee,
      sellFee: fee,
      rewards: [
        { admin: creator, recipient: creator, bps: 8000 },
        { admin: DOMPET_PLATFORM, recipient: DOMPET_PLATFORM, bps: 2000 },
      ],
    });
    const receipt = await res.waitForTransaction();
    setStatus(`Berhasil! Token: ${receipt.address}`);
  }

  return (
    <main>
      <h1>Deploy Token Clanker v5</h1>
      <p>Pasangan: WETH (Base) | Bagi hasil sisa pajak: 80% kreator, 20% platform.</p>
      <form onSubmit={deployToken} style={{ display: "grid", gap: 10 }}>
        <input placeholder="Nama token" value={name} onChange={(e) => setName(e.target.value)} required />
        <input placeholder="Simbol (mis. NSR)" value={symbol} onChange={(e) => setSymbol(e.target.value)} required />
        <input placeholder="URI logo (ipfs://... atau https://...)" value={image} onChange={(e) => setImage(e.target.value)} required />
        <input type="number" min={1} max={10} value={fee} onChange={(e) => setFee(Number(e.target.value))} />
        <button type="submit">Deploy Token</button>
      </form>
      <p>{status}</p>
    </main>
  );
}
