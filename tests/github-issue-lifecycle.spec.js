import { expect, test } from './fixtures/github-test.js';
import { IssuePage, RepositoryPage } from './pages/github-pages.js';

const issueData = {
  title: 'Demo dashboard shows an incorrect dataset count',
  body: 'Expected 63 datasets in the demo dashboard. The dashboard displayed 120.',
};
const label = { name: 'qa-e2e-triage', color: '1d76db' };

test('Create a public repository, file and label an issue, then clean up', async ({ github, page }) => {
  const repositoryPage = new RepositoryPage(page);
  const issuePage = new IssuePage(page);

  const repository = await test.step('Create a public repository and open it on GitHub', async () => {
    const created = await github.createRepository();
    expect(created.repository).toMatchObject({
      name: created.name,
      private: false,
      has_issues: true,
    });
    expect(created.repository.html_url).toBe(`https://github.com/${created.repository.full_name}`);
    await repositoryPage.expectVisible(created.repository);
    return created.repository;
  });

  const issue = await test.step('Create an open issue and verify its title and body on GitHub', async () => {
    const response = await github.api.createIssue(repository.full_name, issueData);
    expect(response.status(), 'Create issue').toBe(201);
    const created = await response.json();
    expect(created).toMatchObject({ ...issueData, state: 'open', labels: [] });
    expect(Number.isInteger(created.number) && created.number > 0).toBe(true);
    expect(created.html_url).toBe(`${repository.html_url}/issues/${created.number}`);
    await issuePage.expectVisible(created);
    await expect(issuePage.label(label.name)).toHaveCount(0);
    return created;
  });

  await test.step('Create a repository label and attach it to the issue', async () => {
    const created = await github.api.createLabel(repository.full_name, label);
    expect(created.status(), 'Create label').toBe(201);
    expect(await created.json()).toMatchObject(label);

    const response = await github.api.addLabels(repository.full_name, issue.number, [label.name]);
    expect(response.status(), 'Add label').toBe(200);
    expect(await response.json()).toEqual([expect.objectContaining(label)]);
  });

  await test.step('Verify the label persists through the API and appears on GitHub', async () => {
    const response = await github.api.issue(repository.full_name, issue.number);
    expect(response.status(), 'Read updated issue').toBe(200);
    expect(await response.json()).toMatchObject({
      number: issue.number,
      ...issueData,
      state: 'open',
      labels: [expect.objectContaining(label)],
    });
    await issuePage.expectLabel('qa-e2e-intentional-missing-label');
  });

  await test.step('Delete the repository and verify it is unavailable in the API and browser', async () => {
    await github.cleanup();
    await repositoryPage.expectDeleted(repository.html_url);
  });
});
