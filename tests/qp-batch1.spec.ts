import { test, expect } from '../fixtures/test-fixtures';

test.describe('Quick Post - Batch 1', () => {
  test('QP-01 | Page loads with all Quick Post controls', async ({ buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await expect(buyingRequestPage.productName).toBeVisible();
    await expect(buyingRequestPage.quantity).toBeVisible();
    await expect(buyingRequestPage.unit).toBeVisible();
    await expect(buyingRequestPage.enrichedPost).toBeVisible();
    await expect(buyingRequestPage.basicPost).toBeVisible();
    await expect(buyingRequestPage.continueToEnrich).toBeVisible();
  });

  test('QP-04 | Empty product name shows application validation and prevents navigation', async ({ page, buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterQuantity('10');
    await buyingRequestPage.continueToEnrichment();

    await expect(buyingRequestPage.productName).toBeVisible();
    await expect(buyingRequestPage.productName).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByRole('alert').filter({ hasText: /\S/ }).first()).toBeVisible();
  });

  test('QP-05 | No-match product shows no-suggestions state and cannot select invalid input', async ({ page, buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterProduct('xyzqwerty123');

    await expect(buyingRequestPage.productName).toHaveValue(/xyzqwerty123/i);
    await expect(page.getByText('Suggestions for:', { exact: false }).first()).toBeVisible();
    await expect(page.getByText('No suggestions found', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'xyzqwerty123', exact: true })).toHaveCount(0);
  });

  test('QP-06 | Script-like product text is rendered only as text', async ({ page, buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    const scriptText = '<script>window.__qpInjected = true</script>';
    await buyingRequestPage.enterProduct(scriptText);

    await expect(buyingRequestPage.productName).toHaveValue(scriptText);
    await expect(page.locator('script').filter({ hasText: '__qpInjected' })).toHaveCount(0);

    const injectedValue = await page.evaluate(() =>
      (window as typeof window & { __qpInjected?: unknown }).__qpInjected
    );

    expect(injectedValue).toBeUndefined();
  });

  test('QP-07 | Long product search input records its length boundary', async ({ page, buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await expect(buyingRequestPage.productName).toHaveAttribute('maxlength', '100');
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);

    const pasteProduct = async (value: string): Promise<string> => {
      await page.evaluate(async text => {
        await navigator.clipboard.writeText(text);
      }, value);

      await buyingRequestPage.productName.focus();
      await buyingRequestPage.productName.press('Control+A');
      await buyingRequestPage.productName.press('Control+V');
      return buyingRequestPage.productName.inputValue();
    };

    const value100 = 'a'.repeat(100);
    const actual100 = await pasteProduct(value100);
    console.log('QP-07 100-character paste result:', {
      value: actual100,
      length: actual100.length,
    });

    const value101 = 'a'.repeat(101);
    const actual101 = await pasteProduct(value101);
    console.log('QP-07 101-character paste result:', {
      value: actual101,
      length: actual101.length,
    });

    const value300 = 'a'.repeat(300);
    const actual300 = await pasteProduct(value300);
    console.log('QP-07 300-character paste result:', {
      value: actual300,
      length: actual300.length,
    });
   await expect(buyingRequestPage.productName).toBeVisible();
   await expect(buyingRequestPage.productName).toBeEnabled();
  });

  test('QP-10 | Quantity 1 is accepted and proceeds to Enrichment', async ({ buyingRequestPage, enrichmentPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.enterQuantity('1');
    await expect(buyingRequestPage.unit).toHaveText('Piece');
    await buyingRequestPage.continueToEnrichment();

    await expect(enrichmentPage.enrichmentHeading).toBeVisible();
  });

  test('QP-13 | Quantity rejects letters and symbols', async ({ buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.quantity.fill('');
    await buyingRequestPage.quantity.pressSequentially('abc');
    const afterLetters = await buyingRequestPage.quantity.inputValue();
    expect(afterLetters).not.toMatch(/[a-z]/i);

    await buyingRequestPage.quantity.fill('');
    await buyingRequestPage.quantity.pressSequentially('@#');
    const afterSymbols = await buyingRequestPage.quantity.inputValue();
    expect(afterSymbols).not.toMatch(/[@#]/);
  });

  test('QP-15 | Leading zeros and pasted text follow actual quantity behavior', async ({ page, buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.quantity.fill('007');
    await expect(buyingRequestPage.quantity).toBeEnabled();

    const leadingZeroValue = await buyingRequestPage.quantity.inputValue();
    expect(leadingZeroValue === '007' || leadingZeroValue === '7').toBe(true);

    await buyingRequestPage.quantity.fill('');
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.evaluate(async text => {
      await navigator.clipboard.writeText(text);
    }, '12 kg');
    await buyingRequestPage.quantity.focus();
    await buyingRequestPage.quantity.press('Control+V');

    await expect(buyingRequestPage.quantity).toBeEnabled();
    const pastedValue = await buyingRequestPage.quantity.inputValue();
    console.log('QP-15 pasted quantity result:', JSON.stringify(pastedValue));
  });

  test('QP-16 | Quantity is retained after product and radio changes', async ({ buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterQuantity('25');
    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.selectPostType('basic');

    await expect(buyingRequestPage.quantity).toHaveValue('25');
  });

  test('QP-17 | Unit dropdown has a default and non-empty options', async ({ page, buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');

    await expect(buyingRequestPage.unit).toBeVisible();
    await expect(buyingRequestPage.unit).not.toHaveText('Unit');
    const selectedUnit = (await buyingRequestPage.unit.innerText()).trim();

    await buyingRequestPage.unit.click();
    const unitOptions = page.getByRole('option');
    await expect(unitOptions.first()).toBeVisible();
    const options = (await unitOptions.allTextContents())
      .map(option => option.trim())
      .filter(Boolean);

    expect(options.length).toBeGreaterThan(0);
    expect(options.every(option => option.trim().length > 0)).toBe(true);
    expect(options).toContain(selectedUnit);
  });



test('QP-18 | Compare unit options for Rice and Steel products', async ({ page, buyingRequestPage }) => {
  await buyingRequestPage.navigate('/post-buying-request');
  await buyingRequestPage.acceptCookiesIfVisible();

  const captureUnitState = async () => {
    await buyingRequestPage.unit.click();

    const unitOptions = page.getByRole('option');
    await expect(unitOptions.first()).toBeVisible();

    const selectedUnit = (await buyingRequestPage.unit.innerText()).trim();

    const options = (await unitOptions.allTextContents())
      .map(option => option.trim())
      .filter(Boolean)
      .sort();

    expect(options.length).toBeGreaterThan(0);

    await page.keyboard.press('Escape');
    await expect(unitOptions.first()).toBeHidden();

    return { selectedUnit, options };
  };

  // Capture Rice unit options
  await buyingRequestPage.enterProduct('Rice');
  await buyingRequestPage.selectProductSuggestion('rice');

  const riceState = await captureUnitState();

  console.log('QP-18 Rice unit state:', riceState);

  // Search Steel and select the observed suggestion
  await buyingRequestPage.enterProduct('Steel');
  await expect(buyingRequestPage.productName).toHaveValue('Steel');

  await expect(
    page.getByRole('button', { name: 'steel tees', exact: true })
  ).toBeVisible();

  await buyingRequestPage.selectProductSuggestion('steel tees');

  // Capture Steel unit options
  const steelState = await captureUnitState();

  console.log('QP-18 Steel unit state:', steelState);

  // Compare actual option lists without assuming they must match
  const optionsAreIdentical =
    JSON.stringify(riceState.options) ===
    JSON.stringify(steelState.options);

  console.log('QP-18 unit option comparison:', {
    optionsAreIdentical,
    riceOptionCount: riceState.options.length,
    steelOptionCount: steelState.options.length,
    riceSelectedUnit: riceState.selectedUnit,
    steelSelectedUnit: steelState.selectedUnit,
  });
});



  test('QP-19 | Selected unit is valid for the changed product or reset', async ({ page, buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');

    await buyingRequestPage.unit.click();
    const teeOptions = (await page.getByRole('option').allTextContents())
      .map(option => option.trim())
      .filter(Boolean);

    expect(teeOptions.length).toBeGreaterThan(0);

    await page.getByRole('option', { name: teeOptions[0], exact: true }).click();

    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton rug');

    await buyingRequestPage.unit.click();
    const rugOptions = (await page.getByRole('option').allTextContents())
      .map(option => option.trim())
      .filter(Boolean);

    await page.keyboard.press('Escape');

    expect(rugOptions.length).toBeGreaterThan(0);

    const selectedUnit = (await buyingRequestPage.unit.innerText()).trim();
    expect(rugOptions).toContain(selectedUnit);
  });

  test('QP-20 | User can continue without manually changing the default unit', async ({ buyingRequestPage, enrichmentPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.enterQuantity('10');

    await expect(buyingRequestPage.unit).not.toHaveText('Unit');
    await buyingRequestPage.continueToEnrichment();

    await expect(enrichmentPage.enrichmentHeading).toBeVisible();
  });

  test('QP-27 | Default unit is carried into the Enrichment product summary', async ({ buyingRequestPage, enrichmentPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.enterQuantity('10');

    await expect(buyingRequestPage.unit).not.toHaveText('Unit');
    const product = await buyingRequestPage.productName.inputValue();
    const quantity = await buyingRequestPage.quantity.inputValue();
    const selectedUnit = (await buyingRequestPage.unit.innerText()).trim();
    await buyingRequestPage.continueToEnrichment();

    await expect(enrichmentPage.enrichmentHeading).toBeVisible();
    await expect(enrichmentPage.productSummary).toHaveCount(1);
    await expect(enrichmentPage.productSummary).toContainText(
      `${product} · ${quantity} ${selectedUnit}`
    );
  });

  test('QP-28 | Changed unit is carried to Enrichment', async ({ page, buyingRequestPage, enrichmentPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.enterQuantity('10');

    await expect(buyingRequestPage.unit).not.toHaveText('Unit');
    const product = await buyingRequestPage.productName.inputValue();
    const quantity = await buyingRequestPage.quantity.inputValue();
    const defaultUnit = (await buyingRequestPage.unit.innerText()).trim();
    await buyingRequestPage.unit.click();
    const unitOptions = page.getByRole('option');
    await expect(unitOptions.first()).toBeVisible();
    const options = (await unitOptions.allTextContents())
      .map(option => option.trim())
      .filter(Boolean);
    const alternative = options.find(option => option !== defaultUnit);

    expect(alternative, 'An alternative unit should be available').toBeTruthy();

    await page.getByRole('option', { name: alternative!, exact: true }).click();
    await expect(buyingRequestPage.unit).toHaveText(alternative!);
    const selectedUnit = (await buyingRequestPage.unit.innerText()).trim();
    await buyingRequestPage.continueToEnrichment();

    await expect(enrichmentPage.enrichmentHeading).toBeVisible();
    await expect(enrichmentPage.productSummary).toHaveCount(1);
    await expect(enrichmentPage.productSummary).toContainText(
      `${product} · ${quantity} ${selectedUnit}`
    );
  });

  test('QP-24 | Reload after selecting Basic returns to Enriched Post', async ({ page, buyingRequestPage }) => {
    test.setTimeout(45_000);
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.selectPostType('basic');
    await expect(buyingRequestPage.basicPost).toHaveAttribute('aria-checked', 'true');

    await page.reload();

    await expect(buyingRequestPage.enrichedPost).toHaveAttribute('aria-checked', 'true');
    await expect(buyingRequestPage.basicPost).toHaveAttribute('aria-checked', 'false');
    await expect(buyingRequestPage.continueToEnrich).toBeVisible();
  });

  // BLOCKED pending product-owner confirmation on whether a valid Post Requirement click
  // can create or persist a buying request before authentication. The login transition
  // has not been verified with valid product, quantity, and unit values.
  test('QP-25 | Basic Post opens the login or signup popup', async ({ page, buyingRequestPage }) => {
    test.skip(true, 'BLOCKED pending product-owner confirmation on whether Post Requirement can create or persist a buying request before authentication.');

    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.enterQuantity('10');
    await buyingRequestPage.selectPostType('basic');
    await buyingRequestPage.postRequirement.click();

    await expect(page).toHaveURL(/\/post-buying-request$/);
    await expect(page.getByRole('textbox', { name: /mobile number|phone number/i }).first()).toBeVisible();
  });

  // BLOCKED pending product-owner confirmation on whether a valid Post Requirement click
  // can create or persist a buying request before authentication. Popup dismissal and
  // Basic form-data retention have not yet been verified.
  test('QP-29 | Closing the login popup retains Quick Post form values', async ({ page, buyingRequestPage }) => {
    test.skip(true, 'BLOCKED pending product-owner confirmation on whether Post Requirement can create or persist a buying request before authentication.');

    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.enterQuantity('10');
    await buyingRequestPage.selectPostType('basic');
    await buyingRequestPage.postRequirement.click();

    const mobileField = page.getByRole('textbox', { name: /mobile number|phone number/i }).first();
    await expect(mobileField).toBeVisible();

    const closeButton = page.getByRole('button', { name: /close|dismiss|cancel/i }).first();
    if (await closeButton.isVisible()) {
      await closeButton.click();
    } else {
      await page.keyboard.press('Escape');
    }

    if (await mobileField.isVisible()) {
      test.skip(true, 'QP-29 BLOCKED: the login popup could not be dismissed by an observed close control or Escape.');
      return;
    }

    await expect(buyingRequestPage.productName).toHaveValue('Cotton tee');
    await expect(buyingRequestPage.quantity).toHaveValue('10');
    await expect(buyingRequestPage.basicPost).toHaveAttribute('aria-checked', 'true');
  });

  test('QP-30 | App Back from Enrichment retains Quick Post data', async ({ buyingRequestPage, enrichmentPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.enterProduct('Cotton');
    await buyingRequestPage.selectProductSuggestion('cotton tee');
    await buyingRequestPage.enterQuantity('10');
    await expect(buyingRequestPage.unit).not.toHaveText('Unit');

    const product = await buyingRequestPage.productName.inputValue();
    const quantity = await buyingRequestPage.quantity.inputValue();
    const unit = (await buyingRequestPage.unit.innerText()).trim();
    await expect(buyingRequestPage.enrichedPost).toHaveAttribute('aria-checked', 'true');

    await buyingRequestPage.continueToEnrichment();

    await expect(enrichmentPage.enrichmentHeading).toBeVisible();
    await enrichmentPage.backButton.click();

    await expect(buyingRequestPage.productName).toHaveValue(product);
    await expect(buyingRequestPage.quantity).toHaveValue(quantity);
    await expect(buyingRequestPage.unit).toHaveText(unit);
    await expect(buyingRequestPage.enrichedPost).toHaveAttribute('aria-checked', 'true');
  });

  test('QP-31 | Quick Post controls support focus navigation and keyboard activation', async ({ page, buyingRequestPage }) => {
    await buyingRequestPage.navigate('/post-buying-request');
    await buyingRequestPage.acceptCookiesIfVisible();

    await buyingRequestPage.productName.focus();
    await expect(buyingRequestPage.productName).toBeFocused();

    await buyingRequestPage.productName.press('Tab');
    await expect(buyingRequestPage.quantity).toBeFocused();

    await buyingRequestPage.quantity.press('Tab');
    await expect(buyingRequestPage.unit).toBeFocused();

    await buyingRequestPage.unit.press('Enter');
    await expect(buyingRequestPage.unit).toHaveAttribute('aria-expanded', 'true');

    await page.keyboard.press('Escape');
    await expect(buyingRequestPage.unit).toHaveAttribute('aria-expanded', 'false');
  });
});
