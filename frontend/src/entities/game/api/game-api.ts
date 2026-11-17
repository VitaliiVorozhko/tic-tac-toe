import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { apiRequest } from '@/shared/api'
import type { Game, GameHistoryItem, GameSetup, PagedResult } from '../model/types'

export const gameApi = {
  createGame: (setup: GameSetup) =>
    apiRequest<Game>('/games', {
      method: 'POST',
      body: { mode: setup.mode, difficulty: setup.mode === 'VsBot' ? setup.difficulty : null, side: setup.side },
    }),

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
      // A game changes only through this user's own requests, and their answers are written into the cache.
      // Without this a page that opens with a prefilled game would refetch it at once; for a new game where
      // the bot moves first, that would show the bot's opening move before its "thinking" pause.
      staleTime: 10_000,
    }),

  history: (page: number, pageSize: number) =>
    queryOptions({
      queryKey: [...gameQueries.all(), 'history', { page, pageSize }],
      queryFn: ({ signal }) => gameApi.getHistory(page, pageSize, signal),
      // Keep the current page visible while the next one loads.
      placeholderData: keepPreviousData,
    }),
}
