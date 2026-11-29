
import { apiRequest } from "@/lib/api";
import {
    AuthResponse,
    LoginInput,
    RegisterInput,
} from "../types/user";

export const loginUser = async (
    credentials: LoginInput
): Promise<AuthResponse> => {
    const response = await apiRequest<AuthResponse>(
        "/auth/login",
        {
            method: "POST",
            body: JSON.stringify(credentials),
        }
    );

    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(response.data.user));

    return response;
};

export const registerUser = async (
    userData: RegisterInput
): Promise<AuthResponse> => {
    const response = await apiRequest<AuthResponse>(
        "/auth/register",
        {
            method: "POST",
            body: JSON.stringify(userData),
        }
    );

    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(response.data.user));

    return response;
};

export const logoutUser = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
};
