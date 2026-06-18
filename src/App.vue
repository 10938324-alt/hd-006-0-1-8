<template>
  <main class="app-shell">
    <section class="hero">
      <div>
        <p class="eyebrow">活动拼车出行搭子信息板</p>
        <h1>找到同一目的地的顺路搭子</h1>
        <p>
          发布或查找音乐节、马拉松、露营、展会等活动拼车信息，出发地、费用、途经站点和联系方式一屏看清。
        </p>
      </div>
      <StatsStrip :rides="rides" />
    </section>

    <div class="workspace">
      <aside class="sidebar">
        <RideForm @submit="handleAddRide" />
        <LeaderboardPanel :profiles="leaderboard" @view-profile="handleViewProfile" />
      </aside>

      <section class="board-area">
        <RideFilters :filters="filters" />

        <div class="board-header">
          <div>
            <p class="eyebrow">拼车列表</p>
            <h2>{{ filteredRides.length }} 条匹配信息</h2>
          </div>
        </div>

        <div v-if="filteredRides.length" class="ride-grid">
          <RideCard
            v-for="ride in filteredRides"
            :key="ride.id"
            :ride="ride"
            :profile="getProfile(ride.publisherId)"
            @select="selectedRideId = ride.id"
            @view-profile="handleViewProfile"
          />
        </div>

        <section v-else class="empty-state">
          <h2>暂未找到匹配拼车</h2>
          <p>换个目的地关键词、日期或活动标签再试试。</p>
        </section>
      </section>
    </div>

    <RideDetailModal
      v-if="selectedRide"
      :ride="selectedRide"
      :profile="getProfile(selectedRide.publisherId)"
      @close="selectedRideId = ''"
      @review="handleAddReview"
      @status-change="handleStatusChange"
    />

    <PublisherProfileModal
      v-if="selectedPublisher"
      :publisher="selectedPublisher"
      @close="selectedPublisherId = ''"
    />
  </main>
</template>

<script setup>
import { computed, ref } from 'vue';
import LeaderboardPanel from './components/LeaderboardPanel.vue';
import PublisherProfileModal from './components/PublisherProfileModal.vue';
import RideCard from './components/RideCard.vue';
import RideDetailModal from './components/RideDetailModal.vue';
import RideFilters from './components/RideFilters.vue';
import RideForm from './components/RideForm.vue';
import StatsStrip from './components/StatsStrip.vue';
import { useRideBoard } from './composables/useRideBoard';

const {
  filters,
  rides,
  filteredRides,
  profiles,
  leaderboard,
  addRide,
  addReview,
  updateRideStatus,
  getPublisherDetail,
} = useRideBoard();

const selectedRideId = ref('');
const selectedRide = computed(() => rides.value.find((ride) => ride.id === selectedRideId.value));

const selectedPublisherId = ref('');
const selectedPublisher = computed(() => (
  selectedPublisherId.value ? getPublisherDetail(selectedPublisherId.value) : null
));

function getProfile(profileId) {
  return profiles.value.find((profile) => profile.id === profileId) ?? {
    id: profileId,
    name: '匿名用户',
    tripCount: 0,
    reviews: [],
    averageRating: 5,
    positiveRate: 100,
    creditScore: 80,
  };
}

function handleAddRide(payload) {
  addRide(payload);
}

function handleAddReview(rideId, review) {
  addReview(rideId, review);
}

function handleStatusChange(rideId, status) {
  updateRideStatus(rideId, status);
}

function handleViewProfile(publisherId) {
  selectedPublisherId.value = publisherId;
}
</script>
