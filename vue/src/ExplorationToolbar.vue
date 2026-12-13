<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->

<template>
  <div class="fwde-toolbar">
    <SegmentedSwitch
      v-if="state"
      class="fwde-toolbar__view"
      :options="viewSwitch"
      :model-value="view"
      :label="translate('FeinwerkDataExploration_View')"
      @update:model-value="$emit('view', $event)"
    />
    <div
      v-if="canExport && !phone"
      ref="exportMenu"
      class="fwde-menu"
    >
      <button
        type="button"
        class="fwde-button"
        aria-haspopup="true"
        :aria-expanded="exportOpen ? 'true' : 'false'"
        @click="exportOpen = !exportOpen"
      >
        <span
          class="icon-export"
          aria-hidden="true"
        />
        {{ translate('General_Export') }}
        <span
          class="icon-chevron-down"
          aria-hidden="true"
        />
      </button>
      <ul
        v-if="exportOpen"
        class="fwde-menu__list"
      >
        <li
          v-for="format in formats"
          :key="format"
        >
          <a
            class="fwde-menu__item"
            :href="exportHref(format)"
            target="_blank"
            rel="noreferrer noopener"
            @click="exportOpen = false"
          >{{ translate('FeinwerkDataExploration_ExportAs', format) }}</a>
        </li>
      </ul>
    </div>
    <!-- the page's own actions (Save) and the ⋮ menu: one group, so they wrap together -->
    <div class="fwde-toolbar__end">
      <slot />
      <!-- the ⋮ menu of the result, last as on Matomo's report card: "Copy link" -->
      <div
        ref="copyBox"
        class="fwde-copybox"
      >
        <button
          type="button"
          class="fwde-icon-button fwde-toolbar__more"
          aria-haspopup="true"
          :aria-expanded="moreOpen ? 'true' : 'false'"
          :aria-label="moreText"
          @click="toggleMore"
        >
          <span
            :class="copied ? 'icon-ok' : 'icon-more-verti'"
            aria-hidden="true"
          />
        </button>
        <ul
          v-if="moreOpen"
          class="fwde-menu__list"
        >
          <!-- a phone: Export here instead of a button of its own -->
          <template v-if="phone && canExport">
            <li
              v-for="format in formats"
              :key="format"
            >
              <a
                class="fwde-menu__item"
                :href="exportHref(format)"
                target="_blank"
                rel="noreferrer noopener"
                @click="moreOpen = false"
              >
                <span
                  class="icon-export"
                  aria-hidden="true"
                />
                {{ translate('FeinwerkDataExploration_ExportAs', format) }}
              </a>
            </li>
          </template>
          <li>
            <button
              type="button"
              class="fwde-menu__item fwde-toolbar__copy"
              @click="copyLink"
            >
              <span
                class="icon-content-copy"
                aria-hidden="true"
              />
              {{ translate('FeinwerkDataExploration_CopyLink') }}
            </button>
          </li>
        </ul>
        <!-- the browser refused to copy (no clipboard over http, a denied permission):
             the link to copy by hand -->
        <div
          v-if="manualLink"
          class="fwde-menu__list fwde-copylink"
        >
          <label class="fwde-copylink__label">
            <span>{{ translate('FeinwerkDataExploration_CopyLinkByHand') }}</span>
            <input
              ref="manualInput"
              class="browser-default fwde-input"
              type="text"
              readonly
              :value="manualLink"
              @focus="selectAll"
              @keydown.escape.stop="closeManual"
            />
          </label>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import { ChartView, ExplorationState } from './types';
import { exportUrl } from './exportLink';
import SegmentedSwitch from './SegmentedSwitch.vue';
import { PHONE_PAGE_QUERY } from './labels';
import { matchesMedia, watchMedia } from './mediaQuery';

export default defineComponent({
  components: { SegmentedSwitch },
  props: {
    /** the free-form table; null for pages without view switch (funnel) */
    state: { type: Object as PropType<ExplorationState|null>, default: null },
    view: { type: String as PropType<ChartView>, default: 'table' },
    canChart: { type: Boolean, default: false },
    /** the export link of a page without state (funnel) */
    exportUrlFor: {
      type: Function as PropType<(format: 'CSV'|'TSV') => string>,
      default: undefined,
    },
  },
  emits: ['view'],
  data() {
    return {
      copied: false,
      /** the link shown for copying by hand when the browser refuses ('' = hidden) */
      manualLink: '',
      timer: 0,
      exportOpen: false,
      moreOpen: false,
      formats: ['CSV', 'TSV'] as ('CSV'|'TSV')[],
      /** a phone: Export is in the ⋮ menu */
      phone: matchesMedia(PHONE_PAGE_QUERY),
      stopWatching: () => undefined as void,
    };
  },
  mounted() {
    this.stopWatching = watchMedia(PHONE_PAGE_QUERY, (matches) => { this.phone = matches; });
    document.addEventListener('click', this.onDocumentClick);
    document.addEventListener('keydown', this.onKeydown);
  },
  beforeUnmount() {
    this.stopWatching();
    window.clearTimeout(this.timer);
    document.removeEventListener('click', this.onDocumentClick);
    document.removeEventListener('keydown', this.onKeydown);
  },
  computed: {
    canExport(): boolean {
      return !!(this.state || this.exportUrlFor);
    },
    viewOptions(): { view: ChartView, label: string }[] {
      return [
        { view: 'table', label: translate('FeinwerkDataExploration_ViewTable') },
        { view: 'chart', label: translate('FeinwerkDataExploration_ViewChart') },
        { view: 'both', label: translate('FeinwerkDataExploration_ViewBoth') },
      ];
    },
    /** Chart and Both need rows: disabled with the reason as tooltip */
    viewSwitch(): { value: string, label: string, disabled: boolean, title?: string }[] {
      return this.viewOptions.map((option) => {
        const needsRows = option.view !== 'table' && !this.canChart;
        return {
          value: option.view,
          label: option.label,
          disabled: needsRows,
          title: needsRows ? translate('FeinwerkDataExploration_ChartNeedsRows') : undefined,
        };
      });
    },
    /** the ⋮ button's name; after a copy it says so for a moment */
    moreText(): string {
      return this.copied ? translate('FeinwerkDataExploration_LinkCopied') : translate('General_More');
    },
  },
  methods: {
    translate,
    exportHref(format: 'CSV'|'TSV'): string {
      if (this.exportUrlFor) {
        return this.exportUrlFor(format);
      }
      return this.state ? exportUrl(this.state, format) : '';
    },
    toggleMore() {
      this.moreOpen = !this.moreOpen;
      this.manualLink = '';
    },
    onDocumentClick(event: MouseEvent) {
      // by the click's path as it began: a clicked menu item is gone from the page by the time
      // the click reaches the document (the menu closed on it), yet the click was inside
      const path = typeof event.composedPath === 'function' ? event.composedPath() : [];
      const inside = (el: HTMLElement|undefined) => !!el
        && (path.includes(el) || el.contains(event.target as Node));
      const copyBox = this.$refs.copyBox as HTMLElement|undefined;
      if ((this.manualLink || this.moreOpen) && !inside(copyBox)) {
        this.manualLink = '';
        this.moreOpen = false;
      }
      if (this.exportOpen && !inside(this.$refs.exportMenu as HTMLElement|undefined)) {
        this.exportOpen = false;
      }
    },
    onKeydown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        const wasOpen = this.moreOpen;
        this.exportOpen = false;
        this.moreOpen = false;
        this.manualLink = '';
        if (wasOpen) {
          this.focusMore();
        }
      }
    },
    /**
     * The clipboard first; without it (Matomo over http) or when the browser refuses, the older
     * copy command; when that fails too, the link selected in a field to copy by hand
     * (never a silent failure, the user would paste an old clipboard).
     */
    copyLink() {
      const url = window.location.href;
      this.manualLink = '';
      this.moreOpen = false;
      this.focusMore();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url)
          .then(() => this.copiedNow())
          .catch(() => this.copyWithCommand(url));
        return;
      }
      this.copyWithCommand(url);
    },
    copyWithCommand(url: string) {
      let copied = false;
      if (typeof document.execCommand === 'function') {
        const field = document.createElement('textarea');
        field.value = url;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.top = '-1000px';
        document.body.appendChild(field);
        field.select();
        try {
          copied = document.execCommand('copy');
        } catch (e) {
          copied = false;
        }
        document.body.removeChild(field);
      }
      if (copied) {
        this.copiedNow();
        return;
      }
      this.manualLink = url;
      this.$nextTick(() => {
        const input = this.$refs.manualInput as HTMLInputElement|undefined;
        if (input) {
          input.focus();
          input.select();
        }
      });
    },
    copiedNow() {
      this.copied = true;
      window.clearTimeout(this.timer);
      this.timer = window.setTimeout(() => { this.copied = false; }, 2500);
    },
    selectAll(event: FocusEvent) {
      (event.target as HTMLInputElement).select();
    },
    closeManual() {
      this.manualLink = '';
      this.focusMore();
    },
    focusMore() {
      const button = (this.$el as HTMLElement).querySelector<HTMLElement>('.fwde-toolbar__more');
      if (button) {
        button.focus();
      }
    },
  },
});
</script>
