<template>
  <form class="panel form-panel" @submit.prevent="submitRide">
    <div class="section-heading">
      <div>
        <p class="eyebrow">发布信息</p>
        <h2>找同路搭子</h2>
      </div>
      <span class="counter">{{ form.tags.length }}/3 标签</span>
    </div>

    <div class="form-grid">
      <label>
        <span>发布者</span>
        <input v-model="form.publisherName" required placeholder="你的称呼" />
      </label>
      <label>
        <span>联系方式</span>
        <input v-model="form.contact" required placeholder="微信/手机号/群昵称" />
      </label>
      <label>
        <span>出发地</span>
        <input v-model="form.origin" required placeholder="如 上海虹桥" />
      </label>
      <label>
        <span>目的地</span>
        <input v-model="form.destination" required placeholder="如 苏州奥体中心" />
      </label>
      <label>
        <span>出发时间</span>
        <input v-model="form.departureTime" required type="datetime-local" />
      </label>
      <label>
        <span>{{ form.seatMode === 'available' ? '可载人数' : '需乘车人数' }}</span>
        <input v-model.number="form.seatCount" min="1" max="8" required type="number" />
      </label>
    </div>

    <div class="segmented" role="group" aria-label="座位类型">
      <button
        v-for="mode in seatModes"
        :key="mode.value"
        :class="{ active: form.seatMode === mode.value }"
        type="button"
        @click="form.seatMode = mode.value"
      >
        {{ mode.label }}
      </button>
    </div>

    <label>
      <span>分摊费用说明</span>
      <input v-model="form.costNote" required placeholder="油费AA/免费搭车/每人20元" />
    </label>

    <label>
      <span>途经站点</span>
      <input v-model="stopsInput" placeholder="多个站点用逗号分隔" />
    </label>

    <div class="toggle-row">
      <label class="check-item">
        <input v-model="form.petAllowed" type="checkbox" />
        <span>允许宠物</span>
      </label>
      <label class="check-item">
        <input v-model="form.luggageAllowed" type="checkbox" />
        <span>可带大件行李</span>
      </label>
    </div>

    <div>
      <span class="field-title">目的地活动标签</span>
      <div class="tag-picker">
        <button
          v-for="tag in eventTags"
          :key="tag"
          :class="{ active: form.tags.includes(tag) }"
          type="button"
          @click="toggleTag(tag)"
        >
          {{ tag }}
        </button>
      </div>
    </div>

    <label>
      <span>补充说明</span>
      <textarea v-model="form.notes" rows="3" placeholder="集合点、车况、行李空间、偏好等"></textarea>
    </label>

    <button class="primary-button" type="submit">发布拼车信息</button>
  </form>
</template>

<script setup>
import { reactive, ref } from 'vue';
import { eventTags } from '../services/seedData';
import { toDateTimeLocalValue } from '../utils/date';

const emit = defineEmits(['submit']);

const seatModes = [
  { label: '我有空座', value: 'available' },
  { label: '我想搭车', value: 'needed' },
];

const initialForm = () => ({
  publisherName: '',
  origin: '',
  destination: '',
  departureTime: toDateTimeLocalValue(new Date(Date.now() + 24 * 60 * 60 * 1000)),
  seatMode: 'available',
  seatCount: 1,
  costNote: '',
  petAllowed: false,
  luggageAllowed: true,
  contact: '',
  tags: [],
  notes: '',
});

const form = reactive(initialForm());
const stopsInput = ref('');

function toggleTag(tag) {
  if (form.tags.includes(tag)) {
    form.tags = form.tags.filter((item) => item !== tag);
    return;
  }

  if (form.tags.length < 3) {
    form.tags = [...form.tags, tag];
  }
}

function resetForm() {
  Object.assign(form, initialForm());
  stopsInput.value = '';
}

function submitRide() {
  if (!form.tags.length) return;

  emit('submit', {
    ...form,
    stops: stopsInput.value
      .split(/[,，]/)
      .map((stop) => stop.trim())
      .filter(Boolean),
  });
  resetForm();
}
</script>
