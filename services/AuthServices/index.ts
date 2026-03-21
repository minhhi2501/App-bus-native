import { axiosInstance } from '@/services/axiosInstance';
import { ApiResponse } from '../type';

class AuthService {
    api = axiosInstance;

    async login(body: object): Promise<ApiResponse<any>> {
        const response = await this.api.post('/users/login', body);
        return response.data;
    }

    async register(body: object): Promise<ApiResponse<any>> {
        const response = await this.api.post('/users/register', body);
        return response.data;
    }
}

export const authService = new AuthService();
