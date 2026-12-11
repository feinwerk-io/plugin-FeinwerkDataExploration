/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { dailySumOffer, withDailySum } from '../src/dailySum';

const catalog = [
  { id: 'nb_visits', name: 'Visits' },
  { id: 'nb_uniq_visitors', name: 'Unique visitors' },
  { id: 'sum_daily_nb_uniq_visitors', name: 'Unique visitors (daily sum)' },
  { id: 'nb_actions', name: 'Actions' },
];

// unique visitors cannot be added up across days, so a saved report leaves them out of long periods;
// the save panel offers the daily sum, which adds up
describe('the daily sum offered next to unique visitors', () => {
  it('is offered with both names while unique visitors are chosen without it', () => {
    expect(dailySumOffer(['nb_visits', 'nb_uniq_visitors'], catalog)).toEqual({
      name: 'Unique visitors (daily sum)', replaces: 'Unique visitors',
    });
  });

  it('is not offered without unique visitors, when it is there, or without room for a metric', () => {
    expect(dailySumOffer(['nb_visits'], catalog)).toBeNull();
    expect(dailySumOffer(['nb_uniq_visitors', 'sum_daily_nb_uniq_visitors'], catalog)).toBeNull();
    const ten = ['nb_uniq_visitors', ...Array.from({ length: 9 }, (v, i) => `m${i}`)];
    expect(dailySumOffer(ten, catalog)).toBeNull();
  });

  it('is not offered where the page refuses the daily sum (e.g. the pivot cells)', () => {
    const refused = { sum_daily_nb_uniq_visitors: 'FeinwerkDataExploration_ReasonPivotCells' };
    expect(dailySumOffer(['nb_uniq_visitors'], catalog, { reasons: refused })).toBeNull();
    const allowed = { sum_daily_nb_uniq_visitors: null };
    expect(dailySumOffer(['nb_uniq_visitors'], catalog, { reasons: allowed })).not.toBeNull();
  });

  it('uses the names the table shows under an action dimension', () => {
    const scoped = catalog.map((m) => ({ ...m, nameInActionScope: `${m.name} with this action` }));
    expect(dailySumOffer(['nb_uniq_visitors'], scoped, { actionScope: true })).toEqual({
      name: 'Unique visitors (daily sum) with this action',
      replaces: 'Unique visitors with this action',
    });
    expect(dailySumOffer(['nb_uniq_visitors'], scoped)).toEqual({
      name: 'Unique visitors (daily sum)', replaces: 'Unique visitors',
    });
  });

  it('is not offered where the catalogue has no daily sum', () => {
    expect(dailySumOffer(['nb_uniq_visitors'], catalog.filter((m) => !m.id.startsWith('sum_daily')))).toBeNull();
  });

  it('is added right after unique visitors', () => {
    expect(withDailySum(['nb_visits', 'nb_uniq_visitors', 'nb_actions']))
      .toEqual(['nb_visits', 'nb_uniq_visitors', 'sum_daily_nb_uniq_visitors', 'nb_actions']);
    expect(withDailySum(['nb_uniq_visitors', 'sum_daily_nb_uniq_visitors']))
      .toEqual(['nb_uniq_visitors', 'sum_daily_nb_uniq_visitors']);
  });
});
