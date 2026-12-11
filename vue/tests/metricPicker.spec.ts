/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { mount } from '@vue/test-utils';
import MetricPicker from '../src/MetricPicker.vue';
import { parseState } from '../src/state';
import { Catalog } from '../src/types';
import { CATALOG, GOAL_CATALOG, LIMITS } from './fixtures';

// Matomo 5 runs the specs with Jest; CoreHome is Matomo's UMD global, so the mock is virtual
jest.mock('CoreHome', () => ({
  translate: (key: string, ...params: unknown[]) => (params.length ? `${key}(${params.join(',')})` : key),
  SearchInput: {
    name: 'SearchInput',
    props: ['modelValue', 'placeholder', 'showClear'],
    emits: ['update:modelValue'],
    template: '<input class="search-input" :value="modelValue" />',
  },
}), { virtual: true });

// Jest's .vue shim exports the component only: the fields this spec reads
interface ListItem {
  key: string;
  label: string;
  group: string;
  reason?: string|null;
  note?: string;
}

function picker(catalog: Catalog, metrics = 'nb_visits') {
  return mount(MetricPicker, {
    props: {
      catalog,
      state: parseState({ fwdeDims: 'browser', fwdeMetrics: metrics }, catalog, LIMITS),
      actionScope: false,
    },
  });
}

function items(catalog: Catalog): ListItem[] {
  return (picker(catalog).vm as unknown as { items: ListItem[] }).items;
}

describe('metric picker (more metrics)', () => {
  it('lists visits, all goals, each goal, e-commerce, then the actions', () => {
    const groups = items(GOAL_CATALOG).map((i) => i.group)
      .filter((group, i, all) => all.indexOf(group) === i);
    expect(groups).toEqual([
      'FeinwerkDataExploration_MetricGroupVisits',
      'FeinwerkDataExploration_MetricGroupGoals',
      'FeinwerkDataExploration_MetricGroupGoal(Newsletter)',
      'FeinwerkDataExploration_MetricGroupGoal(Q&A: Leads)',
      'Goals_Ecommerce',
      'FeinwerkDataExploration_MetricGroupActions',
    ]);
  });

  it('names a goal\'s metrics by their column under the goal, the all-goals ones say so', () => {
    const byKey = Object.fromEntries(items(GOAL_CATALOG).map((i) => [i.key, i]));
    expect(byKey.goal_5_revenue.label).toBe('Revenue');
    expect(byKey.goal_5_conversion_rate.label).toBe('Conversion rate');
    expect(byKey.nb_conversions.label).toBe('FeinwerkDataExploration_MetricAllGoals(Conversions)');
    expect(byKey.conversion_rate.label)
      .toBe('FeinwerkDataExploration_MetricAllGoals(Conversion rate)');
    expect(byKey.nb_visits.label).toBe('Visits');
    expect(byKey.goal_ecommerceOrder_revenue.label).toBe('Order revenue');
  });

  it('finds a goal\'s metrics by the goal\'s name', async () => {
    const wrapper = picker(GOAL_CATALOG);
    await wrapper.findComponent({ name: 'SearchInput' }).vm.$emit('update:modelValue', 'q&a');
    const shown = wrapper.findAll('.fwde-list__group-name').map((h) => h.text());
    expect(shown).toEqual(['FeinwerkDataExploration_MetricGroupGoal(Q&A: Leads)']);
    // review focus 2: the name as plain text, "&" and ":" included
    expect(wrapper.text()).toContain('Q&A: Leads');
  });

  it('has no goal selector any more', () => {
    expect(picker(GOAL_CATALOG, 'nb_conversions').find('select').exists()).toBe(false);
  });

  it('keeps a website without goals as before', () => {
    const groups = items(CATALOG).map((i) => i.group)
      .filter((group, i, all) => all.indexOf(group) === i);
    expect(groups).toEqual([
      'FeinwerkDataExploration_MetricGroupVisits',
      'FeinwerkDataExploration_MetricGroupGoals',
      'FeinwerkDataExploration_MetricGroupActions',
    ]);
  });
});

// the archived result leaves out metrics it cannot add up: the list says so where they stay chosen
describe('metric picker under an archived result', () => {
  function archivedPicker(leftOut: string[]) {
    return mount(MetricPicker, {
      props: {
        catalog: CATALOG,
        state: parseState({ fwdeDims: 'browser', fwdeMetrics: 'nb_visits,nb_actions' }, CATALOG, LIMITS),
        actionScope: false,
        leftOut,
      },
    });
  }

  it('marks a chosen metric the result leaves out, which stays choosable', () => {
    const wrapper = archivedPicker(['nb_actions']);
    const list = (wrapper.vm as unknown as { items: ListItem[] }).items;
    const actions = list.find((i) => i.key === 'nb_actions');
    expect(actions?.note).toBe('FeinwerkDataExploration_ArchivedLeftOutMetric');
    expect(actions?.reason).toBeNull();
    expect(list.find((i) => i.key === 'nb_visits')?.note).toBeUndefined();
    const input = wrapper.find('input[data-key="nb_actions"]');
    expect((input.element as HTMLInputElement).disabled).toBe(false);
    expect(input.element.closest('label')?.textContent).toContain('FeinwerkDataExploration_ArchivedLeftOutMetric');
    expect(input.element.closest('label')?.getAttribute('title')).toContain('FeinwerkDataExploration_ArchivedLeftOutMetric');
  });

  it('marks nothing outside an archived result', () => {
    const list = (archivedPicker([]).vm as unknown as { items: ListItem[] }).items;
    expect(list.every((i) => i.note === undefined)).toBe(true);
  });
});
