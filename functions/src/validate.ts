// Checks a submission against the survey definition, the same file the site is built from.
// Returns the cleaned answers and email, or an error message: anything unexpected rejects the whole submission.
import { survey, type Question, type ShowIf } from '../../src/survey/questions.ts';

export type Answers = Record<string, string | string[]>;
export type Result = { ok: true; answers: Answers; email?: string } | { ok: false; error: string };

const MAX_TEXT = { short: 300, long: 5000 } as const;
const MAX_OTHER = 300;
const MAX_EMAIL = 254;
// Deliberately loose: the browser already checks the format, this only keeps junk out.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const questions = new Map<string, Question>();
const sectionRule = new Map<string, ShowIf | undefined>();
for (const s of survey.sections) {
  for (const q of s.questions) { questions.set(q.id, q); sectionRule.set(q.id, s.showIf); }
}
const emailId = [...questions.values()].find((q) => q.type === 'email')?.id;

const isText = (v: unknown, max: number): v is string => typeof v === 'string' && v.trim().length > 0 && v.length <= max;

export function validate(body: unknown): Result {
  if (!body || typeof body !== 'object') return { ok: false, error: 'body must be a JSON object' };
  const { answers, notifyEmail } = body as { answers?: unknown; notifyEmail?: unknown };
  if (!answers || typeof answers !== 'object' || Array.isArray(answers)) return { ok: false, error: 'answers must be an object' };
  const given = answers as Record<string, unknown>;

  const asList = (id: string) => { const v = given[id]; return Array.isArray(v) ? v : v === undefined ? [] : [v]; };
  const shown = (rule?: ShowIf) => !rule || asList(rule.id).some((v) => rule.anyOf.includes(v as string));

  const clean: Answers = {};
  for (const [key, value] of Object.entries(given)) {
    if (key.endsWith('__other')) {
      const id = key.slice(0, -'__other'.length);
      if (!questions.get(id)?.options?.includes('Other') || !asList(id).includes('Other')) return { ok: false, error: `unexpected "${key}"` };
      if (!isText(value, MAX_OTHER)) return { ok: false, error: `"${key}" must be text of at most ${MAX_OTHER} characters` };
      clean[key] = value.trim();
      continue;
    }
    const q = questions.get(key);
    if (!q || q.type === 'email') return { ok: false, error: `unknown question "${key}"` };
    if (!shown(sectionRule.get(key)) || !shown(q.showIf)) return { ok: false, error: `"${key}" does not apply to these answers` };
    switch (q.type) {
      case 'single':
        if (typeof value !== 'string' || !q.options!.includes(value)) return { ok: false, error: `"${key}": not one of the options` };
        clean[key] = value;
        break;
      case 'multi': {
        if (!Array.isArray(value) || value.length === 0) return { ok: false, error: `"${key}" must be a non-empty list` };
        if (value.some((v) => typeof v !== 'string' || !q.options!.includes(v))) return { ok: false, error: `"${key}": not one of the options` };
        if (new Set(value).size !== value.length) return { ok: false, error: `"${key}": duplicate choices` };
        if (q.max && value.length > q.max) return { ok: false, error: `"${key}": at most ${q.max} choices` };
        clean[key] = value as string[];
        break;
      }
      case 'short':
      case 'long':
        if (!isText(value, MAX_TEXT[q.type])) return { ok: false, error: `"${key}" must be text of at most ${MAX_TEXT[q.type]} characters` };
        clean[key] = value.trim();
        break;
    }
  }

  if (notifyEmail === undefined || notifyEmail === null || notifyEmail === '') return { ok: true, answers: clean };
  if (!emailId || typeof notifyEmail !== 'string' || notifyEmail.length > MAX_EMAIL || !EMAIL.test(notifyEmail.trim())) {
    return { ok: false, error: 'invalid email' };
  }
  return { ok: true, answers: clean, email: notifyEmail.trim().toLowerCase() };
}
