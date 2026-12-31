/* Senza rete e con poca linea: la copia salvata. Le regole stanno nel pezzo comune rete_o_copia.js (rete con un limite di 3 s, poi la copia).
   Se cambia un file: alzare il numero in NOME (e ?v= in index.html). Se si aggiunge un file: metterlo in BASE.
   Niente skipWaiting: una versione nuova non toglie i file a una pagina aperta. */
importScripts('rete_o_copia.js');
var NOME = 'terra-viva-37', BASE = ['./', 'index.html', 'stile.css', 'app.js', 'placche.js', 'continenti.js', 'antica.js', 'nomi_mappa.js', 'logica.js', 'ricerca.js', 'portami.js', 'collegamenti.js', 'affidabilita.js', 'omonimi.js', 'viaggio.js', 'ponte.js', 'voce.js', 'posto.js', 'vicino.js', 'suoni.js', 'giochi.js', 'giochi_terra.js', 'scheda_terra.js', 'disegni_terra.js', 'anni.js', 'dal_vivo.js', 'novita.js', 'salva.js', 'ricordi.js', 'miei.js', 'segnala.js', 'avvertenze.js', 'elisione.js', 'lingue.js', 'app.webmanifest', 'app.ca.webmanifest', 'icone/icona.svg',
  'lib/maplibre-gl.js', 'lib/maplibre-gl.css', 'lib/mapbox-gl-rtl-text.js', 'lib/caratteri/Bitter.ttf', 'testo.js', 'per_scuola.js', 'globo.js', 'versione.js', 'adesso.js', 'percorsi.js', 'dati/luoghi.json', 'dati/placche.json', 'dati/percorsi.json', 'dati/novita_mese.json', 'dati/ponte.json', 'dati/sismi_fondo.json', 'dati/webcam.json',
  /* la Terra antica deve funzionare senza rete fin dalla prima visita: modello principale e coste delle undici epoche (1,2 MB); il secondo modello si salva quando serve */
  'dati/antica/placche-paleomap.json'].concat([0, 20, 50, 65, 90, 150, 200, 250, 300, 400, 500].map(function (t) { return 'dati/antica/coste-' + t + '.json'; }));
var AMBIENTE = { caches: caches, fetch: function (r) { return fetch(r); }, Request: Request, nome: NOME, attesa: function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }, errore: function () { return Response.error(); } };
self.addEventListener('install', function (e) { e.waitUntil(ReteOCopia.installa(AMBIENTE, NOME, BASE)); });
/* Sullo stesso indirizzo vivono anche gli altri atlanti: si cancellano solo le copie vecchie di questo. */
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n.indexOf('terra-viva-') === 0 && n !== NOME; }).map(function (n) { return caches.delete(n); })); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(ReteOCopia.rispondi(r, Object.assign({}, AMBIENTE, { waitUntil: function (p) { e.waitUntil(p); } })));
});
