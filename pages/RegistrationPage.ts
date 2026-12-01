import { Page, Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class RegistrationPage extends BasePage {
  readonly sellOption: Locator;
  readonly buyOption: Locator;
  readonly bothOption: Locator;
  readonly continueButton: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly companyName: Locator;
  readonly createAccountButton: Locator;
  readonly signupHeading: Locator;
readonly mobileLabel: Locator;
readonly mobileNumber: Locator;
readonly consentInfo: Locator;
readonly consentCheckbox: Locator;
readonly continueWithPhone: Locator;
readonly validationMessage: Locator;
readonly countryCode: Locator;
readonly privacyPolicyLink: Locator;
readonly termsOfUseLink: Locator;

  constructor(page: Page) {
    super(page);

    this.sellOption = page.getByText('Sell', { exact: true });
    this.buyOption = page.getByText('Buy', { exact: true });
    this.bothOption = page.getByText('Both', { exact: true });

    this.continueButton = page.getByRole('button', {
      name: 'Continue',
    });

    this.firstName = page.getByRole('textbox', {
      name: /first name/i,
    });

    this.lastName = page.getByRole('textbox', {
      name: /last name/i,
    });

    this.companyName = page.getByRole('textbox', {
      name: /company name/i,
    });

    this.createAccountButton = page.getByRole('button', {
      name: 'Create Account',
    });

    this.signupHeading = page.getByRole('heading', {
  name: 'Start Growing. Create free account',
});

this.mobileLabel = page.getByText('Mobile number', {
  exact: true,
});

this.mobileNumber = page.getByPlaceholder('Enter mobile number');

this.consentInfo = page.getByRole('button', {
  name: 'More about this consent',
});

this.consentCheckbox = page.getByRole('checkbox', {
  name: /receive business opportunities/i,
});
this.countryCode = page.getByRole('button', {
  name: /Country code, currently/,
});
this.privacyPolicyLink = page.getByRole('link', {
  name: 'Privacy Policy',
  exact: true,
});
this.termsOfUseLink = page.getByRole('link', {
  name: 'Terms of Use',
  exact: true,
});
this.continueWithPhone = page.getByRole('button', {
  name: 'Continue with Phone',
});

this.validationMessage = page.getByText(
  'Enter a valid phone number.',
  { exact: true }
);
  }

  async selectUserType(type: 'Sell' | 'Buy' | 'Both'): Promise<void> {
    const options = {
      Sell: this.sellOption,
      Buy: this.buyOption,
      Both: this.bothOption,
    };

    await options[type].click();
  }

  async continueFromUserType(): Promise<void> {
    await this.continueButton.click();
  }

  async enterProfileDetails(
    first: string,
    last: string,
    company?: string
  ): Promise<void> {
    await this.firstName.fill(first);
    await this.lastName.fill(last);

    if (company) {
      await this.companyName.fill(company);
    }
  }

  async createAccount(): Promise<void> {
    await this.createAccountButton.click();
  }
}