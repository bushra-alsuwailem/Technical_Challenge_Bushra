import { randomUUID } from 'node:crypto';
import { expect, test as base } from '@playwright/test';
import { apiOrigin, apiVersion, GitHubApi } from '../support/github-api.js';

export const test = base.extend({
  github: async ({ playwright }, use) => {
    const token = process.env.GH_E2E_TOKEN;
    if (!token) {
      throw new Error('Set GH_E2E_TOKEN as described in the README.');
    }

    const request = await playwright.request.newContext({
      baseURL: apiOrigin,
      timeout: 15_000,
      maxRedirects: 0,
      extraHTTPHeaders: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        'X-GitHub-Api-Version': apiVersion,
      },
    });

    const api = new GitHubApi(request);
    const name = `qa-e2e-${process.env.GITHUB_RUN_ID || 'local'}-${randomUUID().slice(0, 12)}`;
    let repository;
    let deleted = false;

    const github = {
      api,

      async createRepository() {
        const response = await api.createRepository({
          name,
          private: false,
          has_issues: true,
          auto_init: true,
          description: 'Disposable repository for a GitHub API and UI test.',
        });
        expect(response.status(), `Create repository ${name}`).toBe(201);
        repository = await response.json();
        return { repository, name };
      },

      async cleanup() {
        if (!repository || deleted) return;

        const fullName = repository.full_name;
        expect(repository.name, 'Only delete the repository created for this run').toBe(name);
        expect(fullName, 'Cleanup target').toBe(`${repository.owner.login}/${name}`);
        const response = await api.deleteRepository(fullName);
        expect(response.status(), `Delete ${fullName}`).toBe(204);
        deleted = true;

        await expect.poll(async () => {
          const lookup = await api.repository(fullName);
          return lookup.status();
        }, { message: `Verify ${fullName} was deleted` }).toBe(404);
      },
    };

    try {
      await use(github);
    } finally {
      try {
        if (repository && !deleted) {
          await test.step('Clean up the temporary repository after failure', () => github.cleanup());
        }
      } finally {
        await request.dispose();
      }
    }
  },
});

export { expect };
