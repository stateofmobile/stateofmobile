// Survey pages: the intro and one page per section. Answers from every page are kept in one localStorage draft,
// which drives the conditions (framework sections, follow-up questions), the left bar's counts and the final submit.
type ShowIf = { id: string; anyOf: string[] };
type Meta = {
  open: boolean;
  sections: { slug: string; title: string; showIf?: ShowIf; questions: { id: string; type: string; showIf?: ShowIf }[] }[];
};
type Answers = Record<string, string | string[]>;
type Draft = { entries: [string, string][]; last?: string };

const DRAFT_KEY = 'state-of-mobile-2027:draft';
const meta = JSON.parse(document.getElementById('sv-meta')!.textContent!) as Meta;
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T | null;

// The sticky "under development" banner wraps to more lines on narrow screens; the progress bar and menu stick below it.
const wip = $('sv-wip');
if (wip) new ResizeObserver(() => document.documentElement.style.setProperty('--sv-wip-h', `${wip.offsetHeight}px`)).observe(wip);

function loadDraft(): Draft | null {
  try {
    const d = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null');
    if (!d || !Array.isArray(d.entries)) return null;
    // Drafts from the single-page version stored the section index as `step`.
    if (!d.last && typeof d.step === 'number') d.last = meta.sections[d.step]?.slug;
    return d;
  } catch { return null; /* ignore a corrupt draft */ }
}

const saved = loadDraft();
let draft: Draft = saved ?? { entries: [] };

function saveDraft() {
  try { localStorage.setItem(DRAFT_KEY, JSON.stringify(draft)); } catch { /* storage full or disabled */ }
}

const values = (name: string) => draft.entries.filter(([k]) => k === name).map(([, v]) => v.trim()).filter(Boolean);
const shown = (rule?: ShowIf) => !rule || values(rule.id).some((v) => rule.anyOf.includes(v));
const visibleSections = () => meta.sections.filter((s) => shown(s.showIf));

// Left bar: sections that do not apply (framework not selected) left out, answered / total next to each.
function refreshMenu() {
  const menu = $('sv-menu')!;
  for (const a of menu.querySelectorAll<HTMLAnchorElement>('[data-slug]')) {
    const s = meta.sections.find((x) => x.slug === a.dataset.slug)!;
    a.parentElement!.hidden = !shown(s.showIf);
    const qs = s.questions.filter((q) => shown(q.showIf));
    const answered = qs.filter((q) => values(q.id).length > 0).length;
    const count = a.querySelector('.sv-menu__count')!;
    count.textContent = `${answered}/${qs.length}`;
    count.classList.toggle('is-complete', answered === qs.length);
    a.querySelector('.mm-sr-only')!.textContent = `, ${answered} of ${qs.length} answered`;
  }
  for (const subs of menu.querySelectorAll<HTMLElement>('.sv-menu__subs')) {
    subs.hidden = ![...subs.children].some((li) => !(li as HTMLElement).hidden);
  }
}

refreshMenu();

// Intro: a saved draft turns Start into Continue, back to the section the respondent was on.
const start = $<HTMLAnchorElement>('sv-start');
if (start && saved?.last && meta.sections.some((s) => s.slug === saved.last)) {
  start.href = `/${saved.last}`;
  start.childNodes.forEach((n) => { if (n.nodeType === Node.TEXT_NODE && n.textContent!.trim()) n.textContent = 'Continue the survey'; });
}

const form = $<HTMLFormElement>('survey');
if (form) initSection(form);

function initSection(form: HTMLFormElement) {
  const index = Number(form.dataset.index);
  const section = meta.sections[index];
  const questions = [...form.querySelectorAll<HTMLElement>('[data-q]')];
  const fieldNames = new Set([...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('[name]')].map((el) => el.name));
  const next = $<HTMLAnchorElement>('sv-next');
  const back = $<HTMLAnchorElement>('sv-back')!;
  const submit = $<HTMLButtonElement>('sv-submit')!;
  const error = $('sv-error')!;

  // Fill in this page's fields from the draft.
  for (const [name, value] of draft.entries) {
    if (!fieldNames.has(name)) continue;
    for (const el of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(`[name="${name}"]`)) {
      if (el instanceof HTMLInputElement && (el.type === 'radio' || el.type === 'checkbox')) el.checked ||= el.value === value;
      else el.value = value;
    }
  }

  // Visiting a section page starts the draft (reading the intro alone leaves none).
  draft.last = section.slug;
  saveDraft();

  // The draft keeps other pages' answers and takes this page's from the form.
  function sync() {
    const own = [...new FormData(form).entries()].map(([k, v]) => [k, String(v)] as [string, string]);
    draft.entries = [...draft.entries.filter(([k]) => !fieldNames.has(k)), ...own];
    saveDraft();
  }

  function refresh() {
    for (const q of questions) {
      if (q.dataset.showIf) q.hidden = !shown(JSON.parse(q.dataset.showIf));
      // "Other" free text appears only when Other is picked.
      const other = q.querySelector<HTMLInputElement>('.sv-other');
      if (other) other.hidden = !values(q.dataset.q!).includes('Other');
      // Once the maximum is reached, the remaining boxes are disabled.
      const max = Number(q.dataset.max);
      if (max) {
        const boxes = [...q.querySelectorAll<HTMLInputElement>('input[type=checkbox]')];
        const full = boxes.filter((b) => b.checked).length >= max;
        for (const b of boxes) b.disabled = full && !b.checked;
      }
    }
    // Back and Next skip the framework sections that do not apply.
    const visible = visibleSections();
    const prev = visible.filter((s) => meta.sections.indexOf(s) < index).pop();
    const after = visible.find((s) => meta.sections.indexOf(s) > index);
    back.href = `/${prev?.slug ?? ''}`;
    if (next) {
      next.hidden = !after;
      if (after) next.href = `/${after.slug}`;
    }
    submit.hidden = Boolean(after);
    refreshMenu();
  }

  function collect(): Answers {
    const answers: Answers = {};
    for (const s of visibleSections()) {
      for (const q of s.questions) {
        // Emails are sent next to the answers, never inside them, so the answers stay anonymous.
        if (!shown(q.showIf) || q.type === 'email') continue;
        const v = values(q.id);
        if (!v.length) continue;
        answers[q.id] = q.type === 'multi' ? v : v[0];
        const other = values(`${q.id}__other`);
        if (v.includes('Other') && other.length) answers[`${q.id}__other`] = other[0];
      }
    }
    return answers;
  }

  form.addEventListener('input', () => { sync(); refresh(); });
  // Enter in a text field must not submit the whole survey.
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target instanceof HTMLInputElement && (e.target.type === 'text' || e.target.type === 'email')) e.preventDefault();
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    error.hidden = true;
    // Submissions not open yet (see submissionsOpen in SurveyShell): explain, keep the draft.
    if (!meta.open) {
      $<HTMLDialogElement>('sv-closed')!.showModal();
      return;
    }
    const email = form.querySelector<HTMLInputElement>('input[type=email]');
    if (email && !email.checkValidity()) {
      error.textContent = 'This email address does not look right. Please fix it or leave it empty.';
      error.hidden = false;
      email.focus();
      return;
    }
    const emailId = meta.sections.flatMap((s) => s.questions).find((q) => q.type === 'email')?.id;
    const notifyEmail = (emailId && values(emailId)[0]) || undefined;
    const payload = { survey: 'state-of-mobile-2027', submittedAt: new Date().toISOString(), answers: collect(), notifyEmail };
    const endpoint = form.dataset.endpoint;
    if (endpoint) {
      submit.disabled = true;
      try {
        const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch {
        submit.disabled = false;
        error.textContent = 'Sorry, your answers could not be sent. Please try again in a moment; they are saved in this browser.';
        error.hidden = false;
        return;
      }
    } else {
      $('sv-payload')!.textContent = JSON.stringify(payload, null, 2);
      $('sv-preview')!.hidden = false;
    }
    try { localStorage.removeItem(DRAFT_KEY); } catch { /* ignore */ }
    draft = { entries: [] };
    form.hidden = true;
    $('sv-menu')!.hidden = true;
    const done = $('sv-done')!;
    done.hidden = false;
    done.scrollIntoView({ block: 'start' });
    done.querySelector<HTMLElement>('h2')!.focus({ preventScroll: true });
  });

  refresh();
}
