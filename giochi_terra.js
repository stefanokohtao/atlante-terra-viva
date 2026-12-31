/* I giochi propri dell'Atlante della Terra Viva (si aggiungono ai giochi comuni di giochi.js con «extra»).
   Regola dei contenuti: nei giochi entrano solo i vulcani, mai le persone morte.
   - alto:   «Quale di questi vulcani ha la cima più alta?» (le quote dei dati)
   - placca: «Su quale placca sta …?» (la placca di ogni luogo, dai poligoni di Bird 2003)
   - antica: «… milioni di anni fa stava più a nord o più a sud di oggi?»: la risposta la dà il modello delle placche (placche.js),
             lo stesso della stanza «Terra antica»; è un modello e la domanda lo dice.
   Come si usa: GiochiTerra.extra({ tr, nomePlacca: codice => nome nella lingua, antico: (voce, anni) => latitudine antica o null })
   Le domande hanno la forma di quelle di giochi.js: { tipo, testo, dati, soggetto, scelte: [{ testo, giusta }] }.
   Prova: prove/prova_giochi_terra.mjs */
var GiochiTerra = (function () {
  'use strict';
  var QUANTE = { piccoli: 3, ragazzi: 4, grandi: 4 };
  /* le placche più grandi e note: ai piccoli e ai ragazzi si chiedono solo queste */
  var GRANDI = ['AF', 'AN', 'AU', 'EU', 'NA', 'PA', 'SA'];
  /* le epoche della domanda sulla Terra antica, in milioni di anni: ai piccoli una sola, lontana, dove tutto è molto diverso */
  var EPOCHE = { piccoli: [200], ragazzi: [90, 150, 200, 250, 300], grandi: [50, 65, 90, 150, 200, 250, 300, 400] };
  var SALTO = 10;   // gradi: sotto questa differenza «più a nord o più a sud» non è una domanda onesta, e non si fa
  function mescola(l, rng) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), x = l[i]; l[i] = l[j]; l[j] = x; } return l; }
  function campo(come, k, v) { return come && come[k] ? come[k](v) : v[k]; }
  function bandiera(come, v) { var s = String(campo(come, 'sigla', v) || '').toLowerCase(); return /^[a-z]{2}$/.test(s) ? String.fromCodePoint(0x1F1E6 + s.charCodeAt(0) - 97, 0x1F1E6 + s.charCodeAt(1) - 97) : ''; }

  function alto(voci, fascia, rng, come) {
    var n = QUANTE[fascia] || 4, c = mescola(voci.filter(function (v) { return v.quota > 0; }), rng);
    for (var salto = fascia === 'piccoli' ? 1500 : fascia === 'grandi' ? 200 : 700; salto >= 50; salto /= 2) {
      var scelti = [];
      for (var i = 0; i < c.length && scelti.length < n; i++) if (scelti.every(function (w) { return Math.abs(w.quota - c[i].quota) >= salto; })) scelti.push(c[i]);
      if (scelti.length >= n) {
        var primo = scelti.slice().sort(function (a, b) { return b.quota - a.quota; })[0];
        return { tipo: 'alto', testo: 'Quale di questi vulcani ha la cima più alta?', dati: {}, soggetto: campo(come, 'id', primo),
          scelte: scelti.map(function (v) { return { testo: campo(come, 'nome', v), bandiera: bandiera(come, v), giusta: v === primo, id: campo(come, 'id', v) }; }) };
      }
    }
    return null;
  }

  function placca(nomePlacca) {
    return function (voci, fascia, rng, come) {
      var n = QUANTE[fascia] || 4, facile = fascia !== 'grandi';
      var buone = voci.filter(function (v) { return v.placca && nomePlacca(v.placca) && (!facile || GRANDI.indexOf(v.placca) >= 0); });
      var codici = {}; buone.forEach(function (v) { codici[v.placca] = 1; });
      var altri = (facile ? GRANDI : Object.keys(codici)).filter(function (c) { return nomePlacca(c); });
      if (!buone.length || altri.length < n) return null;
      var v = buone[Math.floor(rng() * buone.length)];
      var scelte = mescola([v.placca].concat(mescola(altri.filter(function (c) { return c !== v.placca; }), rng).slice(0, n - 1)), rng);
      return { tipo: 'placca', testo: 'Su quale placca sta {nome}?', dati: { nome: campo(come, 'nome', v) }, soggetto: campo(come, 'id', v),
        scelte: scelte.map(function (c) { return { testo: nomePlacca(c), giusta: c === v.placca }; }) };
    };
  }

  function antica(antico, tr) {
    tr = tr || function (s) { return s; };
    return function (voci, fascia, rng, come) {
      var epoche = EPOCHE[fascia] || EPOCHE.ragazzi, c = mescola(voci, rng);
      for (var i = 0; i < c.length && i < 60; i++) {
        var anni = epoche[Math.floor(rng() * epoche.length)], la = antico(c[i], anni);
        if (la == null || !isFinite(la) || Math.abs(la - c[i].lat) < SALTO) continue;
        var nord = la > c[i].lat;
        return { tipo: 'antica', testo: 'Secondo il modello, {n} milioni di anni fa la terra dove oggi sorge {nome} stava più a nord o più a sud di oggi?',
          dati: { n: anni, nome: campo(come, 'nome', c[i]) }, soggetto: campo(come, 'id', c[i]),
          scelte: [{ testo: tr('Più a nord di oggi'), giusta: nord }, { testo: tr('Più a sud di oggi'), giusta: !nord }] };   // le risposte non passano da tr() nei giochi comuni: si traducono qui
      }
      return null;
    };
  }

  function extra(o) {
    var f = { alto: alto };
    if (o && o.nomePlacca) f.placca = placca(o.nomePlacca);
    if (o && o.antico) f.antica = antica(o.antico, o.tr);
    return f;
  }
  var TITOLI = { alto: 'Il più alto', placca: 'Su quale placca?', antica: 'Milioni di anni fa' };
  var TESTI = ['Quale di questi vulcani ha la cima più alta?', 'Su quale placca sta {nome}?',
    'Secondo il modello, {n} milioni di anni fa la terra dove oggi sorge {nome} stava più a nord o più a sud di oggi?', 'Più a nord di oggi', 'Più a sud di oggi',
    'Il più alto', 'Su quale placca?', 'Milioni di anni fa'];
  return { extra: extra, TITOLI: TITOLI, TESTI: TESTI, GRANDI: GRANDI, EPOCHE: EPOCHE, SALTO: SALTO };
})();
if (typeof module !== 'undefined') module.exports = GiochiTerra;
