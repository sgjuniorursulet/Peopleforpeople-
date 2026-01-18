export type StoredUser = {
    id?: string;
    email?: string;
    name?: string;
    role?: string;
};

export function getStoredUser(): StoredUser | null {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem("loggedInUser");
    if (!raw) return null;
    try {
        return JSON.parse(raw) as StoredUser;
    } catch {
        return null;
    }
}

export function getUserStorageKey(prefix: string, fallback = "guest"): string {
    const user = getStoredUser();
    const id = user?.id || user?.email || fallback;
    return `${prefix}_${id}`;
}

export function loadFromStorage<T>(key: string, fallback: T): T {
    if (typeof window === "undefined") return fallback;
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    try {
        return JSON.parse(raw) as T;
    } catch {
        return fallback;
    }
}

export function saveToStorage<T>(key: string, value: T): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(key, JSON.stringify(value));
}
