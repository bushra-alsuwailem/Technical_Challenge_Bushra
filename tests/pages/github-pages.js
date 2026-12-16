import { expect } from '@playwright/test';

export class RepositoryPage {
  constructor(page) {
    this.page = page;
  }

  async expectVisible(repository) {
    const response = await this.page.goto(repository.html_url);
    expect(response?.status(), 'Repository page status').toBe(200);
    await expect(this.page.getByRole('link', { name: repository.name, exact: true }).first()).toBeVisible();
    await expect(this.page.getByRole('link', { name: /^Issues(?:\s|$)/ }).first()).toBeVisible();
  }

  async expectDeleted(url) {
    await expect.poll(async () => {
      const response = await this.page.goto(url);
      return response?.status();
    }, { message: 'Public repository page returns 404 after deletion' }).toBe(404);
  }
}

export class IssuePage {
  constructor(page) {
    this.page = page;
  }

  async expectVisible(issue) {
    const response = await this.page.goto(issue.html_url);
    expect(response?.status(), 'Issue page status').toBe(200);
    await expect(this.page.getByRole('heading', { name: issue.title })).toBeVisible();
    await expect(this.page.getByText(issue.body, { exact: true })).toBeVisible();
  }

  label(name) {
    return this.page
      .getByTestId('issue-labels')
      .getByRole('link', { name, exact: true });
  }

  async expectLabel(name) {
    await expect(async () => {
      await this.page.reload();
      await expect(this.label(name)).toBeVisible({ timeout: 3_000 });
    }).toPass({ timeout: 15_000 });
  }
}
