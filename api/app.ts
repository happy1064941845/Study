/**
 * This is a API server
 */

import express, {
  type Request,
  type Response,
  type NextFunction,
} from 'express'
import cors from 'cors'
import path from 'path'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import authRoutes from './routes/auth.js'
import courseRoutes from './routes/courses.js'
import progressRoutes from './routes/progress.js'
import labRoutes from './routes/lab.js'
import tutorRoutes from './routes/tutor.js'
import checkpointRoutes from './routes/checkpoint.js'
import settingsRoutes from './routes/settings.js'
import meRoutes from './routes/me.js'
import videoRoutes from './routes/videos.js'

// for esm mode
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// load env
dotenv.config()

const app: express.Application = express()

app.use(cors())
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

/**
 * API Routes
 */
app.use('/api/auth', authRoutes)
app.use('/api/me', meRoutes)
app.use('/api', courseRoutes)
app.use('/api/progress', progressRoutes)
app.use('/api/lab', labRoutes)
app.use('/api/tutor', tutorRoutes)
app.use('/api/checkpoint', checkpointRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/videos', videoRoutes)

/**
 * health
 */
app.use(
  '/api/health',
  (req: Request, res: Response, next: NextFunction): void => {
    res.status(200).json({ success: true, message: 'ok' })
  },
)

/**
 * error handler middleware
 */
app.use((error: Error, req: Request, res: Response, next: NextFunction) => {
  console.log('[api] internal error', error)
  res.status(500).json({ success: false, error: 'Server internal error' })
})

/**
 * 404 handler
 */
app.use((req: Request, res: Response) => {
  res.status(404).json({ success: false, error: 'API not found' })
})

export default app