import { test, expect } from '@playwright/test';

test.describe('Authentication Flows', () => {
  
  test('Login page should render correctly', async ({ page }) => {
    await page.goto('/login');
    
    // Check if the main headings and text are present
    await expect(page.locator('h1')).toContainText('Welcome Back!');
    await expect(page.getByPlaceholder('Hello@example.com')).toBeVisible();
    await expect(page.getByPlaceholder('Enter your password')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Sign in' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
  });

  test('Signup mode should toggle correctly', async ({ page }) => {
    await page.goto('/login');
    
    // Toggle to Sign Up
    await page.getByText("Don't have an account? Sign up").click();
    
    // Check if the headings changed to registration mode
    await expect(page.locator('h1')).toContainText('Join Us Today!');
    await expect(page.getByRole('button', { name: 'Sign up' })).toBeVisible();
  });

  test('Forgot Password mode should toggle correctly', async ({ page }) => {
    await page.goto('/login');
    
    // Toggle to Forgot Password
    await page.getByText('Forgot Password?').click();
    
    // Check if the headings changed and password field is gone
    await expect(page.locator('h1')).toContainText('Reset Password');
    await expect(page.getByPlaceholder('Enter your password')).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Reset Password' })).toBeVisible();
  });
});
