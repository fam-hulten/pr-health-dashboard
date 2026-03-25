import express from 'express';
import { Octokit } from '@octokit/rest';

const app = express();
const PORT = process.env.PORT || 3000;

// GitHub token from environment
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const ORG = process.env.GITHUB_ORG || 'yellow-house-studio';
const REPO = process.env.GITHUB_REPO || 'studywise-api';

const octokit = GITHUB_TOKEN 
  ? new Octokit({ auth: GITHUB_TOKEN })
  : new Octokit();

app.use(express.static('../client'));

app.get('/api/prs', async (req, res) => {
  try {
    const { data: pulls } = await octokit.rest.pulls.list({
      owner: ORG,
      repo: REPO,
      state: 'open',
      sort: 'updated',
      direction: 'desc',
      per_page: 50
    });

    const prs = await Promise.all(pulls.map(async (pr) => {
      // Get CI status via status checks API
      let ciStatus = 'unknown';
      let ciJobs = [];
      
      try {
        const { data: checks } = await octokit.rest.checks.listForRef({
          owner: ORG,
          repo: REPO,
          head_sha: pr.head.sha
        });
        
        if (checks.check_runs.length > 0) {
          const statuses = checks.check_runs.map(c => c.conclusion || c.status);
          ciStatus = statuses.every(s => s === 'success') ? 'pass' : 'fail';
          ciJobs = checks.check_runs.map(c => ({
            name: c.name,
            status: c.conclusion || c.status
          }));
        }
      } catch (e) {
        // No checks available
      }

      // Calculate age
      const created = new Date(pr.created_at);
      const updated = new Date(pr.updated_at);
      const now = new Date();
      const ageDays = Math.floor((now - created) / (1000 * 60 * 60 * 24));
      const staleDays = Math.floor((now - updated) / (1000 * 60 * 60 * 24));

      // Get review info
      let reviews = [];
      try {
        const { data: reviewData } = await octokit.rest.pulls.listReviews({
          owner: ORG,
          repo: REPO,
          pull_number: pr.number
        });
        reviews = reviewData;
      } catch (e) {}

      const approved = reviews.filter(r => r.state === 'APPROVED').length;
      const changesRequested = reviews.filter(r => r.state === 'CHANGES_REQUESTED').length;

      return {
        number: pr.number,
        title: pr.title,
        user: pr.user.login,
        state: pr.state,
        draft: pr.draft,
        created_at: pr.created_at,
        updated_at: pr.updated_at,
        age_days: ageDays,
        stale_days: staleDays,
        ci_status: ciStatus,
        ci_jobs: ciJobs,
        reviews: { approved, changes_requested: changesRequested, total: reviews.length },
        labels: pr.labels.map(l => l.name),
        url: pr.html_url,
        head_sha: pr.head.sha.substring(0, 7)
      };
    }));

    res.json({ prs, meta: { org: ORG, repo: REPO, count: prs.length } });
  } catch (error) {
    console.error('Error fetching PRs:', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`PR Health Server running on port ${PORT}`);
});
