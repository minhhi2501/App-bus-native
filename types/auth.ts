export interface IUser {
    _id: string;
    full_name: string;
    email: string;
    phone?: string | null;
    gender?: string | null;
    date_of_birth?: string | null;
    occupation?: string | null;
    province?: string | null;
    district?: string | null;
    ward?: string | null;
    address_detail?: string | null;
    is_priority_user?: boolean;
    priority_user?: string | null;
    image_proof?: string | null;
    role: 'admin' | 'user';
    active: boolean;
}

export interface IAuthPayload {
    user: IUser;
    token: string;
}
