const ALLOWED_TYPES = ["JOB_OPPORTUNITY", "ASSESSMENT", "INTERVIEW", "SELECTION", "REJECTION", "OTHER",];

function normalizeText(value = "") {
    return String(value).toLowerCase().replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'")
        .replace(/&quot;/g, '"').replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function evidenceExists(evidence, source) {
    if (!evidence || !source) return false;
    return normalizeText(source).includes(normalizeText(evidence));
}

function cleanUrl(url = "") {
    return String(url).replace(/[),.;]+$/, "");
}

function validateField(field, source, fieldName) {
    if (!field || typeof field !== "object") {
        return null;
    }

    const { value, evidence } = field;

    if (value === null || value === undefined || String(value).trim() === "") {
        return null;
    }

    if (typeof evidence !== "string" || !evidenceExists(evidence, source)) {
        console.log(`VALIDATION FAILED: ${fieldName} evidence not found`);
        return null;
    }


    if (fieldName !== "eligibility" && !normalizeText(evidence).includes(normalizeText(value))) {
        console.log(`VALIDATION FAILED: ${fieldName} value unsupported`);
        return null;
    }

    return String(value).trim();
}

function validateDeadline(field, source) {
    const value = validateField(field, source, "deadline");

    if (!value) return null;
    const evidence = normalizeText(field.evidence);
    const deadlineContext = /\b(registration|register|application|apply|applying|last date|deadline|submission)\b/i;

    if (!deadlineContext.test(evidence)) {
        console.log("VALIDATION FAILED: deadline is not an application deadline");
        return null;
    }
    return value;
}

function validateApplicationUrl(field, source) {

    const value = validateField(field, source, "application_url");
    if (!value) return null;

    const urls = source.match(/https?:\/\/[^\s<>"']+/gi) || [];

    const matchedUrl = urls.some(
        (url) =>
            normalizeText(cleanUrl(url)) === normalizeText(cleanUrl(value))
    );

    if (!matchedUrl) {
        console.log("VALIDATION FAILED: URL not found in email");
        return null;
    }
    return cleanUrl(value);
}

export function validatePlacementExtraction(data, source) {
    return {
        company: validateField(data.company, source, "company"),
        role: validateField(data.role, source, "role"),
        package: validateField(data.package, source, "package"),
        eligibility: validateField(data.eligibility, source, "eligibility"),
        deadline: validateDeadline(data.deadline, source),
        location: validateField(data.location, source, "location"),
        application_url: validateApplicationUrl(data.application_url, source),
        email_type: ALLOWED_TYPES.includes(String(data.email_type || "").trim().toUpperCase())

            ? String(data.email_type).trim().toUpperCase()

            : "OTHER",
    };
}