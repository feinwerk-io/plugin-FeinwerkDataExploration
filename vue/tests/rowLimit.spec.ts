/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { mount } from '@vue/test-utils';
import RowLimit from '../src/RowLimit.vue';

// Matomo 5 runs the specs with Jest; CoreHome is Matomo's UMD global, so the mock is virtual
jest.mock('CoreHome', () => ({ translate: (key: string) => key }), { virtual: true });

// the row limit at the foot of the table (and under a chart alone), as Matomo's report footer has it
describe('row limit', () => {
  it('offers the limits up to the instance maximum and says which one is set', () => {
    const limit = mount(RowLimit, { props: { limit: 100, maxRows: 500 } });
    expect(limit.find('label').text()).toContain('FeinwerkDataExploration_Rows');
    const values = limit.findAll('option').map((option) => option.attributes('value'));
    expect(values.length).toBeGreaterThan(1);
    expect(values.every((value) => Number(value) <= 500)).toBe(true);
    expect((limit.find('select').element as HTMLSelectElement).value).toBe('100');
  });

  it('emits the chosen limit as a number', async () => {
    const limit = mount(RowLimit, { props: { limit: 100, maxRows: 1000 } });
    await limit.find('select').setValue('500');
    expect(limit.emitted('limit')).toEqual([[500]]);
  });
});
