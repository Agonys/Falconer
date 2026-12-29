import { type PullRequest, planMerge } from '@scripts/planMerge.mts';
import { describe, expect, it } from 'vitest';

function buildPullRequest(changes: Partial<PullRequest> = {}): PullRequest {
  return {
    number: 12,
    title: 'feat: [FAL-1, FAL-2] a thing',
    state: 'OPEN',
    baseRefName: 'main',
    headRefName: 'feat/FAL-1-thing',
    isCrossRepository: false,
    ...changes,
  };
}

describe('planMerge', () => {
  it.each([
    ['a feature', 'feat: [FAL-1] a thing', false, '0.86.0'],
    ['a fix', 'fix: [FAL-1] a thing', false, '0.85.10'],
    ['docs', 'docs: [FAL-1] a thing', false, '0.85.10'],
    ['a big restructure', 'build: [FAL-1] a thing', true, '1.0.0'],
  ])('moves the version for %s', (_name, title, isMajor, version) => {
    expect(planMerge(buildPullRequest({ title }), '0.85.9', isMajor)).toMatchObject({ version });
  });

  it('names the commit on main after the title and the number', () => {
    expect(planMerge(buildPullRequest(), '0.85.9', false)).toMatchObject({
      subject: 'feat: [FAL-1, FAL-2] a thing (#12)',
      tickets: '[FAL-1, FAL-2]',
    });
  });

  it.each([
    ['a merged one', { state: 'MERGED' }, 'merged'],
    ['one into another branch', { baseRefName: 'feat/parent' }, 'not main'],
    ['an outside contributor’s', { isCrossRepository: true }, 'review'],
    ['a title without a ticket', { title: 'fix: a thing' }, 'title'],
    ['a title that names a model', { title: 'fix: [FAL-1] a thing - Opus 5.6' }, 'model'],
  ])('refuses %s', (_name, changes, reason) => {
    expect(planMerge(buildPullRequest(changes), '0.85.9', false)).toContain(reason);
  });
});
