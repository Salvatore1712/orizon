//Check incoming text: return it trimmed, or null if empity or too long
export function cleanText(value, max){
    if(typeof value !== "string") return null
    const trimmed = value.trim()
    return trimmed !== "" && trimmed.length <= max ? trimmed : null
}

// An email shaped like something@something.something, saved in lowercase
export function validEmail(value) {
    const cleaned = cleanText(value, 120);
    return cleaned && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned) ? cleaned.toLowerCase() : null;
}

// A non-empty list of ids (positive integers), without duplicates
export function idList(value) {
    if (!Array.isArray(value) || value.length === 0) return null;
    if (!value.every((id) => Number.isInteger(id) && id > 0)) return null;
    return [...new Set(value)];
}

// A date in the YYYY-MM-DD format
export function validDate(value) {
    return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}