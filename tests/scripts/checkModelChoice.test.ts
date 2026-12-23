import { checkModelChoice } from '@scripts/checkModelChoice.mts';
import { describe, expect, it } from 'vitest';

const DELEGATE = 'mcp__t3-code__delegate_task';
const CONFIGURE = 'mcp__t3-code__t3_thread_configure';

function delegate(model: string | undefined, options: unknown) {
  return { task: 'Fix the tooltip', target: { model, options } };
}

describe('checkModelChoice', () => {
  it('lets a listed model through at low or medium effort', () => {
    const call = delegate('claude-sonnet-5-6', { effort: 'medium' });
    expect(checkModelChoice(DELEGATE, call)).toBeNull();
  });

  it('reads effort given as a list of options', () => {
    const call = delegate('claude-haiku-5-5', [{ id: 'effort', value: 'low' }]);
    expect(checkModelChoice(DELEGATE, call)).toBeNull();
  });

  it('blocks a model that is not on the list', () => {
    const call = delegate('claude-fable-5-2', { effort: 'low' });
    expect(checkModelChoice(DELEGATE, call)).toContain('claude-fable-5-2');
  });

  it('lets Opus run at high effort', () => {
    const listed = delegate('claude-opus-5-6', [{ id: 'effort', value: 'high' }]);
    expect(checkModelChoice(DELEGATE, listed)).toBeNull();
    const native = { prompt: 'Find X', model: 'opus', effort: 'high' };
    expect(checkModelChoice('Agent', native)).toBeNull();
    const selection = { model: 'claude-opus-5-6', options: { effort: 'high' } };
    expect(checkModelChoice(CONFIGURE, { modelSelection: selection })).toBeNull();
  });

  it('blocks high effort for Sonnet and Haiku', () => {
    for (const model of ['claude-sonnet-5-6', 'claude-haiku-5-5', 'sonnet', 'haiku']) {
      const call = delegate(model, [{ id: 'effort', value: 'high' }]);
      expect(checkModelChoice(DELEGATE, call)).toContain(`high is above the ceiling for ${model}`);
    }
  });

  it('blocks effort above high even for Opus', () => {
    for (const effort of ['xhigh', 'max', 'ultrathink']) {
      const call = delegate('claude-opus-5-6', { effort });
      expect(checkModelChoice(DELEGATE, call)).toContain(`Effort ${effort}`);
    }
  });

  it('blocks high effort that names no model of its own', () => {
    const change = { modelSelection: { options: [{ id: 'effort', value: 'high' }] } };
    expect(checkModelChoice(CONFIGURE, change)).toContain('does not name');
    const elsewhere = { model: 'claude-opus-5-6', target: { options: { effort: 'high' } } };
    expect(checkModelChoice(DELEGATE, elsewhere)).toContain('does not name');
  });

  it('does not let one Opus thread raise the ceiling of another', () => {
    const threads = ['claude-opus-5-6', 'claude-sonnet-5-6'].map((model) => ({
      target: { model, options: { effort: 'high' } },
    }));
    const problem = checkModelChoice('mcp__t3-code__create_threads', { threads });
    expect(problem).toContain('for claude-sonnet-5-6');
  });

  it('blocks ultracode and fast mode', () => {
    const call = delegate('claude-opus-5-6', { effort: 'low', fastMode: true });
    expect(checkModelChoice(DELEGATE, call)).toContain('fastMode');
  });

  it('makes a delegation name its model and effort', () => {
    expect(checkModelChoice(DELEGATE, delegate(undefined, { effort: 'low' }))).toContain('model');
    expect(checkModelChoice(DELEGATE, delegate('claude-haiku-5-5', {}))).toContain('effort');
  });

  it('lets a native subagent pick a listed model, not Fable or high effort', () => {
    expect(checkModelChoice('Agent', { prompt: 'Find X', model: 'haiku' })).toBeNull();
    expect(checkModelChoice('Agent', { prompt: 'Find X', model: 'fable' })).not.toBeNull();
    const tooHard = { prompt: 'Find X', model: 'haiku', effort: 'max' };
    expect(checkModelChoice('Agent', tooHard)).toContain('max');
  });

  it('makes a native subagent name its model, unless it is a fork', () => {
    expect(checkModelChoice('Agent', { prompt: 'Find X' })).toContain('Name the model');
    expect(checkModelChoice('Agent', { prompt: 'Find X', subagent_type: 'fork' })).toBeNull();
  });

  it('lets a thread configure call that only reads through', () => {
    expect(checkModelChoice(CONFIGURE, { threadId: 'a' })).toBeNull();
    const change = { modelSelection: { model: 'claude-fable-5-2' } };
    expect(checkModelChoice(CONFIGURE, change)).not.toBeNull();
  });
});
