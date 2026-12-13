/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import {
  archiveShapeChanged, dialogDefaults, differsFromSaved, findSaved, funnelDiffersFromSaved, groupSaved, linkNamesOnlySaved,
  savedDescription, savedHashParams, savedKind, stateToSave, STATE_KEYS, withArchiveSegments, withDescription, withMenu,
} from '../src/saved';
import { SavedExploration } from '../src/api';
import { parseState, toHashParams } from '../src/state';
import { CATALOG, LIMITS } from './fixtures';

const saved = (id: number, owner: string, shared = false): SavedExploration => ({
  id,
  name: `Exploration ${id}`,
  shared,
  owner,
  canEdit: owner === 'anna',
  canDelete: owner === 'anna',
  kind: 'table',
  updated: '2026-11-19 08:30:00',
  state: { fwdeDims: 'browser', fwdeMetrics: 'nb_visits', fwdeView: 'chart' },
  segment: id === 2 ? 'browserCode==FF' : '',
});

describe('savedHashParams, chart type', () => {
  it('saves and opens the chart type', () => {
    const trend = { ...saved(3, 'anna'), state: { fwdeDims: 'browser', fwdeChartType: 'trend' } };
    expect(savedHashParams(trend).fwdeChartType).toBe('trend');
    expect(STATE_KEYS).toContain('fwdeChartType');
  });
});

// full values: kept with the exploration like the view
describe('full values in saved explorations', () => {
  it('saves the switch when it is on and leaves it out when it is off', () => {
    expect(stateToSave({ fwdeDims: 'pageUrl', fwdeFull: '1' }).fwdeFull).toBe('1');
    expect(stateToSave({ fwdeDims: 'pageUrl', fwdeFull: '' })).not.toHaveProperty('fwdeFull');
  });

  it('opens with the saved switch and turns it off for an exploration saved without it', () => {
    const on = { ...saved(3, 'anna'), state: { fwdeDims: 'pageUrl', fwdeFull: '1' } };
    expect(savedHashParams(on).fwdeFull).toBe('1');
    expect(savedHashParams(saved(3, 'anna')).fwdeFull).toBe('');
  });
});

describe('savedHashParams', () => {
  it('opens a saved exploration: its state, its segment and its id, every other state key emptied', () => {
    const params = savedHashParams(saved(2, 'bert', true));
    expect(params.fwdeDims).toBe('browser');
    expect(params.fwdeView).toBe('chart');
    expect(params.fwdeFilters).toBe('');
    expect(params.segment).toBe('browserCode==FF');
    expect(params.fwdeSaved).toBe('2');
    expect(Object.keys(params).sort()).toEqual([...STATE_KEYS, 'fwdeSaved', 'segment', 'subcategory'].sort());
    expect(params.subcategory).toBe('FeinwerkDataExploration_FreeFormTable');
    expect(params.fwdeSteps).toBe('');
  });

  it('a funnel opens the funnel page with its steps and empties the table keys', () => {
    const funnel = {
      ...saved(5, 'anna'),
      state: { fwdeKind: 'funnel', fwdeSteps: 'pageUrl~contains~%2Fa;anyGoal~~', fwdeDims: 'browser' },
    };
    expect(savedKind(funnel)).toBe('funnel');
    expect(savedKind(saved(1, 'anna'))).toBe('table');
    const params = savedHashParams(funnel);
    expect(params.subcategory).toBe('FeinwerkDataExploration_Funnel');
    expect(params.fwdeSteps).toBe('pageUrl~contains~%2Fa;anyGoal~~');
    expect(params.fwdeDims).toBe('');
    expect(params.fwdeKind).toBe('');
    expect(params.fwdeSaved).toBe('5');
  });

  it('ignores keys and values a saved exploration must not set', () => {
    const odd = { ...saved(3, 'anna'), state: { fwdeDims: 'browser', idSite: '7' } as Record<string, string> };
    expect(savedHashParams(odd).idSite).toBeUndefined();
  });
});

describe('stateToSave', () => {
  it('keeps the state keys of the page only', () => {
    expect(stateToSave({
      fwdeDims: 'country', fwdeMetrics: 'nb_visits', fwdeSaved: '4', segment: 'x', period: 'day', fwdeSteps: 'anyGoal~~',
    })).toEqual({ fwdeDims: 'country', fwdeMetrics: 'nb_visits' });
  });

  it('a funnel saves its kind and steps only', () => {
    expect(stateToSave({ fwdeSteps: 'anyGoal~~;anyGoal~~', fwdeDims: 'country' }, 'funnel'))
      .toEqual({ fwdeKind: 'funnel', fwdeSteps: 'anyGoal~~;anyGoal~~' });
  });
});

describe('funnelDiffersFromSaved', () => {
  const funnel = {
    ...saved(6, 'anna'),
    segment: '',
    state: { fwdeKind: 'funnel', fwdeSteps: 'pageUrl~contains~%2Fa;goal~~1' },
  };
  it('compares the steps as the page reads them, and the segment', () => {
    expect(funnelDiffersFromSaved(funnel, 'pageUrl~contains~%2Fa;goal~~1', '', [1], 3)).toBe(false);
    expect(funnelDiffersFromSaved(funnel, 'pageUrl~contains~%2Fb;goal~~1', '', [1], 3)).toBe(true);
    expect(funnelDiffersFromSaved(funnel, 'pageUrl~contains~%2Fa;goal~~1', 'browserCode==FF', [1], 3)).toBe(true);
  });
});

describe('groupSaved', () => {
  it('puts the user\'s own explorations first and those shared by others second', () => {
    const groups = groupSaved([saved(1, 'bert', true), saved(2, 'anna'), saved(3, 'anna', true)], 'anna');
    expect(groups.mine.map((s) => s.id)).toEqual([2, 3]);
    expect(groups.shared.map((s) => s.id)).toEqual([1]);
  });
});

describe('findSaved', () => {
  it('a page takes only saved explorations of its own kind as the open one', () => {
    const funnel = { ...saved(5, 'anna'), state: { fwdeKind: 'funnel', fwdeSteps: 'anyGoal~~;anyGoal~~' } };
    const list = [saved(1, 'anna'), funnel];
    expect(findSaved(list, '1', 'funnel')).toBeNull();
    expect(findSaved(list, '5', 'funnel')?.id).toBe(5);
    expect(findSaved(list, '5', 'table')).toBeNull();
    expect(findSaved(list, '1', 'table')?.id).toBe(1);
  });

  it('finds the open exploration by the id in the link', () => {
    const list = [saved(1, 'anna'), saved(2, 'bert', true)];
    expect(findSaved(list, '2')?.id).toBe(2);
    expect(findSaved(list, '')).toBeNull();
    expect(findSaved(list, '9')).toBeNull();
  });
});

describe('dialogDefaults', () => {
  it('starts with the open exploration\'s name and visibility when the user may change it', () => {
    expect(dialogDefaults(saved(3, 'anna', true), 'Browser', true))
      .toEqual({
        name: 'Exploration 3', shared: true, menu: '', description: '',
      });
  });

  it('starts a copy of someone else\'s exploration as private', () => {
    expect(dialogDefaults(saved(1, 'bert', true), 'Browser', true))
      .toEqual({
        name: 'Exploration 1', shared: false, menu: 'FeinwerkDataExploration_Explorations', description: '',
      });
  });

  it('suggests the result title for a new exploration, at most 100 characters', () => {
    expect(dialogDefaults(null, 'x'.repeat(120), true))
      .toEqual({
        name: 'x'.repeat(100), shared: false, menu: 'FeinwerkDataExploration_Explorations', description: '',
      });
  });

  it('starts private for users who may not share (no write access)', () => {
    expect(dialogDefaults(saved(3, 'anna', true), 'Browser', false))
      .toEqual({
        name: 'Exploration 3', shared: false, menu: '', description: '',
      });
  });

  // saved reports: new saves go into Explorations, an own one keeps its place
  it('keeps the menu place of an own exploration', () => {
    expect(dialogDefaults({ ...saved(3, 'anna'), menu: 'Goals_Goals' }, 'Browser', true).menu)
      .toBe('Goals_Goals');
  });
});

// archived for the website's pre-processed segments too: part of the saved state, never of the link
describe('the segment choice of a saved exploration', () => {
  it('goes into the saved state only when chosen', () => {
    expect(withArchiveSegments({ fwdeDims: 'browser' }, true)).toEqual({ fwdeDims: 'browser', fwdeArchiveSegments: '1' });
    expect(withArchiveSegments({ fwdeDims: 'browser' }, false)).toEqual({ fwdeDims: 'browser' });
    expect(STATE_KEYS).not.toContain('fwdeArchiveSegments');
  });

  it('is no difference between the page and the saved exploration', () => {
    const chosen = { ...saved(3, 'anna'), state: { fwdeDims: 'browser', fwdeMetrics: 'nb_visits', fwdeArchiveSegments: '1' } };
    expect(differsFromSaved(chosen, { fwdeDims: 'browser', fwdeMetrics: 'nb_visits' }, '', CATALOG, LIMITS)).toBe(false);
  });
});

// a description per saved exploration: what the report says, which campaign it belongs to
describe('description of a saved exploration', () => {
  const described = (owner: string) => ({
    ...saved(3, owner), state: { fwdeDims: 'browser', fwdeDescription: 'Spring campaign\nlanding pages' },
  });

  it('is read from the saved state, empty without one', () => {
    expect(savedDescription(described('anna'))).toBe('Spring campaign\nlanding pages');
    expect(savedDescription(saved(3, 'anna'))).toBe('');
  });

  it('starts the save panel for an own exploration and for a copy of someone else\'s', () => {
    expect(dialogDefaults(described('anna'), 'Browser', true).description).toBe('Spring campaign\nlanding pages');
    expect(dialogDefaults(described('bert'), 'Browser', true).description).toBe('Spring campaign\nlanding pages');
    expect(dialogDefaults(null, 'Browser', true).description).toBe('');
  });

  it('goes into the saved state trimmed, never into the link', () => {
    expect(withDescription({ fwdeDims: 'browser' }, '  Spring campaign\n '))
      .toEqual({ fwdeDims: 'browser', fwdeDescription: 'Spring campaign' });
    expect(withDescription({ fwdeDims: 'browser' }, '   ')).toEqual({ fwdeDims: 'browser' });
    expect(savedHashParams(described('anna'))).not.toHaveProperty('fwdeDescription');
    expect(STATE_KEYS).not.toContain('fwdeDescription');
  });

  it('is no change of the exploration on the page', () => {
    const opened = toHashParams(parseState(described('anna').state, CATALOG, LIMITS));
    expect(differsFromSaved(described('anna'), opened, '', CATALOG, LIMITS)).toBe(false);
  });
});

describe('menu place in the saved state (saved reports)', () => {
  it('goes into the saved state, never into the link', () => {
    expect(withMenu({ fwdeDims: 'browser' }, 'Goals_Goals'))
      .toEqual({ fwdeDims: 'browser', fwdeMenu: 'Goals_Goals' });
    expect(withMenu({ fwdeDims: 'browser' }, '')).toEqual({ fwdeDims: 'browser' });
    const placed = { ...saved(3, 'anna'), state: { fwdeDims: 'browser', fwdeMenu: 'Goals_Goals' } };
    expect(savedHashParams(placed)).not.toHaveProperty('fwdeMenu');
    expect(STATE_KEYS).not.toContain('fwdeMenu');
  });
});

describe('differsFromSaved', () => {
  const opened = (s: SavedExploration) => toHashParams(parseState(s.state, CATALOG, LIMITS));

  it('is false right after opening a saved exploration with its segment', () => {
    const s = saved(2, 'bert', true);
    expect(differsFromSaved(s, opened(s), 'browserCode==FF', CATALOG, LIMITS)).toBe(false);
  });

  it('is true when a setting or the segment differs', () => {
    const s = saved(2, 'bert', true);
    expect(differsFromSaved(s, { ...opened(s), fwdeMetrics: 'nb_actions' }, 'browserCode==FF', CATALOG, LIMITS))
      .toBe(true);
    expect(differsFromSaved(s, opened(s), '', CATALOG, LIMITS)).toBe(true);
  });
});

describe('archiveShapeChanged', () => {
  const opened = (s: SavedExploration) => toHashParams(parseState(s.state, CATALOG, LIMITS));

  it('keeps the archive for how the result is shown, not for what it holds', () => {
    const s = saved(2, 'bert', true);
    expect(archiveShapeChanged(s, opened(s), 'browserCode==FF', CATALOG, LIMITS)).toBe(false);
    expect(archiveShapeChanged(s, { ...opened(s), fwdeOrder: 'asc', fwdeLimit: '10', fwdeView: 'chart' }, 'browserCode==FF',
      CATALOG, LIMITS)).toBe(false);
    expect(archiveShapeChanged(s, { ...opened(s), fwdeMetrics: 'nb_actions' }, 'browserCode==FF', CATALOG, LIMITS)).toBe(true);
    expect(archiveShapeChanged(s, opened(s), '', CATALOG, LIMITS)).toBe(true);
  });
});

describe('linkNamesOnlySaved', () => {
  it('is true for a link with a saved exploration and no settings of its own', () => {
    expect(linkNamesOnlySaved({ fwdeSaved: '4', idSite: '1', period: 'day' })).toBe(true);
    expect(linkNamesOnlySaved({ fwdeSaved: '4', fwdeDims: 'browser' })).toBe(false);
    expect(linkNamesOnlySaved({ fwdeSaved: '', idSite: '1' })).toBe(false);
  });
});
