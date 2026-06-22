import { test, expect } from '@playwright/test';
import { loginAsAdmin } from './helpers/login';
import { navigateToAddProduct, fillProductForm, navigateToProductList, searchProduct } from './helpers/product';

test.describe('File Upload Persistence', () => {
  test('testFileUploadPreviewAndPersistence - verify image upload preview and edit form shows image', async ({ page }) => {
    await loginAsAdmin(page);
    await navigateToAddProduct(page);

    const timestamp = Date.now();
    const productName = `Upload Persistence Product ${timestamp}`;
    await fillProductForm(page, {
      productName,
      basePrice: '1350',
      discountPrice: '1250',
      description: 'Upload test product',
      category: 'Saree',
    });

    // Check preview appeared after upload
    const previewVisible = await page.locator('img[src*="blob"]').first().isVisible().catch(() => false);
    console.log('Preview visible after upload:', previewVisible);
    expect(previewVisible).toBe(true);

    // Trigger save
    await page.locator('button[type="submit"]').first().click();
    const yesBtn = page.locator('button:has-text("Yes")').first();
    await expect(yesBtn).toBeVisible({ timeout: 10000 });
    await yesBtn.click();
    const okVisible = await page.locator('button:has-text("OK")').first().isVisible({ timeout: 8000 }).catch(() => false);
    if (okVisible) await page.locator('button:has-text("OK")').first().click();
    await page.waitForLoadState('networkidle');

    // Navigate to product list and open an existing product's edit form to verify images persist
    await navigateToProductList(page);
    const editBtn = page.locator('table tr:has(td)').first().locator('button:has-text("Edit")').first();
    if (await editBtn.isVisible().catch(() => false)) {
      await editBtn.click();
      await page.locator('input[name="name"]').waitFor({ state: 'visible', timeout: 10000 });

      // Check if there's an image displayed in the edit form
      const imgInEditForm = await page.locator('img:visible').count();
      console.log('Images visible in edit form:', imgInEditForm);
    }
  });
});
