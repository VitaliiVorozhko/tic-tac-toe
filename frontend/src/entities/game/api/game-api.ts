import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { apiRequest } from '@/shared/api'
import type { Game, GameHistoryItem, PagedResult } from '../model/types'

export const gameApi = {
  createGame: () => apiRequest<Game>('/games', { method: 'POST' }),

  getGame: (gameId: string, signal?: AbortSignal) => apiRequest<Game>(`/games/${gameId}`, { signal }),

  makeMove: (gameId: string, position: number) =>
    apiRequest<Game>(`/games/${gameId}/moves`, { method: 'POST', body: { position } }),

  getHistory: (page: number, pageSize: number, signal?: AbortSignal) =>
    apiRequest<PagedResult<GameHistoryItem>>('/history', { query: { page, pageSize }, signal }),
}

export const gameQueries = {
  all: () => ['games'] as const,

  detail: (gameId: string) =>
    queryOptions({
      queryKey: [...gameQueries.all(), 'detail', gameId],
      queryFn: ({ signal }) => gameApi.getGame(gameId, signal),
    }),

  history: (page: number, pageSize: number) =>
    queryOptions({
      queryKey: [...gameQueries.all(), 'history', { page, pageSize }],
      queryFn: ({ signal }) => gameApi.getHistory(page, pageSize, signal),
      // Keep the current page visible while the next one loads.
      placeholderData: keepPreviousData,
    }),
}
