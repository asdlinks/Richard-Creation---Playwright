import { Page } from '@playwright/test';
import * as fs from 'fs';

export interface ProductSpec {
  productName: string;
  basePrice: string;
  discountPrice: string;
  description?: string;
  category?: string;
  subCategory?: string;
  color?: string;
}

export async function navigateToAddProduct(page: Page) {
  // Direct navigation ensures fresh React component mount
  await page.goto('/admin/add-products');
  // Wait for the form to be ready AND category options to load
  await page.locator('input[name="name"]').waitFor({ state: 'visible', timeout: 15000 });
  await page.waitForFunction(() => {
    const sel = document.querySelector('select[name="categoryId"]') as HTMLSelectElement;
    return sel && sel.options.length > 1;
  }, { timeout: 10000 }).catch(() => {});
}

export async function navigateToProductList(page: Page) {
  // Dismiss any open modals first
  const okBtn = page.locator('button:has-text("OK")').first();
  if (await okBtn.isVisible({ timeout: 2000 }).catch(() => false)) await okBtn.click();
  await page.waitForTimeout(500);
  // Direct navigation avoids modal overlay blocking
  await page.goto('/admin/product-list');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
}

export async function fillProductForm(page: Page, spec: ProductSpec) {
  if (spec.category) {
    const catSelect = page.locator('select[name="categoryId"]').first();
    await catSelect.selectOption({ label: spec.category }).catch(() =>
      catSelect.selectOption({ index: 1 }).catch(() => {})
    );
    await page.waitForTimeout(1000);
  }

  if (spec.subCategory) {
    await page.waitForFunction(() => {
      const sel = document.querySelector('select[name="subCategoryId"]') as HTMLSelectElement;
      return sel && sel.options.length > 1;
    }, { timeout: 5000 }).catch(() => {});
    const subCatSelect = page.locator('select[name="subCategoryId"]').first();
    if (await subCatSelect.isVisible().catch(() => false)) {
      await subCatSelect.selectOption({ label: spec.subCategory }).catch(() =>
        subCatSelect.selectOption({ index: 1 }).catch(() => {})
      );
      await page.waitForTimeout(500);
    }
  }

  // Use type() to fire keyboard events (important for React controlled inputs)
  await page.locator('input[name="name"]').clear();
  await page.locator('input[name="name"]').type(spec.productName);
  await page.locator('input[name="basePrice"]').clear();
  await page.locator('input[name="basePrice"]').type(spec.basePrice);
  await page.locator('input[name="discount_amnt"]').clear();
  await page.locator('input[name="discount_amnt"]').type(spec.discountPrice);

  if (spec.description) {
    await page.locator('textarea[name="description"]').clear();
    await page.locator('textarea[name="description"]').type(spec.description);
  }

  // Color is required
  const colorInput = page.locator('input[placeholder*="Maroon"]').first();
  if (await colorInput.isVisible().catch(() => false)) {
    await colorInput.clear();
    await colorInput.type(spec.color || 'Red');
  }

  // Upload a minimal valid image (required for save to work)
  const imgPath = `/tmp/pw-test-img-${Date.now()}.jpg`;
  createMinimalJpeg(imgPath);
  const fileInput = page.locator('input[type="file"]').first();
  await fileInput.setInputFiles(imgPath);
  await page.waitForTimeout(2000);
  // Clean up temp file
  fs.unlinkSync(imgPath);
}

export async function saveProduct(page: Page) {
  await page.locator('button[type="submit"]:has-text("Save"), button[type="submit"]').first().click();
  // Confirmation dialog may take a few seconds to appear
  const yesBtn = page.locator('button:has-text("Yes")').first();
  if (await yesBtn.isVisible({ timeout: 10000 }).catch(() => false)) await yesBtn.click();
  // Wait for success/OK dialog
  const okBtn = page.locator('button:has-text("OK")').first();
  if (await okBtn.isVisible({ timeout: 10000 }).catch(() => false)) await okBtn.click();
  // Wait for any modal to fully close
  await page.waitForFunction(() => !document.querySelector('.modal-overlay'), { timeout: 5000 }).catch(() => {});
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
}

export async function searchProduct(page: Page, productName: string) {
  const searchInput = page.locator('input[placeholder*="Search products"]');
  await searchInput.fill(productName);
  await searchInput.press('Enter');
  await page.waitForTimeout(2000);
}

export async function clearSearch(page: Page) {
  const clearBtn = page.locator('button:has-text("Clear"), button[aria-label="Clear"]').first();
  if (await clearBtn.isVisible().catch(() => false)) {
    await clearBtn.click();
  } else {
    const searchInput = page.locator('input[placeholder*="Search products"]');
    await searchInput.clear();
    await searchInput.press('Enter');
  }
  await page.waitForTimeout(1000);
}

export function getBatchProducts(count = 10): ProductSpec[] {
  const products: ProductSpec[] = [];
  for (let i = 1; i <= count; i++) {
    const suffix = String(i).padStart(2, '0');
    products.push({
      productName: `Test Asd${suffix}`,
      basePrice: String(1000 + i),
      discountPrice: String(900 + i),
      description: `Automation batch product ${suffix}`,
      category: 'Saree',
      subCategory: 'Cotton',
      color: 'Red',
    });
  }
  return products;
}

function createMinimalJpeg(path: string) {
  // Valid 10x10 PNG image (accepted by the server - image/* input)
  const base64 = 'iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFklEQVR42mP8/5+hHgAHggJ/PchI6QAAAABJRU5ErkJggg==';
  fs.writeFileSync(path, Buffer.from(base64, 'base64'));
}
