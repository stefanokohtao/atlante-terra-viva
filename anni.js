/* Il cursore degli anni della «Terra di oggi»: file proprio dell'Atlante della Terra Viva (29/12/2026).
   Si preme ▶ e gli anni scorrono dal 1900 a oggi: i terremoti forti si accendono nell'anno in cui sono avvenuti e poi restano, così l'anello
   di fuoco si disegna da solo. Brillano anche i vulcani nell'anno di una loro eruzione importante (elenco di NOAA).
   Non aggiunge dati: usa l'anno che ogni terremoto ha già (dati/luoghi.json). Dal 1900 perché da allora c'è il catalogo dell'USGS dei terremoti
   di magnitudo 7 o più; i terremoti più antichi, che si conoscono solo dai racconti, tornano quando la barra si chiude.
   Con «meno movimento» non parte da solo e va avanti a salti di dieci anni.
   Gli strati vanno nello stile di partenza della mappa (app.js), come quelli della Terra antica: aggiunti dopo, non sempre si ridisegnano.
   Tutti i testi sono in TESTI (prove/prova_lingue.py li cerca lì) e tradotti in lingue.js. */
var Anni = (function () {
  'use strict';
  var TESTI = ['Guarda gli anni scorrere', 'Gli anni', 'Gli anni: dal 1900 a oggi', 'Fai scorrere gli anni', 'Ferma gli anni', 'Chiudi la barra degli anni',
    'Dal 1900: {n} terremoti forti', 'Anno {anno}: {n} terremoti forti dal 1900',
    'Giallo: i terremoti dell\'anno. Arancione: le eruzioni importanti (NOAA). Qui solo dal 1900.'];
  var DA = 1900, OGNI = 170;   /* un anno ogni 170 millesimi di secondo: dal 1900 a oggi in una ventina di secondi */
  var NON_VULCANO = ['all', ['!', ['has', 'point_count']], ['!=', ['get', 't'], 'v']];
  function vuoto() { return { type: 'FeatureCollection', features: [] }; }
  function sorgenti() { return { 'anni-eruzioni': { type: 'geojson', data: vuoto() } }; }
  /* quanto è acceso un punto: pieno nell'anno, poi si spegne in «coda» anni */
  function luce(anno, coda) { return ['interpolate', ['linear'], ['-', anno, ['coalesce', ['get', 'a'], -9999]], 0, 1, coda, 0]; }
  function strati() {
    var n = { visibility: 'none' };
    return [
      { id: 'anni-accesi', type: 'circle', source: 'luoghi', filter: ['==', ['get', 't'], '-'], layout: n,
        paint: { 'circle-color': '#fff3b0', 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 1.5, 'circle-opacity': 1, 'circle-stroke-opacity': 1,
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 0.4, ['interpolate', ['linear'], ['coalesce', ['get', 'm'], 7], 6, 3, 7, 4, 8, 6, 9, 9], 6, ['interpolate', ['linear'], ['coalesce', ['get', 'm'], 7], 6, 7, 7, 9, 8, 13, 9, 18]] } },
      { id: 'anni-eruzioni', type: 'circle', source: 'anni-eruzioni', filter: ['==', ['get', 'a'], -1], layout: n,
        paint: { 'circle-color': '#ff6a3d', 'circle-stroke-color': '#fff3b0', 'circle-stroke-width': 2, 'circle-opacity': 1, 'circle-stroke-opacity': 1, 'circle-radius': ['interpolate', ['linear'], ['zoom'], 0.4, 4.5, 6, 10] } }
    ];
  }
  /* quanti terremoti dal 1900 fino a un anno compreso: «anni» è l'elenco ordinato degli anni dei terremoti */
  function finoA(anni, anno) { var n = 0; while (n < anni.length && anni[n] <= anno) n++; return n; }

  /* o: { mappa(), tr, trv, numero, luoghi(), cambiato(), accendi() } */
  function collega(o) {
    var $ = function (id) { return document.getElementById(id); }, tr = o.tr, trv = o.trv;
    var aperta = false, anno = DA, ultimo = DA, anni = [], inGioco = null, pronti = false;
    var fermo = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };
    function prepara() {
      anni = []; var e = [];
      o.luoghi().forEach(function (l) {
        if (l.tipo === 't' && l.anno >= DA) anni.push(l.anno);
        if (l.tipo === 'v') (l.eruzioni || []).forEach(function (x) { if (x[0] >= DA) e.push({ type: 'Feature', geometry: { type: 'Point', coordinates: [l.lon, l.lat] }, properties: { a: x[0] } }); });
      });
      anni.sort(function (a, b) { return a - b; });
      ultimo = Math.max(new Date().getFullYear(), anni.length ? anni[anni.length - 1] : DA);
      var c = $('anni-cursore'); c.min = String(DA); c.max = String(ultimo);
      var m = o.mappa(); if (m && m.getSource('anni-eruzioni')) { m.getSource('anni-eruzioni').setData({ type: 'FeatureCollection', features: e }); pronti = true; }
    }
    /* ciò che si vede sulla mappa all'anno scelto; «coda»: per quanti anni un terremoto resta acceso */
    function disegna() {
      var m = o.mappa(), a = Math.round(anno), coda = fermo() ? 10 : 3;
      if (m && m.getLayer('punti')) {
        m.setFilter('punti', aperta ? NON_VULCANO.concat([['>=', ['coalesce', ['get', 'a'], -9999], DA], ['<=', ['get', 'a'], a]]) : NON_VULCANO);
        ['anni-accesi', 'anni-eruzioni'].forEach(function (id) {
          if (!m.getLayer(id)) return;
          m.setLayoutProperty(id, 'visibility', aperta ? 'visible' : 'none');
          if (!aperta) return;
          var dentro = [['>', ['coalesce', ['get', 'a'], -9999], a - coda], ['<=', ['coalesce', ['get', 'a'], -9999], a]];
          m.setFilter(id, id === 'anni-accesi' ? NON_VULCANO.concat(dentro) : ['all'].concat(dentro));
          m.setPaintProperty(id, 'circle-opacity', luce(a, coda)); m.setPaintProperty(id, 'circle-stroke-opacity', luce(a, coda));
        });
      }
      if (!aperta) return;
      var n = finoA(anni, a), c = $('anni-cursore');
      c.value = String(a); c.setAttribute('aria-valuetext', trv('Anno {anno}: {n} terremoti forti dal 1900', { anno: a, n: o.numero(n) }));
      $('anni-anno').textContent = String(a); $('anni-conto').textContent = trv('Dal 1900: {n} terremoti forti', { n: o.numero(n) });
      var g = $('anni-gioca'); g.textContent = inGioco ? '❚❚' : '▶'; g.setAttribute('aria-label', tr(inGioco ? 'Ferma gli anni' : 'Fai scorrere gli anni')); g.title = g.getAttribute('aria-label');
    }
    function ferma() { if (inGioco) clearInterval(inGioco); inGioco = null; disegna(); }
    function gioca() {
      if (inGioco) { ferma(); return; }
      if (anno >= ultimo) anno = DA;
      var passo = fermo() ? 10 : 1;
      inGioco = setInterval(function () {
        anno = Math.min(ultimo, anno + passo);
        if (anno >= ultimo) { clearInterval(inGioco); inGioco = null; }
        disegna();
      }, fermo() ? 1200 : OGNI);
      disegna();
    }
    function scritte() {
      $('anni-nota').textContent = tr('Giallo: i terremoti dell\'anno. Arancione: le eruzioni importanti (NOAA). Qui solo dal 1900.');
      if (aperta) disegna();
    }
    function apri() {
      if (aperta) return;
      if (o.accendi) o.accendi();   /* se i terremoti erano spenti si riaccendono: senza, non ci sarebbe niente da guardare */
      prepara(); aperta = true; $('anni').hidden = false; document.body.classList.add('anni-aperti'); $('apri-anni').setAttribute('aria-expanded', 'true');
      scritte(); if (o.cambiato) o.cambiato();
      if (fermo()) { anno = ultimo; disegna(); } else { anno = DA; disegna(); gioca(); }
      $('anni-gioca').focus();
    }
    function chiudi() {
      if (!aperta) return;
      if (inGioco) clearInterval(inGioco); inGioco = null;
      aperta = false; $('anni').hidden = true; document.body.classList.remove('anni-aperti'); $('apri-anni').setAttribute('aria-expanded', 'false');
      disegna(); if (o.cambiato) o.cambiato();
    }
    $('apri-anni').onclick = function () { if (aperta) chiudi(); else apri(); };
    $('anni-chiudi').onclick = function () { chiudi(); $('apri-anni').focus(); };
    $('anni-gioca').onclick = gioca;
    $('anni-cursore').addEventListener('input', function () { if (inGioco) { clearInterval(inGioco); inGioco = null; } anno = +this.value; disegna(); });
    return { apri: apri, chiudi: chiudi, lingua: scritte, aperta: function () { return aperta; },
      /* la mappa ha ridisegnato i punti o ha finito di leggere lo stile: si rimette ciò che c'era */
      rimetti: function () { if (aperta) { if (!pronti) prepara(); disegna(); } },
      stato: function () { return { aperta: aperta, anno: Math.round(anno), ultimo: ultimo, inGioco: !!inGioco, terremoti: anni.length }; } };
  }
  return { collega: collega, strati: strati, sorgenti: sorgenti, finoA: finoA, luce: luce, DA: DA, TESTI: TESTI };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Anni;
