import { expect, it } from "vitest";
import { DEFAULT_LEARNING_PROFILE } from "@/features/settings/learningProfile";
import { TUTOR_CONCEPTS, tutorConceptForTask } from "./catalog";
import { DEFAULT_TUTOR_PREFERENCES, nextTutorReview, nextTutorSkill, tutorRecommendation } from "./model";
import { DAY, tutorAttempt, tutorSession } from "./testFixtures";
import type { TutorSession } from "./types";

/** Follow the main button once a day, at varying hours, always answering well. */
function month() {
  const sessions: TutorSession[] = [];
  const log: { day: number; conceptId: string; early: boolean }[] = [];
  for (let day = 0; day < 30; day++) {
    const now = 100 * DAY + day * DAY + [0, 130, 20, 160, 60, 10, 170][day % 7] * 60_000;
    const { due, task } = tutorRecommendation(sessions, DEFAULT_TUTOR_PREFERENCES, DEFAULT_LEARNING_PROFILE, now);
    const conceptId = tutorConceptForTask(task!)!;
    const previous = sessions.filter(s => s.skill?.conceptId === conceptId).at(-1);
    log.push({ day, conceptId, early: !!previous && previous.nextReviewAt! > now });
    if (due) due.revisitedAt = now;
    const session = tutorSession({ id: `s${day}`, task: task!, phase: "complete", createdAt: now, updatedAt: now + 60_000, completedAt: now + 60_000,
      skill: due?.skill ?? { id: conceptId, conceptId, label: TUTOR_CONCEPTS[conceptId].label, originContext: task!.situation, originSessionId: `s${day}` },
      attempts: [tutorAttempt({ id: `a${day}`, text: `My own answer number ${day}.`, createdAt: now + 1000,
        feedback: { ...tutorAttempt().feedback, skill: { label: TUTOR_CONCEPTS[conceptId].label, conceptId, evidence: "", result: "demonstrated" } } })],
      exposures: [{ id: `e${day}`, kind: "feedback", at: now + 2000 }] });
    session.nextReviewAt = nextTutorReview(session, session.completedAt!, sessions, DEFAULT_TUTOR_PREFERENCES);
    sessions.push(session);
  }
  return log;
}

it("varies the skill over a month without returning before the scheduled date", () => {
  const log = month();
  expect(new Set(log.map(l => l.conceptId)).size).toBeGreaterThanOrEqual(4);
  expect(log.filter(l => l.early)).toEqual([]);
  for (let i = 1; i < log.length; i++) expect(log[i].conceptId).not.toBe(log[i - 1].conceptId);
});

it("starts a new learner on the first catalog skill and names the situation that opens", () => {
  const rec = tutorRecommendation([], DEFAULT_TUTOR_PREFERENCES, DEFAULT_LEARNING_PROFILE, 100 * DAY);
  expect(rec.task?.scenarioId).toBe("duration-interview-v2");
  expect(rec.focus).toBe(rec.task?.goal);
  expect(nextTutorSkill([], 100 * DAY)?.conceptId).toBe("present-perfect-duration");
});

it("keeps the learner's own goal ahead of the catalog", () => {
  const rec = tutorRecommendation([], { ...DEFAULT_TUTOR_PREFERENCES, goal: "Apresentar minha pesquisa" }, DEFAULT_LEARNING_PROFILE, 100 * DAY);
  expect(rec).toMatchObject({ focus: "Apresentar minha pesquisa", task: undefined });
});
