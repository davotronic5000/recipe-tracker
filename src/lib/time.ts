/** Parses free-text time fields like "20 min", "1 hr 30 min", "1.5 hrs" into total minutes. */
export function parseCookMinutes(text: string | null | undefined): number | null {
  if (!text) return null;

  const hrMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)\b/i);
  const minMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:minutes?|mins?|m)\b/i);

  let minutes = 0;
  let matched = false;

  if (hrMatch) {
    minutes += parseFloat(hrMatch[1]) * 60;
    matched = true;
  }
  if (minMatch) {
    minutes += parseFloat(minMatch[1]);
    matched = true;
  }

  if (!matched) {
    const bareNumber = text.match(/^\s*(\d+(?:\.\d+)?)\s*$/);
    if (bareNumber) {
      minutes = parseFloat(bareNumber[1]);
      matched = true;
    }
  }

  return matched ? Math.round(minutes) : null;
}
