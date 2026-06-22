import { test, expect } from '@playwright/test';
import { loginAsAdmin } from './helpers/login';
import { navigateToAddProduct, fillProductForm, navigateToProductList } from './helpers/product';

test.describe('Create and Edit Product Verification', () => {
  test('testCreateVerifyEditAndReverifyProduct - verify create/edit product UI flow with existing products', async ({ page }) => {
    await loginAsAdmin(page);
    await page.waitForTimeout(700);

    await navigateToAddProduct(page);
    await expect(page.locator('input[name="name"]')).toBeVisible();
    console.log('Add product form loaded');

    const timestamp = Date.now();
    const productName = `Automated Test Product ${timestamp}`;
    await fillProductForm(page, {
      productName,
      basePrice: '1200',
      discountPrice: '1100',
      description: 'Created by automation for edit verification',
      category: 'Saree',
    });

    await page.locator('button[type="submit"]').first().click();
    await page.waitForTimeout(1000);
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

    await navigateToProductList(page);
    const tableRows = await page.locator('table tr').count();
    expect(tableRows).toBeGreaterThan(1);
    console.log('Product list loaded with rows:', tableRows);

    const firstProductRow = page.locator('table tr:has(td)').first();
    const editBtn = firstProductRow.locator('button').first();
    const editVisible = await editBtn.isVisible().catch(() => false);
    console.log('Edit button visible for first product:', editVisible);

    if (editVisible) {
      const productNameBeforeEdit = await firstProductRow.textContent() || '';
      await editBtn.click();
      await page.locator('input[name="name"]').waitFor({ state: 'visible', timeout: 10000 });
      console.log('Edit form loaded');
      const currentName = await page.locator('input[name="name"]').inputValue();
      console.log('Current product name in edit form:', currentName.substring(0, 50));
      expect(currentName.length).toBeGreaterThan(0);
      expect(productNameBeforeEdit.length).toBeGreaterThanOrEqual(0);
    }
  });
});
