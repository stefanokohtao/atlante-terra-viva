/* Atlante della Terra Viva: i continenti che si muovono sul globo della «Terra antica». Proprio di questo atlante.
   Prima (fino alla versione 30) a ogni epoca la mappa cambiava disegno di colpo: i continenti saltavano e non si capiva chi era chi.
   Qui le terre di oggi sono pezzi colorati, un colore per continente, e scivolano da un'epoca all'altra senza salti:
   ogni pezzo di crosta gira con la rotazione della sua placca, e il conto lo fa la scheda grafica a ogni fotogramma.

   Come funziona, in tre passi:
   1. due immagini del mondo di OGGI, larghe quanto tutta la Terra: «terra» (dove c'è terra emersa) e «chi» (a quale pezzo di crosta appartiene ogni punto);
   2. una rete di riquadri di 2 gradi che copre le terre: ogni riquadro sa a quali pezzi di crosta serve;
   3. a ogni fotogramma ogni pezzo si disegna ruotato con la rotazione della sua placca a quel momento.
   Le forme sono quelle di OGGI spostate dal modello (è il modo per riconoscerle); dove allora c'era mare il colore si vela d'azzurro.
   È un MODELLO, non una misura; fra un'epoca e l'altra il movimento è disegnato (la via più corta fra due rotazioni), non calcolato dal modello.

   Le funzioni pure (gruppoDi, srotola, riempi, mappaChi, rete) sono provate da prove/prova_continenti.mjs. */
var Continenti = (function () {
  'use strict';
  var RAD = Math.PI / 180;
  /* gli undici pezzi di terra che hanno un nome sul globo (stesso ordine di Antica.CONTINENTI), più «altro» per isole e fondali */
  var GRUPPI = ['Africa', 'Sud America', 'Nord America', 'Europa', 'Siberia', 'Cina', 'India', 'Australia', 'Antartide', 'Groenlandia', 'Arabia', 'altro'];
  /* colori chiari e diversi fra vicini di casa (Africa, Sud America e Nord America si toccano nella Pangea; Europa, Groenlandia e Nord America anche) */
  var COLORI = ['#e6b85c', '#8ccf8f', '#ef8f6f', '#c9a6ee', '#7fd0cf', '#ee9cc0', '#d2e07a', '#f5a95e', '#e8eef4', '#b9cbe0', '#c9a37c', '#a9a595'];
  var MARE_BASSO = '#3f78c0';

  /* Il continente di una placca. Nel modello PALEOMAP le centinaia del numero dicono il continente (1xx Nord America, 2xx Sud America,
     3xx Europa, 4xx Siberia e Asia del nord, 5xx India e Medio Oriente, 6xx Cina e Sud-est asiatico, 7xx Africa, 8xx Australia e Antartide, 9xx oceani).
     lat: la latitudine di oggi del centro del pezzo (serve a dividere l'Australia dall'Antartide). */
  function gruppoDi(placca, lat) {
    var c = Math.floor(placca / 100);
    if (placca === 102) return 9;
    if (c === 1) return 2;
    if (c === 2) return 1;
    if (c === 3) return 3;
    if (c === 4) return 4;
    if (c === 5) return placca === 501 ? 6 : 10;
    if (c === 6) return 5;
    if (c === 7) return 0;
    if (c === 8) return lat < -60 ? 8 : 7;
    return 11;
  }

  function punti(interi, scala) {
    var f = [], la = 0, lo = 0;
    for (var k = 0; k < interi.length; k += 2) { la += interi[k]; lo += interi[k + 1]; f.push([lo / scala, la / scala]); }
    return f;
  }
  /* Un anello della sfera steso sulla carta piatta (longitudine, latitudine): le longitudini continuano oltre i 180° invece di saltare,
     e un anello che gira attorno a un polo si chiude passando dal polo. polo: +1 nord, -1 sud, 0 nessuno (lo dice chi chiama, che ha la sfera). */
  function srotola(p, polo) {
    var u = [[p[0][0], p[0][1]]], k, lon;
    for (k = 1; k < p.length; k++) {
      lon = p[k][0]; var prima = u[k - 1][0];
      while (lon - prima > 180) lon -= 360;
      while (lon - prima < -180) lon += 360;
      u.push([lon, p[k][1]]);
    }
    var fine = u[0][0], ultimo = u[u.length - 1][0];
    while (fine - ultimo > 180) fine -= 360;
    while (fine - ultimo < -180) fine += 360;
    if (Math.round((fine - u[0][0]) / 360) !== 0 && polo) u.push([fine, u[0][1]], [fine, 90 * polo], [u[0][0], 90 * polo]);
    return u;
  }
  /* Riempie gli anelli (già srotolati) di UN poligono in una griglia larga W e alta H che copre tutta la Terra (pari-dispari: i buchi restano buchi).
     scrivi(riga, da, a): colonne da «da» ad «a» comprese, che possono uscire da 0…W-1 (chi scrive le riporta dentro). */
  function riempi(anelli, W, H, scrivi) {
    var righe = [];
    anelli.forEach(function (u) {
      for (var k = 0; k < u.length; k++) {
        var a = u[k], b = u[(k + 1) % u.length];
        var ya = (90 - a[1]) / 180 * H, yb = (90 - b[1]) / 180 * H, xa = (a[0] + 180) / 360 * W, xb = (b[0] + 180) / 360 * W, t;
        if (ya === yb) continue;
        if (ya > yb) { t = ya; ya = yb; yb = t; t = xa; xa = xb; xb = t; }
        var r0 = Math.max(0, Math.ceil(ya - 0.5)), r1 = Math.min(H - 1, Math.ceil(yb - 0.5) - 1);
        for (var r = r0; r <= r1; r++) (righe[r] || (righe[r] = [])).push(xa + (r + 0.5 - ya) * (xb - xa) / (yb - ya));
      }
    });
    righe.forEach(function (xs, r) {
      xs.sort(function (a, b) { return a - b; });
      for (var j = 0; j + 1 < xs.length; j += 2) { var x0 = Math.ceil(xs[j] - 0.5), x1 = Math.ceil(xs[j + 1] - 0.5) - 1; if (x1 >= x0) scrivi(r, x0, x1); }
    });
  }
  /* L'immagine «chi»: per ogni punto della Terra di oggi, il numero del pezzo di crosta (0 = nessuno).
     Un pezzo è una coppia (placca, età da cui esiste): tutti i poligoni con la stessa coppia si muovono insieme.
     Dove due poligoni si sovrappongono vince il primo del file del modello, come in placche.js e in GPlates. */
  function mappaChi(dati, W, H, P) {
    var chi = new Uint16Array(W * H), pezzi = [null], indice = {}, diPoligono = [];
    dati.poligoni.forEach(function (pol) {
      var chiave = pol[0] + '/' + pol[1];
      if (!indice[chiave]) { indice[chiave] = pezzi.length; pezzi.push({ placca: pol[0], da: pol[1], lat: 0, peso: 0 }); }
      diPoligono.push(indice[chiave]);
    });
    for (var n = dati.poligoni.length - 1; n >= 0; n--) {
      var id = diPoligono[n], pz = pezzi[id];
      var anelli = dati.poligoni[n][2].map(function (interi) {
        var p = punti(interi, dati.scala), v = P.anello(interi, dati.scala), verso = P.area(v) > 0 ? 1 : -1;
        var polo = P.giro([0, 0, 1], v) === verso ? 1 : (P.giro([0, 0, -1], v) === verso ? -1 : 0);
        p.forEach(function (q) { pz.lat += q[1]; pz.peso++; });
        return srotola(p, polo);
      });
      riempi(anelli, W, H, function (r, x0, x1) {
        var base = r * W;
        if (x1 - x0 + 1 >= W) { for (var x = 0; x < W; x++) chi[base + x] = id; return; }
        for (var c = x0; c <= x1; c++) chi[base + ((c % W) + W) % W] = id;
      });
    }
    pezzi.forEach(function (p) { if (p) { p.lat = p.peso ? p.lat / p.peso : 0; p.gruppo = gruppoDi(p.placca, p.lat); } });
    return { chi: chi, pezzi: pezzi };
  }
  /* Fra un poligono e l'altro il modello lascia fessure sottili: una terra che ci cade dentro prende il pezzo del vicino, se no sul globo resterebbe una crepa. */
  function chiudiFessure(chi, terra, W, H) {
    var da = [], k;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      k = y * W + x; if (chi[k] || !terra[k]) continue;
      var trovato = 0;
      for (var r = 1; r <= 3 && !trovato; r++) for (var dy = -r; dy <= r && !trovato; dy++) for (var dx = -r; dx <= r; dx++) {
        var yy = y + dy; if (yy < 0 || yy >= H) continue;
        var v = chi[yy * W + ((x + dx) % W + W) % W]; if (v) { trovato = v; break; }
      }
      if (trovato) da.push(k, trovato);
    }
    for (k = 0; k < da.length; k += 2) chi[da[k]] = da[k + 1];
    return da.length / 2;
  }
  /* La rete: riquadri di «passo» gradi sulla Terra di oggi. Per ogni riquadro con terra, un riquadro per ogni pezzo di crosta che ci passa.
     → { vertici: Float32Array [x, y, z, u, v, …] (sei vertici per riquadro), tratti: { pezzo: [primo vertice, quanti] } } */
  function rete(chi, terra, W, H, passo) {
    var nx = Math.round(360 / passo), ny = Math.round(180 / passo), cw = W / nx, ch = H / ny, perPezzo = {}, quanti = 0;
    for (var cy = 0; cy < ny; cy++) for (var cx = 0; cx < nx; cx++) {
      var x0 = Math.floor(cx * cw) - 1, x1 = Math.ceil((cx + 1) * cw), y0 = Math.max(0, Math.floor(cy * ch) - 1), y1 = Math.min(H - 1, Math.ceil((cy + 1) * ch));
      var c = false, visti = {}, x, y, k;
      for (y = y0; y <= y1 && !c; y++) for (x = x0; x <= x1; x++) if (terra[y * W + ((x % W) + W) % W]) { c = true; break; }
      if (!c) continue;
      for (y = y0; y <= y1; y++) for (x = x0; x <= x1; x++) { k = chi[y * W + ((x % W) + W) % W]; if (k && !visti[k]) { visti[k] = 1; (perPezzo[k] || (perPezzo[k] = [])).push(cx, cy); quanti++; } }
    }
    var v = new Float32Array(quanti * 30), tratti = {}, o = 0;
    function vertice(lon, lat) {
      var cl = Math.cos(lat * RAD);
      v[o++] = cl * Math.cos(lon * RAD); v[o++] = cl * Math.sin(lon * RAD); v[o++] = Math.sin(lat * RAD); v[o++] = (lon + 180) / 360; v[o++] = (90 - lat) / 180;
    }
    Object.keys(perPezzo).forEach(function (id) {
      var l = perPezzo[id]; tratti[id] = [o / 5, l.length / 2 * 6];
      for (var j = 0; j < l.length; j += 2) {
        var a = -180 + l[j] * passo, b = a + passo, n = 90 - l[j + 1] * passo, s = n - passo;
        vertice(a, n); vertice(a, s); vertice(b, n); vertice(b, n); vertice(a, s); vertice(b, s);
      }
    });
    return { vertici: v, tratti: tratti, riquadri: quanti };
  }

  function rgb(esa) { return [parseInt(esa.slice(1, 3), 16) / 255, parseInt(esa.slice(3, 5), 16) / 255, parseInt(esa.slice(5, 7), 16) / 255]; }
  function matrice(q) {
    var w = q[0], x = q[1], y = q[2], z = q[3];
    return [1 - 2 * (y * y + z * z), 2 * (x * y + w * z), 2 * (x * z - w * y), 2 * (x * y - w * z), 1 - 2 * (x * x + z * z), 2 * (y * z + w * x), 2 * (x * z + w * y), 2 * (y * z - w * x), 1 - 2 * (x * x + y * y)];
  }

  /* ---------- dal browser in giù: tela, immagini, scheda grafica ---------- */
  /* disegna poligoni GeoJSON (anelli già stesi sulla carta piatta, come li dà Placche.geojson) in una tela larga quanto la Terra; → la trasparenza, un byte per punto */
  function tela(geo, W, H) {
    var c = document.createElement('canvas'); c.width = W; c.height = H;
    var x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff';
    (geo.features || []).forEach(function (f) {
      [-360, 0, 360].forEach(function (giro) {
        x.beginPath();
        f.geometry.coordinates.forEach(function (anello) {
          anello.forEach(function (p, k) { var px = (p[0] + giro + 180) / 360 * W, py = (90 - p[1]) / 180 * H; if (k) x.lineTo(px, py); else x.moveTo(px, py); });
          x.closePath();
        });
        x.fill('evenodd');
      });
    });
    var d = x.getImageData(0, 0, W, H).data, a = new Uint8Array(W * H);
    for (var k = 0; k < a.length; k++) a[k] = d[4 * k + 3];
    c.width = c.height = 0;
    return a;
  }

  var VS = 'attribute vec3 a_pos; attribute vec2 a_uv; uniform mat3 u_rot; uniform mat4 u_matrice; uniform vec4 u_taglio; varying vec2 v_uv; varying vec3 v_p;\n' +
    'void main() { vec3 p = u_rot * a_pos; v_uv = a_uv; v_p = p;\n' +
    /* MapLibre conta la sfera con y verso il polo nord e z verso il meridiano zero */
    '  vec3 m = vec3(p.y, p.z, p.x); gl_Position = u_matrice * vec4(m, 1.0);\n' +
    /* ciò che sta dietro il globo esce dal disegno (lo stesso conto che fa MapLibre per i suoi strati) */
    '  gl_Position.z = (1.0 - (dot(m, u_taglio.xyz) + u_taglio.w)) * gl_Position.w; }';
  var FS = 'uniform sampler2D u_terra; uniform sampler2D u_chi; uniform sampler2D u_allora; uniform vec2 u_id; uniform vec3 u_colore; uniform vec3 u_mare; uniform float u_opaco; uniform float u_dettaglio;\n' +
    'varying vec2 v_uv; varying vec3 v_p;\n' +
    'void main() {\n' +
    '  vec2 chi = texture2D(u_chi, v_uv).ra; if (abs(chi.x - u_id.x) > 0.002 || abs(chi.y - u_id.y) > 0.002) discard;\n' +
    '  float t = texture2D(u_terra, v_uv).r;\n' +
    '  float w = clamp(LARGO(t) * 0.75, 0.02, 0.45);\n' +
    '  float a = smoothstep(0.5 - w, 0.5 + w, t); if (a < 0.004) discard;\n' +
    '  vec3 c = u_colore;\n' +
    '  if (u_dettaglio > 0.001) {\n' +
    '    vec3 p = normalize(v_p); vec2 q = vec2(atan(p.y, p.x) / 6.28318530718 + 0.5, 0.5 - asin(clamp(p.z, -1.0, 1.0)) / 3.14159265359);\n' +
    '    float emersa = smoothstep(0.35, 0.65, texture2D(u_allora, q).r);\n' +
    '    c = mix(c, mix(u_colore, u_mare, 0.6), (1.0 - emersa) * u_dettaglio);\n' +
    '  }\n' +
    /* un filo più scuro lungo la costa: stacca la terra dal mare e un continente dall'altro */
    '  c *= mix(0.62, 1.0, smoothstep(0.5, 0.5 + 3.5 * w, t));\n' +
    '  a *= u_opaco; ESCE = vec4(c * a, a);\n' +
    '}';

  /* opzioni: { dati (placche-paleomap.json com'è), modello (Placche.prepara), terra (GeoJSON delle terre di oggi), eta: [0, 20, …], P: Placche, id, quando() (per ridisegnare) } */
  function crea(o) {
    var P = o.P, ETA = o.eta, stato = { pos: 0, dettaglio: 0, pronto: false, guasto: null };
    var gl = null, prog = null, vao = null, estVao = null, buffer = null, tex = {}, luoghi = {}, mappa = null, pezzi = null, tratti = null, allora = null, alloraNuova = false;
    var W = 4096, H = 2048, ALLORA_W = 2048, ALLORA_H = 1024, immagini = null;

    function prepara(maxTex) {
      /* sui telefoni l'immagine è la metà: il globo è piccolo e la memoria poca */
      var piccolo = Math.min(screen.width || 9999, screen.height || 9999) < 700 || (navigator.deviceMemory && navigator.deviceMemory < 4);
      if (piccolo || maxTex < 4096) { W = 2048; H = 1024; }
      var terra = tela(o.terra, W, H), m = mappaChi(o.dati, W, H, P);
      chiudiFessure(m.chi, terra, W, H);
      var r = rete(m.chi, terra, W, H, 2);
      /* «chi» diventa due byte per punto */
      var due = new Uint8Array(W * H * 2);
      for (var k = 0; k < m.chi.length; k++) { due[2 * k] = m.chi[k] & 255; due[2 * k + 1] = m.chi[k] >> 8; }
      pezzi = m.pezzi; tratti = r.tratti;
      immagini = { terra: terra, chi: due, vertici: r.vertici };
    }
    function shader(tipo, testo) {
      var s = gl.createShader(tipo); gl.shaderSource(s, testo); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader: ' + gl.getShaderInfoLog(s));
      return s;
    }
    function immagine(nome, w, h, formato, dati, sfuma) {
      var t = tex[nome] || (tex[nome] = gl.createTexture());
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, formato, w, h, 0, formato, gl.UNSIGNED_BYTE, dati);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, sfuma ? gl.LINEAR : gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, sfuma === 'scala' ? gl.LINEAR_MIPMAP_LINEAR : (sfuma ? gl.LINEAR : gl.NEAREST));
      if (sfuma === 'scala') gl.generateMipmap(gl.TEXTURE_2D);
    }
    function accendi() {
      var due = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
      var derivate = due || !!gl.getExtension('OES_standard_derivatives');
      if (!immagini) prepara(gl.getParameter(gl.MAX_TEXTURE_SIZE));
      var vs = (due ? '#version 300 es\n#define attribute in\n#define varying out\n' : '') + VS;
      var fs = (due ? '#version 300 es\nprecision highp float;\n#define varying in\n#define texture2D texture\nout vec4 esce;\n#define ESCE esce\n'
        : (derivate ? '#extension GL_OES_standard_derivatives : enable\n' : '') + 'precision highp float;\n#define ESCE gl_FragColor\n') +
        (derivate ? '#define LARGO(x) fwidth(x)\n' : '#define LARGO(x) 0.12\n') + FS;
      prog = gl.createProgram(); gl.attachShader(prog, shader(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fs));
      gl.bindAttribLocation(prog, 0, 'a_pos'); gl.bindAttribLocation(prog, 1, 'a_uv'); gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('programma: ' + gl.getProgramInfoLog(prog));
      ['u_rot', 'u_matrice', 'u_taglio', 'u_terra', 'u_chi', 'u_allora', 'u_id', 'u_colore', 'u_mare', 'u_opaco', 'u_dettaglio'].forEach(function (n) { luoghi[n] = gl.getUniformLocation(prog, n); });
      estVao = due ? null : gl.getExtension('OES_vertex_array_object');
      vao = due ? gl.createVertexArray() : (estVao ? estVao.createVertexArrayOES() : null);
      if (due) gl.bindVertexArray(vao); else if (estVao) estVao.bindVertexArrayOES(vao);
      buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, immagini.vertici, gl.STATIC_DRAW);
      punta();
      if (due) gl.bindVertexArray(null); else if (estVao) estVao.bindVertexArrayOES(null);
      immagine('terra', W, H, gl.LUMINANCE, immagini.terra, 'scala');
      immagine('chi', W, H, gl.LUMINANCE_ALPHA, immagini.chi, false);
      immagine('allora', 4, 2, gl.LUMINANCE, new Uint8Array([255, 255, 255, 255, 255, 255, 255, 255]), true);
      immagini = null; stato.pronto = true;
    }
    function punta() {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    }
    /* la rotazione di una placca alla posizione «pos» della barra del tempo (0 = oggi, 1 = la prima epoca, 1,5 = a metà fra la prima e la seconda) */
    function rotazione(placca, a, b, f) {
      var r = o.dati.placche[placca]; if (!r || !r[a]) return null;
      if (f <= 0 || !r[b]) return f <= 0 ? r[a] : null;
      return P.fra(r[a], r[b], f);
    }
    function disegna(args) {
      var dp = args && args.defaultProjectionData; if (!dp || !stato.pronto) return;
      var due = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
      if (alloraNuova) { alloraNuova = false; if (allora) immagine('allora', ALLORA_W, ALLORA_H, gl.LUMINANCE, allora, true); allora = null; }
      gl.useProgram(prog);
      if (due) gl.bindVertexArray(vao); else if (estVao) estVao.bindVertexArrayOES(vao); else punta();
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.STENCIL_TEST); gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.colorMask(true, true, true, true);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniformMatrix4fv(luoghi.u_matrice, false, dp.mainMatrix); gl.uniform4fv(luoghi.u_taglio, dp.clippingPlane);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.terra); gl.uniform1i(luoghi.u_terra, 0);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.chi); gl.uniform1i(luoghi.u_chi, 1);
      gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tex.allora); gl.uniform1i(luoghi.u_allora, 2);
      gl.uniform3fv(luoghi.u_mare, rgb(MARE_BASSO)); gl.uniform1f(luoghi.u_dettaglio, stato.dettaglio);
      var pos = Math.max(0, Math.min(ETA.length - 1, stato.pos)), a = Math.min(ETA.length - 1, Math.floor(pos)), b = Math.min(ETA.length - 1, a + 1), f = pos - a;
      var anni = ETA[a] + (ETA[b] - ETA[a]) * f, fermo = f < 1e-6, fatte = {};
      for (var id = 1; id < pezzi.length; id++) {
        var t = tratti[id], pz = pezzi[id]; if (!t) continue;
        /* un pezzo di crosta più giovane dell'epoca non c'era: sparisce (sfumando, mentre il tempo scorre) */
        var opaco = pz.da >= anni ? 1 : (fermo ? 0 : Math.max(0, 1 - (anni - pz.da) / 1.5)); if (opaco <= 0) continue;
        var m = fatte[pz.placca]; if (m === undefined) { var q = rotazione(pz.placca, a, b, f); m = fatte[pz.placca] = q ? matrice(q) : null; }
        if (!m) continue;
        gl.uniformMatrix3fv(luoghi.u_rot, false, m); gl.uniform2f(luoghi.u_id, (id & 255) / 255, (id >> 8) / 255);
        gl.uniform3fv(luoghi.u_colore, rgb(COLORI[pz.gruppo])); gl.uniform1f(luoghi.u_opaco, opaco);
        gl.drawArrays(gl.TRIANGLES, t[0], t[1]);
      }
      if (due) gl.bindVertexArray(null); else if (estVao) estVao.bindVertexArrayOES(null);
      gl.activeTexture(gl.TEXTURE0);
    }
    var strato = {
      id: o.id, type: 'custom', renderingMode: '2d',
      onAdd: function (m, g) { mappa = m; gl = g; try { accendi(); } catch (e) { stato.guasto = e; stato.pronto = false; if (window.console) console.warn('continenti:', e && e.message || e); } },
      render: function (g, args) { if (stato.pronto) { try { disegna(args); } catch (e) { stato.guasto = e; stato.pronto = false; } } },
      onRemove: function () { stato.pronto = false; }
    };
    function ridisegna() { if (mappa && stato.pronto) mappa.triggerRepaint(); }
    return {
      strato: strato, stato: stato,
      /* prepara le immagini prima di aggiungere lo strato (è il lavoro lungo: si può fare mentre la pagina fa altro) */
      prepara: function (maxTex) { if (!immagini && !stato.pronto) prepara(maxTex || 4096); },
      tempo: function (pos) { stato.pos = pos; ridisegna(); },
      /* le terre emerse dell'epoca (GeoJSON, nelle coordinate di allora): fuori da quelle il colore si vela. null: niente velo */
      allora: function (geo) { allora = geo ? tela(geo, ALLORA_W, ALLORA_H) : null; alloraNuova = !!geo; if (!geo) stato.dettaglio = 0; ridisegna(); },
      dettaglio: function (v) { stato.dettaglio = Math.max(0, Math.min(1, v)); ridisegna(); },
      pezzi: function () { return pezzi; }
    };
  }

  return { GRUPPI: GRUPPI, COLORI: COLORI, MARE_BASSO: MARE_BASSO, gruppoDi: gruppoDi, punti: punti, srotola: srotola, riempi: riempi, mappaChi: mappaChi, chiudiFessure: chiudiFessure, rete: rete, matrice: matrice, crea: crea };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = Continenti;
