import { Page } from '@playwright/test';

export const ADMIN_URL = '/admin/login';
export const CUSTOMER_URL = '/login';
export const ADMIN_USERNAME = 'admin';
export const ADMIN_PASSWORD = 'password123';
export const CUSTOMER_ID = '8989898989';
export const CUSTOMER_PASSWORD = 'Test@a123';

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
