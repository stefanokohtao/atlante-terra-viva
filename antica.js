/* Atlante della Terra Viva: la stanza «Terra antica» e la domanda «Dov'era il tuo paese?». Proprio di questo atlante.
   Il calcolo lo fa placche.js sul dispositivo (niente server, niente rete); qui c'è solo ciò che si vede: il globo delle epoche,
   la barra del tempo, la puntina che viaggia e la risposta in parole.
   Regole (PROGETTO.md): la posizione antica è un MODELLO e lo si dice sempre; si mostrano due modelli quando non sono d'accordo;
   la posizione della persona non si salva e non entra in nessun link.
   Tutti i testi sono in TESTI (prove/prova_lingue.py li cerca lì) e tradotti in lingue.js. */
var Antica = (function () {
  'use strict';
  var ETA = [0, 20, 50, 65, 90, 150, 200, 250, 300, 400, 500];
  /* nomi dei periodi: Carta cronostratigrafica internazionale (ICS, 2024) */
  var PERIODI = ['Oggi', 'Miocene', 'Eocene', 'Paleocene', 'Cretaceo superiore', 'Giurassico superiore', 'Inizio del Giurassico', 'Inizio del Triassico',
    'Fine del Carbonifero', 'Devoniano inferiore', 'Cambriano'];
  var STORIE = null;   // le undici storie stanno in TESTI (una riga per epoca, da «La Terra come la conosci»): si prendono da lì, più sotto
  /* dove stanno OGGI i pezzi di terra che si riconoscono: il modello li sposta, così a ogni epoca si capisce chi è chi */
  var CONTINENTI = [['Africa', 5, 22], ['Sud America', -10, -55], ['Nord America', 48, -100], ['Europa', 55, 28], ['Siberia', 63, 105], ['Cina', 30, 108],
    ['India', 20, 78], ['Australia', -25, 134], ['Antartide', -80, 60], ['Groenlandia', 72, -40], ['Arabia', 23, 46]];
  /* luoghi di oggi per dire «a quella latitudine oggi c'è…» (latitudini: Natural Earth; prove/prova_antica.py le ricontrolla) */
  var COME_OGGI = [[78.2, 'Longyearbyen'], [69.7, 'Tromsø'], [64.1, 'Reykjavík'], [60.2, 'Helsinki'], [55.8, 'Mosca'], [51.5, 'Londra'], [48.9, 'Parigi'], [45.5, 'Milano'],
    [41.9, 'Roma'], [40.4, 'Madrid'], [38.0, 'Atene'], [35.7, 'Tokyo'], [34.1, 'Los Angeles'], [30.0, 'Il Cairo'], [28.6, 'Nuova Delhi'], [25.8, 'Miami'], [23.1, 'L\'Avana'],
    [19.4, 'Città del Messico'], [14.7, 'Dakar'], [13.8, 'Bangkok'], [9.0, 'Addis Abeba'], [4.7, 'Bogotà'], [1.3, 'Singapore'], [-1.3, 'Nairobi'], [-6.2, 'Giacarta'],
    [-12.0, 'Lima'], [-15.8, 'Brasilia'], [-18.9, 'Antananarivo'], [-22.9, 'Rio de Janeiro'], [-26.2, 'Johannesburg'], [-29.9, 'Durban'], [-33.9, 'Sydney'],
    [-37.8, 'Melbourne'], [-41.3, 'Wellington'], [-45.9, 'Dunedin'], [-51.6, 'Río Gallegos'], [-54.8, 'Ushuaia']];
  /* ---------- il link da condividere: «#antica=lat,lon,anni,nome» ----------
     Coordinate arrotondate a due decimali (circa un chilometro). La posizione della persona (posto.mio) non dà mai un link. */
  function linkDi(base, posto, anni) {
    if (!posto || posto.mio || !isFinite(posto.lat) || !isFinite(posto.lon) || ETA.indexOf(anni) < 0) return null;
    return base + '#antica=' + [(+posto.lat).toFixed(2), (+posto.lon).toFixed(2), anni].join(',') + (posto.nome ? ',' + encodeURIComponent(String(posto.nome).slice(0, 80)) : '');
  }
  function dalLink(hash) {
    var m = String(hash || '').match(/^#antica=(-?\d{1,2}(?:\.\d{1,4})?),(-?\d{1,3}(?:\.\d{1,4})?),(\d{1,3})(?:,([^#]{0,400}))?$/);
    if (!m) return null;
    var lat = +m[1], lon = +m[2], eta = +m[3], nome = '';
    if (Math.abs(lat) > 90 || Math.abs(lon) > 180 || ETA.indexOf(eta) < 0) return null;
    try { nome = decodeURIComponent(m[4] || ''); } catch (e) { nome = ''; }
    return { lat: lat, lon: lon, eta: eta, nome: nome.replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 80) };
  }
  var TESTI = ['Terra antica', 'Terra di oggi', 'Dov\'era il tuo paese?', 'Scrivi il tuo paese o la tua città…', 'Scrivi un nome qui sopra, oppure tocca un punto del globo.',
    'Usa il punto dove sono', 'Il punto dove sei', 'Punto scelto sul globo', 'Non è stato possibile sapere dove sei. Scrivi il nome del tuo paese.', 'Ricerca del punto dove sei…',
    'Oggi', '{n} milioni di anni fa', 'Viaggia nel tempo', 'Ferma il viaggio', 'Il tempo: da oggi a 500 milioni di anni fa', 'Il tempo',
    'Miocene', 'Eocene', 'Paleocene', 'Cretaceo superiore', 'Giurassico superiore', 'Inizio del Giurassico', 'Inizio del Triassico', 'Fine del Carbonifero', 'Devoniano inferiore', 'Cambriano',
    'La Terra come la conosci. Le placche si muovono ancora, di pochi centimetri l\'anno: più o meno quanto crescono le tue unghie.',
    'L\'India ha già urtato l\'Asia e l\'Himalaya sta crescendo. L\'Africa spinge contro l\'Europa: si alzano le Alpi e il vecchio oceano Tetide si chiude, lasciando il Mediterraneo.',
    'Un mondo molto caldo, senza ghiacci ai poli: vicino al Polo Nord crescevano palme e vivevano parenti degli alligatori. L\'India sta arrivando contro l\'Asia.',
    'Un milione di anni prima un asteroide è caduto dove oggi c\'è il Messico, e i grandi dinosauri sono scomparsi. L\'India è ancora un\'isola in viaggio verso l\'Asia.',
    'I mari sono molto alti: l\'Europa è un arcipelago e un mare taglia in due il Nord America. Tra l\'Africa e il Sud America si è aperto l\'Atlantico del sud. È il tempo dei dinosauri.',
    'La Pangea si è spezzata: a nord la Laurasia, a sud il Gondwana. Tra l\'Africa e il Nord America si apre un oceano giovane e stretto, l\'Atlantico centrale. Vivono i grandi dinosauri dal collo lungo.',
    'La Pangea comincia a spaccarsi. Lungo la spaccatura sono uscite enormi colate di lava, e molte specie si sono appena estinte.',
    'Quasi tutte le terre sono unite in un solo continente, la Pangea, in mezzo a un solo oceano, la Pantalassa. È appena finita la più grande estinzione di sempre.',
    'I continenti si stanno unendo per formare la Pangea. Vicino all\'equatore crescono grandi foreste paludose: diventeranno carbone. Il sud è coperto di ghiaccio.',
    'È il tempo dei pesci. Sulla terraferma le piante sono ancora basse, senza veri alberi. A sud c\'è un continente enorme, il Gondwana.',
    'La vita è quasi tutta nel mare: trilobiti, spugne, i primi animali con gli occhi. Le terre emerse sono nude, senza piante.',
    'Africa', 'Sud America', 'Nord America', 'Europa', 'Siberia', 'Cina', 'India', 'Australia', 'Antartide', 'Groenlandia', 'Arabia',
    'Mosca', 'Londra', 'Parigi', 'Milano', 'Roma', 'Atene', 'Tokyo', 'Il Cairo', 'Nuova Delhi', 'L\'Avana', 'Città del Messico', 'Addis Abeba', 'Bogotà', 'Singapore', 'Giacarta', 'Brasilia', 'Sydney',
    'Oggi è qui, a circa {gradi}° di latitudine nord. Sposta il tempo, o premi ▶, per vedere dov\'era.',
    'Oggi è qui, a circa {gradi}° di latitudine sud. Sposta il tempo, o premi ▶, per vedere dov\'era.',
    'Si trovava a circa {gradi}° di latitudine nord.', 'Si trovava a circa {gradi}° di latitudine sud.',
    'Era quasi sull\'equatore.', 'Era fra i tropici.', 'Era nella fascia temperata.', 'Era oltre il circolo polare.', 'Era vicino al Polo Nord.', 'Era vicino al Polo Sud.',
    'Oggi a quella latitudine c\'è {luogo}.', 'Oggi a quella latitudine c\'è l\'Antartide, o il mare che la circonda.',
    'Secondo le coste ricostruite, lì c\'era terra emersa.', 'Secondo le coste ricostruite, lì c\'era un mare poco profondo.', 'Secondo le coste ricostruite, lì c\'era oceano profondo.',
    'Un altro modello (Müller e altri, 2022) lo mette a circa {km} km da lì, a {gradi}° di latitudine nord: è l\'anello tratteggiato.',
    'Un altro modello (Müller e altri, 2022) lo mette a circa {km} km da lì, a {gradi}° di latitudine sud: è l\'anello tratteggiato.',
    'Un altro modello (Müller e altri, 2022) dice quasi lo stesso: meno di {km} km di differenza.',
    'Un altro modello (Müller e altri, 2022) non segue questo punto così indietro.',
    'È un calcolo fatto con un modello, non una misura. Più si va indietro nel tempo, più è incerto.',
    'Il modello non segue questo pezzo di crosta così indietro: lo fa comparire {n} milioni di anni fa. Spesso vuol dire che è nato dopo, come i fondali degli oceani e le isole vulcaniche.',
    'Il modello non segue questo punto così indietro nel tempo.', 'In questo punto il modello non ha crosta da seguire.',
    'Come si calcola, e quanto è sicuro', 'Terra emersa', 'Mare poco profondo', 'Oceano profondo', 'Le terre di oggi, spostate dal modello',
    'Allora sotto un mare poco profondo', 'Terra di allora, oggi sotto il mare', 'Equatore',
    'Un colore per continente. Le forme sono quelle di oggi, per riconoscerle: allora le coste erano diverse.',
    'Fra un\'epoca e l\'altra il movimento è disegnato per seguire i continenti con gli occhi: il calcolo vale per le epoche della barra.',
    'Tratteggio: equatore, tropici e circoli polari.',
    'La Terra antica si sta preparando…', 'I dati della Terra antica non si caricano. Riprova quando c\'è rete.',
    'Modello: PALEOMAP (Scotese, 2016). Coste: Kocsis e Scotese (2021).', 'Che cosa vuoi vedere',
    'La crosta della Terra è divisa in placche che si muovono. Gli studiosi hanno ricostruito, per ogni placca, dove si trovava nel passato: il risultato si chiama modello delle placche.',
    'L\'atlante trova su quale placca sta il tuo punto e lo sposta come dice il modello. Il calcolo avviene tutto sul tuo dispositivo, anche senza rete.',
    'Per trovare un nome scritto nella casella, l\'atlante lo chiede a OpenStreetMap. Se tocchi il globo o usi il punto dove sei, l\'atlante non manda niente a nessuno.',
    'Abbiamo confrontato il nostro calcolo con GPlates, il programma che usano i ricercatori, su 243 città e 10 epoche: i risultati coincidono.',
    'Quanto è sicuro? La latitudine antica si ricava dal magnetismo delle rocce ed è abbastanza affidabile. La longitudine è molto più incerta. Due modelli possono mettere lo stesso punto a centinaia di chilometri di distanza: per questo ne mostriamo due.',
    'Fino a circa 180 milioni di anni fa aiutano i fondali degli oceani, che conservano la traccia del movimento. Più indietro quei fondali non esistono più, e l\'incertezza cresce molto.',
    'Le coste antiche sono ricostruzioni: dicono dove probabilmente c\'erano terra e mare, non dove passava la spiaggia.',
    'Le fonti',
    'La sua latitudine nel tempo', 'Grafico: la latitudine di questo posto da {n} milioni di anni fa a oggi, secondo il modello.',
    'Linea piena: modello PALEOMAP. Tratteggio: modello di Müller e altri (2022). Fascia arancione: fra i tropici. Fasce azzurre: oltre i circoli polari. Il cerchio bianco è l\'epoca che stai guardando.'];

  STORIE = TESTI.slice(TESTI.indexOf('Cambriano') + 1, TESTI.indexOf('Cambriano') + 12);
  /* mare basso: lo stesso azzurro con cui continenti.js vela le terre che allora erano sott'acqua */
  var COLORI = { mare: '#0b1736', piattaforma: '#234f8e', terra: '#c8b27a', allora: '#8d8975', reticolo: '#ffffff' };
  /* 'antica-continenti' è lo strato disegnato da continenti.js: si aggiunge quando i dati sono pronti. 'antica-terra' resta solo di riserva, se la scheda grafica non ce la fa */
  var STRATI = ['antica-mare', 'antica-piattaforma', 'antica-terra-allora', 'antica-terra', 'antica-continenti', 'antica-reticolo', 'antica-equatore'];
  var ZOOM_MASSIMO = 4.2;   // più vicino di così le forme dei continenti non hanno altro da dire
  function vuoto() { return { type: 'FeatureCollection', features: [] }; }
  function reticolo() {
    function parallelo(lat) { var c = []; for (var lon = -180; lon <= 180; lon += 5) c.push([lon, lat]); return { type: 'Feature', properties: { lat: lat }, geometry: { type: 'LineString', coordinates: c } }; }
    return { type: 'FeatureCollection', features: [0, 23.44, -23.44, 66.56, -66.56].map(parallelo) };
  }
  /* le sorgenti e gli strati vanno nello stile di partenza della mappa (app.js): aggiunti dopo, non sempre si ridisegnano */
  function sorgenti() {
    return { 'antica-terra': { type: 'geojson', data: vuoto() }, 'antica-piattaforma': { type: 'geojson', data: vuoto() },
      'antica-reticolo': { type: 'geojson', data: reticolo() } };
  }
  function strati() {
    var n = { visibility: 'none' };
    return [
      { id: 'antica-mare', type: 'background', layout: n, paint: { 'background-color': COLORI.mare } },
      /* i mari bassi dell'epoca compaiono quando il tempo si ferma e spariscono quando riparte: mentre i continenti scivolano non sarebbero al posto giusto */
      { id: 'antica-piattaforma', type: 'fill', source: 'antica-piattaforma', layout: n, paint: { 'fill-color': COLORI.piattaforma, 'fill-antialias': false, 'fill-opacity': 0, 'fill-opacity-transition': { duration: 350, delay: 0 } } },
      /* le terre emerse dell'epoca stanno sotto i continenti colorati: se ne vede solo ciò che sporge dalle coste di oggi (terra allora, mare adesso) */
      { id: 'antica-terra-allora', type: 'fill', source: 'antica-terra', layout: n, paint: { 'fill-color': COLORI.allora, 'fill-antialias': false, 'fill-opacity': 0, 'fill-opacity-transition': { duration: 350, delay: 0 } } },
      { id: 'antica-terra', type: 'fill', source: 'antica-terra', layout: n, paint: { 'fill-color': COLORI.terra, 'fill-antialias': false } },
      { id: 'antica-reticolo', type: 'line', source: 'antica-reticolo', layout: n, paint: { 'line-color': COLORI.reticolo, 'line-opacity': ['case', ['==', ['get', 'lat'], 0], 0.5, 0.22], 'line-width': 1, 'line-dasharray': [2, 3] } },
      /* la scritta lungo l'equatore: l'atlante dice sempre a che latitudine stava un posto, e questa è la riga da cui si conta */
      { id: 'antica-equatore', type: 'symbol', source: 'antica-reticolo', filter: ['==', ['get', 'lat'], 0], layout: { visibility: 'none', 'symbol-placement': 'line', 'symbol-spacing': 420,
        'text-field': '', 'text-font': ['Noto Sans Italic'], 'text-size': 11, 'text-letter-spacing': 0.12, 'text-offset': [0, -0.9], 'text-keep-upright': true },
        paint: { 'text-color': '#ffffff', 'text-opacity': 0.75, 'text-halo-color': 'rgba(11, 23, 54, .6)', 'text-halo-width': 1.2 } }
    ];
  }
  /* il luogo di oggi più vicino a quella latitudine (entro 3 gradi), o null */
  function comeOggi(lat) {
    var meglio = null, d = 3;
    COME_OGGI.forEach(function (r) { var x = Math.abs(r[0] - lat); if (x < d) { d = x; meglio = r[1]; } });
    return meglio;
  }
  function fascia(lat) {
    var a = Math.abs(lat);
    if (a > 80) return lat > 0 ? 'Era vicino al Polo Nord.' : 'Era vicino al Polo Sud.';
    return a < 5 ? 'Era quasi sull\'equatore.' : a < 23.44 ? 'Era fra i tropici.' : a < 66.56 ? 'Era nella fascia temperata.' : 'Era oltre il circolo polare.';
  }

  function collega(o) {
    var tr = o.tr, trv = o.trv, esc = o.esc, $ = function (id) { return document.getElementById(id); };
    var i = 0, posto = null, modello = null, altro = null, coste = {}, viaggio = null, viaggio2 = null, poligono = -1;
    var attiva = false, inGioco = null, puntina = null, anello = null, nomi = [], giro = 0, errore = false, caricato = false;
    /* pos: dove siamo sulla barra del tempo, anche a metà fra due epoche (0 = oggi, 1 = la prima epoca, 1,5 = a metà strada); i è l'epoca più vicina */
    var pos = 0, datiModello = null, cont = null, pCont = null, contGuasto = false, seguo = true, velo = 0, giroVelo = 0, ascolta = false;
    var fermo = function () { return matchMedia('(prefers-reduced-motion: reduce)').matches; };

    function leggi(f) { return fetch(f).then(function (r) { if (!r.ok) throw new Error(f); return r.json(); }); }
    var pModello = null, pAltro = null;
    function pronto() {
      return pModello || (pModello = leggi('dati/antica/placche-paleomap.json').then(function (d) { datiModello = d; modello = Placche.prepara(d); return modello; }, function (e) { pModello = null; throw e; }));
    }
    function prontoAltro() {
      return pAltro || (pAltro = leggi('dati/antica/placche-muller.json').then(function (d) { altro = Placche.prepara(d); return altro; }, function (e) { pAltro = null; throw e; }));
    }
    function costeDi(k) {
      var t = ETA[k];
      return coste[t] || (coste[t] = leggi('dati/antica/coste-' + t + '.json').then(function (d) { return { geo: Placche.geojson(d), prep: Placche.preparaCoste(d) }; }, function (e) { delete coste[t]; throw e; }));
    }
    function numero(n) { try { return Number(n).toLocaleString(o.lingua()); } catch (e) { return String(n); } }
    function quando(k) { return k === 0 ? tr('Oggi') : trv('{n} milioni di anni fa', { n: numero(ETA[k]) }); }
    /* l'epoca più antica in cui il modello segue il posto scelto */
    function ultimo() { if (!viaggio) return ETA.length - 1; var u = 0; viaggio.forEach(function (v, k) { if (!v.perche) u = k; }); return u; }

    /* ---------- ciò che si vede sul globo ---------- */
    /* i segni sul globo sono solo da guardare: ciò che dicono sta già scritto nella risposta, quindi restano fuori dalla lettura a voce e dal tasto Tab */
    function segno(classe, testo) {
      var el = document.createElement('div'); el.className = classe; if (testo != null) el.textContent = testo;
      /* dietro il globo non si vede: un nome sbiadito in mezzo al mare confonde */
      var m = new maplibregl.Marker({ element: el, opacityWhenCovered: '0' });
      return m;
    }
    /* MapLibre, quando aggiunge un segno alla mappa, gli dà role="button", tabindex e il nome «Map marker»: qui è solo un disegno,
       chi usa la tastiera o il lettore di schermo non deve fermarcisi (il collaudo di accessibilità li contava come 11 bottoni troppo piccoli) */
    function soloDisegno(el) { el.setAttribute('aria-hidden', 'true'); el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); }
    /* un segno si aggiunge alla mappa una volta sola: «addTo» a ogni fotogramma del viaggio lo toglie e lo rimette, e la mappa arranca */
    function metti(m, p) {
      var mappa = o.mappa(); if (!mappa || !m) return;
      if (p) { m.setLngLat([p.lon, p.lat]); if (!m.suMappa) { m.addTo(mappa); m.suMappa = true; soloDisegno(m.getElement()); } }
      else if (m.suMappa) { m.remove(); m.suMappa = false; }
    }
    /* due nomi uno sull'altro non si leggono (sul telefono «Nord America» finiva sotto «Groenlandia»): resta quello che viene prima nell'elenco */
    var daSfoltire = false;
    function sfoltisci() {
      daSfoltire = false; var presi = [];
      nomi.forEach(function (m) {
        var el = m && m.suMappa && m.getElement(); if (!el) return;
        if (el.style.opacity === '0') { el.style.visibility = ''; return; }          // dietro il globo: non occupa posto
        var r = el.getBoundingClientRect(); if (!r.width) return;
        var tocca = presi.some(function (q) { return r.left < q.right + 4 && r.right > q.left - 4 && r.top < q.bottom + 2 && r.bottom > q.top - 2; });
        el.style.visibility = tocca ? 'hidden' : ''; if (!tocca) presi.push(r);
      });
    }
    function sfoltisciPoi() { if (!daSfoltire && attiva) { daSfoltire = true; requestAnimationFrame(sfoltisci); } }
    var poliNomi = null;   // il pezzo di crosta di ogni nome: si cerca una volta sola, non a ogni fotogramma
    function doveNomi(k, da, f) {
      if (modello && !poliNomi) poliNomi = CONTINENTI.map(function (c) { return Placche.trova(modello, c[1], c[2]); });
      return CONTINENTI.map(function (c, n) {
        if (!modello) return null;
        if (da != null && da !== k) { var p = Placche.passaggio(modello, c[1], c[2], da, k, f, poliNomi[n]); if (p) return p; }
        var v = Placche.muovi(modello, c[1], c[2], k, poliNomi[n]); return v.perche ? null : v;
      });
    }
    /* in mezzo alle terre: dove guarda la vista quando nessun posto è stato scelto (500 milioni di anni fa le terre stavano quasi tutte a sud) */
    function centroTerre(p) {
      var a = Math.floor(p + 1e-9), f = p - a, x = 0, y = 0, z = 0;
      ((f < 1e-6 || a + 1 >= ETA.length) ? doveNomi(Math.round(p)) : doveNomi(a + 1, a, f)).forEach(function (q) { if (q) { var v = Placche.vettore(q.lat, q.lon); x += v[0]; y += v[1]; z += v[2]; } });
      if (Math.sqrt(x * x + y * y + z * z) < 0.5) return null;
      return Placche.latLon([x, y, z]);
    }
    function mettiSegni(k, da, f) {
      if (!attiva || !window.maplibregl || !o.mappa()) return;
      if (!nomi.length) {
        /* ogni nome porta il pallino del colore del suo continente (continenti.js usa lo stesso ordine) */
        nomi = CONTINENTI.map(function (c, n) { var m = segno('antica-nome', tr(c[0])); if (window.Continenti) m.getElement().style.setProperty('--colore', Continenti.COLORI[n]); return m; });
        o.mappa().on('move', sfoltisciPoi); o.mappa().on('moveend', function () { setTimeout(sfoltisciPoi, 250); });   // 250 ms: il tempo che MapLibre si prende per nascondere i segni finiti dietro il globo
      }
      doveNomi(k, da, f).forEach(function (p, n) { metti(nomi[n], p); });
      var p = null, p2 = null;
      if (posto && viaggio) {
        if (da != null && da !== k) p = Placche.passaggio(modello, posto.lat, posto.lon, da, k, f, poligono);
        if (!p && !viaggio[k].perche) p = viaggio[k];
        if (viaggio2 && k > 0 && !viaggio2[k].perche && !viaggio[k].perche && Placche.km(viaggio2[k], viaggio[k]) >= 150 && (da == null || da === k)) p2 = viaggio2[k];
        if (!puntina) puntina = segno('antica-posto'); if (!anello) anello = segno('antica-altro');
      }
      metti(puntina, p); metti(anello, p2); sfoltisciPoi();
    }
    /* il nome del posto segue la lingua quando si può: un luogo dell'atlante ha il nome in cinque lingue, «Il punto dove sei» si traduce;
       una città cercata resta com'è stata scelta */
    function nomePosto() { if (!posto) return ''; if (posto.mio) return tr('Il punto dove sei'); return (posto.nomi && posto.nomi[o.lingua()]) || posto.nome || ''; }
    function togliSegni() { nomi.concat([puntina, anello]).forEach(function (m) { if (m) { m.remove(); m.suMappa = false; } }); }
    /* i particolari dell'epoca in cui ci si è fermati: i mari bassi sotto i continenti e il velo sulle terre che allora erano sott'acqua */
    function strato(c) {
      var mappa = o.mappa(); if (!mappa || !mappa.getSource('antica-terra')) return;
      mappa.getSource('antica-piattaforma').setData(c.geo.piattaforma); mappa.getSource('antica-terra').setData(c.geo.terra);
      if (riserva()) {
        mappa.setLayoutProperty('antica-terra', 'visibility', 'visible'); mappa.setLayoutProperty('antica-terra-allora', 'visibility', 'none');
        if (mappa.getLayer('antica-continenti')) mappa.setLayoutProperty('antica-continenti', 'visibility', 'none');
        mappa.setPaintProperty('antica-piattaforma', 'fill-opacity', 1); return;
      }
      if (!cont) return;   // lo strato dei continenti sta arrivando: i particolari si disegnano appena c'è
      cont.allora(i === 0 ? null : c.geo.terra);
      particolari(true);
    }
    /* senza lo strato dei continenti (scheda grafica che non ce la fa) resta il disegno di prima: le terre dell'epoca, ferme */
    function riserva() { return typeof Continenti === 'undefined' || contGuasto || !!(cont && cont.stato.guasto); }
    function particolari(si) {
      var mappa = o.mappa(), questo = ++giroVelo, da = velo, inizio = null, durata = si ? 420 : 160;
      if (mappa && mappa.getLayer('antica-piattaforma') && !riserva()) ['antica-piattaforma', 'antica-terra-allora'].forEach(function (id) { mappa.setPaintProperty(id, 'fill-opacity', si ? 1 : 0); });
      if (!cont) return;
      if (fermo() || !attiva) { velo = si ? 1 : 0; cont.dettaglio(velo); return; }
      (function passo(ora) {
        if (questo !== giroVelo) return;
        if (ora == null) { requestAnimationFrame(passo); return; }
        if (inizio == null) inizio = ora;
        var f = Math.min(1, (ora - inizio) / durata); velo = da + ((si ? 1 : 0) - da) * f; cont.dettaglio(velo);
        if (f < 1) requestAnimationFrame(passo);
      })();
    }
    /* lo strato dei continenti nasce quando ci sono la mappa, il modello e le terre di oggi */
    function continenti() {
      if (cont || typeof Continenti === 'undefined') return Promise.resolve(cont);
      return pCont || (pCont = Promise.all([pronto(), costeDi(0)]).then(function (r) {
        pCont = null;
        var mappa = o.mappa(); if (cont || !mappa || !mappa.getLayer('antica-reticolo')) return cont;
        try {
          cont = Continenti.crea({ dati: datiModello, modello: modello, terra: r[1].geo.terra, eta: ETA, P: Placche, id: 'antica-continenti' });
          mappa.addLayer(cont.strato, 'antica-reticolo');
          mappa.setLayoutProperty('antica-continenti', 'visibility', attiva ? 'visible' : 'none');
          cont.tempo(pos);
        } catch (e) { cont = null; contGuasto = true; if (window.console) console.warn('continenti:', e && e.message || e); }
        if (mappa.getLayer('antica-terra')) mappa.setLayoutProperty('antica-terra', 'visibility', attiva && riserva() ? 'visible' : 'none');
        return cont;
      }, function () { pCont = null; return null; }));
    }

    /* ---------- le parole ---------- */
    function lat(testoNord, testoSud, p, altri) {
      var v = { gradi: numero(Math.round(Math.abs(p.lat))) }; if (altri) for (var k in altri) v[k] = altri[k];
      return trv(p.lat >= 0 ? testoNord : testoSud, v);
    }
    /* il grafico della latitudine nel tempo (disegni_terra.js): gli stessi numeri della risposta, epoca per epoca, messi in fila.
       La linea si interrompe dove il modello non segue il punto; il secondo modello è tratteggiato */
    function grafico() {
      if (typeof DisegniTerra === 'undefined' || !viaggio) return '';
      var lat = function (v) { return v.perche ? null : v.lat; }, uno = viaggio.map(lat), due = viaggio2 ? viaggio2.map(lat) : null;
      if (uno.filter(function (x) { return x != null; }).length < 3) return '';
      return '<h3>' + esc(tr('La sua latitudine nel tempo')) + '</h3>' +
        DisegniTerra.latitudine({ eta: ETA, uno: uno, due: due, i: i, t: tr, numero: numero, etichetta: trv('Grafico: la latitudine di questo posto da {n} milioni di anni fa a oggi, secondo il modello.', { n: numero(ETA[ETA.length - 1]) }) }) +
        '<p class="nota">' + esc(tr('Linea piena: modello PALEOMAP. Tratteggio: modello di Müller e altri (2022). Fascia arancione: fra i tropici. Fasce azzurre: oltre i circoli polari. Il cerchio bianco è l\'epoca che stai guardando.')) + '</p>';
    }
    function risposta(c) {
      var h = '';
      if (o.voce) o.voce.ferma();   // la scritta cambia: la voce non continua a leggere quella di prima
      if (errore) h = '<p class="errore-antica">' + esc(tr('I dati della Terra antica non si caricano. Riprova quando c\'è rete.')) + '</p>';
      else if (!posto) h = '<p class="nota">' + esc(tr('Scrivi un nome qui sopra, oppure tocca un punto del globo.')) + '</p>';
      else if (!viaggio) h = '<p class="nota">' + esc(tr('La Terra antica si sta preparando…')) + '</p>';
      else {
        var v = viaggio[i], righe = [];
        h = '<h3 class="da-leggere">' + esc(nomePosto() || tr('Punto scelto sul globo')) + '</h3><p class="antica-quando">' + esc(quando(i)) + (i ? ' · ' + esc(tr(PERIODI[i])) : '') + '</p>';
        if (v.perche === 'fuori') righe.push(tr('In questo punto il modello non ha crosta da seguire.'));
        else if (v.perche) righe.push(v.da != null && v.da < ETA[i] && v.da > 0 && v.da < 9000 ? trv('Il modello non segue questo pezzo di crosta così indietro: lo fa comparire {n} milioni di anni fa. Spesso vuol dire che è nato dopo, come i fondali degli oceani e le isole vulcaniche.', { n: numero(v.da) }) : tr('Il modello non segue questo punto così indietro nel tempo.'));
        else if (i === 0) righe.push(lat('Oggi è qui, a circa {gradi}° di latitudine nord. Sposta il tempo, o premi ▶, per vedere dov\'era.', 'Oggi è qui, a circa {gradi}° di latitudine sud. Sposta il tempo, o premi ▶, per vedere dov\'era.', v));
        else {
          var come = comeOggi(v.lat);
          righe.push(lat('Si trovava a circa {gradi}° di latitudine nord.', 'Si trovava a circa {gradi}° di latitudine sud.', v) + ' ' + tr(fascia(v.lat)) + ' ' +
            (come ? trv('Oggi a quella latitudine c\'è {luogo}.', { luogo: tr(come) }) : (v.lat < -57 && v.lat >= -80 ? tr('Oggi a quella latitudine c\'è l\'Antartide, o il mare che la circonda.') : '')));
          if (c) { var s = Placche.terraOMare(c.prep, v.lat, v.lon); righe.push(tr(s === 'terra' ? 'Secondo le coste ricostruite, lì c\'era terra emersa.' : s === 'basso' ? 'Secondo le coste ricostruite, lì c\'era un mare poco profondo.' : 'Secondo le coste ricostruite, lì c\'era oceano profondo.')); }
          if (viaggio2) {
            var w = viaggio2[i];
            if (w.perche) righe.push(tr('Un altro modello (Müller e altri, 2022) non segue questo punto così indietro.'));
            else {
              var km = Placche.km(w, v);
              righe.push(km < 150 ? trv('Un altro modello (Müller e altri, 2022) dice quasi lo stesso: meno di {km} km di differenza.', { km: numero(150) })
                : lat('Un altro modello (Müller e altri, 2022) lo mette a circa {km} km da lì, a {gradi}° di latitudine nord: è l\'anello tratteggiato.', 'Un altro modello (Müller e altri, 2022) lo mette a circa {km} km da lì, a {gradi}° di latitudine sud: è l\'anello tratteggiato.', w, { km: numero(Math.round(km / 50) * 50) }));
            }
          }
        }
        h += righe.map(function (r) { return '<p class="da-leggere">' + esc(r) + '</p>'; }).join('');
        if (i > 0) h += '<p class="nota da-leggere">' + esc(tr('È un calcolo fatto con un modello, non una misura. Più si va indietro nel tempo, più è incerto.')) + '</p>';
        h += grafico();
        /* il link porta il posto e l'epoca; mai la posizione della persona («Usa il punto dove sono») */
        if (linkDi('', posto, ETA[i])) h += '<p><button type="button" id="antica-condividi">' + esc(tr('Condividi')) + '</button></p>';
      }
      $('antica-risposta').innerHTML = h;
      var bc = $('antica-condividi');
      if (bc) bc.onclick = function () {
        var url = linkDi(location.origin + location.pathname, { lat: posto.lat, lon: posto.lon, nome: nomePosto() }, ETA[i]); if (!url) return;
        if (navigator.share) navigator.share({ title: nomePosto() || tr('Punto scelto sul globo'), url: url }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { bc.textContent = tr('Collegamento copiato'); });
      };
      /* la storia dell'epoca è scritta con l'intelligenza artificiale: si dice (regola 3 dei contenuti); «Ascolta» legge risposta e storia */
      $('antica-epoca').innerHTML = '<h3 class="da-leggere">' + esc(quando(i)) + (i ? ' · ' + esc(tr(PERIODI[i])) : '') + '</h3><p class="da-leggere">' + esc(tr(STORIE[i])) + '</p>' +
        (o.voce ? o.voce.bottone() : '') +
        '<p class="nota">' + esc(tr('Testo scritto con l\'intelligenza artificiale, non ancora riletto da un esperto.')) + '</p>';
    }
    function tempo() {
      var c = $('tempo-cursore'); c.value = String(ETA.length - 1 - (tieni != null ? tieni : i));
      c.setAttribute('aria-valuetext', quando(i) + (i ? ', ' + tr(PERIODI[i]) : ''));
      $('tempo-eta').textContent = quando(i); $('tempo-periodo').textContent = i ? tr(PERIODI[i]) : '';
      document.querySelectorAll('#tempo-tacche button').forEach(function (b) { b.classList.toggle('attivo', +b.dataset.k === i); });
      var g = $('tempo-gioca'); g.textContent = inGioco ? '❚❚' : '▶'; g.setAttribute('aria-label', tr(inGioco ? 'Ferma il viaggio' : 'Viaggia nel tempo')); g.title = g.getAttribute('aria-label');
    }
    /* L'ultima tacca della barra dice «Oggi». Dove la parola non entra nel suo spazio e toccherebbe il bordo della barra, resta «0» (milioni di anni fa):
       sul telefono «Aujourd'hui» usciva dallo schermo, tagliata (trovato il 31/12/2026). Si misura con la scritta in grassetto, che è la più larga;
       chi ascolta sente sempre «oggi» (aria-label). */
    function tacca() {
      var b = document.querySelector('#tempo-tacche button[data-k="0"]'), t = $('tempo'); if (!b || !t || !b.offsetWidth) return;
      var era = b.classList.contains('attivo'), parola = tr('Oggi'); b.classList.add('attivo'); if (b.textContent !== parola) b.textContent = parola;
      var stretta = b.getBoundingClientRect().left + b.scrollWidth > t.getBoundingClientRect().right - 2;
      if (!era) b.classList.remove('attivo'); if (stretta) b.textContent = '0';
    }
    function scritte() {
      $('tempo-cursore').setAttribute('aria-label', tr('Il tempo: da oggi a 500 milioni di anni fa'));
      $('tempo-tacche').innerHTML = ETA.map(function (t, k) { return '<button type="button" data-k="' + k + '" aria-label="' + esc(quando(k)) + '">' + (k ? numero(t) : esc(tr('Oggi'))) + '</button>'; }).reverse().join('');
      tacca();
      /* la legenda dice ciò che si vede: pezzi colorati (le terre di oggi spostate), il velo (allora sott'acqua), i due mari, la terra di allora.
         Se lo strato dei continenti non funziona su questo dispositivo si vede il disegno di riserva, e la legenda è la sua. */
      document.body.classList.toggle('antica-riserva', riserva());   // nel disegno di riserva i continenti non hanno colori: via il pallino dai nomi
      var chip = function (stile, testo) { return '<span><i ' + stile + '></i>' + esc(tr(testo)) + '</span>'; };
      $('antica-legenda').innerHTML = (riserva() ? chip('style="background:' + COLORI.terra + '"', 'Terra emersa')
        : chip('class="a-colori"', 'Le terre di oggi, spostate dal modello') + chip('class="a-velo"', 'Allora sotto un mare poco profondo') + chip('style="background:' + COLORI.allora + '"', 'Terra di allora, oggi sotto il mare')) +
        chip('style="background:' + COLORI.piattaforma + '"', 'Mare poco profondo') + chip('style="background:' + COLORI.mare + '"', 'Oceano profondo') +
        '<small>' + (riserva() ? '' : esc(tr('Un colore per continente. Le forme sono quelle di oggi, per riconoscerle: allora le coste erano diverse.')) + ' ') + esc(tr('Tratteggio: equatore, tropici e circoli polari.')) +
        (riserva() ? '' : ' ' + esc(tr('Fra un\'epoca e l\'altra il movimento è disegnato per seguire i continenti con gli occhi: il calcolo vale per le epoche della barra.'))) + '</small>' +
        '<small>' + esc(tr('Modello: PALEOMAP (Scotese, 2016). Coste: Kocsis e Scotese (2021).')) + '</small>';
      nomi.forEach(function (m, n) { m.getElement().textContent = tr(CONTINENTI[n][0]); }); sfoltisciPoi();
      scrittaEquatore();
      tempo();
    }

    /* ---------- muoversi nel tempo ---------- */
    /* Fra un'epoca e l'altra continenti, nomi e puntina scivolano senza salti (non è un dato: serve a non perdere di vista chi è chi).
       Quando il tempo si ferma su un'epoca compaiono i suoi particolari: i mari bassi e il velo sulle terre allora sommerse. */
    var tieni = null;   // l'epoca chiesta con la barra o con una tacca: il cursore resta lì mentre i continenti la raggiungono
    /* quanto dura il passaggio fra l'epoca a e la successiva: più anni, più tempo, ma mai troppo poco né troppo */
    function durataTratto(a) { return Math.max(650, Math.min(1500, (ETA[a + 1] - ETA[a]) * 16)); }
    /* dove sta un pezzo di crosta di oggi a una posizione qualunque della barra (null se lì il modello non lo segue) */
    function doveSta(chi, p) {
      var a = Math.floor(p + 1e-9), f = p - a;
      if (f > 1e-6 && a + 1 < ETA.length) { var q = Placche.passaggio(modello, chi.lat, chi.lon, a, a + 1, f, chi.poligono); if (q) return q; }
      var v = Placche.muovi(modello, chi.lat, chi.lon, Math.round(p), chi.poligono); return v.perche ? null : v;
    }
    /* Che cosa tiene al centro la vista mentre il tempo si muove: il posto scelto; senza un posto, il pezzo di crosta che la persona ha davanti
       (così il continente che stava guardando non le scappa); se davanti ha solo oceano, il mezzo delle terre. */
    var ancora = null;
    function prendiAncora() {
      var mappa = o.mappa(); if (!mappa || !modello || Math.abs(pos - i) > 1e-6) return;
      ancora = null; if (posto) return;
      var c = mappa.getCenter(), p = Placche.daAntico(modello, c.lat, ((c.lng % 360) + 540) % 360 - 180, i);
      if (p) ancora = { lat: p.lat, lon: p.lon, poligono: Placche.trova(modello, p.lat, p.lon) };
    }
    function dovePosto(p) {
      if (!modello) return null;
      var v = posto && viaggio ? doveSta({ lat: posto.lat, lon: posto.lon, poligono: poligono }, p) : (ancora ? doveSta(ancora, p) : centroTerre(p));
      return v ? { lat: Math.max(-62, Math.min(62, v.lat)), lon: v.lon } : null;
    }
    /* la vista segue il posto scelto, finché la persona non sposta il globo con le sue mani */
    function insegui() {
      var mappa = o.mappa(), p = seguo && attiva && mappa && !mappa.isMoving() && dovePosto(pos); if (!p) return;
      var c = mappa.getCenter(), dl = ((p.lon - c.lng) % 360 + 540) % 360 - 180, dla = p.lat - c.lat;
      if (Math.abs(dl) < 0.05 && Math.abs(dla) < 0.05) return;
      mappa.jumpTo({ center: [c.lng + dl * 0.12, c.lat + dla * 0.12] });
    }
    function parole() { var k = i; costeDi(k).then(function (c) { if (i === k) risposta(c); }, function () {}); }
    /* un fotogramma del viaggio: continenti, nomi e puntina alla posizione «pos»; quando l'epoca più vicina cambia, cambiano anche le scritte */
    function fotogramma() {
      if (cont) cont.tempo(pos);
      var a = Math.floor(pos + 1e-9), f = pos - a;
      if (f < 1e-6 || a + 1 >= ETA.length) mettiSegni(Math.round(pos)); else mettiSegni(a + 1, a, f);
      var vicina = Math.round(pos);
      if (vicina !== i) { i = vicina; tempo(); parole(); }
      insegui();
    }
    /* fermi sull'epoca k: scritte, segni e particolari di quell'epoca */
    function arriva(k, opz) {
      opz = opz || {}; pos = i = k; tieni = null; tempo();
      if (cont) cont.tempo(pos);
      mettiSegni(k);
      return costeDi(k).then(function (c) {
        errore = false; caricato = true;
        if (i !== k || pos !== k) return true;   // nel frattempo si è andati oltre
        strato(c); risposta(c);
        var mappa = o.mappa(), v = dovePosto(k);
        if (mappa && attiva && seguo && v && opz.segui !== false) mappa.easeTo({ center: [v.lon, v.lat], duration: fermo() ? 0 : (opz.scivolato ? 450 : 700) });
        /* le epoche vicine si preparano in anticipo, con calma */
        if (k + 1 < ETA.length) costeDi(k + 1).catch(function () {});
        return true;
      }, function () { errore = true; risposta(null); return true; });
    }
    /* da dove siamo fino all'epoca k, scivolando. film: il viaggio di ▶, al suo passo; se no è un tocco, e anche un salto lungo dura poco */
    function vai(k, opz) {
      return new Promise(function (fatto) {
        var questo = ++giro, verso = k > pos ? 1 : -1, tappe = [], totale = 0, x = pos, inizio = null;
        while (Math.abs(k - x) > 1e-9) {
          var tratto = verso > 0 ? Math.floor(x + 1e-9) : Math.ceil(x - 1e-9) - 1, prossimo = verso > 0 ? Math.min(k, tratto + 1) : Math.max(k, tratto);
          var d = durataTratto(Math.max(0, Math.min(ETA.length - 2, tratto))) * Math.abs(prossimo - x);
          tappe.push([x, prossimo, totale, d]); totale += d; x = prossimo;
        }
        var durata = opz.film ? totale : Math.min(totale, 1500), rampa = opz.film ? Math.min(0.25, 500 / durata) : 0.5;
        particolari(false);
        function passo(ora) {
          if (questo !== giro) { fatto(false); return; }
          if (inizio == null) inizio = ora;
          var u = (ora - inizio) / durata;
          if (u >= 1) { arriva(k, { segui: opz.segui, scivolato: true }).then(function () { fatto(questo === giro); }); return; }
          /* parte e arriva dolcemente, in mezzo va a passo costante */
          u = u < rampa ? u * u / (2 * rampa) / (1 - rampa) : (u > 1 - rampa ? 1 - (1 - u) * (1 - u) / (2 * rampa) / (1 - rampa) : (u - rampa / 2) / (1 - rampa));
          var t = u * totale, n = 0;
          while (n < tappe.length - 1 && t > tappe[n][2] + tappe[n][3]) n++;
          pos = tappe[n][0] + (tappe[n][1] - tappe[n][0]) * Math.max(0, Math.min(1, (t - tappe[n][2]) / tappe[n][3]));
          fotogramma();
          requestAnimationFrame(passo);
        }
        requestAnimationFrame(passo);
      });
    }
    /* porta il tempo all'epoca k. subito: senza scivolare. → una promessa: vero se ci si è arrivati, falso se nel frattempo è stata chiesta un'altra epoca */
    function mostra(k, opz) {
      opz = opz || {}; k = Math.max(0, Math.min(ETA.length - 1, k));
      if (!modello) { i = k; pos = k; tempo(); }   // la scritta dell'epoca non aspetta i dati
      return pronto().then(function () {
        if (opz.subito || fermo() || !attiva || !cont || !cont.stato.pronto || Math.abs(k - pos) < 1e-6) { giro++; return arriva(k, opz); }
        return vai(k, opz);
      }, function () { errore = true; risposta(null); return false; });
    }
    function ferma() {
      var era = inGioco; if (inGioco && inGioco !== true) clearTimeout(inGioco); inGioco = null;
      /* fermato a metà strada: si scivola fino all'epoca più vicina */
      if (era && Math.abs(pos - Math.round(pos)) > 1e-6) { giro++; mostra(Math.round(pos), { segui: false }); }
      tempo();
    }
    /* ▶: dal presente verso il passato senza fermarsi, fino a «fino» (o all'epoca più antica che il modello segue) */
    function gioca(fino, pausa) {
      if (inGioco) { ferma(); return; }
      var meta = Math.min(fino == null ? ETA.length - 1 : fino, ultimo());
      if (!seguo || !ancora) { seguo = true; prendiAncora(); }
      if (pos >= meta - 1e-6) mostra(0, { subito: true, segui: false });
      if (fermo() || riserva() || !cont || !cont.stato.pronto) {
        /* senza animazioni (o senza lo strato dei continenti): un'epoca alla volta, con una pausa */
        var passo = function () { if (i >= meta) { ferma(); return; } mostra(i + 1, { subito: true }).then(function () { if (inGioco) inGioco = setTimeout(passo, pausa || 2200); }); };
        inGioco = setTimeout(passo, 500); tempo(); return;
      }
      inGioco = setTimeout(function () {
        inGioco = true;
        mostra(meta, { film: true }).then(function (arrivato) { if (arrivato && inGioco === true) { inGioco = null; tempo(); } });
      }, 450);
      tempo();
    }
    /* la persona ha scelto il suo posto: { lat, lon, nome }. «epoca» c'è solo quando si arriva da un link: è l'epoca da mostrare */
    function scegli(p, epoca) {
      ferma(); seguo = true; posto = { lat: +p.lat, lon: +p.lon, nome: p.nome || '', nomi: p.nomi || null, mio: !!p.mio }; viaggio = viaggio2 = null; risposta(null);
      return pronto().then(function () {
        poligono = Placche.trova(modello, posto.lat, posto.lon); viaggio = Placche.viaggio(modello, posto.lat, posto.lon);
        /* arrivo da un link: l'epoca è quella del link. Va rimessa qui, perché mentre il modello arrivava
           la stanza si è accesa su «oggi» e l'aveva cancellata: così partiva il viaggio fino a 250 milioni di anni */
        if (epoca > 0) { i = pos = Math.min(epoca, ultimo()); tempo(); }
        var mappa = o.mappa(); if (mappa && attiva && mappa.getZoom() > 3.2) mappa.easeTo({ zoom: 2.2, duration: 0 });
        /* il secondo parere arriva dopo: è un file più grosso e non deve far aspettare la prima risposta */
        var mio = posto;
        prontoAltro().then(function () { if (posto !== mio) return; viaggio2 = Placche.viaggio(altro, mio.lat, mio.lon); costeDi(i).then(function (c) { if (posto === mio) { risposta(c); mettiSegni(i); } }); }).catch(function () {});
        var meta = Math.min(ETA.indexOf(250), ultimo());
        if (fermo() || meta === 0) return mostra(i > 0 ? Math.min(i, ultimo()) : meta, { subito: true });
        if (i > 0) return mostra(Math.min(i, ultimo()));
        return mostra(0, { subito: true }).then(function () { gioca(meta, 900); });
      }, function () { errore = true; risposta(null); });
    }
    function quiDoveSono() {
      var st = $('antica-stato');
      if (!navigator.geolocation) { st.textContent = tr('Non è stato possibile sapere dove sei. Scrivi il nome del tuo paese.'); return; }
      st.textContent = tr('Ricerca del punto dove sei…');
      navigator.geolocation.getCurrentPosition(function (g) { st.textContent = ''; scegli({ lat: g.coords.latitude, lon: g.coords.longitude, nome: tr('Il punto dove sei'), mio: true }); },   // mio: è la posizione della persona, non finisce mai in un link
        function () { st.textContent = tr('Non è stato possibile sapere dove sei. Scrivi il nome del tuo paese.'); }, { maximumAge: 600000, timeout: 15000 });
    }
    /* un tocco sul globo antico: quel pezzo di crosta, dov'è oggi? Diventa il posto scelto */
    function tocco(e) {
      if (!attiva || !modello) return;
      if (Math.abs(pos - i) > 1e-6) return;   // mentre il tempo scorre un tocco non sa a quale epoca si riferisce
      var p = Placche.daAntico(modello, e.lngLat.lat, ((e.lngLat.lng + 540) % 360) - 180, i);
      if (!p) return;
      var tenuto = i; ferma();
      posto = { lat: p.lat, lon: p.lon, nome: '' }; viaggio2 = null;
      poligono = Placche.trova(modello, p.lat, p.lon); viaggio = Placche.viaggio(modello, p.lat, p.lon);
      var mio = posto;
      prontoAltro().then(function () { if (posto !== mio) return; viaggio2 = Placche.viaggio(altro, mio.lat, mio.lon); costeDi(i).then(function (c) { if (posto === mio) { risposta(c); mettiSegni(i); } }); }).catch(function () {});
      mostra(tenuto, { subito: true, segui: false });
    }
    function spiega() {
      var p = ['La crosta della Terra è divisa in placche che si muovono. Gli studiosi hanno ricostruito, per ogni placca, dove si trovava nel passato: il risultato si chiama modello delle placche.',
        'L\'atlante trova su quale placca sta il tuo punto e lo sposta come dice il modello. Il calcolo avviene tutto sul tuo dispositivo, anche senza rete.',
        'Per trovare un nome scritto nella casella, l\'atlante lo chiede a OpenStreetMap. Se tocchi il globo o usi il punto dove sei, l\'atlante non manda niente a nessuno.',
        'Abbiamo confrontato il nostro calcolo con GPlates, il programma che usano i ricercatori, su 243 città e 10 epoche: i risultati coincidono.',
        'Quanto è sicuro? La latitudine antica si ricava dal magnetismo delle rocce ed è abbastanza affidabile. La longitudine è molto più incerta. Due modelli possono mettere lo stesso punto a centinaia di chilometri di distanza: per questo ne mostriamo due.',
        'Fino a circa 180 milioni di anni fa aiutano i fondali degli oceani, che conservano la traccia del movimento. Più indietro quei fondali non esistono più, e l\'incertezza cresce molto.',
        'Le coste antiche sono ricostruzioni: dicono dove probabilmente c\'erano terra e mare, non dove passava la spiaggia.'];
      var fonti = [['Scotese, C. R. (2016). PALEOMAP PaleoAtlas for GPlates and the PaleoData Plotter Program. CC BY 4.0', 'https://doi.org/10.5281/zenodo.10596610'],
        ['Kocsis, Á. T. & Scotese, C. R. (2021). Mapping paleocoastlines and continental flooding during the Phanerozoic. Earth-Science Reviews 213. CC BY 4.0', 'https://doi.org/10.5281/zenodo.7994000'],
        ['Müller, R. D. et al. (2022). A tectonic-rules-based mantle reference frame since 1 billion years ago. Solid Earth 13. CC BY 4.0', 'https://doi.org/10.5281/zenodo.13636799'],
        ['International Commission on Stratigraphy: International Chronostratigraphic Chart', 'https://stratigraphy.org/chart'],
        ['GPlates', 'https://www.gplates.org']];
      o.spiega('<h2>' + esc(tr('Come si calcola, e quanto è sicuro')) + '</h2>' + p.map(function (x) { return '<p>' + esc(tr(x)) + '</p>'; }).join('') +
        '<h3>' + esc(tr('Le fonti')) + '</h3><ul class="crediti">' + fonti.map(function (f) { return '<li><a href="' + esc(f[1]) + '" target="_blank" rel="noopener">' + esc(f[0]) + '</a></li>'; }).join('') + '</ul>' +
        '<p class="nota">' + esc(tr('Testo scritto con l\'intelligenza artificiale, non ancora riletto da un esperto.')) + '</p>');
    }

    /* ---------- accendere e spegnere la stanza ---------- */
    function accendi(si) {
      attiva = si; var mappa = o.mappa();
      $('tempo').hidden = !si; $('antica').hidden = !si;
      if (mappa && mappa.getLayer('antica-mare')) STRATI.forEach(function (id) { if (mappa.getLayer(id)) mappa.setLayoutProperty(id, 'visibility', si && (id !== 'antica-terra' || riserva()) && (id !== 'antica-terra-allora' || !riserva()) ? 'visible' : 'none'); });
      if (mappa) {
        try { mappa.setMaxZoom(si ? ZOOM_MASSIMO : 22); } catch (e) {}
        if (si) { inquadra(); scrittaEquatore(); }
        if (!ascolta) {
          ascolta = true; mappa.on('dragstart', function (e) { if (e && e.originalEvent) { seguo = false; ancora = null; } });
          mappa.on('zoomstart', function (e) { if (attiva && e && e.originalEvent) zoomMio = true; });
        }
      }
      if (!si) { ferma(); giro++; pos = i; togliSegni(); spazioVisto = ''; return; }
      mostra(i, { subito: true, segui: false });
      /* appena lo strato dei continenti è pronto si ridisegna l'epoca con i suoi particolari */
      if (!cont) continenti().then(function () { if (!attiva) return; if (riserva()) scritte(); mostra(i, { subito: true, segui: false }); });
    }
    /* Il globo sta tutto intero nello spazio libero fra il bottone delle stanze, il pannello e la barra del tempo
       (sul telefono era più grande dello spazio e restava tagliato sopra e sotto). Se la persona cambia grandezza con le sue mani, resta la sua. */
    var zoomMio = false, spazioVisto = '';
    function inquadra() {
      var mappa = o.mappa(); if (!mappa || !attiva) return;
      var b = mappa.getPadding(), r = mappa.getContainer().getBoundingClientRect(), w = r.width - (b.left || 0) - (b.right || 0), h = r.height - (b.top || 0) - (b.bottom || 0);
      var visto = Math.round(w) + 'x' + Math.round(h); if (visto === spazioVisto) return;   // si rifà solo quando lo spazio cambia
      if (zoomMio) { spazioVisto = visto; return; }
      if (mappa.isMoving()) { mappa.once('moveend', inquadra); return; }
      spazioVisto = visto;
      var raggio = Math.min(Math.min(w, h) - 14, 660) / 2; if (!(raggio > 50)) return;
      /* dal raggio che si vuole sullo schermo al raggio della sfera: la sfera è vista in prospettiva, da d pixel di distanza */
      var d = (mappa.transform && mappa.transform.cameraToCenterDistance) || 1.5 * r.height;
      var sfera = (raggio * raggio + raggio * Math.sqrt(raggio * raggio + d * d)) / d;
      var z = Math.log(sfera * 2 * Math.PI * Math.cos(mappa.getCenter().lat * Math.PI / 180) / 512) / Math.LN2;
      if (isFinite(z) && Math.abs(z - mappa.getZoom()) > 0.03) mappa.jumpTo({ zoom: Math.min(z, ZOOM_MASSIMO - 0.5) });
    }
    function scrittaEquatore() { var m = o.mappa(); if (m && m.getLayer('antica-equatore')) m.setLayoutProperty('antica-equatore', 'text-field', tr('Equatore')); }
    function allaBarra(k) { ferma(); if (!seguo || !ancora) { seguo = true; prendiAncora(); } tieni = k; tempo(); mostra(k); }
    $('tempo-cursore').addEventListener('input', function () { allaBarra(ETA.length - 1 - (+this.value)); });
    $('tempo-tacche').onclick = function (e) { var b = e.target.closest('button[data-k]'); if (b) allaBarra(+b.dataset.k); };
    /* la scritta di «Oggi» si rimisura quando la barra cambia larghezza o compare, e quando cambia la grandezza del testo («Aa», «Spaziatura ampia») */
    if (window.ResizeObserver) new ResizeObserver(tacca).observe($('tempo'));
    if (window.MutationObserver) new MutationObserver(tacca).observe(document.documentElement, { attributes: true, attributeFilter: ['style', 'class', 'data-testo', 'data-spazio'] });
    $('tempo-gioca').onclick = function () { gioca(); };
    $('antica-qui').onclick = quiDoveSono;
    $('antica-come').onclick = function (e) { e.preventDefault(); spiega(); };
    scritte(); risposta(null);
    return {
      accendi: accendi, scegli: scegli, tocco: tocco, mostra: mostra, gioca: gioca, ferma: ferma,
      lingua: function () { scritte(); if (attiva) costeDi(i).then(risposta, function () { risposta(null); }); },
      /* la mappa ha finito di leggere lo stile: si ridisegna ciò che c'era */
      mappaPronta: function () { if (attiva) accendi(true); },
      /* la latitudine antica di un punto secondo il modello principale, per i giochi (null se il modello non è ancora arrivato o lì non c'era crosta) */
      latitudineAntica: function (lat, lon, anni) { var k = ETA.indexOf(anni); if (!modello) { pronto().catch(function () {}); return null; } if (k < 0) return null; var v = Placche.muovi(modello, lat, lon, k); return v.perche ? null : v.lat; },
      /* arrivo da un link «#antica=lat,lon,anni,nome»: quel posto a quell'epoca, senza far partire il viaggio */
      daLink: function (hash) { var p = dalLink(hash); if (!p) return false; i = ETA.indexOf(p.eta); pos = i; scegli(p, i); return true; },   // con «oggi» (0) il viaggio parte da solo, come dopo una ricerca
      inquadra: inquadra,
      stato: function () { return { eta: ETA[i], pos: pos, posto: posto, viaggio: viaggio, altro: viaggio2, attiva: attiva, caricato: caricato, continenti: cont ? cont.stato : null, inViaggio: !!inGioco }; }
    };
  }
  return { collega: collega, linkDi: linkDi, dalLink: dalLink, sorgenti: sorgenti, strati: strati, comeOggi: comeOggi, fascia: fascia, ETA: ETA, PERIODI: PERIODI, STORIE: STORIE, COME_OGGI: COME_OGGI, CONTINENTI: CONTINENTI, TESTI: TESTI };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Antica;
