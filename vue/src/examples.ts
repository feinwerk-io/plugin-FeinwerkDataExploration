/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { Catalog, ExplorationState } from './types';

/** the part of the page's setup an example decides; the row limit stays the user's */
export type ExampleSetup = Pick<
  ExplorationState,
  'dimensions'|'metrics'|'pivot'|'filters'|'match'|'groupMatch'|'sort'|'sortOrder'|'view'
    |'chartMetric'|'chartType'
>;

export interface Example {
  /** translation key of its name (without the plugin's prefix) */
  key: string;
  setup: ExampleSetup;
}

/** what an example names itself; the rest of its setup is the page's default */
interface Question extends Partial<ExampleSetup> {
  key: string;
  dimensions: string[];
  metrics: string[];
}

/** at most this many goals side by side, so the table still fits */
const MAX_GOALS = 4;

/** only the rows with a value in this column (no pages without events, visits without campaign) */
const only = (target: string) => ({
  filters: [{
    target, operator: 'notEmpty' as const, value: '', group: 0,
  }],
  groupMatch: ['all' as const],
});

/**
 * Questions Matomo's own reports do not answer, as complete setups of the page: those the website
 * has the dimensions and metrics for. While comparing the page shows no pivot, so the devices are a
 * second row dimension then.
 */
export function examples(catalog: Catalog, comparing = false): Example[] {
  const goals = catalog.metrics.map((metric) => metric.id)
    .filter((id) => /^goal_(\d+|ecommerceOrder)_nb_conversions$/.test(id)).slice(0, MAX_GOALS);
  const setups: Question[] = [
    {
      key: 'ExampleChannelsByDevice',
      ...(comparing ? { dimensions: ['channelType', 'deviceType'] }
        : { dimensions: ['channelType'], pivot: 'deviceType' }),
      metrics: ['nb_visits'],
    },
    {
      key: 'ExampleEntryPagesByChannel',
      dimensions: ['entryPageUrl', 'channelType'],
      metrics: ['nb_visits', 'bounce_rate'],
    },
    {
      key: 'ExampleEventsPerPage',
      dimensions: ['pageUrl', 'eventCategory'],
      metrics: ['nb_events', 'nb_visits'],
      ...only('secondary_label'),
    },
    {
      key: 'ExampleCampaignsByGoals',
      dimensions: ['campaignName'],
      metrics: goals.length ? ['nb_visits', ...goals] : [],
      ...only('label'),
    },
  ];
  const known = new Set([...catalog.dimensions, ...catalog.metrics].map((entry) => entry.id));
  return setups
    .filter(({ dimensions, metrics, pivot }) => metrics.length > 0
      && [...dimensions, ...metrics, ...(pivot ? [pivot] : [])].every((id) => known.has(id)))
    .map(({ key, ...setup }) => ({
      key,
      setup: {
        pivot: null,
        filters: [],
        match: 'all',
        groupMatch: [],
        sort: setup.metrics[0],
        sortOrder: 'desc',
        view: null,
        chartMetric: null,
        chartType: null,
        ...setup,
      },
    }));
}

/** whether the page shows this example: the same question, sorted and cut as the user likes */
export function isShown(setup: ExampleSetup, state: ExplorationState): boolean {
  const question = (from: ExampleSetup) => JSON.stringify([
    from.dimensions, from.metrics, from.pivot,
    from.filters.map(({ target, operator, value }) => [target, operator, value]),
  ]);
  return question(setup) === question(state);
}
