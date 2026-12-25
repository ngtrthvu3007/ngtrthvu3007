// Run the site with a known SESSION_SECRET, then: SESSION_SECRET=<the same> npm run check:admin -- http://localhost:3000
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { createSession, isSession, sessionSeconds } from "./lib/session.ts";
import { site } from "./constants/site.ts";
import { projects, stack } from "./lib/content.ts";
import { patterns } from "./constants/patterns.ts";
import { tools } from "./constants/tools.ts";

const secret = process.env.SESSION_SECRET;
assert.ok(secret, "SESSION_SECRET is missing");
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");

const icons = tools.flatMap(({ icon }) => icon ?? []);
const files = readdirSync("public/stack").map((file) => `/stack/${file}`);
assert.deepEqual(icons.toSorted(), files.toSorted(), "constants/tools.ts and public/stack differ");
const ids = tools.map(({ id }) => id);
assert.equal(new Set(ids).size, ids.length, "two tools with one id");
const used = [...stack, ...projects.flatMap((project) => project.stack)];
assert.deepEqual(
  used.filter((id) => !ids.includes(id)),
  [],
  "unknown tools",
);

const old = createSession(1, secret, 0);
assert.ok(isSession(old, 1, secret, 1));
assert.ok(!isSession(old, 2, secret, 1), "another account");
assert.ok(!isSession(old, 1, `${secret}x`, 1), "another secret");
assert.ok(!isSession(old, 1, secret, sessionSeconds * 1000), "an old session");
assert.ok(!isSession(old.replace(/^1\.\d+/, "1.9999999999999"), 1, secret, 1), "a longer session");

const cookieFor = (id) => ["admin", "__Host-admin"].map((name) => `${name}=${createSession(id, secret)}`).join("; ");
const open = (page, id) =>
  fetch(`${base}/admin/${page}`, { headers: id ? { cookie: cookieFor(id) } : {}, redirect: "manual" });

const screens = [
  "",
  "projects/",
  "projects/new/",
  "projects/tw-fuse/",
  "notes/",
  "notes/new/",
  "notes/the-bugs-between-requests/",
  "layout/",
  "colors/",
  "seo/",
  "images/",
  "master/links/",
  "master/icons/",
  "master/tools/",
  "master/files/",
  "master/catalogs/",
  "master/topics/",
  "master/stages/",
];

await Promise.all(
  screens.map(async (page) => {
    for (const id of [undefined, 1]) {
      const response = await open(page, id);
      assert.equal(response.status, 307, `/admin/${page} is open to ${id ?? "visitors"}`);
      assert.match(response.headers.get("location"), /\/admin\/login\/$/);
    }
    assert.equal((await open(page, site.githubId)).status, 200, `/admin/${page}`);
  }),
);
for (const page of ["projects/no-such-project/", "master/no-such-type/", "master/images/"]) {
  assert.equal((await open(page, site.githubId)).status, 404, page);
}
const goodLinks = ["/#projects", "/writing/", "#contact", "https://a.b/c", "mailto:a@b.c", "tel:+84"];
const badLinks = ["projects", "//evil.example", "javascript:alert(1)", "https://a b"];
for (const link of goodLinks) assert.match(link, patterns.link);
for (const link of badLinks) assert.doesNotMatch(link, patterns.link);
for (const ending of [".svg", ".mp4"]) assert.match(ending, patterns.extension);
for (const ending of ["jpg", ".*", ".", ".jpg,.png"]) assert.doesNotMatch(ending, patterns.extension);

console.log(`Admin ok: ${base}`);
