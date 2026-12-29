/* « Et votre date ? » : le calendrier tenu dans le bureau répond tout de suite */
(() => {
  const j = document.getElementById('jour-j'), l = document.getElementById('libre'), prises = window.FTR?.prises; if (!j) return;
  j.min = new Date().toLocaleDateString('en-CA');
  j.addEventListener('change', () => { l.textContent = !j.value || !prises ? '' : prises.includes(j.value) ? T('Ce jour-là est déjà pris. Écrivez-nous quand même, on cherche une solution.') : T('Ce jour-là est encore libre.'); });
})();
