
import {
    saveEmail,
    listEmails,
    updateStatus
} from "../../database/db.js";

// Save email
export function createEmail(record) {
    return saveEmail(record);
}

// Fetch all emails
export function findAllEmails() {
    return listEmails();
}

// Update application status
export function updateEmailStatus(id, status) {
    return updateStatus(id, status);
}
