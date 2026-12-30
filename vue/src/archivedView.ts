/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { ArchivedNote, SavedExploration } from './api';
import { DailySumOffer } from './dailySum';
import { archivedResultFits } from './archiveShape';

/** what the archived result shows above its table */
export interface ArchivedLayout {
  /** the line that names the archive as the source, with the shorter period */
  source: boolean;
  /** an empty archive whose history is being built: this text in one info box instead */
  pending: string;
  /** the whole period is counted the earlier way: said in an info box of its own, null otherwise */
  earlier: ArchivedNote|null;
  /** the warnings, in one box */
  notes: ArchivedNote[];
  /** the generic line for a result without rows */
  emptyLine: boolean;
}

/** notes that say why the archive answers without rows */
const EXPLAIN_EMPTY = ['history_pending', 'archive_coverage', 'archive_memory', 'raw_data'];
/** notes that stay beside the pending box: it does not say them */
const BESIDE_PENDING = ['archive_memory', 'raw_data'];

/**
 * The archived result's boxes. An archive without rows while its history is being built says so
 * once (the report's own pending text), with only the notes that add something; otherwise the
 * source line and every note. The generic empty line stays where no note explains the empty
 * result (a left-out metric or a number condition does not).
 */
export function archivedLayout(rowCount: number, notes: ArchivedNote[]): ArchivedLayout {
  const pending = notes.find((note) => note.type === 'history_pending');
  const earlier = notes.find((note) => note.type === 'earlier_counting');
  if (rowCount === 0 && pending) {
    return {
      source: false,
      pending: pending.text,
      earlier: null,
      notes: notes.filter((note) => BESIDE_PENDING.includes(note.type)),
      emptyLine: false,
    };
  }
  // figures of only a part of the period lack the others: the first of the warnings
  const isPart = !!earlier && (!!earlier.covers || !!earlier.newDays);
  const others = notes.filter((note) => note !== earlier);
  return {
    source: true,
    pending: '',
    earlier: isPart ? null : earlier || null,
    notes: isPart && earlier ? [earlier, ...others] : others,
    emptyLine: rowCount === 0 && !notes.some((note) => EXPLAIN_EMPTY.includes(note.type)),
  };
}

/**
 * The period's days for which an archived result has no figures, as its notes tell: the days they
 * name, those outside the days the figures cover, or, where a note only counts them, any day (the
 * caller knows which of them have a row).
 */
export function daysWithoutFigures(notes: ArchivedNote[], days: string[]): string[] {
  const missing = new Set<string>();
  const add = (isOne: (day: string) => boolean) => days.filter(isOne)
    .forEach((day) => missing.add(day));
  notes.forEach((note) => {
    const { covers } = note;
    const runs = note.missing || [];
    const isShort = note.type === 'archive_coverage' && Number(note.covered) < Number(note.needed);
    const leavesOut = note.type === 'earlier_counting' && !!note.newDays;
    if (note.behindDays) {
      add(() => true);
    } else if (covers) {
      add((day) => day < covers[0] || day > covers[1]);
    } else if (leavesOut || (isShort && (!runs.length || !!note.earlierDays))) {
      add(() => true);
    } else {
      add((day) => runs.some(([first, last]) => day >= first && day <= last));
    }
  });
  return days.filter((day) => missing.has(day));
}

/**
 * The left-out note's way out: add the daily sum and save, for who may change the exploration,
 * while unique visitors are left out and the daily sum can be added (`offer`, as the save panel
 * has it).
 */
export function offersDailySum(
  saved: SavedExploration|null,
  leftOut: string[],
  offer: DailySumOffer|null,
): boolean {
  return !!saved && saved.canEdit && !!offer && leftOut.includes('nb_uniq_visitors');
}

/**
 * The way back after a change the archive does not hold: the saved setup (with the page's period),
 * offered while the period is refused and the saved setup would show from the archive.
 */
export function offersSavedSetup(
  saved: SavedExploration|null,
  changed: boolean,
  comparing: boolean,
  refused: boolean,
): boolean {
  return refused && changed && archivedResultFits(saved, false, comparing);
}

/** the setup column's fold on wide screens; `auto`: the archived view folded it itself */
export interface SetupFold {
  folded: boolean;
  auto: boolean;
}

/**
 * Wide screens: the archived view starts with the setup folded (each control in it would leave
 * the view), without touching the remembered choice. When the view ends, a folded setup takes the
 * remembered choice again (the view's own toggles last for the view); a setup the user opened
 * stays open.
 *
 * @param remembered the remembered choice (folded or not)
 */
export function foldOnArchived(
  wasArchived: boolean,
  isArchived: boolean,
  fold: SetupFold,
  remembered: boolean,
): SetupFold {
  if (!wasArchived && isArchived) {
    return fold.folded ? fold : { folded: true, auto: true };
  }
  if (wasArchived && !isArchived) {
    return { folded: fold.folded && remembered, auto: false };
  }
  return fold;
}
