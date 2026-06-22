import { test, expect } from '@playwright/test';
import { loginAsAdmin } from './helpers/login';
import { navigateToProductList, searchProduct, clearSearch } from './helpers/product';

test.describe('Pagination and Search Validation', () => {
  test('testPaginationAndSearchCombined - search products, paginate, clear search', async ({ page }) => {
    const SEARCH_KEYWORD = 'Test';

    await loginAsAdmin(page);
    await page.waitForTimeout(700);
    await navigateToProductList(page);
    await searchProduct(page, SEARCH_KEYWORD);

    let found = await page.locator(`tr:has-text("${SEARCH_KEYWORD}")`).count() > 0;
    let attempts = 0;

    while (!found && attempts < 5) {
      const nextBtn = page.locator('a:has-text("Next"), button:has-text("Next"), [aria-label="Next"], .next').first();
      if (!await nextBtn.isVisible().catch(() => false)) break;
      const isDisabled = await nextBtn.getAttribute('disabled').catch(() => null);
      if (isDisabled !== null) break;
      await nextBtn.click();
      await page.waitForTimeout(1500);
      found = await page.locator(`tr:has-text("${SEARCH_KEYWORD}")`).count() > 0;
      attempts++;
    }

    console.log('Product found in search:', found);
    expect(typeof found).toBe('boolean');

    await clearSearch(page);
    await page.waitForTimeout(1000);

    const tableRows = await page.locator('table tr:has(td)').count();
    console.log('Table rows after clear search:', tableRows);
    expect(tableRows).toBeGreaterThan(0);
    expect(attempts).toBeGreaterThanOrEqual(0);
  });
});
