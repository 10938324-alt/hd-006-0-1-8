import { defaultState } from './seedData';
import { loadState, saveState } from './storage';
import { calculateRankingsForMonth, getAverageRating, getCreditScore, getMonthlyTrend, getPositiveRate, getRankingScore } from '../utils/scoring';

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

export function createRideRepository() {
  let state = loadState(defaultState);

  function persist(nextState) {
    state = nextState;
    saveState(state);
    return state;
  }

  function getState() {
    return state;
  }

  function addRide(payload) {
    const publisherId = createId('user');
    const ride = {
      id: createId('ride'),
      publisherId,
      publisherName: payload.publisherName.trim(),
      origin: payload.origin.trim(),
      destination: payload.destination.trim(),
      departureTime: payload.departureTime,
      seatMode: payload.seatMode,
      seatCount: Number(payload.seatCount),
      costNote: payload.costNote.trim(),
      petAllowed: payload.petAllowed,
      luggageAllowed: payload.luggageAllowed,
      stops: payload.stops,
      contact: payload.contact.trim(),
      tags: payload.tags,
      status: '招募中',
      notes: payload.notes.trim(),
      reviews: [],
      createdAt: new Date().toISOString(),
    };

    return persist({
      ...state,
      rides: [ride, ...state.rides],
    });
  }

  function updateRideStatus(rideId, status) {
    return persist({
      ...state,
      rides: state.rides.map((ride) => (
        ride.id === rideId ? { ...ride, status } : ride
      )),
    });
  }

  function addReview(rideId, review) {
    return persist({
      ...state,
      rides: state.rides.map((ride) => {
        if (ride.id !== rideId) return ride;

        return {
          ...ride,
          reviews: [
            {
              id: createId('review'),
              reviewerName: review.reviewerName.trim(),
              targetUserId: ride.publisherId,
              rating: Number(review.rating),
              text: review.text.trim(),
              createdAt: new Date().toISOString(),
            },
            ...ride.reviews,
          ],
        };
      }),
    });
  }

  function getProfiles(rides = state.rides) {
    const profiles = new Map();

    rides.forEach((ride) => {
      if (!profiles.has(ride.publisherId)) {
        profiles.set(ride.publisherId, {
          id: ride.publisherId,
          name: ride.publisherName,
          tripCount: 0,
          reviews: [],
        });
      }

      const profile = profiles.get(ride.publisherId);
      profile.tripCount += ['已出发', '已完成'].includes(ride.status) ? 1 : 0;
      profile.reviews.push(...ride.reviews);
    });

    return Array.from(profiles.values()).map((profile) => ({
      ...profile,
      averageRating: getAverageRating(profile.reviews),
      positiveRate: getPositiveRate(profile.reviews),
      creditScore: getCreditScore(profile),
      rankingScore: getRankingScore(profile),
    }));
  }

  function getPublisherDetail(publisherId, rides = state.rides) {
    const publisherRides = rides.filter((ride) => ride.publisherId === publisherId);

    if (!publisherRides.length) {
      return null;
    }

    const profile = publisherRides.reduce(
      (acc, ride) => {
        acc.tripCount += ['已出发', '已完成'].includes(ride.status) ? 1 : 0;
        acc.reviews.push(...ride.reviews);
        return acc;
      },
      {
        id: publisherId,
        name: publisherRides[0].publisherName,
        tripCount: 0,
        reviews: [],
      }
    );

    const allReviews = [...profile.reviews].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    const historyRides = [...publisherRides].sort(
      (a, b) => new Date(b.departureTime) - new Date(a.departureTime)
    );

    const allProfiles = getProfiles(rides);
    const profilesWithTrend = allProfiles.map((p) => ({
      ...p,
      trendData: getMonthlyTrend(p.id, rides, 3),
    }));

    const ratingTrend = getMonthlyTrend(publisherId, rides, 3);

    const rankingTrend = ratingTrend.map((monthData, monthIndex) => {
      const monthlyRankings = calculateRankingsForMonth(profilesWithTrend, monthIndex);
      const userRanking = monthlyRankings.find((p) => p.id === publisherId);
      return {
        ...monthData,
        rank: userRanking?.rank ?? null,
        totalUsers: monthlyRankings.length,
      };
    });

    const currentRanking = calculateRankingsForMonth(profilesWithTrend, ratingTrend.length - 1);
    const currentUserRank = currentRanking.find((p) => p.id === publisherId);

    return {
      ...profile,
      averageRating: getAverageRating(profile.reviews),
      positiveRate: getPositiveRate(profile.reviews),
      creditScore: getCreditScore(profile),
      rankingScore: getRankingScore(profile),
      currentRank: currentUserRank?.rank ?? null,
      ratingTrend: rankingTrend,
      reviews: allReviews,
      rideHistory: historyRides,
    };
  }

  return {
    getState,
    addRide,
    addReview,
    updateRideStatus,
    getProfiles,
    getPublisherDetail,
  };
}
