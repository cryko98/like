// Community uploads, stored in Vercel Blob. No database: everything needed to
// show a picture is in its path — uploads/<tab>/<time>-<random>--<title>.<ext>
//
//   GET    /api/uploads                 list every upload, newest first
//   POST   /api/uploads?tab=&title=     upload one image (raw body)
//   GET    /api/uploads?auth=1          check the admin token (x-admin-token header)
//   DELETE /api/uploads?url=            remove one (needs the x-admin-token header)
import { put, list, del } from "@vercel/blob";
import { timingSafeEqual, randomBytes } from "node:crypto";

const TABS = ["pfps", "memes"];
const MAX_BYTES = 4 * 1024 * 1024;
const MAX_UPLOADS = 3000;

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });

// Trust the bytes, not the Content-Type header.
function sniff(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return ["jpg", "image/jpeg"];
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return ["png", "image/png"];
  if (b.subarray(0, 4).toString() === "RIFF" && b.subarray(8, 12).toString() === "WEBP") return ["webp", "image/webp"];
  return null;
}

const slug = (s) =>
  String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

async function all() {
  const blobs = [];
  let cursor;
  do {
    const page = await list({ prefix: "uploads/", cursor, limit: 1000 });
    blobs.push(...page.blobs);
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return blobs;
}

function toItem(blob) {
  const m = blob.pathname.match(/^uploads\/(pfps|memes)\/(\d+)-[a-z0-9]+--([a-z0-9-]*)\.\w+$/);
  if (!m) return null;
  return { src: blob.url, tab: m[1], at: Number(m[2]), title: m[3].replace(/-/g, " ") || "thumbs up" };
}

function isAdmin(request) {
  const expected = Buffer.from(process.env.ADMIN_TOKEN || "");
  const given = Buffer.from(request.headers.get("x-admin-token") || "");
  return expected.length > 0 && given.length === expected.length && timingSafeEqual(given, expected);
}

async function GET(request) {
  if (new URL(request.url).searchParams.has("auth")) {
    const noStore = { "cache-control": "no-store" };
    return isAdmin(request) ? json({ ok: true }, 200, noStore) : json({ error: "Wrong admin token." }, 401, noStore);
  }
  const items = (await all()).map(toItem).filter(Boolean).sort((a, b) => b.at - a.at);
  return json(items, 200, { "cache-control": "public, s-maxage=5, stale-while-revalidate=30" });
}

async function POST(request) {
  const url = new URL(request.url);
  const tab = url.searchParams.get("tab");
  if (!TABS.includes(tab)) return json({ error: "Pick PFPs or Memes." }, 400);

  if (Number(request.headers.get("content-length")) > MAX_BYTES) return json({ error: "That picture is too big." }, 413);
  const body = Buffer.from(await request.arrayBuffer());
  if (!body.length) return json({ error: "No picture received." }, 400);
  if (body.length > MAX_BYTES) return json({ error: "That picture is too big." }, 413);

  const kind = sniff(body);
  if (!kind) return json({ error: "Only JPG, PNG or WebP pictures." }, 415);
  if ((await all()).length >= MAX_UPLOADS) return json({ error: "The gallery is full for now." }, 507);

  const [ext, contentType] = kind;
  const name = `uploads/${tab}/${Date.now()}-${randomBytes(5).toString("hex")}--${slug(url.searchParams.get("title"))}.${ext}`;
  const blob = await put(name, body, { access: "public", contentType, addRandomSuffix: false });
  return json(toItem(blob), 201);
}

async function DELETE(request) {
  if (!isAdmin(request)) return json({ error: "Wrong admin token." }, 401);
  const target = new URL(request.url).searchParams.get("url") || "";
  const match = (await all()).find((b) => b.url === target);
  if (!match) return json({ error: "No such upload." }, 404);
  await del(match.url);
  return json({ ok: true });
}

export default {
  async fetch(request) {
    try {
      if (request.method === "GET") return await GET(request);
      if (request.method === "POST") return await POST(request);
      if (request.method === "DELETE") return await DELETE(request);
      return json({ error: "Method not allowed." }, 405);
    } catch (err) {
      console.error(err);
      return json({ error: "Something went wrong. Try again." }, 500);
    }
  },
};
