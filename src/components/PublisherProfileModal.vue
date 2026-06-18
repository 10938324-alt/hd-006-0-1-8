<template>
  <teleport to="body">
    <div class="modal-backdrop" @click.self="$emit('close')">
      <article class="modal-panel publisher-modal" role="dialog" aria-modal="true" aria-labelledby="publisher-profile-title">
        <header class="modal-header">
          <div>
            <p class="eyebrow">信誉档案</p>
            <h2 id="publisher-profile-title">{{ publisher.name }}</h2>
          </div>
          <button class="icon-button" type="button" aria-label="关闭" @click="$emit('close')">×</button>
        </header>

        <section class="profile-hero">
          <div class="avatar-large" :style="{ background: avatarColor }">
            {{ avatarText }}
          </div>
          <div class="profile-stats">
            <div class="stat-item">
              <div class="stat-value credit-number">{{ publisher.creditScore }}</div>
              <div class="stat-label">信誉分</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ publisher.tripCount }}</div>
              <div class="stat-label">出行次数</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ publisher.averageRating }}</div>
              <div class="stat-label">平均评分</div>
            </div>
            <div class="stat-item">
              <div class="stat-value">{{ publisher.positiveRate }}%</div>
              <div class="stat-label">好评率</div>
            </div>
          </div>
        </section>

        <section class="profile-section">
          <div class="section-heading">
            <div>
              <p class="eyebrow">信用趋势</p>
              <h3>近三个月平均评分</h3>
            </div>
          </div>
          <div v-if="hasTrendData" class="trend-chart">
            <svg :viewBox="`0 0 ${chartWidth} ${chartHeight}`" preserveAspectRatio="none">
              <defs>
                <linearGradient id="lineGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" style="stop-color:#1f6f60;stop-opacity:0.3" />
                  <stop offset="100%" style="stop-color:#1f6f60;stop-opacity:0.05" />
                </linearGradient>
              </defs>
              <g class="grid-lines">
                <line v-for="i in 5" :key="i"
                  :x1="padding.left"
                  :x2="chartWidth - padding.right"
                  :y1="padding.top + (i - 1) * gridHeight"
                  :y2="padding.top + (i - 1) * gridHeight"
                  stroke="#e7eee9" stroke-width="1" />
              </g>
              <g class="y-axis">
                <text v-for="(label, i) in yLabels" :key="i"
                  :x="padding.left - 8"
                  :y="padding.top + i * gridHeight + 4"
                  text-anchor="end"
                  fill="#99a19d"
                  font-size="11">{{ label }}</text>
              </g>
              <path v-if="areaPath" :d="areaPath" fill="url(#lineGradient)" />
              <path v-if="linePath" :d="linePath" fill="none" stroke="#1f6f60" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
              <g v-for="(point, index) in dataPoints" :key="index">
                <circle v-if="point.y"
                  :cx="point.x"
                  :cy="point.y"
                  r="5"
                  fill="#fff"
                  stroke="#1f6f60"
                  stroke-width="2.5" />
                <text v-if="point.y"
                  :x="point.x"
                  :y="point.y - 12"
                  text-anchor="middle"
                  fill="#1f6f60"
                  font-size="12"
                  font-weight="700">{{ point.rating }}</text>
              </g>
              <g class="x-axis">
                <text v-for="(item, index) in publisher.ratingTrend" :key="index"
                  :x="padding.left + index * (chartWidth - padding.left - padding.right) / (publisher.ratingTrend.length - 1 || 1)"
                  :y="chartHeight - 8"
                  text-anchor="middle"
                  fill="#66736f"
                  font-size="12">
                  {{ item.month }}
                  <tspan x="padding.left + index * (chartWidth - padding.left - padding.right) / (publisher.ratingTrend.length - 1 || 1)" dy="16" fill="#99a19d" font-size="10">
                    {{ item.reviewCount }}条
                  </tspan>
                </text>
              </g>
            </svg>
          </div>
          <div v-else class="empty-small trend-empty">
            <p>暂无足够的历史评价生成趋势图</p>
            <p class="empty-tip">完成更多拼车并获得评价后，这里将显示评分变化趋势</p>
          </div>
        </section>

        <section class="profile-section">
          <div class="section-heading">
            <div>
              <p class="eyebrow">评价记录</p>
              <h3>收到的评价 ({{ publisher.reviews.length }})</h3>
            </div>
            <div class="filter-tabs">
              <button
                v-for="filter in ratingFilters"
                :key="filter.value"
                :class="{ active: activeRatingFilter === filter.value }"
                type="button"
                @click="activeRatingFilter = filter.value">
                {{ filter.label }}
              </button>
            </div>
          </div>
          <div v-if="filteredReviews.length" class="review-list">
            <article v-for="review in filteredReviews" :key="review.id" class="review-item">
              <header>
                <strong>{{ review.reviewerName }}</strong>
                <div class="star-rating">
                  <span v-for="star in 5" :key="star" :class="{ filled: star <= review.rating }">★</span>
                </div>
              </header>
              <p>{{ review.text }}</p>
              <time>{{ formatDateTime(review.createdAt) }}</time>
            </article>
          </div>
          <div v-else class="empty-state review-empty">
            <h3 v-if="publisher.reviews.length">没有匹配的评价</h3>
            <h3 v-else>暂无评价</h3>
            <p v-if="publisher.reviews.length">换个筛选条件试试</p>
            <p v-else>该用户还没有收到任何评价，完成拼车后同行乘客可以留下反馈</p>
          </div>
        </section>

        <section class="profile-section">
          <div class="section-heading">
            <div>
              <p class="eyebrow">出行记录</p>
              <h3>历史出行 ({{ publisher.rideHistory.length }})</h3>
            </div>
          </div>
          <div v-if="publisher.rideHistory.length" class="ride-history">
            <article v-for="ride in publisher.rideHistory" :key="ride.id" class="ride-history-item">
              <div class="ride-route">
                <span class="status" :data-status="ride.status">{{ ride.status }}</span>
                <strong>{{ ride.origin }} → {{ ride.destination }}</strong>
              </div>
              <div class="ride-meta">
                <span>{{ formatDateTime(ride.departureTime) }}</span>
                <span>{{ ride.costNote }}</span>
              </div>
              <div class="tag-row">
                <span v-for="tag in ride.tags" :key="tag">{{ tag }}</span>
              </div>
            </article>
          </div>
          <div v-else class="empty-small">
            <p>暂无历史出行记录</p>
          </div>
        </section>
      </article>
    </div>
  </teleport>
</template>

<script setup>
import { computed, ref } from 'vue';
import { formatDateTime } from '../utils/date';

const props = defineProps({
  publisher: {
    type: Object,
    required: true,
  },
});

defineEmits(['close']);

const activeRatingFilter = ref('all');

const ratingFilters = [
  { label: '全部', value: 'all' },
  { label: '5星', value: 5 },
  { label: '4星', value: 4 },
  { label: '3星', value: 3 },
  { label: '2星及以下', value: 'low' },
];

const filteredReviews = computed(() => {
  if (activeRatingFilter.value === 'all') {
    return props.publisher.reviews;
  }
  if (activeRatingFilter.value === 'low') {
    return props.publisher.reviews.filter((r) => r.rating <= 2);
  }
  return props.publisher.reviews.filter((r) => r.rating === activeRatingFilter.value);
});

const hasTrendData = computed(() => (
  props.publisher.ratingTrend &&
  props.publisher.ratingTrend.some((t) => t.averageRating !== null)
));

const avatarColors = ['#1f6f60', '#d26233', '#89610b', '#5f6670', '#4a7c59'];
const avatarColor = computed(() => {
  const hash = props.publisher.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return avatarColors[hash % avatarColors.length];
});

const avatarText = computed(() => props.publisher.name.slice(0, 1));

const chartWidth = 520;
const chartHeight = 220;
const padding = { top: 30, right: 20, bottom: 50, left: 36 };

const yLabels = ['5.0', '4.0', '3.0', '2.0', '1.0'];
const gridHeight = (chartHeight - padding.top - padding.bottom) / 4;

const dataPoints = computed(() => {
  if (!props.publisher.ratingTrend) return [];

  const trend = props.publisher.ratingTrend;
  const chartInnerWidth = chartWidth - padding.left - padding.right;
  const step = trend.length > 1 ? chartInnerWidth / (trend.length - 1) : 0;

  return trend.map((item, index) => ({
    x: padding.left + index * step,
    y: item.averageRating !== null
      ? padding.top + (5 - item.averageRating) * gridHeight
      : null,
    rating: item.averageRating,
    month: item.month,
  }));
});

const validPoints = computed(() => dataPoints.value.filter((p) => p.y !== null));

const linePath = computed(() => {
  if (validPoints.value.length < 2) return '';

  return validPoints.value
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');
});

const areaPath = computed(() => {
  if (validPoints.value.length < 2) return '';

  const points = validPoints.value;
  const firstX = points[0].x;
  const lastX = points[points.length - 1].x;
  const bottomY = padding.top + 5 * gridHeight - 1;

  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  return `${line} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
});
</script>
