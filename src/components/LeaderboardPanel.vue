<template>
  <section class="panel leaderboard">
    <div class="section-heading">
      <div>
        <p class="eyebrow">顺风达人</p>
        <h2>排行榜</h2>
      </div>
    </div>

    <ol class="rank-list">
      <li v-for="profile in leaderboard" :key="profile.id">
        <span class="rank">{{ profile.rank }}</span>
        <button type="button" class="rank-user" @click="$emit('viewProfile', profile.id)">
          <strong>{{ profile.name }}</strong>
          <p>{{ profile.tripCount }} 次出行 · 好评率 {{ profile.positiveRate }}%</p>
        </button>
        <span class="score">{{ profile.creditScore }}</span>
      </li>
    </ol>
  </section>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  profiles: {
    type: Array,
    required: true,
  },
});

defineEmits(['viewProfile']);

const leaderboard = computed(() => props.profiles.map((profile, index) => ({
  ...profile,
  rank: index + 1,
})));
</script>
