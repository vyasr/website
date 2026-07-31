const { test, expect } = require('@playwright/test');

const PHONE = { width: 375, height: 812 };
const TABLET = { width: 768, height: 1024 };
const DESKTOP = { width: 1280, height: 800 };
const LANDSCAPE = { width: 812, height: 375 };

// T1/T7: Bottom nav visibility
test('bottom nav is visible on phone', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/');
  const display = await page.evaluate(() => getComputedStyle(document.querySelector('.bottom-nav')).display);
  expect(display).not.toBe('none');
});

test('bottom nav has 5 links', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/');
  const count = await page.locator('.bottom-nav-link').count();
  expect(count).toBe(5);
});

test('bottom nav has correct hrefs', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/');
  const hrefs = await page.locator('.bottom-nav-link').evaluateAll(links => links.map(l => l.getAttribute('href')));
  expect(hrefs).toContain('/');
  expect(hrefs).toContain('/blog/');
  expect(hrefs).toContain('/research/');
  expect(hrefs).toContain('/software-development/');
  expect(hrefs).toContain('/cv/');
});

test('bottom nav is hidden on desktop', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  const display = await page.evaluate(() => getComputedStyle(document.querySelector('.bottom-nav')).display);
  expect(display).toBe('none');
});

test('bottom nav is hidden in landscape', async ({ page }) => {
  await page.setViewportSize(LANDSCAPE);
  await page.goto('/');
  const display = await page.evaluate(() => getComputedStyle(document.querySelector('.bottom-nav')).display);
  expect(display).toBe('none');
});

test('active page has aria-current on bottom nav', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/blog/');
  const activeLink = page.locator('.bottom-nav-link[aria-current="page"]');
  await expect(activeLink).toHaveCount(1);
  const href = await activeLink.getAttribute('href');
  expect(href).toBe('/blog/');
});

test('bottom nav links meet 44px touch target', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/');
  const heights = await page.locator('.bottom-nav-link').evaluateAll(
    links => links.map(l => l.getBoundingClientRect().height)
  );
  heights.forEach(h => expect(h).toBeGreaterThanOrEqual(44));
});

// T2: Tablet breakpoint
test('about-layout is single column at mobile breakpoint (767px)', async ({ page }) => {
  await page.setViewportSize({ width: 767, height: 1024 });
  await page.goto('/');
  const cols = await page.evaluate(() => getComputedStyle(document.querySelector('.about-layout')).gridTemplateColumns);
  // Single column: should have only ONE value (not two)
  expect(cols.trim().split(/\s+/).length).toBe(1);
});

test('about-layout is two columns on desktop', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  const cols = await page.evaluate(() => getComputedStyle(document.querySelector('.about-layout')).gridTemplateColumns);
  // Two columns: should have TWO values
  expect(cols.trim().split(/\s+/).length).toBe(2);
});

// T3: Touch targets
test('nav toggle meets 44px touch target on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 400, height: 812 });
  await page.goto('/');
  const rect = await page.evaluate(() => {
    const el = document.querySelector('.nav-toggle');
    const r = el.getBoundingClientRect();
    return { width: r.width, height: r.height };
  });
  expect(rect.width).toBeGreaterThanOrEqual(44);
  expect(rect.height).toBeGreaterThanOrEqual(44);
});

// T4: CV mobile
test('CV iframe is hidden on mobile', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/cv/');
  const display = await page.evaluate(() => {
    const el = document.querySelector('.cv-embed');
    return el ? getComputedStyle(el).display : 'not-found';
  });
  expect(display).toBe('none');
});

test('CV download link is visible on mobile', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/cv/');
  const link = page.locator('.cv-mobile-link');
  await expect(link).toBeVisible();
  const href = await link.getAttribute('href');
  expect(href).toContain('/files/cv.pdf');
});

test('CV iframe is visible on desktop', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/cv/');
  const display = await page.evaluate(() => {
    const el = document.querySelector('.cv-embed');
    return el ? getComputedStyle(el).display : 'not-found';
  });
  expect(display).not.toBe('none');
});

// T5: About photo order
test('about photo appears above text on mobile', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/');
  const { photoTop, textTop } = await page.evaluate(() => ({
    photoTop: document.querySelector('.about-photo').getBoundingClientRect().top,
    textTop: document.querySelector('.about-text').getBoundingClientRect().top,
  }));
  expect(photoTop).toBeLessThan(textTop);
});

// T6: Footer social icons
test('footer social icons are visible on mobile', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/');
  const display = await page.evaluate(() => getComputedStyle(document.querySelector('.footer-social')).display);
  expect(display).not.toBe('none');
  const count = await page.locator('.footer-social-link').count();
  expect(count).toBe(4);
});

test('footer social icons are hidden on desktop', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  const display = await page.evaluate(() => getComputedStyle(document.querySelector('.footer-social')).display);
  expect(display).toBe('none');
});

// No horizontal scroll
test('no horizontal scroll on home at mobile', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/');
  const overflow = await page.evaluate(() => document.body.scrollWidth <= window.innerWidth);
  expect(overflow).toBe(true);
});

test('no horizontal scroll on blog at mobile', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/blog/');
  const overflow = await page.evaluate(() => document.body.scrollWidth <= window.innerWidth);
  expect(overflow).toBe(true);
});

// Screenshot tests (for evidence, not assertions)
test('screenshot mobile home', async ({ page }) => {
  await page.setViewportSize(PHONE);
  await page.goto('/');
  await page.screenshot({ path: '.sisyphus/evidence/task-9-mobile-home.png', fullPage: false });
});

test('screenshot desktop home', async ({ page }) => {
  await page.setViewportSize(DESKTOP);
  await page.goto('/');
  await page.screenshot({ path: '.sisyphus/evidence/task-9-desktop-home.png', fullPage: false });
});
