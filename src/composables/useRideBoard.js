import { computed, reactive, ref } from 'vue';
import { createRideRepository } from '../services/rideRepository';
import { isSameDate } from '../utils/date';

const repository = createRideRepository();

export function useRideBoard() {
  const state = ref(repository.getState());
  const filters = reactive({
    keyword: '',
    date: '',
    tag: '',
  });

  const rides = computed(() => state.value.rides);

  const filteredRides = computed(() => {
    const keyword = filters.keyword.trim().toLowerCase();

    return rides.value.filter((ride) => {
      const matchesKeyword = !keyword
        || ride.destination.toLowerCase().includes(keyword)
        || ride.origin.toLowerCase().includes(keyword);
      const matchesDate = isSameDate(ride.departureTime, filters.date);
      const matchesTag = !filters.tag || ride.tags.includes(filters.tag);

      return matchesKeyword && matchesDate && matchesTag;
    });
  });

  const profiles = computed(() => repository.getProfiles(rides.value));

  const leaderboard = computed(() => (
    [...profiles.value]
      .sort((first, second) => second.rankingScore - first.rankingScore)
      .slice(0, 5)
  ));

  function refresh(nextState) {
    state.value = nextState;
  }

  function getPublisherDetail(publisherId) {
    return repository.getPublisherDetail(publisherId, state.value.rides);
  }

  return {
    filters,
    rides,
    filteredRides,
    profiles,
    leaderboard,
    addRide: (payload) => refresh(repository.addRide(payload)),
    addReview: (rideId, review) => refresh(repository.addReview(rideId, review)),
    updateRideStatus: (rideId, status) => refresh(repository.updateRideStatus(rideId, status)),
    getPublisherDetail,
  };
}
