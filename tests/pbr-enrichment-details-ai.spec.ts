import { test, expect } from '../fixtures/test-fixtures';

test.describe('Enrichment', () => {
  test('EN-14, EN-42 and EN-43 | Additional Details and AI controls', async ({ buyingRequestPage, enrichmentPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.selectPieceIfNeeded();
    await buyingRequestPage.continueToEnrichment();
    await expect(enrichmentPage.enrichmentHeading).toBeVisible();
    const details =
      'Please provide samples with sustainable packaging.\nKeep packaging sustainable.';
    await expect(enrichmentPage.additionalDetails).toBeVisible();
    await enrichmentPage.enterAdditionalDetails(details);
    await expect(enrichmentPage.additionalDetails).toHaveValue(details);
    await expect(enrichmentPage.aiSuggestionLabel).toBeVisible();
    await expect(enrichmentPage.applySuggestionButton).toBeVisible();
  });
});
