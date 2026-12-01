import { test, expect } from '../fixtures/test-fixtures';

test.describe('Login and Signup', () => {
  test('SU-03 | Empty mobile number validation', async ({ page, registrationPage }) => {
    await registrationPage.navigate('/authenticate?mode=signup');
    await expect(registrationPage.signupHeading).toBeVisible();
    await expect(registrationPage.mobileLabel).toBeVisible();
    await expect(registrationPage.mobileNumber).toBeVisible();
    await expect(registrationPage.consentInfo).toBeVisible();
    await expect(registrationPage.continueWithPhone).toBeVisible();
    await registrationPage.continueWithPhone.click();
    await expect(page).toHaveURL(/\/authenticate\?mode=signup/);
    await expect(registrationPage.validationMessage).toBeVisible();
  });
});
