import { infiniteQueryOptions, keepPreviousData, queryOptions } from '@tanstack/react-query'
import { apiRequest } from '@/shared/api'
import type { Game, GameHistoryItem, GameSetup, HistoryFilters, PagedResult } from '../model/types'

/** Enough cards to fill a desktop screen in two columns. */
const HISTORY_PAGE_SIZE = 12

export const gameApi = {
  createGame: (setup: GameSetup) =>
    apiRequest<Game>('/games', {
      method: 'POST',
      body: { mode: setup.mode, difficulty: setup.mode === 'VsBot' ? setup.difficulty : null, side: setup.side },
    }),

  getGame: (gameId: string, signal?: AbortSignal) => apiRequest<Game>(`/games/${gameId}`, { signal }),

  makeMove: (gameId: string, position: number) =>
    apiRequest<Game>(`/games/${gameId}/moves`, { method: 'POST', body: { position } }),

  getHistory: (page: number, pageSize: number, filters: HistoryFilters, signal?: AbortSignal) =>
    apiRequest<PagedResult<GameHistoryItem>>('/history', {
      query: { page, pageSize, result: filters.result, mode: filters.mode },
      signal,
    }),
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

  /**
   * Finished games, page after page ("Show more"). Filtering happens on the server, so every page and the total
   * already match the filters. Pages, not numbered pages on screen: the list is grouped by day,
   * and a page boundary would cut a day in two.
   */
  history: (filters: HistoryFilters) =>
    infiniteQueryOptions({
      queryKey: [...gameQueries.all(), 'history', filters],
      queryFn: ({ pageParam, signal }) => gameApi.getHistory(pageParam, HISTORY_PAGE_SIZE, filters, signal),
      initialPageParam: 1,
      getNextPageParam: (last) => (last.page * last.pageSize < last.totalCount ? last.page + 1 : undefined),
      // While another filter loads, the previous list stays on screen instead of a blank skeleton.
      placeholderData: keepPreviousData,
    }),
}
