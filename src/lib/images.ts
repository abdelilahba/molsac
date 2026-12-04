/**
 * Safely parses raw images from a product into a clean array of URLs (returns [] if none)
 */
export function parseProductImages(imagesInput: any): string[] {
  if (!imagesInput) return [];

  if (Array.isArray(imagesInput)) {
    return imagesInput.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof imagesInput === "string") {
    const trimmed = imagesInput.trim();
    if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.map((item) => String(item).trim()).filter(Boolean);
        }
      } catch {
        // ignore JSON parse error
      }
    }
    if (trimmed.startsWith("/") || trimmed.startsWith("http") || trimmed.startsWith("data:")) {
      return [trimmed];
    }
  }

  return [];
}

/**
 * Safely parses primary image from a product (handles string, JSON-stringified string[], or raw string[])
 */
export function getProductImage(imagesInput: any): string {
  const list = parseProductImages(imagesInput);
  return list.length > 0 ? list[0] : "/images/logo-bidan.png";
}

export function getAllProductImages(imagesInput: any): string[] {
  const list = parseProductImages(imagesInput);
  return list.length > 0 ? list : ["/images/logo-bidan.png"];
}

