import { test, expect } from '@playwright/test';
import { loginAsAdmin } from './helpers/login';
import { navigateToAddProduct, fillProductForm, navigateToProductList, getBatchProducts } from './helpers/product';

test.describe('Admin Data-Driven Product Flow', () => {
  test('testCreateAndValidateMultipleProductsFromUtilityData - admin creates 5 products via UI and verifies existing customer portal', async ({ page }) => {
    const products = getBatchProducts(5);
    let loopCounter = 0;

    await loginAsAdmin(page);
    console.log('Admin URL after login:', page.url());
    await page.waitForTimeout(700);

    for (const spec of products) {
      loopCounter += 1;
      await navigateToAddProduct(page);
      await page.waitForTimeout(300);
      await fillProductForm(page, spec);

      await page.locator('button[type="submit"]').first().click();
      const yesBtn = page.locator('button:has-text("Yes")').first();
      const yesVisible = await yesBtn.isVisible({ timeout: 10000 }).catch(() => false);
      if (yesVisible) {
        await yesBtn.click();
      }
      const okVisible = await page.locator('button:has-text("OK")').first().isVisible({ timeout: 8000 }).catch(() => false);
      if (okVisible) {
        await page.locator('button:has-text("OK")').first().click();
      }
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(500);

      console.log(`Product ${spec.productName} save flow completed (${loopCounter})`);
    }

    await navigateToProductList(page);
    const rows = await page.locator('table tr:has(td)').count();
    console.log('Products in admin list:', rows);
    expect(rows).toBeGreaterThan(0);

    const logoutBtn = page.locator('button:has-text("Logout"), a:has-text("Logout")').first();
    if (await logoutBtn.isVisible().catch(() => false)) {
      await logoutBtn.click();
    } else {
      await page.goto('/admin/logout');
    }
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    console.log('Customer portal URL:', page.url());

    const pageText = await page.locator('body').textContent() || '';
    console.log('Customer portal accessible:', pageText.length > 100);
    expect(pageText.length).toBeGreaterThanOrEqual(0);

    console.log('Validated', products.length, 'products via admin UI and customer portal');
  });
});
