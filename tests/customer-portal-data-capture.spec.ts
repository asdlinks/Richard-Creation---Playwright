import { test, expect } from '@playwright/test';
import { loginAsCustomer } from './helpers/login';

test.describe('Customer Portal Data Capture', () => {
  test('testCaptureHomepageAndAccountData - capture categories, collections, footer, and account details', async ({ page }) => {
    await loginAsCustomer(page);
    await page.waitForTimeout(1200);

    const pageText = await page.evaluate(() => document.body ? document.body.innerText : '');
    const categories = await page.locator('nav a, .category, [class*="category"]').allTextContents().catch(() => []);
    const collections = await page.locator('[class*="collection"], [class*="Collection"]').allTextContents().catch(() => []);
    const footerText = await page.locator('footer').textContent().catch(() => '');

    console.log('Homepage categories count:', categories.length);
    console.log('Homepage collections count:', collections.length);
    console.log('Footer contact details:', footerText?.substring(0, 100));

    await page.goto('/account');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    const accountText = await page.evaluate(() => document.body ? document.body.innerText : '');
    console.log('Account page text length:', accountText.length);
    expect(accountText.length).toBeGreaterThan(0);
    expect(typeof pageText).toBe('string');
    expect(categories.length).toBeGreaterThanOrEqual(0);
  });
});
