import { test as base } from '@playwright/test';

import { AppPage } from '../pages/app.page';

type Fixtures = {
  appPage: AppPage;
};

export const test = base.extend<Fixtures>({
  appPage: async ({ page }, use) => {
    const appPage = new AppPage(page);
    await use(appPage);
  },
});

export { expect } from '@playwright/test';
