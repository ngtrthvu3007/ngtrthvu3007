// What search engines read on a running site: npm run check:seo -- <address>
// Add "live" at the end for the real site, which search engines may show.
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { site } from "@/constants/site";
import { seo } from "./constants.mjs";
import { SiteClient } from "./siteClient.mjs";

const live = process.argv[3] === "live";
const client = new SiteClient();
const home = await client.page("/");
const paths = await client.sitemap();
const projects = paths.filter((path) => path.startsWith(site.projects) && path !== site.projects);
const writing = paths.filter((path) => path.startsWith(site.writing));
const notes = writing.filter((path) => path !== site.writing);

// True for every page of the site
const checkPage = async (page) => {
  assert.ok(page.title, "a title");
  assert.ok(page.description, "a description");
  assert.equal(page.canonical, site.url + page.path, "canonical");
  assert.equal(page.shareAddress, site.url + page.path, "og:url");
  assert.equal(page.headings, 1, "one h1");
  const image = new URL(page.shareImage);
  assert.equal(image.origin, site.url, "og:image");
  assert.equal(await client.status(image.pathname), 200, `${image.pathname} opens`);
};

describe("Home", () => {
  test("has the tags of every page", () => checkPage(home));
  test("has the title of the site", () => assert.equal(home.title, seo.homeTitle));
  test("tells who made the site", () => {
    const types = home.graph.map((node) => node["@type"]);
    assert.deepEqual(types, seo.homeGraph);
    assert.equal(home.graph.at(-1).name, site.author);
  });
  test(live ? "lets search engines in" : "keeps search engines out", () =>
    assert.equal(home.robots.includes("noindex"), !live, `robots is "${home.robots}"`),
  );
});

describe("Files", () => {
  test("icons and manifest open", () => Promise.all(seo.files.map((file) => client.read(file))));
  test("the old address of the CV leads to the new one", async () => {
    const response = await client.fetch("/NguyenTranTheVu_Fullstack_CV.pdf", { redirect: "manual" });
    assert.equal(response.status, 307);
    assert.equal(response.headers.get("location"), site.cv);
  });
  test("robots.txt names the sitemap", async () =>
    assert.ok((await client.read("/robots.txt")).includes(`Sitemap: ${site.url}/sitemap.xml`)));
  test("the sitemap lists home, projects and notes", () =>
    assert.ok(paths.includes("/") && projects.length && writing.includes(site.writing) && notes.length));
  test("the feed has the same notes as the sitemap", async () => {
    const feed = await client.page(site.feed);
    const links = [...feed.html.matchAll(/<link>([^<]+\.html)<\/link>/g)].map(([, address]) => address);
    assert.ok(home.feedTitle, "home links to the feed");
    assert.equal(feed.title, home.feedTitle);
    assert.deepEqual(links.toSorted(), notes.map((path) => site.url + path).toSorted());
  });
});

describe("Projects", { concurrency: true }, () => {
  projects.forEach((path) =>
    test(path, async () => {
      const page = await client.page(path);
      const [, , name] = path.split("/");
      const { least, most } = seo.projectDescriptionLength;
      const { length } = page.description;
      const [software, breadcrumb] = page.graph;

      await checkPage(page);
      assert.ok(page.title.startsWith(`${name}: `), `title: ${page.title}`);
      assert.ok(page.title.length <= seo.projectTitleLength, `the title has ${page.title.length} characters`);
      assert.ok(length >= least && length <= most, `the description has ${length} characters`);
      assert.equal(software.name, name);
      assert.equal(breadcrumb.itemListElement.at(-1).item, site.url + path);
    }),
  );
});

describe("Writing", { concurrency: true }, () => {
  test(site.writing, async () => {
    const page = await client.page(site.writing);
    await checkPage(page);
    assert.ok(page.title.endsWith(seo.listTitleEnding), `title: ${page.title}`);
  });
  notes.forEach((path) =>
    test(path, async () => {
      const page = await client.page(path);
      await checkPage(page);
      assert.ok(!page.title.endsWith(seo.listTitleEnding), `title: ${page.title}`);
    }),
  );
});

describe("Other pages", { concurrency: true }, () => {
  paths
    .filter((path) => path !== "/" && !projects.includes(path) && !writing.includes(path))
    .forEach((path) => test(path, async () => checkPage(await client.page(path))));
});

describe("Pages that do not exist", () => {
  seo.missingPages.forEach((path) => test(path, async () => assert.equal(await client.status(path), 404)));
});
