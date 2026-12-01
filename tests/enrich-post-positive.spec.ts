import { Page } from '@playwright/test';
import { test, expect } from '../fixtures/test-fixtures';

async function inspectVisiblePage(page: Page) {
  const collectVisibleText = async (
    role: 'heading' | 'button' | 'link'
  ): Promise<string[]> => {
    const texts: string[] = [];
    for (const locator of await page.getByRole(role).all()) {
      if (await locator.isVisible()) {
        texts.push((await locator.innerText()).trim());
      }
    }
    return texts;
  };
  let cottonTeeVisible = false;
  for (const match of await page.getByText('Cotton tee', { exact: true }).all()) {
    if (await match.isVisible()) {
      cottonTeeVisible = true;
      break;
    }
  }

  return {
    url: page.url(),
    title: await page.title(),
    headings: await collectVisibleText('heading'),
    buttons: await collectVisibleText('button'),
    links: await collectVisibleText('link'),
    cottonTeeVisible,
  };
}

test.describe('Enrich Post - safe positive flow', () => {
  test('Enrich Post reaches Stage 2 and stops before unverified continuation', async ({
    page,
    buyingRequestPage,
    enrichmentPage,
    loginPage,
  }, testInfo) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await expect(buyingRequestPage.productName).toBeVisible();
    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await expect(buyingRequestPage.productName).toHaveValue(/cotton tee/i);
    await buyingRequestPage.enterQuantity('10');
    await expect(buyingRequestPage.unit).toBeVisible();
    await expect(buyingRequestPage.unit).not.toHaveText(/^Unit$/);

    const selectedUnit = (await buyingRequestPage.unit.innerText()).trim();
    expect(selectedUnit).not.toBe('');
    expect(selectedUnit).not.toBe('Unit');

    await buyingRequestPage.selectPostType('enriched');
    await expect(buyingRequestPage.enrichedPost).toBeChecked();
    await expect(buyingRequestPage.continueToEnrich).toBeVisible();
    await expect(buyingRequestPage.continueToEnrich).toBeEnabled();
    await buyingRequestPage.continueToEnrichment();

    await expect(enrichmentPage.enrichmentHeading).toHaveText(
      'Help Sellers give you their best quote'
    );
    await expect(enrichmentPage.smartQuestions).toBeVisible();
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

    const contextPagesBefore = page.context().pages();
    const pageDetailsBefore = await Promise.all(
      contextPagesBefore.map(async (contextPage) => ({
        url: contextPage.url(),
        title: await contextPage.title(),
      }))
    );
    console.log(
      'Pages in browser context before Publish as Hot Lead:',
      pageDetailsBefore
    );
    await publishAsHotLeadButton.click();
    const loginDialog = page.getByRole('dialog', {
      name: 'Create free account',
      exact: true,
    });
    await expect(loginDialog).toBeVisible();

    const contextPagesAfter = page.context().pages();
    const pageDetailsAfter = await Promise.all(
      contextPagesAfter.map(async (contextPage) => ({
        url: contextPage.url(),
        title: await contextPage.title(),
      }))
    );
    console.log('Login dialog state after Publish as Hot Lead:', {
      pagesBefore: contextPagesBefore.length,
      pagesAfter: contextPagesAfter.length,
      pages: pageDetailsAfter,
      url: page.url(),
      title: await page.title(),
      headings: await loginDialog.getByRole('heading').allTextContents(),
      mobileControlCount: await loginPage.mobileNumber.count(),
    });
    expect(contextPagesAfter).toHaveLength(contextPagesBefore.length);
    expect(contextPagesAfter).toContain(page);
    await expect(loginPage.mobileNumber).toBeVisible();

    // Enter an approved mobile number manually in the login dialog, then resume.
    await page.pause();
    await expect(loginPage.mobileNumber).toHaveValue(/\S+/);
    await loginPage.continueWithPhone.click();

    const rateLimitMessage = loginDialog.getByText(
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
      const actualMessage = (await rateLimitMessage.innerText()).trim();
      console.log('OTP rate limit encountered:', {
        message: actualMessage,
        url: page.url(),
      });
      await page.screenshot({
        path: testInfo.outputPath('otp-rate-limit.png'),
        fullPage: true,
        mask: [loginPage.mobileNumber],
      });
      test.skip(
        true,
        'OTP rate limit encountered; no further OTP requests were made.'
      );
      return;
    }

    const visibleOtpHeadings: string[] = [];
    for (const heading of await loginDialog.getByRole('heading').all()) {
      if (await heading.isVisible()) {
        visibleOtpHeadings.push((await heading.innerText()).trim());
      }
    }

    const visibleOtpInputs: Array<{
      type: string | null;
      placeholder: string | null;
      ariaLabel: string | null;
    }> = [];
    for (const input of await loginDialog.locator('input').all()) {
      if (await input.isVisible()) {
        visibleOtpInputs.push({
          type: await input.getAttribute('type'),
          placeholder: await input.getAttribute('placeholder'),
          ariaLabel: await input.getAttribute('aria-label'),
        });
      }
    }
    console.log('OTP screen inspection:', {
      url: page.url(),
      title: await page.title(),
      headings: visibleOtpHeadings,
      inputs: visibleOtpInputs,
    });

    // Enter and submit the approved OTP manually in the login dialog, then resume.
    await page.pause();

    const loginDialogVisibleAfterAuthentication = await loginDialog.isVisible();
    const publishButtonVisibleOnOriginalPage =
      await publishAsHotLeadButton.isVisible();
    const publishButtonEnabledOnOriginalPage =
      publishButtonVisibleOnOriginalPage &&
      (await publishAsHotLeadButton.isEnabled());
    const originalPageState = await inspectVisiblePage(page);
    const contextPagesAfterAuthentication = page.context().pages();
    console.log('Page state after manual authentication:', {
      originalPage: originalPageState,
      publishButtonVisible: publishButtonVisibleOnOriginalPage,
      publishButtonEnabled: publishButtonEnabledOnOriginalPage,
      loginDialogVisible: loginDialogVisibleAfterAuthentication,
      contextPageCount: contextPagesAfterAuthentication.length,
      contextPageUrls: contextPagesAfterAuthentication.map((contextPage) =>
        contextPage.url()
      ),
    });

    // Do not click Publish as Hot Lead again. The post-auth state is observed
    // without assuming the dialog closes or that the original page advances.
  });
});
