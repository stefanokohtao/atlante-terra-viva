/* Atlante della Terra Viva: interfaccia. Nato dal modello del Metodo Atlanti (~/Documents/Metodo Atlanti), versione 1.
   Pezzi già collaudati negli altri atlanti: nomi doppi sulla mappa, carta vettoriale, avvio senza aspettare il satellite,
   lingua salvata, link #luogo=, uso senza rete. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var esc = Logica.esc;
  /* ogni fonte usata va qui (nome, indirizzo, licenza) e in LICENZE.md */
  var CREDITI = [
    /* l'ultima parola dice se si può riusare (per_scuola.js): libero, file, condizioni, collegamento. NOAA e NASA «condizioni»: chiedono di essere citate, e per vendere NOAA va chiesta */
    ['MapLibre GL JS', 'https://maplibre.org', 'BSD-3-Clause', 'libero'],
    /* Nominatim: la ricerca di città e paesi (ricerca.js, nelMondo), solo quando la persona preme Invio o tocca la riga. Regole d'uso lette il 31/12/2026: LICENZE.md */
    ['OpenStreetMap (OpenFreeMap, Nominatim)', 'https://www.openstreetmap.org/copyright', 'ODbL', 'libero'],
    ['Sentinel-2 cloudless (EOX)', 'https://s2maps.eu', 'CC BY 4.0', 'libero'],
    ['NASA Global Imagery Browse Services (GIBS), part of NASA\'s Earth Science Data and Information System (ESDIS)', 'https://www.earthdata.nasa.gov/engage/open-data-services-software/earthdata-developer-portal/gibs-api', 'la NASA chiede di essere citata', 'condizioni'],
    /* le webcam dei vulcani (dal_vivo.js): link alla pagina dell'ente; l'ultima immagine dentro la scheda solo per questi due, che lo permettono */
    ['USGS Volcano Hazards Program: webcam degli osservatori HVO e CVO (Credit: U.S. Geological Survey)', 'https://www.usgs.gov/programs/VHP', 'pubblico dominio', 'libero'],
    ['GeoNet: we acknowledge the New Zealand GeoNet programme and its sponsors NHC, Earth Sciences NZ, LINZ, NEMA and MBIE for providing data/images', 'https://www.geonet.org.nz/policy', 'CC BY 3.0 NZ', 'libero'],
    ['Bitter (Sol Matas e The Bitter Project Authors)', 'https://fonts.google.com/specimen/Bitter', 'OFL', 'libero'],
    /* i dati dell'atlante */
    /* i nomi delle fonti restano nella loro lingua; la condizione (terzo pezzo) passa da tr(): in lingue.js c'è in cinque lingue */
    ['USGS, Earthquake Hazards Program (Credit: U.S. Geological Survey)', 'https://earthquake.usgs.gov', 'pubblico dominio', 'libero'],
    ['NOAA NCEI/WDS: Global Significant Earthquake Database (doi:10.7289/V5TD9V7K)', 'https://www.ncei.noaa.gov/products/natural-hazards/tsunamis-earthquakes-volcanoes', 'accesso senza restrizioni, da citare', 'condizioni'],
    ['NOAA NCEI/WDS: Global Significant Volcanic Eruptions Database (doi:10.7289/V5JW8BSH)', 'https://www.ncei.noaa.gov/products/natural-hazards/tsunamis-earthquakes-volcanoes/volcanoes', 'accesso senza restrizioni, da citare', 'condizioni'],
    ['NOAA NCEI: Global Volcano Locations Database', 'https://www.ncei.noaa.gov/access/metadata/landing-page/bin/iso?id=gov.noaa.ngdc.mgg.hazards:G02135', 'NOAA l\'ha avuto dal Global Volcanism Program (Smithsonian Institution); da citare', 'condizioni'],
    ['Bird, P. (2003), An updated digital model of plate boundaries; H. Ahlenius (Nordpil)', 'https://github.com/fraxen/tectonicplates', 'ODC-BY 1.0', 'libero'],
    ['Natural Earth', 'https://www.naturalearthdata.com', 'pubblico dominio', 'libero'],
    ['Scotese, C. R. (2016), PALEOMAP PaleoAtlas for GPlates', 'https://doi.org/10.5281/zenodo.10596610', 'CC BY 4.0', 'libero'],
    ['Kocsis, Á. T. & Scotese, C. R. (2021), PaleoMAP PaleoCoastlines', 'https://doi.org/10.5281/zenodo.7994000', 'CC BY 4.0', 'libero'],
    ['Müller, R. D. et al. (2022), plate model', 'https://doi.org/10.5281/zenodo.13636799', 'CC BY 4.0', 'libero'],
    /* le foto dei vulcani: il dispositivo le chiede a Wikimedia; autore e licenza stanno sotto ogni foto (scheda_terra.js) */
    ['Wikimedia Commons', 'https://commons.wikimedia.org', 'foto dei vulcani: autore e licenza sono scritti sotto ogni foto', 'file'],
    /* «Tutto su questo posto» (posto.js): letti al momento, solo quando la persona apre la sezione */
    ['Wikivoyage', 'https://www.wikivoyage.org', 'CC BY-SA 4.0', 'libero'],
    ['Wikidata', 'https://www.wikidata.org', 'CC0', 'libero'],
    ['Open-Meteo', 'https://open-meteo.com', 'CC BY 4.0 (servizio gratuito solo per uso non commerciale)', 'condizioni'],
    ['iNaturalist', 'https://www.inaturalist.org', 'condizioni d\'uso dell\'API iNaturalist', 'condizioni']
  ];
  var INDIRIZZO = 'https://stefanokohtao.github.io/atlante-terra-viva/';   // l'indirizzo pubblico, per le citazioni e il foglio
  var viaggio = null;   // «Il mio viaggio» (viaggio.js)
  var globo = null;   // il mappamondo resta dritto (globo.js)
  var testo = null, adesso = null, percorsi = null;   // «Aa» (testo.js), «Qui e adesso» (adesso.js), «Percorsi guidati» (percorsi.js)
  var ricordi = null;   // «I miei ricordi» (ricordi.js)
  var miei = null;   // «I miei luoghi» (miei.js)
  /* tipi di luogo per il filtro: codice nei dati → nome al plurale (anche in lingue.js); vuoto finché il tema non li ha. Es. { vulcano: 'Vulcani' } */
  var TIPI = { t: 'Terremoti', v: 'Vulcani' };
  var lingua = 'it', luoghi = [], PER_ID = Object.create(null) /* non {}: «#luogo=constructor» troverebbe qualcosa che non è un luogo */, risultati = [], luogoAperto = null, esempio = false;
  var stanza = 'antica', antica = null, terra = null;   // le due stanze: «Terra antica» (antica.js) e «Terra di oggi»
  var anni = null;   // il cursore degli anni della Terra di oggi (anni.js)
  var vivo = null;   // vista dal satellite, immagine di questi giorni e webcam dei vulcani (dal_vivo.js)

  /* ---------- lingue ---------- */
  /* frasi con un valore, per esempio «Luoghi intorno a {luogo}» con { luogo: nome }; in catalano e francese «de» diventa «d'» quando serve */
  function trv(s, v) { return Elisione.prima(tr(s), v, lingua).replace(/\{(\w+)\}/g, function (m, k) { return v[k] == null ? m : v[k]; }); }
  function tr(s) { var r = TESTI[s]; if (!r) return s; var i = Logica.ORDINE.indexOf(lingua); return r[i] || r[0]; }
  function leggiSalvato(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function salva(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function traduciPagina() {
    document.documentElement.lang = lingua; document.title = tr('Atlante della Terra Viva');
    document.querySelectorAll('[data-tr]').forEach(function (n) { n.textContent = tr(n.dataset.tr); });
    document.querySelectorAll('[data-tr-ph]').forEach(function (n) { n.placeholder = tr(n.dataset.trPh); });
    document.querySelectorAll('[data-tr-aria]').forEach(function (n) { n.setAttribute('aria-label', tr(n.dataset.trAria)); });
    /* chi installa l'atlante mentre legge in catalano ha nome e avvio in catalano (stesso id: è la stessa app) */
    var m = document.querySelector('link[rel="manifest"]'); if (m) m.setAttribute('href', lingua === 'ca' ? 'app.ca.webmanifest' : 'app.webmanifest');
  }
  function cambiaLingua(l) {
    lingua = l; salva('terra-viva-lingua', l); $('lingua').value = l;
    traduciPagina(); disegnaElenco(); aggiornaPunti(); aggiornaNomiMappa();
    if (luogoAperto) { var y = $('scheda').scrollTop; disegnaScheda(luogoAperto); $('scheda').scrollTop = y; }   // chi legge non perde il segno
    else if (!$('scheda').hidden && $('scheda-corpo').querySelector('.foglio-lista')) apriFoglio(true);
    if (viaggio) viaggio.aggiorna();
    if (ricordi) ricordi.disegna();
    if (miei) miei.disegna(); preparaFiltri();
    if (testo) testo.disegna(); if (adesso) adesso.aggiorna(); if (percorsi) percorsi.disegna();
    if (antica) antica.lingua(); scrittaCerca(); if (anni) anni.lingua();
  }

  /* ---------- dati ---------- */
  function nome(l) { return Logica.nellaLingua(l.nome, lingua); }
  function carica() {
    return fetch('dati/luoghi.json').then(function (r) { if (!r.ok) throw new Error('luoghi.json: ' + r.status); return r.json(); }).then(function (d) {
      esempio = !!d.esempio; luoghi = d.luoghi || []; posti = d.posti || [];
      luoghi.forEach(function (l) { PER_ID[l.id] = l; });
      /* schede doppie unite: il nome della scheda tolta porta a quella che resta (link condivisi, tappe del viaggio).
         «I miei luoghi» legge l'elenco dei luoghi, non questo: un preferito messo su una scheda tolta non si vede più (PROGETTO.md, «Limiti») */
      Object.keys(d.uniti || {}).forEach(function (k) { if (!PER_ID[k] && PER_ID[d.uniti[k]]) PER_ID[k] = PER_ID[d.uniti[k]]; });
      preparaFiltri(); if (miei) miei.disegna(); filtra();
    });
  }
  /* i dati non sono arrivati ≠ i dati non ci sono (LINEE-GUIDA §5): si dice, e si può riprovare */
  function datiNonArrivati(e) {
    console.warn('dati:', e && e.message);
    $('conto').textContent = tr('Non riesco a scaricare i dati: controlla la connessione.');
    $('elenco').innerHTML = '<li><button type="button" id="riprova">' + esc(tr('Riprova')) + '</button></li>';
    $('riprova').onclick = function (ev) { ev.stopPropagation(); location.reload(); };
  }
  /* filtro per paese (punto 14 della dotazione). Il tipo qui si sceglie con i tre bottoni (terremoti, vulcani, confini), non con una tendina */
  function preparaFiltri() {
    var sel = $('filtro-paese'), ora = sel.value, v = {};
    luoghi.forEach(function (l) { if (l.paese) v[l.paese] = 1; });
    var codici = Object.keys(v);
    sel.textContent = ''; sel.hidden = codici.length < 2; sel.parentNode.hidden = sel.hidden;
    [['', tr('Tutti i paesi')]].concat(codici.map(function (c) { return [c, Ricerca.nomePaese(c, lingua) || c.toUpperCase()]; }).sort(function (x, y) { return x[1].localeCompare(y[1], lingua); })).forEach(function (x) {
      var o = document.createElement('option'); o.value = x[0]; o.textContent = x[1]; sel.appendChild(o);
    });
    sel.value = codici.indexOf(ora) >= 0 ? ora : '';
    $('filtro-tipo').hidden = true; $('filtro-tipo').parentNode.hidden = true;
  }
  function passaFiltri(l) { var p = $('filtro-paese').value; return (!p || l.paese === p) && (!miei || miei.passa(l)); }
  var posti = [];   // nomi di città e mari vicini ai terremoti, nelle cinque lingue: nei luoghi c'è solo il numero («dove»)
  var distanze = null, giochi = null;   // dopo «Vicino a me»: id → km, l'elenco mostra la distanza
  var mostra = { t: true, v: true, p: true };   // che cosa si vede nella Terra di oggi: terremoti, vulcani, confini delle placche
  function visibili(l) { return l.filter(function (x) { return mostra[x.tipo] !== false; }); }
  function filtra() { distanze = null; risultati = visibili(Logica.cerca(luoghi, stanza === 'antica' ? '' : $('cerca').value)).filter(passaFiltri); disegnaElenco(); aggiornaPunti(); }
  function numero(n, cifre) { try { return Number(n).toLocaleString(lingua, { maximumFractionDigits: cifre || 0, minimumFractionDigits: cifre || 0 }); } catch (e) { return String(n); } }
  function anno(a) { return a > 0 ? String(a) : trv('{n} a.C.', { n: -a }); }
  /* una riga breve accanto al nome: «M 7,1 · 1908» per un terremoto, «3.357 m» per un vulcano */
  function dettaglio(l) {
    if (l.tipo === 't') return (l.mag != null ? 'M ' + numero(l.mag, 1) + ' · ' : '') + anno(l.anno);
    return l.quota != null ? numero(l.quota) + ' m' : '';
  }
  function disegnaElenco() {
    $('conto').textContent = risultati.length ? risultati.length + ' ' + tr('luoghi') : tr('Nessun risultato');
    $('elenco').innerHTML = risultati.slice(0, 200).map(function (l) {
      return '<li><button type="button" data-id="' + esc(l.id) + '"><i class="segno segno-' + esc(l.tipo || '') + '" aria-hidden="true"></i><span translate="no">' + esc(nome(l)) + '</span> <span class="dettaglio">' + esc(dettaglio(l)) + '</span>' +
        (distanze && distanze[l.id] != null ? ' <span class="distanza">' + esc(Vicino.scriviKm(distanze[l.id], lingua)) + '</span>' : '') + '</button></li>';
    }).join('') + (risultati.length > 200 ? '<li class="nota">' + esc(trv('Altri {n}: cerca per nome, usa i filtri o guarda la mappa.', { n: (risultati.length - 200).toLocaleString(lingua) })) + '</li>' : '') + (esempio ? '<li class="nota">' + esc(tr('Dati di esempio: da sostituire con quelli veri.')) + '</li>' : '');
  }

  /* ---------- mappa ---------- */
  var mappa = null, pronta = false, daVolare = null, bordoInAttesa = false, sfondo = 'sat', STRATI_CARTA = [];
  var STRATI_CON_TESTO = ['ov-nomi-mari', 'ov-nomi-stati', 'ov-nomi-regioni', 'ov-nomi-citta'];
  function vuoto() { return { type: 'FeatureCollection', features: [] }; }
  var daVolare = null;   // meta di un percorso scelta prima che la mappa fosse pronta (Terra Viva, 28/12/2026)
  function preparaMappa() {
    if (!window.maplibregl) { $('mappa-errore').hidden = false; $('mappa-errore').textContent = tr('La mappa non si carica. L\'elenco e le schede funzionano lo stesso.'); return; }
    /* unisce e ordina da destra a sinistra le lettere arabe ed ebraiche dei nomi originali */
    try { if (maplibregl.getRTLTextPluginStatus() === 'unavailable') maplibregl.setRTLTextPlugin(new URL('lib/mapbox-gl-rtl-text.js', location.href).href, true); } catch (e) {}
    try {
      mappa = new maplibregl.Map({
        container: 'mappa',
        style: {
          version: 8, projection: { type: 'globe' },
          glyphs: 'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
          sources: Object.assign({
            sat: { type: 'raster', tileSize: 256, maxzoom: 14, tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg'],
              attribution: 'Satellite: <a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless</a> EOX (Copernicus, CC BY 4.0)' },
            nomi: { type: 'vector', url: 'https://tiles.openfreemap.org/planet',
              attribution: '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> (OpenFreeMap)' },
            /* niente gruppi: tutti i punti si vedono, e sono loro a disegnare i confini delle placche e l'anello di fuoco */
            luoghi: { type: 'geojson', data: vuoto() },
            placche: { type: 'geojson', data: vuoto() },
            scelto: { type: 'geojson', data: vuoto() }
          }, Antica.sorgenti(), typeof Anni !== 'undefined' ? Anni.sorgenti() : {}),
          /* Ordine: sfondo, confini degli stati, linee delle placche, terremoti e vulcani, e sopra a tutto i nomi (pochi da lontano):
             così un nome non finisce sotto un mucchio di punti. Il satellite è un po' meno acceso: lascia parlare i dati. */
          layers: [{ id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-saturation': -0.3, 'raster-brightness-max': 0.82, 'raster-contrast': -0.05 } }]
            .concat(stratiCarta()).concat(stratiConfiniENomi().filter(function (s) { return s.type === 'line'; })).concat([
            /* confini delle placche: tre famiglie, distinte dal colore e dal tratto (non solo dal colore) */
            { id: 'placche-alone', type: 'line', source: 'placche', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#1d1a14', 'line-opacity': 0.4, 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 2.6, 6, 5] } },
            { id: 'placche-linee', type: 'line', source: 'placche', filter: ['!=', ['get', 't'], 'f'], layout: { 'line-cap': 'round', 'line-join': 'round' },
              paint: { 'line-color': ['match', ['get', 't'], 'a', '#ffd166', '#ff5d8f'], 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.3, 6, 2.8] } },
            { id: 'placche-fianco', type: 'line', source: 'placche', filter: ['==', ['get', 't'], 'f'],
              paint: { 'line-color': '#5ee6c0', 'line-width': ['interpolate', ['linear'], ['zoom'], 1, 1.3, 6, 2.8], 'line-dasharray': [2, 1.5] } },
            { id: 'gruppi', type: 'circle', source: 'luoghi', filter: ['has', 'point_count'],
              paint: { 'circle-color': '#6b4f1d', 'circle-stroke-color': '#e8c873', 'circle-stroke-width': 2, 'circle-radius': ['step', ['get', 'point_count'], 14, 50, 18, 300, 24] } },
            { id: 'gruppi-numero', type: 'symbol', source: 'luoghi', filter: ['has', 'point_count'],
              layout: { 'text-field': ['get', 'point_count_abbreviated'], 'text-font': ['Noto Sans Bold'], 'text-size': 12, 'text-allow-overlap': true }, paint: { 'text-color': '#fff8e6' } },
            /* terremoti: cerchi viola, più grandi se più forti; vulcani: triangoli rossi (disegnati qui, senza file) */
            { id: 'punti', type: 'circle', source: 'luoghi', filter: ['all', ['!', ['has', 'point_count']], ['!=', ['get', 't'], 'v']],
              layout: { 'circle-sort-key': ['coalesce', ['get', 'm'], 7] },
              paint: { 'circle-color': '#b48cf2', 'circle-opacity': ['interpolate', ['linear'], ['zoom'], 0, 0.5, 1.5, 0.62, 6, 0.85], 'circle-stroke-color': '#1d1a14',
                'circle-stroke-opacity': ['interpolate', ['linear'], ['zoom'], 1, 0.5, 6, 0.9], 'circle-stroke-width': ['interpolate', ['linear'], ['zoom'], 1, 0.5, 6, 1.2],
                'circle-radius': ['interpolate', ['linear'], ['zoom'], 0.4, ['interpolate', ['linear'], ['coalesce', ['get', 'm'], 7], 6, 1, 7, 1.4, 8, 2.3, 9, 4], 1.6, ['interpolate', ['linear'], ['coalesce', ['get', 'm'], 7], 6, 1.5, 7, 2, 8, 3.4, 9, 6], 6, ['interpolate', ['linear'], ['coalesce', ['get', 'm'], 7], 6, 4, 7, 5.2, 8, 8, 9, 12]] } },
            { id: 'vulcani', type: 'symbol', source: 'luoghi', filter: ['all', ['!', ['has', 'point_count']], ['==', ['get', 't'], 'v']],
              layout: { 'icon-image': 'vulcano', 'icon-size': ['interpolate', ['linear'], ['zoom'], 0.4, 0.17, 1.6, 0.24, 4, 0.42, 8, 0.9], 'icon-allow-overlap': true, 'icon-ignore-placement': true } }
          /* i terremoti e le eruzioni che si accendono mentre gli anni scorrono (anni.js): sopra i punti, sotto i nomi */
          ]).concat(typeof Anni !== 'undefined' ? Anni.strati() : []).concat(stratiConfiniENomi().filter(function (s) { return s.type !== 'line'; })).concat([
            { id: 'nomi-luoghi', type: 'symbol', source: 'luoghi', minzoom: 6, filter: ['!', ['has', 'point_count']],
              layout: { 'text-field': ['get', 'n'], 'text-font': ['Noto Sans Regular'], 'text-size': 12, 'text-offset': [0, 1.1], 'text-anchor': 'top', 'text-optional': true },
              paint: { 'text-color': '#ffffff', 'text-halo-color': '#1d1a14', 'text-halo-width': 1.4 } },
            { id: 'scelto', type: 'circle', source: 'scelto', paint: { 'circle-radius': 13, 'circle-color': 'transparent', 'circle-stroke-color': '#ffd58a', 'circle-stroke-width': 3 } }
          ]).concat(Antica.strati())
        },
        center: [12, 30], zoom: window.innerWidth > 760 ? 1.6 : 0.6, attributionControl: { compact: true }
      });
      mappa.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
      if (typeof Globo !== 'undefined') globo = Globo.collega({ mappa: mappa, tr: tr });   // da lontano sempre dritto, su ogni dispositivo
      if (typeof Globo !== 'undefined') Globo.pannelli(function () { spazioPannello(true); });   // giochi, percorsi… a destra: il globo si sposta nello spazio libero
      spazioPannello(); window.addEventListener('resize', function () { spazioPannello(); });
      if (window.ResizeObserver) { var occhio = new ResizeObserver(function () { spazioPannello(true); }); occhio.observe($('pannello')); occhio.observe($('scheda')); }
      /* i punti si disegnano appena lo stile è letto: non si aspettano tutte le tessere del satellite */
      var allaPartenza = function () {
        if (pronta || !mappa.getSource('luoghi')) return;
        pronta = true; aggiornaPunti(); cambiaSfondo(sfondo); aggiornaNomiMappa(); cambiaStanza(stanza); mettiPlacche(); if (anni) anni.rimetti();
        if (luogoAperto || daVolare) segna(luogoAperto || daVolare, true);
        daVolare = null;
      };
      mappa.on('style.load', allaPartenza); mappa.on('styledata', allaPartenza); mappa.on('load', allaPartenza);
      mappa.on('error', function (e) { if (e && e.error) console.warn('mappa:', e.error.message || e.error); });
      mappa.on('click', function (e) { if (stanza === 'antica' && antica) antica.tocco(e); });
      /* il triangolo dei vulcani si disegna qui: nessun file da scaricare, funziona senza rete */
      mappa.on('styleimagemissing', function (e) {
        if (e.id !== 'vulcano' || mappa.hasImage('vulcano')) return;
        var c = document.createElement('canvas'); c.width = c.height = 44; var x = c.getContext('2d');
        x.beginPath(); x.moveTo(22, 4); x.lineTo(41, 38); x.lineTo(3, 38); x.closePath(); x.fillStyle = '#ff6a3d'; x.fill(); x.lineWidth = 3; x.strokeStyle = '#1d1a14'; x.stroke();
        mappa.addImage('vulcano', x.getImageData(0, 0, 44, 44), { pixelRatio: 2 });
      });
      mappa.on('click', 'placche-alone', function (e) {
        if ((giochi && giochi.inCaccia()) || stanza !== 'oggi' || !e.features[0]) return;
        if (mappa.queryRenderedFeatures(e.point, { layers: ['punti', 'vulcani', 'gruppi'] }).length) return;   // sopra c'è un luogo: vince lui
        /* il confine giusto è quello più vicino al punto toccato: sotto l'alone largo ci sono spesso due tratti (la dorsale e la faglia corta che la taglia) */
        var vicino = confini && Logica.confineVicino(e.lngLat.lat, e.lngLat.lng, confini.confini);
        schedaConfine(vicino ? vicino.tratto : e.features[0].properties);
      });
      mappa.on('click', 'vulcani', function (e) { if (giochi && giochi.inCaccia()) return; var f = e.features[0]; if (f) apri(f.properties.id, false); });
      mappa.on('click', 'punti', function (e) {
        if (giochi && giochi.inCaccia()) return;   // nella caccia sul globo il tocco è del gioco
        var f = e.features[0]; if (!f) return;
        var l = PER_ID[f.properties.id], qui = l ? Logica.nelloStessoPunto(luoghi, l) : [];
        if (qui.length > 1) { risultati = qui; disegnaElenco(); } else apri(f.properties.id, false);
      });
      mappa.on('click', 'gruppi', function (e) {
        if (giochi && giochi.inCaccia()) return;
        var f = e.features[0];
        mappa.getSource('luoghi').getClusterExpansionZoom(f.properties.cluster_id).then(function (z) { mappa.easeTo({ center: f.geometry.coordinates, zoom: z + 0.5 }); });
      });
      ['punti', 'gruppi', 'vulcani', 'placche-alone'].forEach(function (s) {
        mappa.on('mouseenter', s, function () { mappa.getCanvas().style.cursor = 'pointer'; });
        mappa.on('mouseleave', s, function () { mappa.getCanvas().style.cursor = ''; });
      });
    } catch (e) {
      mappa = null; $('mappa-errore').hidden = false; $('mappa-errore').textContent = tr('La mappa non si carica. L\'elenco e le schede funzionano lo stesso.');
    }
  }
  /* la parte di mappa coperta dal pannello e dalla scheda non conta: il centro della vista resta nello spazio libero */
  var A_DESTRA = '.giochi, .percorsi, .viaggio, .novita, .adesso';
  function spazioPannello(aspetta) {
    var largo = !matchMedia('(max-width: 900px), (max-height: 500px)').matches, aperta = !$('scheda').hidden;
    /* la barra del tempo (stanza «Terra antica») sta sopra il pannello: comandi e attribuzioni della mappa salgono sopra la barra */
    /* nella Terra di oggi lo stesso posto lo prende il cursore degli anni, quando è aperto */
    var qualeBarra = !$('tempo').hidden ? $('tempo') : ($('anni') && !$('anni').hidden ? $('anni') : null), barra = qualeBarra ? Math.round(qualeBarra.getBoundingClientRect().height) + 10 : 0;
    /* sul telefono le attribuzioni (dovute per licenza) e i comandi della mappa stanno sopra il pannello, non dietro */
    document.documentElement.style.setProperty('--sotto', largo ? '0px' : Math.round((aperta ? $('scheda') : $('pannello')).getBoundingClientRect().height) + 'px');
    document.documentElement.style.setProperty('--barra', barra + 'px');
    document.documentElement.style.setProperty('--destra', largo && aperta ? Math.round($('scheda').getBoundingClientRect().width) + 12 + 'px' : '0px');
    document.documentElement.style.setProperty('--sinistra', largo ? Math.round($('pannello').getBoundingClientRect().width) + 24 + 'px' : '0px');
    /* il bottone delle due stanze e, sotto, il selettore Satellite / Carta stanno nello spazio libero fra pannello e scheda (stile.css).
       Se con la scheda aperta non ci stanno (testo molto grande su uno schermo stretto) aspettano che la scheda si chiuda, invece di coprirne il titolo */
    var bs = document.querySelector('.stanze'), sf = document.querySelector('.sfondi'), piuLargo = sf ? sf.getBoundingClientRect().width : 0;
    [].forEach.call(bs.querySelectorAll('button'), function (x) { piuLargo = Math.max(piuLargo, x.getBoundingClientRect().width); });
    /* anche le finestre che a computer stanno a destra (giochi, percorsi, viaggio, novità, «Qui e adesso») coprono la scheda e sono più larghe:
       finché una è aperta lo spazio libero finisce dove comincia lei. Dal 30/12/2026 tutte, non solo i giochi: le altre coprivano zoom e crediti */
    var fin = largo ? [].filter.call(document.querySelectorAll(A_DESTRA), function (x) { return !x.hidden; }) : [], gioca = fin.length > 0;
    var occupato = Math.max.apply(null, [aperta ? $('scheda').getBoundingClientRect().width + 12 : 0].concat(fin.map(function (x) { return x.getBoundingClientRect().width + 24; })));
    document.body.classList.toggle('giochi-aperti', gioca); document.documentElement.style.setProperty('--destra-giochi', Math.round(occupato) + 'px');
    var libero = window.innerWidth - $('pannello').getBoundingClientRect().width - 24 - occupato;
    document.body.classList.toggle('mappa-stretta', largo && (aperta || gioca) && libero < piuLargo + 24);
    /* la barra degli anni vuole almeno 17 righe di larghezza: se fra pannello e scheda non ci sta, aspetta anche lei che la scheda si chiuda (a 901 punti con il testo grande restava larga 30 punti, sopra la scheda) */
    var pochi = largo && (aperta || gioca) && libero < 17 * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16);
    document.body.classList.toggle('anni-stretti', pochi); if (pochi && qualeBarra === $('anni')) document.documentElement.style.setProperty('--barra', '0px');
    document.documentElement.style.setProperty('--stanze-alto', Math.round(bs.getBoundingClientRect().height) + 'px');
    if (!mappa) return;
    /* nella stanza antica il globo comincia sotto il bottone delle due stanze, non dietro */
    var cima = stanza === 'antica' ? Math.round(bs.getBoundingClientRect().bottom) + 4 : 0;
    var bordo = largo
      ? { left: $('pannello').getBoundingClientRect().width + 24, right: Math.max(aperta ? $('scheda').getBoundingClientRect().width + 24 : 0, typeof Globo !== 'undefined' ? Globo.destra() : 0), top: cima, bottom: barra }
      : { left: 0, right: 0, top: cima, bottom: (aperta ? $('scheda') : $('pannello')).getBoundingClientRect().height + barra };
    /* setPadding ferma qualunque volo in corso (in MapLibre è un jumpTo): se i bordi non cambiano non si tocca niente,
       e se la mappa sta volando verso un luogo si aspetta che arrivi (arrivo da un link a un luogo o a un percorso). Chi osserva le misure
       (aspetta) non interrompe nemmeno un trascinamento (Immersioni, 27/12/2026: il primo trascinamento si bloccava) */
    var ora = mappa.getPadding(), uguale = ['left', 'right', 'top', 'bottom'].every(function (k) { return Math.abs((ora[k] || 0) - bordo[k]) < 1; });
    if (uguale) { if (antica) antica.inquadra(); return; }
    if ((mappa.isEasing && mappa.isEasing()) || (aspetta === true && mappa.isMoving())) { if (!bordoInAttesa) { bordoInAttesa = true; mappa.once('moveend', function () { bordoInAttesa = false; spazioPannello(aspetta); }); } return; }
    mappa.setPadding(bordo); if (antica) antica.inquadra();
  }
  function aggiornaPunti() {
    if (!mappa || !pronta) return;
    mappa.getSource('luoghi').setData({ type: 'FeatureCollection', features: risultati.map(function (l) {
      return { type: 'Feature', geometry: { type: 'Point', coordinates: [l.lon, l.lat] }, properties: { id: l.id, n: nome(l), t: l.tipo, m: l.mag, a: l.anno } };
    }) });
  }
  /* nome nella lingua dell'atlante e, se diverso, l'originale piccolo sotto: pezzo comune nomi_mappa.js */
  function nomeDoppio() { return NomiMappa.doppio(lingua, { colore: sfondo === 'carta' ? '#5a5040' : '#e9dfc8' }); }
  function stratiConfiniENomi() {
    function z(a) { return ['interpolate', ['linear'], ['zoom']].concat(a); }
    function classe(v) { return ['in', ['get', 'class'], ['literal', v]]; }
    function confine(livelli) { return ['all', ['in', ['get', 'admin_level'], ['literal', livelli]], ['!=', ['get', 'maritime'], 1]]; }
    /* [zoom, importanza, zoom, importanza…]: a ogni zoom passano solo i nomi abbastanza importanti (rank piccolo = importante) */
    function finoA(passi) { return ['<=', ['coalesce', ['get', 'rank'], 99], ['step', ['zoom'], passi[1]].concat(passi.slice(2))]; }
    function scritta(id, strato, min, filtro, layout, paint, max) {
      var l = { id: id, type: 'symbol', source: 'nomi', 'source-layer': strato, minzoom: min, filter: filtro,
        layout: Object.assign({ 'text-field': nomeDoppio(), 'text-font': ['Noto Sans Regular'], 'text-size': 12, 'text-max-width': 9, 'text-line-height': 1.15 }, layout),
        paint: Object.assign({ 'text-color': '#ffffff', 'text-halo-color': 'rgba(20,16,10,.85)', 'text-halo-width': 1.4 }, paint) };
      if (max) l.maxzoom = max;
      return l;
    }
    return [
      { id: 'ov-confini-regioni', type: 'line', source: 'nomi', 'source-layer': 'boundary', minzoom: 5.5, filter: confine([3, 4]),
        paint: { 'line-color': '#ffe9a8', 'line-opacity': 0.35, 'line-width': z([5.5, 0.4, 10, 1.2]), 'line-dasharray': [4, 2] } },
      { id: 'ov-confini-stati', type: 'line', source: 'nomi', 'source-layer': 'boundary', filter: confine([2]),
        paint: { 'line-color': '#ffffff', 'line-opacity': z([1, 0.35, 5, 0.75]), 'line-width': z([1, 0.5, 6, 1.4, 10, 2.2]) } },
      scritta('ov-nomi-mari', 'water_name', 0, ['all', ['==', ['geometry-type'], 'Point'], classe(['ocean', 'sea'])],
        { 'text-font': ['Noto Sans Italic'], 'text-size': z([0, 10, 4, 13.5]), 'text-letter-spacing': 0.12, 'text-padding': 10 }, { 'text-color': '#bfe3ff', 'text-opacity': 0.85 }),
      scritta('ov-nomi-regioni', 'place', 6, classe(['state', 'province']), { 'text-size': 11, 'text-transform': 'uppercase' }, { 'text-color': '#ffe9a8' }, 9),
      /* da lontano solo i nomi che servono a orientarsi: i paesi più grandi, poi via via gli altri; le città dalle più importanti */
      /* i paesi stanno per ultimi, cioè in cima: la mappa sistema per primi i nomi dello strato più alto, così un paese non sparisce dietro la sua capitale */
      scritta('ov-nomi-citta', 'place', 4, ['all', classe(['city', 'town']), finoA([4, 2, 5, 4, 6, 7, 7, 99])], { 'text-font': ['Noto Sans Bold'], 'text-size': z([4, 10.5, 10, 15]), 'symbol-sort-key': ['get', 'rank'], 'text-padding': 4 }, {}),
      scritta('ov-nomi-stati', 'place', 1.2, ['all', classe(['country']), finoA([1, 1, 3, 2, 5, 3, 6, 99])], { 'text-font': ['Noto Sans Bold'], 'text-size': z([1.2, 9.5, 5, 15]), 'symbol-sort-key': ['get', 'rank'], 'text-padding': 6 }, {}, 8)
    ];
  }
  /* la «Carta» è disegnata dalle tessere vettoriali: così i nomi sono quelli dell'atlante, nella lingua scelta */
  function stratiCarta() {
    function classe(v) { return ['in', ['get', 'class'], ['literal', v]]; }
    var nascosto = { visibility: 'none' };
    var l = [
      { id: 'carta-fondo', type: 'background', layout: nascosto, paint: { 'background-color': '#f2ece0' } },
      { id: 'carta-boschi', type: 'fill', source: 'nomi', 'source-layer': 'landcover', filter: classe(['wood', 'forest']), layout: nascosto, paint: { 'fill-color': '#d3e3c2' } },
      { id: 'carta-acqua', type: 'fill', source: 'nomi', 'source-layer': 'water', layout: nascosto, paint: { 'fill-color': '#a9cde4' } },
      { id: 'carta-strade', type: 'line', source: 'nomi', 'source-layer': 'transportation', minzoom: 5, filter: classe(['motorway', 'trunk', 'primary', 'secondary']),
        layout: nascosto, paint: { 'line-color': '#ffffff', 'line-width': 1.2 } }
    ];
    STRATI_CARTA = l.map(function (x) { return x.id; });
    return l;
  }
  function coloriNomi(chiaro) {
    STRATI_CON_TESTO.forEach(function (id) {
      if (!mappa.getLayer(id)) return;
      mappa.setPaintProperty(id, 'text-color', chiaro ? '#2a241a' : '#ffffff');
      mappa.setPaintProperty(id, 'text-halo-color', chiaro ? 'rgba(255,255,255,.9)' : 'rgba(20,16,10,.85)');
    });
    if (mappa.getLayer('ov-confini-stati')) mappa.setPaintProperty('ov-confini-stati', 'line-color', chiaro ? '#7d6a8c' : '#ffffff');
    /* i nomi dei luoghi dell'atlante: bianchi sul satellite, viola scuro sulla carta chiara (bianco con il bordo nero lì stonava) */
    if (mappa.getLayer('nomi-luoghi')) { mappa.setPaintProperty('nomi-luoghi', 'text-color', chiaro ? '#43286f' : '#ffffff'); mappa.setPaintProperty('nomi-luoghi', 'text-halo-color', chiaro ? 'rgba(255,255,255,.92)' : '#1d1a14'); }
  }
  function aggiornaNomiMappa() {
    if (!mappa || !pronta) return;
    if (typeof Testo !== 'undefined') Testo.comandiMappa($('mappa'), tr);
    if (globo) globo.disegna();
    STRATI_CON_TESTO.forEach(function (id) { if (mappa.getLayer(id)) mappa.setLayoutProperty(id, 'text-field', nomeDoppio()); });
  }
  function cambiaSfondo(s) {
    sfondo = s;
    document.querySelectorAll('[data-sfondo]').forEach(function (b) { b.classList.toggle('attivo', b.dataset.sfondo === s); });
    if (!mappa || !pronta) return;
    mappa.setLayoutProperty('sat', 'visibility', s === 'sat' ? 'visible' : 'none');
    STRATI_CARTA.forEach(function (id) { mappa.setLayoutProperty(id, 'visibility', s === 'carta' ? 'visible' : 'none'); });
    coloriNomi(s === 'carta'); aggiornaNomiMappa();
  }

  /* ---------- le due stanze ---------- */
  /* «Terra antica»: il globo delle epoche e «Dov'era il tuo paese?» (antica.js). «Terra di oggi»: terremoti, vulcani, placche, con tutta la dotazione */
  var STRATI_OGGI = ['gruppi', 'gruppi-numero', 'punti', 'vulcani', 'nomi-luoghi', 'scelto', 'ov-confini-regioni', 'ov-confini-stati'].concat(STRATI_CON_TESTO);
  var STRATI_PLACCHE = ['placche-alone', 'placche-linee', 'placche-fianco'], confini = null;
  /* i confini delle placche (dati/placche.json): le linee che attraversano i 180° continuano oltre, così la mappa non tira righe lungo tutto il mondo */
  function caricaPlacche() {
    return fetch('dati/placche.json').then(function (r) { return r.json(); }).then(function (d) {
      confini = d;
      var f = d.confini.map(function (x) {
        var prima = null, c = x.c.map(function (p) { var lon = p[0]; if (prima != null) { while (lon - prima > 180) lon -= 360; while (lon - prima < -180) lon += 360; } prima = lon; return [lon, p[1]]; });
        return { type: 'Feature', properties: { t: x.t, p: x.p, k: x.k, v: x.v }, geometry: { type: 'LineString', coordinates: c } };
      });
      confini.geo = { type: 'FeatureCollection', features: f }; mettiPlacche();
    }).catch(function () {});
  }
  function mettiPlacche() {
    if (!mappa || !pronta || !confini || !mappa.getSource('placche')) return;
    mappa.getSource('placche').setData(confini.geo);
    STRATI_PLACCHE.forEach(function (id) { if (mappa.getLayer(id)) mappa.setLayoutProperty(id, 'visibility', stanza === 'oggi' && mostra.p ? 'visible' : 'none'); });
  }
  var FAMIGLIE = { a: ['Si allontanano', 'Qui due placche si allontanano: in mezzo sale il magma e nasce crosta nuova.'],
    s: ['Si scontrano', 'Qui due placche si scontrano: una scende sotto l\'altra, oppure si alzano le montagne. È dove nascono i terremoti più forti e molti vulcani.'],
    f: ['Scorrono di fianco', 'Qui due placche scorrono una di fianco all\'altra: è terra di terremoti.'] };
  function schedaConfine(p) {
    var due = String(p.p || '').split('-'), n = function (c) { return Logica.nellaLingua((confini.nomi || {})[c], lingua) || c; }, fam = FAMIGLIE[p.t] || FAMIGLIE.s;
    if (luogoAperto) chiudi();
    $('scheda').hidden = false;
    $('scheda-corpo').innerHTML = '<h2>' + esc(tr('Confine fra due placche')) + '</h2>' +
      /* tipo preciso e velocità: scheda_terra.js; senza quel file restano le tre famiglie */
      (terra ? terra.confine(p, fam) : '<p class="fatto"><strong>' + esc(tr(fam[0])) + '</strong></p><p>' + esc(tr(fam[1])) + '</p>' +
      (due.length === 2 ? '<p>' + esc(trv('Placche: {a} · {b}.', { a: n(due[0]), b: n(due[1]) })) + '</p>' : '')) + nonAllarme() +
      '<p class="fonte">' + esc(tr('Fonte')) + (lingua === 'fr' ? '\u00a0: ' : ': ') + '<a href="https://github.com/fraxen/tectonicplates" target="_blank" rel="noopener">Bird (2003), PB2002 · H. Ahlenius</a></p>';
    spazioPannello(); $('scheda').focus();
  }
  function nonAllarme() { return '<p class="nota non-allarme">' + esc(tr('Questo atlante non è un servizio di allarme e non dice quanto è pericoloso un posto.')) + '</p>'; }
  function scrittaCerca() {
    var c = $('cerca'); c.dataset.trPh = stanza === 'antica' ? 'Scrivi il tuo paese o la tua città…' : 'Cerca un luogo o una città…'; c.placeholder = tr(c.dataset.trPh);
  }
  function cambiaStanza(s) {
    stanza = s; document.body.dataset.stanza = s;
    if (voceAntica) voceAntica.ferma(); if (voceScheda) voceScheda.ferma();   // cambiando stanza la voce tace
    if (anni && s !== 'oggi') anni.chiudi();   // il cursore degli anni è della Terra di oggi
    document.querySelectorAll('[data-stanza]').forEach(function (b) { if (b === document.body) return; b.classList.toggle('attivo', b.dataset.stanza === s); b.setAttribute('aria-pressed', b.dataset.stanza === s ? 'true' : 'false'); });
    scrittaCerca();
    if (mappa && pronta) {
      STRATI_OGGI.forEach(function (id) { if (mappa.getLayer(id)) mappa.setLayoutProperty(id, 'visibility', s === 'oggi' ? 'visible' : 'none'); });
      mettiPlacche();
      if (s === 'oggi') cambiaSfondo(sfondo);
      else { mappa.setLayoutProperty('sat', 'visibility', 'none'); STRATI_CARTA.forEach(function (id) { mappa.setLayoutProperty(id, 'visibility', 'none'); }); if (puntina) puntina.remove(); }
    }
    if (antica) antica.accendi(s === 'antica');
    spazioPannello();
  }

  /* ---------- scheda ---------- */
  /* «Ascolta la scheda»: pezzo comune (voce.js), con la voce del dispositivo; legge il titolo e i testi con la classe «da-leggere» */
  function localeVoce() { return { it: 'it-IT', en: 'en-GB', es: 'es-ES', fr: 'fr-FR', ca: 'ca-ES' }[lingua] || lingua; }
  /* la scheda si legge un fatto per volta (titolo, righe dei fatti, le eruzioni in vista), non tutto attaccato */
  var voceScheda = typeof Voce !== 'undefined' ? Voce.collega({ radice: $('scheda-corpo'), selettore: 'h2, .da-leggere > .fatto, .da-leggere > .nota, .da-leggere > h3, .da-leggere > .eruzioni > li', tr: tr,
    locale: localeVoce }) : null;
  /* nella stanza antica la voce legge la risposta («Dov'era il tuo paese?») e la storia dell'epoca */
  var voceAntica = typeof Voce !== 'undefined' ? Voce.collega({ radice: $('antica'), selettore: '.da-leggere', tr: tr, locale: localeVoce, corto: true }) : null;
  function segna(l, vola) {
    if (!mappa || !pronta) { if (vola) daVolare = l; return; }   // la mappa non è ancora pronta (arrivo da un link a un percorso): ci va appena lo è
    mappa.getSource('scelto').setData({ type: 'Feature', geometry: { type: 'Point', coordinates: [l.lon, l.lat] }, properties: {} });
    if (vola) mappa.flyTo({ center: [l.lon, l.lat], zoom: Math.max(mappa.getZoom(), 7), duration: matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1500 });
  }
  /* sposta la mappa senza aprire la scheda: per le tappe dei percorsi guidati */
  /* la ricerca comune rimette il cursore nella casella dopo la scelta: la si lascia un attimo dopo */
  function lasciaCerca() { $('cerca').blur(); setTimeout(function () { $('cerca').blur(); }, 60); }
  function volaA(id) { var l = PER_ID[id]; if (!l) return; if (stanza !== 'oggi') cambiaStanza('oggi'); if (luogoAperto) chiudi(); segna(l, true); }
  function apri(id, vola) {
    var l = PER_ID[id]; if (!l) return;
    if (stanza !== 'oggi') cambiaStanza('oggi');
    luogoAperto = l;
    try { history.replaceState(null, '', '#luogo=' + encodeURIComponent(l.id)); } catch (e) {}
    $('scheda').hidden = false; disegnaScheda(l); spazioPannello(); segna(l, vola); $('scheda').focus();
  }
  /* «Tutto su questo posto» (posto.js): parti scelte secondo il tema dell'atlante; taxa: 'Aves' per filtrare iNaturalist.
     Attenzione: Open-Meteo è gratuito solo per uso non commerciale: prima di vendere togliere 'meteo' o prendere il piano a pagamento */
  var PARTI_POSTO = ['guida', 'meteo', 'sito', 'natura', 'strada', 'musei', 'webcam'];
  function datiPosto(l) { return { lat: l.lat, lon: l.lon, nome: nome(l), qid: l.qid || l.wikidata, sito: l.sito, sedia: l.sedia }; }
  /* i consigli su che cosa fare li danno solo gli enti ufficiali (regola dei contenuti): pagine aperte e controllate il 27/12/2026 */
  var UFFICIALI = {
    t: { it: [['Dipartimento della Protezione Civile (Italia)', 'https://rischi.protezionecivile.gov.it/it/sismico/sei-preparato/']],
      ca: [['Protecció Civil de Catalunya', 'https://interior.gencat.cat/ca/arees_dactuacio/proteccio_civil/consells_autoproteccio_emergencia/riscos_naturals/sismes/']],
      es: [['Ready.gov (Gobierno de los Estados Unidos)', 'https://www.ready.gov/es/terremotos'], ['Protección Civil (España)', 'https://www.proteccioncivil.es/coordinacion/gestion-de-riesgos']],
      fr: [['Ready.gov (gouvernement des États-Unis)', 'https://www.ready.gov/fr/earthquakes']], en: [['Ready.gov (United States Government)', 'https://www.ready.gov/earthquakes']] },
    v: { it: [['Dipartimento della Protezione Civile (Italia)', 'https://rischi.protezionecivile.gov.it/it/vulcanico/sei-preparato/']],
      ca: [['Protecció Civil de Catalunya', 'https://interior.gencat.cat/ca/arees_dactuacio/proteccio_civil/consells_autoproteccio_emergencia/'], ['Ready.gov (Govern dels Estats Units, en castellà)', 'https://www.ready.gov/es/volcanes']],
      es: [['Ready.gov (Gobierno de los Estados Unidos)', 'https://www.ready.gov/es/volcanes']], fr: [['Ready.gov (gouvernement des États-Unis)', 'https://www.ready.gov/fr/volcanoes']],
      en: [['Ready.gov (United States Government)', 'https://www.ready.gov/volcanoes']] } };
  function ufficiali(tipo) {
    var l = (UFFICIALI[tipo] || {})[lingua] || [];
    return '<div class="ufficiali"><h3>' + esc(tr(tipo === 'v' ? 'Che cosa fare se un vulcano erutta: lo spiegano gli enti ufficiali' : 'Che cosa fare se la terra trema: lo spiegano gli enti ufficiali')) + '</h3><ul>' +
      l.map(function (x) { return '<li><a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + esc(x[0]) + '</a></li>'; }).join('') + '</ul>' + nonAllarme() + '</div>';
  }
  function dataLunga(l) {
    if (!l.data) return anno(l.anno);
    var p = l.data.split('-');
    try { return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).toLocaleDateString(lingua, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); } catch (e) { return l.data; }
  }
  var ORDINI = { 1: [1, 50], 2: [51, 100], 3: [101, 1000], 4: [1001, null] };   // le fasce di NOAA quando il numero preciso non c'è
  var LINGUE_DATI = ['it', 'en', 'es', 'fr', 'ca'];
  function posto(l) { var p = l.dove != null ? posti[l.dove] : null; return p ? p[LINGUE_DATI.indexOf(lingua)] || '' : ''; }
  /* le persone morte: si dicono con la fonte e con la loro incertezza, mai come un primato (regola dei contenuti) */
  function vittime(l) {
    var o = ORDINI[l.mortiOrdine], t = l.morti ? trv('Persone morte: {n}, secondo NOAA.', { n: numero(l.morti) })
      : o ? (o[1] ? trv('Persone morte: fra {a} e {b}, secondo NOAA.', { a: numero(o[0]), b: numero(o[1]) }) : trv('Persone morte: più di {a}, secondo NOAA.', { a: numero(1000) })) : '';
    var onda = l.onda ? '<p class="fatto">' + esc(tr('NOAA registra anche un maremoto, grande o piccolo, legato a questo terremoto.')) + '</p>' : '';
    if (!t) return onda;
    return onda + '<p class="fatto vittime">' + esc(t) + (l.mortiTutto ? ' ' + esc(tr('NOAA conta insieme il terremoto e ciò che ha provocato, come un maremoto.')) : '') + '</p>' +
      '<p class="nota">' + esc(tr('Le cifre delle vittime cambiano da una fonte all\'altra; per i fatti antichi sono molto incerte.')) + '</p>';
  }
  function riga(etichetta, valore) { return '<p class="fatto"><strong>' + esc(tr(etichetta)) + (lingua === 'fr' ? '\u00a0: ' : ': ') + '</strong>' + esc(valore) + '</p>'; }
  /* i fatti di un terremoto o di un vulcano: tutto dai dati, con la fonte; dove due fonti non sono d'accordo si vede */
  function fatti(l) {
    var h = '', p = posto(l);
    if (l.tipo === 't') {
      h += riga('Data', dataLunga(l));
      if (l.mag != null) h += riga('Magnitudo', numero(l.mag, 1)) +
        (l.mag2 ? '<p class="nota disaccordo">' + esc(trv('Le fonti non sono d\'accordo: {fonte} dà magnitudo {m}.', { fonte: l.mag2[1], m: numero(l.mag2[0], 1) })) + '</p>' : '') +
        (l.stimata ? '<p class="nota">' + esc(tr('La magnitudo è una stima degli studiosi: allora non c\'erano strumenti.')) + '</p>' : '') + (terra ? terra.energia(l) : '');
      if (l.prof != null) h += riga('Profondità', numero(l.prof) + ' km') + (terra ? terra.profondita(l) : '');
      if (terra) h += terra.scossa(l);
      if (p && l.km != null) h += '<p class="fatto">' + esc(trv('A circa {km} km da {luogo}.', { km: numero(l.km), luogo: p })) + '</p>';
      else if (p) h += riga('Dove', p);
      h += placcaDi(l) + vittime(l) + (terra ? terra.maremoto(l) : '');
    } else {
      /* forma, ultima eruzione, città vicina, confine più vicino: scheda_terra.js (file proprio) */
      if (terra) h += terra.forma(l);
      if (l.quota != null) h += riga('Quota', numero(l.quota) + ' m') +
        (l.quota2 != null ? '<p class="nota disaccordo">' + esc(trv('Le fonti non sono d\'accordo: NOAA dà {n} m.', { n: numero(l.quota2) })) + '</p>' : '') +
        (l.fonteQuota === 'NOAA' ? '<p class="nota">' + esc(tr('Quota secondo NOAA.')) + '</p>' : '');
      /* dove Wikidata e NOAA mettono lo stesso vulcano in due punti lontani, il punto è quello di NOAA e la scheda lo dice (comandamento 1) */
      if (terra) h += terra.dove(l, p);
      if (l.fontePunto === 'NOAA') h += '<p class="nota disaccordo">' + esc(tr('Le fonti non sono d\'accordo su dove si trova: qui è dove lo mette NOAA.')) + '</p>';
      h += placcaDi(l) + (terra ? terra.ultima(l) : '');
      if (l.eruzioni && l.eruzioni.length) {
        var tutte = l.eruzioni.slice().reverse(), una = function (e) {
          return '<li><strong>' + esc(anno(e[0])) + '</strong>' + (e[1] != null ? ' · ' + esc(trv('esplosività {n} su 8', { n: e[1] })) : '') + (e[2] ? ' · ' + esc(trv('persone morte: {n}', { n: numero(e[2]) })) : '') + '</li>'; };
        h += '<h3>' + esc(tr('Eruzioni importanti')) + '</h3><ul class="eruzioni">' + tutte.slice(0, 8).map(una).join('') + '</ul>' +
          (tutte.length > 8 ? '<details class="altre"><summary>' + esc(trv('Mostra anche le {n} più antiche', { n: tutte.length - 8 })) + '</summary><ul class="eruzioni">' + tutte.slice(8).map(una).join('') + '</ul></details>' : '') +
          '<p class="nota">' + esc(tr('Elenco delle eruzioni importanti secondo NOAA: non sono tutte.')) + (l.eruzioni.some(function (e) { return e[2]; }) ? ' ' + esc(tr('Le cifre delle vittime cambiano da una fonte all\'altra; per i fatti antichi sono molto incerte.')) : '') + '</p>';
      }
    }
    /* «Perché qui?»: il confine fra placche più vicino, che cosa succede lì, a che velocità (scheda_terra.js) */
    return h + (terra ? terra.perche(l) : '');
  }
  /* la placca su cui sta il luogo, dai poligoni di Bird (2003): la fonte è nella riga delle fonti */
  function placcaDi(l) { var n = l.placca && confini ? Logica.nellaLingua((confini.nomi || {})[l.placca], lingua) : ''; return n ? riga('Placca', n) : ''; }
  function fonti(l) {
    var f = l.fonte || {}, v = [[f.nome, f.url]];
    if (l.tipo === 't' && l.noaa && f.nome !== 'NOAA NCEI') v.push(['NOAA NCEI', 'https://www.ngdc.noaa.gov/hazel/view/hazards/earthquake/event-more-info/' + l.noaa]);
    if (l.tipo === 't' && l.usgs) v.push(['USGS', 'https://earthquake.usgs.gov/earthquakes/eventpage/' + encodeURIComponent(l.usgs)]);
    if (l.tipo === 'v' && l.nfonti > 1) v.push(['NOAA NCEI', 'https://www.ngdc.noaa.gov/hazel/view/hazards/volcano/event-search']);
    if (l.placca && confini) v.push(['Bird (2003)', 'https://github.com/fraxen/tectonicplates']);
    return '<p class="fonte">' + esc(tr(v.length > 1 ? 'Fonti' : 'Fonte')) + (lingua === 'fr' ? '\u00a0: ' : ': ') + v.filter(function (x) { return x[0]; }).map(function (x) {
      return x[1] ? '<a href="' + esc(x[1]) + '" target="_blank" rel="noopener">' + esc(x[0]) + '</a>' : esc(x[0]); }).join(' · ') + '</p>' +
      /* il catalogo mondiale dei vulcani non è una fonte di questo atlante (le sue condizioni d'uso non si sono lasciate leggere): è solo un link per chi vuole saperne di più */
      (l.tipo === 'v' && l.gvp ? '<p class="fonte"><a href="https://volcano.si.edu/volcano.cfm?vn=' + esc(encodeURIComponent(l.gvp)) + '" target="_blank" rel="noopener">' + esc(tr('Scheda nel catalogo mondiale dei vulcani (Smithsonian)')) + '</a></p>' : '');
  }
  function disegnaScheda(l) {
    if (voceScheda) voceScheda.ferma();
    var f = l.fonte || {}, vulcano = l.tipo === 'v';
    $('scheda-corpo').innerHTML = '<h2 translate="no">' + esc(nome(l)) + '</h2>' +
      /* «Affidabilità visibile»: pezzo comune (affidabilita.js); qui si dice quali campi contano e quanto */
      Affidabilita.blocco(l, { campi: vulcano ? ['quota', 'paese', 'forma', 'ult', 'foto', 'dove', 'fonte'] : [['mag', 2], 'data', 'prof', 'dove', 'int', 'fonte'], fonti: l.nfonti || (f.nome ? 1 : 0), controllata: l.controllata, manoDiPersona: false }, tr, lingua) +
      (terra ? terra.foto(l) : '') + (vivo ? vivo.vista(l) : '') +
      (voceScheda ? voceScheda.bottone() : '') + '<div class="da-leggere">' + fatti(l) + '</div>' + (terra ? terra.sezione(l) + terra.dichiara(l) : '') + (vivo ? vivo.blocco(l) : '') +
      '<p><button type="button" id="dov-era">' + esc(tr('Dov\'era questo posto milioni di anni fa?')) + '</button></p>' +
      (terra ? terra.vicini(l) : '') +
      ufficiali(l.tipo) +
      /* «I miei luoghi»: pezzo comune (miei.js); si riempie dopo */
      (miei ? miei.blocco() : '') +
      /* «Portami lì»: pezzo comune del Metodo Atlanti (portami.js). Solo per i vulcani: l'epicentro di un terremoto non è un posto da visitare */
      (vulcano ? Portami.blocco({ lat: l.lat, lon: l.lon, nome: nome(l), approssimato: l.approssimato, soloZona: l.soloZona }, tr) : '') +
      /* «Prima di andare» e luoghi protetti: pezzo comune (avvertenze.js); temi: luogo, scavo, animali, immersione, vino */
      (vulcano && typeof Avvertenze !== 'undefined' ? Avvertenze.zona(l, tr) + Avvertenze.blocco(['luogo'], tr) : '') +
      /* «Tutto su questo posto»: pezzo comune del Metodo Atlanti (posto.js); si riempie solo quando si apre */
      (vulcano && typeof Posto !== 'undefined' && !l.soloZona ? Posto.blocco(datiPosto(l), { tr: tr, lingua: lingua, parti: PARTI_POSTO }) : '') +
      /* «Nei dintorni, dagli altri atlanti»: pezzo comune del Metodo Atlanti (ponte.js); si riempie dopo */
      '<div id="ponte" class="ponte"></div>' +
      /* «Il mio viaggio»: pezzo comune del Metodo Atlanti (viaggio.js) */
      (vulcano && typeof Viaggio !== 'undefined' && !l.soloZona ? Viaggio.bottone({ id: l.id, nome: nome(l), lat: l.lat, lon: l.lon }, { tr: tr, prefisso: 'terra-viva' }) : '') +
      /* link alle app migliori e «Correggi alla fonte»: pezzo comune (collegamenti.js); temi: ['inaturalist'] per gli atlanti di natura */
      Collegamenti.app({ qid: l.qid, wikipedia: l.wikipedia, lingueWiki: l.lw, lat: l.soloZona ? null : l.lat, lon: l.soloZona ? null : l.lon, temi: [] }, tr, lingua) +
      fonti(l) +
      Collegamenti.correggi({ qid: l.qid, osm: l.osm, inaturalist: l.taxon, ritorna: true }, tr) +   // ritorna: qui è vero, il giro mensile rilegge Wikidata (giro.json: costruisci.py --rete)
      '<button type="button" id="condividi">' + esc(tr('Condividi')) + '</button> ' + PerScuola.bottoneCita(tr) +   // «Cita questa scheda»: pezzo comune (per_scuola.js)
      /* «Segnala un errore»: pezzo comune (segnala.js), mail già pronta all'indirizzo comune degli atlanti */
      (typeof Segnala !== 'undefined' ? Segnala.bottone({ atlante: 'Atlante della Terra Viva', nome: nome(l), id: l.id, url: location.origin + location.pathname + '#luogo=' + encodeURIComponent(l.id), lingua: lingua }, tr) : '');
    PerScuola.cita($('scheda-corpo'), { nome: nome(l), atlante: tr('Atlante della Terra Viva'), indirizzo: INDIRIZZO + '#luogo=' + encodeURIComponent(l.id), lingua: lingua }, tr);
    if (miei) miei.scheda($('scheda-corpo'), l);
    if (terra) terra.dopo($('scheda-corpo'), l);
    if (vivo) vivo.dopo($('scheda-corpo'), l);
    if (vulcano && typeof Posto !== 'undefined' && !l.soloZona) Posto.collega($('scheda-corpo'), datiPosto(l), { tr: tr, lingua: lingua, parti: PARTI_POSTO });
    $('dov-era').onclick = function () { var p = { lat: l.lat, lon: l.lon, nome: nome(l), nomi: l.nome }; chiudi(); cambiaStanza('antica'); if (antica) antica.scegli(p); };
    /* atlante: la sigla della serie (archeologico, fauna, vino, personaggi, immersioni, o la nuova aggiunta in ponte.js ATLANTI) */
    if (typeof Ponte !== 'undefined' && !l.soloZona) Ponte.collega({ contenitore: $('ponte'), tr: tr, lingua: lingua, atlante: 'terra-viva', raggio: 30, lat: l.lat, lon: l.lon });
    $('condividi').onclick = function () {
      var url = location.href;
      if (navigator.share) navigator.share({ title: nome(l), url: url }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { $('condividi').textContent = tr('Collegamento copiato'); });
    };
  }
  /* città o paese fuori dall'atlante: la mappa ci vola e mette la puntina dorata */
  var puntina = null;
  function volaSu(m) {
    /* nella Terra antica il posto cercato diventa «il tuo paese»: il globo lo porta indietro nel tempo */
    /* sul telefono, finché la casella ha il cursore il pannello copre il globo: scelto il posto si lascia la casella, così si vede il viaggio */
    if (stanza === 'antica' && antica) { lasciaCerca(); antica.scegli({ lat: m.lat, lon: m.lon, nome: m.nome }); return; }
    risultati = visibili(luoghi); disegnaElenco(); aggiornaPunti();   // il nome di una città non filtra l'elenco
    if (!mappa) return;
    if (m.limiti) mappa.fitBounds(m.limiti, { padding: 60, maxZoom: 11.5 }); else mappa.flyTo({ center: [m.lon, m.lat], zoom: 8 });
    if (!puntina) { var el = document.createElement('div'); el.className = 'puntina'; puntina = new maplibregl.Marker({ element: el }); }
    puntina.setLngLat([m.lon, m.lat]).addTo(mappa);
  }
  /* «Foglio per la scuola e le famiglie»: pezzo comune (per_scuola.js). In «dice» solo ciò che è vero per questo atlante, guardato nel codice il 30/12/2026:
     posizione: la chiedono solo «Vicino a me» (vicino.js) e «Usa il punto dove sono» (antica.js), niente la salva né la manda fuori; ia: testi e disegni lo dicono.
     Niente traduttore al volo, quindi niente «traduttore». Le frasi in più sono le regole proprie di questo atlante.
     ricerca (dal 31/12/2026): la casella cerca anche città e paesi del mondo (ricerca.js, nelMondo) e le parole vanno a OpenStreetMap solo con Invio o toccando la riga */
  var FOGLIO_IN_PIU = ['Anche «Dov\'era il tuo paese?» può usare la posizione, solo se premi «Usa il punto dove sono»: il calcolo si fa sul dispositivo e la posizione non finisce mai in un link.',
    'Questo atlante non è un servizio di allarme e non dice quanto è pericoloso un posto.',
    'La posizione antica di un posto è un calcolo fatto con un modello, non una misura: più si va indietro nel tempo, più è incerta.',
    'Nei giochi ci sono solo i vulcani: i terremoti e le loro vittime non diventano mai un gioco.'];
  function apriFoglio(fermo) {
    if (voceScheda) voceScheda.ferma();
    $('scheda').hidden = false; luogoAperto = null; $('scheda-corpo').innerHTML = PerScuola.foglio({ atlante: tr('Atlante della Terra Viva'), indirizzo: INDIRIZZO, dice: ['ia', 'posizione', 'ricerca'], altre: FOGLIO_IN_PIU.map(tr) }, tr);
    $('scheda-corpo').querySelector('.foglio-stampa').onclick = function () { PerScuola.stampa(); }; spazioPannello(); if (!fermo) $('scheda').focus();
  }
  function chiudi() {
    if (voceScheda) voceScheda.ferma();
    $('scheda').hidden = true; luogoAperto = null; spazioPannello();
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    if (mappa && pronta) mappa.getSource('scelto').setData(vuoto());
    if (typeof Omonimi !== 'undefined') Omonimi.togli(mappa);
  }

  /* ---------- avvio ---------- */
  function avvia() {
    LINGUE.forEach(function (x) { var o = document.createElement('option'); o.value = x[0]; o.textContent = x[1]; $('lingua').appendChild(o); });
    var salvata = leggiSalvato('terra-viva-lingua'), nelLink = /[?&]lingua=/.test(location.search);
    lingua = Logica.linguaIniziale(location.search, salvata, navigator.language);
    if (nelLink) salva('terra-viva-lingua', lingua);   // chi apre un link in catalano ritrova il catalano anche dall'icona
    $('lingua').value = lingua; traduciPagina();
    $('lingua').onchange = function () { cambiaLingua(this.value); };
    $('cerca').addEventListener('input', function () { if (stanza === 'oggi') filtra(); });
    $('filtro-paese').onchange = filtra;
    /* «I miei luoghi»: pezzo comune (miei.js); testi: { 'Visitato': 'Ci ho giocato' }  ← le parole del tema */
    if (typeof Miei !== 'undefined') miei = Miei.collega({ prefisso: 'terra-viva', contenitore: $('miei'), tr: tr, lingua: function () { return lingua; }, voci: function () { return luoghi; }, cambiato: filtra });
    /* giochi e carte: pezzo comune del Metodo Atlanti (giochi.js). Qui si dice com'è fatto un luogo:
       rarità dai dati veri (più alto = più raro), anno per «Il più antico», tre indizi per il mistero del giorno */
    /* se la caccia parte prima che la mappa abbia i suoi strati, lo stato si rimette quando arrivano
       (once('styledata'): non aspetta le tessere del satellite. Immersioni) */
    /* a fine caccia ogni strato torna com'era prima, non sempre 'visible': uno strato spento apposta resta spento (Fauna) */
    /* qui 'nomi-luoghi' è nello stile di partenza. Un atlante che aggiunge strati di nomi DOPO (addLayer) richiama nomiCaccia()
       subito dopo averli aggiunti: styledata da solo non sempre scatta (Vino, 3 volte su 5) */
    var nomiNascosti = false, primaDellaCaccia = {};
    function nomiCaccia() {
      var manca = false;
      ['nomi-luoghi'].forEach(function (id) {
        if (!mappa.getLayer(id)) { manca = true; return; }
        if (nomiNascosti) {
          if (!(id in primaDellaCaccia)) primaDellaCaccia[id] = mappa.getLayoutProperty(id, 'visibility') || 'visible';
          mappa.setLayoutProperty(id, 'visibility', 'none');
        } else if (id in primaDellaCaccia) { mappa.setLayoutProperty(id, 'visibility', primaDellaCaccia[id]); delete primaDellaCaccia[id]; }
      });
      if (manca && nomiNascosti) mappa.once('styledata', nomiCaccia);
    }
    giochi = Giochi.collega({
      bottone: $('apri-giochi'), tr: tr, lingua: function () { return lingua; }, prefisso: 'terra-viva',
      /* regola dei contenuti: niente giochi sulle vittime. Nei giochi entrano solo i vulcani; i terremoti restano fuori */
      voci: function () { return luoghi.filter(function (l) { return l.tipo === 'v'; }); }, mappa: function () { return mappa; }, apri: function (id) { apri(id, true); },
      come: { nome: nome, sigla: function (l) { return l.paese; }, gruppo: function (l) { return l.paese; },
        /* tre indizi dai dati veri, dal più difficile al più facile; il mistero si fa solo con i vulcani che hanno avuto eruzioni importanti */
        indizi: function (l) {
          var e = l.eruzioni && l.eruzioni.length ? l.eruzioni[l.eruzioni.length - 1][0] : null;
          if (!l.paese || !(l.quota > 0) || e == null) return null;
          return [trv('La sua cima è a {n} metri.', { n: numero(l.quota) }), trv('La sua eruzione importante più recente è dell\'anno {anno}.', { anno: anno(e) }),
            trv('Sta in questo paese: {paese}.', { paese: Giochi.nomePaese(l.paese, lingua) })];
        } },
      /* rarità dai dati veri: più eruzioni importanti ha avuto un vulcano (NOAA), più la sua carta è rara */
      /* chi non ne ha avute è una carta comune (senza numero): con lo zero finirebbero tutte «rare» per parità */
      rarita: function (l) { return l.eruzioni ? l.eruzioni.length : null; },
      /* «Il più antico» dei giochi comuni vuole gli anni, che i vulcani non hanno: al suo posto i tre giochi propri (giochi_terra.js) */
      /* ai piccoli i vulcani più noti (almeno tre eruzioni importanti nell'elenco di NOAA), ai ragazzi quelli che ne hanno almeno una; ai grandi tutti */
      perPiccoli: function (l) { return l.eruzioni && l.eruzioni.length >= 3; }, perRagazzi: function (l) { return !!l.eruzioni; },
      senza: ['tempo'], titoli: typeof GiochiTerra !== 'undefined' ? GiochiTerra.TITOLI : {},
      extra: typeof GiochiTerra !== 'undefined' ? GiochiTerra.extra({ tr: tr,
        nomePlacca: function (c) { return confini ? Logica.nellaLingua((confini.nomi || {})[c], lingua) : ''; },
        antico: function (l, anni) { return antica ? antica.latitudineAntica(l.lat, l.lon, anni) : null; } }) : {},
      suoni: 'pietra',   /* timbro dei suoni dei giochi: il litofono, pietre che suonano, fatto dal Metodo per questo atlante (gli altri: campane, legno, acqua, cristallo, lira) */
      /* durante la caccia i nomi dei luoghi sul globo svelerebbero la risposta: si nascondono (Personaggi) */
      evento: function (tipo) {
        if (tipo !== 'caccia-inizio' && tipo !== 'caccia-fine') return;
        if (tipo === 'caccia-inizio' && stanza !== 'oggi') cambiaStanza('oggi');   // la caccia si gioca sul globo di oggi
        if (tipo === 'caccia-inizio' && anni) anni.chiudi();   // e con tutti i luoghi in vista
        nomiNascosti = tipo === 'caccia-inizio'; nomiCaccia();
      }
      /* soloAdulti: true  ← per gli atlanti per adulti (Vino); extra: { mioGioco: function (voci, fascia, rng, come) {...} } */
    });
    /* quando la finestra dei giochi si apre o si chiude, i comandi sopra la mappa si rimettono nello spazio libero */
    /* una finestra di destra che si apre o si chiude cambia lo spazio libero. Percorsi e «Qui e adesso» nascono solo al primo uso: per questo si guarda anche chi arriva nella pagina */
    if (window.MutationObserver) {
      var seDestra = function (ms) { if (ms.some(function (m) { return m.type === 'attributes' ? m.target.matches(A_DESTRA) : [].some.call(m.addedNodes, function (x) { return x.matches && x.matches(A_DESTRA); }); })) spazioPannello(true); };
      new MutationObserver(seDestra).observe(document.body, { attributes: true, attributeFilter: ['hidden'], subtree: true });
      new MutationObserver(seDestra).observe(document.body, { childList: true });
    }
    /* «Novità del mese»: pezzo comune del Metodo Atlanti (novita.js); il file lo scrive strumenti/novita_mese.py a ogni giro */
    /* typeof: con un index.html vecchio in memoria e app.js nuovo, Novita non c'è e non deve fermare tutta l'app (Archeologico) */
    if (typeof Novita !== 'undefined') Novita.collega({
      bottone: $('apri-novita'), tr: tr, lingua: function () { return lingua; }, prefisso: 'terra-viva',
      voci: function () { return luoghi; }, come: { nome: nome }, apri: function (id) { apri(id, true); },
      giochi: function () { $('apri-giochi').click(); },
      carte: function (l) { return l.tipo === 'v'; }
      /* carte: function (l) { return … }  ← solo se i giochi non usano tutte le voci */
      /* testi: { 'Nuovi: {n}': 'Luoghi nuovi: {n}' }  ← le parole del tema */
    });
    /* «Aa»: pezzo comune (testo.js); dopo un tocco il pannello cambia misura e la mappa si ricentra */
    if (typeof Testo !== 'undefined') testo = Testo.collega({ bottone: $('aa'), spazi: $('spazi'), tr: tr, cambiato: spazioPannello });
    /* «Qui e adesso»: pezzo comune (adesso.js). mesi: [4, 5, 6] in un luogo, da una fonte; senza mesi nei dati il bottone resta nascosto */
    if (typeof Adesso !== 'undefined') adesso = Adesso.collega({ bottone: $('apri-adesso'), tr: tr, lingua: function () { return lingua; }, voci: function () { return luoghi; }, come: { nome: nome },
      ci: function () { return luoghi.some(function (l) { return l.mesi; }); }, apri: function (id) { apri(id, true); },
      quando: function (l, m) { return Adesso.nelMese(l.mesi, m) ? Logica.nellaLingua(l.perche, lingua) : null; } });
    /* «Il mio viaggio»: pezzo comune del Metodo Atlanti (viaggio.js); typeof come per Novita */
    if (typeof Viaggio !== 'undefined') viaggio = Viaggio.collega({
      bottone: $('apri-viaggio'), tr: tr, lingua: function () { return lingua; }, prefisso: 'terra-viva',
      voci: function () { return luoghi; }, come: { nome: nome }, apri: function (id) { apri(id, true); }
      /* titolo: 'Il mio giro delle cantine', data: function (tappe) { return 'AAAA-MM-GG'; }, testi: { … }  ← facoltativi */
    });
    /* «Vicino a me»: pezzo comune del Metodo Atlanti (vicino.js); qui si dice solo dove scrivere e come mostrare l'elenco */
    Vicino.collega({
      bottone: $('vicino-a-me'), stato: $('luogo-stato'), tr: tr, lingua: function () { return lingua; },
      mappa: function () { return mappa; }, voci: function () { return luoghi; },
      mostra: function (lista) {
        distanze = {}; lista.forEach(function (x) { distanze[x.voce.id] = x.km; });
        risultati = lista.map(function (x) { return x.voce; }); $('cerca').value = '';
        disegnaElenco(); aggiornaPunti();
      }
    });
    /* ricerca con bandierina: pezzo comune del Metodo Atlanti (ricerca.js); qui si dice solo come sono fatti i luoghi */
    Ricerca.collega({
      casella: $('cerca'), tr: tr, lingua: function () { return lingua; }, voci: function () { return luoghi; },
      nomi: function (l) { return typeof l.nome === 'string' ? [l.nome] : Object.keys(l.nome || {}).map(function (k) { return l.nome[k]; }); },
      altro: function (l) { return [Ricerca.nomePaese(l.paese, lingua)]; },
      nome: nome, sigla: function (l) { return l.paese; },
      scegli: function (l) {
        if (stanza === 'antica' && antica) { lasciaCerca(); antica.scegli({ lat: l.lat, lon: l.lon, nome: nome(l), nomi: l.nome }); return; }   // anche un vulcano ha un passato
        apri(l.id, true);
        /* «Anelli sugli omonimi»: pezzo comune (omonimi.js): gli altri luoghi con lo stesso nome hanno un anello dorato */
        if (mappa && pronta && typeof Omonimi !== 'undefined') Omonimi.mostra(mappa, Omonimi.trova(luoghi, l, function (v) { return typeof v.nome === 'string' ? [v.nome] : Object.keys(v.nome || {}).map(function (k) { return v.nome[k]; }); }));
      },
      vola: volaSu, nelMondo: true
    });
    $('elenco').onclick = function (e) { var b = e.target.closest('button[data-id]'); if (b) apri(b.dataset.id, true); };
    $('chiudi-scheda').onclick = chiudi;
    $('apri-fonti').onclick = function (e) {
      e.preventDefault(); $('scheda').hidden = false;
      $('scheda-corpo').innerHTML = '<h2>' + esc(tr('Fonti e licenze')) + '</h2><ul class="crediti">' + CREDITI.map(function (c) {
        return '<li><a href="' + esc(c[1]) + '" target="_blank" rel="noopener">' + esc(c[0]) + '</a> — ' + esc(tr(c[2])) + PerScuola.riuso(c[3], tr) + '</li>';
      }).join('') + '</ul>';
    };
    $('apri-foglio').onclick = function (e) { e.preventDefault(); apriFoglio(); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('scheda').hidden) chiudi(); });
    document.querySelectorAll('[data-sfondo]').forEach(function (b) { b.onclick = function () { cambiaSfondo(b.dataset.sfondo); }; });
    document.querySelectorAll('[data-tipo]').forEach(function (b) { b.onclick = function () { var k = b.dataset.tipo; mostra[k] = !mostra[k]; b.setAttribute('aria-pressed', mostra[k] ? 'true' : 'false'); b.classList.toggle('attivo', mostra[k]); if (k === 'p') mettiPlacche(); else filtra(); }; });
    var placchePronte = caricaPlacche();
    /* le due stanze: chi arriva da un link a un luogo, a un percorso, a un viaggio o a una sfida entra nella Terra di oggi */
    document.querySelectorAll('button[data-stanza]').forEach(function (b) { b.onclick = function () { cambiaStanza(b.dataset.stanza); }; });
    if (/luogo=|percorso=|viaggio=|sfida=/.test(location.hash)) stanza = 'oggi';
    if (typeof SchedaTerra !== 'undefined') terra = SchedaTerra.collega({ tr: tr, trv: trv, esc: esc, numero: numero, nome: nome, lingua: function () { return lingua; },
      confini: function () { return confini; }, luoghi: function () { return luoghi; }, apri: function (id) { apri(id, true); } });
    if (typeof DalVivo !== 'undefined') vivo = DalVivo.collega({ tr: tr, trv: trv, esc: esc, nome: nome, lingua: function () { return lingua; } });
    /* il cursore degli anni (anni.js): terremoti ed eruzioni si accendono dal 1900 a oggi */
    if (typeof Anni !== 'undefined' && $('apri-anni')) anni = Anni.collega({ mappa: function () { return pronta ? mappa : null; }, tr: tr, trv: trv, numero: numero, luoghi: function () { return luoghi; }, cambiato: spazioPannello,
      accendi: function () { if (!mostra.t) document.querySelector('[data-tipo="t"]').click(); } });
    if (typeof Antica !== 'undefined' && typeof Placche !== 'undefined') antica = Antica.collega({ mappa: function () { return pronta ? mappa : null; }, voce: voceAntica, tr: tr, trv: trv, esc: esc, lingua: function () { return lingua; },
      spiega: function (html) { $('scheda').hidden = false; $('scheda-corpo').innerHTML = html; spazioPannello(); $('scheda').focus(); } });
    else stanza = 'oggi';
    cambiaStanza(stanza);
    /* il modello delle placche serve anche al gioco «Milioni di anni fa»: si chiede subito, anche se si arriva da un link nella stanza di oggi */
    if (antica) antica.latitudineAntica(0, 0, 200);
    /* arrivo da un link «Condividi» della stanza antica: quel posto, a quell'epoca */
    if (antica && stanza === 'antica' && /^#antica=/.test(location.hash)) antica.daLink(location.hash);
    preparaMappa();
    if (/^#famiglie$/.test(location.hash)) apriFoglio();   // il foglio non aspetta i dati: si legge anche senza rete
    carica().then(function () {
      var m = location.hash.match(/luogo=([^&]+)/);
      /* la scheda aperta da un link aspetta i confini delle placche (un file piccolo): servono alla riga della placca e a quella del confine più vicino */
      if (m) { var daLink = ''; try { daLink = decodeURIComponent(m[1]); } catch (e) {} if (daLink) placchePronte.then(function () { apri(daLink, true); }); }   // un link scritto male si ignora
      if (giochi) giochi.sfidaPronta();   // arrivo da un link «Sfida un amico»
      if (adesso) adesso.aggiorna();
      /* i percorsi si leggono dopo i luoghi: una tappa che l'atlante non conosce toglie il suo percorso */
      if (typeof Percorsi !== 'undefined') { percorsi = Percorsi.collega({ bottone: $('apri-percorsi'), tr: tr, lingua: function () { return lingua; }, locale: localeVoce, nome: function (id) { return nome(PER_ID[id]); },
        esiste: function (id) { return !!PER_ID[id]; }, vola: volaA, apri: function (id) { apri(id, true); }, percorsi: fetch('dati/percorsi.json').then(function (r) { return r.json(); }).then(function (d) { return d.percorsi; }) });
        percorsi.controllaLink(); }
      if (viaggio) viaggio.controllaLink();   // arrivo da un link «Condividi il viaggio»
    }).catch(datiNonArrivati);
    /* «Salva per l'uso senza rete»: qui va l'elenco dei file di dati che NON sono già in BASE di sw.js (schede divise, traduzioni…) */
    /* «I miei ricordi»: pezzo comune (ricordi.js); in chiavi TUTTO ciò che la persona ha fatto, comprese le chiavi proprie dell'atlante */
    if (typeof Ricordi !== 'undefined') ricordi = Ricordi.collega({ contenitore: $('ricordi'), prefisso: 'terra-viva', tr: tr, lingua: function () { return lingua; },
      chiavi: ['terra-viva-album', 'terra-viva-mistero', 'terra-viva-viaggio'].concat(miei ? miei.chiavi : []), unisci: miei ? miei.unisci : {}, valida: miei ? miei.valida : {} });
    /* con i dati divisi in molti file si aggiunge zona: { bottone: $('salva-zona'), limiti: function () { var b = mappa.getBounds(); return { o: b.getWest(), s: b.getSouth(), e: b.getEast(), n: b.getNorth() }; },
       file: function (l) { return i file dei luoghi dentro l; } }  ← punto 49; qui i luoghi stanno in un file solo e non serve */
    var salvaRete = Salva.collega({ bottone: $('salva-rete'), stato: $('salva-stato'), prefisso: 'terra-viva', tr: tr, file: function () { return ['dati/luoghi.json', 'dati/placche.json', 'dati/ponte.json', 'dati/sismi_fondo.json', 'dati/webcam.json', 'dati/antica/placche-paleomap.json', 'dati/antica/placche-muller.json'].concat(Antica.ETA.map(function (t) { return 'dati/antica/coste-' + t + '.json'; })); } });
    if (salvaRete) setTimeout(salvaRete.rinfresca, 8000);   // dopo un aggiornamento riprende i file che mancano, con calma
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () {});
    if (typeof Versione !== 'undefined') Versione.collega();   // una scheda rimasta aperta per ore si aggiorna quando ci si torna
  }
  window.App = { volaSu: volaSu, apri: apri, cambiaLingua: cambiaLingua, cambiaStanza: cambiaStanza, tr: tr, mappa: function () { return mappa; }, antica: function () { return antica; }, anni: function () { return anni; }, stanza: function () { return stanza; } };
  avvia();
})();
