const RPC_MAP: Record<string, string[]> = {
  "196": ["https://xlayerrpc.okx.com", "https://rpc.xlayer.tech", "https://196.rpc.thirdweb.com"],
  "5042": ["https://rpc.mainnet.arc.io", "https://arc-rpc.publicnode.com", "https://5042.rpc.thirdweb.com"],
  "99901": ["https://rpc.elysium.kinetiq.xyz"],
  "4663": ["https://rpc.mainnet.chain.robinhood.com", "https://4663.rpc.thirdweb.com"],
};

export async function POST(req: Request) {
  const chainId = new URL(req.url).searchParams.get("chainId") || "";
  const urls = RPC_MAP[chainId];
  if (!urls?.length) {
    return Response.json({ error: "Chain tidak didukung" }, { status: 400 });
  }
  const body = await req.text();
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body,
      });
      const text = await res.text();
      if (res.ok && text.trim().startsWith("{")) {
        return new Response(text, {
          status: 200,
          headers: { "content-type": "application/json" },
        });
      }
    } catch {}
  }
  return Response.json({ error: "Semua RPC gagal dihubungi" }, { status: 502 });
}
