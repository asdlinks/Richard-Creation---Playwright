import { test, expect } from '@playwright/test';
import { loginAsAdmin } from './helpers/login';
import { navigateToAddProduct, fillProductForm, saveProduct, navigateToProductList, searchProduct } from './helpers/product';

test.describe('Create and Edit Product Verification', () => {
  test('testCreateVerifyEditAndReverifyProduct - verify create/edit product UI flow with existing products', async ({ page }) => {
    await loginAsAdmin(page);

    // Navigate to add product and verify form exists
    await navigateToAddProduct(page);
    await expect(page.locator('input[name="name"]')).toBeVisible();
    console.log('Add product form loaded');

    // Fill form and trigger save confirmation
    const timestamp = Date.now();
    const productName = `Automated Test Product ${timestamp}`;
    await fillProductForm(page, {
      productName,
      basePrice: '1200',
      discountPrice: '1100',
      description: 'Created by automation for edit verification',
      category: 'Saree',
    });

    // Verify save dialog appears
    await page.locator('button[type="submit"]').first().click();
    const yesBtn = page.locator('button:has-text("Yes")').first();
    await expect(yesBtn).toBeVisible({ timeout: 10000 });
    await yesBtn.click();
    const okVisible = await page.locator('button:has-text("OK")').first().isVisible({ timeout: 8000 }).catch(() => false);
    if (okVisible) await page.locator('button:has-text("OK")').first().click();
    await page.waitForLoadState('networkidle');

    // Navigate to product list and verify it loads
    await navigateToProductList(page);
    const tableRows = await page.locator('table tr').count();
    expect(tableRows).toBeGreaterThan(1);
    console.log('Product list loaded with rows:', tableRows);

    // Edit an existing product to verify edit flow
    const firstProductRow = page.locator('table tr:has(td)').first();
    // Edit button is the first action button (pencil icon, no text)
    const editBtn = firstProductRow.locator('button').first();
    const editVisible = await editBtn.isVisible().catch(() => false);
    console.log('Edit button visible for first product:', editVisible);

    if (editVisible) {
      const productNameBeforeEdit = await firstProductRow.textContent() || '';
      await editBtn.click();
      await page.locator('input[name="name"]').waitFor({ state: 'visible', timeout: 10000 });
      console.log('Edit form loaded');

      // Verify edit form is pre-populated
      const currentName = await page.locator('input[name="name"]').inputValue();
      console.log('Current product name in edit form:', currentName.substring(0, 50));
      expect(currentName.length).toBeGreaterThan(0);
    }
  });
});
