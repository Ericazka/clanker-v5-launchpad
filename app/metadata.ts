export type SocialLink = {
  platform: "website" | "x" | "telegram";
  url: string;
};

function normalizeUrl(input: string, prefix?: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (prefix) return `${prefix}${trimmed.replace(/^@/, "")}`;
  return `https://${trimmed}`;
}

export function buildTokenMetadata(form: {
  description: string;
  website: string;
  twitter: string;
  telegram: string;
}) {
  const socialMediaUrls: SocialLink[] = [];

  const websiteUrl = normalizeUrl(form.website);
  const twitterUrl = normalizeUrl(form.twitter, "https://x.com");
  const telegramUrl = normalizeUrl(form.telegram, "https://t.me");

  if (websiteUrl) socialMediaUrls.push({ platform: "website", url: websiteUrl });
  if (twitterUrl) socialMediaUrls.push({ platform: "x", url: twitterUrl });
  if (telegramUrl) socialMediaUrls.push({ platform: "telegram", url: telegramUrl });

  const description = form.description.trim();
  if (!description && socialMediaUrls.length === 0) return null;

  const payload = {
    ...(description ? { description } : {}),
    ...(socialMediaUrls.length ? { socialMediaUrls } : {}),
  };

  return {
    payload,
    json: JSON.stringify(payload),
  };
}
