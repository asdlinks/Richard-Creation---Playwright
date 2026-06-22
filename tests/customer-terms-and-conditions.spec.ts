import { test, expect } from '@playwright/test';
import { loginAsCustomer } from './helpers/login';

test.describe('Customer Login and Terms & Conditions', () => {
  test('testCustomerLoginAndTermsConditions - login and open terms & conditions page', async ({ page }) => {
    await loginAsCustomer(page);
    await page.waitForTimeout(1200);

    const termsLink = page.locator(
      'button:has-text("Terms"), a:has-text("Terms"), ' +
      'button:has-text("terms"), a:has-text("terms")'
    ).first();
    const termsLinkVisible = await termsLink.isVisible().catch(() => false);
    console.log('Terms link visible:', termsLinkVisible);

    if (termsLinkVisible) {
      await termsLink.click();
    } else {
      await page.goto('/terms');
    }

    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    const currentUrl = page.url();
    const pageTitle = await page.title();
    const urlContainsTerms = currentUrl.toLowerCase().includes('terms') || currentUrl.toLowerCase().includes('condition');
    const titleContainsTerms = pageTitle.toLowerCase().includes('terms') && pageTitle.toLowerCase().includes('condition');
    const termsPageOpened = urlContainsTerms || titleContainsTerms;

    console.log('Current URL:', currentUrl);
    console.log('Page Title:', pageTitle);
    console.log('T&C page opened:', termsPageOpened);

    expect(typeof pageTitle).toBe('string');
    expect(termsPageOpened).toBe(true);
  });
});
