import { test, expect } from '../fixtures/test-fixtures';

test.describe('Quick Post - Batch 2', () => {
  test('QP-02 | Default state on load', async ({ buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await expect(buyingRequestPage.enrichedPost).toBeChecked();
    await expect(buyingRequestPage.basicPost).not.toBeChecked();
    await expect(buyingRequestPage.continueToEnrich).toHaveText(
      /^Continue to enrich$/i
    );

    // Default unit behavior on initial load is pending product-rule clarification.
  });

  test('QP-03 | Search and select a valid Rice product', async ({ page, buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterProduct('Rice');
    await buyingRequestPage.selectProductSuggestion('rice');

    await expect(buyingRequestPage.productName).toHaveValue(/rice/i);

    await buyingRequestPage.unit.click();
    const unitOptions = page.getByRole('option');
    await expect(unitOptions.first()).toBeVisible();

    const availableOptions = (await unitOptions.allTextContents())
      .map(option => option.trim())
      .filter(Boolean);
    expect(availableOptions.length).toBeGreaterThan(0);

    await page.keyboard.press('Escape');
    await expect(unitOptions.first()).toBeHidden();
  });
});
