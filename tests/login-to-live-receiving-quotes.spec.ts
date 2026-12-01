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

test.describe('Login to Live & Receiving Quotes - manual-assisted walkthrough', () => {
  test('Login, post basic request, enrich, and inspect Quotes navigation', async ({
    page,
    loginPage,
    buyingRequestPage,
    enrichmentPage,
  }, testInfo) => {
    await page.goto('https://www.sandbox.pepagora.org/');
    const loginLink = page.getByRole('link', {
      name: 'Login',
      exact: true,
    });
    await expect(loginLink).toBeVisible();
    console.log('Public landing page before login:', await inspectVisiblePage(page));

    await loginLink.click();
    await expect(page).toHaveURL(/\/authenticate\?mode=login/);
    await expect(loginPage.mobileNumber).toBeVisible();
    await expect(loginPage.continueWithPhone).toBeVisible();

    // Enter an approved mobile number manually, then resume.
    await page.pause();
    await expect(loginPage.mobileNumber).toHaveValue(/\S+/);

    // This is the only OTP request in the flow; it is initiated after manual entry.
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
        url: page.url(),
      });
      await page.screenshot({
        path: testInfo.outputPath('otp-rate-limit.png'),
        fullPage: true,
        mask: [loginPage.mobileNumber],
      });
      test.skip(
        true,
        'Blocked by OTP rate limit; no OTP request was retried.'
      );
      return;
    }

    const otpScreenState = await inspectVisiblePage(page);
    console.log('Page state after Continue with Phone:', otpScreenState);
    const otpInput = await identifyObservedOtpInput(page);

    if (otpInput === undefined) {
      await page.screenshot({
        path: testInfo.outputPath('otp-control-unidentified.png'),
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

    const postOtpState = await inspectVisiblePage(page);
    console.log('Page state after manual OTP submission:', postOtpState);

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
    console.log('Authenticated home verified:', await inspectVisiblePage(page));

    const postRequirementsButton = page.getByRole('button', {
      name: 'Post your requirements',
      exact: true,
    });
    const postRequirementsLink = page.getByRole('link', {
      name: 'Post your requirements',
      exact: true,
    });
    const postRequirementsButtonCount = await postRequirementsButton.count();
    const postRequirementsLinkCount = await postRequirementsLink.count();
    expect(postRequirementsButtonCount + postRequirementsLinkCount).toBe(1);

    if (postRequirementsButtonCount === 1) {
      await postRequirementsButton.click();
    } else {
      await postRequirementsLink.click();
    }

    await expect(page).toHaveURL(/\/post-buying-request\/?$/);
    await expect(buyingRequestPage.productName).toBeVisible();
    console.log('Post Buying Request form reached:', await inspectVisiblePage(page));

    await buyingRequestPage.acceptCookiesIfVisible();
    await expect(buyingRequestPage.productName).toBeVisible();
    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await expect(buyingRequestPage.productName).toHaveValue('Cotton tee');
    await buyingRequestPage.enterQuantity('10');
    await expect(buyingRequestPage.quantity).toHaveValue('10');
    await expect(buyingRequestPage.unit).toBeVisible();
    const selectedUnit = (await buyingRequestPage.unit.innerText()).trim();
    console.log('Unit state after selecting Cotton tee, without opening dropdown:', {
      displayedText: selectedUnit,
      value: await buyingRequestPage.unit.getAttribute('value'),
      ariaValueText: await buyingRequestPage.unit.getAttribute('aria-valuetext'),
      ariaExpanded: await buyingRequestPage.unit.getAttribute('aria-expanded'),
      ariaControls: await buyingRequestPage.unit.getAttribute('aria-controls'),
      placeholderRemains: selectedUnit === 'Unit',
    });
    expect(
      await buyingRequestPage.unit.getAttribute('aria-expanded')
    ).not.toBe('true');

    await buyingRequestPage.selectPostType('basic');
    await expect(buyingRequestPage.basicPost).toHaveAttribute(
      'aria-checked',
      'true'
    );
    await expect(buyingRequestPage.postRequirement).toBeVisible();
    await expect(buyingRequestPage.postRequirement).toBeEnabled();
    await buyingRequestPage.postRequirement.click();

    await expect(
      page.getByText('Your basic request submitted. Awaiting Approval', {
        exact: true,
      })
    ).toBeVisible();

    const enrichNowButton = page.getByRole('button', {
  name: /^Enrich Now(?:\s*\(\d+\s*mins?\))?$/,
});
    await expect(enrichNowButton).toBeVisible();
    await expect(enrichNowButton).toBeEnabled();
    await enrichNowButton.click();

    await expect(enrichmentPage.enrichmentHeading).toHaveText(
    'Help Sellers give you their best quote');

    await expect(enrichmentPage.enrichmentRegion).toBeVisible();
    await expect(enrichmentPage.productSummary).toContainText('Cotton tee');
    await expect(enrichmentPage.productSummary).toContainText('10');      await expect(enrichmentPage.smartQuestions).toBeVisible();
    await expect(
      page.getByRole('heading', {
        name: 'Logistics & Destination',
        exact: true,
      })
    ).toBeVisible();
    await expect(enrichmentPage.budgetAndPayment).toBeVisible();

    const publishAsHotLeadButton = page.getByRole('button', {
      name: 'Publish as Hot Lead',
      exact: true,
    });
    await expect(publishAsHotLeadButton).toBeVisible();
    await expect(publishAsHotLeadButton).toBeEnabled();
    await publishAsHotLeadButton.click();

    await expect(
      page.getByRole('heading', {
        name: 'Submitted. Your Hot Lead is under review',
        exact: true,
      })
    ).toBeVisible();

    await expect(
  page.getByRole('heading', {
    name: 'Cotton tee',
    exact: true,
  })
).toBeVisible();

    const viewInPlatformButton = page.getByRole('button', {
      name: 'View in Platform',
      exact: true,
    });
    await expect(viewInPlatformButton).toBeVisible();
    await expect(viewInPlatformButton).toBeEnabled();
    await viewInPlatformButton.click();

    await expect(page).toHaveURL(/\/app\/sourcing-rfq\/?$/);
    await expect(
      page.getByRole('heading', {
        name: 'Buying Requests',
        exact: true,
      })
    ).toBeVisible();
  });
});
