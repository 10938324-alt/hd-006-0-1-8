<template>
  <teleport to="body">
    <div class="modal-backdrop" @click.self="$emit('close')">
      <article class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="ride-detail-title">
        <header class="modal-header">
          <div>
            <span class="status" :data-status="ride.status">{{ ride.status }}</span>
            <h2 id="ride-detail-title">{{ ride.origin }} → {{ ride.destination }}</h2>
          </div>
          <button class="icon-button" type="button" aria-label="关闭" @click="$emit('close')">×</button>
        </header>

        <div class="detail-layout">
          <section>
            <h3>出行信息</h3>
            <dl class="detail-list">
              <div>
                <dt>出发时间</dt>
                <dd>{{ formatDateTime(ride.departureTime) }}</dd>
              </div>
              <div>
                <dt>{{ ride.seatMode === 'available' ? '可载人数' : '需乘车人数' }}</dt>
                <dd>{{ ride.seatCount }} 人</dd>
              </div>
              <div>
                <dt>费用</dt>
                <dd>{{ ride.costNote }}</dd>
              </div>
              <div>
                <dt>携带限制</dt>
                <dd>{{ carryText }}</dd>
              </div>
              <div>
                <dt>途经站点</dt>
                <dd>{{ ride.stops.length ? ride.stops.join(' / ') : '无固定途经站' }}</dd>
              </div>
              <div>
                <dt>联系方式</dt>
                <dd>{{ ride.contact }}</dd>
              </div>
            </dl>

            <div class="tag-row detail-tags">
              <span v-for="tag in ride.tags" :key="tag">{{ tag }}</span>
            </div>

            <p class="notes">{{ ride.notes || '发布者暂未填写补充说明。' }}</p>
          </section>

          <aside class="profile-box">
            <h3>{{ ride.publisherName }}</h3>
            <div class="credit-number">{{ profile.creditScore }}</div>
            <p>信誉分 · {{ profile.tripCount }} 次出行 · {{ profile.positiveRate }}% 好评</p>

            <label>
              <span>标记状态</span>
              <select :value="ride.status" @change="$emit('status-change', ride.id, $event.target.value)">
                <option v-for="status in statuses" :key="status" :value="status">{{ status }}</option>
              </select>
            </label>
          </aside>
        </div>

        <section class="review-section">
          <div class="section-heading">
            <div>
              <p class="eyebrow">互评</p>
              <h3>拼车评价</h3>
            </div>
          </div>

          <form class="review-form" @submit.prevent="submitReview">
            <input v-model="review.reviewerName" required placeholder="你的称呼" />
            <select v-model.number="review.rating">
              <option v-for="rating in [5, 4, 3, 2, 1]" :key="rating" :value="rating">
                {{ rating }} 星
              </option>
            </select>
            <input v-model="review.text" required placeholder="写下本次同行体验" />
            <button class="primary-button" type="submit">提交评价</button>
          </form>

          <div v-if="ride.reviews.length" class="review-list">
            <article v-for="item in ride.reviews" :key="item.id">
              <strong>{{ item.reviewerName }} · {{ item.rating }} 星</strong>
              <p>{{ item.text }}</p>
            </article>
          </div>
          <p v-else class="empty-small">暂无评价，完成同行后可以留下反馈。</p>
        </section>
      </article>
    </div>
  </teleport>
</template>

<script setup>
import { computed, reactive } from 'vue';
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

const emit = defineEmits(['close', 'status-change', 'review']);

const statuses = ['招募中', '已满员', '已出发', '已完成'];
const review = reactive({
  reviewerName: '',
  rating: 5,
  text: '',
});

const carryText = computed(() => [
  props.ride.petAllowed ? '允许宠物' : '不允许宠物',
  props.ride.luggageAllowed ? '可带大件行李' : '不带大件行李',
].join('，'));

function submitReview() {
  emit('review', props.ride.id, { ...review });
  review.reviewerName = '';
  review.rating = 5;
  review.text = '';
}
</script>
