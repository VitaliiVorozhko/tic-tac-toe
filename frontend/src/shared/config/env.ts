// "/api" is proxied by Vite in development; can be overridden with VITE_API_BASE_URL.
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? '/api'
