import { test as base } from '@playwright/test';

import { BuyingRequestPage } from '../pages/BuyingRequestPage';
import { EnrichmentPage } from '../pages/EnrichmentPage';
import { LoginPage } from '../pages/LoginPage';
import { RegistrationPage } from '../pages/RegistrationPage';

type PageFixtures = {
  buyingRequestPage: BuyingRequestPage;
  enrichmentPage: EnrichmentPage;
  loginPage: LoginPage;
  registrationPage: RegistrationPage;
};

export const test = base.extend<PageFixtures>({
  buyingRequestPage: async ({ page }, use) => {
    await use(new BuyingRequestPage(page));
  },

  enrichmentPage: async ({ page }, use) => {
    await use(new EnrichmentPage(page));
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  registrationPage: async ({ page }, use) => {
    await use(new RegistrationPage(page));
  },
});

export { expect } from '@playwright/test';