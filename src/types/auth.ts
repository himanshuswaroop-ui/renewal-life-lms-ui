// types/auth.ts
export interface LoginResponse {
    data: {
        jwtToken: string;
        permissions: string[];
        user: {
            userId: number;
            email: string;
            firstName: string;
            lastName: string;
            roleName: string;
            empCode: string;
        };
    };
    statusCode?: number;
}

export interface RefreshTokenResponse {
    data: {
        jwtToken: string;
        user: {
            userId: number;
            email: string;
            firstName: string;
            lastName: string;
            roleName: string;
            empCode: string;
        };
    };
    statusCode?: number;
}

export interface LogoutResponse {
    message: string;
    statusCode?: number;
}
