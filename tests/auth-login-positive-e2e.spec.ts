import { Locator, Page } from '@playwright/test';
import { test, expect } from '../fixtures/test-fixtures';

test.use({ launchOptions: { headless: false } });

async function inspectVisiblePage(
  page: Page
): Promise<{ url: string; title: string }> {
  return {
    url: page.url(),
    title: await page.title(),
  };
}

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

test.describe('Login positive E2E', () => {
  test('Manually authenticate and verify the authenticated home page', async ({
    page,
    loginPage,
  }, testInfo) => {
    await page.goto('https://www.sandbox.pepagora.org/');

    const loginLink = page.getByRole('link', {
      name: 'Login',
      exact: true,
    });
    await expect(loginLink).toBeVisible();
    await loginLink.click();

    await expect(page).toHaveURL(/\/authenticate\?mode=login/);
    await expect(loginPage.mobileNumber).toBeVisible();
    await expect(loginPage.continueWithPhone).toBeVisible();

    // Enter an approved mobile number manually, then resume.
    await page.pause();
    await expect(loginPage.mobileNumber).toHaveValue(/\S+/);

    // This is the only OTP request; no retry is attempted.
    await loginPage.continueWithPhone.click();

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
      console.log('Login blocked by OTP rate limit:', {
        message: (await rateLimitMessage.innerText()).trim(),
        ...(await inspectVisiblePage(page)),
      });
      await page.screenshot({
        path: testInfo.outputPath('login-otp-rate-limit.png'),
        fullPage: true,
        mask: [loginPage.mobileNumber],
      });
      test.skip(
        true,
        'Blocked by OTP rate limit; no OTP request was retried.'
      );
      return;
    }

    console.log('Page state after Continue with Phone:', await inspectVisiblePage(page));
    const otpInput = await identifyObservedOtpInput(page);

    if (otpInput === undefined) {
      await page.screenshot({
        path: testInfo.outputPath('login-otp-control-unidentified.png'),
        fullPage: true,
        mask: [loginPage.mobileNumber],
      });
      throw new Error(
        'Blocked: no visible OTP input could be identified from its observed accessible attributes. No OTP was entered or requested again.'
      );
    }

    await expect(otpInput.locator).toBeVisible();
    console.log('Identified OTP control:', otpInput.evidence);

    // Enter and submit the approved OTP manually, then resume.
    await page.pause();

    console.log('Page state after manual OTP submission:', await inspectVisiblePage(page));
    await expect(page).toHaveURL(/\/app\/?$/);
    await expect(
      page.getByRole('heading', {
        name: 'Get ready to Buy with Confidence',
        exact: true,
      })
    ).toBeVisible();

    await page.screenshot({
      path: testInfo.outputPath('authenticated-home-review.png'),
      fullPage: true,
      mask: [loginPage.mobileNumber, otpInput.locator],
    });
  });
});
