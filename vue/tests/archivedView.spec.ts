/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import {
  archivedLayout, foldOnArchived, offersDailySum, offersSavedSetup,
} from '../src/archivedView';
import { SavedExploration } from '../src/api';

const saved = (fields: Partial<SavedExploration> = {}): SavedExploration => ({
  id: 4,
  name: 'Pages',
  shared: true,
  owner: 'anna',
  canEdit: true,
  canDelete: true,
  kind: 'table',
  updated: '2026-11-19 08:30:00',
  state: { fwdeDims: 'pageUrl', fwdeMetrics: 'nb_visits,nb_uniq_visitors' },
  segment: '',
  archived: true,
  ...fields,
});

const note = (type: string) => ({ type, text: `${type} text` });

// what the archived result shows above its table: the source line, the notes, the empty line
describe('the archived view\'s boxes', () => {
  it('says once that an empty archive is being prepared', () => {
    const layout = archivedLayout(0, [
      note('history_pending'), note('archive_coverage'), note('left_out'), note('number_conditions'),
    ]);
    expect(layout.source).toBe(false);
    expect(layout.pending).toBe('history_pending text');
    expect(layout.notes).toEqual([]);
    expect(layout.emptyLine).toBe(false);
  });

  it('keeps what a pending box does not say: memory and missing raw data', () => {
    const layout = archivedLayout(0, [
      note('history_pending'), note('archive_memory'), note('raw_data'), note('archive_coverage'),
    ]);
    expect(layout.pending).toBe('history_pending text');
    expect(layout.notes.map((n) => n.type)).toEqual(['archive_memory', 'raw_data']);
  });

  it('shows the source and every note while rows are there', () => {
    const notes = [note('history_pending'), note('archive_coverage'), note('left_out')];
    const layout = archivedLayout(3, notes);
    expect(layout.source).toBe(true);
    expect(layout.pending).toBe('');
    expect(layout.notes).toEqual(notes);
    expect(layout.emptyLine).toBe(false);
  });

  it('keeps the empty line when no note explains the missing rows', () => {
    expect(archivedLayout(0, []).emptyLine).toBe(true);
    expect(archivedLayout(0, [note('left_out')]).emptyLine).toBe(true);
    expect(archivedLayout(0, [note('number_conditions')]).emptyLine).toBe(true);
    expect(archivedLayout(0, [note('archive_coverage')]).emptyLine).toBe(false);
    expect(archivedLayout(0, [note('archive_memory')]).emptyLine).toBe(false);
    expect(archivedLayout(0, [note('raw_data')]).emptyLine).toBe(false);
    expect(archivedLayout(0, [note('archive_coverage')]).source).toBe(true);
  });
});

// the left-out note's way out: the daily sum, added and saved through the save panel
describe('the daily sum offered from the archived view', () => {
  const offer = { name: 'Unique visitors (daily sum)', replaces: 'Unique visitors' };

  it('is offered to who may change the exploration while unique visitors are left out', () => {
    expect(offersDailySum(saved(), ['nb_uniq_visitors'], offer)).toBe(true);
  });

  it('is not offered without the right, the offer or the left-out metric', () => {
    expect(offersDailySum(saved({ canEdit: false }), ['nb_uniq_visitors'], offer)).toBe(false);
    expect(offersDailySum(saved(), ['nb_uniq_visitors'], null)).toBe(false);
    expect(offersDailySum(saved(), [], offer)).toBe(false);
    expect(offersDailySum(saved(), ['nb_uniq_pageviews'], offer)).toBe(false);
    expect(offersDailySum(null, ['nb_uniq_visitors'], offer)).toBe(false);
  });
});

// a changed setup is refused for the period: the way back to what the archive holds
describe('back to the saved setup', () => {
  it('is offered when the saved setup would show from the archive', () => {
    expect(offersSavedSetup(saved(), true, false, true)).toBe(true);
  });

  it('is not offered while nothing changed, the period is not refused or it would not help', () => {
    expect(offersSavedSetup(saved(), false, false, true)).toBe(false);
    expect(offersSavedSetup(saved(), true, false, false)).toBe(false);
    // comparing: the saved setup is refused too (the link keeps the comparison)
    expect(offersSavedSetup(saved(), true, true, true)).toBe(false);
    expect(offersSavedSetup(saved({ archived: false }), true, false, true)).toBe(false);
    expect(offersSavedSetup(saved({ state: { fwdePivot: 'browser' } }), true, false, true)).toBe(false);
    expect(offersSavedSetup(null, true, false, true)).toBe(false);
  });
});

// wide screens: the archived view starts with the setup folded, the remembered choice stays
describe('the setup column around the archived view', () => {
  it('folds when the archived view starts', () => {
    expect(foldOnArchived(false, true, { folded: false, auto: false }, false))
      .toEqual({ folded: true, auto: true });
  });

  it('leaves the choice alone while the archived view stays (sort, row limit)', () => {
    expect(foldOnArchived(true, true, { folded: false, auto: false }, false))
      .toEqual({ folded: false, auto: false });
    expect(foldOnArchived(true, true, { folded: true, auto: true }, false))
      .toEqual({ folded: true, auto: true });
  });

  it('gives back the remembered choice when it folded the setup itself', () => {
    expect(foldOnArchived(true, false, { folded: true, auto: true }, false))
      .toEqual({ folded: false, auto: false });
    expect(foldOnArchived(true, false, { folded: true, auto: true }, true))
      .toEqual({ folded: true, auto: false });
  });

  it('keeps a setup the user opened when the archived view ends', () => {
    // the user unfolded it to change the setup: folding it away then would hide their work
    expect(foldOnArchived(true, false, { folded: false, auto: false }, true))
      .toEqual({ folded: false, auto: false });
  });

  it('gives back the remembered choice for a fold the user made during the view', () => {
    // the view's toggles last for the view: unfolded, then folded again, the remembered (open) setup comes back
    expect(foldOnArchived(true, false, { folded: true, auto: false }, false))
      .toEqual({ folded: false, auto: false });
    expect(foldOnArchived(true, false, { folded: true, auto: false }, true))
      .toEqual({ folded: true, auto: false });
  });

  it('does nothing outside the archived view', () => {
    expect(foldOnArchived(false, false, { folded: true, auto: false }, true))
      .toEqual({ folded: true, auto: false });
  });
});
