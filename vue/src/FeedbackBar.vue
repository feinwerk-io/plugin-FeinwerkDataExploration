<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  Feinwerk feedback kit, one compact line: the question with thumbs up and
  down, sent through the plugin's API method sendFeedback (the Matomo server talks to Feinwerk,
  never the browser), and a support link in a new tab. After a vote the thanks takes the place
  of question and thumbs; after a thumb down its last words are the support link.
-->
<template>
  <div
    v-if="feedback.enabled || feedback.supportUrl"
    class="fwde-feedback"
  >
    <template v-if="feedback.enabled && !vote">
      <span
        class="fwde-feedback__question"
        :title="question"
      >{{ question }}</span>
      <button
        v-for="choice in choices"
        :key="choice"
        type="button"
        class="fwde-feedback__thumb"
        :title="label(choice)"
        :aria-label="label(choice)"
        @click="send(choice, $event)"
      >
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          aria-hidden="true"
          :class="`fwde-feedback__icon--${choice}`"
        >
          <path :d="thumbPath" />
        </svg>
      </button>
    </template>
    <span
      v-if="feedback.enabled"
      ref="thanks"
      class="fwde-feedback__thanks"
      :class="{ 'fwde-feedback__thanks--ask': asks }"
      role="status"
      :title="thanksCut ? thanks : undefined"
    >{{ thanks }}<template v-if="asks">{{ ' ' }}<a
      ref="write"
      class="fwde-feedback__write"
      :href="feedback.supportUrl"
      target="_blank"
      rel="noopener noreferrer"
      @click="keepDoubleClick"
    >{{ tr('FeedbackThanksDownLink') }}</a></template></span>
    <a
      v-if="feedback.supportUrl && !asks"
      ref="support"
      class="fwde-feedback__support"
      :href="feedback.supportUrl"
      target="_blank"
      rel="noopener noreferrer"
      :title="tr('SupportTitle')"
      @click="keepDoubleClick"
    ><svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      aria-hidden="true"
      class="fwde-feedback__help"
    ><circle
      cx="12"
      cy="12"
      r="9"
    /><path :d="helpPath" /></svg>{{ tr('Support') }}</a>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { AjaxHelper, translate } from 'CoreHome';
import {
  FEEDBACK_PLUGIN, FeedbackSettings, rememberVote, storedVote, Vote,
} from './feedback';
import { closeTooltip } from './tooltip';

/** a thumb outline (24 x 24); the down thumb is the same, rotated */
const THUMB_PATH = 'M3 10h4v10H3zM7 10l4-7c1.3 0 2.2 1.1 2 2.4L12.4 9H19a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 '
  + '17.8 20H7';

/** a second click so soon after a vote belongs to the first one (milliseconds) */
const DOUBLE_CLICK = 600;

/** question mark inside the help circle (24 x 24) */
const HELP_PATH = 'M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01';

function browserStorage(): Storage|null {
  try {
    return window.localStorage;
  } catch (e) {
    return null;
  }
}

export default defineComponent({
  props: {
    idSite: { type: Number, required: true },
    /** the store "topic": one of the plugin's PluginFeedback::TOPICS */
    topic: { type: String, required: true },
    /** the question, already translated */
    question: { type: String, required: true },
    feedback: {
      type: Object as PropType<FeedbackSettings>,
      default: () => ({ enabled: false, supportUrl: '', version: '' }),
    },
  },
  data() {
    const storage = browserStorage();
    return {
      vote: (storage ? storedVote(this.topic, this.feedback.version, storage) : '') as '' | Vote,
      /** the row has no room for the whole thanks: only then a tooltip repeats it */
      thanksCut: false,
      /** when the thumb was clicked here, in milliseconds */
      votedAt: 0,
    };
  },
  computed: {
    choices(): Vote[] {
      return ['up', 'down'];
    },
    thumbPath(): string {
      return THUMB_PATH;
    },
    helpPath(): string {
      return HELP_PATH;
    },
    /** a thumbs down is asked what is missing, only where there is a support link to answer with */
    asks(): boolean {
      return this.feedback.enabled && this.vote === 'down' && !!this.feedback.supportUrl;
    },
    /** after a vote the thanks takes the place of question and thumbs (one line); empty before */
    thanks(): string {
      if (!this.vote) {
        return '';
      }
      return this.tr(this.asks ? 'FeedbackThanksDown' : 'FeedbackThanks');
    },
  },
  mounted() {
    this.measureThanks();
  },
  methods: {
    tr(key: string): string {
      return translate(`${FEEDBACK_PLUGIN}_${key}`);
    },
    label(choice: Vote): string {
      return choice === 'up' ? this.tr('FeedbackYes') : this.tr('FeedbackNo');
    },
    /** the thanks that ends with the support link wraps, so it is never cut */
    measureThanks() {
      const thanks = this.$refs.thanks as HTMLElement | undefined;
      this.thanksCut = !!thanks && !!this.vote && !this.asks
        && thanks.scrollWidth > thanks.clientWidth + 1;
    },
    /** the support link comes where the thumb was: a double click on the thumb must not open it */
    keepDoubleClick(click: MouseEvent) {
      if (Date.now() - this.votedAt < DOUBLE_CLICK) {
        click.preventDefault();
      }
    },
    send(vote: Vote, click: MouseEvent) {
      closeTooltip(click.currentTarget as HTMLElement);
      this.vote = vote;
      this.votedAt = Date.now();
      this.$nextTick(this.measureThanks);
      // the thumb goes: whoever voted by keyboard (counts no mouse clicks) or screen reader (names
      // no pointer) goes on at the link to the support, not at the top of the page
      const byKeyboard = click.detail === 0 || (click as PointerEvent).pointerType === '';
      if (byKeyboard) {
        this.$nextTick(() => {
          const support = (this.$refs.write || this.$refs.support) as HTMLElement | undefined;
          if (support) {
            support.focus({ preventScroll: true });
          }
        });
      }
      const storage = browserStorage();
      if (storage) {
        rememberVote(this.topic, this.feedback.version, vote, storage);
      }
      // Best effort: the vote is a hint for Feinwerk, a failed request needs no error message.
      AjaxHelper.post(
        { method: `${FEEDBACK_PLUGIN}.sendFeedback`, idSite: this.idSite },
        { topic: this.topic, vote },
        { createErrorNotification: false },
      ).catch(() => undefined);
    },
  },
});
</script>
