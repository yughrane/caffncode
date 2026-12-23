import { test, expect } from '@playwright/test';
import { testForms, testPage } from './forms.js';
import { openSite } from './site.js';

testPage('/');
testPage('/privacy/');
testForms('/', ['contact', 'bug']);

test('the home page links to the privacy notice', async ({ page }) => {
  await openSite(page, '/');
  await expect(page.locator('footer a[href*="/privacy"]')).toHaveCount(1);
});

test('the privacy notice covers what the site does', async ({ page }) => {
  await openSite(page, '/privacy/');
  const notice = page.locator('body');
  for (const words of ['12 months', 'Cloudflare', 'yug@caffncode.com']) await expect(notice).toContainText(words);
});
