// src/features/users/userAPI.ts
import axios, { AxiosError } from "axios";

/* =========================
   TYPES
========================= */

export interface UserPayload {
  username: string;
  email: string;
  role: string;
  password?: string;
}

export interface UserResponse {
  id: number;
  username: string;
  email: string;
  role: string;
}

/* =========================
   CONFIG AXIOS
========================= */

const API_URL = "http://localhost:8000/api";

function authHeader(token: string) {
  return {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  };
}

/* =========================
   GET USERS
========================= */

export async function fetchUsers(token: string): Promise<UserResponse[]> {
  try {
    const { data } = await axios.get<UserResponse[]>(
      `${API_URL}/users/`,
      authHeader(token)
    );
    return data;
  } catch (error) {
    const err = error as AxiosError;
    throw err.response?.data ?? { error: "Erreur récupération users" };
  }
}

/* =========================
   DELETE USER
========================= */

export async function deleteUser(id: number, token: string): Promise<void> {
  try {
    await axios.delete(`${API_URL}/users/${id}/`, authHeader(token));
  } catch (error) {
    const err = error as AxiosError;
    throw err.response?.data ?? { error: "Erreur suppression" };
  }
}

/* =========================
   UPDATE USER (PATCH ✔)
========================= */

export async function updateUser(
  user: UserResponse,
  token: string
): Promise<UserResponse> {
  try {
    const payload: Partial<UserPayload> = {
      username: user.username,
      email: user.email,
      role: user.role,
    };

    const { data } = await axios.patch<UserResponse>(
      `${API_URL}/users/${user.id}/`,
      payload,
      authHeader(token)
    );

    return data;
  } catch (error) {
    const err = error as AxiosError;
    throw err.response?.data ?? { error: "Erreur modification user" };
  }
}
