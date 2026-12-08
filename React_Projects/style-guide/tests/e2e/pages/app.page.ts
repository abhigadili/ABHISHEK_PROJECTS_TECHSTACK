import { type Locator } from '@playwright/test';

import { APP, LOGO } from '../utils/constants';
import { BasePage } from './base.page';

export class AppPage extends BasePage {
  get sidebar(): Locator {
    return this.page.locator('aside');
  }

  get sidebarNav(): Locator {
    return this.page.locator('nav[aria-label="Sidebar Navigation"]');
  }

  async gotoHome() {
    await this.goto(APP.HOME_PATH);
  }

  getFullLogo(): Locator {
    return this.sidebar.getByAltText(LOGO.FULL_ALT);
  }

  getLogoFallbackText(): Locator {
    return this.sidebar.getByText(LOGO.FALLBACK_TEXT, { exact: true });
  }

  getNavItemByLabel(label: string): Locator {
    return this.sidebarNav.getByRole('menuitem', { name: label });
  }
}
