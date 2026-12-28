<!-- Overview of the generated trials, meant for debug mode only:
  <DebugTrials v-if="$magpie.mode === 'debug'" :trials="trials" />
-->

<template>
  <table class="debug-trials">
    <thead>
      <tr>
        <th>#</th>
        <th>type</th>
        <th>person</th>
        <th>context</th>
        <th>place</th>
        <th>adjective</th>
        <th>emoji</th>
      </tr>
    </thead>
    <tbody>
      <tr
        v-for="(t, i) in trials"
        :key="i"
        :class="{ attention: t.trialType === 'attention' }"
      >
        <td>{{ i + 1 }}</td>
        <td>
          {{ t.trialType === 'attention' ? `attention (select ${target(t)})` : 'main' }}
        </td>
        <td>{{ t.person.name }}</td>
        <td>{{ t.context.item }}</td>
        <td>{{ t.context.placeName }}</td>
        <td>{{ t.adj }}</td>
        <td>
          <template v-if="t.emoji">
            <img :src="`img/${t.emoji}.png`" /> {{ t.emoji }}
          </template>
          <template v-else>–</template>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script>
export default {
  name: 'DebugTrials',
  props: {
    trials: { type: Array, required: true }
  },
  methods: {
    // exp3a calls it attentionCheck, exp3b attentionCheckV
    target(t) {
      return t.attentionCheck ?? t.attentionCheckV;
    }
  }
};
</script>

<style scoped>
.debug-trials {
  margin: 24px auto 0;
  border-collapse: collapse;
  font-size: 12px;
  text-align: left;
}

.debug-trials th,
.debug-trials td {
  padding: 3px 8px;
  border-bottom: 1px solid #e5e5ea;
}

.debug-trials img {
  height: 16px;
  vertical-align: middle;
}

.attention {
  background: #fff3cd;
}
</style>
