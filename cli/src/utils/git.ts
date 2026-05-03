import simpleGit, { SimpleGit } from 'simple-git';
import { execSync } from 'child_process';

let git: SimpleGit | null = null;

export function getGit(): SimpleGit {
  if (!git) {
    git = simpleGit();
  }
  return git;
}

export async function isGitRepo(): Promise<boolean> {
  try {
    const git = getGit();
    await git.status();
    return true;
  } catch (error) {
    return false;
  }
}

export async function getCurrentBranch(): Promise<string> {
  const git = getGit();
  const status = await git.status();
  return status.current || 'main';
}

export async function getLatestCommit(): Promise<string> {
  const git = getGit();
  const log = await git.log({ maxCount: 1 });
  return log.latest?.hash || '';
}

export async function createCommit(message: string): Promise<string> {
  const git = getGit();
  
  // Stage all changes
  await git.add('.');
  
  // Commit
  const commit = await git.commit(message);
  
  return commit.commit;
}

export async function getModifiedFiles(): Promise<string[]> {
  const git = getGit();
  const status = await git.status();
  
  return [
    ...status.modified,
    ...status.created,
    ...status.deleted,
    ...status.renamed.map(r => r.to)
  ];
}

export async function mergeBranch(branch: string): Promise<void> {
  const git = getGit();
  await git.merge([branch]);
}

export async function initRepo(): Promise<void> {
  const git = getGit();
  await git.init();
}

export async function stageAllFiles(): Promise<void> {
  const git = getGit();
  await git.add('.');
}

export function getGitUsername(): string | null {
  try {
    // Try local config first, then global
    let username = execSync('git config --local user.name', { encoding: 'utf-8' }).trim();
    if (!username) {
      username = execSync('git config --global user.name', { encoding: 'utf-8' }).trim();
    }
    return username || null;
  } catch (error) {
    return null;
  }
}

export function getGitEmail(): string | null {
  try {
    // Try local config first, then global
    let email = execSync('git config --local user.email', { encoding: 'utf-8' }).trim();
    if (!email) {
      email = execSync('git config --global user.email', { encoding: 'utf-8' }).trim();
    }
    return email || null;
  } catch (error) {
    return null;
  }
}
