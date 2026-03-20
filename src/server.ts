import "dotenv/config"
import express, { Request, Response, NextFunction } from "express"
import cors from "cors"
// Correct — write .js even though the file is auth.ts
import authRouter from "./routes/auth.js"
import itemsRouter from "./routes/items.js"

const app = express()
const PORT = process.env.PORT ?? 3008

// cors =========
app.use(cors({
    origin: process.env.CORS_ORIGIN,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
}))

// Body Parsing =========
app.use(express.json())

// Routes =========
app.use("/api/auth", authRouter)
app.use("/api/items", itemsRouter)

// Health Check =========
app.get("/api/health", (_req: Request, res: Response) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() })
})

// 404 Handler =========
app.use((req: Request, res: Response) => {
    res.status(404).json({ error: `Route ${req.method} ${req.path} not found.` })
})

// Global Error Handler =========
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err.stack)
    res.status(500).json({ error: "Internal server error." })
})

// Start Server =========
app.listen(PORT, () => {
    console.log(`Server started on port: ${PORT}`)
})