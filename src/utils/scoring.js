export function getAverageRating(reviews) {
  if (!reviews.length) return 5;

  const total = reviews.reduce((sum, review) => sum + Number(review.rating), 0);
  return Number((total / reviews.length).toFixed(1));
}

export function getPositiveRate(reviews) {
  if (!reviews.length) return 100;

  const positiveCount = reviews.filter((review) => Number(review.rating) >= 4).length;
  return Math.round((positiveCount / reviews.length) * 100);
}

export function getCreditScore(profile) {
  const averageRating = getAverageRating(profile.reviews);
  const completionBonus = Math.min(profile.tripCount * 2, 20);
  return Math.min(100, Math.round(averageRating * 16 + completionBonus));
}

export function getRankingScore(profile) {
  return profile.tripCount * 8 + getPositiveRate(profile.reviews) * 0.6 + getAverageRating(profile.reviews) * 6;
}

export function getMonthlyTrend(publisherId, rides, months = 3) {
  const now = new Date();
  const trend = [];
  const allReviews = [];
  const allRides = [];

  rides.forEach((ride) => {
    if (ride.publisherId === publisherId) {
      allRides.push(ride);
      allReviews.push(...ride.reviews);
    }
  });

  let cumulativeTrips = allRides.filter((ride) => {
    if (!['已出发', '已完成'].includes(ride.status)) return false;
    const rideDate = new Date(ride.departureTime);
    return rideDate < new Date(now.getFullYear(), now.getMonth() - months + 1, 1);
  }).length;

  let cumulativeReviews = allReviews.filter((review) => {
    const reviewDate = new Date(review.createdAt);
    return reviewDate < new Date(now.getFullYear(), now.getMonth() - months + 1, 1);
  });

  for (let i = months - 1; i >= 0; i--) {
    const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthStart = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
    const monthEnd = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0, 23, 59, 59);

    const monthCompletedRides = allRides.filter((ride) => {
      if (!['已出发', '已完成'].includes(ride.status)) return false;
      const rideDate = new Date(ride.departureTime);
      return rideDate >= monthStart && rideDate <= monthEnd;
    });

    cumulativeTrips += monthCompletedRides.length;

    const monthReviews = allReviews.filter((review) => {
      const reviewDate = new Date(review.createdAt);
      return reviewDate >= monthStart && reviewDate <= monthEnd;
    });

    cumulativeReviews = [...cumulativeReviews, ...monthReviews];

    const monthAverageRating = monthReviews.length ? getAverageRating(monthReviews) : null;
    const monthPositiveRate = monthReviews.length ? getPositiveRate(monthReviews) : null;

    const cumAverageRating = cumulativeReviews.length ? getAverageRating(cumulativeReviews) : 5;
    const cumPositiveRate = cumulativeReviews.length ? getPositiveRate(cumulativeReviews) : 100;

    const rankingScore = cumulativeTrips * 8 + cumPositiveRate * 0.6 + cumAverageRating * 6;

    const scoreBreakdown = {
      tripCount: { value: cumulativeTrips, weight: 8, contribution: Number((cumulativeTrips * 8).toFixed(1)) },
      positiveRate: { value: cumPositiveRate, weight: 0.6, contribution: Number((cumPositiveRate * 0.6).toFixed(1)) },
      averageRating: { value: cumAverageRating, weight: 6, contribution: Number((cumAverageRating * 6).toFixed(1)) },
    };

    trend.push({
      month: targetDate.toLocaleDateString('zh-CN', { month: 'short' }),
      fullMonth: targetDate.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' }),
      monthStart: monthStart.toISOString(),
      monthEnd: monthEnd.toISOString(),
      cumulativeTrips,
      newTripsThisMonth: monthCompletedRides.length,
      cumulativeReviewCount: cumulativeReviews.length,
      newReviewsThisMonth: monthReviews.length,
      monthAverageRating,
      monthPositiveRate,
      cumulativeAverageRating: cumAverageRating,
      cumulativePositiveRate: cumPositiveRate,
      rankingScore: Number(rankingScore.toFixed(1)),
      scoreBreakdown,
    });
  }

  return trend;
}

export function calculateRankingsForMonth(allProfiles, targetMonthIndex = 0) {
  return [...allProfiles]
    .map((profile, originalIndex) => ({
      ...profile,
      originalIndex,
      trendIndex: targetMonthIndex,
    }))
    .sort((a, b) => {
      const aScore = a.trendData?.[targetMonthIndex]?.rankingScore ?? a.rankingScore;
      const bScore = b.trendData?.[targetMonthIndex]?.rankingScore ?? b.rankingScore;
      return bScore - aScore;
    })
    .map((profile, rank) => ({
      ...profile,
      rank: rank + 1,
    }));
}
