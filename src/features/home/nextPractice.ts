import { nextTutorSkill } from "@/features/tutor/model";
import type { TutorSession } from "@/features/tutor/types";
import type { TaskItem } from "@/features/plan/schema";

export type NextPractice = "resume" | "complete" | "revisit" | "review" | "use" | "plan" | "tutor" | "lesson";

/** One presentation policy for Today. This does not change learning evidence or SRS. */
export function nextPractice(input: {
  active: boolean;
  completedToday: boolean;
  tutorDue: boolean;
  hasAi: boolean;
  cards: number;
  reviewRemaining: number;
  reviewedToday: number;
  planTask?: TaskItem;
}): NextPractice {
  if (input.active) return "resume";
  if (input.completedToday) return "complete";
  if (input.tutorDue && input.hasAi) return "revisit";
  if (input.reviewRemaining > 0) return "review";
  if (input.reviewedToday > 0 && input.cards > 0) return "use";
  if (input.planTask) return "plan";
  return input.hasAi ? "tutor" : "lesson";
}

/** Reserve at launch, including unfinished extras, so restarting cannot evade the cap.
 * Only a different skill with no known exposure in 24h is eligible. No parent reminder is consumed. */
export function extraPractice(sessions: TutorSession[], now: number) {
  const today = new Date(now).toDateString();
  const used = sessions.filter(s => s.extraPractice && s.createdAt <= now && new Date(s.createdAt).toDateString() === today).length;
  if (used >= 2) return undefined;
  const next = nextTutorSkill(sessions, now);
  return next ? { ...next, remaining: 2 - used } : undefined;
}
