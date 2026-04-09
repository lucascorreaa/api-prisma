import 'dotenv/config'
import express from 'express'
import { logger } from './middlewares/logger.middleware.js'
import authRoutes from './routes/auth.routes.js'

const app = express()

app.use(express.json())
app.use(logger)

app.use('/auth', authRoutes)

app.listen(3000, () => {
  console.log('API rodando em http://localhost:3000')
})