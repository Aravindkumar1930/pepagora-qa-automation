import { Locator, Page } from '@playwright/test';
import { test, expect } from '../fixtures/test-fixtures';

test.use({ launchOptions: { headless: false } });

async function identifyObservedOtpInput(
  page: Page
): Promise<{ locator: Locator; evidence: string } | undefined> {
  for (const input of await page.locator('input').all()) {
    if (!(await input.isVisible())) {
      continue;
    }

    const labelText = (
      (await input.evaluate((element) => {
        const htmlInput = element as HTMLInputElement;
        return htmlInput.labels?.[0]?.innerText.trim() || '';
      })) || ''
    ).trim();
    const ariaLabel = (await input.getAttribute('aria-label'))?.trim() || '';
    const placeholder =
      (await input.getAttribute('placeholder'))?.trim() || '';
    const autocomplete =
      (await input.getAttribute('autocomplete'))?.trim().toLowerCase() || '';
    const observedText = `${labelText} ${ariaLabel} ${placeholder}`.trim();
    const hasOtpSemantics =
      /\b(?:otp|one[\s-]?time(?:\s+password)?|verification code)\b/i.test(
        observedText
      ) || autocomplete === 'one-time-code';

    if (!hasOtpSemantics) {
      continue;
    }

    if (labelText) {
      return {
        locator: input,
        evidence: `associated label: ${labelText}`,
      };
    }
    if (ariaLabel) {
      return {
        locator: input,
        evidence: `aria-label: ${ariaLabel}`,
      };
    }
    if (placeholder) {
      return {
        locator: input,
        evidence: `placeholder: ${placeholder}`,
      };
    }
    if (autocomplete === 'one-time-code') {
      return {
        locator: input,
        evidence: 'autocomplete: one-time-code',
      };
    }
  }

  return undefined;
}

test.describe('Registration positive E2E', () => {
  test('Register with Both user type using manual OTP', async ({
    page,
    registrationPage,
  }, testInfo) => {
    await page.goto('https://www.sandbox.pepagora.org/');

    const joinFreeLink = page.getByRole('link', {
      name: 'Join Free',
      exact: true,
    });
    await expect(joinFreeLink).toBeVisible();
    await joinFreeLink.click();

    await expect(page).toHaveURL(/\/authenticate\?mode=signup/);
    await expect(registrationPage.mobileNumber).toBeVisible();
    await expect(registrationPage.continueWithPhone).toBeVisible();

    // Enter an approved mobile number manually, then resume.
    await page.pause();
    await expect(registrationPage.mobileNumber).toHaveValue(/\S+/);

    // This is the only OTP request; no retry is attempted.
    await registrationPage.continueWithPhone.click();

    const rateLimitMessage = page.getByText(
      'Too many codes requested for this number. Please try again later.',
      { exact: true }
    );
    const rateLimitAppeared = await rateLimitMessage
      .waitFor({ state: 'visible', timeout: 5_000 })
      .then(
        () => true,
        (error: unknown) => {
          if (error instanceof Error && error.name === 'TimeoutError') {
            return false;
          }
          throw error;
        }
      );

    if (rateLimitAppeared) {
      console.log('Registration blocked by OTP rate limit:', {
        message: (await rateLimitMessage.innerText()).trim(),
        url: page.url(),
      });
      await page.screenshot({
        path: testInfo.outputPath('registration-otp-rate-limit.png'),
        fullPage: true,
        mask: [registrationPage.mobileNumber],
      });
      test.skip(
        true,
        'Blocked by OTP rate limit; no OTP request was retried.'
      );
      return;
    }

    const observedOtpInput = await identifyObservedOtpInput(page);
    if (observedOtpInput === undefined) {
      await page.screenshot({
        path: testInfo.outputPath('registration-otp-control-unidentified.png'),
        fullPage: true,
        mask: [registrationPage.mobileNumber],
      });
      throw new Error(
        'Blocked: no visible OTP input could be identified from its observed accessible attributes. No OTP was entered or requested again.'
      );
    }

    await expect(observedOtpInput.locator).toBeVisible();
    console.log('Identified registration OTP control:', observedOtpInput.evidence);

    // Enter and submit the approved OTP manually, then resume.
    await page.pause();

    // PENDING LIVE VERIFICATION: These route and heading expectations were
    // specified for the flow but are not confirmed by saved onboarding DOM.
    await expect(page).toHaveURL(/\/onboard\/usertype\/?$/);
    await expect(
      page.getByRole('heading', {
        name: 'What do you want to achieve with Pepagora?',
        exact: true,
      })
    ).toBeVisible();

    await registrationPage.selectUserType('Both');

    // PENDING LIVE INSPECTION: Verify the actual selected state of Both here.
    // Do not assume radio semantics until they are confirmed in the live DOM.
    await page.pause();
    await registrationPage.continueFromUserType();

    await expect(page).toHaveURL(/\/onboard\/aboutyourself\/?$/);

    // PENDING LIVE INSPECTION: Identify the profile Country control and
    // verify its default India selection. Do not use registrationPage.countryCode,
    // which is the mobile calling-code control.
    await page.pause();

    await registrationPage.enterProfileDetails('QA', 'Tester');
    await registrationPage.createAccount();

    await expect(page).toHaveURL(/\/app\/?$/);

    // PENDING LIVE INSPECTION: Identify the authenticated profile-name locator
    // before asserting the exact expected name, QA Tester.
    await page.pause();
  });
});
