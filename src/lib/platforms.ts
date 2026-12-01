// Nombre legible de la plataforma de una liga (para mostrar "Instagram",
// "Google Drive"… en lugar de la dirección)
const KNOWN: [RegExp, string][] = [
  [/(^|\.)instagram\.com$/, "Instagram"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/(^|\.)(youtube\.com|youtu\.be)$/, "YouTube"],
  [/(^|\.)(drive|docs)\.google\.com$/, "Google Drive"],
  [/(^|\.)dropbox\.com$/, "Dropbox"],
  [/(^|\.)(facebook\.com|fb\.com|fb\.watch)$/, "Facebook"],
  [/(^|\.)pinterest\.[a-z.]+$/, "Pinterest"],
  [/(^|\.)behance\.net$/, "Behance"],
  [/(^|\.)vimeo\.com$/, "Vimeo"],
  [/(^|\.)canva\.com$/, "Canva"],
  [/(^|\.)notion\.(so|site)$/, "Notion"],
  [/(^|\.)figma\.com$/, "Figma"],
  [/(^|\.)linkedin\.com$/, "LinkedIn"],
  [/(^|\.)(x\.com|twitter\.com)$/, "X"],
  [/(^|\.)wetransfer\.com$/, "WeTransfer"],
  [/(^|\.)(wa\.me|whatsapp\.com)$/, "WhatsApp"],
  [/(^|\.)spotify\.com$/, "Spotify"],
];

export function platformName(url: string) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    return KNOWN.find(([re]) => re.test(host))?.[1] ?? host.replace(/^www\./, "");
  } catch {
    return "Liga";
  }
}
