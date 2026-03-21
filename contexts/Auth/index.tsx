import { IAuthPayload, IUser } from '@/types/auth';
import { bindAuthToAxios } from '@/services/axiosInstance';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform } from 'react-native';

const STORAGE_KEY = '@app/auth-session';

type StoredSession = {
    user: IUser | null;
    token: string | null;
};

function clonePlain<T>(value: T): T {
    return JSON.parse(JSON.stringify(value)) as T;
}

async function loadSession(): Promise<StoredSession> {
    try {
        let raw: string | null = null;
        if (Platform.OS === 'web') {
            if (typeof window !== 'undefined') {
                raw = window.localStorage.getItem(STORAGE_KEY);
            }
        } else {
            raw = await AsyncStorage.getItem(STORAGE_KEY);
        }
        if (!raw) return { user: null, token: null };
        const parsed = JSON.parse(raw) as StoredSession;
        return {
            user: parsed.user ?? null,
            token: parsed.token ?? null,
        };
    } catch {
        return { user: null, token: null };
    }
}

async function saveSession(user: IUser | null, token: string | null): Promise<void> {
    const payload = JSON.stringify({ user, token } satisfies StoredSession);
    if (Platform.OS === 'web') {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(STORAGE_KEY, payload);
        }
        return;
    }
    await AsyncStorage.setItem(STORAGE_KEY, payload);
}

async function clearSession(): Promise<void> {
    if (Platform.OS === 'web') {
        if (typeof window !== 'undefined') {
            window.localStorage.removeItem(STORAGE_KEY);
        }
        return;
    }
    await AsyncStorage.removeItem(STORAGE_KEY);
}

type AuthContextType = {
    user: IUser | null;
    token: string | null;
    isAuthenticated: boolean;
    setAuth: (payload: IAuthPayload) => void;
    updateUser: (user: IUser) => void;
    logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<IUser | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const tokenRef = useRef<string | null>(null);
    tokenRef.current = token;

    useEffect(() => {
        let cancelled = false;
        void (async () => {
            const { user: u, token: t } = await loadSession();
            if (!cancelled) {
                setUser(u);
                setToken(t);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, []);

    const setAuth = useCallback((payload: IAuthPayload) => {
        const u = clonePlain(payload.user);
        setUser(u);
        setToken(payload.token);
        void saveSession(u, payload.token);
    }, []);

    const updateUser = useCallback((nextUser: IUser) => {
        const u = clonePlain(nextUser);
        setUser(u);
        setToken(currentToken => {
            void saveSession(u, currentToken);
            return currentToken;
        });
    }, []);

    const logout = useCallback(() => {
        setUser(null);
        setToken(null);
        void clearSession();
    }, []);

    useEffect(() => {
        bindAuthToAxios({
            getToken: () => tokenRef.current,
            logout,
        });
    }, [logout]);

    const value = useMemo(
        () => ({
            user,
            token,
            isAuthenticated: Boolean(token),
            setAuth,
            updateUser,
            logout,
        }),
        [user, token, setAuth, updateUser, logout]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }

    return context;
}
