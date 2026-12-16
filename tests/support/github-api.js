export const apiOrigin = 'https://api.github.com';
export const apiVersion = '2026-03-10';

export class GitHubApi {
  constructor(request) {
    this.request = request;
  }

  createRepository(data) {
    return this.request.post('/user/repos', { data });
  }

  issue(repository, number) {
    return this.request.get(`/repos/${repository}/issues/${number}`);
  }

  createIssue(repository, data) {
    return this.request.post(`/repos/${repository}/issues`, { data });
  }

  createLabel(repository, data) {
    return this.request.post(`/repos/${repository}/labels`, { data });
  }

  addLabels(repository, number, labels) {
    return this.request.post(`/repos/${repository}/issues/${number}/labels`, {
      data: { labels },
    });
  }

  deleteRepository(repository) {
    return this.request.delete(`/repos/${repository}`);
  }

  repository(repository) {
    return this.request.get(`/repos/${repository}`);
  }
}
