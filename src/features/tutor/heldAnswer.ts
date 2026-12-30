import type { TutorFeedback, TutorSession } from "./types";

/** After a first answer that needs work, the learner gets a clue and rebuilds it before
 * seeing the correction. Presentation only: the retry still counts as supported. */
export function holdsAnswer(session: TutorSession): boolean {
  const [first] = session.attempts;
  if (session.attempts.length !== 1 || first.answerRevealed || first.disputed) return false;
  const { status, skill } = first.feedback;
  return status === "partial" || status === "not_met" || (status === "met" && skill?.result === "needs_work");
}

/** The first answer's correction, shown with the feedback on the retry if it was not seen before. */
export function delayedCorrection(session: TutorSession) {
  const [first] = session.attempts;
  return session.attempts.length === 2 && !first.answerRevealed && !first.disputed && first.feedback.points.length ? first : undefined;
}

const words = (text: string): string[] => text.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];

/** The model's clue, unless it is missing or gives the correction away. */
export function safeHint(feedback: TutorFeedback): string | undefined {
  const hint = feedback.hint?.trim();
  if (!hint) return undefined;
  const hintWords = words(hint);
  const text = ` ${hintWords.join(" ")} `;
  const contains = (answer: string) => { const phrase = words(answer).join(" "); return !!phrase && text.includes(` ${phrase} `); };
  if (contains(feedback.example.english)) return undefined;
  for (const point of feedback.points) {
    if (contains(point.revised)) return undefined;
    const original = new Set(words(point.original));
    const added = [...new Set(words(point.revised))].filter(word => !original.has(word));
    if (added.length && added.every(word => hintWords.includes(word))) return undefined;
  }
  return hint;
}
