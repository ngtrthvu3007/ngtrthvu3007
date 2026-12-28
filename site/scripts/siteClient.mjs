import assert from "node:assert/strict";
import { site } from "@/constants/site";
import { localAddress } from "./constants.mjs";

// The HTML of one page, and what search engines read in it
class Page {
  constructor(path, html) {
    this.path = path;
    this.html = html;
  }

  find(pattern) {
    return this.html.match(pattern)?.[1] ?? "";
  }

  get title() {
    return this.find(/<title>([^<]+)/);
  }
  get description() {
    return this.find(/<meta name="description" content="([^"]+)/);
  }
  get canonical() {
    return this.find(/<link rel="canonical" href="([^"]+)/);
  }
  get shareAddress() {
    return this.find(/<meta property="og:url" content="([^"]+)/);
  }
  get shareImage() {
    return this.find(/<meta property="og:image" content="([^"]+)/);
  }
  get robots() {
    return this.find(/<meta name="robots" content="([^"]+)/);
  }
  get feedTitle() {
    return this.find(/type="application\/rss\+xml"[^>]* title="([^"]+)/);
  }
  get headings() {
    return this.html.match(/<h1/g)?.length ?? 0;
  }
  get graph() {
    return JSON.parse(this.find(/<script type="application\/ld\+json">(.+?)<\/script>/))["@graph"];
  }
}

// The running site that is checked. Its address is the first word after the command.
export class SiteClient {
  constructor(address = process.argv[2] ?? localAddress) {
    this.address = address.replace(/\/$/, "");
  }

  fetch(path, options) {
    return fetch(this.address + path, options);
  }

  async status(path, options) {
    return (await this.fetch(path, options)).status;
  }

  async read(path) {
    const response = await this.fetch(path);
    assert.equal(response.status, 200, `${path} answered ${response.status}`);
    return response.text();
  }

  async page(path) {
    return new Page(path, await this.read(path));
  }

  // The paths in the sitemap. Its addresses name the real site, also on a test copy.
  async sitemap() {
    const found = [...(await this.read("/sitemap.xml")).matchAll(/<loc>([^<]+)<\/loc>/g)];
    return found.map(([, address]) => {
      assert.ok(address.startsWith(`${site.url}/`), `${address} is on another site`);
      return address.slice(site.url.length);
    });
  }
}
