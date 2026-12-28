/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */

/** The label columns of the row dimensions, in order (ExplorationDefinition::LABEL_COLUMNS). */
export const LABEL_COLUMNS = [
  'label', 'secondary_label', 'tertiary_label', 'quaternary_label', 'quinary_label',
];

/**
 * Below this width (pixels) the page is laid out for phones: a table shows the dimensions of a row
 * in one column, joined as the chart joins them.
 */
export const NARROW_WIDTH = 600;

/**
 * The page's one-column layout (phones and tablets, the stylesheet's breakpoint): there a bar's
 * label gets a line of its own above its bar or group of bars, so labels of several dimensions
 * show whole instead of cut beside the bars.
 */
export const NARROW_PAGE_QUERY = '(max-width: 960px)';

/**
 * Small laptops and tablets in landscape: beside the setup column the result would be narrower
 * than NARROW_WIDTH, so the setup starts folded there.
 */
export const MID_PAGE_QUERY = '(min-width: 961px) and (max-width: 1250px)';

/** Phones: the result's header has room for one line of controls less. */
export const PHONE_PAGE_QUERY = '(max-width: 600px)';

/** how the chart and a narrow table join the values of a row's dimensions */
export const LABEL_JOIN = ' · ';

/** The label columns of a table with that many row dimensions. */
export function labelColumns(dimensionCount: number): string[] {
  return LABEL_COLUMNS.slice(0, Math.max(1, Math.min(dimensionCount, LABEL_COLUMNS.length)));
}

/** The row metadata of the stored value behind each label column (Explorer::toDataTable). */
export const STORED_VALUES = [
  'fwde_value', 'fwde_value2', 'fwde_value3', 'fwde_value4', 'fwde_value5',
];

/** the heading of each dimension group in the dimension lists */
export const GROUP_KEYS: Record<string, string> = {
  acquisition: 'FeinwerkDataExploration_GroupAcquisition',
  visitor: 'FeinwerkDataExploration_GroupVisitor',
  technology: 'FeinwerkDataExploration_GroupTechnology',
  time: 'FeinwerkDataExploration_GroupTime',
  visit: 'FeinwerkDataExploration_GroupVisit',
  behaviour: 'FeinwerkDataExploration_GroupBehaviour',
  custom: 'FeinwerkDataExploration_GroupCustom',
};
