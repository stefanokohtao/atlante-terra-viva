/* «I miei luoghi»: pezzo comune a tutti gli atlanti (Metodo Atlanti, 27/12/2026; dotazione punto 20; idee di Archeologico e Personaggi).
   Preferiti, visitati e note su ogni scheda, e tre bottoni per ritrovarli nell'elenco. Tutto resta sul dispositivo: nessun account, nessun invio.
   Come si usa:
     var miei = Miei.collega({ prefisso: 'sigla', tr, lingua: () => 'it', contenitore: $('miei'), voci: () => luoghi, cambiato: filtra,
                               testi: { 'Visitato': 'Ci ho giocato', … }  facoltativo: le parole del tema });
     elenco:  luoghi.filter(miei.passa)
     scheda:  html += miei.blocco();  poi  miei.scheda(elemento, luogo)
     lingua cambiata:  miei.disegna()
     «I miei ricordi»:  chiavi: […].concat(miei.chiavi), unisci: miei.unisci, valida: miei.valida   ← obbligatorio, se no una copia li perde
   Chiavi: «sigla-miei» = { codice: segni }, 1 preferito + 2 visitato; «sigla-note» = { codice: { t: testo, d: 'AAAA-MM-GG' } }.
   Le funzioni pure si provano con prove/prova_miei.mjs. */
var Miei = (function () {
  'use strict';
  var PREFERITO = 1, VISITATO = 2, MASSIMO = 2000;
  var TESTI = ['I miei luoghi', 'Preferiti', 'Visitati', 'Con una nota', 'Preferito', 'Visitato', 'Le mie note', 'Scrivi una nota…', 'Nota salvata.', 'Nota cancellata.',
    'Restano solo su questo dispositivo: non vengono mandate a nessuno.', 'Non riesco a salvare su questo dispositivo.'];
  function vietata(k) { return k === '__proto__' || k === 'constructor' || k === 'prototype'; }
  function oggetto(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function json(t) { try { return JSON.parse(t || '{}'); } catch (e) { return {}; } }
  function segnoBuono(v) { return v === 1 || v === 2 || v === 3; }
  function leggiSegni(testo) {
    var o = json(testo), r = {}; if (!oggetto(o)) return r;
    Object.keys(o).forEach(function (k) { if (!vietata(k) && segnoBuono(o[k])) r[k] = o[k]; });
    return r;
  }
  function leggiNote(testo) {
    var o = json(testo), r = {}; if (!oggetto(o)) return r;
    Object.keys(o).forEach(function (k) {
      var v = typeof o[k] === 'string' ? { t: o[k] } : o[k];
      if (vietata(k) || !oggetto(v) || typeof v.t !== 'string' || !v.t.trim()) return;
      r[k] = { t: v.t.slice(0, MASSIMO), d: /^\d{4}-\d{2}-\d{2}$/.test(v.d || '') ? v.d : '' };
    });
    return r;
  }
  /* i segni si sommano: né il preferito di qui né il «visitato» della copia si perdono */
  function unisciSegni(ora, copia) {
    var a = leggiSegni(JSON.stringify(ora || {})), b = leggiSegni(JSON.stringify(copia || {}));
    Object.keys(b).forEach(function (k) { a[k] = (a[k] || 0) | b[k]; });
    return a;
  }
  function cambiaSegno(segni, id, quale) { var v = (segni[id] || 0) ^ quale; if (v) segni[id] = v; else delete segni[id]; return !!(v & quale); }
  function scriviNota(note, id, testo, oggi) {
    var t = String(testo == null ? '' : testo).slice(0, MASSIMO);
    if (!t.trim()) { delete note[id]; return false; }
    note[id] = { t: t, d: oggi || '' }; return true;
  }
  function ha(segni, note, id, cosa) { return cosa === 'n' ? !!note[id] : !!((segni[id] || 0) & (cosa === 'v' ? VISITATO : PREFERITO)); }
  function oggiISO() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }

  function collega(o, w) {
    w = w || window;
    var doc = w.document, kS = o.prefisso + '-miei', kN = o.prefisso + '-note', segni = {}, note = {}, attivo = '', testi = o.testi || {};
    var id = o.id || function (l) { return l.id; };
    function T(s) { return (o.tr || function (x) { return x; })(testi[s] || s); }
    function apri() { try { segni = leggiSegni(w.localStorage.getItem(kS)); note = leggiNote(w.localStorage.getItem(kN)); } catch (e) { segni = {}; note = {}; } }
    function salva(k, v) { try { w.localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
    apri();
    /* un'altra scheda dello stesso atlante ha cambiato qualcosa: si rilegge, se no la prossima scrittura cancellerebbe il suo lavoro */
    if (w.addEventListener) w.addEventListener('storage', function (e) { if (e.key === kS || e.key === kN || e.key === null) { apri(); disegna(); } });
    function el(t, testo, classe) { var x = doc.createElement(t); if (testo) x.textContent = testo; if (classe) x.className = classe; return x; }
    function disegna() {
      var box = o.contenitore; if (!box) return;
      var voci = o.voci() || [], conti = {}; ['p', 'v', 'n'].forEach(function (c) { conti[c] = voci.filter(function (l) { return ha(segni, note, id(l), c); }).length; });
      if (attivo && !conti[attivo]) { attivo = ''; if (o.cambiato) o.cambiato(); }
      box.textContent = ''; box.hidden = !(conti.p || conti.v || conti.n);
      if (box.hidden) return;
      box.appendChild(el('h3', T('I miei luoghi')));
      [['p', '★', 'Preferiti'], ['v', '✓', 'Visitati'], ['n', '✎', 'Con una nota']].forEach(function (x) {
        if (!conti[x[0]]) return;
        var b = el('button'), s = el('span', x[1] + ' '); s.setAttribute('aria-hidden', 'true');
        b.type = 'button'; b.setAttribute('aria-pressed', String(attivo === x[0])); b.appendChild(s); b.appendChild(doc.createTextNode(T(x[2]) + ' (' + conti[x[0]] + ')'));
        b.onclick = function () { attivo = attivo === x[0] ? '' : x[0]; disegna(); if (o.cambiato) o.cambiato(); };
        box.appendChild(b);
      });
    }
    function scheda(dove, l) {
      var box = dove && dove.querySelector('.miei-scheda'), k = id(l); if (!box) return;
      box.textContent = '';
      var riga = el('p', '', 'miei-segni'), stato = el('p', '', 'nota'); stato.setAttribute('role', 'status');
      [['p', '★', 'Preferito', PREFERITO], ['v', '✓', 'Visitato', VISITATO]].forEach(function (x) {
        var b = el('button'), s = el('span', x[1] + ' '); s.setAttribute('aria-hidden', 'true'); b.type = 'button';
        b.appendChild(s); b.appendChild(doc.createTextNode(T(x[2]))); b.setAttribute('aria-pressed', String(ha(segni, note, k, x[0])));
        b.onclick = function () {
          b.setAttribute('aria-pressed', String(cambiaSegno(segni, k, x[3])));
          stato.textContent = salva(kS, segni) ? '' : T('Non riesco a salvare su questo dispositivo.');
          disegna(); if (attivo && o.cambiato) o.cambiato();
        };
        riga.appendChild(b);
      });
      var d = el('details'), campo = el('textarea'); d.appendChild(el('summary', T('Le mie note')));
      campo.maxLength = MASSIMO; campo.rows = 3; campo.dir = 'auto'; campo.setAttribute('aria-label', T('Le mie note')); campo.placeholder = T('Scrivi una nota…');
      campo.value = note[k] ? note[k].t : ''; d.open = !!note[k];
      campo.oninput = function () {
        var cera = !!note[k], ce = scriviNota(note, k, campo.value, oggiISO());
        stato.textContent = !salva(kN, note) ? T('Non riesco a salvare su questo dispositivo.') : ce ? T('Nota salvata.') : cera ? T('Nota cancellata.') : '';
        if (ce !== cera) { disegna(); if (attivo === 'n' && o.cambiato) o.cambiato(); }
      };
      d.appendChild(campo); d.appendChild(el('p', T('Restano solo su questo dispositivo: non vengono mandate a nessuno.'), 'nota'));
      box.appendChild(riga); box.appendChild(d); box.appendChild(stato);
    }
    var unisci = {}, valida = {}; unisci[kS] = unisciSegni;
    valida[kS] = function (x) { return oggetto(x) && Object.keys(x).every(function (k) { return segnoBuono(x[k]); }); };
    valida[kN] = function (x) { return oggetto(x) && Object.keys(x).every(function (k) { return typeof x[k] === 'string' || (oggetto(x[k]) && typeof x[k].t === 'string'); }); };
    return { passa: function (l) { return !attivo || ha(segni, note, id(l), attivo); }, blocco: function () { return '<div class="miei-scheda"></div>'; }, scheda: scheda,
      disegna: disegna, attivo: function () { return attivo; }, chiavi: [kS, kN], unisci: unisci, valida: valida };
  }
  return { collega: collega, leggiSegni: leggiSegni, leggiNote: leggiNote, unisciSegni: unisciSegni, cambiaSegno: cambiaSegno, scriviNota: scriviNota, ha: ha, TESTI: TESTI };
})();
if (typeof module !== 'undefined') module.exports = Miei;
