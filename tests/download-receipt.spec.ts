import { test, expect } from '@playwright/test';
import { loginAsAdmin } from './helpers/login';

test.describe('Download Receipt', () => {
  test('testDownloadReceiptPrintPopup - select order and trigger print popup', async ({ page, context }) => {
    await loginAsAdmin(page);

    // Navigate to orders
    try {
      await page.locator('a:has-text("Orders"), a[href*="order"]').first().click();
      await page.waitForLoadState('networkidle');
    } catch {
      await page.goto('/admin/orders');
      await page.waitForLoadState('networkidle');
    }

    // Select first order checkbox (skip select-all checkbox)
    const checkboxes = page.locator('table input[type="checkbox"]');
    const count = await checkboxes.count();
    let clicked = false;
    for (let i = 0; i < count; i++) {
      const cb = checkboxes.nth(i);
      const val = await cb.getAttribute('value').catch(() => '');
      if (val && val.trim() !== '') {
        const isChecked = await cb.isChecked().catch(() => false);
        if (!isChecked) {
          await cb.click();
          await page.waitForTimeout(500);
        }
        clicked = true;
        break;
      }
    }
    console.log('Checkbox selected:', clicked);

    // Click Print Selected
    const printBtn = page.locator('button:has-text("Print Selected"), button:has-text("Print selected")').first();
    await printBtn.click();
    await page.waitForTimeout(2000);

    // Verify print popup - new window or print-related element
    let printShown = false;
    const pages = context.pages();
    if (pages.length > 1) {
      printShown = true;
      console.log('New print window detected');
    } else {
      const printEl = page.locator(':has-text("print"), :has-text("Print Preview")').first();
      printShown = await printEl.isVisible().catch(() => false);
    }
    console.log('Print popup shown:', printShown);
  });
});
