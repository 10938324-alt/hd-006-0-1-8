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

export function getMonthlyRatingTrend(reviews, months = 3) {
  if (!reviews.length) return [];

  const now = new Date();
  const trend = [];

  for (let i = months - 1; i >= 0; i--) {
    const targetDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthStart = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);
    const monthEnd = new Date(targetDate.getFullYear(), targetDate.getMonth() + 1, 0, 23, 59, 59);

    const monthReviews = reviews.filter((review) => {
      const reviewDate = new Date(review.createdAt);
      return reviewDate >= monthStart && reviewDate <= monthEnd;
    });

    const avgRating = monthReviews.length ? getAverageRating(monthReviews) : null;

    trend.push({
      month: targetDate.toLocaleDateString('zh-CN', { month: 'short' }),
      fullMonth: targetDate.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long' }),
      averageRating: avgRating,
      reviewCount: monthReviews.length,
    });
  }

  return trend;
}
