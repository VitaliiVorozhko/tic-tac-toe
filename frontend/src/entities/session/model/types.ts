export interface SessionUser {
  id: string
  username: string
  displayName: string
}

export interface AuthResponse {
  accessToken: string
  expiresAt: string
  user: SessionUser
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface RegisterData {
  username: string
  password: string
  displayName?: string
}
