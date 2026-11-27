import express from "express";

import {
    getEmails,
    analyzeEmail,
    updateApplicationStatus
} from "../controllers/gmails.js";

import {
    healthCheck
} from "../controllers/health.js";

const router = express.Router();

router.get("/health", healthCheck);

router.get("/emails", getEmails);
router.post("/analyze", analyzeEmail);

router.patch("/emails/:id/status", updateApplicationStatus);

export default router;