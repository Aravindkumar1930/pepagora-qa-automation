import { test, expect } from '../fixtures/test-fixtures';

test.describe('Quick Post - Enriched Post', () => {
  test('QP-26 | Enriched Post opens Enrichment with carried values', async ({
    page,
    buyingRequestPage,
    enrichmentPage,
  }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterProduct('Rice');
    await buyingRequestPage.selectProductSuggestion('rice');
    await buyingRequestPage.enterQuantity('10');
    await buyingRequestPage.unit.click();
    const unitOptions = page.getByRole('option');
    await expect(unitOptions.first()).toBeVisible();
    const availableUnits = (await unitOptions.allTextContents())
      .map((option) => option.trim())
      .filter(Boolean);
    await page.keyboard.press('Escape');
    await expect(unitOptions.first()).toBeHidden();
    await buyingRequestPage.continueToEnrichment();

    await expect(enrichmentPage.enrichmentRegion).toBeVisible();
    await expect(enrichmentPage.enrichmentHeading).toBeVisible();
    await expect(enrichmentPage.productSummary).toContainText(/Rice/i);
    await expect(enrichmentPage.productSummary).toContainText('10');
    const summary = (await enrichmentPage.productSummary.innerText()).trim();
    const carriedUnit = summary.match(/For Rice\s*[·•]\s*10\s+(.+)/i)?.[1]
      ?.trim();
    expect(carriedUnit).toBeTruthy();
    expect(availableUnits).toContain(carriedUnit);
  });
});
