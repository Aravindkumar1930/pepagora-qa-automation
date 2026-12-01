import { test, expect } from '../fixtures/test-fixtures';

test.describe('Quick Post - Quantity Boundaries', () => {
  for (const quantity of ['0', '-1']) {
    test(`${quantity === '0' ? 'QP-09' : 'QP-11'} | Quantity ${quantity} validation`, async ({
      page,
      buyingRequestPage,
    }) => {
      await buyingRequestPage.navigate('/post-buying-request');
      await buyingRequestPage.acceptCookiesIfVisible();
      await buyingRequestPage.enterProduct('Cotton');
      await buyingRequestPage.selectProductSuggestion('cotton tee');
      await buyingRequestPage.enterQuantity(quantity);
      await buyingRequestPage.continueToEnrichment();

      await expect(buyingRequestPage.quantityError).toBeVisible();
      await expect(page).toHaveURL(/\/post-buying-request$/);
    });
  }
});
