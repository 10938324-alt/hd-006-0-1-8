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
