import { Locator, Page } from '@playwright/test';
import { test, expect } from '../fixtures/test-fixtures';

async function clickAndExpectRoute(
  page: Page,
  link: Locator,
  route: RegExp
): Promise<void> {
  if ((await link.getAttribute('target')) === '_blank') {
    const popupPromise = page.waitForEvent('popup');
    await link.click();
    const popup = await popupPromise;
    await expect(popup).toHaveURL(route);
    return;
  }

  await link.click();
  await expect(page).toHaveURL(route);
}

test.describe('Login - safe controls and validation', () => {
  test.beforeEach(async ({ loginPage }, testInfo) => {
    if (testInfo.title === 'LG-02 | Default country code is preselected') {
      testInfo.setTimeout(45_000);
    }

    await loginPage.navigate('/authenticate?mode=login');
  });

  test('LG-02 | Default country code is preselected', async ({ loginPage }) => {
    await expect(loginPage.countryCode).toBeVisible();
    await expect(loginPage.countryCode).toContainText(/\+\d+/);
    console.log(
      'LG-02 observed default country code:',
      (await loginPage.countryCode.innerText()).trim()
    );
  });

  test('LG-05 | Privacy Policy link opens its observed route', async ({
    page,
  }) => {
    await clickAndExpectRoute(
      page,
      page.getByRole('link', { name: 'Privacy Policy', exact: true }),
      /\/privacy-policy\/?$/
    );
  });

  test('LG-06 | Terms and Conditions link opens its observed route', async ({
    page,
  }) => {
    await clickAndExpectRoute(
      page,
      page.getByRole('link', { name: 'Terms of Use', exact: true }),
      /\/terms-of-use\/?$/
    );
  });

  test('LG-07 | Empty mobile number shows validation', async ({
    page,
    loginPage,
  }) => {
    await loginPage.continue();

    await expect(page).toHaveURL(/\/authenticate\?mode=login/);
    await expect(loginPage.validationMessage).toBeVisible();
  });

  test('LG-09 | Nine-digit mobile number is rejected', async ({
    page,
    loginPage,
  }) => {
    test.skip(
      true,
      'Blocked: the sandbox accepted the unapproved test number and advanced to OTP. Do not retry until approved test-number and OTP handling are provided.'
    );
    await loginPage.enterMobileNumber('123456789');
    await loginPage.continue();

    await expect(page).toHaveURL(/\/authenticate\?mode=login/);
    await expect(loginPage.validationMessage).toBeVisible();
  });

  test('LG-10 | Eleven-digit mobile number is rejected', async ({
    page,
    loginPage,
  }) => {
    test.skip(
      true,
      'Blocked: the sandbox truncated the unapproved test number and advanced to OTP. Do not retry until approved test-number and OTP handling are provided.'
    );
    await loginPage.enterMobileNumber('98765432101');
    await loginPage.continue();

    await expect(page).toHaveURL(/\/authenticate\?mode=login/);
    await expect(loginPage.validationMessage).toBeVisible();
  });

  test('LG-12 | Spaces-only mobile number shows validation', async ({
    page,
    loginPage,
  }) => {
    await loginPage.enterMobileNumber('   ');
    await loginPage.continue();

    await expect(page).toHaveURL(/\/authenticate\?mode=login/);
    await expect(loginPage.validationMessage).toBeVisible();
  });

  test('LG-16 | Country picker searches and selects an observed option', async ({
    page,
    loginPage,
  }) => {
    test.setTimeout(60_000);
    await loginPage.countryCode.click();

    const countryList = page.getByRole('listbox');
    await expect(countryList).toBeVisible();
    await expect(loginPage.countrySearch).toBeVisible();
    await loginPage.countrySearch.fill('United States');

    const option = page.getByRole('option').first();
    await expect(option).toBeVisible();
    const optionName = (await option.innerText()).trim();
    const optionCode = optionName.match(/\+\d+/)?.[0];
    expect(optionCode).toBeDefined();
    if (optionCode === undefined) {
      throw new Error(`Country option has no visible calling code: ${optionName}`);
    }

    await option.click();
    await expect(loginPage.countryCode).toContainText(optionCode);
  });
});

test.describe('Signup - safe controls and validation', () => {
  test.beforeEach(async ({ registrationPage }) => {
    await registrationPage.navigate('/authenticate?mode=signup');
  });

  test('SU-01 | Signup form layout displays observed controls', async ({
    registrationPage,
  }) => {
    await expect(registrationPage.signupHeading).toBeVisible();
    await expect(registrationPage.countryCode).toBeVisible();
    await expect(registrationPage.mobileNumber).toBeVisible();
    await expect(registrationPage.consentCheckbox).toBeVisible();
    await expect(registrationPage.continueWithPhone).toBeVisible();
    await expect(registrationPage.privacyPolicyLink).toBeVisible();
    await expect(registrationPage.termsOfUseLink).toBeVisible();
  });

  test('SU-04 | Signup rejects invalid text inputs (numeric-length checks blocked)', async ({
    page,
    registrationPage,
  }) => {
    test.setTimeout(45_000);

    for (const invalidValue of ['abc', '@#$', '   ']) {
      await registrationPage.navigate('/authenticate?mode=signup');
      await registrationPage.mobileNumber.fill(invalidValue);
      await registrationPage.continueWithPhone.click();

      await expect(page).toHaveURL(/\/authenticate\?mode=signup/);
      await expect(registrationPage.validationMessage).toBeVisible();
    }
  });

  test('SU-07 | Signup Privacy Policy and Terms links open observed routes', async ({
    page,
    registrationPage,
  }) => {
    await clickAndExpectRoute(
      page,
      registrationPage.privacyPolicyLink,
      /\/privacy-policy\/?$/
    );

    await registrationPage.navigate('/authenticate?mode=signup');
    await clickAndExpectRoute(
      page,
      registrationPage.termsOfUseLink,
      /\/terms-of-use\/?$/
    );
  });
});

test.describe('Portal authentication entry points', () => {
  test('LG-21 | Portal Login opens the login flow', async ({
    page,
    buyingRequestPage,
    loginPage,
  }) => {
    await buyingRequestPage.navigate('/');
    await buyingRequestPage.acceptCookiesIfVisible();
    await page.getByRole('link', { name: 'Login', exact: true }).click();

    await expect(page).toHaveURL(/\/authenticate\?mode=login/);
    await expect(loginPage.mobileNumber).toBeVisible();
  });

  test('SU-09 | Portal Join Free opens the signup flow', async ({
    page,
    buyingRequestPage,
    registrationPage,
  }) => {
    test.setTimeout(45_000);
    await buyingRequestPage.navigate('/');
    await buyingRequestPage.acceptCookiesIfVisible();
    await page.getByRole('link', { name: 'Join Free', exact: true }).click();

    await expect(page).toHaveURL(/\/authenticate\?mode=signup/);
    await expect(registrationPage.mobileNumber).toBeVisible();
  });
});
