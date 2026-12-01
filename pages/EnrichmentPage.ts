import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class EnrichmentPage extends BasePage {
  readonly enrichmentHeading: Locator;
  readonly leadTime: Locator;
  readonly leadTimeOptions: Locator;
  readonly recurringOrder: Locator;
  readonly recurringOrderOptions: Locator;
  readonly shippingTerms: Locator;
  readonly shippingTermOptions: Locator;
  readonly budgetAndPayment: Locator;
  readonly paymentTerms: Locator;
  readonly budgetYesOption: Locator;
  readonly budgetNoOption: Locator;
  readonly budgetFrom: Locator;
  readonly budgetTo: Locator;
  readonly budgetCurrency: Locator;
  readonly budgetCurrencyOptions: Locator;
  readonly customPaymentTermsOption: Locator;
  readonly customPaymentTermsInput: Locator;
  readonly destinationCountry: Locator;
  readonly destinationCity: Locator;
  readonly additionalDetails: Locator;
  readonly addValueButton: Locator;
  readonly addMoreAttributes: Locator;
  readonly enrichmentRegion: Locator;
  readonly backButton: Locator;
  readonly productSummary: Locator;
  readonly fiberComposition: Locator;
  readonly noAttributesMessage: Locator;
  readonly smartQuestions: Locator;
  readonly cottonOption: Locator;
  readonly blendOption: Locator;
  readonly fiberCompositionRequiredMarker: Locator;
  readonly addModalButton: Locator;
  readonly cancelButton: Locator;
  readonly aiSuggestionLabel: Locator;
  readonly applySuggestionButton: Locator;
  readonly writeWithAIButton: Locator;

  constructor(page: Page) {
    super(page);

    this.enrichmentHeading = page.locator('.pbr-stage2__banner-title');

    this.leadTime = page
      .getByText('Required Lead Time', { exact: true })
      .locator('..');
    this.leadTimeOptions = this.leadTime.getByRole('button');
    this.recurringOrder = page
      .getByText('Is this a recurring order?', { exact: true })
      .locator('..');
    this.recurringOrderOptions = this.recurringOrder.getByRole('button');
    this.shippingTerms = page
      .getByText('Preferred Shipping Terms', { exact: true })
      .locator('..');
    this.shippingTermOptions = this.shippingTerms.getByRole('button');
    this.budgetAndPayment = page.getByRole('region', {
      name: 'Budget & Payment',
    });
    this.budgetYesOption = this.budgetAndPayment.getByRole('button', {
      name: 'Yes, set a range',
      exact: true,
    });
    this.budgetNoOption = this.budgetAndPayment.getByRole('button', {
      name: "No, I'll evaluate quotes",
      exact: true,
    });
    this.budgetFrom = this.budgetAndPayment.getByRole('textbox', {
      name: /^From/,
    });
    this.budgetTo = this.budgetAndPayment.getByRole('textbox', {
      name: /^To/,
    });
    this.budgetCurrency = this.budgetAndPayment.getByRole('combobox', {
      name: 'Currency',
    });
    this.budgetCurrencyOptions = this.budgetAndPayment.getByRole('option');
    this.paymentTerms = page
      .getByText('Payment Terms You Accept', { exact: true })
      .locator('..');
    this.customPaymentTermsOption = this.paymentTerms.getByRole('button', {
      name: 'Custom Payment Terms',
      exact: true,
    });
    this.customPaymentTermsInput = this.budgetAndPayment.getByRole('textbox', {
      name: 'Your custom payment terms',
    });
    this.destinationCountry = page.getByLabel('Destination Country');
    this.destinationCity = page.getByLabel('Port / City');
    this.additionalDetails = page.getByRole('textbox', {
      name: 'Additional Details',
    });

    this.addMoreAttributes = page.getByRole('button', {
      name: 'Add More Attributes',
    });
    this.enrichmentRegion = page.getByRole('region', {
      name: 'Enrichment',
    });

    this.backButton = page.getByRole('button', {
      name: 'Back',
      exact: true,
    });

    this.productSummary = this.enrichmentRegion
      .locator('p')
      .filter({ hasText: /^For / });

    this.smartQuestions = page.getByRole('region', {
      name: /Smart Questions/,
    });
    this.fiberComposition = this.smartQuestions.getByText(
      /What is the fiber composition of the fabric/
    );
    this.fiberCompositionRequiredMarker = this.smartQuestions.getByText(
      /What is the fiber composition of the fabric\?\s*\*/
    );
    this.noAttributesMessage = this.smartQuestions.getByText(
      'No attributes were returned. Continue with logistics and budget below.',
      { exact: true }
    );
    this.cottonOption = this.smartQuestions.getByRole('button', {
      name: '100% Cotton',
      exact: true,
    });
    this.blendOption = this.smartQuestions.getByRole('button', {
      name: 'Cotton/Polyester Blend',
      exact: true,
    });
    this.addValueButton = this.smartQuestions.getByRole('button', {
      name: /Add value/i,
    });
    this.addModalButton = page.getByRole('button', {
      name: 'Add',
      exact: true,
    });
    this.cancelButton = page.getByRole('button', {
      name: 'Cancel',
      exact: true,
    });
    this.aiSuggestionLabel = page.getByText('AI suggests adding:', {
      exact: true,
    });
    this.applySuggestionButton = page.getByRole('button', {
      name: /Apply/,
    });
    this.writeWithAIButton = page.getByRole('button', {
      name: 'Write with AI',
      exact: true,
    });

  }

  async enterAdditionalDetails(details: string): Promise<void> {
    await this.additionalDetails.fill(details);
  }

  async openAddValue(): Promise<void> {
    await this.addValueButton.click();
  }

  async openAddMoreAttributes(): Promise<void> {
    await this.addMoreAttributes.click();
  }
}