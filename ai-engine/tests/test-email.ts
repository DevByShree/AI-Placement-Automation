
import { classifyEmail } from "../services/classifier-service.js";
import { extractPlacementDetails } from "../services/extractor-service.js";

const email = {
    subject: "Placement Opportunity at CallerSquad || AI Powered Tele solutions",
    body: `
            Company: CallerSquad
            Role: Relationship Manager – Tele Partner Success
            Eligible Programmes: MBA, BBA, Btech, MCA, BCA, Bsc Cybersecurity
            Eligible Branches: All
            Passing Batch: 2026, 2027
            CTC: Highly competitive. Will be disclosed during screening process after reviewing applications received.
            Job Location: Indore, MP
            Work Mode: On-site
            Selection Process: Virtual
            Tentative Joining: ASAP
            Registration Timeline: 28.11.2026, 11AM
            Registration Link: https://forms.gle/2FuDVc6tf9s1hmBg6
            `
};

async function testEmail() {
    try {
        console.log("\n========== CLASSIFICATION ==========\n");
        const classification = await classifyEmail(email);

        console.log("CLASSIFICATION RESULT:", classification);
        console.log("\n========== EXTRACTION ==========\n");

        const extraction = await extractPlacementDetails(email);
        console.log("EXTRACTION RESULT:", extraction);

    } catch (error) {
        console.error("TEST FAILED:", error);
    }
}

testEmail();
