// Porte d'entrée : aucune donnée, aucun cookie, aucun compte. Elle ouvre seulement la page Claude.
const lien = document.getElementById('ouvrir'), bouton = document.getElementById('installer'), aide = document.getElementById('aide');
const installee = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
if (installee) {
  // Une seule ouverture automatique : le retour arrière laisse le bouton à l'écran.
  if (!sessionStorage.getItem('ouvert')) { sessionStorage.setItem('ouvert', '1'); location.href = lien.href; }
} else if (/iPhone|iPad/.test(navigator.userAgent)) {
  aide.textContent = "Pour l'installer : Partager, puis « Sur l'écran d'accueil ».";
} else {
  aide.textContent = "Pour l'installer : menu ⋮ de Chrome, puis « Installer ».";
}
let invite = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); invite = e; bouton.hidden = false; aide.textContent = ''; });
bouton.addEventListener('click', async () => { if (!invite) return; invite.prompt(); await invite.userChoice; invite = null; bouton.hidden = true; });
addEventListener('appinstalled', () => { bouton.hidden = true; aide.textContent = "C'est installé : l'icône est sur ton écran d'accueil."; });
