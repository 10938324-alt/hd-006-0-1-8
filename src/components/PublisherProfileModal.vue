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
              <p class="eyebrow">信用趋势 · 与排行榜数据同源</p>
              <h3>近三个月信誉排名走势</h3>
            </div>
            <div class="rank-badge" v-if="publisher.currentRank">
              当前排名 <strong>#{{ publisher.currentRank }}</strong>
            </div>
          </div>

          <div v-if="hasTrendData" class="trend-container">
            <div class="trend-chart-wrapper">
              <div class="chart-title">
                <span class="chart-legend legend-score"></span>
                <span>排名分数 (rankingScore)</span>
                <span class="chart-legend legend-rank"></span>
                <span>排行榜名次</span>
              </div>
              <div class="trend-chart">
                <svg :viewBox="`0 0 ${chartWidth} ${chartHeight}`" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="0%" y2="100%">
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
                    <text v-for="(label, i) in scoreYLabels" :key="i"
                      :x="padding.left - 8"
                      :y="padding.top + i * gridHeight + 4"
                      text-anchor="end"
                      fill="#99a19d"
                      font-size="11">{{ label }}</text>
                  </g>
                  <path v-if="scoreAreaPath" :d="scoreAreaPath" fill="url(#scoreGradient)" />
                  <path v-if="scoreLinePath" :d="scoreLinePath" fill="none" stroke="#1f6f60" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
                  <g v-for="(point, index) in scoreDataPoints" :key="'score-' + index">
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
                      font-size="11"
                      font-weight="700">{{ point.score }}</text>
                  </g>
                  <path v-if="rankLinePath" :d="rankLinePath" fill="none" stroke="#d26233" stroke-width="2" stroke-dasharray="5,3" stroke-linecap="round" stroke-linejoin="round" />
                  <g v-for="(point, index) in rankDataPoints" :key="'rank-' + index">
                    <circle v-if="point.y"
                      :cx="point.x"
                      :cy="point.y"
                      r="4"
                      fill="#fff"
                      stroke="#d26233"
                      stroke-width="2" />
                    <text v-if="point.y"
                      :x="point.x"
                      :y="point.y - 10"
                      text-anchor="middle"
                      fill="#d26233"
                      font-size="10"
                      font-weight="700">#{{ point.rank }}</text>
                  </g>
                  <g class="x-axis">
                    <text v-for="(item, index) in publisher.ratingTrend" :key="index"
                      :x="padding.left + index * (chartWidth - padding.left - padding.right) / (publisher.ratingTrend.length - 1 || 1)"
                      :y="chartHeight - 12"
                      text-anchor="middle"
                      fill="#66736f"
                      font-size="12">
                      {{ item.month }}
                    </text>
                  </g>
                </svg>
              </div>
            </div>

            <div class="score-formula-card">
              <h4>排名分数计算公式 <span class="formula-note">（与排行榜完全一致）</span></h4>
              <div class="formula">
                <code>rankingScore = tripCount × 8 + positiveRate × 0.6 + averageRating × 6</code>
              </div>
              <div class="factor-breakdown">
                <div v-for="(item, index) in latestBreakdown" :key="index" class="factor-item">
                  <div class="factor-header">
                    <span class="factor-name">{{ factorLabels[item.key] }}</span>
                    <span class="factor-weight">权重 ×{{ item.weight }}</span>
                  </div>
                  <div class="factor-bar">
                    <div class="factor-bar-fill" :style="{ width: `${item.percentage}%`, background: factorColors[item.key] }"></div>
                  </div>
                  <div class="factor-footer">
                    <span class="factor-value">{{ item.value }}{{ item.unit }}</span>
                    <span class="factor-contribution">贡献 {{ item.contribution }} 分</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="trend-detail-list">
              <div v-for="(item, index) in publisher.ratingTrend" :key="index" class="trend-month-card">
                <div class="month-header">
                  <strong>{{ item.fullMonth }}</strong>
                  <div class="month-rank" v-if="item.rank">
                    排名 #{{ item.rank }} / {{ item.totalUsers }}
                  </div>
                </div>
                <div class="month-score">
                  <span class="score-label">排名分数</span>
                  <span class="score-value">{{ item.rankingScore }}</span>
                </div>
                <div class="month-stats">
                  <div class="month-stat">
                    <span class="stat-label">新增出行</span>
                    <span class="stat-value">+{{ item.newTripsThisMonth }}</span>
                  </div>
                  <div class="month-stat">
                    <span class="stat-label">累计出行</span>
                    <span class="stat-value">{{ item.cumulativeTrips }}</span>
                  </div>
                  <div class="month-stat">
                    <span class="stat-label">新增评价</span>
                    <span class="stat-value">+{{ item.newReviewsThisMonth }}</span>
                  </div>
                  <div class="month-stat">
                    <span class="stat-label">累计评价</span>
                    <span class="stat-value">{{ item.cumulativeReviewCount }}</span>
                  </div>
                </div>
                <div class="month-factors">
                  <div class="month-factor">
                    <span class="factor-dot" style="background:#1f6f60"></span>
                    平均评分 {{ item.cumulativeAverageRating }}
                  </div>
                  <div class="month-factor">
                    <span class="factor-dot" style="background:#d26233"></span>
                    好评率 {{ item.cumulativePositiveRate }}%
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="empty-small trend-empty">
            <p>暂无足够的历史数据生成趋势图</p>
            <p class="empty-tip">完成更多拼车并获得评价后，这里将显示与排行榜同源的信誉排名变化趋势</p>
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
  props.publisher.ratingTrend.length > 0 &&
  props.publisher.ratingTrend.some((t) => t.cumulativeReviewCount > 0 || t.cumulativeTrips > 0)
));

const avatarColors = ['#1f6f60', '#d26233', '#89610b', '#5f6670', '#4a7c59'];
const avatarColor = computed(() => {
  const hash = props.publisher.name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return avatarColors[hash % avatarColors.length];
});

const avatarText = computed(() => props.publisher.name.slice(0, 1));

const chartWidth = 560;
const chartHeight = 240;
const padding = { top: 30, right: 20, bottom: 36, left: 44 };

const scoreYLabels = ['100', '75', '50', '25', '0'];
const gridHeight = (chartHeight - padding.top - padding.bottom) / 4;

const scoreDataPoints = computed(() => {
  if (!props.publisher.ratingTrend) return [];

  const trend = props.publisher.ratingTrend;
  const chartInnerWidth = chartWidth - padding.left - padding.right;
  const step = trend.length > 1 ? chartInnerWidth / (trend.length - 1) : 0;
  const maxScore = 100;

  return trend.map((item, index) => ({
    x: padding.left + index * step,
    y: item.rankingScore !== null
      ? padding.top + (maxScore - item.rankingScore) * (gridHeight / 25)
      : null,
    score: item.rankingScore,
    month: item.month,
  }));
});

const rankDataPoints = computed(() => {
  if (!props.publisher.ratingTrend) return [];

  const trend = props.publisher.ratingTrend;
  const chartInnerWidth = chartWidth - padding.left - padding.right;
  const step = trend.length > 1 ? chartInnerWidth / (trend.length - 1) : 0;
  const maxRank = Math.max(...trend.map((t) => t.totalUsers || 5), 5);

  return trend.map((item, index) => ({
    x: padding.left + index * step,
    y: item.rank !== null
      ? padding.top + (item.rank - 1) * (gridHeight * 4 / (maxRank - 1))
      : null,
    rank: item.rank,
    month: item.month,
  }));
});

const validScorePoints = computed(() => scoreDataPoints.value.filter((p) => p.y !== null));
const validRankPoints = computed(() => rankDataPoints.value.filter((p) => p.y !== null));

const scoreLinePath = computed(() => {
  if (validScorePoints.value.length < 2) return '';
  return validScorePoints.value
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');
});

const scoreAreaPath = computed(() => {
  if (validScorePoints.value.length < 2) return '';
  const points = validScorePoints.value;
  const firstX = points[0].x;
  const lastX = points[points.length - 1].x;
  const bottomY = padding.top + 5 * gridHeight - 1;
  const line = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  return `${line} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
});

const rankLinePath = computed(() => {
  if (validRankPoints.value.length < 2) return '';
  return validRankPoints.value
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');
});

const factorLabels = {
  tripCount: '出行次数',
  positiveRate: '好评率',
  averageRating: '平均评分',
};

const factorColors = {
  tripCount: '#1f6f60',
  positiveRate: '#d26233',
  averageRating: '#89610b',
};

const latestBreakdown = computed(() => {
  if (!props.publisher.ratingTrend?.length) return [];

  const latest = props.publisher.ratingTrend[props.publisher.ratingTrend.length - 1];
  const breakdown = latest.scoreBreakdown;
  const totalContribution = breakdown.tripCount.contribution + breakdown.positiveRate.contribution + breakdown.averageRating.contribution;

  return [
    {
      key: 'tripCount',
      value: breakdown.tripCount.value,
      weight: breakdown.tripCount.weight,
      contribution: breakdown.tripCount.contribution,
      percentage: (breakdown.tripCount.contribution / totalContribution) * 100,
      unit: ' 次',
    },
    {
      key: 'positiveRate',
      value: breakdown.positiveRate.value,
      weight: breakdown.positiveRate.weight,
      contribution: breakdown.positiveRate.contribution,
      percentage: (breakdown.positiveRate.contribution / totalContribution) * 100,
      unit: '%',
    },
    {
      key: 'averageRating',
      value: breakdown.averageRating.value,
      weight: breakdown.averageRating.weight,
      contribution: breakdown.averageRating.contribution,
      percentage: (breakdown.averageRating.contribution / totalContribution) * 100,
      unit: ' 分',
    },
  ];
});
</script>
