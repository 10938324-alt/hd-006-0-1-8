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
      <button type="button" class="publisher-info" @click.stop="$emit('viewProfile', ride.publisherId)">
        <div class="avatar" :style="{ background: avatarColor }">
          {{ avatarText }}
        </div>
        <div>
          <strong>{{ ride.publisherName }}</strong>
          <span>信誉 {{ profile.creditScore }} · {{ profile.tripCount }} 次出行</span>
        </div>
      </button>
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

defineEmits(['select', 'viewProfile']);

const seatLabel = computed(() => (
  props.ride.seatMode === 'available'
    ? `余 ${props.ride.seatCount} 座`
    : `需 ${props.ride.seatCount} 座`
));

const avatarColors = ['#1f6f60', '#d26233', '#89610b', '#5f6670', '#4a7c59'];
const avatarColor = computed(() => {
  const hash = props.ride.publisherName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return avatarColors[hash % avatarColors.length];
});

const avatarText = computed(() => props.ride.publisherName.slice(0, 1));
</script>
