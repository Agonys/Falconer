import { type BranchFacts, type PullRequest, planMerge } from '@scripts/planMerge.mts';
import { describe, expect, it } from 'vitest';

function buildPullRequest(changes: Partial<PullRequest> = {}): PullRequest {
  return {
    number: 12,
    title: 'feat: [FAL-1, FAL-2] [app] a thing',
    state: 'OPEN',
    baseRefName: 'main',
    headRefName: 'feat/FAL-1-thing',
    isCrossRepository: false,
    ...changes,
  };
}

function buildFacts(changes: Partial<BranchFacts> = {}): BranchFacts {
  return {
    mainVersion: '0.85.9',
    baseVersion: '0.85.9',
    headVersion: '0.85.9',
    subjects: [],
    openIntoHead: [],
    ...changes,
  };
}

describe('planMerge', () => {
  it.each([
    ['a feature', 'feat: [FAL-1] [app] a thing', false, '0.86.0'],
    ['a fix', 'fix: [FAL-1] [app] a thing', false, '0.85.10'],
    ['an improvement', 'improve: [FAL-1] [app] a thing', false, '0.85.10'],
    ['docs', 'docs: [FAL-1] a thing', false, '0.85.10'],
    ['a big restructure', 'build: [FAL-1] a thing', true, '1.0.0'],
  ])('moves the version for %s', (_name, title, isMajor, version) => {
    expect(planMerge(buildPullRequest({ title }), buildFacts(), isMajor)).toMatchObject({
      version,
    });
  });

  it('squashes into main under the title and the number', () => {
    expect(planMerge(buildPullRequest(), buildFacts(), false)).toMatchObject({
      method: 'squash',
      subject: 'feat: [FAL-1, FAL-2] [app] a thing (#12)',
      tickets: '[FAL-1, FAL-2]',
    });
  });

  it('gives the changelog the line of a change into main', () => {
    expect(planMerge(buildPullRequest(), buildFacts(), false)).toMatchObject({
      changes: [{ type: 'feat', area: 'app', text: 'a thing' }],
    });
  });

  it.each([
    ['a merged one', { state: 'MERGED' }, 'merged'],
    ['one into another branch', { baseRefName: 'feat/parent' }, 'not main'],
    ['an outside contributor’s', { isCrossRepository: true }, 'review'],
    ['a title without a ticket', { title: 'fix: a thing' }, 'title'],
    ['a title without its area', { title: 'fix: [FAL-1] a thing' }, '[minimal mode]'],
    ['a title that names a model', { title: 'fix: [FAL-1] [app] a thing - Opus 5.6' }, 'model'],
  ])('refuses %s', (_name, changes, reason) => {
    expect(planMerge(buildPullRequest(changes), buildFacts(), false)).toContain(reason);
  });
});

describe('planMerge into a release branch', () => {
  const pullRequest = buildPullRequest({ baseRefName: 'release/0.86.0' });

  it('squashes and leaves the version', () => {
    expect(planMerge(pullRequest, buildFacts(), false)).toMatchObject({
      method: 'squash',
      version: null,
      subject: 'feat: [FAL-1, FAL-2] [app] a thing (#12)',
    });
  });

  it.each([
    ['a branch that moves the version', { headVersion: '0.86.0' }, false, 'version'],
    ['--major', {}, true, '--major'],
  ])('refuses %s', (_name, facts, isMajor, reason) => {
    expect(planMerge(pullRequest, buildFacts(facts), isMajor)).toContain(reason);
  });

  it('refuses another release branch', () => {
    const release = { ...pullRequest, headRefName: 'release/0.85.10' };

    expect(planMerge(release, buildFacts(), false)).toContain('main only');
  });
});

describe('planMerge of a release branch into main', () => {
  const pullRequest = buildPullRequest({ title: 'Release', headRefName: 'release/0.86.0' });
  const fix = 'fix: [FAL-2] [app] a fix (#14)';
  const feature = 'feat: [FAL-1, FAL-2] [minimal mode] a feature (#13)';

  it.each([
    ['holds a feature', [fix, feature], false, '0.86.0'],
    ['holds only fixes', [fix, 'docs: [FAL-3] a doc (#15)'], false, '0.85.10'],
    ['is a big restructure', [fix], true, '1.0.0'],
  ])('moves the version one step when it %s', (_name, subjects, isMajor, version) => {
    expect(planMerge(pullRequest, buildFacts({ subjects }), isMajor)).toMatchObject({ version });
  });

  it('rebases, naming every ticket once', () => {
    expect(planMerge(pullRequest, buildFacts({ subjects: [fix, feature] }), false)).toMatchObject({
      method: 'rebase',
      subject: null,
      tickets: '[FAL-2, FAL-1]',
    });
  });

  it('gives the changelog a line per change', () => {
    expect(planMerge(pullRequest, buildFacts({ subjects: [fix, feature] }), false)).toMatchObject({
      changes: [
        { type: 'fix', area: 'app', text: 'a fix' },
        { type: 'feat', area: 'minimal mode', text: 'a feature' },
      ],
    });
  });

  it.each([
    ['holds nothing', { subjects: [] }, 'no change'],
    ['has a subject without a ticket', { subjects: [fix, 'fix: a thing'] }, 'fix: a thing'],
    ['has a subject naming a model', { subjects: [`${fix} - Opus 5.6`] }, 'Opus'],
    ['has pull requests open into it', { subjects: [fix], openIntoHead: [16] }, '#16'],
  ])('refuses one that %s', (_name, facts, reason) => {
    expect(planMerge(pullRequest, buildFacts(facts), false)).toContain(reason);
  });
});
