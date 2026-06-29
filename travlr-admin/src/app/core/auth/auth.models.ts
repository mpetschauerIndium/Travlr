export interface AuthUser {
  name: string;
  username: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterRequest extends LoginCredentials {
  name: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}
