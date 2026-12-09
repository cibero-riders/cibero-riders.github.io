export const editorialLengths = ["Micro: 10–40", "Scurt: 40–100", "Mediu: 100–250", "Lung: 250–400", "Long-form: 400–800", "Extended: 800–1.500", "Custom"] as const;
export const editorialVibes = ["Auto", "Inspirațional", "Reflexiv", "Filosofic", "Antreprenorial", "Autentic", "Educațional", "Emoțional", "Direct & Bold", "Documentar", "Custom"] as const;
/** Fail closed until storage and token limits can guarantee long-form. */
export function canRequestLength(length: string): boolean { return editorialLengths.includes(length as typeof editorialLengths[number]) && !["Long-form: 400–800", "Extended: 800–1.500", "Custom"].includes(length); }
