/* «Segnala un errore»: pezzo comune a tutti gli atlanti (Metodo Atlanti, 27/12/2026; dotazione punto 19).
   Apre la posta della persona con una mail già compilata (atlante, scheda, link, lingua) all'indirizzo comune degli atlanti, deciso da
   Stefano il 23/12/2026. La mail la manda la persona, se vuole: l'atlante non invia niente da solo.
   L'indirizzo non è mai scritto intero (meno spam); lo legge da qui anche strumenti/manda_resoconto.py.
   Come si usa, nella scheda:  Segnala.bottone({ atlante: 'Atlante …', nome: 'Pompei', id: 'Q43332', url: location.href, lingua: 'ca' }, tr)
   Le funzioni si provano con prove/prova_segnala.mjs. */
var Segnala = (function () {
  'use strict';
  var TESTI = ['Segnala un errore', 'Che cosa c\'è di sbagliato?', 'Se sai qual è il dato giusto, scrivi dove l\'hai trovato.',
    'Si apre la tua app di posta con una mail già pronta. Grazie!'];
  function indirizzoSegnalazioni() { return ['earthandbeyond.problems', 'gmail.com'].join('@'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function link(o, tr) {
    tr = tr || function (s) { return s; };
    var oggetto = '[' + o.atlante + '] ' + tr(TESTI[0]) + ': ' + o.nome;
    var corpo = tr(TESTI[1]) + '\n\n\n' + tr(TESTI[2]) + '\n\n\n---\n' + o.atlante + '\n' + o.nome + (o.id ? ' (' + o.id + ')' : '') + '\n' + (o.url || '') + '\n' + (o.lingua || '');
    return 'mailto:' + indirizzoSegnalazioni() + '?subject=' + encodeURIComponent(oggetto) + '&body=' + encodeURIComponent(corpo);
  }
  function bottone(o, tr) {
    tr = tr || function (s) { return s; };
    return '<p class="segnala"><a href="' + esc(link(o, tr)) + '" title="' + esc(tr(TESTI[3])) + '">' + esc(tr(TESTI[0])) + '</a></p>';
  }
  return { link: link, bottone: bottone, indirizzoSegnalazioni: indirizzoSegnalazioni, TESTI: TESTI };
})();
if (typeof module !== 'undefined') module.exports = Segnala;
