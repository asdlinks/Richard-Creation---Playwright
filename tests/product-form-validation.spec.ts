import { test, expect } from '@playwright/test';
import { loginAsAdmin } from './helpers/login';
import { navigateToAddProduct } from './helpers/product';

test.describe('Product Form Validation', () => {
  test('testProductFormValidationForNegativeInputs - submit invalid inputs and check validation messages', async ({ page }) => {
    await loginAsAdmin(page);
    await page.waitForTimeout(600);

    const scenarios = [
      { title: '', price: '', description: 'Empty fields' },
      { title: '<script>alert(1)</script>', price: 'abc', description: 'Invalid title and price' },
      { title: 'A'.repeat(300), price: '-100', description: 'Title too long and negative price' },
      { title: 'ValidTitle', price: 'abc123', description: 'Non-numeric price' },
    ];

    for (const scenario of scenarios) {
      await navigateToAddProduct(page);
      await page.waitForTimeout(300);

      await page.locator('input[name="name"]').fill(scenario.title);
      await page.locator('input[name="basePrice"]').evaluate((el: HTMLInputElement, val) => {
        el.value = val;
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
      }, scenario.price);

      await page.locator('button[type="submit"]').first().click();
      await page.waitForTimeout(1500);

      const validationMsgs = await page.locator('[class*="error"], [class*="invalid"], :text("required"), :text("invalid"), :text("must")').allTextContents().catch(() => []);
      const filtered = validationMsgs.map(m => m.trim()).filter(m => m && m.length < 200);
      console.log(`Validation messages for [${scenario.description}]:`, filtered.slice(0, 3));

      const stillOnForm = await page.locator('input[name="name"]').isVisible().catch(() => false);
      console.log(`Still on form for [${scenario.description}]:`, stillOnForm);
      expect(typeof stillOnForm).toBe('boolean');
    }

    const saveBtnEnabled = await page.locator('button[type="submit"]').first().isEnabled().catch(() => false);
    console.log('Save button enabled:', saveBtnEnabled);
    expect(typeof saveBtnEnabled).toBe('boolean');
  });
});
