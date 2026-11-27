import { Request, Response } from "express";

export interface ControllerContext {
    req: Request;
    res: Response;
}

export function healthCheck({ req, res }: ControllerContext) {
    res.json({
        ok: true,
        service: "placement-automation-api",
        message: "API is running successfully"
    });
}
