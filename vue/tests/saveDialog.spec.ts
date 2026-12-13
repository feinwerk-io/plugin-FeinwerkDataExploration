/*!
 * Matomo - free/libre analytics platform
 * @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
 */
import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import SaveDialog from '../src/SaveDialog.vue';

// Matomo 5 runs the specs with Jest; CoreHome is Matomo's UMD global, so the mock is virtual
jest.mock('CoreHome', () => ({
  translate: (key: string) => key,
}), { virtual: true });

const mounted: Array<{ unmount: () => void }> = [];

function dialog(props: Record<string, unknown> = {}) {
  const wrapper = mount(SaveDialog, {
    props: { suggestedName: 'Browser', canShare: true, ...props },
    attachTo: document.body,
  });
  mounted.push(wrapper);
  return wrapper;
}

const panel = () => document.querySelector<HTMLElement>('section.fwde-sidepanel');
const name = () => document.querySelector<HTMLInputElement>('#fwde-savedialog-name');
const settle = async () => {
  await nextTick();
  await nextTick();
};

describe('saving in the side panel', () => {
  afterEach(() => {
    mounted.splice(0).forEach((wrapper) => wrapper.unmount());
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  it('opens the save panel from the Save button with the name selected', async () => {
    const wrapper = dialog();
    expect(panel()).toBeNull();
    await wrapper.find('.fwde-savedialog__toggle').trigger('click');
    await settle();
    expect(panel()?.querySelector('h2')?.textContent).toBe('FeinwerkDataExploration_SaveExploration');
    expect(panel()?.classList.contains('fwde-page')).toBe(true);
    expect(name()?.value).toBe('Browser');
    expect(document.activeElement).toBe(name());
    expect([name()?.selectionStart, name()?.selectionEnd]).toEqual([0, 7]);
    expect(panel()?.querySelector('.fwde-sidepanel__footer .fwde-savedialog__new')).not.toBeNull();
  });

  it('Cancel and Escape close it and the focus is back on Save', async () => {
    const wrapper = dialog();
    const toggle = wrapper.find('.fwde-savedialog__toggle');
    await toggle.trigger('click');
    await settle();
    (panel()?.querySelector('.fwde-savedialog__cancel') as HTMLElement).click();
    await settle();
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(toggle.element);

    await toggle.trigger('click');
    await settle();
    panel()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await settle();
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(toggle.element);
  });

  it('Delete moves the focus to the safe Cancel of its confirmation, and Cancel back to Delete', async () => {
    const current = {
      id: 1, name: 'Mine', shared: false, owner: 'anna', canEdit: true, canDelete: true, kind: 'table',
      updated: '2026-11-21 10:00:00', state: {}, segment: '',
    };
    const wrapper = dialog({ current });
    await wrapper.find('.fwde-savedialog__toggle').trigger('click');
    await settle();
    (panel()?.querySelector('.fwde-savedialog__deleteask') as HTMLElement).click();
    await settle();
    // Enter on the confirmation never deletes by accident: Cancel comes first and has the focus
    expect(document.activeElement).toBe(panel()?.querySelector('.fwde-savedialog__deleteno'));
    const confirm = Array.from(panel()?.querySelectorAll('.fwde-savedialog__deleteno, .fwde-savedialog__deleteyes') || []);
    expect(confirm.map((b) => (b as HTMLElement).className.includes('deleteno'))).toEqual([true, false]);
    // it says where else the exploration disappears
    expect(panel()?.querySelector('.fwde-savedialog__delete')?.textContent)
      .toContain('FeinwerkDataExploration_DeleteAlsoRemoves');
    (panel()?.querySelector('.fwde-savedialog__deleteno') as HTMLElement).click();
    await settle();
    expect(document.activeElement).toBe(panel()?.querySelector('.fwde-savedialog__deleteask'));
  });

  // saved reports: where the exploration shows in Matomo's menu
  it('offers the menu place and sends it with the save', async () => {
    const wrapper = dialog({
      menuSections: [
        { id: 'Goals_Goals', name: 'Goals' },
        { id: 'FeinwerkDataExploration_Explorations', name: 'Explorations' },
      ],
    });
    await wrapper.find('.fwde-savedialog__toggle').trigger('click');
    await settle();
    const select = panel()?.querySelector('select.fwde-savedialog__menu') as HTMLSelectElement;
    expect(Array.from(select.options).map((o) => [o.value, o.textContent])).toEqual([
      ['', 'FeinwerkDataExploration_MenuNone'], ['Goals_Goals', 'Goals'],
      ['FeinwerkDataExploration_Explorations', 'Explorations'],
    ]);
    expect(select.value).toBe('FeinwerkDataExploration_Explorations');
    select.value = 'Goals_Goals';
    select.dispatchEvent(new Event('change'));
    (panel()?.querySelector('.fwde-savedialog__new') as HTMLElement).click();
    await settle();
    expect(wrapper.emitted('save')).toEqual([[{
      name: 'Browser', shared: false, asNew: true, menu: 'Goals_Goals', description: '',
    }]]);
  });

  it('saving emits once and a finished save closes the panel', async () => {
    const wrapper = dialog();
    await wrapper.find('.fwde-savedialog__toggle').trigger('click');
    await settle();
    const input = name() as HTMLInputElement;
    input.value = 'Browsers by device';
    input.dispatchEvent(new Event('input'));
    (panel()?.querySelector('.fwde-savedialog__new') as HTMLElement).click();
    await settle();
    // no menu sections (the funnel page): never a menu place
    expect(wrapper.emitted('save')).toEqual([[{
      name: 'Browsers by device', shared: false, asNew: true, menu: '', description: '',
    }]]);
    await wrapper.setProps({ busy: true });
    await wrapper.setProps({ busy: false });
    await settle();
    expect(panel()).toBeNull();
  });
});

// archived saved explorations: a change that starts the history again says so before saving
describe('the save panel and an archived history', () => {
  it('warns when a change cannot keep the history, only when changing a saved one', async () => {
    const current = {
      id: 4, name: 'Pages', shared: true, owner: 'anna', canEdit: true, canDelete: true, kind: 'table' as const,
      updated: '2026-11-19 08:30:00', state: {}, segment: '', archived: true,
    };
    const changing = mount(SaveDialog, {
      props: { current, suggestedName: 'Pages', historyLostFrom: '2026-05-01' },
      attachTo: document.body,
    });
    await changing.find('.fwde-savedialog__toggle').trigger('click');
    await changing.vm.$nextTick();
    const warning = document.querySelector('.fwde-savedialog__history');
    expect(warning?.textContent).toContain('FeinwerkDataExploration_ArchiveHistoryLost');
    changing.unmount();

    const quiet = mount(SaveDialog, { props: { current, suggestedName: 'Pages', historyLostFrom: '' }, attachTo: document.body });
    await quiet.find('.fwde-savedialog__toggle').trigger('click');
    await quiet.vm.$nextTick();
    expect(document.querySelector('.fwde-savedialog__history')).toBeNull();
    quiet.unmount();
  });

  // the note is a warning above the buttons, and Enter keeps the history
  it('keeps the history by default while the note shows', async () => {
    const current = {
      id: 4, name: 'Pages', shared: true, owner: 'anna', canEdit: true, canDelete: true, kind: 'table' as const,
      updated: '2026-11-19 08:30:00', state: {}, segment: '', archived: true,
    };
    const wrapper = mount(SaveDialog, {
      props: { current, suggestedName: 'Pages', historyLostFrom: 'May 26, 2026' },
      attachTo: document.body,
    });
    await wrapper.find('.fwde-savedialog__toggle').trigger('click');
    await wrapper.vm.$nextTick();
    await wrapper.vm.$nextTick();
    const form = document.querySelector('#fwde-savedialog-form') as HTMLFormElement;
    const note = document.querySelector('.fwde-savedialog__history') as HTMLElement;
    expect(note.classList.contains('alert')).toBe(true);
    expect(note.classList.contains('alert-warning')).toBe(true);
    expect(form.lastElementChild).toBe(note);
    const asNew = document.querySelector('.fwde-savedialog__asnew') as HTMLButtonElement;
    const changes = document.querySelector('.fwde-savedialog__changes') as HTMLButtonElement;
    // one filled button, every other footer button Matomo's outlined one
    expect([asNew.type, asNew.classList.contains('btn'), asNew.classList.contains('btn-outline')]).toEqual(['submit', true, false]);
    expect([changes.type, changes.classList.contains('btn'), changes.classList.contains('btn-outline')])
      .toEqual(['button', true, true]);
    expect(document.querySelector('.fwde-savedialog__cancel')?.className).toContain('btn btn-outline');
    form.dispatchEvent(new Event('submit', { cancelable: true }));
    changes.click();
    expect((wrapper.emitted('save') || []).map((args) => (args[0] as { asNew: boolean }).asNew)).toEqual([true, false]);
    wrapper.unmount();
  });
});

// one filled footer button, the plugin's primary button (text contrast of at least 4.5:1); outlined ones never are
describe('the primary button of the save panel', () => {
  afterEach(() => {
    mounted.splice(0).forEach((wrapper) => wrapper.unmount());
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  const current = {
    id: 4, name: 'Pages', shared: true, owner: 'anna', canEdit: true, canDelete: true, kind: 'table' as const,
    updated: '2026-11-19 08:30:00', state: {}, segment: '', archived: true,
  };

  it.each([
    ['a new exploration', null, '', '.fwde-savedialog__new'],
    ['an opened exploration', current, '', '.fwde-savedialog__changes'],
    ['an opened exploration with the history note', current, 'May 26, 2026', '.fwde-savedialog__asnew'],
  ])('%s has one primary button', async (_, opened, historyLostFrom, primary) => {
    const wrapper = dialog({ current: opened, historyLostFrom });
    await wrapper.find('.fwde-savedialog__toggle').trigger('click');
    await settle();
    const buttons = Array.from(document.querySelectorAll<HTMLElement>('section.fwde-sidepanel .btn'));
    const filled = buttons.filter((button) => !button.classList.contains('btn-outline'));
    expect(filled.map((button) => button.matches(`${primary}.fwde-primary`))).toEqual([true]);
    expect(buttons.filter((button) => button.matches('.btn-outline.fwde-primary'))).toEqual([]);
  });
});

// a report with a menu place and unique visitors leaves them out of long periods: the panel offers
// the daily sum, which the page adds to the exploration at once (the panel stays open)
describe('the daily sum in the save panel', () => {
  afterEach(() => {
    mounted.splice(0).forEach((wrapper) => wrapper.unmount());
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  const offer = { name: 'Unique visitors (daily sum)', replaces: 'Unique visitors' };
  const props = {
    dailySum: offer,
    metrics: [{ id: 'nb_uniq_visitors', name: 'Unique visitors' }],
    menuSections: [{ id: 'Goals_Goals', name: 'Goals' }],
  };
  const hint = () => document.querySelector<HTMLElement>('.fwde-savedialog__dailysum');

  it('is offered while it has a menu place, and asks the page to add it', async () => {
    const wrapper = dialog(props);
    await wrapper.find('.fwde-savedialog__toggle').trigger('click');
    await settle();
    // a new exploration starts with a place in the menu
    expect(hint()?.textContent).toContain('FeinwerkDataExploration_SaveDailySumHint');
    const menu = document.querySelector<HTMLSelectElement>('#fwde-savedialog-menu') as HTMLSelectElement;
    menu.value = '';
    menu.dispatchEvent(new Event('change'));
    await settle();
    expect(hint()).toBeNull();
    menu.value = 'Goals_Goals';
    menu.dispatchEvent(new Event('change'));
    await settle();
    expect(hint()?.textContent).toContain('FeinwerkDataExploration_SaveDailySumHint');
    const add = hint()?.querySelector('button.fwde-savedialog__dailysum-add') as HTMLElement;
    add.focus();
    add.click();
    await settle();
    expect(wrapper.emitted('add-daily-sum')).toEqual([[]]);
    expect(panel()).not.toBeNull();
    // the offer goes once the daily sum is chosen: the focus stays in the panel, on the name
    expect(document.activeElement).toBe(document.querySelector('#fwde-savedialog-name'));
  });

  it('is not offered for a KPI card or without an offer', async () => {
    const card = dialog({ ...props, current: null });
    await card.find('.fwde-savedialog__toggle').trigger('click');
    await settle();
    const menu = document.querySelector<HTMLSelectElement>('#fwde-savedialog-menu') as HTMLSelectElement;
    menu.value = 'Goals_Goals';
    menu.dispatchEvent(new Event('change'));
    await settle();
    expect(hint()).not.toBeNull();
    Array.from(document.querySelectorAll<HTMLElement>('.fwde-savedialog__kind .fwde-segmented__option'))
      .find((o) => o.textContent?.includes('FeinwerkDataExploration_SaveAsKpiCard'))?.click();
    await settle();
    expect(hint()).toBeNull();
    card.unmount();
    mounted.splice(0);
    const none = dialog({ ...props, dailySum: null });
    await none.find('.fwde-savedialog__toggle').trigger('click');
    await settle();
    const menu2 = document.querySelector<HTMLSelectElement>('#fwde-savedialog-menu') as HTMLSelectElement;
    menu2.value = 'Goals_Goals';
    menu2.dispatchEvent(new Event('change'));
    await settle();
    expect(hint()).toBeNull();
  });
});

// a description per saved exploration, plain text of at most 500 characters
describe('the description in the save panel', () => {
  afterEach(() => {
    mounted.splice(0).forEach((wrapper) => wrapper.unmount());
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  const field = () => document.querySelector<HTMLTextAreaElement>('#fwde-savedialog-description');

  it('starts with the open exploration\'s description and saves the edited one', async () => {
    const current = {
      id: 3,
      name: 'Campaign pages',
      shared: false,
      owner: 'anna',
      canEdit: true,
      canDelete: true,
      kind: 'table',
      updated: '2026-11-19 08:30:00',
      state: { fwdeDims: 'browser', fwdeDescription: 'Spring campaign' },
      segment: '',
    };
    const wrapper = dialog({ current });
    await wrapper.find('.fwde-savedialog__toggle').trigger('click');
    await settle();
    expect(field()?.value).toBe('Spring campaign');
    expect(field()?.getAttribute('maxlength')).toBe('500');
    expect(document.querySelector(`label[for="fwde-savedialog-description"]`)?.textContent)
      .toContain('FeinwerkDataExploration_SavedDescription');
    field()!.value = 'Spring campaign, landing pages';
    field()!.dispatchEvent(new Event('input'));
    await settle();
    // an own exploration: Save changes
    (panel()?.querySelector('.fwde-savedialog__changes') as HTMLElement).click();
    await settle();
    expect((wrapper.emitted('save') as unknown[][])[0][0]).toMatchObject({
      description: 'Spring campaign, landing pages',
    });
  });

  it('is empty for a new exploration', async () => {
    const wrapper = dialog();
    await wrapper.find('.fwde-savedialog__toggle').trigger('click');
    await settle();
    expect(field()?.value).toBe('');
  });
});

// archiving for the website's pre-processed segments too: an admin's choice, its work named
describe('the choice to archive an exploration for segments', () => {
  afterEach(() => {
    mounted.splice(0).forEach((wrapper) => wrapper.unmount());
    while (document.body.firstChild) {
      document.body.removeChild(document.body.firstChild);
    }
  });

  const box = () => document.querySelector<HTMLInputElement>('#fwde-savedialog-segments');
  const part = () => document.querySelector<HTMLElement>('.fwde-savedialog__segments');
  const choice = (more: Record<string, unknown> = {}) => ({
    offered: true, canChoose: true, count: 4, names: ['Mobile', 'Returning', 'Buyers'], ...more,
  });
  const mine = (more: Record<string, unknown> = {}) => ({
    id: 3, name: 'Mine', shared: false, owner: 'anna', canEdit: true, canDelete: true, kind: 'table',
    updated: '', state: { fwdeDims: 'browser' }, segment: '', ...more,
  });
  const open = async (props: Record<string, unknown>) => {
    const wrapper = dialog(props);
    await wrapper.find('.fwde-savedialog__toggle').trigger('click');
    await settle();
    return wrapper;
  };
  const click = async (selector: string) => {
    (document.querySelector(selector) as HTMLElement).click();
    await settle();
  };

  it('starts off, names the segments and saves the choice', async () => {
    const wrapper = await open({ segmentChoice: choice() });
    expect(box()?.checked).toBe(false);
    expect(box()?.disabled).toBe(false);
    expect(part()?.textContent).toContain('FeinwerkDataExploration_ArchiveSegmentsWork');
    await click('#fwde-savedialog-segments');
    await click('.fwde-savedialog__new');
    expect((wrapper.emitted('save') as unknown[][])[0][0]).toMatchObject({ archiveSegments: true });
  });

  it('shows a saved choice and takes it back', async () => {
    const wrapper = await open({ segmentChoice: choice(), current: mine({ archiveSegments: true }) });
    expect(box()?.checked).toBe(true);
    await click('#fwde-savedialog-segments');
    await click('.fwde-savedialog__changes');
    expect((wrapper.emitted('save') as Record<string, unknown>[][])[0][0].archiveSegments).toBeUndefined();
  });

  it('is off for an exploration Matomo does not archive, with the reason', async () => {
    await open({ segmentChoice: choice(), archivable: false });
    expect(box()?.disabled).toBe(true);
    expect(part()?.textContent).toContain('FeinwerkDataExploration_ArchiveSegmentsNotArchived');
  });

  it('says why it is off without pre-processed segments', async () => {
    await open({ segmentChoice: choice({ count: 0, names: [] }) });
    expect(box()?.disabled).toBe(true);
    expect(part()?.textContent).toContain('FeinwerkDataExploration_ArchiveSegmentsNone');
  });

  it('tells others about the choice, keeps it on their changes and off their copies', async () => {
    const wrapper = await open({ segmentChoice: choice({ canChoose: false }), current: mine({ archiveSegments: true }) });
    expect(box()).toBeNull();
    expect(part()?.textContent).toContain('FeinwerkDataExploration_ArchiveSegmentsChosen');
    await click('.fwde-savedialog__changes');
    await click('.fwde-savedialog__asnew');
    const events = wrapper.emitted('save') as Record<string, unknown>[][];
    expect(events[0][0].archiveSegments).toBe(true);
    expect(events[1][0].archiveSegments).toBeUndefined();
  });

  it('tells others nothing about the choice of an exploration that is not archived', async () => {
    await open({ segmentChoice: choice({ canChoose: false }), archivable: false, current: mine({ archiveSegments: true }) });
    expect(part()).toBeNull();
  });

  it('is no choice where the instance decides: a stored one stays, a copy starts without', async () => {
    const wrapper = await open({ segmentChoice: choice({ offered: false }), current: mine({ archiveSegments: true }) });
    expect(part()).toBeNull();
    await click('.fwde-savedialog__changes');
    await click('.fwde-savedialog__asnew');
    const events = wrapper.emitted('save') as Record<string, unknown>[][];
    expect(events[0][0].archiveSegments).toBe(true);
    expect(events[1][0].archiveSegments).toBeUndefined();
  });

  it('shows an admin the choice of a colleague\'s exploration, which the copy takes over', async () => {
    const wrapper = await open({ segmentChoice: choice(), current: mine({ owner: 'bert', canEdit: false, archiveSegments: true }) });
    expect(box()?.checked).toBe(true);
    await click('.fwde-savedialog__new');
    expect((wrapper.emitted('save') as Record<string, unknown>[][])[0][0].archiveSegments).toBe(true);
  });

  it('can be taken back and chosen again without pre-processed segments', async () => {
    await open({ segmentChoice: choice({ count: 0, names: [] }), current: mine({ archiveSegments: true }) });
    await click('#fwde-savedialog-segments');
    expect(box()?.checked).toBe(false);
    expect(box()?.disabled).toBe(false);
    await click('#fwde-savedialog-segments');
    expect(box()?.checked).toBe(true);
  });

  it('is gone while a KPI card is saved', async () => {
    await open({ segmentChoice: choice(), metrics: [{ id: 'nb_visits', name: 'Visits' }], current: mine({ kind: 'kpi', state: { fwdeKind: 'kpi' } }) });
    expect(part()).toBeNull();
  });
});
