<!--
  Matomo - free/libre analytics platform
  @license https://www.gnu.org/licenses/gpl-3.0.html GPL v3 or later

  The text of a note, with the other periods it leads to: the days it names are the link there,
  other periods stand on a line below it.
-->
<template>
  <span class="fwde-note">
    <template
      v-for="(part, n) in parts"
      :key="n"
    >
      <button
        v-if="part.days"
        type="button"
        class="fwde-alert-link fwde-alert-link--named"
        :aria-label="labelOf(part.days)"
        @click="$emit('show', part.days)"
      >{{ part.text }}</button>
      <span v-else>{{ part.text }}</span>
    </template>
  </span>
  <div
    v-if="below.length"
    class="fwde-period-links"
  >
    <button
      v-for="link in below"
      :key="link.text"
      type="button"
      class="fwde-alert-link"
      @click="$emit('show', link.days)"
    >{{ link.text }}</button>
  </div>
</template>

<script lang="ts">
import { defineComponent, PropType } from 'vue';
import { ArchivedNote, NoteLink, NotePart } from './api';

function areSame(one: [string, string], other: [string, string]|undefined): boolean {
  return !!other && one[0] === other[0] && one[1] === other[1];
}

export default defineComponent({
  props: {
    note: {
      type: Object as PropType<ArchivedNote>,
      required: true,
    },
  },
  emits: ['show'],
  computed: {
    parts(): NotePart[] {
      return this.note.parts || [{ text: this.note.text }];
    },
    below(): NoteLink[] {
      return (this.note.links || [])
        .filter((link) => !this.parts.some((part) => areSame(link.days, part.days)));
    },
  },
  methods: {
    /** what the link does, in words: its text is the days alone */
    labelOf(days: [string, string]): string|undefined {
      return (this.note.links || []).find((link) => areSame(link.days, days))?.text;
    },
  },
});
</script>
