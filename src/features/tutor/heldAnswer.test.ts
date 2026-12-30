import { describe, expect, it } from "vitest";
import { delayedCorrection, holdsAnswer, safeHint } from "./heldAnswer";
import { durationHistory, tutorAttempt, tutorSession } from "./testFixtures";

const [origin] = durationHistory();
const first = origin.attempts[0];

describe("clue before correction", () => {
  it("holds the correction only after a first answer that needs work", () => {
    expect(holdsAnswer(tutorSession({ attempts: [first] }))).toBe(true);
    expect(holdsAnswer(tutorSession({ attempts: [tutorAttempt()] }))).toBe(false);
    expect(holdsAnswer(tutorSession())).toBe(false);
    expect(holdsAnswer(origin)).toBe(false);
    expect(holdsAnswer(tutorSession({ attempts: [{ ...first, feedback: { ...first.feedback, status: "uncertain" } }] }))).toBe(false);
  });
  it("lets the learner ask for the answer or dispute the assessment", () => {
    expect(holdsAnswer(tutorSession({ attempts: [{ ...first, answerRevealed: true }] }))).toBe(false);
    expect(holdsAnswer(tutorSession({ attempts: [{ ...first, disputed: true }] }))).toBe(false);
  });
  it("shows the first correction after the retry, unless it was already seen", () => {
    expect(delayedCorrection(tutorSession({ attempts: [first] }))).toBeUndefined();
    expect(delayedCorrection(origin)?.id).toBe(first.id);
    expect(delayedCorrection({ ...origin, attempts: [{ ...first, answerRevealed: true }, origin.attempts[1]] })).toBeUndefined();
  });
  it("discards clues that give the correction away", () => {
    const hint = (text?: string) => safeHint({ ...first.feedback, hint: text });
    expect(hint("Pense: isso já acabou ou continua até hoje?")).toBe("Pense: isso já acabou ou continua até hoje?");
    expect(hint("Use “I have been working for five years”.")).toBeUndefined();
    expect(hint("Troque por been working for.")).toBeUndefined();
    expect(hint(first.feedback.example.english)).toBeUndefined();
    expect(hint(undefined)).toBeUndefined();
    expect(hint("  ")).toBeUndefined();
  });
});
