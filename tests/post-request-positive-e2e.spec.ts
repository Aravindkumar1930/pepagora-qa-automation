import { test, expect } from '../fixtures/test-fixtures';

test.describe('Post Request - manual positive flow', () => {
  test('Manual Post Request flow with gated Hot Deal publishing', async ({
    page,
    buyingRequestPage,
    enrichmentPage,
    loginPage,
  }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await expect(buyingRequestPage.productName).toBeVisible();
    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await expect(buyingRequestPage.productName).toHaveValue('Cotton tee');
    await buyingRequestPage.enterQuantity('10');
    await expect(buyingRequestPage.unit).toContainText(/Pieces?/);

    await buyingRequestPage.selectPostType('basic');
    await expect(buyingRequestPage.basicPost).toHaveAttribute(
      'aria-checked',
      'true'
    );

    await expect(buyingRequestPage.postRequirement).toBeVisible();
    await expect(buyingRequestPage.postRequirement).toBeEnabled();

    // Submit the Basic request and wait for the login popup.
await buyingRequestPage.postRequirement.click();
await expect(loginPage.mobileNumber).toBeVisible();

// Enter your mobile number manually, then resume.
await page.pause();

    // Review here. Click Post Requirement manually only if authorized, then resume.
    // await page.pause();
    // await expect(loginPage.mobileNumber).toBeVisible();

    // Enter an approved mobile number manually, then resume.
    await page.pause();
    // await expect(loginPage.mobileNumber).toHaveValue(/\S+/);
    await loginPage.continueWithPhone.click();

    // Inspect the OTP screen, enter the received OTP, and submit it manually before resuming.
    await page.pause();
    await expect(
      page.getByText('Your basic request submitted. Awaiting Approval', {
        exact: true,
      })
    ).toBeVisible();

    const postAnotherButton = page.getByRole('button', {
      name: 'Post Another',
      exact: true,
    });
    const enrichNowButton = page.getByRole('button', {
  name: /^Enrich Now(?:\s*\(\d+\s*mins?\))?$/,
});
    await expect(postAnotherButton).toBeVisible();
    await expect(postAnotherButton).toBeEnabled();
    await expect(enrichNowButton).toBeVisible();
    await expect(enrichNowButton).toBeEnabled();

    await enrichNowButton.click();
    await expect(
      page.getByText('Help Sellers give you their best quote', {
        exact: true,
      })
    ).toBeVisible();
    await expect(enrichmentPage.smartQuestions).toBeVisible();
    await expect(
      page.getByText('Logistics & Destination', { exact: true })
    ).toBeVisible();
    await expect(enrichmentPage.budgetAndPayment).toBeVisible();

    const publishAsHotLeadButton = page.getByRole('button', {
      name: 'Publish as Hot Lead',
      exact: true,
    });
    await expect(publishAsHotLeadButton).toBeVisible();
    await expect(publishAsHotLeadButton).toBeEnabled();

    // Review the headed browser and resume only when explicitly authorizing publish.
    await page.pause();

    let observedDialogType: string | undefined;
    page.once('dialog', async (dialog) => {
      observedDialogType = dialog.type();
      console.log('Observed publish dialog:', {
        type: observedDialogType,
        message: dialog.message(),
      });
      if (observedDialogType === 'confirm') {
        await dialog.accept();
      } else {
        await dialog.dismiss();
      }
    });
    await publishAsHotLeadButton.click();
    if (observedDialogType !== undefined) {
      expect(observedDialogType).toBe('confirm');
    }

    await expect(
      page.getByText('Live & Receiving Quotes', { exact: true })
    ).toBeVisible();
    await expect(
  page.getByRole('heading', { name: 'Cotton tee', exact: true })
).toBeVisible();
  });
});
