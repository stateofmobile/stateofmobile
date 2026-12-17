// POST /api/submit (Hosting rewrite, see firebase.json): stores one survey response.
//
// Anonymity: the answers and the email are written to places that cannot be joined.
// - Answers go to `responses`, one document each, with a random id and no date.
// - Emails go to `notify_emails`, into one of a few shared "shard" documents, as a map keyed by a hash of the email.
//   Map keys are sorted, so a shard does not keep the order emails arrived in, and a shard document only remembers
//   when it was last written. Every submission touches a shard, with or without an email, so that time says nothing
//   about which submission left an email either.
// Nothing from the request (body, IP, headers) is logged.
import { onRequest } from 'firebase-functions/v2/https';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { createHash, randomInt } from 'node:crypto';
import { validate } from './validate.ts';

initializeApp();
const db = getFirestore();

const SURVEY = 'state-of-mobile-2027';
const EMAIL_SHARDS = 10;
const MAX_BODY = 64 * 1024;

export const submit = onRequest(
  { region: 'europe-west1', maxInstances: 10, concurrency: 80, memory: '256MiB', timeoutSeconds: 30 },
  async (req, res) => {
    if (req.method !== 'POST') { res.set('Allow', 'POST').status(405).send('Method not allowed'); return; }
    if (!req.is('application/json')) { res.status(415).send('Expected JSON'); return; }
    if ((req.rawBody?.length ?? 0) > MAX_BODY) { res.status(413).send('Too large'); return; }

    const result = validate(req.body);
    if (!result.ok) { res.status(400).send(result.error); return; }

    const shard: Record<string, unknown> = { touches: FieldValue.increment(1) };
    if (result.email) {
      const key = createHash('sha256').update(result.email).digest('hex').slice(0, 32);
      shard.emails = { [key]: result.email };
    }

    const batch = db.batch();
    batch.create(db.collection('responses').doc(), {
      survey: SURVEY,
      answers: result.answers,
    });
    batch.set(db.collection('notify_emails').doc(`shard-${randomInt(EMAIL_SHARDS)}`), shard, { merge: true });
    try {
      await batch.commit();
    } catch {
      console.error('submit: write failed'); // no details: the error could quote the data
      res.status(500).send('Could not save');
      return;
    }
    res.status(204).end();
  },
);
