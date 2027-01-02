// Cette page ne contient et n'envoie aucune donnée. Le rendez-vous arrive dans la partie de l'adresse
// située après le #, que le navigateur garde pour lui : elle n'est jamais transmise au serveur.
const $ = i => document.getElementById(i);
const texte = (v, n) => (typeof v === 'string' ? v : '').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ').trim().slice(0, n);
let d = null;
try { d = JSON.parse(decodeURIComponent(location.hash.slice(1))); } catch { /* adresse vide ou abîmée */ }

// Heure de Paris -> heure universelle, été comme hiver.
function utc(date, heure, plus) {
  const vise = Date.parse(date + 'T' + heure + ':00Z');
  const lu = t => Date.parse(new Date(t).toLocaleString('sv-SE', { timeZone: 'Europe/Paris' }).replace(' ', 'T') + 'Z');
  let t = vise; for (let i = 0; i < 2; i++) t += vise - lu(t);
  return new Date(t + plus * 60000).toISOString().replace(/[-:]|\.\d{3}/g, '');
}
const ics = s => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/[,;]/g, '\\$&');
// Une ligne de calendrier ne dépasse pas 75 octets : la suite commence par un espace.
function plier(l) {
  const o = new TextEncoder(); let out = '', n = 0;
  for (const c of l) { const k = o.encode(c).length; if (n + k > 73) { out += '\r\n '; n = 1; } out += c; n += k; }
  return out;
}
function calendrier(r) {
  const rappel = m => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + ics(r.titre), 'TRIGGER:' + (m ? '-PT' + m + 'M' : 'PT0M'), 'END:VALARM'];
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Courses El Karthel//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT',
    'UID:' + r.id + '@courses-el-karthel', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d{3}/g, ''),
    'DTSTART:' + utc(r.date, r.heure, 0), 'DTEND:' + utc(r.date, r.heure, r.duree),
    'SUMMARY:' + ics(r.titre), ...(r.lieu ? ['LOCATION:' + ics(r.lieu)] : []), ...(r.notes ? ['DESCRIPTION:' + ics(r.notes)] : []),
    ...rappel(30), ...rappel(0), 'END:VEVENT', 'END:VCALENDAR'].map(plier).join('\r\n') + '\r\n';
}
function rendezVous() {
  const r = { id: texte(d.id, 60).replace(/[^\w-]/g, '') || 'x', date: texte(d.date, 10), heure: texte(d.heure, 5), duree: Math.min(600, Math.max(15, Number(d.duree) || 60)), titre: texte(d.titre, 80) || 'Courses', lieu: texte(d.lieu, 80), notes: texte(d.notes, 3000) };
  if (!/^\d{4}-\d\d-\d\d$/.test(r.date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(r.heure) || isNaN(Date.parse(r.date))) return;
  const fichier = new File([calendrier(r)], 'courses.ics', { type: 'text/calendar' });
  $('titre').textContent = r.titre;
  $('detail').textContent = new Date(r.date + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + ' à ' + r.heure.replace(/^0/, '').replace(':', 'h').replace(/h00$/, 'h');
  const a = $('un'); a.href = URL.createObjectURL(fichier); a.download = 'courses.ics'; a.textContent = 'Ajouter à mon agenda'; a.hidden = false;
  a.addEventListener('click', () => { $('aide').textContent = "Touche ensuite « Ajouter » dans la fenêtre du calendrier. Si l'iPhone propose de télécharger, accepte puis ouvre « courses.ics »."; });
  if (navigator.canShare?.({ files: [fichier] })) {
    const b = $('deux'); b.textContent = "Ça n'ouvre rien ? Autre méthode"; b.hidden = false;
    b.addEventListener('click', () => navigator.share({ files: [fichier] }).catch(() => {}));
  }
}
function message() {
  const m = texte(d.msg, 600); if (!m) return;
  $('titre').textContent = 'Prévenir par message'; $('detail').textContent = m;
  const a = $('un'); a.href = 'sms:?&body=' + encodeURIComponent(m); a.textContent = 'Envoyer par SMS'; a.hidden = false;
  if (navigator.share) { const b = $('deux'); b.textContent = 'Autre application'; b.hidden = false; b.addEventListener('click', () => navigator.share({ text: m }).catch(() => {})); }
}
if (d && typeof d === 'object') d.msg ? message() : rendezVous();
addEventListener('hashchange', () => location.reload());
