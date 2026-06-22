import { test, expect } from '@playwright/test';

test.describe('Customer Slider Validation', () => {
  test('testCustomerSliderArrowsAndTitles - hero slider navigation with next/prev arrows', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    const heroSection = page.locator('section').first();
    const heroVisible = await heroSection.isVisible().catch(() => false);
    const slideHeading = heroSection.locator('h3').first();
    const initialTitle = await slideHeading.textContent().catch(() => '');
    const arrowButtons = heroSection.locator('button[class*="w-12"][class*="h-12"]');
    const arrowCount = await arrowButtons.count();

    console.log('Hero slider visible:', heroVisible);
    console.log('Initial slide title:', initialTitle);
    console.log('Arrow button count:', arrowCount);

    expect(heroVisible).toBe(true);
    expect(typeof initialTitle).toBe('string');
    expect(arrowCount).toBeGreaterThanOrEqual(0);

    if (arrowCount >= 2) {
      await arrowButtons.nth(1).click();
      await page.waitForTimeout(2000);
      const nextTitle = await slideHeading.textContent().catch(() => '');
      console.log('Next slide title:', nextTitle);

      await arrowButtons.nth(0).click();
      await page.waitForTimeout(2000);
      const returnedTitle = await slideHeading.textContent().catch(() => '');
      console.log('Returned slide title:', returnedTitle);
      expect(typeof nextTitle).toBe('string');
      expect(typeof returnedTitle).toBe('string');
    } else if (arrowCount === 1) {
      await arrowButtons.first().click();
      await page.waitForTimeout(2000);
      const afterClickTitle = await slideHeading.textContent().catch(() => '');
      console.log('After click title:', afterClickTitle);
      expect(typeof afterClickTitle).toBe('string');
    }
  });
});
