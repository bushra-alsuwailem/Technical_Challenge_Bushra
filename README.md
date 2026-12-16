# Masdr Technical Challenge

A JavaScript Playwright test that creates a temporary public GitHub repository, opens an issue, adds a label, and deletes the repository. It verifies the GitHub REST API responses and checks the resulting changes on GitHub in Chromium.

## Run locally

1. Install Node.js 24 and clone `Technical_Challenge_Bushra`.
2. Create a GitHub personal access token (classic) with the `public_repo` and `delete_repo` scopes. Use a personal account that can create and delete public repositories.
3. From the project folder, run the following in macOS Terminal (zsh). The token prompt hides your input.

```zsh
npm ci
npx playwright install chromium
read -rs 'GH_E2E_TOKEN?GitHub token: '
export GH_E2E_TOKEN
npm test
unset GH_E2E_TOKEN
```

To generate and open the Allure report, including after a test failure, run:

```bash
npm run report:generate
npm run report:open
```

## GitHub Actions

The workflow runs on pushes and same-repository pull requests. To run it in your own copy, add the token as a repository secret named `GH_E2E_TOKEN` under **Settings → Secrets and variables → Actions**.

### Allure reports

- [Successful push to `main`](https://github.com/bushra-alsuwailem/Technical_Challenge_Bushra/actions/runs/49823029425)
- [Successful pull request](https://github.com/bushra-alsuwailem/Technical_Challenge_Bushra/actions/runs/49828382766)
- [Intentional failure: Error details and screenshot](https://github.com/bushra-alsuwailem/Technical_Challenge_Bushra/actions/runs/49825430453)

Open a run and download **allure-report** from **Summary → Artifacts**.
Extract the ZIP and double-click **`index.html`** to view the report in your browser.

## Project structure

- `tests/github-issue-lifecycle.spec.js` contains the end-to-end scenario and assertions.
- `tests/fixtures/` manages API authentication and repository cleanup.
- `tests/support/` and `tests/pages/` contain the GitHub REST client and browser page objects.
- `.github/workflows/e2e.yml` runs the test and publishes the Allure report.

## Resources

| Resource | Where it was used | Why it was needed |
| --- | --- | --- |
| [GitHub Actions docs](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows) | `.github/workflows/e2e.yml` | To configure push and pull request triggers, pass `GH_E2E_TOKEN` securely, and upload the Allure report even when the test fails. |
| [Allure and Playwright integration](https://allurereport.org/docs/playwright/) | `playwright.config.js` and `package.json` | To configure the Allure reporter. |
| [Allure single-file reporting](https://allurereport.org/docs/v3/view-report/) | `allurerc.mjs` | To enable `singleFile` so the downloaded `index.html` opens directly in a browser. |
| [Playwright fixtures and teardown](https://playwright.dev/docs/test-fixtures) | `tests/fixtures/github-test.js` | To give each test its own temporary repository and attempt cleanup even when an assertion fails. |