<template>
  <section class="toolbar" aria-label="筛选拼车信息">
    <label>
      <span>目的地/出发地</span>
      <input v-model="filters.keyword" type="search" placeholder="搜索城市、场馆或活动地" />
    </label>

    <label>
      <span>出发日期</span>
      <input v-model="filters.date" type="date" />
    </label>

    <label>
      <span>活动标签</span>
      <select v-model="filters.tag">
        <option value="">全部活动</option>
        <option v-for="tag in eventTags" :key="tag" :value="tag">{{ tag }}</option>
      </select>
    </label>

    <button class="ghost-button" type="button" @click="resetFilters">清空</button>
  </section>
</template>

<script setup>
import { eventTags } from '../services/seedData';

const props = defineProps({
  filters: {
    type: Object,
    required: true,
  },
});

function resetFilters() {
  props.filters.keyword = '';
  props.filters.date = '';
  props.filters.tag = '';
}
</script>
