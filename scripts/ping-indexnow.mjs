#!/usr/bin/env node
/**
 * AiAon Tech — IndexNow Auto-Ping Script (Bing / Copilot / ChatGPT Search Discovery)
 * Fetches all canonical URLs from https://www.aiaon.tech/sitemap.xml and submits them to api.indexnow.org.
 * Zero external dependencies — runs on Node.js 18+ natively.
 */

const HOST = "www.aiaon.tech";
const KEY = process.env.INDEXNOW_KEY || "a1a0n7e2c4h9b2d6f8e1a3c5b7d9e0f2";
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_URL = `https://${HOST}/sitemap.xml`;

async function main() {
  console.log(`[IndexNow] Verifying key file at ${KEY_LOCATION}...`);
  const keyRes = await fetch(KEY_LOCATION, {
    headers: { "User-Agent": "AiAonTech-IndexNow/1.0" },
  });
  if (!keyRes.ok) {
    throw new Error(`Key verification file not reachable (${keyRes.status}): ${KEY_LOCATION}`);
  }
  const keyText = (await keyRes.text()).trim();
  if (keyText !== KEY) {
    throw new Error(`Key file mismatch: expected "${KEY}", got "${keyText}"`);
  }
  console.log(`[IndexNow] Key verified OK.`);

  console.log(`[IndexNow] Fetching sitemap from ${SITEMAP_URL}...`);
  const smRes = await fetch(SITEMAP_URL, {
    headers: { "User-Agent": "AiAonTech-IndexNow/1.0" },
  });
  if (!smRes.ok) {
    throw new Error(`Failed to fetch sitemap (${smRes.status})`);
  }
  const xml = await smRes.text();
  const urls = Array.from(xml.matchAll(/<loc>(.*?)<\/loc>/g), (m) => m[1].trim()).filter((u) =>
    u.startsWith(`https://${HOST}`)
  );

  if (urls.length === 0) {
    throw new Error("No valid URLs found in sitemap.xml");
  }

  console.log(`[IndexNow] Submitting ${urls.length} URLs to https://api.indexnow.org/IndexNow...`);
  const submitRes = await fetch("https://api.indexnow.org/IndexNow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      host: HOST,
      key: KEY,
      keyLocation: KEY_LOCATION,
      urlList: urls,
    }),
  });

  const bodyText = await submitRes.text().catch(() => "");
  if (submitRes.status === 200 || submitRes.status === 202) {
    console.log(
      `[IndexNow] SUCCESS! HTTP ${submitRes.status} — Submitted ${urls.length} URLs to Bing/IndexNow.`
    );
  } else {
    throw new Error(`IndexNow rejected request (HTTP ${submitRes.status}): ${bodyText}`);
  }
}

main().catch((err) => {
  console.error(`[IndexNow] ERROR:`, err.message || err);
  process.exit(1);
});
