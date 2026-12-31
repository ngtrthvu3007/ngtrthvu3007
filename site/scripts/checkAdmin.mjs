// The rules of the admin, and who can open it. The site has to run:
// SESSION_SECRET=<…> NEXT_PUBLIC_ADMIN_PATH=<…> npm run check:admin -- <address>, both as on that site
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { describe, test } from "node:test";
import { adminData, adminPath } from "@/constants/adminPath";
import { originalProjects, stack } from "@/constants/content";
import { patterns } from "@/constants/patterns";
import { sessionSeconds } from "@/constants/session";
import { site } from "@/constants/site";
import { siteData } from "@/constants/siteData";
import { tools } from "@/constants/tools";
import { longestView, mostNames } from "@/constants/visits";
import { listAnnouncements } from "@/utils/announcements";
import { topOfScale } from "@/utils/chart";
import { hasRequired, isSavedSite } from "@/utils/check";
import { contrast } from "@/utils/colors";
import { isMockEmail, readContactMessage } from "@/utils/contact";
import { makeContactMail } from "@/utils/contactMail";
import { countryOf } from "@/utils/country";
import { imagePlaces, imageTypeOf } from "@/utils/images";
import { blocksOf, changeBlock, gridStyle, placeBlock, resizeRow } from "@/utils/layout";
import { isDay, today } from "@/utils/note";
import { pack, unpack } from "@/utils/pack";
import { hasHiddenInfo } from "@/utils/picture";
import { findNight, findPresence } from "@/utils/presence";
import { findSeason } from "@/utils/season";
import { createSession, isSession } from "@/utils/session";
import { fromSavedSite, toSavedSite } from "@/utils/siteData";
import { slugOf } from "@/utils/slug";
import { wrapText } from "@/utils/text";
import { countVisit, keepKnownPages, keepPage, makeReport, nameLink, readVisit, sumCounts } from "@/utils/visit";
import { admin, sampleProject, sampleReleases, sampleRows, sampleSite, samples, textBlock } from "./constants.mjs";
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
  test("a block moves to another column", () => check(placeBlock(sampleRows, textBlock("3"), "a", 0), ["123||4", ""]));
  test("a block moves to another row", () => check(placeBlock(sampleRows, textBlock("4"), "b", 0), ["12|3|", "4"]));
  test("a block is deleted", () =>
    check(
      changeBlock(sampleRows, "2", () => undefined),
      ["1|3|4", ""],
    ));
  test("fewer columns keep every block", () => {
    check([resizeRow(full, "1")], ["1234"]);
    check([resizeRow(full, "2:1")], ["12|34"]);
  });
  test("more columns start empty", () => check([resizeRow(empty, "1:1:1:1")], ["|||"]));
  test("all blocks are counted", () => assert.equal(blocksOf(sampleRows).length, 4));
  test("widths become CSS", () => assert.deepEqual(gridStyle("2:auto"), { "--shares": "minmax(0,2fr) auto" }));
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

describe("Pages", () => {
  const [home, writing] = sampleSite.pages;
  const about = { id: "about", name: "About", rows: [] };
  const siteWith = (...pages) => ({ ...sampleSite, pages });
  const rowsWith = (kind) => [{ id: "a", name: "A", widths: "1", columns: [[{ id: "b", kind, values: {} }]] }];

  test("a new page", () => assert.ok(isSavedSite(siteWith(home, writing, about))));
  test("not: no home page", () => assert.ok(!isSavedSite(siteWith(writing, about))));
  test("not: two pages with one address", () => assert.ok(!isSavedSite(siteWith(home, writing, about, about))));
  test("not: an address of another part of the site", () =>
    ["admin", "api", "../a", "A b", ""].forEach((id) =>
      assert.ok(!isSavedSite(siteWith(home, writing, { ...about, id })), id),
    ));
  test("not: a block that belongs to Layout", () =>
    ["content", "contact"].forEach((kind) =>
      assert.ok(!isSavedSite(siteWith(home, writing, { ...about, rows: rowsWith(kind) })), kind),
    ));
  test("not: a shown page without a name", () => {
    assert.ok(!hasRequired(siteWith(home, writing, { ...about, name: "" })));
    assert.ok(hasRequired(siteWith(home, writing, { ...about, name: "", hidden: true })));
  });

  test("a site saved now comes back the same", () =>
    assert.deepEqual(fromSavedSite(toSavedSite(siteData)).pages, siteData.pages));
});

test("a season starts and ends on its days, also over New Year", () => {
  const days = ["2026-12-09", "2026-12-10", "2026-12-26", "2026-12-27", "2027-01-07", "2027-01-08"];
  const found = days.map((day) => findSeason(day, "auto"));
  assert.deepEqual(found, ["everyday", "christmas", "christmas", "newYear", "newYear", "everyday"]);
  assert.equal(findSeason("2027-06-01", "christmas"), "christmas");
  assert.equal(findSeason("2026-12-31", "off"), undefined);
  const { season: _season, ...old } = toSavedSite(siteData);
  assert.equal(fromSavedSite(old).season, "auto");
  assert.ok(isSavedSite({ ...sampleSite, season: "everyday" }));
  assert.ok(!isSavedSite({ ...sampleSite, season: "easter" }));
});

describe("Am I around?", () => {
  const at = (hour, minute = 0) => Date.parse("2026-12-30T00:00:00+07:00") + (hour * 60 + minute) * 60_000;
  // Ten things in every hour from 9 to 23, and one late night
  const awake = Array.from({ length: 15 }, (_, hour) => Array(10).fill(at(9 + hour))).flat();
  const times = awake.concat(at(2));
  const stateAt = (now) => findPresence(times, now).state;

  test("the night is found, also with one late night", () =>
    assert.deepEqual(findNight(times), [0, 1, 2, 3, 4, 5, 6, 7, 8]));
  test("too little is no habit", () => assert.deepEqual(findNight(times.slice(0, 20)), []));
  test("active, asleep, away", () => {
    assert.equal(stateAt(at(23, 40)), "active");
    assert.equal(stateAt(at(24 + 3)), "asleep");
    assert.equal(stateAt(at(24 + 12)), "away");
    assert.equal(findPresence([], at(12)), undefined);
  });
  test("nobody can ask while it is switched off", async () => {
    const activity = await (await client.fetch("/api/activity/")).json();
    assert.equal(activity.presence, undefined);
    assert.ok(Array.isArray(activity.work));
  });
  test("a long title is wrapped, and cut at the end", () => {
    assert.deepEqual(wrapText("fix: a b", 30, 3), ["fix: a b"]);
    assert.deepEqual(wrapText("one two three four", 7, 2), ["one two", "three…"]);
    assert.deepEqual(wrapText("abcdefghij", 5, 2), ["abcd…"]);
  });
});

describe("Announcements", () => {
  const list = (saved) => listAnnouncements(sampleReleases, saved).map(({ id, text }) => `${id}: ${text}`);
  const own = { id: "own", text: "Hello", date: "2026-12-15" };
  const siteWith = (...announcements) => ({ ...sampleSite, announcements });

  test("releases show by themselves, the newest first", () =>
    assert.deepEqual(list([]), ["a/v2: a v2 is out", "a/v1: a v1 is out"]));
  test("one written by hand goes between them by its day", () =>
    assert.deepEqual(list([own]), ["a/v2: a v2 is out", "own: Hello", "a/v1: a v1 is out"]));
  test("a release can be pinned and reworded", () =>
    assert.deepEqual(list([{ id: "a/v1", text: "First", pinned: true }]), ["a/v1: First", "a/v2: a v2 is out"]));
  test("a change of a release that is not listed shows nothing", () =>
    assert.equal(list([{ id: "a/v0", text: "Old", pinned: true }]).length, 2));
  test("what can be saved", () => {
    assert.ok(isSavedSite(siteWith(own, { id: "a/v1", hidden: true })));
    assert.ok(!isSavedSite(siteWith({ ...own, date: "soon" })));
    assert.ok(!isSavedSite(siteWith({ ...own, text: "" })));
  });
  test("a site saved before there were any starts with none", () => {
    const { announcements: _announcements, ...old } = toSavedSite(siteData);
    assert.deepEqual(fromSavedSite(old).announcements, []);
  });
});

test("the contact email shows what was typed, and never runs it", () => {
  const { html, text } = makeContactMail({ name: "<b>A</b>", email: "a@b.co", message: 'Hi\n<a href="//x">"&"</a>' });
  assert.ok(!html.includes("<b>A") && !html.includes('<a href="//x"'));
  assert.ok(html.includes("Hi<br>&lt;a href=&quot;//x&quot;&gt;"));
  assert.ok(text.includes('<a href="//x">'));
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
  test("days", () => {
    assert.ok(["2026-12-28", "2028-02-29"].every(isDay));
    assert.ok(!["", "today", "2026-02-30", "2026-13-01", "2026-1-5", "2026-12-28T10:00", "+012026-12-28"].some(isDay));
  });
  test("today is the day in Vietnam", ({ mock }) => {
    mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-28T16:59:00Z") });
    assert.equal(today(), "2026-12-28");
    mock.timers.setTime(Date.parse("2026-12-28T17:00:00Z"));
    assert.equal(today(), "2026-12-29");
  });
  test("names made from what was typed", () => {
    assert.equal(slugOf("What's new in Next.js"), "whats-new-in-next-js");
    assert.equal(slugOf("-- Đường phố, Ảnh đẹp iPhone --"), "duong-pho-anh-dep-iphone");
  });
  test("pictures are known by their content", () =>
    Object.entries(samples.images).forEach(([path, type]) => assert.equal(imageTypeOf(readFileSync(path)), type)));
  test("what is saved gets past the firewall and comes back the same", () => {
    const note = { title: "Vũ", body: '<svg viewBox="0 0 1 1"><style>a{}</style></svg>' };
    assert.match(pack(note), /^[\w+/=]+$/);
    assert.deepEqual(unpack(pack(note)), note);
    ["", "<svg>", undefined, null, {}].forEach((other) => assert.equal(unpack(other), undefined));
  });
  test("both kinds of GIF are known", () =>
    ["GIF87a", "GIF89a"].forEach((text) => assert.equal(imageTypeOf(bytesOf(text)), "gif")));
  test("other files are refused", () =>
    samples.notImages.forEach((text) => assert.ok(!imageTypeOf(bytesOf(text)), text)));
  test("hidden info in a picture is found", async () => {
    const png = readFileSync("public/img/favicon-192.png");
    const isFound = (...parts) => hasHiddenInfo(new Blob(parts, { type: "image/png" }));
    assert.equal(await isFound(png), false);
    assert.equal(await isFound(png, "eXIf"), true);
    assert.equal(await isFound(png, "XMP "), true);
  });
});

describe("Where an image is used", () => {
  const page = (id, kind, values, hidden) => ({
    id,
    name: id,
    hidden,
    rows: [{ columns: [[{ id: "1", kind, values }]] }],
  });
  const places = imagePlaces([], {
    ...siteData,
    pages: [
      page("block", "image", { image: "/media/2026/a.png" }),
      page("text", "article", { body: '<p><img src="/media/2026/a.png" alt=""></p>' }, true),
    ],
  });
  const usedBy = (path) => places.filter(({ images }) => images.includes(path));

  test("in a block and in a text, and a hidden page has no link", () =>
    assert.deepEqual(
      usedBy("/media/2026/a.png").map(({ name, href }) => [name, href]),
      [
        ["block", "/block/"],
        ["text", undefined],
      ],
    ));
  test("the site icon", () => assert.ok(usedBy("/favicon.ico").length));
  test("an image nobody uses", () => assert.deepEqual(usedBy("/media/2026/b.png"), []));
});

describe("Contact form", () => {
  const good = { name: "An  Tran", email: "an@company.vn", message: "Hello", elapsed: 5000 };
  const refuses = (changes) => assert.equal(readContactMessage({ ...good, ...changes }), null, JSON.stringify(changes));

  test("a real message", () =>
    assert.deepEqual(readContactMessage(good), { name: "An Tran", email: "an@company.vn", message: "Hello" }));
  test("made-up addresses are refused", () => {
    ["test@gmail.com", "Test+1@gmail.com", "an@example.com"].forEach((email) => assert.ok(isMockEmail(email), email));
    ["tester1@gmail.com", "contest@gmail.com", "an@mytest.com"].forEach((email) =>
      assert.ok(!isMockEmail(email), email),
    );
  });
  test("not: something missing or too long", () =>
    [{ name: " " }, { name: "a".repeat(81) }, { email: "an@" }, { message: 1 }, { message: "a".repeat(4001) }].forEach(
      refuses,
    ));
  test("not: many links, or sent at once", () =>
    [{ message: "www.a.b www.a.b www.a.b" }, { elapsed: 100 }, { elapsed: undefined }].forEach(refuses));
});

describe("Visits", () => {
  const first = {
    page: "/",
    from: "google.com",
    stayed: 30,
    clicks: ["github.com/a"],
    device: "phone",
    timeZone: "Asia/Saigon",
  };
  const next = { ...first, page: "/projects/", from: "/", stayed: 70, clicks: [] };
  const count = (...visits) => visits.reduce((counts, visit) => countVisit(counts, visit, "VN"), {});
  const refuses = (changes) => assert.equal(readVisit({ ...first, ...changes }), null, JSON.stringify(changes));

  test("one visit of two pages", () =>
    assert.deepEqual(count(first, next), {
      visit: 1,
      "country VN": 1,
      "device phone": 1,
      "view /": 1,
      "stay / 30": 1,
      "move google.com /": 1,
      "click / github.com/a": 1,
      "view /projects/": 1,
      "stay /projects/ 70": 1,
      "move / /projects/": 1,
    }));
  test("coming back to a tab makes that one view longer", () => {
    const back = { ...first, from: undefined, before: 30, stayed: 200, clicks: [] };
    const counts = count(first, first, back);
    assert.deepEqual([counts["view /"], counts["stay / 30"], counts["stay / 200"]], [2, 1, 1]);
    assert.equal(count(first, back)["stay / 30"], undefined);
    assert.deepEqual(count(back), {}, "the first part was yesterday");
  });
  test("a reload or the Back button is a view, and no new visit", () => {
    const reload = { ...first, from: undefined, stayed: 0, clicks: [] };
    assert.deepEqual(count(reload), { "view /": 1, "stay / 0": 1 });
  });
  test("what the browser sends", () => {
    assert.deepEqual(readVisit(first), { ...first, before: undefined });
    assert.equal(readVisit({ ...first, from: undefined }).from, undefined);
    assert.equal(readVisit({ ...first, before: 30, stayed: longestView }).stayed, longestView);
    assert.equal(readVisit({ ...first, email: "a@b.co" }).email, undefined);
  });
  test("not: anything else", () => {
    [undefined, null, [], "text", {}].forEach((other) => assert.equal(readVisit(other), null));
    [
      { page: "projects" },
      { page: "/a b" },
      { page: `/${"a".repeat(151)}` },
      { from: "a b" },
      { from: 1 },
      { stayed: -1 },
      { stayed: "9" },
      { stayed: 1.5 },
      { stayed: longestView + 1 },
      { before: "1" },
      { clicks: "a" },
      { clicks: ["a b"] },
      { clicks: Array(51).fill("a") },
      { device: "tv" },
      { timeZone: 7 },
    ].forEach(refuses);
  });
  test("made-up names cannot fill a day", () => {
    const names = Array.from({ length: mostNames }, (_, index) => [`view /${index}/`, 1]);
    const full = Object.fromEntries(names);
    assert.equal(Object.keys(countVisit(full, first, "VN")).length, mostNames);
    assert.equal(countVisit(full, { ...first, page: "/1/" }, "VN")["view /1/"], 2);
  });
  test("pages that do not exist are left out", () => {
    const fake = { ...next, page: "/fake/", clicks: ["/cv.pdf"] };
    const counts = count(first, next, fake, { ...next, from: "/fake/" });
    const known = keepKnownPages(counts, ["/", "/projects/"]);
    assert.ok(!JSON.stringify(known).includes("fake"));
    assert.equal(known["view /projects/"], 2);
    assert.equal(keepKnownPages(count({ ...first, clicks: ["/cv.pdf"] }), ["/"])["click / /cv.pdf"], 1);
  });
  test("the report of some days", () => {
    const short = { ...first, stayed: 10 };
    const { visits, views, average, pages, moves, countries, devices } = makeReport(
      sumCounts([count(first, next), count(short)]),
    );
    assert.deepEqual([visits, views, average], [2, 3, 55]);
    assert.deepEqual(pages, [
      { page: "/", views: 2, average: 20, longest: 30, shortest: 10 },
      { page: "/projects/", views: 1, average: 70, longest: 70, shortest: 70 },
    ]);
    assert.deepEqual(moves, [
      { from: "google.com", to: "/", clicked: false, count: 2 },
      { from: "/", to: "github.com/a", clicked: true, count: 2 },
      { from: "/", to: "/projects/", clicked: false, count: 1 },
    ]);
    assert.deepEqual([countries, devices], [[{ name: "VN", count: 2 }], [{ name: "phone", count: 2 }]]);
  });
  test("the report of one page", () => {
    const { views, pages, moves, sources } = makeReport(keepPage(count(first, next), "/projects/"));
    assert.deepEqual([views, pages.length, sources], [1, 1, []]);
    assert.deepEqual(moves, [{ from: "/", to: "/projects/", clicked: false, count: 1 }]);
    assert.deepEqual(makeReport(keepPage(count(first, next), "/")).sources, [{ name: "google.com", count: 1 }]);
  });
  test("the scale of the chart ends at a round number", () =>
    assert.deepEqual([0, 1, 3, 7, 11, 41, 100, 101].map(topOfScale), [2, 2, 4, 8, 20, 60, 100, 200]));
  test("which links count as a click", () => {
    const name = (href) => nameLink(new URL(href, "https://a.b"), "a.b");
    assert.equal(name("https://www.github.com/me/?tab=1#x"), "github.com/me");
    assert.equal(name("https://github.com"), "github.com");
    assert.equal(name("mailto:me@a.b"), "email");
    assert.equal(name("tel:+84"), "phone");
    assert.equal(name(site.cv), site.cv);
    assert.equal(name("/projects/"), undefined);
    assert.equal(name("#contact"), undefined);
  });
  test("the country of a time zone", () => {
    const zones = ["Asia/Saigon", "Asia/Ho_Chi_Minh", "Asia/Tokyo", "Europe/London", "Asia/Kolkata"];
    assert.deepEqual(zones.map(countryOf), ["VN", "VN", "JP", "GB", "IN"]);
    ["UTC", "Mars/Base", ""].forEach((zone) => assert.equal(countryOf(zone), "unknown", zone));
  });
});

// Only what is refused: a real one would be in the numbers of the site that is checked
describe("The address that counts", () => {
  const send = (body, headers = {}) => client.fetch("/api/visit/", { method: "POST", body, headers });

  test("refuses what is no visit", async () => {
    for (const body of ["", "text", "{}", "x".repeat(20_000)]) assert.equal((await send(body)).status, 400);
  });
  test("refuses other sites", async () =>
    assert.equal((await send("{}", { "sec-fetch-site": "cross-site" })).status, 403));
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

// The cookie has another name on a built site than under next dev
const cookieOf = (id) => ["admin", "__Host-admin"].map((name) => `${name}=${createSession(id, secret)}`).join("; ");

describe("Screens", { concurrency: true }, () => {
  const open = (screen, id) =>
    client.fetch(adminPath + screen, { headers: id ? { cookie: cookieOf(id) } : {}, redirect: "manual" });
  const checkClosed = async (screen, id) => {
    const response = await open(screen, id);
    assert.equal(response.status, 307, `open to ${id ? "another account" : "visitors"}`);
    assert.ok(response.headers.get("location").endsWith(`${adminPath}login/`));
  };

  admin.screens.forEach((screen) =>
    test(`/admin/${screen} opens for the owner only`, async () => {
      await checkClosed(screen);
      await checkClosed(screen, site.githubId + 1);
      assert.equal((await open(screen, site.githubId)).status, 200);
    }),
  );
});

// The browser asks for everything here, so this is what has to be closed
describe("Data of the admin", () => {
  const ask = (part, id) => client.fetch(`${adminData}${part}/`, { headers: id ? { cookie: cookieOf(id) } : {} });

  admin.parts.forEach((part) =>
    test(`${part} is for the owner only`, async () => {
      for (const id of [undefined, site.githubId + 1]) {
        const response = await ask(part, id);
        assert.equal(response.status, 401, `open to ${id ? "another account" : "visitors"}`);
        assert.equal(await response.text(), "");
      }
      const response = await ask(part, site.githubId);
      assert.equal(response.status, 200);
      assert.equal(response.headers.get("cache-control"), "no-store");
    }),
  );
  test("a part that does not exist", async () => {
    assert.equal((await ask("no-such-part")).status, 401);
    assert.equal((await ask("no-such-part", site.githubId)).status, 404);
  });
  test("the texts of the notes come later", async () => {
    const { notes } = await (await ask("start", site.githubId)).json();
    const bodies = notes.flatMap(([, { draft, live }]) => [draft?.body, live?.body]).filter(Boolean);
    assert.ok(notes.length);
    assert.deepEqual(bodies, []);
  });
  test("a closed answer does not name the address of the admin", async () => {
    const response = await ask("start");
    assert.ok(!JSON.stringify([...response.headers]).includes(adminPath));
  });
});

describe("A hidden address of the admin", { skip: adminPath === "/admin/" && "it is /admin/ here" }, () => {
  const isSilent = async (path, headers = {}) => {
    const response = await client.fetch(path, { headers, redirect: "manual" });
    const answer = JSON.stringify([...response.headers]) + (await response.text());
    assert.ok(!answer.includes(adminPath.slice(1, -1)), `${path} tells the address`);
    return response.status;
  };

  ["/admin/", "/admin/login/", "/admin/notes/", "/%61dmin/", "/%61dmin/login/", "/api/auth/login/"].forEach((path) =>
    test(`${path} does not exist`, async () => {
      assert.equal(await isSilent(path), 404);
      assert.equal(await isSilent(path, { rsc: "1" }), 404);
    }),
  );
  test("the way back from GitHub is closed to others", async () => {
    const cookie = "admin-login=a.b.c; __Host-admin-login=a.b.c";
    assert.equal(await isSilent("/api/auth/callback/?code=a&state=a"), 404);
    assert.equal(await isSilent("/api/auth/callback/?code=a&state=a", { cookie }), 404);
  });
  test("public pages do not name it", () =>
    Promise.all(
      ["/", site.writing, "/robots.txt", "/sitemap.xml", site.feed, "/no-such-page/"].map((path) => isSilent(path)),
    ));
  test("the scripts of the public pages do not name it", async () => {
    const paths = ["/", site.writing, site.projects, "/projects/tw-fuse/", "/no-such-page/"];
    const pages = await Promise.all(paths.map(async (path) => (await client.fetch(path)).text()));
    const scripts = new Set(pages.flatMap((html) => html.match(/\/_next\/static\/[\w./~-]+\.js/g) ?? []));
    assert.ok(scripts.size);
    await Promise.all(Array.from(scripts, (path) => isSilent(path)));
  });
  // Every visitor can open this file, and Next writes the rewrites of next.config.ts into it
  test("the manifest of the build does not name it", async () => {
    const home = await client.fetch("/");
    const [, buildId] = (await home.text()).match(/\\"b\\":\\"([^"\\]+)/);
    assert.equal(await isSilent(`/_next/static/${buildId}/_buildManifest.js`), 200);
  });
});
