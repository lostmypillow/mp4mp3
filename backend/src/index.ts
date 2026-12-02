import express, { type Express, Response } from 'express'
import ConvertRouter from './routes/convert.js'
import UploadRouter from './routes/upload.js'
import DownloadRouter from './routes/download.js'
import cors from 'cors'
import path from 'node:path'
import ConvertRouterV2 from './routes/v2/convert.js'

const app: Express = express()
const staticPath = path.join(import.meta.dirname, 'public')

app.use(
    cors({
        origin: [
            'http://localhost:3000',
            'http://localhost:5173',
            'http://localhost:5174',
            'https://mp4mp3-dev.lostmypillow.com',
            'https://mp4mp3-prod.lostmypillow.com',
            'https://mp4mp3-public.lostmypillow.com',
            /^https:\/\/([a-z0-9-]+\.)?mp4mp3\.pages\.dev$/,
        ],
        methods: ['GET', 'POST', 'OPTIONS'],
        credentials: true,
    })
)
app.use(express.json())
app.use('/upload', UploadRouter)
app.use('/download', DownloadRouter)
app.use('/convert', ConvertRouter)
app.use('/api/v2/convert', ConvertRouterV2)
app.use(express.static(staticPath))
app.get('{*splat}', (res: Response) => {
    res.sendFile(path.join(staticPath, 'index.html'))
})
export default app
