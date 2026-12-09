export const STORAGE_KEY = "aether-command-center-v1";

export function clearAetherStorage() {
  localStorage.removeItem(STORAGE_KEY);
}
