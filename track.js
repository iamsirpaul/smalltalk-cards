/* Tracciamento delle Small Talk Cards (dal 14/12/2026).
 * Pubblicato come track.js nel repo iamsirpaul/smalltalk-cards, accanto a index.html.
 * Funziona solo se il link ha il codice personale della mail (?m=...): manda allo script
 * Apps Script "Avvisi flashcard" l'apertura e ogni carta fatta. Senza codice (dashboard,
 * pagina condivisa in call) non fa niente. La pagina non va toccata: legge il contatore
 * "N / T done" che la pagina aggiorna da sola.
 */
(function () {
  var URL = "https://script.google.com/macros/s/AKfycbwfd7eL3RdicYDLXB1M0NLVNUnfCGxOCAYRMt8qwu1pZDokZx2OjzVKHvC4MX4ASdsh/exec";
  var m = new URLSearchParams(location.search).get("m");
  if (!m || !/^[0-9a-f]{10}$/.test(m) || URL.indexOf("https://") !== 0) return;
  var sessione = Math.random().toString(36).slice(2, 12);

  function manda(evento, fatte, totale) {
    var corpo = JSON.stringify({tipo: "traccia", m: m, evento: evento, fatte: fatte, totale: totale, sessione: sessione});
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(URL, corpo)) return;
      fetch(URL, {method: "POST", mode: "no-cors", body: corpo, keepalive: true}).catch(function () {});
    } catch (e) {}
  }

  manda("apertura");

  var ultimo = 0, totaleGiro = 0;
  function guarda() {
    var el = document.getElementById("count");
    var r = el && /(\d+)\s*\/\s*(\d+)/.exec(el.textContent);
    if (!r) {
      // a fine giro il contatore si svuota: l'ultima carta è fatta
      if (el && !el.textContent.trim() && totaleGiro > 0) { manda("carta", totaleGiro, totaleGiro); ultimo = 0; totaleGiro = 0; }
      return;
    }
    var fatte = +r[1], totale = +r[2];
    totaleGiro = totale;
    if (fatte > ultimo) { ultimo = fatte; manda("carta", fatte, totale); }
    else if (fatte < ultimo) ultimo = fatte;  // nuovo giro: riparte da zero
  }
  function avvia() {
    var el = document.getElementById("count");
    if (el) new MutationObserver(guarda).observe(el, {childList: true, characterData: true, subtree: true});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", avvia); else avvia();
})();
