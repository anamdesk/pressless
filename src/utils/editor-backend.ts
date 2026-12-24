import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import type { AstroIntegration } from 'astro';
import { parseDocument } from 'yaml';

const DEMO_REPO = 'anamdesk/pressless';
const DEMO_BASE_URL = 'https://sveltia-cms-auth.anamdesk.workers.dev';

type HostEnv = Record<string, string | undefined>;

/** Clone URL → `owner/repo`. Hosts can put a token in this URL, so never log or publish the URL itself. */
function githubRepo(url = ''): string | undefined {
  return url.trim().match(/^(?:https?:\/\/|ssh:\/\/)?(?:[^/@]*@)?github\.com[/:]([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/i)?.[1];
}

function gitOrigin(): string {
  try {
    return execFileSync('git', ['remote', 'get-url', 'origin'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return '';
  }
}

/** The GitHub repo this build comes from: Vercel and Netlify name it, Cloudflare Pages leaves it in the Git remote. */
export function buildRepo(env: HostEnv = process.env, origin: () => string = gitOrigin): string | undefined {
  if (env.VERCEL_GIT_PROVIDER === 'github' && env.VERCEL_GIT_REPO_OWNER && env.VERCEL_GIT_REPO_SLUG) {
    return `${env.VERCEL_GIT_REPO_OWNER}/${env.VERCEL_GIT_REPO_SLUG}`;
  }
  return githubRepo(env.REPOSITORY_URL) ?? githubRepo(origin());
}

/**
 * Replaces the demo's repo in config.yml and removes its sign-in helper. Without a helper Sign In with GitHub cannot work,
 * so only token sign-in is offered. Values the site owner set stay as they are.
 */
export function ownBackend(config: string, repo: string | undefined): string {
  const doc = parseDocument(config);
  const current = doc.getIn(['backend', 'repo']);
  const target = current === DEMO_REPO && repo ? repo : current;
  if (target === DEMO_REPO) return config;

  doc.setIn(['backend', 'repo'], target);
  if (doc.getIn(['backend', 'base_url']) === DEMO_BASE_URL) {
    doc.deleteIn(['backend', 'base_url']);
    if (!doc.hasIn(['backend', 'auth_methods'])) doc.setIn(['backend', 'auth_methods'], doc.createNode(['token']));
  }
  return doc.toString({ lineWidth: 0 });
}

/** After the build, points the published editor at the repo the site was built from. The source file is not changed. */
export function editorBackend(): AstroIntegration {
  return {
    name: 'pressless-editor-backend',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const file = new URL('admin/config.yml', dir);
        const before = readFileSync(file, 'utf8');
        const repo = buildRepo();
        const after = ownBackend(before, repo);
        if (after !== before) writeFileSync(file, after);

        const target = parseDocument(after).getIn(['backend', 'repo']);
        if (target === DEMO_REPO && !repo) {
          logger.warn('Could not detect your GitHub repo. Set `repo` in public/admin/config.yml so the editor saves to it.');
        } else {
          logger.info(`The editor saves to ${target}.`);
        }
      },
    },
  };
}
