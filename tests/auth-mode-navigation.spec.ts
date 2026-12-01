import { test, expect } from '../fixtures/test-fixtures';

test.describe('Login and Signup', () => {
  test('SU-06 | Switch between login and signup', async ({ page, loginPage }) => {
    await loginPage.navigate('/authenticate?mode=signup');
    await expect(loginPage.signupHeading).toBeVisible();
    await expect(loginPage.signInLink).toBeVisible();
    await loginPage.signInLink.click();
    await expect(page).toHaveURL(/\/authenticate\?mode=login/);
    await expect(loginPage.loginHeading).toBeVisible();
    await loginPage.createAccountLink.click();
    await expect(page).toHaveURL(/\/authenticate\?mode=signup/);
    await expect(loginPage.signupHeading).toBeVisible();
  });
});
