/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { SavedExploration } from './api';
import { ExplorationState } from './types';
import { needsFastData } from './setupLimits';

/**
 * Archived saved explorations. The parts of a saved state that shape the
 * archived data, as the server's version (Archive/ArchivedExploration.php): dimensions, metrics,
 * filters, goal, pivot dimension and segment. How it is shown (sort, row limit, view, chart, menu
 * place, pivot limit) keeps the archive and its history.
 */
const SHAPE_KEYS = ['fwdeDims', 'fwdeMetrics', 'fwdeFilters', 'fwdeMatch', 'fwdeGoal', 'fwdePivot'];

export function archiveShape(state: Record<string, unknown>, segment: string): string {
  return JSON.stringify([...SHAPE_KEYS.map((key) => String(state[key] ?? '')), segment || '']);
}

/** the count that cannot be added up across days (StoredMetrics::addsUpAcrossDays in PHP) */
const UNIQUE_VISITORS = 'nb_uniq_visitors';

/**
 * Whether Matomo archives a table with these metrics and conditions, as the server decides it
 * (Archive/ArchivedExploration.php): not with unique visitors alone, nor with a condition on them,
 * nor when only fast data answers it. The website's limit of archived explorations is another
 * matter.
 */
export function archivable(
  state: Pick<ExplorationState, 'dimensions'|'metrics'|'filters'>,
): boolean {
  return !needsFastData(state)
    && state.metrics.some((id) => id !== UNIQUE_VISITORS)
    && !state.filters.some((filter) => filter.target === UNIQUE_VISITORS);
}

/**
 * What the page offers for a period an exploration cannot cover: the report of an archived one,
 * opened from its menu place ("open"); placed under Explorations and opened in one click for who
 * may change its place ("show"); else the hint to give it one when saving ("place"); nothing for
 * others, nor while the page shows a changed setup (the report holds the saved one).
 */
export function archivedReportHint(
  saved: SavedExploration|null,
  changed = false,
): ''|'open'|'show'|'place' {
  if (!saved || !saved.archived || saved.kind !== 'table' || changed) {
    return '';
  }
  if (saved.menu) {
    return 'open';
  }
  return saved.canPlace ? 'show' : 'place';
}

/**
 * Matomo's hash for the exploration's report page. The report applies the exploration's own
 * segment itself, so the page's segment goes when it is that one (it would count twice: the report
 * then runs live and refuses long periods); another segment stays and narrows the report, as on
 * the report page.
 */
export function reportPageHash(
  hash: Record<string, unknown>,
  saved: SavedExploration,
  menu: string,
): Record<string, unknown> {
  const next: Record<string, unknown> = {
    ...hash, category: menu, subcategory: `fwdeSaved${saved.id}`,
  };
  const own = saved.segment || '';
  if (own !== '' && String(hash.segment || '') === own) {
    next.segment = '';
  }
  return next;
}

/**
 * Whether the page may show the saved exploration's archived result for a period it refuses: an
 * archived table without a pivot, nothing compared, and a setup that keeps what shapes its archive
 * (sort, row limit and view do not change it).
 */
export function archivedResultFits(
  saved: SavedExploration|null,
  shapeChanged: boolean,
  comparing: boolean,
): boolean {
  return !!saved && !!saved.archived && saved.kind === 'table' && !shapeChanged && !comparing
    && String((saved.state || {}).fwdePivot || '') === '';
}

/**
 * The first day a changed archived exploration's history reaches again, for the save panel's
 * warning: '' while the shape is unchanged, for explorations that are not archived, and when
 * nothing is lost (`from` null: archiving off or a young website).
 *
 * @param shapeChanged the setup changes what the archive holds, compared on the normalized
 *   setups (saved.ts archiveShapeChanged), so an older saved form does not count as a change
 */
export function historyLostFrom(
  saved: SavedExploration|null,
  shapeChanged: boolean,
  from: string|null,
): string {
  if (!saved || !saved.archived || !from) {
    return '';
  }
  return shapeChanged ? from : '';
}

/**
 * The page still shows the saved exploration it placed in the menu: opening its report then is
 * what the user asked for; after they left or opened another one it would pull them away.
 */
export function stillShowing(
  id: number,
  hash: Record<string, unknown>,
  unmounted: boolean,
): boolean {
  return !unmounted && String(hash.fwdeSaved ?? '') === String(id);
}
