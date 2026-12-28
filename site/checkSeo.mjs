import assert from 'node:assert/strict'

const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '')
const live = process.argv[3] === 'live'
const get = async path => {
  const res = await fetch(base + path)
  assert.equal(res.status, 200, `${path} answered ${res.status}`)
  return res
}

const html = await (await get('/')).text()
const tag = re => html.match(re)?.[1]

assert.equal(tag(/<title>([^<]+)/), 'Nguyen Tran The Vu | Full-stack developer')
assert.ok(tag(/<meta name="description" content="([^"]+)/))
assert.equal(tag(/<link rel="canonical" href="([^"]+)/), 'https://thevudev.site/')
assert.equal(html.match(/<h1/g)?.length, 1, 'one h1')
const graph = JSON.parse(tag(/<script type="application\/ld\+json">(.+?)<\/script>/))['@graph']
assert.deepEqual(graph.map(node => node['@type']), ['WebSite', 'ProfilePage', 'Person'])
assert.equal(graph[2].name, 'Nguyen Tran The Vu')
assert.match(html, /type="application\/rss\+xml"/)
const robots = tag(/<meta name="robots" content="([^"]+)/)
assert.equal(robots.includes('noindex'), !live, `robots is "${robots}"`)

const image = new URL(tag(/<meta property="og:image" content="([^"]+)/))
assert.equal(image.origin, 'https://thevudev.site')
await get(image.pathname)
await Promise.all(['/favicon.ico', '/img/apple-touch-icon.png', '/site.webmanifest'].map(get))
assert.match(await (await get('/robots.txt')).text(), /Sitemap: https:\/\/thevudev\.site\/sitemap\.xml/)
const sitemap = await (await get('/sitemap.xml')).text()
assert.match(sitemap, /<loc>https:\/\/thevudev\.site\/<\/loc>/)
const projects = [...sitemap.matchAll(/\/projects\/([^/]+)\/<\/loc>/g)].map(match => match[1])
assert.ok(projects.length, 'the sitemap lists projects')
await Promise.all(projects.map(async name => {
  const page = await (await get(`/projects/${name}/`)).text()
  const address = `https://thevudev.site/projects/${name}/`
  const title = page.match(/<title>([^<]+)/)?.[1] ?? ''
  const description = page.match(/<meta name="description" content="([^"]+)/)?.[1] ?? ''
  assert.ok(title.startsWith(`${name}: `) && title.length <= 60, `${name} title: ${title}`)
  assert.ok(description.length >= 110 && description.length <= 160, `${name} description has ${description.length} characters`)
  assert.ok(page.includes(`<link rel="canonical" href="${address}"/>`), `${name} canonical`)
  assert.ok(page.includes(`<meta property="og:url" content="${address}"/>`), `${name} og:url`)
  assert.equal(page.match(/<h1/g)?.length, 1, `${name} has one h1`)
  const [software, breadcrumb] = JSON.parse(page.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph']
  assert.equal(software.name, name)
  assert.equal(breadcrumb.itemListElement.at(-1).item, address)
  await get(new URL(page.match(/<meta property="og:image" content="([^"]+)/)[1]).pathname)
}))
const writing = [...sitemap.matchAll(/<loc>https:\/\/thevudev\.site(\/writing\/[^<]*)/g)].map(match => match[1])
assert.ok(writing.includes('/writing/') && writing.length > 1, 'the sitemap lists the notes')
await Promise.all(writing.map(async path => {
  const page = await (await get(path)).text()
  const address = `https://thevudev.site${path}`
  assert.equal(/<title>[^<]+ · thevudev\.site<\/title>/.test(page), path === '/writing/', `${path} title`)
  assert.match(page, /<meta name="description" content="[^"]+/, `${path} description`)
  assert.ok(page.includes(`<link rel="canonical" href="${address}"/>`), `${path} canonical`)
  assert.ok(page.includes(`<meta property="og:url" content="${address}"/>`), `${path} og:url`)
  assert.equal(page.match(/<h1/g)?.length, 1, `${path} has one h1`)
  await get(new URL(page.match(/<meta property="og:image" content="([^"]+)/)[1]).pathname)
}))
const feed = await (await get('/feed.xml')).text()
assert.equal(feed.match(/<title>([^<]+)/)[1], tag(/type="application\/rss\+xml"[^>]* title="([^"]+)/), 'the feed has one name')
const feedNotes = [...feed.matchAll(/<link>https:\/\/thevudev\.site(\/writing\/[^<]+\.html)<\/link>/g)].map(match => match[1])
assert.deepEqual(feedNotes.toSorted(), writing.filter(path => path.endsWith('.html')).toSorted(), 'the feed and the sitemap list the same notes')
assert.equal((await fetch(`${base}/writing/no-such-note.html`)).status, 404)
assert.equal((await fetch(`${base}/projects/no-such-project/`)).status, 404)
assert.equal((await fetch(`${base}/no-such-page/`)).status, 404)

console.log(`SEO ok, ${live ? 'live' : 'noindex'}: ${base}`)
