import { test, expect } from '@playwright/test';

test.describe('ATS Dashboard Tests', () => {
  
  test('ATS Dashboard should redirect to login if unauthenticated', async ({ page }) => {
    // Attempting to visit a random resume ID without auth
    await page.goto('/dashboard/resume/12345-dummy-id');
    await expect(page).toHaveURL(/.*\/login/);
  });

});
