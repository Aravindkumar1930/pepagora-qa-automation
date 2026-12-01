import { test, expect } from '../fixtures/test-fixtures';

test.describe('Enrichment - Batch 1', () => {
  test('EN-03 | Enrichment page displays observed controls', async ({
    buyingRequestPage,
    enrichmentPage,
  }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();
    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.selectPieceIfNeeded();
    await buyingRequestPage.enterQuantity('10');
    await buyingRequestPage.continueToEnrichment();

    await expect(enrichmentPage.enrichmentRegion).toBeVisible();
    await expect(enrichmentPage.smartQuestions).toBeVisible();
    if (await enrichmentPage.fiberComposition.isVisible()) {
      await expect(enrichmentPage.fiberComposition).toBeVisible();
      await expect(enrichmentPage.addValueButton).toBeVisible();
    } else {
      await expect(enrichmentPage.noAttributesMessage).toBeVisible();
    }
    await expect(enrichmentPage.addMoreAttributes).toBeVisible();

    await expect(enrichmentPage.leadTime).toBeVisible();
    await expect(enrichmentPage.leadTimeOptions.first()).toBeVisible();
    await expect(enrichmentPage.recurringOrder).toBeVisible();
    await expect(enrichmentPage.recurringOrder.getByRole('button').first())
      .toBeVisible();
    await expect(enrichmentPage.destinationCountry).toBeVisible();
    await expect(enrichmentPage.destinationCity).toBeVisible();
    await expect(enrichmentPage.shippingTerms).toBeVisible();
    await expect(enrichmentPage.shippingTerms.getByRole('button').first())
      .toBeVisible();

    await expect(enrichmentPage.budgetAndPayment).toBeVisible();
    await expect(
      enrichmentPage.budgetAndPayment.getByText(
        /Do you want to share a budget\?/
      )
    ).toBeVisible();
    await expect(
      enrichmentPage.budgetAndPayment.getByRole('button', {
        name: 'Yes, set a range',
        exact: true,
      })
    ).toBeVisible();
    await expect(
      enrichmentPage.budgetAndPayment.getByRole('button', {
        name: "No, I'll evaluate quotes",
        exact: true,
      })
    ).toBeVisible();
    await expect(enrichmentPage.paymentTerms).toBeVisible();
    await expect(enrichmentPage.paymentTerms.getByRole('button').first())
      .toBeVisible();
    await expect(
      enrichmentPage.paymentTerms.getByRole('button', {
        name: 'Custom Payment Terms',
        exact: true,
      })
    ).toBeVisible();

    await expect(enrichmentPage.additionalDetails).toBeVisible();
    await expect(enrichmentPage.writeWithAIButton).toBeVisible();
    await expect(enrichmentPage.aiSuggestionLabel).toBeVisible();
    await expect(enrichmentPage.applySuggestionButton).toBeVisible();
  });

  test('EN-30 | Add More Attributes adds another attribute section', async ({
    buyingRequestPage,
    enrichmentPage,
  }) => {
    test.setTimeout(60_000);
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();
    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.selectPieceIfNeeded();
    await buyingRequestPage.enterQuantity('10');
    await buyingRequestPage.continueToEnrichment();

    await expect(enrichmentPage.enrichmentHeading).toBeVisible();

    if (await enrichmentPage.fiberComposition.isVisible()) {
      const initialAttributeSection =
        enrichmentPage.fiberComposition.locator('..');
      await expect(initialAttributeSection).toHaveCount(1);
      await expect(initialAttributeSection).toBeVisible();
    } else {
      await expect(enrichmentPage.noAttributesMessage).toBeVisible();
    }

    await enrichmentPage.openAddMoreAttributes();

    await expect(
      enrichmentPage.smartQuestions.getByRole('textbox', {
        name: 'Attribute name',
      })
    ).toBeVisible();
    await expect(
      enrichmentPage.smartQuestions.getByRole('textbox', {
        name: 'Attribute value',
      })
    ).toBeVisible();
  });

  test('EN-31 | Required Lead Time control options and selection', async ({
    buyingRequestPage,
    enrichmentPage,
  }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();
    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.selectPieceIfNeeded();
    await buyingRequestPage.enterQuantity('10');
    await buyingRequestPage.continueToEnrichment();

    await expect(enrichmentPage.enrichmentHeading).toBeVisible();
    await expect(enrichmentPage.leadTime).toBeVisible();

    const visibleButtonNames: string[] = [];
    const enabledButtonNames: string[] = [];
    const buttonCount = await enrichmentPage.leadTimeOptions.count();
    for (let index = 0; index < buttonCount; index += 1) {
      const button = enrichmentPage.leadTimeOptions.nth(index);
      if (!(await button.isVisible())) {
        continue;
      }

      const buttonName = (await button.innerText()).trim();
      if (!buttonName) {
        continue;
      }

      visibleButtonNames.push(buttonName);
      if (await button.isEnabled()) {
        enabledButtonNames.push(buttonName);
      }
    }

    console.log('EN-31 visible Lead Time buttons:', visibleButtonNames);
    expect(visibleButtonNames.length).toBeGreaterThan(0);
    expect(enabledButtonNames.length).toBeGreaterThan(0);

    const selectedOptionName = enabledButtonNames[0];
    const selectedButton = enrichmentPage.leadTime.getByRole('button', {
  name: selectedOptionName,
  exact: true,
});
    await selectedButton.click();
    await expect(selectedButton).toHaveAttribute('aria-pressed', 'true');
  });
});
