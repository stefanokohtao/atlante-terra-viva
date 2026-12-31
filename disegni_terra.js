/* I disegni dell'Atlante della Terra Viva: file proprio (29/12/2026).
   Quattro cose: i tipi di vulcano, i tipi di confine fra placche, la sezione in profondità, il grafico della latitudine antica.
   Sono funzioni pure che restituiscono un disegno SVG: nessun file da scaricare, funzionano senza rete; le prova prove/prova_disegni_terra.mjs.
   I disegni dei tipi sono schemi fatti con l'intelligenza artificiale a partire dalle stesse pagine da cui vengono le spiegazioni
   (glossario dei vulcani e «This Dynamic Earth» dell'USGS): non sono in scala e la scheda lo dice. Un tipo senza spiegazione letta non ha disegno.
   La sezione e il grafico disegnano solo numeri dei dati: i punti sono terremoti dell'atlante, la curva è il calcolo di placche.js.
   Tutti i testi sono in TESTI (prove/prova_lingue.py li cerca lì) e tradotti in lingue.js. */
var DisegniTerra = (function () {
  var TESTI = ['Disegno schematico, non in scala, fatto con l\'intelligenza artificiale.', 'magma', 'mare', 'ghiaccio', 'crosta nuova', 'fossa', 'montagne', 'mantello', 'gas', 'lava', 'acqua', 'visto dall\'alto',
    'confine', 'km dal confine', 'profondità (km)', 'milioni di anni fa', 'oggi', 'Equatore'];
  var C = { terra: '#a8926a', cono: '#8a7052', scura: '#4b3f2d', oceano: '#6f8196', mantello: '#63301f', magma: '#ff7a3d', mare: '#3d78b8', ghiaccio: '#e3f0f6', fumo: '#d8d2c4',
    riga: '#1d1a14', testo: '#f5eedd', tenue: '#b9ad92', oro: '#e8c873', viola: '#b48cf2', vulcano: '#ff6a3d' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n1(x) { return Math.round(x * 10) / 10; }
  function svg(w, h, etichetta, dentro) {
    return '<svg class="disegno-svg" viewBox="0 0 ' + w + ' ' + h + '" font-size="10" role="img" aria-label="' + esc(etichetta) + '" xmlns="http://www.w3.org/2000/svg">' + dentro + '</svg>';
  }
  /* una scritta dentro il disegno: chiara di base, scura sopra i colori chiari */
  function scritta(x, y, t, opz) {
    opz = opz || {};
    /* la scritta cresce con il testo della pagina («Aa», lo zoom del testo del telefono) fino a una volta e mezza: di più non ci sta nel disegno.
       «em» qui è la grandezza scritta sul disegno intero (10): così il tetto non ha bisogno di una misura fissa */
    var g = opz.grande || 10, cresce = 'font-size:min(' + (g / 16) + 'rem,' + (g * 0.15).toFixed(3) + 'em)';
    /* «alto»: y è il bordo di sopra della scritta, che crescendo scende (vicino al bordo del disegno, o sopra un'altra riga di scritte) */
    return '<text x="' + x + '" y="' + y + '"' + (opz.alto ? ' dy=".9em"' : '') + ' font-size="' + g + '" style="' + cresce + '" font-family="inherit" text-anchor="' + (opz.ancora || 'start') + '" fill="' + (opz.colore || C.testo) + '"' +
      (opz.alone === false ? '' : ' paint-order="stroke" stroke="' + (opz.bordo || 'rgba(29,26,20,.75)') + '" stroke-width="2.4" stroke-linejoin="round"') + (opz.gira ? ' transform="rotate(' + opz.gira + ' ' + x + ' ' + y + ')"' : '') + '>' + esc(t) + '</text>';
  }
  /* una freccia da un punto a un altro, con la punta */
  function freccia(x1, y1, x2, y2, colore) {
    var a = Math.atan2(y2 - y1, x2 - x1), p = function (d, s) { return n1(x2 - d * Math.cos(a) + s * Math.sin(a)) + ',' + n1(y2 - d * Math.sin(a) - s * Math.cos(a)); };
    return '<path d="M' + x1 + ',' + y1 + ' L' + n1(x2 - 5 * Math.cos(a)) + ',' + n1(y2 - 5 * Math.sin(a)) + '" stroke="' + (colore || C.testo) + '" stroke-width="2.4" stroke-linecap="round" fill="none"/>' +
      '<path d="M' + x2 + ',' + y2 + ' L' + p(8, 4.5) + ' L' + p(8, -4.5) + ' Z" fill="' + (colore || C.testo) + '"/>';
  }
  function forma(d, colore, altro) { return '<path d="' + d + '" fill="' + colore + '" stroke="' + C.riga + '" stroke-width="1.1" stroke-linejoin="round"' + (altro || '') + '/>'; }
  function suolo() { return '<rect x="0" y="100" width="320" height="32" fill="' + C.scura + '"/>'; }
  /* il magma che sale da sotto fino alla bocca */
  function condotto(x, cima, largo) { return '<path d="M' + (x - largo) + ',132 L' + (x - 2) + ',' + cima + ' L' + (x + 2) + ',' + cima + ' L' + (x + largo) + ',132 Z" fill="' + C.magma + '"/>'; }

  /* ---------- i tipi di vulcano (sigle di FORME in scheda_terra.js); «t» traduce le scritte ---------- */
  var VULCANI = {
    s: function () {
      return suolo() + forma('M36,100 C98,97 136,62 151,24 L169,24 C184,62 222,97 284,100 Z', C.terra) +
        '<path d="M70,97 C112,91 140,64 153,36 M250,97 C208,91 180,64 167,36 M100,98 C126,92 146,72 156,50 M220,98 C194,92 174,72 164,50" fill="none" stroke="' + C.cono + '" stroke-width="1.1"/>' +
        condotto(160, 26, 5) + '<path d="M160,24 C148,16 152,5 164,8 C177,1 187,13 176,19 C171,24 165,24 160,24 Z" fill="' + C.fumo + '" opacity=".85"/>';
    },
    sc: function (t) {
      return suolo() + forma('M12,100 C80,88 124,76 160,74 C196,76 240,88 308,100 Z', C.terra) + condotto(160, 75, 5) +
        '<path d="M160,75 C180,78 206,84 240,93 M160,75 C144,78 124,82 100,89" fill="none" stroke="' + C.magma + '" stroke-width="2.6" stroke-linecap="round"/>' + scritta(246, 86, t('lava'));
    },
    ca: function (t) {
      return suolo() + '<path d="M100,66 C130,38 190,38 220,66" fill="none" stroke="' + C.testo + '" stroke-width="1.2" stroke-dasharray="3 3" opacity=".55"/>' +
        forma('M12,100 L78,80 L100,66 L112,90 L208,90 L220,66 L242,80 L308,100 Z', C.terra) + '<path d="M109,84 L211,84 L208,90 L112,90 Z" fill="' + C.mare + '"/>' +
        '<ellipse cx="160" cy="118" rx="48" ry="9" fill="' + C.magma + '"/>' + scritta(160, 121, t('magma'), { ancora: 'middle', colore: C.riga, alone: false });
    },
    cp: function () {
      var sassi = [[118, 86], [132, 74], [146, 66], [176, 68], [190, 78], [204, 90], [160, 80], [140, 90], [182, 92], [166, 94]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.2" fill="' + C.scura + '"/>'; }).join('');
      var volo = [[146, 34], [158, 22], [171, 30], [136, 46], [184, 44], [164, 40]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.4" fill="' + C.magma + '"/>'; }).join('');
      return suolo() + forma('M92,100 L140,54 Q160,68 180,54 L228,100 Z', C.cono) + sassi + condotto(160, 62, 4) + volo;
    },
    dl: function () {
      return suolo() + condotto(160, 96, 10) + forma('M102,100 C96,70 120,46 160,46 C200,46 224,70 218,100 Z', '#948a78') +
        '<path d="M124,66 L138,78 L130,92 M160,50 L156,70 L170,84 M192,64 L182,78 L194,92 M142,56 L150,64" fill="none" stroke="' + C.scura + '" stroke-width="1.3"/>' +
        '<ellipse cx="160" cy="96" rx="16" ry="5" fill="' + C.magma + '" opacity=".9"/>';
    },
    fe: function (t) {
      var fontane = [[84, 107], [118, 99], [152, 92], [190, 83], [232, 74]].map(function (p) {
        return '<path d="M' + p[0] + ',' + p[1] + ' q-6,-13 0,-24 q6,11 0,24 Z" fill="' + C.magma + '"/>'; }).join('');
      return forma('M10,118 L110,64 L310,64 L210,118 Z', C.terra) + '<path d="M10,118 L210,118 L210,131 L10,131 Z" fill="' + C.scura + '"/><path d="M210,118 L310,64 L310,77 L210,131 Z" fill="#3e3425"/>' +
        '<path d="M70,110 L112,100 L150,93 L196,82 L250,70 L262,76 L204,90 L156,101 L120,108 L84,116 Z" fill="' + C.magma + '" opacity=".45"/>' +
        '<path d="M70,110 L112,100 L150,93 L196,82 L250,70" fill="none" stroke="' + C.magma + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' + fontane + scritta(258, 94, t('lava'));
    },
    ma: function (t) {
      return '<path d="M0,100 L96,98 L116,89 L128,97 Q160,124 192,97 L204,89 L224,98 L320,100 L320,132 L0,132 Z" fill="' + C.scura + '"/>' +
        '<path d="M0,100 L96,98 L116,89 L128,97 Q160,124 192,97 L204,89 L224,98 L320,100" fill="none" stroke="' + C.terra + '" stroke-width="3" stroke-linejoin="round"/>' +
        '<path d="M133,101 Q160,120 187,101 Z" fill="' + C.mare + '"/><path d="M152,132 L157,118 L163,118 L168,132 Z" fill="' + C.magma + '" opacity=".85"/>' + scritta(160, 84, t('acqua'), { ancora: 'middle' });
    },
    sm: function (t) {
      return '<rect x="0" y="34" width="320" height="66" fill="' + C.mare + '" opacity=".6"/><path d="M0,34 q10,-4 20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0 t20,0" fill="none" stroke="#cfe6ff" stroke-width="1.4"/>' +
        suolo() + forma('M70,100 C118,96 142,78 154,58 L166,58 C178,78 202,96 250,100 Z', C.terra) + condotto(160, 60, 5) +
        '<circle cx="158" cy="50" r="2.2" fill="#cfe6ff"/><circle cx="165" cy="44" r="1.7" fill="#cfe6ff"/><circle cx="160" cy="39" r="1.3" fill="#cfe6ff"/>' + scritta(20, 54, t('mare'));
    },
    sg: function (t) {
      return suolo() + '<path d="M0,100 L0,52 C60,44 100,40 160,40 C220,40 260,44 320,52 L320,100 Z" fill="' + C.ghiaccio + '" opacity=".92"/>' +
        '<ellipse cx="160" cy="68" rx="20" ry="9" fill="' + C.mare + '" opacity=".75"/>' + forma('M84,100 C124,96 146,84 155,70 L165,70 C174,84 196,96 236,100 Z', C.terra) + condotto(160, 72, 5) +
        scritta(262, 76, t('ghiaccio'), { ancora: 'middle', colore: C.riga, alone: false });
    },
    fu: function (t) {
      var sbuffi = [70, 150, 222].map(function (x, k) {
        var y = [95, 93, 95][k];
        return '<path d="M' + x + ',' + y + ' c-9,-11 7,-19 -2,-31 c-7,-10 9,-17 2,-27" fill="none" stroke="' + C.fumo + '" stroke-width="6" stroke-linecap="round" opacity=".7"/>' +
          '<path d="M' + (x - 5) + ',' + (y + 4) + ' L' + x + ',' + (y - 2) + ' L' + (x + 5) + ',' + (y + 4) + ' Z" fill="' + C.riga + '"/>'; }).join('');
      return '<path d="M0,100 L40,94 L90,98 L140,92 L190,97 L250,93 L320,99 L320,132 L0,132 Z" fill="' + C.scura + '"/><path d="M0,100 L40,94 L90,98 L140,92 L190,97 L250,93 L320,99" fill="none" stroke="' + C.terra + '" stroke-width="3" stroke-linejoin="round"/>' +
        sbuffi + scritta(244, 52, t('gas'));
    }
  };

  /* ---------- i tipi di confine (sigle di Bird 2003, come CONFINI in scheda_terra.js) ---------- */
  function trasforme(t, mare) {
    var fondo = mare ? C.oceano : C.terra;
    var segni = mare
      /* sul fondo del mare la faglia sposta due pezzi di dorsale */
      ? '<path d="M110,16 L110,75 M210,75 L210,134" stroke="' + C.magma + '" stroke-width="5" stroke-linecap="round"/><path d="M110,16 L110,75 M210,75 L210,134" stroke="' + C.riga + '" stroke-width="1" stroke-dasharray="2 3"/>'
      /* sulla terraferma sposta ciò che la attraversa: qui un fiume */
      : '<path d="M136,16 C128,34 148,52 140,75 M184,75 C176,96 196,114 186,134" fill="none" stroke="' + C.mare + '" stroke-width="4" stroke-linecap="round"/>';
    return '<rect x="10" y="16" width="300" height="118" rx="6" fill="' + fondo + '" stroke="' + C.riga + '" stroke-width="1.1"/>' + segni +
      '<path d="M10,75 L310,75" stroke="' + C.riga + '" stroke-width="3.4"/><path d="M10,75 L310,75" stroke="' + C.testo + '" stroke-width="1" stroke-dasharray="6 5"/>' +
      freccia(190, 46, 262, 46) + freccia(130, 104, 58, 104) + scritta(18, 30, t('visto dall\'alto'));
  }
  var CONFINI = {
    OSR: function (t) {
      return '<rect x="0" y="62" width="320" height="88" fill="' + C.mantello + '"/><path d="M0,24 L320,24 L320,58 L210,54 L170,44 L160,38 L150,44 L110,54 L0,58 Z" fill="' + C.mare + '" opacity=".6"/>' +
        '<path d="M150,150 C152,112 154,84 156,72 L150,44 L160,38 L170,44 L164,72 C166,84 168,112 170,150 Z" fill="' + C.magma + '"/>' +
        forma('M0,58 L110,54 L150,44 L156,72 L0,76 Z', C.oceano) + forma('M320,58 L210,54 L170,44 L164,72 L320,76 Z', C.oceano) +
        freccia(112, 65, 52, 67) + freccia(208, 65, 268, 67) + scritta(160, 18, t('crosta nuova'), { ancora: 'middle' }) + scritta(182, 118, t('magma')) + scritta(18, 40, t('mare')) + scritta(18, 118, t('mantello'));
    },
    CRB: function (t) {
      return '<rect x="0" y="70" width="320" height="80" fill="' + C.mantello + '"/>' +
        '<path d="M144,150 C149,122 154,92 157,70 L159,58 L161,58 L163,70 C166,92 171,122 176,150 Z" fill="' + C.magma + '"/>' +
        forma('M0,40 L110,40 L124,58 L156,58 L156,72 L140,76 L100,88 L0,92 Z', C.terra) + forma('M320,40 L210,40 L196,58 L164,58 L164,72 L180,76 L220,88 L320,92 Z', C.terra) +
        '<path d="M110,40 L130,82 M210,40 L190,82" fill="none" stroke="' + C.riga + '" stroke-width="1.2" stroke-dasharray="4 3"/>' +
        forma('M150,58 L157,48 L163,48 L170,58 Z', C.cono) + '<circle cx="160" cy="47" r="2.4" fill="' + C.magma + '"/>' +
        freccia(96, 64, 40, 64) + freccia(224, 64, 280, 64) + scritta(184, 122, t('magma')) + scritta(18, 122, t('mantello'));
    },
    SUB: function (t) {
      return '<rect x="0" y="56" width="320" height="94" fill="' + C.mantello + '"/><path d="M0,26 L176,26 L152,62 L0,50 Z" fill="' + C.mare + '" opacity=".6"/>' +
        '<ellipse cx="234" cy="116" rx="11" ry="5" fill="' + C.magma + '"/>' +
        forma('M0,50 L120,54 L152,62 L205,96 L262,150 L240,150 L192,108 L146,78 L118,68 L0,64 Z', C.oceano) +
        forma('M152,62 L174,32 L204,24 L320,24 L320,72 L168,72 Z', C.terra) + forma('M218,24 L232,6 L240,6 L254,24 Z', C.cono) +
        '<path d="M226,114 C230,96 233,84 234,72 L235,6 L237,6 L238,72 C239,84 241,96 244,118 Z" fill="' + C.magma + '"/><circle cx="236" cy="5" r="2.6" fill="' + C.magma + '"/>' +
        freccia(36, 57, 92, 59) + freccia(196, 98, 226, 126) + '<path d="M150,22 L152,56" stroke="' + C.testo + '" stroke-width="1"/>' + scritta(150, 18, t('fossa'), { ancora: 'middle' }) +
        scritta(250, 96, t('magma')) + scritta(14, 40, t('mare')) + scritta(18, 122, t('mantello'));
    },
    OCB: function (t) {
      return '<rect x="0" y="70" width="320" height="80" fill="' + C.mantello + '"/><path d="M0,24 L320,24 L320,56 L180,56 L160,48 L140,56 L0,56 Z" fill="' + C.mare + '" opacity=".6"/>' +
        forma('M0,56 L140,56 L160,48 L160,86 L140,72 L0,72 Z', C.oceano) + forma('M320,56 L180,56 L160,48 L160,86 L180,72 L320,72 Z', '#7d8fa3') +
        freccia(46, 64, 106, 64) + freccia(274, 64, 214, 64) + scritta(18, 40, t('mare')) + scritta(18, 122, t('mantello'));
    },
    CCB: function (t) {
      return '<rect x="0" y="78" width="320" height="72" fill="' + C.mantello + '"/>' +
        forma('M0,46 L96,46 L120,32 L134,38 L150,16 L160,28 L160,106 L120,88 L0,82 Z', C.terra) + forma('M320,46 L224,46 L200,32 L186,38 L172,20 L160,28 L160,106 L200,88 L320,82 Z', '#b9a37c') +
        '<path d="M144,24 L150,16 L155,22 Z M167,26 L172,20 L177,27 Z" fill="#ffffff"/>' +
        freccia(26, 64, 86, 64) + freccia(294, 64, 234, 64) + scritta(160, 1, t('montagne'), { ancora: 'middle', alto: true }) + scritta(18, 126, t('mantello'));
    },
    OTF: function (t) { return trasforme(t, true); },
    CTF: function (t) { return trasforme(t, false); }
  };

  /* la figura con la sua riga sotto: «nome» è già tradotto e serve a chi non vede il disegno */
  function figura(disegno, nome, t, alto) {
    return '<figure class="disegno">' + svg(320, alto, nome, disegno(t)) + '<figcaption>' + esc(t('Disegno schematico, non in scala, fatto con l\'intelligenza artificiale.')) + '</figcaption></figure>';
  }
  function vulcano(sigla, nome, t) { return VULCANI[sigla] ? figura(VULCANI[sigla], nome, t, 132) : ''; }
  function confine(sigla, nome, t) { return CONFINI[sigla] ? figura(CONFINI[sigla], nome, t, 150) : ''; }

  /* ---------- la sezione in profondità ----------
     s: ciò che restituisce Logica.sezione ({ punti: [{ x, y, m }], qui: { x, y, tipo }, lati }); o: { t, numero, nomi: [placca a sinistra, placca a destra], etichetta } */
  function sezione(s, o) {
    var t = o.t, L = 50, R = 300, T = 28, B = 168, W = R - L, H = B - T;
    var fondo = Math.max.apply(null, s.punti.map(function (p) { return p.y; }).concat([s.qui.y || 0])), ymax = fondo <= 90 ? 100 : fondo <= 280 ? 300 : 700;
    var largo = Math.max.apply(null, s.punti.map(function (p) { return Math.abs(p.x); }).concat([Math.abs(s.qui.x)])), xmax = largo <= 180 ? 200 : largo <= 280 ? 300 : largo <= 480 ? 500 : 1000;
    function X(km) { return n1(L + W * (Math.max(-xmax, Math.min(xmax, km)) + xmax) / (2 * xmax)); }
    /* la profondità non è in scala uniforme: vicino alla superficie, dove stanno quasi tutti i terremoti, c'è più posto (i numeri a sinistra dicono dove si è) */
    var scala = ymax === 700 ? [[0, 0], [70, 0.36], [300, 0.72], [700, 1]] : ymax === 300 ? [[0, 0], [70, 0.5], [300, 1]] : [[0, 0], [100, 1]];
    function Y(km) {
      km = Math.max(0, Math.min(ymax, km));
      for (var i = 1; i < scala.length; i++) if (km <= scala[i][0]) return n1(T + H * (scala[i - 1][1] + (scala[i][1] - scala[i - 1][1]) * (km - scala[i - 1][0]) / (scala[i][0] - scala[i - 1][0])));
      return B;
    }
    var h = '<rect x="' + L + '" y="' + T + '" width="' + W + '" height="' + H + '" fill="#201c15" stroke="' + C.tenue + '" stroke-width=".8"/>';
    /* le tre fasce dell'USGS: fino a 70 km, fino a 300, fino a 700 */
    [[0, 70, '#3a3125'], [70, 300, '#2e271d'], [300, 700, '#241f17']].forEach(function (f) {
      if (f[0] >= ymax) return;
      h += '<rect x="' + L + '" y="' + Y(f[0]) + '" width="' + W + '" height="' + n1(Y(Math.min(f[1], ymax)) - Y(f[0])) + '" fill="' + f[2] + '"/>';
    });
    var passi = ymax === 100 ? [0, 35, 70, 100] : ymax === 300 ? [0, 35, 70, 150, 300] : [0, 35, 70, 150, 300, 500, 700];
    passi.forEach(function (k) {
      h += '<path d="M' + L + ',' + Y(k) + ' L' + R + ',' + Y(k) + '" stroke="' + C.tenue + '" stroke-width=".6" opacity="' + (k === 70 || k === 300 ? '.8' : '.3') + '"' + (k === 70 || k === 300 ? ' stroke-dasharray="4 3"' : '') + '/>' +
        scritta(L - 5, Y(k) + (k === ymax ? 0 : 3.5), o.numero(k), { ancora: 'end', colore: C.tenue, alone: false, grande: 9 });
    });
    var ogni = xmax === 200 ? 100 : xmax === 300 ? 150 : xmax === 500 ? 250 : 500;
    for (var k = -xmax; k <= xmax; k += ogni) if (k) h += '<path d="M' + X(k) + ',' + B + ' L' + X(k) + ',' + (B + 4) + '" stroke="' + C.tenue + '" stroke-width=".8"/>' +
      scritta(X(k), B + 6, o.numero(Math.abs(k)), { ancora: 'middle', colore: C.tenue, alone: false, grande: 9, alto: true });
    /* il confine: una riga in mezzo, con il suo nome sopra */
    h += '<path d="M' + X(0) + ',' + (T - 5) + ' L' + X(0) + ',' + B + '" stroke="' + C.oro + '" stroke-width="1.2" stroke-dasharray="3 3"/>' + scritta(X(0), T - 8, t('confine'), { ancora: 'middle', colore: C.oro, grande: 9.5 });
    h += scritta((L + R) / 2, B + 23, t('km dal confine'), { ancora: 'middle', colore: C.tenue, alone: false, grande: 9.5, alto: true }) +
      scritta(14, (T + B) / 2, t('profondità (km)'), { ancora: 'middle', colore: C.tenue, alone: false, grande: 9.5, gira: -90 });
    s.punti.forEach(function (p) {
      h += p.piccolo ? '<circle cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="1.5" fill="' + C.viola + '" fill-opacity=".5"/>'
        : '<circle cx="' + X(p.x) + '" cy="' + Y(p.y) + '" r="' + n1(Math.max(2.4, Math.min(5, ((p.m || 7) - 5.5) * 1.6))) + '" fill="' + C.viola + '" fill-opacity=".85" stroke="' + C.riga + '" stroke-width=".6"/>';
    });
    if (s.qui.tipo === 'v') h += '<path d="M' + X(s.qui.x) + ',' + (T - 9) + ' L' + n1(X(s.qui.x) + 7) + ',' + (T + 3) + ' L' + n1(X(s.qui.x) - 7) + ',' + (T + 3) + ' Z" fill="' + C.vulcano + '" stroke="' + C.riga + '" stroke-width="1"/>';
    else if (s.qui.y != null) h += '<circle cx="' + X(s.qui.x) + '" cy="' + Y(s.qui.y) + '" r="6.5" fill="none" stroke="' + C.oro + '" stroke-width="2.4"/><circle cx="' + X(s.qui.x) + '" cy="' + Y(s.qui.y) + '" r="2.4" fill="' + C.oro + '"/>';
    /* i nomi delle due placche stanno sopra il disegno, non dentro: con il testo grande due nomi lunghi su una riga si coprivano
       («placca Bismarck settentrionale» e «meridionale»); qui vanno a capo da soli */
    var lati = o.nomi && (o.nomi[0] || o.nomi[1]) ? '<div class="sezione-lati"><span>' + (o.nomi[0] ? '← ' + esc(o.nomi[0]) : '') + '</span><span>' + (o.nomi[1] ? esc(o.nomi[1]) + ' →' : '') + '</span></div>' : '';
    return '<figure class="disegno sezione">' + lati + svg(320, 209, o.etichetta, h) + '</figure>';
  }

  /* ---------- il grafico della latitudine antica ----------
     o: { eta: [milioni di anni delle epoche], uno: [latitudine o null per epoca], due: lo stesso per il secondo modello o null, i: epoca scelta, t, numero, etichetta } */
  function latitudine(o) {
    var t = o.t, L = 40, R = 310, T = 12, B = 138, W = R - L, H = B - T, vecchio = o.eta[o.eta.length - 1];
    function X(anni) { return n1(R - W * anni / vecchio); }
    function Y(lat) { return n1(T + H * (90 - lat) / 180); }
    var h = '<rect x="' + L + '" y="' + T + '" width="' + W + '" height="' + H + '" fill="#201c15" stroke="' + C.tenue + '" stroke-width=".8"/>' +
      /* fra i tropici più caldo, oltre i circoli polari più freddo: le stesse fasce che l'atlante nomina nella risposta */
      '<rect x="' + L + '" y="' + Y(23.44) + '" width="' + W + '" height="' + n1(Y(-23.44) - Y(23.44)) + '" fill="#e8a23c" opacity=".16"/>' +
      '<rect x="' + L + '" y="' + T + '" width="' + W + '" height="' + n1(Y(66.56) - T) + '" fill="#8fc7ef" opacity=".16"/><rect x="' + L + '" y="' + Y(-66.56) + '" width="' + W + '" height="' + n1(B - Y(-66.56)) + '" fill="#8fc7ef" opacity=".16"/>' +
      '<path d="M' + L + ',' + Y(0) + ' L' + R + ',' + Y(0) + '" stroke="' + C.testo + '" stroke-width=".9" stroke-dasharray="2 3" opacity=".7"/>' + scritta(L + 4, Y(0) - 3, t('Equatore'), { colore: C.tenue, grande: 8.5 });
    [[60, '60° N'], [30, '30° N'], [0, '0°'], [-30, '30° S'], [-60, '60° S']].forEach(function (r) { h += scritta(L - 4, Y(r[0]) + 3, r[1], { ancora: 'end', colore: C.tenue, alone: false, grande: 8.5 }); });
    for (var a = 0; a <= vecchio; a += 100) h += '<path d="M' + X(a) + ',' + B + ' L' + X(a) + ',' + (B + 4) + '" stroke="' + C.tenue + '" stroke-width=".8"/>' +
      scritta(X(a), B + 6, o.numero(a), { ancora: 'middle', colore: C.tenue, alone: false, grande: 8.5, alto: true });
    h += scritta(L, B + 22, '← ' + t('milioni di anni fa'), { colore: C.tenue, alone: false, grande: 9, alto: true }) + scritta(R, B + 22, t('oggi'), { ancora: 'end', colore: C.tenue, alone: false, grande: 9, alto: true });
    /* la linea si interrompe dove il modello non segue il punto */
    function linea(v, colore, tratto) {
      var d = '', su = false, tondi = '';
      (v || []).forEach(function (lat, k) {
        if (lat == null) { su = false; return; }
        d += (su ? ' L' : ' M') + X(o.eta[k]) + ',' + Y(lat); su = true;
        tondi += '<circle cx="' + X(o.eta[k]) + '" cy="' + Y(lat) + '" r="' + (tratto ? 2 : 2.6) + '" fill="' + colore + '"/>';
      });
      return d ? '<path d="' + d.trim() + '" fill="none" stroke="' + colore + '" stroke-width="' + (tratto ? 1.4 : 2.2) + '" stroke-linejoin="round"' + (tratto ? ' stroke-dasharray="4 3"' : '') + '/>' + tondi : '';
    }
    h += linea(o.due, C.testo, true) + linea(o.uno, C.vulcano, false);
    if (o.uno && o.uno[o.i] != null) h += '<circle cx="' + X(o.eta[o.i]) + '" cy="' + Y(o.uno[o.i]) + '" r="6" fill="none" stroke="#ffffff" stroke-width="2.2"/>';
    return '<figure class="disegno grafico-latitudine">' + svg(320, 177, o.etichetta, h) + '</figure>';
  }

  return { vulcano: vulcano, confine: confine, sezione: sezione, latitudine: latitudine, TESTI: TESTI, VULCANI: VULCANI, CONFINI: CONFINI };
})();
if (typeof module !== 'undefined') module.exports = DisegniTerra;
