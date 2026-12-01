import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly mobileNumber: Locator;
  readonly continueWithPhone: Locator;
  readonly validationMessage: Locator;
  readonly countryCode: Locator;
  readonly countrySearch: Locator;
  readonly signupHeading: Locator;
readonly loginHeading: Locator;
readonly signInLink: Locator;
readonly createAccountLink: Locator;

  constructor(page: Page) {
    super(page);

    this.mobileNumber = page.getByRole('textbox', {
      name: /mobile number|phone number/i,
    });

    this.continueWithPhone = page.getByRole('button', {
      name: 'Continue with Phone',
    });

    this.validationMessage = page.getByText(
      'Enter a valid phone number.',
      { exact: true }
    );

    this.countryCode = page.getByRole('button', {
      name: /Country code, currently/,
    });
    this.countrySearch = page.getByRole('textbox', {
      name: 'Search countries',
    });

    this.signupHeading = page.getByRole('heading', {
  name: 'Start Growing. Create free account',
});

this.loginHeading = page.getByRole('heading', {
  name: 'Start Growing. Login to your account',
});

this.signInLink = page.getByRole('link', {
  name: 'Sign in',
});

this.createAccountLink = page.getByRole('link', {
  name: 'Create an account',
});
  }

  async enterMobileNumber(number: string): Promise<void> {
    await this.mobileNumber.fill(number);
  }

  async continue(): Promise<void> {
    await this.continueWithPhone.click();
  }

  async submitMobileNumber(number: string): Promise<void> {
    await this.enterMobileNumber(number);
    await this.continue();
  }
}