/**
 * Converts question-phrased entry titles into clean, topic-wise learning titles
 * while preserving technical terms, code identifiers, and parenthetical context.
 */
export function normalizeTopicTitle(
  raw: string,
  overrides?: Record<string, string>,
  id?: string
): string {
  if (id && overrides && overrides[id]) {
    return overrides[id];
  }

  let title = raw.trim().replace(/\*\*/g, "");

  // Strip trailing question mark
  title = title.replace(/\?+$/, "").trim();

  // Strip common interview question prefixes
  const prefixes: RegExp[] = [
    /^what (?:is|are) the (?:exact )?(?:difference|differences) between /i,
    /^what (?:is|are) (?:a |an |the )?/i,
    /^why (?:is|are|do|does|did|should|must|can't|cannot) /i,
    /^how (?:is|are|do|does|did|can|to) /i,
    /^when (?:should|do|does|to) (?:you |we )?(?:use|choose|prefer|avoid) /i,
    /^explain (?:the )?/i,
    /^compare (?:and contrast )?/i,
    /^differentiate between /i,
    /^describe (?:the )?/i,
    /^walk through /i,
    /^how would you (?:design|implement|debug|handle|solve|prevent|troubleshoot) /i,
  ];

  for (const rx of prefixes) {
    if (rx.test(title)) {
      title = title.replace(rx, "").trim();
      break;
    }
  }

  // Clean leading connector words left over after prefix removal
  title = title
    .replace(/^(?:the |a |an )/i, "")
    .replace(/\s+work in (?:java|spring boot|spring|microservices)$/i, " — Internal Working")
    .replace(/\s+work$/i, " — Internal Working")
    .replace(/—and explain exact criteria for /i, "— ")
    .trim();

  if (title.length > 0) {
    title = title.charAt(0).toUpperCase() + title.slice(1);
  }

  return title;
}
