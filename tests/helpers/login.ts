import { Page } from '@playwright/test';

export const ADMIN_URL = '/admin/login';
export const CUSTOMER_URL = '/login';
export const ADMIN_USERNAME = process.env.TEST_ADMIN_USERNAME ?? 'admin';
export const ADMIN_PASSWORD = process.env.TEST_ADMIN_PASSWORD ?? '';
export const CUSTOMER_ID = process.env.TEST_CUSTOMER_ID ?? '';
export const CUSTOMER_PASSWORD = process.env.TEST_CUSTOMER_PASSWORD ?? '';

export async function loginAsAdmin(page: Page) {
  await page.goto(ADMIN_URL);
  await page.context().clearCookies();
  // Admin login form uses placeholder-based inputs
  await page.locator('input[placeholder="Enter username"]').fill(ADMIN_USERNAME);
  await page.locator('input[placeholder="Enter password"]').fill(ADMIN_PASSWORD);
  await page.locator('button[type="submit"]').click();
  await page.waitForLoadState('networkidle');
}

export async function loginAsCustomer(page: Page) {
  await page.goto(CUSTOMER_URL);
  await page.context().clearCookies();
  // Customer login form uses name="phone" for phone number
  await page.locator('input[name="phone"]').fill(CUSTOMER_ID);
  await page.locator('input[name="password"]').fill(CUSTOMER_PASSWORD);
  await page.locator('button[type="submit"]').click();
  await page.waitForLoadState('networkidle');
}
