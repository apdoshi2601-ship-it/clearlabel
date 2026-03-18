const PROFILE_KEY = 'clearlabel_profile';

const DEFAULT_PROFILE = {
  health_goal: null,
  diet: null,
  avoid: [],
  scan_history: [],
};

export function getProfile() {
  try {
    const stored = localStorage.getItem(PROFILE_KEY);
    if (stored) return JSON.parse(stored);
  } catch {}
  return null;
}

export function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
}

export function isProfileComplete(profile) {
  return profile && profile.health_goal && profile.diet;
}

export function addToHistory(profile, productId) {
  if (!profile.scan_history) profile.scan_history = [];
  // Remove duplicate if exists
  profile.scan_history = profile.scan_history.filter(h => h.product_id !== productId);
  // Add to front
  profile.scan_history.unshift({
    product_id: productId,
    timestamp: Date.now(),
  });
  // Keep last 50
  profile.scan_history = profile.scan_history.slice(0, 50);
  saveProfile(profile);
}

export { DEFAULT_PROFILE };
