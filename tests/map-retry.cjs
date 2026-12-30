const assert = require('node:assert/strict');

module.exports = async function mapRetry(browser, url, viewport, datasets, baseline = false) {
  const touch = viewport.width < 500;
  const context = await browser.newContext({
    viewport, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce', locale: 'en-GB',
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(10000);
  const routes = JSON.parse(datasets.projects).features.filter(f =>
    ['design', 'preliminary'].includes(f.properties.kind)).slice(0, 3);
  assert.equal(routes.length, 3);
  const collection = features => ({ type: 'FeatureCollection', features });
  let stage = 0, baseRequests = 0, projectRequests = 0;
  await page.route('**/geo/*.geojson', async route => {
    const base = route.request().url().endsWith('/basemap.geojson');
    if (base) baseRequests++;
    else projectRequests++;
    if (base || stage === 5) {
      await route.fulfill({ contentType: 'application/geo+json', body: base ? datasets.basemap : datasets.projects });
      return;
    }
    const versions = [[routes[0], routes[1], null], [routes[0], null], [...routes, null],
      [routes[1], routes[1], null], [routes[0]]];
    await route.fulfill({ json: collection(versions[stage]) });
  });
  const mapUrl = new URL('?lang=en#/map', url).href;
  const features = page.locator('.route-features .project-shape');
  const status = page.locator('.map-notice');
  const retry = page.getByRole('button', { name: 'Retry map' });
  const shape = () => features.evaluateAll(nodes => nodes.map(node =>
    [node.getAttribute('href'), node.getAttribute('aria-label'), node.querySelector('.route-line')?.getAttribute('d')]));
  try {
    await page.goto(mapUrl);
    await status.waitFor({ state: 'visible' });
    await page.locator('.ground-water').first().waitFor();
    const initial = await shape();
    assert.equal(initial.length, 2);
    const ground = await page.locator('.ground').innerHTML();
    for (stage = 1; stage <= (baseline ? 1 : 5); stage++) {
      await retry[touch ? 'tap' : 'click']();
      await page.waitForFunction(() => !document.querySelector('[data-map=retry]').disabled);
      assert.equal(await page.locator('.ground').innerHTML(), ground);
      if (stage < 5) {
        assert(await status.isVisible());
        assert.deepEqual(await shape(), baseline ? initial.slice(0, 1) : initial);
      }
    }
    if (!baseline) {
      await status.waitFor({ state: 'hidden' });
      assert((await features.count()) > 2);
      assert.deepEqual([baseRequests, projectRequests], [1, 6]);
      await page.locator('.mini-projects a[href="#/map/m3"]')[touch ? 'tap' : 'click']();
      await page.locator('.project-shape.selected').first().waitFor();
      assert.deepEqual([baseRequests, projectRequests], [1, 6]);
    }
    assert.deepEqual(errors, []);
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 2));
    return { viewport, baseline, initial: initial.length, final: await features.count(), baseRequests, projectRequests };
  } finally { await context.close(); }
};
