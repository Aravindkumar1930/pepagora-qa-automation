import { test, expect } from '../fixtures/test-fixtures';

test.describe('Login and Signup', () => {
  test('LG-11 | Letters and special characters in mobile number', async ({ page, loginPage }) => {
    await loginPage.navigate('/authenticate?mode=login');
    await expect(loginPage.mobileNumber).toBeVisible();
    await expect(loginPage.continueWithPhone).toBeVisible();
    await loginPage.enterMobileNumber('abc');
    await loginPage.continue();
    await expect(page).toHaveURL(/\/authenticate\?mode=login/);
    await expect(loginPage.validationMessage).toBeVisible();
  });
});
