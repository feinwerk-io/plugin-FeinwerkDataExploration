<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  Tip line of the Feinwerk promotion kit (footer variant A): one sentence, its link and
  the hide control, in the kit's markup and classes. The shared javascripts/promo.js
  (loaded by Matomo's asset manager) finds it through its MutationObserver, applies the
  30-day hiding and the one-notice-per-page rule and only then shows it
  (data-fwpromo-ready). The message comes from
  Promo\PromoLine::current() as a widget prop: null for users without admin access, in
  embeds and when promotions are switched off. The line starts with the Feinwerk Plugins
  logo of the kit (always shown, FeinwerkLogo.vue): inline SVG and
  text, nothing loaded, colours in
  stylesheets/feinwerklogo.css, only the round mark on a narrow line (promo.css, promo.js).
  promo.linkShort (the connector message): the link's short form for a line too
  narrow for the full one (promo.js 6 sets
  fwpromo-line--short, promo.css shows it), the full text then in the link's title, as in the
  kit's tip line markup.
  promo.trialDays (a tip on a paid plugin this Matomo can try for free): the sentence starts with
  the trial, the price small beside it; for an admin with a store link the trial comes after it.
-->
<template>
  <div
    v-if="promo"
    class="fwpromo-line"
    :data-fwpromo-id="promo.id"
    data-fwpromo-placement="line"
    :data-fwpromo-days="promo.dismissDays"
    :data-fwpromo-demo="promo.demo ? '1' : undefined"
  >
    <FeinwerkLogo />
    <span
      class="fwpromo-line__text"
      :title="sentence"
    ><template v-if="textFirst">{{ `${promo.text} ` }}</template><template
      v-if="trial"
    ><b>{{ trial }}</b><small
      v-if="promo.price"
      class="fwpromo-line__trial-price"
    >{{ trialPrice }}</small>.</template><template
      v-if="!textFirst"
    >{{ trial ? ` ${promo.text}` : promo.text }}</template></span>
    <a
      class="fwpromo-line__link"
      :href="promo.url"
      :target="promo.external === false ? undefined : '_blank'"
      :rel="promo.external === false ? undefined : 'noopener'"
      :title="linkTitle || undefined"
    >
      <template v-if="promo.linkShort"><span
        class="fwpromo-line__link-full"
      >{{ promo.link }}</span><span
        class="fwpromo-line__link-short"
      >{{ promo.linkShort }}</span></template>
      <template v-else>{{ promo.link }}</template>
    </a>
    <button
      type="button"
      class="fwpromo-line__dismiss fwpromo-dismiss"
      :title="dismissLabel"
      :aria-label="dismissLabel"
    ><span aria-hidden="true">&times;</span></button>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { translate } from 'CoreHome';
import FeinwerkLogo from './FeinwerkLogo.vue';
import { trialText } from './trial';

export interface PromoVariables {
  id: string;
  placement: string;
  title: string;
  text: string;
  link: string;
  url: string;
  dismissDays: number;
  /** demo mode of a test instance: the kit script hides the notice for the browser session only */
  demo?: boolean;
  /** false: a link inside Matomo (the connector, Campaign Manager's overview), same tab */
  external?: boolean;
  /** the connector message for an admin: who can install it (the link's title) */
  note?: string;
  /** the connector message: the link's short form for a narrow line ('' or missing: none) */
  linkShort?: string;
  /** a tip on a paid plugin: the days of its free trial, '' where this Matomo cannot start one */
  trialDays?: string;
  /** beside the trial only */
  price?: string;
}

export default defineComponent({
  components: { FeinwerkLogo },
  props: {
    promo: {
      type: Object as PropType<PromoVariables|null>,
      default: null,
    },
    dismissLabel: { type: String, required: true },
  },
  computed: {
    /** a store link: an admin, who cannot start the trial */
    forAdmin(): boolean {
      return !!this.promo && this.promo.external !== false;
    },
    /** the free trial, without its full stop: the line sets one */
    trial(): string {
      return this.promo
        ? trialText(this.promo.trialDays, this.forAdmin, translate).replace(/\.$/, '')
        : '';
    },
    /** the admin's trial speaks of "it", so the sentence that says what that is comes first */
    textFirst(): boolean {
      return !!this.trial && this.forAdmin;
    },
    trialPrice(): string {
      return this.promo && this.promo.price ? ` (${this.promo.price})` : '';
    },
    /** the whole sentence for the title, where the line has no room for it */
    sentence(): string {
      const text = this.promo ? this.promo.text : '';
      const trial = this.trial ? `${this.trial}${this.trialPrice}.` : '';
      return (this.textFirst ? [text, trial] : [trial, text]).filter(Boolean).join(' ');
    },
    /** the admin note; with a short form the full link text first, as the kit's tip line does */
    linkTitle(): string {
      if (!this.promo) {
        return '';
      }
      const note = this.promo.note || '';
      if (!this.promo.linkShort) {
        return note;
      }
      return note ? `${this.promo.link}. ${note}` : this.promo.link;
    },
  },
});
</script>
