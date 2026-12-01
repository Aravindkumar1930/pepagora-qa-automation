import { test, expect } from '../fixtures/test-fixtures';

test.describe('Quick Post - Post Type', () => {
  test('QP-21, QP-22 and QP-23 | Post type selection and repeated toggle', async ({ buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');

    await expect(buyingRequestPage.enrichedPost).toHaveAttribute('aria-checked', 'true');
    await expect(buyingRequestPage.basicPost).toHaveAttribute('aria-checked', 'false');

    for (let i = 0; i < 5; i += 1) {
      await buyingRequestPage.selectPostType(i % 2 === 0 ? 'basic' : 'enriched');
      await expect(i % 2 === 0
        ? buyingRequestPage.postRequirement
        : buyingRequestPage.continueToEnrich).toBeVisible();
    }
  });
});
