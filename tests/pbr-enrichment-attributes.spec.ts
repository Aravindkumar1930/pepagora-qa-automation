import { test, expect } from '../fixtures/test-fixtures';

test.describe('Enrichment', () => {
  test('EN-27, EN-28 and EN-29 | Fiber Composition marker and Add value', async ({ buyingRequestPage, enrichmentPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();
    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.selectPieceIfNeeded();
    await buyingRequestPage.continueToEnrichment();
    await expect(enrichmentPage.enrichmentHeading).toBeVisible();
    await expect(enrichmentPage.productSummary).toBeVisible();
    await expect(enrichmentPage.fiberComposition.or(enrichmentPage.noAttributesMessage)).toBeVisible();
    if (!(await enrichmentPage.fiberComposition.isVisible())) {
      test.skip(
        true,
        'The sandbox returned no Fiber Composition attribute for this product; attribute marker and Add value coverage is unavailable.'
      );
    }

    await expect(enrichmentPage.fiberCompositionRequiredMarker).toBeVisible();
    await expect(enrichmentPage.cottonOption).toBeVisible();
    await expect(enrichmentPage.blendOption).toBeVisible();
    await enrichmentPage.openAddValue();
    await expect(enrichmentPage.addModalButton).toBeVisible();
    await expect(enrichmentPage.cancelButton).toBeVisible();
    await enrichmentPage.cancelButton.click();
    await expect(enrichmentPage.addModalButton).toBeHidden();
  });
});
