import { describe, expect, it } from "vitest";
import { tutorCompletion } from "./completion";
import { durationHistory, tutorAttempt, tutorSession } from "./testFixtures";
const preferences = { id: "preferences" as const, goal: "", explanationLanguage: "pt" as const, ignoredEvidenceIds: [] };
describe("completion presentation", () => {
  it("shows specific success without inventing a previous answer", () => {
    const session = tutorSession({ attempts: [tutorAttempt()] });
    expect(tutorCompletion(session, [], preferences)).toEqual({ achievement: session.task.successCriteria, assisted: false, comparison: undefined });
    expect(tutorCompletion({ ...session, attempts: [tutorAttempt(), tutorAttempt({ id: "retry", supportUsed: true })] }, [], preferences).assisted).toBe(true);
  });
  it("compares the same skill with support and interval", () => {
    const [previous, current] = durationHistory();
    expect(tutorCompletion(current, [previous], preferences).comparison).toMatchObject({ days: 1, previousSupported: true, currentSupported: false });
    expect(tutorCompletion({ ...current, skill: { ...current.skill!, conceptId: "polite-requests" } }, [previous], preferences).comparison).toBeUndefined();
  });
  it("never claims achievement for uncertain, disputed, excluded or empty attempts", () => {
    const attempt = tutorAttempt();
    for (const attempts of [[], [{ ...attempt, disputed: true }], [{ ...attempt, feedback: { ...attempt.feedback, status: "uncertain" as const } }]]) {
      expect(tutorCompletion(tutorSession({ attempts }), [], preferences).achievement).toBeUndefined();
    }
    expect(tutorCompletion(tutorSession({ attempts: [attempt] }), [], { ...preferences, ignoredEvidenceIds: [`tutor:${attempt.id}`] }).achievement).toBeUndefined();
    expect(tutorCompletion(tutorSession({ attempts: [{ ...attempt, feedback: { ...attempt.feedback, status: "partial", skill: { ...attempt.feedback.skill!, result: "demonstrated" } } }] }), [], preferences).achievement).toBeTruthy();
  });
});

import { tutorSkillStates } from "./learning";
import { localizeTutorText } from "./localization";
it("explains skill states in ordinary language in both interfaces", () => {
  for (const label of Object.values(tutorSkillStates)) {
    expect(label).not.toMatch(/independente|transferência|evidência consistente/i);
    expect(localizeTutorText(label, "en")).not.toBe(label);
    expect(localizeTutorText(label, "en")).not.toMatch(/independent|transfer|consistent evidence/i);
  }
});

it("describes only the demonstrated skill when the whole task was not met", () => {
  const attempt = tutorAttempt();
  const session = tutorSession({ attempts: [{ ...attempt, feedback: { ...attempt.feedback, status: "not_met" } }] });
  expect(tutorCompletion(session, [], preferences).achievement).toBe(attempt.feedback.skill!.label);
  expect(tutorCompletion(session, [], preferences).achievement).not.toBe(session.task.successCriteria);
});
