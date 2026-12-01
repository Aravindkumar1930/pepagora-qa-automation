import { Locator } from '@playwright/test';
import { test, expect } from '../fixtures/test-fixtures';

test.describe('Enrichment - safe workflow coverage', () => {
  test.describe.configure({ timeout: 60_000 });

  test.beforeEach(async ({ buyingRequestPage, enrichmentPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();
    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.selectPieceIfNeeded();
    await buyingRequestPage.enterQuantity('10');
    await buyingRequestPage.continueToEnrichment();
    await expect(enrichmentPage.enrichmentHeading).toBeVisible();
  });

  test('EN-01, EN-02, EN-18 | Enrichment loads with Quick Post values', async ({
    enrichmentPage,
  }) => {
    await expect(enrichmentPage.enrichmentRegion).toBeVisible();
    await expect(enrichmentPage.productSummary).toContainText(/cotton tee/i);
    await expect(enrichmentPage.productSummary).toContainText('10');
    await expect(enrichmentPage.productSummary).toContainText(/Piece/i);
  });

  test('EN-04 | Required marker is displayed for Fiber Composition', async ({
    enrichmentPage,
  }) => {
    if (!(await enrichmentPage.fiberComposition.isVisible())) {
      test.skip(
        true,
        'The sandbox returned no Fiber Composition attribute for this product, so its required marker cannot be verified.'
      );
    }

    await expect(enrichmentPage.fiberComposition).toBeVisible();
    await expect(enrichmentPage.fiberCompositionRequiredMarker).toBeVisible();
    await expect(enrichmentPage.fiberCompositionRequiredMarker).toContainText(
      '*'
    );
  });

  test('EN-09 | Special characters and markup remain text in Additional Details', async ({
    page,
    enrichmentPage,
  }) => {
    const details = 'Symbols @#$% & <b>EN09_MARKER</b> 😀';

    await enrichmentPage.enterAdditionalDetails(details);
    await expect(enrichmentPage.additionalDetails).toHaveValue(details);
    await expect(
      page.locator('b').filter({ hasText: 'EN09_MARKER' })
    ).toHaveCount(0);
  });

  test('EN-12 | Shipping term can be selected from observed options', async ({
    enrichmentPage,
  }) => {
    const buttonCount = await enrichmentPage.shippingTermOptions.count();
    const observedOptions: string[] = [];
    let selectableButton: Locator | undefined;

    for (let index = 0; index < buttonCount; index += 1) {
      const button = enrichmentPage.shippingTermOptions.nth(index);
      if (!(await button.isVisible()) || !(await button.isEnabled())) {
        continue;
      }

      const name = (await button.innerText()).trim();
      if (name) {
        observedOptions.push(name);
      }
      if (
        selectableButton === undefined &&
        (await button.getAttribute('aria-pressed')) !== 'true'
      ) {
        selectableButton = button;
      }
    }

    console.log('EN-12 observed shipping terms:', observedOptions);
    expect(observedOptions.length).toBeGreaterThan(0);
    expect(selectableButton).toBeDefined();
    if (selectableButton === undefined) {
      throw new Error('No unselected enabled shipping term button was found.');
    }
    await selectableButton.click();
    await expect(selectableButton).toHaveAttribute('aria-pressed', 'true');
  });

  test('EN-15 | Additional Details accepts multiline and long content', async ({
    enrichmentPage,
  }) => {
    const details = `Line 1: sample text\nLine 2: @#$% 😀\n${'x'.repeat(500)}`;

    await enrichmentPage.enterAdditionalDetails(details);
    await expect(enrichmentPage.additionalDetails).toHaveValue(details);
  });

  test('EN-16, EN-17, EN-45 | Enrichment values persist after navigating back and forward', async ({
    buyingRequestPage,
    enrichmentPage,
  }) => {
    const details = 'Retention check for Cotton tee.';
    const leadTimeOption = enrichmentPage.leadTimeOptions.first();
    const leadTimeName = (await leadTimeOption.innerText()).trim();

    await leadTimeOption.click();
    await enrichmentPage.enterAdditionalDetails(details);
    await enrichmentPage.backButton.click();

    await expect(buyingRequestPage.productName).toHaveValue(/cotton/i);
    await expect(buyingRequestPage.quantity).toHaveValue('10');
    await buyingRequestPage.continueToEnrichment();

    await expect(enrichmentPage.enrichmentHeading).toBeVisible();
    const selectedLeadTime = enrichmentPage.leadTime.getByRole('button', {
      name: leadTimeName,
      exact: true,
    });
    await expect(selectedLeadTime).toHaveAttribute('aria-pressed', 'true');
    await expect(enrichmentPage.additionalDetails).toHaveValue(details);
  });

  test('EN-32 | Recurring Order control toggles between observed states', async ({
    enrichmentPage,
  }) => {
    const options = enrichmentPage.recurringOrderOptions;
    await expect(options.first()).toBeVisible();
    expect(await options.count()).toBeGreaterThan(1);

    const initialButton = options.first();
    const alternateButton = options.nth(1);

    await alternateButton.click();
    await expect(alternateButton).toHaveAttribute('aria-pressed', 'true');
    await expect(initialButton).toHaveAttribute('aria-pressed', 'false');
    await initialButton.click();
    await expect(initialButton).toHaveAttribute('aria-pressed', 'true');
  });

  test('EN-35 | Selecting Budget No hides or disables range controls', async ({
    enrichmentPage,
  }) => {
    if (
      (await enrichmentPage.budgetNoOption.getAttribute('aria-pressed')) !==
      'true'
    ) {
      await enrichmentPage.budgetNoOption.click();
    }
    await expect(enrichmentPage.budgetNoOption).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    const controls = [
      enrichmentPage.budgetFrom,
      enrichmentPage.budgetTo,
      enrichmentPage.budgetCurrency,
    ];
    for (const control of controls) {
      const unavailable =
        !(await control.isVisible()) || !(await control.isEnabled());
      expect(unavailable).toBe(true);
    }
  });

  test('EN-36, EN-37 | Budget Yes reveals range and observed currency options', async ({
    enrichmentPage,
  }) => {
    if (
      (await enrichmentPage.budgetYesOption.getAttribute('aria-pressed')) !==
      'true'
    ) {
      await enrichmentPage.budgetYesOption.click();
    }
    await expect(enrichmentPage.budgetYesOption).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await expect(enrichmentPage.budgetFrom).toBeVisible();
    await expect(enrichmentPage.budgetTo).toBeVisible();
    await expect(enrichmentPage.budgetCurrency).toBeVisible();

    await enrichmentPage.budgetCurrency.click();
    await expect(enrichmentPage.budgetCurrencyOptions.first()).toBeVisible();
    const currencyOptionCount =
      await enrichmentPage.budgetCurrencyOptions.count();
    const currencyOptionNames =
      await enrichmentPage.budgetCurrencyOptions.allTextContents();
    console.log(
      'EN-37 observed budget currencies:',
      currencyOptionNames.map((name) => name.trim()).filter(Boolean)
    );
    expect(currencyOptionCount).toBeGreaterThan(0);

    const observedCurrencyCodes = ['INR', 'USD', 'AED', 'EUR', 'GBP', 'JPY'];
    const optionLabels = currencyOptionNames.map((name) => name.trim());
    for (const code of observedCurrencyCodes) {
      expect(optionLabels.some((label) => label.includes(code))).toBe(true);
    }

    const selectedCurrencyOption =
      enrichmentPage.budgetCurrencyOptions.first();
    const selectedCurrencyName = (await selectedCurrencyOption.innerText()).trim();
    expect(selectedCurrencyName).toBeTruthy();
    await selectedCurrencyOption.click();
    await expect(enrichmentPage.budgetCurrency).toContainText(
      selectedCurrencyName
    );
  });

  test('EN-39 | Budget range values are recorded across Yes and No toggles', async ({
    enrichmentPage,
  }) => {
    if (
      (await enrichmentPage.budgetYesOption.getAttribute('aria-pressed')) !==
      'true'
    ) {
      await enrichmentPage.budgetYesOption.click();
    }
    await expect(enrichmentPage.budgetYesOption).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await enrichmentPage.budgetFrom.fill('100');
    await enrichmentPage.budgetTo.fill('500');

    const beforeToggle = {
      from: await enrichmentPage.budgetFrom.inputValue(),
      to: await enrichmentPage.budgetTo.inputValue(),
    };

    await enrichmentPage.budgetNoOption.click();
    await expect(enrichmentPage.budgetNoOption).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    if (
      (await enrichmentPage.budgetYesOption.getAttribute('aria-pressed')) !==
      'true'
    ) {
      await enrichmentPage.budgetYesOption.click();
    }
    await expect(enrichmentPage.budgetYesOption).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await expect(enrichmentPage.budgetFrom).toBeVisible();
    await expect(enrichmentPage.budgetTo).toBeVisible();

    const afterToggle = {
      from: await enrichmentPage.budgetFrom.inputValue(),
      to: await enrichmentPage.budgetTo.inputValue(),
    };
    console.log('EN-39 budget toggle values:', { beforeToggle, afterToggle });
    expect(afterToggle).toEqual(beforeToggle);
  });

  test('EN-46 | Enrichment field values remain independent', async ({
    enrichmentPage,
  }) => {
    const country = 'Japan';
    const city = 'Osaka';
    await enrichmentPage.destinationCountry.fill(country);
    await enrichmentPage.destinationCity.fill(city);

    const shippingButtons = enrichmentPage.shippingTermOptions;
    let shippingSelection: Locator | undefined;
    for (let index = 0; index < (await shippingButtons.count()); index += 1) {
      const button = shippingButtons.nth(index);
      if (
        (await button.isVisible()) &&
        (await button.isEnabled()) &&
        (await button.getAttribute('aria-pressed')) !== 'true'
      ) {
        shippingSelection = button;
        break;
      }
    }
    expect(shippingSelection).toBeDefined();
    if (shippingSelection === undefined) {
      throw new Error('No unselected enabled shipping term button was found.');
    }
    await shippingSelection.click();
    await expect(shippingSelection).toHaveAttribute('aria-pressed', 'true');

    if (
      (await enrichmentPage.budgetYesOption.getAttribute('aria-pressed')) !==
      'true'
    ) {
      await enrichmentPage.budgetYesOption.click();
    }
    await expect(enrichmentPage.budgetYesOption).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    await enrichmentPage.budgetFrom.fill('100');
    await enrichmentPage.budgetTo.fill('500');

    const paymentButtons = enrichmentPage.paymentTerms.getByRole('button');
    let paymentSelection: Locator | undefined;
    for (let index = 0; index < (await paymentButtons.count()); index += 1) {
      const button = paymentButtons.nth(index);
      if (
        (await button.isVisible()) &&
        (await button.isEnabled()) &&
        (await button.getAttribute('aria-pressed')) !== 'true'
      ) {
        paymentSelection = button;
        break;
      }
    }
    expect(paymentSelection).toBeDefined();
    if (paymentSelection === undefined) {
      throw new Error('No unselected enabled payment term button was found.');
    }
    await paymentSelection.click();
    await expect(paymentSelection).toHaveAttribute('aria-pressed', 'true');

    await expect(enrichmentPage.destinationCountry).toHaveValue(country);
    await expect(enrichmentPage.destinationCity).toHaveValue(city);
    await expect(shippingSelection).toHaveAttribute('aria-pressed', 'true');
    await expect(enrichmentPage.budgetFrom).toHaveValue('100');
    await expect(enrichmentPage.budgetTo).toHaveValue('500');
    await expect(paymentSelection).toHaveAttribute('aria-pressed', 'true');
  });

  test('EN-13, EN-40, EN-41 | Payment methods toggle and custom terms accept text', async ({
    enrichmentPage,
  }) => {
    const paymentOptions = enrichmentPage.paymentTerms.getByRole('button');
    const optionCount = await paymentOptions.count();
    expect(optionCount).toBeGreaterThan(0);

    const paymentOption = paymentOptions.first();
    await expect(paymentOption).toBeVisible();
    const initialPressed =
      (await paymentOption.getAttribute('aria-pressed')) === 'true';
    await paymentOption.click();
    await expect(paymentOption).toHaveAttribute(
      'aria-pressed',
      initialPressed ? 'false' : 'true'
    );
    await paymentOption.click();
    await expect(paymentOption).toHaveAttribute(
      'aria-pressed',
      initialPressed ? 'true' : 'false'
    );

    await enrichmentPage.customPaymentTermsOption.click();
    await expect(enrichmentPage.customPaymentTermsInput).toBeVisible();
    const customTerms = 'Payment due within 30 days.';
    await enrichmentPage.customPaymentTermsInput.fill(customTerms);
    await expect(enrichmentPage.customPaymentTermsInput).toHaveValue(customTerms);
  });
});
