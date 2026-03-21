import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const baseURL = process.env.EXPO_PUBLIC_API_URL;

type AuthBridge = {
    getToken: () => string | null;
    logout: () => void;
};

let authBridge: AuthBridge = {
    getToken: () => null,
    logout: () => {},
};

export const bindAuthToAxios = (bridge: AuthBridge) => {
    authBridge = bridge;
};

export const axiosInstance = axios.create({
    baseURL,
    timeout: 15000,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
});

axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = authBridge.getToken();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    error => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
    response => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            authBridge.logout();
        }

        return Promise.reject(error);
    }
);
