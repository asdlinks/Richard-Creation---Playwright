import { test, expect } from '@playwright/test';
import { loginAsAdmin } from './helpers/login';
import { navigateToAddProduct, fillProductForm, getBatchProducts } from './helpers/product';

test.describe('Batch Product Creation', () => {
  test('testCreateBatchProductsViaAdminLogin - create 10 products in batch via admin UI', async ({ page }) => {
    await loginAsAdmin(page);
    const products = getBatchProducts(10);
    const savedCodes: Record<string, string> = {};

    for (let i = 0; i < products.length; i++) {
      const spec = products[i];
      console.log(`\n--- Creating product ${i + 1} of ${products.length}: ${spec.productName} ---`);

      await navigateToAddProduct(page);
      await fillProductForm(page, spec);

      // Capture product code if shown
      const codeInput = page.locator('label:has-text("Product Code") + input, label:has-text("Product Code") ~ input').first();
      const code = await codeInput.inputValue().catch(() => '');
      if (code) {
        savedCodes[spec.productName] = code;
        console.log(`Product code for ${spec.productName}:`, code);
      }

      // Trigger save and verify dialog
      await page.locator('button[type="submit"]').first().click();
      const yesBtn = page.locator('button:has-text("Yes")').first();
      const yesVisible = await yesBtn.isVisible({ timeout: 10000 }).catch(() => false);
      console.log(`Save dialog appeared for ${spec.productName}:`, yesVisible);
      expect(yesVisible).toBe(true);

      await yesBtn.click();
      const okVisible = await page.locator('button:has-text("OK")').first().isVisible({ timeout: 8000 }).catch(() => false);
      if (okVisible) await page.locator('button:has-text("OK")').first().click();
      await page.waitForLoadState('networkidle');
    }

    console.log('\nCaptured product codes:', savedCodes);
    console.log(`Batch creation UI flow complete for ${products.length} products`);
  });
});
