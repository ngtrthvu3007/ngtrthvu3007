// The rules of the admin, and who can open it. It needs a built site, because next dev lets everybody in:
// SESSION_SECRET=<the one of that site> npm run check:admin -- <address>
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { originalProjects, stack } from "@/constants/content";
import { patterns } from "@/constants/patterns";
import { sessionSeconds } from "@/constants/session";
import { site } from "@/constants/site";
import { tools } from "@/constants/tools";
import { contrast } from "@/utils/contrast";
import { imageTypeOf } from "@/utils/imageFile";
import { blocksOf, changeBlock, gridColumns, placeBlock, resizeRow } from "@/utils/layout";
import { createSession, isSession } from "@/utils/session";
import { hasRequired, isSavedSite } from "@/utils/siteCheck";
import { admin, sampleProject, sampleRows, samples, sampleSite, textBlock } from "./constants.mjs";
import { SiteClient } from "./siteClient.mjs";

const secret = process.env.SESSION_SECRET;
assert.ok(secret, "SESSION_SECRET is missing");
const client = new SiteClient();

describe("Tools", () => {
  const ids = tools.map(({ id }) => id);

  test("every icon has a file, and every file is used", () => {
    const icons = tools.flatMap(({ icon }) => icon ?? []);
    const files = readdirSync("public/stack").map((file) => `/stack/${file}`);
    assert.deepEqual(icons.toSorted(), files.toSorted());
  });
  test("no id is used twice", () => assert.equal(new Set(ids).size, ids.length));
  test("home and projects only use known tools", () => {
    const used = [...stack, ...originalProjects.flatMap((project) => project.stack)];
    const unknown = used.filter((id) => !ids.includes(id));
    assert.deepEqual(unknown, []);
  });
});

describe("Contrast of two colours", () => {
  test("black on white is 21", () => assert.equal(contrast("#000000", "#ffffff"), 21));
  test("the order does not matter", () => assert.equal(contrast("#ffffff", "#000000"), 21));
  test("grey on white is 4.48", () => assert.equal(contrast("#777777", "#ffffff").toFixed(2), "4.48"));
});

// The rows start as "12|3|4" and "": blocks 1 and 2 in the first column, 3 and 4 in the next ones, and an empty row
describe("Layout", () => {
  const [full, empty] = sampleRows;
  const draw = ({ columns }) => columns.map((blocks) => blocks.map(({ id }) => id).join("")).join("|");
  const check = (rows, expected) => assert.deepEqual(rows.map(draw), expected);

  test("a block moves down in its column", () =>
    check(placeBlock(sampleRows, textBlock("1"), "a", 0, 1), ["21|3|4", ""]));
  test("a block moves to another column", () =>
    check(placeBlock(sampleRows, textBlock("3"), "a", 0), ["123||4", ""]));
  test("a block moves to another row", () => check(placeBlock(sampleRows, textBlock("4"), "b", 0), ["12|3|", "4"]));
  test("a block is deleted", () => check(changeBlock(sampleRows, "2", () => undefined), ["1|3|4", ""]));
  test("fewer columns keep every block", () => {
    check([resizeRow(full, "1")], ["1234"]);
    check([resizeRow(full, "2:1")], ["12|34"]);
  });
  test("more columns start empty", () => check([resizeRow(empty, "1:1:1:1")], ["|||"]));
  test("all blocks are counted", () => assert.equal(blocksOf(sampleRows).length, 4));
  test("widths become CSS", () => assert.equal(gridColumns("2:auto"), "minmax(0,2fr) auto"));
});

describe("What can be saved", () => {
  const siteWith = (changes) => ({ ...sampleSite, ...changes });
  const siteWithProject = (changes) => siteWith({ projects: [{ ...sampleProject, ...changes }] });
  const { rows, seo } = sampleSite;

  test("a complete site", () => assert.ok(isSavedSite(sampleSite) && hasRequired(sampleSite)));
  test("a complete project", () => assert.ok(isSavedSite(siteWithProject()) && hasRequired(siteWithProject())));
  test("a hidden project that is half written", () =>
    assert.ok(hasRequired(siteWithProject({ headline: "", hidden: true }))));

  test("not: something that is no site", () =>
    samples.notSites.forEach((wrong) => assert.ok(!isSavedSite(wrong), JSON.stringify(wrong))));
  test("not: no place for the page", () => assert.ok(!isSavedSite(siteWith({ rows: [] }))));
  test("not: two places for the page", () => assert.ok(!isSavedSite(siteWith({ rows: [...rows, ...rows] }))));
  test("not: no logo", () => assert.ok(!isSavedSite(siteWith({ master: { logo: [] } }))));
  test("not: an empty site name", () =>
    assert.ok(!hasRequired(siteWith({ seo: { ...seo, site: { ...seo.site, name: " " } } }))));
  test("not: two projects with one name", () =>
    assert.ok(!isSavedSite(siteWith({ projects: [sampleProject, sampleProject] }))));
  test("not: a project without a name", () => assert.ok(!isSavedSite(siteWithProject({ name: " " }))));
  test("not: a link without values", () => assert.ok(!isSavedSite(siteWithProject({ links: [{ id: "a" }] }))));
  test("not: a shown project without a headline", () => assert.ok(!hasRequired(siteWithProject({ headline: "" }))));
});

describe("What can be typed or uploaded", () => {
  const check = (pattern, { good, bad }) => {
    good.forEach((text) => assert.match(text, pattern));
    bad.forEach((text) => assert.doesNotMatch(text, pattern));
  };
  const bytesOf = (text) => Uint8Array.from(text, (letter) => letter.charCodeAt(0));

  test("links", () => check(patterns.link, samples.links));
  test("project names", () => check(patterns.projectName, samples.projectNames));
  test("file endings", () => check(patterns.extension, samples.extensions));
  test("addresses of uploaded pictures", () => check(patterns.uploadedImage, samples.uploads));
  test("pictures are known by their content", () =>
    Object.entries(samples.images).forEach(([path, type]) => assert.equal(imageTypeOf(readFileSync(path)), type)));
  test("other files are refused", () =>
    samples.notImages.forEach((text) => assert.ok(!imageTypeOf(bytesOf(text)), text)));
});

describe("Session", () => {
  const session = createSession(1, secret, 0);

  test("is valid for its owner", () => assert.ok(isSession(session, 1, secret, 1)));
  test("not for another account", () => assert.ok(!isSession(session, 2, secret, 1)));
  test("not with another secret", () => assert.ok(!isSession(session, 1, `${secret}x`, 1)));
  test("not after it ended", () => assert.ok(!isSession(session, 1, secret, sessionSeconds * 1000)));
  test("not when somebody made it longer", () => {
    const longer = session.replace(/^1\.\d+/, "1.9999999999999");
    assert.ok(!isSession(longer, 1, secret, 1));
  });
});

describe("Screens", { concurrency: true }, () => {
  // The cookie has another name on a built site than under next dev
  const cookieOf = (id) => ["admin", "__Host-admin"].map((name) => `${name}=${createSession(id, secret)}`).join("; ");
  const open = (screen, id) =>
    client.fetch(`/admin/${screen}`, { headers: id ? { cookie: cookieOf(id) } : {}, redirect: "manual" });
  const checkClosed = async (screen, id) => {
    const response = await open(screen, id);
    assert.equal(response.status, 307, `open to ${id ? "another account" : "visitors"}`);
    assert.match(response.headers.get("location"), /\/admin\/login\/$/);
  };

  admin.screens.forEach((screen) =>
    test(`/admin/${screen} opens for the owner only`, async () => {
      await checkClosed(screen);
      await checkClosed(screen, site.githubId + 1);
      assert.equal((await open(screen, site.githubId)).status, 200);
    }),
  );
  admin.missingScreens.forEach((screen) =>
    test(`/admin/${screen} does not exist`, async () =>
      assert.equal((await open(screen, site.githubId)).status, 404)),
  );
});
