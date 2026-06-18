<template>
  <section class="stats-strip" aria-label="拼车概览">
    <div>
      <strong>{{ stats.total }}</strong>
      <span>总信息</span>
    </div>
    <div>
      <strong>{{ stats.recruiting }}</strong>
      <span>招募中</span>
    </div>
    <div>
      <strong>{{ stats.completed }}</strong>
      <span>已完成/出发</span>
    </div>
    <div>
      <strong>{{ stats.availableSeats }}</strong>
      <span>可用座位</span>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  rides: {
    type: Array,
    required: true,
  },
});

const stats = computed(() => ({
  total: props.rides.length,
  recruiting: props.rides.filter((ride) => ride.status === '招募中').length,
  completed: props.rides.filter((ride) => ['已出发', '已完成'].includes(ride.status)).length,
  availableSeats: props.rides
    .filter((ride) => ride.status === '招募中' && ride.seatMode === 'available')
    .reduce((sum, ride) => sum + Number(ride.seatCount), 0),
}));
</script>
