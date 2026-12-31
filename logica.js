/* Funzioni pure (senza pagina né mappa): provate da prove/prova_logica.mjs con Node. */
var Logica = (function () {
  /* «Città» → «citta»: la ricerca non bada ad accenti e maiuscole */
  function normale(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(); }

  /* ogni valore che viene dai dati passa da qui prima di entrare nella pagina */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* testo nella lingua scelta; se manca, il primo disponibile nell'ordine dell'atlante */
  var ORDINE = ['it', 'en', 'es', 'fr', 'ca'];
  function nellaLingua(campo, lingua) {
    if (!campo) return '';
    if (typeof campo === 'string') return campo;
    if (campo[lingua]) return campo[lingua];
    for (var i = 0; i < ORDINE.length; i++) if (campo[ORDINE[i]]) return campo[ORDINE[i]];
    return '';
  }

  /* cerca nel nome in tutte le lingue: prima chi comincia con la parola cercata, poi chi la contiene */
  function cerca(luoghi, testo) {
    var q = normale(testo);
    if (!q) return luoghi.slice();
    var inizio = [], dentro = [];
    luoghi.forEach(function (l) {
      var nomi = typeof l.nome === 'string' ? [l.nome] : Object.keys(l.nome || {}).map(function (k) { return l.nome[k]; });
      var migliore = -1;
      nomi.forEach(function (n) { var p = normale(n).indexOf(q); if (p === 0) migliore = 0; else if (p > 0 && migliore < 0) migliore = 1; });
      if (migliore === 0) inizio.push(l); else if (migliore === 1) dentro.push(l);
    });
    return inizio.concat(dentro);
  }

  /* distanza in km fra due punti sulla Terra */
  function distanza(lat1, lon1, lat2, lon2) {
    var r = Math.PI / 180, a = Math.sin((lat2 - lat1) * r / 2), b = Math.sin((lon2 - lon1) * r / 2);
    return 12742 * Math.asin(Math.sqrt(a * a + Math.cos(lat1 * r) * Math.cos(lat2 * r) * b * b));
  }

  /* numeri romani da 1 a 12: i gradi della scala Mercalli */
  function romano(n) { return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n] || String(n); }
  /* quante volte l'energia di un terremoto di magnitudo «base»: ogni grado in più vale circa 32 volte (10 alla 1,5; USGS). Due cifre che contano, non di più */
  function volteEnergia(mag, base) {
    var v = Math.pow(10, 1.5 * (mag - base)); if (!(v >= 1)) return null;
    var p = Math.pow(10, Math.max(0, Math.floor(Math.log(v) / Math.LN10 + 1e-9) - 1)); return Math.round(v / p) * p;
  }
  /* superficiale, intermedio o profondo, con le soglie dell'USGS (70 e 300 km) */
  function fasciaProfondita(km) { return km == null || !(km >= 0) ? null : km <= 70 ? 's' : km <= 300 ? 'i' : 'p'; }
  /* vettori sulla sfera: servono al confine più vicino e alla sezione in profondità */
  var GRADO = Math.PI / 180;
  function vett(la, lo) { return [Math.cos(la * GRADO) * Math.cos(lo * GRADO), Math.cos(la * GRADO) * Math.sin(lo * GRADO), Math.sin(la * GRADO)]; }
  function per(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function punto(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function arco(a, b) { return 6371 * Math.acos(Math.max(-1, Math.min(1, punto(a, b)))); }
  /* il tratto di confine fra placche più vicino a un punto: { km, tratto, qui: [lon, lat] del vertice del tratto più vicino al punto }.
     Si misura da ogni pezzetto di ogni linea, non dal vertice più vicino: a metà di un pezzetto lungo il vertice più vicino
     può essere quello di un'altra linea (un tratto di dorsale e la faglia corta che lo taglia), e si sbaglia sia i chilometri sia il tipo. */
  function confineVicino(lat, lon, confini) {
    var m = null, P = vett(lat, lon);
    (confini || []).forEach(function (x, i) {
      var c = x.c || [], A = null, B, j, d, dv, n, lungo, h, Q;
      for (j = 0; j < c.length; j++) {
        B = vett(c[j][1], c[j][0]);
        d = dv = arco(P, B);
        if (A) {
          n = per(A, B); lungo = Math.sqrt(punto(n, n));
          if (lungo > 1e-9) {
            n = [n[0] / lungo, n[1] / lungo, n[2] / lungo];
            /* il piede della perpendicolare cade dentro il pezzetto? Solo allora conta la distanza dalla linea */
            h = punto(P, n); Q = [P[0] - h * n[0], P[1] - h * n[1], P[2] - h * n[2]];
            if (punto(per(A, Q), n) >= 0 && punto(per(Q, B), n) >= 0) d = Math.min(d, 6371 * Math.abs(Math.asin(Math.max(-1, Math.min(1, h)))));
          }
        }
        if (!m || d < m.km) m = { km: d, i: i, j: j, dv: dv };
        A = B;
      }
    });
    if (!m) return null;
    /* il vertice più vicino fra i due capi del pezzetto vincente */
    var c = confini[m.i].c, j = m.j;
    if (j > 0 && arco(P, vett(c[j - 1][1], c[j - 1][0])) < m.dv) j--;
    return { km: m.km, tratto: confini[m.i], qui: c[j] };
  }
  /* La sezione in profondità: si taglia la Terra lungo una riga che attraversa il confine fra placche più vicino a «l», e si guardano di profilo
     i terremoti dell'atlante che stanno in una striscia attorno a quella riga (larga 2 × mezza km, lunga 2 × lungo km).
     «altri» sono i terremoti di fondo (dati/sismi_fondo.json: [lat, lon, profondità, magnitudo × 10]), che non sono luoghi dell'atlante: escono con piccolo: 1.
     Restituisce { punti: [{ x, y, m, id, piccolo }], qui: { x, y, tipo }, lati: [placca dove x è negativo, placca dove è positivo] o null, km, tratto }:
     x sono i chilometri dal confine (negativi da una parte, positivi dall'altra), y la profondità. null se non c'è un confine o la sua direzione non si capisce.
     La direzione del confine si prende dai punti della linea fra le stesse due placche entro 200 km: un pezzetto solo è troppo corto per dirla.
     Il lato dei terremoti più profondi va a destra, così la placca che scende scende sempre verso destra. */
  function sezione(l, confini, luoghi, altri, mezza, lungo) {
    var m = confineVicino(l.lat, l.lon, confini); if (!m) return null;
    mezza = mezza || 250; lungo = lungo || 1000;
    var Q = vett(m.qui[1], m.qui[0]), v = [], A = null, B = null, piu = 0;
    (confini || []).forEach(function (x) {
      if (x.p !== m.tratto.p) return;
      (x.c || []).forEach(function (p) { var V = vett(p[1], p[0]); if (arco(Q, V) <= 200) v.push(V); });
    });
    v.forEach(function (a, i) { for (var k = i + 1; k < v.length; k++) { var d = arco(a, v[k]); if (d > piu) { piu = d; A = a; B = v[k]; } } });
    if (piu < 30) return null;
    var n = per(A, B), lu = Math.sqrt(punto(n, n)); n = [n[0] / lu, n[1] / lu, n[2] / lu];
    var avanti = per(n, A);
    function dove(lat, lon) { var P = vett(lat, lon); return { x: 6371 * Math.asin(Math.max(-1, Math.min(1, punto(P, n)))), s: 6371 * Math.atan2(punto(avanti, P), punto(A, P)) }; }
    var io = dove(l.lat, l.lon), punti = [], voti = {}, due = String(m.tratto.p || '').split('-');
    (luoghi || []).forEach(function (e) {
      if (e.id === l.id || e.lat == null || Math.abs(e.lat - l.lat) > (mezza + lungo) / 111) return;
      if (distanza(l.lat, l.lon, e.lat, e.lon) > mezza + lungo) return;
      var d = dove(e.lat, e.lon); if (Math.abs(d.s - io.s) > mezza || Math.abs(d.x) > lungo) return;
      /* da che parte sta ogni placca: lo dicono i luoghi dell'atlante, che portano scritta la loro */
      if (due.indexOf(e.placca) >= 0 && Math.abs(d.x) > 15) { var k = e.placca + (d.x < 0 ? '-' : '+'); voti[k] = (voti[k] || 0) + 1; }
      if (e.tipo === 't' && e.prof != null && e.prof >= 0) punti.push({ x: d.x, y: e.prof, m: e.mag, id: e.id });
    });
    (altri || []).forEach(function (e) {
      if (Math.abs(e[0] - l.lat) > (mezza + lungo) / 111 || distanza(l.lat, l.lon, e[0], e[1]) > mezza + lungo) return;
      var d = dove(e[0], e[1]); if (Math.abs(d.s - io.s) > mezza || Math.abs(d.x) > lungo) return;
      punti.push({ x: d.x, y: e[2], m: e[3] / 10, piccolo: 1 });
    });
    var qui = { x: io.x, y: l.tipo === 't' && l.prof != null ? l.prof : null, tipo: l.tipo };
    var somma = 0, tutti = punti.concat(qui.y != null ? [qui] : []);
    tutti.forEach(function (p) { if (p.y > 70) somma += p.x; });
    /* senza terremoti profondi va a destra il lato che ne ha di più */
    if (!somma) tutti.forEach(function (p) { somma += p.x > 0 ? 1 : p.x < 0 ? -1 : 0; });
    if (somma < 0) { punti.forEach(function (p) { p.x = -p.x; }); qui.x = -qui.x; }
    var gira = somma < 0, lati = null;
    if (due.length === 2) {
      var conta = function (c, segno) { return voti[c + (gira ? (segno === '-' ? '+' : '-') : segno)] || 0; };
      var a = conta(due[0], '-') + conta(due[1], '+'), b = conta(due[1], '-') + conta(due[0], '+');
      if (a > b * 2 && a >= 2) lati = [due[0], due[1]]; else if (b > a * 2 && b >= 2) lati = [due[1], due[0]];
    }
    /* i piccoli sotto, i luoghi dell'atlante sopra, dal meno forte al più forte */
    punti.sort(function (p, q) { return (q.piccolo || 0) - (p.piccolo || 0) || (p.m || 0) - (q.m || 0); });
    return { punti: punti, qui: qui, lati: lati, km: m.km, tratto: m.tratto };
  }
  /* i luoghi dell'atlante intorno a un luogo, entro «raggio» km: i vulcani dal più vicino, i terremoti dal più forte; «quanti» per tipo */
  function intorno(l, luoghi, raggio, quanti) {
    var v = [], t = [];
    (luoghi || []).forEach(function (x) {
      if (x.id === l.id || x.lat == null || Math.abs(x.lat - l.lat) > raggio / 111) return;
      var d = distanza(l.lat, l.lon, x.lat, x.lon);
      if (d <= raggio) (x.tipo === 'v' ? v : t).push({ l: x, km: d });
    });
    v.sort(function (a, b) { return a.km - b.km; });
    t.sort(function (a, b) { return (b.l.mag || 0) - (a.l.mag || 0) || a.km - b.km; });
    return { vulcani: v.slice(0, quanti), terremoti: t.slice(0, quanti) };
  }

  /* i luoghi nello stesso identico punto (si aprono come elenco, non uno sopra l'altro) */
  function nelloStessoPunto(luoghi, l) {
    return luoghi.filter(function (x) { return x.lat === l.lat && x.lon === l.lon; });
  }

  /* lingua d'apertura: il link (?lingua=ca) vince, poi la scelta salvata, poi quella dell'icona sulla schermata Home (?avvio=ca,
     scritto in app.ca.webmanifest: su iPhone l'app installata ha una memoria separata da Safari), poi il dispositivo, poi l'italiano */
  function linguaIniziale(domanda, salvata, dispositivo) {
    var m = String(domanda || '').match(/[?&]lingua=([a-z]{2})(?:&|$)/);
    var a = String(domanda || '').match(/[?&]avvio=([a-z]{2})(?:&|$)/);
    return [m && m[1], salvata, a && a[1], String(dispositivo || '').slice(0, 2).toLowerCase(), 'it'].filter(function (l) { return ORDINE.indexOf(l) >= 0; })[0];
  }
  return { linguaIniziale: linguaIniziale, normale: normale, esc: esc, nellaLingua: nellaLingua, cerca: cerca, distanza: distanza, nelloStessoPunto: nelloStessoPunto, ORDINE: ORDINE,
    romano: romano, volteEnergia: volteEnergia, fasciaProfondita: fasciaProfondita, confineVicino: confineVicino, sezione: sezione, intorno: intorno };
})();
if (typeof module !== 'undefined') module.exports = Logica;
