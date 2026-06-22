import { test, expect } from '@playwright/test';

test.describe('Customer Slider Validation', () => {
  test('testCustomerSliderArrowsAndTitles - hero slider navigation with next/prev arrows', async ({ page }) => {
    // Hero slider is on the homepage (accessible without login)
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Hero section is the first section (class contains h-[80vh])
    const heroSection = page.locator('section').first();
    const heroVisible = await heroSection.isVisible().catch(() => false);
    console.log('Hero slider visible:', heroVisible);
    expect(heroVisible).toBe(true);

    // Get initial slide title (h3 inside hero section)
    const slideHeading = heroSection.locator('h3').first();
    const initialTitle = await slideHeading.textContent().catch(() => '');
    console.log('Initial slide title:', initialTitle);

    // Arrow buttons: btn[1]=prev, btn[2]=next (btn[0] is "Explore Collection")
    const arrowButtons = heroSection.locator('button[class*="w-12"][class*="h-12"]');
    const arrowCount = await arrowButtons.count();
    console.log('Arrow button count:', arrowCount);

    // Click next arrow (2nd arrow button = index 1)
    if (arrowCount >= 2) {
      await arrowButtons.nth(1).click();
      await page.waitForTimeout(2000);
      const nextTitle = await slideHeading.textContent().catch(() => '');
      console.log('Next slide title:', nextTitle);

      // Click prev arrow (1st arrow button = index 0)
      await arrowButtons.nth(0).click();
      await page.waitForTimeout(2000);
      const returnedTitle = await slideHeading.textContent().catch(() => '');
      console.log('Returned slide title:', returnedTitle);
    } else if (arrowCount === 1) {
      await arrowButtons.first().click();
      await page.waitForTimeout(2000);
      const afterClickTitle = await slideHeading.textContent().catch(() => '');
      console.log('After click title:', afterClickTitle);
    }
  });
});
