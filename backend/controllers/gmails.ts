import type { Request, Response, NextFunction } from "express";

import { findAllEmails } from "../repositories/emailRepository.js";
import {
    processEmail,
    changeApplicationStatus,
} from "../services/emailService.js";

export function getEmails(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const emails = findAllEmails();

        return res.json({
            success: true,
            count: emails.length,
            emails,
        });
    } catch (error) {
        next(error);
    }
}


export async function analyzeEmail(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const result = await processEmail(req.body);

        return res.status(200).json({
            success: true,
            message: "Email analyzed successfully",
            ...result,
        });
    } catch (error) {
        next(error);
    }
}


export function updateApplicationStatus(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const id = Number(req.params.id);
        const status = req.body?.status;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                error: "Invalid email ID.",
            });
        }

        if (!status) {
            return res.status(400).json({
                success: false,
                error: "Status is required.",
            });
        }

        const result = changeApplicationStatus(id, status);

        if (!result.changes) {
            return res.status(404).json({
                success: false,
                error: "Email record not found.",
            });
        }

        return res.json({
            success: true,
            updated: true,
            message: "Application status updated successfully.",
        });
    } catch (error) {
        next(error);
    }
}