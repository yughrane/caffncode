import { test, expect } from '@playwright/test';
import { testForms, testPage } from './forms.js';
import { openSite } from './site.js';

testPage('/');
testPage('/privacy/');
testPage('/privacy/team/');
testForms('/', ['contact', 'bug']);

test('the home page links to the privacy notice', async ({ page }) => {
  await openSite(page, '/');
  await expect(page.locator('footer a[href*="/privacy"]')).toHaveCount(1);
});

for (const [name, address] of [['Aurevia Gifts', 'https://aureviagifts.store'], ['DocDrip', 'https://docdrip.caffncode.com'], ['PicBrew', 'https://picbrew.caffncode.com']]) {
  test(`the home page lists ${name} and links to it`, async ({ page }) => {
    await openSite(page, '/');
    const card = page.locator('a.project-card', { hasText: name });
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute('href', address);
  });
}

test('the name in the footer leads somewhere', async ({ page }) => {
  await openSite(page, '/');
  const target = await page.locator('footer a', { hasText: 'Yug Rane' }).getAttribute('href');
  await expect(page.locator(target)).toHaveCount(1);
});

test('the privacy notice covers what the site does', async ({ page }) => {
  await openSite(page, '/privacy/');
  const notice = page.locator('body');
  for (const words of ['12 months', 'IP address each message', 'Cloudflare', 'yug@caffncode.com']) await expect(notice).toContainText(words);
});

test('team members have their own notice', async ({ page }) => {
  await openSite(page, '/privacy/');
  await expect(page.locator('main a[href="/privacy/team"]')).toHaveCount(1);
  await openSite(page, '/privacy/team/');
  const notice = page.locator('main');
  for (const words of ['whether each person', 'IP address', 'locked screen', 'up to a year', 'Admins can see', 'yug@caffncode.com']) await expect(notice).toContainText(words);
});

for (const path of ['/', '/privacy/', '/privacy/team/']) {
  test(`${path} credits CaffnCode in the footer`, async ({ page }) => {
    await openSite(page, path);
    const credit = page.locator('footer .cc-credit');
    await expect(credit).toHaveAttribute('aria-label', 'Designed by caffncode.com');
    await expect(credit).toHaveAttribute('href', 'https://verification.caffncode.com/?site=caffncode.com');
    await expect(credit).toHaveAttribute('referrerpolicy', 'origin'); // the page checks which site was clicked
  });
}

test('the hero photo keeps its desktop shape on phones', async ({ page }) => {
  await openSite(page, '/');
  const shape = () => page.locator('.hero-photo-frame').evaluate((el) => el.offsetWidth / el.offsetHeight);
  await page.setViewportSize({ width: 1440, height: 900 });
  const desktop = await shape();
  for (const width of [320, 390, 440, 700]) {
    await page.setViewportSize({ width, height: 800 });
    expect(Math.abs(await shape() - desktop)).toBeLessThan(0.01);
  }
});
