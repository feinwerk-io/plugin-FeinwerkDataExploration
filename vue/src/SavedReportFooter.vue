<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later
-->

<template>
  <div
    v-if="!embedded"
    class="fwde-page fwde-saved-footer"
  >
    <a
      class="fwde-saved-footer__open"
      :href="exploreUrl"
    >{{ translate('FeinwerkDataExploration_OpenInExploration') }}</a>
    <FeedbackBar
      :id-site="idSite"
      topic="saved_report"
      :question="translate('FeinwerkDataExploration_FeedbackQuestion_saved_report')"
      :feedback="shownFeedback"
    />
    <PromoLine
      v-if="placed && !inDashboard"
      :promo="promo"
      :dismiss-label="translate('FeinwerkDataExploration_PromoDismiss')"
    />
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import FeedbackBar from './FeedbackBar.vue';
import PromoLine, { PromoVariables } from './PromoLine.vue';
import { FeedbackSettings } from './feedback';
import { embeddedPage } from './embed';

/**
 * The footer under a saved exploration's report, on its menu page and
 * in its dashboard widget: "Open in exploration", the feedback line and,
 * on the menu page for admins, the tip line; nothing in an embed.
 */
export default defineComponent({
  components: { FeedbackBar, PromoLine },
  props: {
    idSite: { type: Number, required: true },
    /** the free-form table with the saved exploration, same website and period */
    exploreUrl: { type: String, required: true },
    feedback: {
      type: Object as PropType<FeedbackSettings>,
      default: () => ({ enabled: false, supportUrl: '', version: '' }),
    },
    /** the tip line, for admins and super users only (Promo\PromoLine::current) */
    promo: {
      type: Object as PropType<PromoVariables|null>,
      default: null,
    },
  },
  data() {
    // an embed (Widgetize) shows no footer: its request does not say so, the page's address does
    // placed: whether mounted() has looked where the footer sits; the kit's
    // promo.js claims the page's one notice as soon as a tip line enters the
    // page, so the line waits for that look and a dashboard widget never gets one
    return { embedded: embeddedPage(window.location.search), inDashboard: false, placed: false };
  },
  computed: {
    /** a dashboard widget has no support link (too small), the report's own menu page keeps it */
    shownFeedback(): FeedbackSettings {
      return this.inDashboard ? { ...this.feedback, supportUrl: '' } : this.feedback;
    },
  },
  mounted() {
    // Matomo's dashboard puts a header (.widgetTop) over each widget; a menu page has none
    const el = this.$el as HTMLElement|null;
    const widget = el && el.closest ? el.closest('.widget') : null;
    this.inDashboard = !!(widget && widget.querySelector('.widgetTop'));
    this.placed = true;
  },
  methods: { translate },
});
</script>
