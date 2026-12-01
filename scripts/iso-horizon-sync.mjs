// Copies the weekly horizon scan result into the shared ISOhub feed.
// Additive only: reads gss_state/horizon (written by horizon-scan.mjs, untouched)
// and writes iso_horizon/latest so ISOhub never depends on SafeMarine's own rules.
import admin from 'firebase-admin';

const SA = process.env.FIREBASE_SERVICE_ACCOUNT;
if (!SA) { console.error('FIREBASE_SERVICE_ACCOUNT is not set'); process.exit(1); }

admin.initializeApp({ credential: admin.credential.cert(JSON.parse(SA)) });
const db = admin.firestore();

const snap = await db.collection('gss_state').doc('horizon').get();
if (!snap.exists || !snap.data().payload) { console.error('No horizon payload found'); process.exit(1); }
const p = JSON.parse(snap.data().payload);

const clean = (i) => ({
  name: String(i.name || ''), group: String(i.group || ''), url: String(i.url || ''),
  sourceUrl: String(i.sourceUrl || ''), status: String(i.status || 'Monitor'), finding: String(i.finding || '')
});

await db.collection('iso_horizon').doc('latest').set({
  scannedAt: p.scannedAt || '',
  summary: p.summary || '',
  items: (p.items || []).map(clean),
  discoveries: (p.discoveries || []).map(d => ({
    name: String(d.title || d.name || ''), url: String(d.url || ''), status: String(d.status || 'Monitor'), finding: String(d.finding || '')
  })),
  syncedAt: new Date().toISOString()
});
console.log('iso_horizon/latest written:', (p.items || []).length, 'items @', p.scannedAt);
