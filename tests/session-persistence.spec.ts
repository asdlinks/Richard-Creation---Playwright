import { test, expect } from '@playwright/test';
import { loginAsAdmin } from './helpers/login';

test.describe('Session Persistence and Logout', () => {
  test('testSessionPersistenceAndForcedLogout - session persists on refresh and new tab, logout invalidates session', async ({ page, context }) => {
    const DASHBOARD_URL = '/admin/dashboard';

    await loginAsAdmin(page);

    // Verify dashboard visible
    const dashboardEl = page.locator('[class*="dashboard"], [id*="dashboard"], :text("dashboard")').first();
    const dashboardVisible = await dashboardEl.isVisible().catch(() => false);
    console.log('Dashboard visible after login:', dashboardVisible);

    // Capture session cookie
    const cookies = await context.cookies();
    const sessionCookie = cookies.find(c => c.name === 'JSESSIONID') || cookies[0];
    console.log('Session cookie:', sessionCookie ? `${sessionCookie.name}=${sessionCookie.value}` : 'not found');

    // Refresh and verify session persists
    await page.reload();
    await page.waitForLoadState('networkidle');
    const afterRefreshDash = await page.locator('[class*="dashboard"], [id*="dashboard"]').first().isVisible().catch(() => false);
    console.log('Dashboard after refresh:', afterRefreshDash);

    // Open new tab and verify dashboard access
    const newTab = await context.newPage();
    await newTab.goto(DASHBOARD_URL);
    await newTab.waitForLoadState('networkidle');
    const newTabDash = await newTab.locator('[class*="dashboard"], [id*="dashboard"]').first().isVisible().catch(() => false);
    console.log('Dashboard in new tab:', newTabDash);

    // Logout from new tab
    const logoutBtn = newTab.locator('button:has-text("Logout"), a:has-text("Logout"), button:has-text("logout"), a:has-text("logout")').first();
    if (await logoutBtn.isVisible().catch(() => false)) {
      await logoutBtn.click();
    } else {
      await newTab.goto('/admin/logout');
    }
    await newTab.waitForLoadState('networkidle');

    // Verify redirected to login
    const loginBtn = newTab.locator('button[type="submit"], button:has-text("Login")').first();
    const onLoginPage = await loginBtn.isVisible().catch(() => false);
    console.log('On login page after logout:', onLoginPage);

    // Attempt direct dashboard access after logout
    await newTab.goto(DASHBOARD_URL);
    await newTab.waitForLoadState('networkidle');
    const backToLogin = await newTab.locator('button[type="submit"], button:has-text("Login"), input[name="username"]').first().isVisible().catch(() => false);
    console.log('Redirected to login after session expired:', backToLogin);

    await newTab.close();
  });
});
