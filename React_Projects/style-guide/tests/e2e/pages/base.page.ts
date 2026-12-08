import { type Page } from '@playwright/test';

export class BasePage {
  constructor(protected readonly page: Page) {}

  async goto(path: string) {
    await this.page.goto(path);
    await this.page
      .locator('nav[aria-label="Sidebar Navigation"]')
      .waitFor({ state: 'visible' });
  }

  async getTitle() {
    return this.page.title();
  }
}
