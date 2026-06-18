<template>
  <article class="ride-card">
    <div class="ride-card__top">
      <div>
        <span class="status" :data-status="ride.status">{{ ride.status }}</span>
        <h3>{{ ride.origin }} → {{ ride.destination }}</h3>
      </div>
      <div class="seat-pill">{{ seatLabel }}</div>
    </div>

    <div class="meta-grid">
      <span>{{ formatDateTime(ride.departureTime) }}</span>
      <span>{{ ride.costNote }}</span>
      <span>{{ ride.petAllowed ? '可带宠物' : '不带宠物' }}</span>
      <span>{{ ride.luggageAllowed ? '可带大件行李' : '轻装优先' }}</span>
    </div>

    <div class="tag-row">
      <span v-for="tag in ride.tags" :key="tag">{{ tag }}</span>
    </div>

    <p class="route-line">
      途经：{{ ride.stops.length ? ride.stops.join(' / ') : '无固定途经站' }}
    </p>

    <div class="publisher-row">
      <div>
        <strong>{{ ride.publisherName }}</strong>
        <span>信誉 {{ profile.creditScore }} · {{ profile.tripCount }} 次出行</span>
      </div>
      <button type="button" @click="$emit('select', ride)">详情</button>
    </div>
  </article>
</template>

<script setup>
import { computed } from 'vue';
import { formatDateTime } from '../utils/date';

const props = defineProps({
  ride: {
    type: Object,
    required: true,
  },
  profile: {
    type: Object,
    required: true,
  },
});

defineEmits(['select']);

const seatLabel = computed(() => (
  props.ride.seatMode === 'available'
    ? `余 ${props.ride.seatCount} 座`
    : `需 ${props.ride.seatCount} 座`
));
</script>
