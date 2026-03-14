import express    from 'express'
import mongoose   from 'mongoose'
import cors       from 'cors'
import dotenv     from 'dotenv'
import familyRouter from './routes/family.js'

dotenv.config()

const app  = express()
const PORT = process.env.PORT || 3001
const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/familytree'

const corsOptions = {
  origin: '*',
  methods: ['GET', 'PUT', 'POST', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}
app.options('*', cors(corsOptions))   // handle preflight for all routes
app.use(cors(corsOptions))
app.use(express.json())

app.use('/api/family', familyRouter)

mongoose.connect(MONGO_URI)
  .then(() => {
    console.log('MongoDB connected:', MONGO_URI)
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`))
  })
  .catch(err => {
    console.error('MongoDB connection failed:', err.message)
    process.exit(1)
  })
