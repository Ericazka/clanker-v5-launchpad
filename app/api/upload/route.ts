import { NextResponse } from "next/server";

const PINATA_UPLOAD = "https://" + "api.pinata.cloud/pinning/pinFileToIPFS";

export async function POST(req: Request) {
  const jwt = process.env.PINATA_JWT;
  if (!jwt) return NextResponse.json({ error: "Isi PINATA_JWT di Vercel dulu." }, { status: 500 });
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Pilih foto dulu." }, { status: 400 });
  const body = new FormData();
  body.append("file", file);
  const res = await fetch(PINATA_UPLOAD, {
    method: "POST",
    headers: { Authorization: `Bearer ${jwt}` },
    body,
  });
  const json = await res.json();
  if (!res.ok || !json?.IpfsHash) return NextResponse.json({ error: "Gagal unggah ke IPFS." }, { status: 500 });
  return NextResponse.json({ uri: `ipfs://${json.IpfsHash}` });
}
