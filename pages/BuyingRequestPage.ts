
import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class BuyingRequestPage extends BasePage {
  readonly productName: Locator;
  readonly quantity: Locator;
  readonly unit: Locator;
  readonly continueToEnrich: Locator;
  readonly postRequirement: Locator;
  readonly enrichedPost: Locator;
  readonly basicPost: Locator;
  readonly quantityError: Locator;
  readonly acceptCookies: Locator;

  constructor(page: Page) {
    super(page);

    this.productName = page.getByRole('combobox', {
      name: 'Product Name',
    });

    this.quantity = page.getByRole('spinbutton', {
      name: 'Quantity Required - How much do you need?',
    });

    this.unit = page.getByRole('combobox', {
      name: 'Unit',
    });

    this.continueToEnrich = page.getByRole('button', {
      name: 'Continue to Enrich',
    });

    this.postRequirement = page.getByRole('button', {
      name: 'Post Requirement',
    });


    this.enrichedPost = page.getByRole('radio', {
  name: /Enriched post/i,
});

this.basicPost = page.getByRole('radio', {
  name: /Post basic/i,
});
    this.quantityError = page.getByText(
  'Quantity must be greater than 0',
  { exact: true }
);
this.acceptCookies = page.getByRole('button', {
  name: 'Accept cookies',
});
  }
  async acceptCookiesIfVisible(): Promise<void> {
  if (await this.acceptCookies.isVisible()) {
    await this.acceptCookies.click();
  }
}

  async enterProduct(product: string): Promise<void> {
    await this.productName.fill(product);
  }

  async selectProductSuggestion(product: string): Promise<void> {
    await this.page.getByRole('button', {
      name: product,
      exact: true,
    }).click();
  }

  async enterQuantity(quantity: string): Promise<void> {
    await this.quantity.fill(quantity);
  }

  async selectPostType(type: 'enriched' | 'basic'): Promise<void> {
    if (type === 'enriched') {
      await this.enrichedPost.check();
    } else {
      await this.basicPost.check();
    }
  }

  async selectPieceIfNeeded(): Promise<void> {
    if (!(await this.unit.innerText()).includes('Piece')) {
      await this.unit.click();

      await this.page.getByRole('option', {
        name: 'Piece',
        exact: true,
      }).click();
    }
  }

  async continueToEnrichment(): Promise<void> {
    await this.continueToEnrich.click();
  }
}
