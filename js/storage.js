// 저장소 추상화. 게임 코드는 이 인터페이스(get/set/remove, 모두 async)만 사용합니다.
// 지금은 localStorage, 나중에 Capacitor 앱으로 감싸면 Preferences 어댑터로 자동 전환됩니다.

export class LocalStorageAdapter {
  constructor(prefix = 'raccoon-yard:') { this.prefix = prefix; }
  async get(key) {
    try {
      const raw = localStorage.getItem(this.prefix + key);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }
  async set(key, value) {
    try { localStorage.setItem(this.prefix + key, JSON.stringify(value)); } catch { /* 저장 불가 환경(사파리 개인정보 보호 모드 등) */ }
  }
  async remove(key) { try { localStorage.removeItem(this.prefix + key); } catch { /* noop */ } }
}

// Capacitor 네이티브 앱용 (@capacitor/preferences 설치 시 사용)
export class CapacitorPreferencesAdapter {
  constructor(prefs, prefix = 'raccoon-yard:') { this.prefs = prefs; this.prefix = prefix; }
  async get(key) {
    const { value } = await this.prefs.get({ key: this.prefix + key });
    return value ? JSON.parse(value) : null;
  }
  async set(key, value) { await this.prefs.set({ key: this.prefix + key, value: JSON.stringify(value) }); }
  async remove(key) { await this.prefs.remove({ key: this.prefix + key }); }
}

// 메모리 전용 (테스트용)
export class MemoryAdapter {
  constructor() { this.m = new Map(); }
  async get(k) { return this.m.has(k) ? structuredClone(this.m.get(k)) : null; }
  async set(k, v) { this.m.set(k, structuredClone(v)); }
  async remove(k) { this.m.delete(k); }
}

export function createStorage() {
  const cap = globalThis.Capacitor;
  if (cap?.isNativePlatform?.() && cap.Plugins?.Preferences) {
    return new CapacitorPreferencesAdapter(cap.Plugins.Preferences);
  }
  return new LocalStorageAdapter();
}
