const STORAGE_KEY = 'ride-buddy-board:v1';

export function loadState(fallbackState) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallbackState;

    return {
      ...fallbackState,
      ...JSON.parse(raw),
    };
  } catch (error) {
    console.warn('读取本地拼车数据失败，已使用默认数据。', error);
    return fallbackState;
  }
}

export function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
