import express, { type Application, type Request, type Response } from "express";
import path from "node:path";
import cors from "cors"
import cookieParser from "cookie-parser"
import { errorHandler } from "./common/middleware/error.middleware.js";
import { env } from "./common/config/env.js"

export function createApplication(): Application {
    const app = express()
    app.set("trust proxy", true)
    app.use(
    cors({
        origin: env.APP_URL, 
        credentials: true, 
    }));
    app.use(cookieParser())
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));
    app.use("/public", express.static(path.resolve(process.cwd(), "public")));
    app.use("/api", (_req, res) => {
        res.status(404).json({ success: false, message: "API route not found" });
    });
    app.use((req, _res, next) => {
        console.log("REQ:", req.method, req.url);
        next();
    });

    // API routes
    app.get("/health", (_req: Request, res: Response): void => {
        res.status(200).json({ status: "UP", timestamp: new Date().toISOString() });
    });
    app.get("/", (_req, res) => {
        res.status(200).json({success: true, message: "Server is running"});
    })

    // GLOBAL ERROR HANDLER
    // It catches ZodErrors, ApiErrors, and raw errors, formatting them into standard JSON responses.
    app.use(errorHandler);

    return app
}
