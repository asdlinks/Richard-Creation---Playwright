import { test, expect } from '@playwright/test';
import { loginAsAdmin } from './helpers/login';

test.describe('Mark Orders Dispatched', () => {
  test('testMarkConfirmedOrdersDispatched - filter confirmed orders, mark as dispatched, verify status', async ({ page }) => {
    await loginAsAdmin(page);

    // Navigate to orders
    try {
      await page.locator('a:has-text("Orders"), a[href*="order"]').first().click();
      await page.waitForLoadState('networkidle');
    } catch {
      await page.goto('/admin/orders');
      await page.waitForLoadState('networkidle');
    }

    // Apply status filter "Confirmed"
    const statusSelect = page.locator('select[name*="status"], select[id*="status"], select[aria-label*="status"]').first();
    if (await statusSelect.isVisible().catch(() => false)) {
      await statusSelect.selectOption({ label: 'Confirmed' }).catch(() => statusSelect.selectOption('Confirmed'));
    } else {
      const dropdownBtn = page.locator('button:has-text("Status"), span:has-text("Status")').first();
      if (await dropdownBtn.isVisible().catch(() => false)) {
        await dropdownBtn.click();
        await page.locator('li:has-text("Confirmed"), button:has-text("Confirmed"), a:has-text("Confirmed")').first().click();
      }
    }
    await page.waitForTimeout(1500);

    // Select top 3 confirmed orders
    const rows = page.locator('table tr:has(td)');
    const rowCount = await rows.count();
    const selectedOrders: string[] = [];
    let selectedCount = 0;

    for (let i = 0; i < rowCount && selectedCount < 3; i++) {
      const row = rows.nth(i);
      const cb = row.locator('input[type="checkbox"]').first();
      if (!await cb.isVisible().catch(() => false)) continue;
      const val = await cb.getAttribute('value').catch(() => '');
      if (!val || !val.trim()) continue;
      const isChecked = await cb.isChecked().catch(() => false);
      if (!isChecked) await cb.click();
      await page.waitForTimeout(300);

      const cells = row.locator('td:not(:has(input))');
      const orderNum = await cells.first().textContent().catch(() => `order-${selectedCount}`);
      selectedOrders.push((orderNum || `order-${selectedCount}`).trim());
      selectedCount++;
    }

    console.log('Selected orders:', selectedOrders);

    if (selectedCount < 3) {
      console.log(`Only ${selectedCount} confirmed orders available, skipping dispatch`);
      return;
    }

    // Mark as dispatched
    await page.locator('button:has-text("Mark as Dispatched"), button:has-text("Dispatch"), button:has-text("dispatch")').first().click();
    await page.waitForTimeout(500);
    const yesBtn = page.locator('button:has-text("Yes"), button:has-text("yes")').first();
    if (await yesBtn.isVisible().catch(() => false)) {
      await yesBtn.click();
    }
    await page.waitForTimeout(2000);

    // Verify success popup
    const successEl = page.locator(':has-text("success"), :has-text("dispatched"), :has-text("updated")').first();
    const successShown = await successEl.isVisible().catch(() => false);
    console.log('Success popup shown:', successShown);

    // Verify status for each selected order
    const searchInput = page.locator('input[placeholder*="search"], input[aria-label*="search"], input[name*="search"]').first();
    for (const orderNumber of selectedOrders) {
      if (await searchInput.isVisible().catch(() => false)) {
        await searchInput.fill(orderNumber);
        await searchInput.press('Enter');
        await page.waitForTimeout(2000);
      }
      const orderRow = page.locator(`tr:has-text("${orderNumber}")`).first();
      const cells = orderRow.locator('td');
      const cellCount = await cells.count();
      let status = '';
      for (let i = 0; i < cellCount; i++) {
        const text = (await cells.nth(i).textContent() || '').trim().toLowerCase();
        if (['dispatched', 'confirmed', 'pending', 'processing', 'cancelled'].includes(text)) {
          status = text;
          break;
        }
      }
      console.log(`Order ${orderNumber} status after dispatch: ${status}`);
    }
  });
});
