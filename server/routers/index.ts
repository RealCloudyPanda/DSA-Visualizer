import { router } from '../trpc'
import { catalogRouter } from './catalog'
import { planRouter } from './plan'
import { attemptRouter, mockRouter, progressRouter } from './progress'

export const appRouter = router({ catalog: catalogRouter, plan: planRouter, progress: progressRouter, attempt: attemptRouter, mock: mockRouter })
export type AppRouter = typeof appRouter
