// Run the site with a known SESSION_SECRET, then: SESSION_SECRET=<the same> npm run check:admin -- http://localhost:3000
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createSession, isSession, sessionSeconds } from "./lib/session.ts";
import { site } from "./constants/site.ts";
import { blocksOf, changeBlock, placeBlock, resizeRow, shares } from "./lib/layoutRows.ts";
import { imageTypeOf } from "./lib/imageFile.ts";
import { hasRequired, isSavedSite } from "./lib/siteCheck.ts";
import { projects, stack } from "./lib/content.ts";
import { contrast } from "./lib/contrast.ts";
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

assert.equal(contrast("#000000", "#ffffff"), 21);
assert.equal(contrast("#ffffff", "#000000"), 21, "the order of the two colours must not matter");
assert.equal(contrast("#777777", "#ffffff").toFixed(2), "4.48");

const block = (id) => ({ id, kind: "text", values: {} });
const rows = [
  { id: "a", name: "A", widths: "1:1:1", columns: [[block("1"), block("2")], [block("3")], [block("4")]] },
  { id: "b", name: "B", widths: "1", columns: [[]] },
];
const shape = (some) =>
  some.map(({ columns }) => columns.map((blocks) => blocks.map(({ id }) => id).join("")).join("|"));
assert.deepEqual(shape(placeBlock(rows, block("1"), "a", 0, 1)), ["21|3|4", ""], "down in a column");
assert.deepEqual(shape(placeBlock(rows, block("3"), "a", 0)), ["123||4", ""], "to another column");
assert.deepEqual(shape(placeBlock(rows, block("4"), "b", 0)), ["12|3|", "4"], "to another row");
assert.deepEqual(shape(changeBlock(rows, "2", () => undefined)), ["1|3|4", ""], "delete");
assert.deepEqual(shape([resizeRow(rows[0], "1")]), ["1234"], "no block is lost with fewer columns");
assert.deepEqual(shape([resizeRow(rows[0], "2:1")]), ["12|34"]);
assert.deepEqual(shape([resizeRow(rows[1], "1:1:1:1")]), ["|||"]);
assert.equal(blocksOf(rows).length, 4);
assert.equal(shares("2:auto"), "minmax(0,2fr) auto");

const saved = {
  master: { logo: [{ id: "logo", label: "me" }] },
  rows: [{ id: "page", name: "Page", widths: "1", columns: [[{ id: "content", kind: "content", values: {} }]] }],
  home: [{ id: "intro", values: {} }],
  writing: {},
  colors: {},
  seo: { site: { name: "a", icon: "b", image: "c", imageAlt: "d", person: "e", feedTitle: "f" }, pages: {} },
};
assert.ok(isSavedSite(saved) && hasRequired(saved));
assert.ok(!hasRequired({ ...saved, seo: { ...saved.seo, site: { ...saved.seo.site, name: " " } } }), "an empty site name");
assert.ok(!isSavedSite({ ...saved, rows: [] }), "no place for the page");
assert.ok(!isSavedSite({ ...saved, rows: [...saved.rows, ...saved.rows] }), "two places for the page");
assert.ok(!isSavedSite({ ...saved, master: { logo: [] } }), "no logo");
for (const wrong of [undefined, null, [], "text", {}]) assert.ok(!isSavedSite(wrong));

const bytes = (text) => Uint8Array.from(text, (letter) => letter.charCodeAt(0));
assert.equal(imageTypeOf(readFileSync("public/img/og.jpg")), "jpg");
assert.equal(imageTypeOf(readFileSync("public/img/favicon-192.png")), "png");
assert.equal(imageTypeOf(readFileSync("public/img/avatar.webp")), "webp");
for (const wrong of ["", "<svg onload=alert(1)>", "RIFF1234WAVE", "GIF89a"]) assert.ok(!imageTypeOf(bytes(wrong)));
for (const path of ["/media/2026/a-1.webp", "/media/2026/a.b-1.jpg"]) assert.match(path, patterns.uploadedImage);
const notUploads = ["/media/2026/../../content/site/draft.json", "/media/2026/a.svg", "/img/og.jpg", "/media/tw-fuse/a.png"];
for (const path of notUploads) assert.doesNotMatch(path, patterns.uploadedImage);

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
  "master/logo/",
  "master/certificates/",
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
