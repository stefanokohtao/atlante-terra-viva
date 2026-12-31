/* Atlante della Terra Viva: dov'era un punto della Terra milioni di anni fa. Proprio di questo atlante.
   Tutto si calcola qui, sul dispositivo: nessun server, nessuna rete. I dati (dati/antica/placche-*.json) li scrive strumenti/terra_antica.py
   dai modelli pubblicati: ogni pezzo di crosta di oggi ha il numero della sua placca, e ogni placca ha una rotazione per ogni epoca.
   L'app fa due cose: trova in che poligono sta il punto, poi applica la rotazione di quella placca.
   È un MODELLO, non una misura: altri modelli danno risultati diversi, e per questo l'atlante ne mostra due.
   Funzioni pure, provate da prove/prova_placche.mjs contro le risposte del servizio di GPlates (prove/gplates.json). */
var Placche = (function () {
  'use strict';
  var RAD = Math.PI / 180;

  function vettore(lat, lon) { var c = Math.cos(lat * RAD); return [c * Math.cos(lon * RAD), c * Math.sin(lon * RAD), Math.sin(lat * RAD)]; }
  function latLon(v) {
    var n = Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1;
    return { lat: Math.asin(Math.max(-1, Math.min(1, v[2] / n))) / RAD, lon: Math.atan2(v[1], v[0]) / RAD };
  }
  /* ruota il vettore v con il quaternione q = [w, x, y, z] */
  function ruota(q, v) {
    var w = q[0], x = q[1], y = q[2], z = q[3];
    var cx = y * v[2] - z * v[1], cy = z * v[0] - x * v[2], cz = x * v[1] - y * v[0];
    var dx = y * cz - z * cy, dy = z * cx - x * cz, dz = x * cy - y * cx;
    return [v[0] + 2 * (w * cx + dx), v[1] + 2 * (w * cy + dy), v[2] + 2 * (w * cz + dz)];
  }
  function alContrario(q) { return [q[0], -q[1], -q[2], -q[3]]; }
  /* via più corta fra due rotazioni (solo per far scivolare il puntino fra un'epoca e l'altra: non è un dato) */
  function fra(a, b, f) {
    var d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = d < 0 ? -1 : 1; d = Math.abs(d);
    var c1 = 1 - f, c2 = f;
    if (d < 0.9999999) { var t = Math.acos(d), st = Math.sin(t); c1 = Math.sin((1 - f) * t) / st; c2 = Math.sin(f * t) / st; }
    var q = [c1 * a[0] + s * c2 * b[0], c1 * a[1] + s * c2 * b[1], c1 * a[2] + s * c2 * b[2], c1 * a[3] + s * c2 * b[3]];
    var n = Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]) || 1;
    return [q[0] / n, q[1] / n, q[2] / n, q[3] / n];
  }
  function km(a, b) {
    var x = Math.pow(Math.sin((b.lat - a.lat) * RAD / 2), 2) + Math.cos(a.lat * RAD) * Math.cos(b.lat * RAD) * Math.pow(Math.sin((b.lon - a.lon) * RAD / 2), 2);
    return 2 * 6371.0088 * Math.asin(Math.min(1, Math.sqrt(x)));
  }

  /* ---------- anelli sulla sfera ---------- */
  /* [lat0, lon0, dlat, dlon, …] in centesimi di grado → vertici x, y, z uno dopo l'altro */
  function anello(interi, scala) {
    var n = interi.length / 2, v = new Float64Array(n * 3), la = 0, lo = 0;
    for (var i = 0; i < n; i++) {
      la += interi[2 * i]; lo += interi[2 * i + 1];
      var c = Math.cos(la / scala * RAD);
      v[3 * i] = c * Math.cos(lo / scala * RAD); v[3 * i + 1] = c * Math.sin(lo / scala * RAD); v[3 * i + 2] = Math.sin(la / scala * RAD);
    }
    return v;
  }
  /* quanti giri fa l'anello attorno al punto, visto da fuori della sfera: +1 dentro un anello antiorario, -1 dentro uno orario
     (o dentro il suo antipodo), 0 fuori. Si sommano gli angoli sotto cui il punto vede ogni lato. */
  function giro(p, v) {
    var n = v.length / 3, somma = 0, px = p[0], py = p[1], pz = p[2];
    var ax = v[3 * n - 3], ay = v[3 * n - 2], az = v[3 * n - 1];
    for (var i = 0; i < n; i++) {
      var bx = v[3 * i], by = v[3 * i + 1], bz = v[3 * i + 2];
      somma += Math.atan2(px * (ay * bz - az * by) + py * (az * bx - ax * bz) + pz * (ax * by - ay * bx),
        (ax * bx + ay * by + az * bz) - (ax * px + ay * py + az * pz) * (bx * px + by * py + bz * pz));
      ax = bx; ay = by; az = bz;
    }
    return Math.round(somma / (2 * Math.PI));
  }
  /* area con segno: positiva se l'anello gira in senso antiorario visto da fuori */
  function area(v) {
    var n = v.length / 3, tot = 0, ax = v[0], ay = v[1], az = v[2];
    for (var i = 1; i < n - 1; i++) {
      var bx = v[3 * i], by = v[3 * i + 1], bz = v[3 * i + 2], cx = v[3 * i + 3], cy = v[3 * i + 4], cz = v[3 * i + 5];
      tot += 2 * Math.atan2(ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx),
        1 + (ax * bx + ay * by + az * bz) + (bx * cx + by * cy + bz * cz) + (cx * ax + cy * ay + cz * az));
    }
    return tot;
  }
  /* un anello pronto per le domande «il punto è dentro?»: con la calotta che lo contiene, per scartare in fretta quelli lontani */
  function pronto(interi, scala, di) {
    var v = anello(interi, scala), n = v.length / 3, cx = 0, cy = 0, cz = 0, i;
    if (n < 3) return null;
    for (i = 0; i < n; i++) { cx += v[3 * i]; cy += v[3 * i + 1]; cz += v[3 * i + 2]; }
    var m = Math.sqrt(cx * cx + cy * cy + cz * cz) || 1; cx /= m; cy /= m; cz /= m;
    var cosr = 1;
    for (i = 0; i < n; i++) cosr = Math.min(cosr, cx * v[3 * i] + cy * v[3 * i + 1] + cz * v[3 * i + 2]);
    return { c: [cx, cy, cz], cosr: cosr - 1e-9, v: v, verso: area(v) > 0 ? 1 : -1, di: di };
  }
  /* in quali gruppi (poligoni) cade il punto: un punto dentro un buco conta due volte e si scarta */
  function dentro(anelli, p) {
    var conto = {}, fuori = [];
    for (var i = 0; i < anelli.length; i++) {
      var a = anelli[i];
      if (a.c[0] * p[0] + a.c[1] * p[1] + a.c[2] * p[2] < a.cosr) continue;
      if (giro(p, a.v) === a.verso) conto[a.di] = (conto[a.di] || 0) + 1;
    }
    for (var k in conto) if (conto[k] % 2 === 1) fuori.push(Number(k));
    return fuori;
  }

  /* ---------- il modello ---------- */
  function prepara(dati) {
    var m = { nome: dati.modello, eta: dati.eta, placche: dati.placche, poligoni: [], anelli: [] };
    dati.poligoni.forEach(function (p, i) {
      m.poligoni.push({ placca: p[0], da: p[1] });
      p[2].forEach(function (r) { var a = pronto(r, dati.scala, i); if (a) m.anelli.push(a); });
    });
    return m;
  }
  /* il poligono di un punto di oggi (-1 se nessuno: mare aperto che il modello non segue). I bordi sono semplificati di circa 1 km:
     se il punto cade in una fessura si guarda anche appena intorno. */
  var INTORNO = [[0, 0], [0.04, 0], [-0.04, 0], [0, 0.04], [0, -0.04]];
  function trova(m, lat, lon) {
    for (var k = 0; k < INTORNO.length; k++) {
      var d = dentro(m.anelli, vettore(lat + INTORNO[k][0], lon + INTORNO[k][1] / Math.max(0.2, Math.cos(lat * RAD))));
      if (d.length) return Math.min.apply(null, d);   // poligoni sovrapposti: vince il primo nell'ordine del file del modello, come in GPlates
    }
    return -1;
  }
  /* Dov'era il punto all'epoca numero i (posizione in m.eta).
     → { lat, lon, placca }  oppure  { perche: 'fuori' }   il modello non ha crosta lì
                             oppure  { perche: 'giovane', da }  quel pezzo di crosta è più giovane dell'epoca chiesta (o il modello non lo segue) */
  function muovi(m, lat, lon, i, poligono) {
    var k = poligono == null ? trova(m, lat, lon) : poligono;
    if (k < 0) return { perche: 'fuori' };
    var pol = m.poligoni[k], q = (m.placche[pol.placca] || [])[i];
    if (pol.da < m.eta[i] || !q) return { perche: 'giovane', da: pol.da, placca: pol.placca };
    var r = latLon(ruota(q, vettore(lat, lon)));
    return { lat: r.lat, lon: r.lon, placca: pol.placca };
  }
  /* tutte le epoche in una volta: il poligono si cerca una volta sola */
  function viaggio(m, lat, lon) {
    var k = trova(m, lat, lon);
    return m.eta.map(function (t, i) { return muovi(m, lat, lon, i, k); });
  }
  /* una tappa di passaggio fra due epoche (f da 0 a 1), solo per l'animazione */
  function passaggio(m, lat, lon, i, j, f, poligono) {
    var k = poligono == null ? trova(m, lat, lon) : poligono; if (k < 0) return null;
    var pol = m.poligoni[k], a = (m.placche[pol.placca] || [])[i], b = (m.placche[pol.placca] || [])[j];
    if (!a || !b || pol.da < m.eta[i] || pol.da < m.eta[j]) return null;
    return latLon(ruota(fra(a, b, f), vettore(lat, lon)));
  }
  /* il contrario: un punto toccato sul mondo antico (epoca i) → dove sta oggi quel pezzo di crosta. null se lì il modello non ha crosta. */
  function daAntico(m, lat, lon, i) {
    var p = vettore(lat, lon), visti = {};
    for (var k = 0; k < m.poligoni.length; k++) {
      var pl = m.poligoni[k].placca; if (visti[pl]) continue; visti[pl] = 1;
      var q = (m.placche[pl] || [])[i]; if (!q) continue;
      var oggi = latLon(ruota(alContrario(q), p)), d = dentro(m.anelli, vettore(oggi.lat, oggi.lon));
      if (!d.length) continue;
      var scelto = m.poligoni[Math.min.apply(null, d)];   // la stessa scelta di trova(): così andando di nuovo indietro si ricade nello stesso punto
      if (scelto.placca === pl && scelto.da >= m.eta[i]) return { lat: oggi.lat, lon: oggi.lon, placca: pl };
    }
    return null;
  }

  /* ---------- le coste di un'epoca (dati/antica/coste-<età>.json) ---------- */
  function linea(interi, scala, chiudi) {
    var fuori = [], la = 0, lo = 0;
    for (var i = 0; i < interi.length; i += 2) { la += interi[i]; lo += interi[i + 1]; fuori.push([lo / scala, la / scala]); }
    if (chiudi && fuori.length) fuori.push(fuori[0]);
    return fuori;
  }
  /* per la mappa: terre emerse, piattaforme (mari bassi) e i contorni di oggi spostati dal modello, come GeoJSON */
  function geojson(dati) {
    /* Un anello per la mappa piatta su cui lavora MapLibre. Tre casi:
       - tagliato lungo i 180° (le terre): si allunga di un soffio oltre il taglio, così le due metà si sovrappongono e non resta la fessura;
       - attraversa i 180° senza taglio: le longitudini continuano oltre 180 (la mappa lo sa disegnare);
       - gira tutto attorno a un polo (i mari bassi dell'Artico, l'Antartide): si chiude passando dal polo, altrimenti la mappa tirerebbe una riga lungo tutto il mondo. */
    function perLaMappa(interi) {
      var c = linea(interi, dati.scala, true), u = [], k, lon;
      for (k = 0; k < c.length; k++) {
        lon = c[k][0];
        /* due punti di fila sul polo: lì il dato fa già il giro lungo il bordo della mappa piatta, e va lasciato com'è */
        var sulPolo = k && Math.abs(c[k][1]) >= 89.98 && Math.abs(c[k - 1][1]) >= 89.98;
        if (k && !sulPolo) { lon += 360 * Math.round((u[k - 1][0] - c[k - 1][0]) / 360); while (lon - u[k - 1][0] > 180) lon -= 360; while (lon - u[k - 1][0] < -180) lon += 360; }
        u.push([lon, c[k][1]]);
      }
      var giroTotale = Math.round((u[u.length - 1][0] - u[0][0]) / 360);
      if (giroTotale) {
        var a = pronto(interi, dati.scala, 0), nord = a && giro([0, 0, 1], a.v) === a.verso, polo = nord ? 90 : -90;
        u.push([u[u.length - 1][0], polo], [u[0][0], polo], u[0]);
        return u;
      }
      var tagliato = false;
      for (k = 0; k < u.length; k++) if (Math.abs(c[k][0]) >= 179.98) { tagliato = true; break; }
      var min = Infinity, max = -Infinity; u.forEach(function (p) { if (p[0] < min) min = p[0]; if (p[0] > max) max = p[0]; });
      /* nei dati d'origine il taglio non è sempre dritto (allo stretto di Bering si ferma a 179,91°): per il solo disegno, ciò che sta a meno di 0,2° dal taglio va sul taglio */
      if (tagliato && min >= -180.001 && max <= 180.001) return u.map(function (p) { return p[0] >= 179.8 ? [180.03, p[1]] : p[0] <= -179.8 ? [-180.03, p[1]] : p; });
      return u;
    }
    function poligoni(l) {
      return { type: 'FeatureCollection', features: (l || []).map(function (p) {
        return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: p.map(function (r) { return perLaMappa(r); }) } };
      }) };
    }
    /* il bordo delle terre, senza i tagli lungo i 180° e ai poli: lì i poligoni sono solo divisi in due, non c'è nessuna costa */
    function bordi(l) {
      var linee = [];
      (l || []).forEach(function (p) { p.forEach(function (r) {
        var c = linea(r, dati.scala, true), pezzo = [];
        for (var k = 1; k < c.length; k++) {
          var a = c[k - 1], b = c[k], taglio = (Math.abs(a[0]) >= 179.98 && Math.abs(b[0]) >= 179.98) || (Math.abs(a[1]) >= 89.98 && Math.abs(b[1]) >= 89.98);
          if (taglio) { if (pezzo.length > 1) linee.push(pezzo); pezzo = []; } else { if (!pezzo.length) pezzo.push(a); pezzo.push(b); }
        }
        if (pezzo.length > 1) linee.push(pezzo);
      }); });
      return { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: linee } }] };
    }
    return { terra: poligoni(dati.terra), piattaforma: poligoni(dati.piattaforma), bordo: bordi(dati.terra),
      oggi: { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'MultiLineString', coordinates: (dati.oggi || []).map(function (r) { return linea(r, dati.scala, false); }) } }] } };
  }
  /* per la domanda «qui c'era terra o mare?» */
  function preparaCoste(dati) {
    function anelli(l) { var f = []; (l || []).forEach(function (p, i) { p.forEach(function (r) { var a = pronto(r, dati.scala, i); if (a) f.push(a); }); }); return f; }
    return { eta: dati.eta, terra: anelli(dati.terra), piattaforma: anelli(dati.piattaforma) };
  }
  /* 'terra' (emersa), 'basso' (mare poco profondo, sulla piattaforma di un continente) oppure 'mare' (oceano profondo), secondo le coste ricostruite */
  function terraOMare(coste, lat, lon) {
    var p = vettore(lat, lon);
    if (dentro(coste.terra, p).length) return 'terra';
    return dentro(coste.piattaforma, p).length ? 'basso' : 'mare';
  }

  return { vettore: vettore, latLon: latLon, ruota: ruota, fra: fra, km: km, giro: giro, area: area, anello: anello, prepara: prepara, trova: trova, muovi: muovi,
    viaggio: viaggio, passaggio: passaggio, daAntico: daAntico, geojson: geojson, preparaCoste: preparaCoste, terraOMare: terraOMare };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Placche;
