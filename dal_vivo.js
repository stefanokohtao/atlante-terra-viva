/* «Dal satellite e dalle webcam»: file proprio dell'Atlante della Terra Viva (29/12/2026, chiesto da Stefano:
   «le webcam che monitorano i vulcani in diretta e anche immagini dal satellite»). Solo per i vulcani.
   1. La vista dall'alto senza nuvole (Sentinel-2 cloudless di EOX, annata 2016: la stessa immagine dello sfondo «Satellite» della mappa),
      al posto della foto per i vulcani che non ne hanno una. Non per quelli sottomarini: si vedrebbe solo mare.
   2. L'immagine di questi giorni (NASA GIBS, strumento VIIRS sui satelliti NOAA-20 e NOAA-21): si chiede alla NASA solo quando la persona
      preme il tasto. Se il giorno è ancora nero (il satellite non è passato, o è notte polare) si torna indietro di un giorno, fino a tre.
   3. Le webcam degli enti che sorvegliano il vulcano (dati/webcam.json, scritto da costruisci.py a partire da strumenti/webcam_a_mano.json):
      sempre il link al sito dell'ente; l'immagine dentro la scheda solo dove la licenza letta lo permette, e solo dopo un tocco.
   Questo atlante non è un servizio d'allarme: sotto c'è sempre scritto, con il rinvio all'ente che sorveglia il vulcano.
   Tutti i testi sono in TESTI (prove/prova_lingue.py li cerca lì) e tradotti in lingue.js. */
var DalVivo = (function () {
  'use strict';
  var TESTI = ['Vista dal satellite, senza nuvole, ricomposta da immagini del 2016. Il vulcano è al centro.', 'Vista dal satellite di {nome}',
    'Dal satellite, in questi giorni', 'Guarda l\'immagine di questi giorni', 'Chiedo l\'immagine alla NASA…',
    '{data}: immagine dal satellite {satellite} (NASA GIBS).', 'Immagine dal satellite di {nome}, {data}', 'Giorno prima', 'Giorno dopo',
    'Una immagine al giorno, presa di giorno, larga circa 200 km: spesso ci sono le nuvole, e i particolari piccoli non si vedono. Il vulcano è al centro.',
    'In questi giorni non c\'è un\'immagine di questo posto: il satellite non è ancora passato, oppure lì è notte anche di giorno, come d\'inverno vicino ai poli.',
    'Per questo giorno non c\'è un\'immagine di questo posto.', 'Aprilo in NASA Worldview',
    'Le webcam di chi lo sorveglia', 'Apri la webcam', 'Mostra qui l\'ultima immagine', 'Ultima immagine della webcam di {ente}', 'Immagine: {ente}, {licenza}.', 'Nella pagina cerca «{nome}».',
    'L\'immagine non arriva: prova dal sito dell\'ente.',
    'Questo atlante non è un servizio di allarme: per sapere che cosa fa oggi un vulcano si guarda il sito dell\'ente che lo sorveglia.'];
  var EOX = 'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg', ZOOM = 11;
  var NASA = 'https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi', ALTO = 0.6;
  /* in quest'ordine: i due satelliti portano lo stesso strumento (VIIRS) */
  var STRATI = [['VIIRS_NOAA20_CorrectedReflectance_TrueColor', 'NOAA-20'], ['VIIRS_NOAA21_CorrectedReflectance_TrueColor', 'NOAA-21']];
  var INDIETRO = 3;   /* quanti giorni si torna indietro, al più, cercando un'immagine non nera */

  /* le tessere di una cornice larga tre e alta due, con il punto al centro: [{ url, sinistra, alto }] in percento della cornice */
  function tessere(lat, lon, z) {
    z = z || ZOOM;
    var n = Math.pow(2, z), s = Math.sin(Math.max(-85, Math.min(85, lat)) * Math.PI / 180);
    var x = (lon + 180) / 360 * n, y = (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n, x0 = x - 1.5, y0 = y - 1, t = [];
    for (var i = Math.floor(x0); i < x0 + 3; i++) for (var j = Math.floor(y0); j < y0 + 2; j++) {
      if (j < 0 || j >= n) continue;
      t.push({ url: EOX.replace('{z}', z).replace('{y}', j).replace('{x}', ((i % n) + n) % n), sinistra: Math.round((i - x0) / 3 * 10000) / 100, alto: Math.round((j - y0) / 2 * 10000) / 100 });
    }
    return t;
  }
  /* il riquadro chiesto alla NASA: «sud,ovest,nord,est» (WMS 1.3.0 con EPSG:4326 vuole prima la latitudine), tre a due, sempre dentro la carta */
  function riquadro(lat, lon) {
    var largo = ALTO * 1.5 / Math.max(0.17, Math.cos(lat * Math.PI / 180));
    var sud = Math.max(-90, Math.min(90 - 2 * ALTO, lat - ALTO)), ovest = Math.max(-180, Math.min(180 - 2 * largo, lon - largo));
    return [sud, ovest, sud + 2 * ALTO, ovest + 2 * largo].map(function (v) { return v.toFixed(4); }).join(',');
  }
  function indirizzoNasa(lat, lon, giorno, strato) {
    return NASA + '?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&FORMAT=image/jpeg&CRS=EPSG:4326&WIDTH=600&HEIGHT=400&LAYERS=' + strato + '&TIME=' + giorno + '&BBOX=' + riquadro(lat, lon);
  }
  /* il giorno, nell'ora di Greenwich (è quella dei giorni della NASA), «indietro» giorni fa: 'AAAA-MM-GG' */
  function giorno(adesso, indietro) { return new Date(adesso - (indietro || 0) * 86400000).toISOString().slice(0, 10); }
  function sottomarino(l) { return l.forma === 'sm' || l.quota < 0; }
  /* quanta parte dell'immagine è nera: la NASA non risponde con un errore dove non ha dati, manda un'immagine nera */
  function parteNera(punti) { var n = 0; for (var k = 0; k < punti.length; k += 4) if (punti[k] + punti[k + 1] + punti[k + 2] < 14) n++; return punti.length ? n / (punti.length / 4) : 1; }

  /* o: { tr, trv, esc, nome, lingua, adesso (facoltativo, per le prove) } */
  function collega(o) {
    var tr = o.tr, trv = o.trv, esc = o.esc, webcam = null;
    var pWebcam = fetch('dati/webcam.json').then(function (r) { if (!r.ok) throw new Error('webcam'); return r.json(); }).then(function (d) { webcam = d.webcam || {}; return webcam; })
      .catch(function () { webcam = {}; return webcam; });
    function data(g) { try { return new Date(g + 'T12:00:00Z').toLocaleDateString(o.lingua(), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); } catch (e) { return g; } }
    function crediti() { return '<a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless</a> EOX (Copernicus, CC BY 4.0)'; }

    /* 1. la vista senza nuvole, al posto della foto che manca */
    function vista(l) {
      if (!l || l.tipo !== 'v' || l.foto || sottomarino(l) || l.soloZona) return '';
      return '<figure class="foto vista-satellite"><div class="tessere" role="img" aria-label="' + esc(trv('Vista dal satellite di {nome}', { nome: o.nome(l) })) + '">' +
        tessere(l.lat, l.lon).map(function (t) { return '<img src="' + esc(t.url) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" style="left:' + t.sinistra + '%;top:' + t.alto + '%">'; }).join('') +
        '</div><figcaption>' + esc(tr('Vista dal satellite, senza nuvole, ricomposta da immagini del 2016. Il vulcano è al centro.')) + ' ' + crediti() + '</figcaption></figure>';
    }
    /* 2 e 3. il posto dei tasti nella scheda: si riempie in «dopo» */
    function blocco(l) {
      if (!l || l.tipo !== 'v' || l.soloZona) return '';
      return '<div class="dal-vivo"><div data-webcam></div><h3>' + esc(tr('Dal satellite, in questi giorni')) + '</h3>' +
        '<p><button type="button" data-recente>' + esc(tr('Guarda l\'immagine di questi giorni')) + '</button></p><div data-recente-qui aria-live="polite"></div>' +
        '<p class="nota non-allarme">' + esc(tr('Questo atlante non è un servizio di allarme: per sapere che cosa fa oggi un vulcano si guarda il sito dell\'ente che lo sorveglia.')) + '</p></div>';
    }
    /* carica un'immagine della NASA e dice se è quasi tutta nera */
    function chiedi(l, g, strato) {
      return new Promise(function (fatto) {
        var img = new Image(), url = indirizzoNasa(l.lat, l.lon, g, strato[0]);
        img.crossOrigin = 'anonymous'; img.referrerPolicy = 'no-referrer';
        img.onload = function () {
          var nera = 0;
          try { var c = document.createElement('canvas'); c.width = 60; c.height = 40; var x = c.getContext('2d'); x.drawImage(img, 0, 0, 60, 40); nera = parteNera(x.getImageData(0, 0, 60, 40).data); } catch (e) { nera = 0; }
          fatto({ url: url, giorno: g, satellite: strato[1], nera: nera });
        };
        img.onerror = function () { fatto(null); };
        img.src = url;
      });
    }
    /* la prima immagine non nera andando indietro; con «solo» si guarda soltanto quel giorno */
    function cerca(l, da, solo) {
      var prove = [];
      for (var k = da; k <= (solo ? da : da + INDIETRO); k++) STRATI.forEach(function (s) { prove.push([k, s]); });
      var adesso = o.adesso ? o.adesso() : Date.now();
      return prove.reduce(function (p, x) {
        return p.then(function (trovata) { return trovata || chiedi(l, giorno(adesso, x[0]), x[1]).then(function (r) { return r && r.nera < 0.6 ? { r: r, k: x[0] } : null; }); });
      }, Promise.resolve(null));
    }
    function recente(radice, l) {
      var b = radice.querySelector('[data-recente]'), qui = radice.querySelector('[data-recente-qui]'); if (!b || !qui) return;
      var k = 0;
      function mostra(da, solo) {
        qui.innerHTML = '<p class="nota">' + esc(tr('Chiedo l\'immagine alla NASA…')) + '</p>';
        cerca(l, da, solo).then(function (t) {
          if (!qui.isConnected) return;
          k = t ? t.k : da;
          var g = giorno(o.adesso ? o.adesso() : Date.now(), k), v = { data: data(t ? t.r.giorno : g), satellite: t ? t.r.satellite : '', nome: o.nome(l) };
          var box = riquadro(l.lat, l.lon).split(','), mondo = 'https://worldview.earthdata.nasa.gov/?v=' + [box[1], box[0], box[3], box[2]].join(',') + '&t=' + (t ? t.r.giorno : g);
          qui.innerHTML = (t ? '<figure class="foto"><img src="' + esc(t.r.url) + '" alt="' + esc(trv('Immagine dal satellite di {nome}, {data}', v)) + '" referrerpolicy="no-referrer" width="600" height="400">' +
              '<figcaption>' + esc(trv('{data}: immagine dal satellite {satellite} (NASA GIBS).', v)) + '</figcaption></figure>'
            : '<p class="nota">' + esc(tr(solo ? 'Per questo giorno non c\'è un\'immagine di questo posto.' : 'In questi giorni non c\'è un\'immagine di questo posto: il satellite non è ancora passato, oppure lì è notte anche di giorno, come d\'inverno vicino ai poli.')) + '</p>') +
            '<p class="giorni"><button type="button" data-giorno="1">◀ ' + esc(tr('Giorno prima')) + '</button> <button type="button" data-giorno="-1"' + (k <= 0 ? ' disabled' : '') + '>' + esc(tr('Giorno dopo')) + ' ▶</button></p>' +
            '<p class="nota">' + esc(tr('Una immagine al giorno, presa di giorno, larga circa 200 km: spesso ci sono le nuvole, e i particolari piccoli non si vedono. Il vulcano è al centro.')) +
            ' <a href="' + esc(mondo) + '" target="_blank" rel="noopener">' + esc(tr('Aprilo in NASA Worldview')) + '</a></p>';
          Array.prototype.forEach.call(qui.querySelectorAll('[data-giorno]'), function (x) { x.onclick = function () { mostra(Math.max(0, k + (+x.getAttribute('data-giorno'))), true); }; });
        });
      }
      b.onclick = function () { b.parentNode.hidden = true; mostra(0, false); };
    }
    /* le webcam: il link c'è sempre; l'immagine si chiede all'ente solo dopo un tocco, e solo se la licenza letta permette di mostrarla qui */
    function camere(radice, l) {
      var qui = radice.querySelector('[data-webcam]'); if (!qui) return;
      pWebcam.then(function (tutte) {
        var mie = (l.qid && tutte[l.qid]) || []; if (!qui.isConnected || !mie.length) return;
        qui.innerHTML = '<h3>' + esc(tr('Le webcam di chi lo sorveglia')) + '</h3><ul class="webcam">' + mie.map(function (w, i) {
          return '<li><a href="' + esc(w.url) + '" target="_blank" rel="noopener">' + esc(tr('Apri la webcam')) + '</a> · <span translate="no">' + esc(w.ente) + '</span>' + (w.nome ? ' (' + esc(w.nome) + ')' : '') + (w.cerca ? ' <span class="nota">' + esc(trv('Nella pagina cerca «{nome}».', { nome: w.cerca })) + '</span>' : '') +
            (w.img && w.licenza ? ' <button type="button" data-cam="' + i + '">' + esc(tr('Mostra qui l\'ultima immagine')) + '</button><div data-cam-qui="' + i + '"></div>' : '') + '</li>';
        }).join('') + '</ul>';
        Array.prototype.forEach.call(qui.querySelectorAll('[data-cam]'), function (b) {
          b.onclick = function () {
            var w = mie[+b.getAttribute('data-cam')], d = qui.querySelector('[data-cam-qui="' + b.getAttribute('data-cam') + '"]'); b.hidden = true;
            /* il numero in coda fa chiedere un'immagine fresca: la webcam cambia sempre lo stesso file */
            d.innerHTML = '<figure class="foto"><img src="' + esc(w.img + (w.img.indexOf('?') < 0 ? '?' : '&') + 't=' + Math.floor(Date.now() / 60000)) + '" alt="' + esc(trv('Ultima immagine della webcam di {ente}', { ente: w.ente })) +
              '" referrerpolicy="no-referrer"><figcaption>' + esc(trv('Immagine: {ente}, {licenza}.', { ente: w.ente, licenza: tr(w.licenza) })) + '</figcaption></figure>';
            d.querySelector('img').onerror = function () { d.innerHTML = '<p class="nota">' + esc(tr('L\'immagine non arriva: prova dal sito dell\'ente.')) + '</p>'; };
          };
        });
      });
    }
    function dopo(radice, l) { if (!l || l.tipo !== 'v') return; recente(radice, l); camere(radice, l); }
    return { vista: vista, blocco: blocco, dopo: dopo };
  }
  return { collega: collega, tessere: tessere, riquadro: riquadro, indirizzoNasa: indirizzoNasa, giorno: giorno, sottomarino: sottomarino, parteNera: parteNera, STRATI: STRATI, TESTI: TESTI };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = DalVivo;
