/* Le parti in più delle schede: file proprio dell'Atlante della Terra Viva (29/12/2026).
   La foto del vulcano con autore e licenza, la sua forma con il disegno, l'ultima eruzione conosciuta, quanto ha scosso un terremoto, «Perché qui?»
   (il confine fra placche più vicino e che cosa succede lì), la sezione in profondità, i luoghi vicini di questo atlante, la scheda ricca dei confini.
   I disegni li fa disegni_terra.js.
   I numeri vengono dai dati (strumenti/costruisci.py), ognuno con la sua fonte. Le spiegazioni sono scritte con l'intelligenza artificiale e la scheda
   lo dice: le forme dei vulcani dal glossario dell'USGS, i gradi della scala Mercalli dalla tabella di NOAA (Wood e Neumann, 1931), i confini da
   «This Dynamic Earth» dell'USGS. Dove una spiegazione non è stata controllata su una fonte non c'è: resta solo il nome.
   Tutti i testi sono in TESTI (prove/prova_lingue.py li cerca lì) e tradotti in lingue.js: le tabelle qui sotto li prendono da lì, per posizione. */
var SchedaTerra = (function () {
  var TESTI = ['Stratovulcano', 'Un cono alto e ripido, cresciuto strato su strato con colate di lava densa, cenere e frammenti; le sue eruzioni sono spesso esplosive.',
    'Vulcano a scudo', 'Largo e poco ripido, come uno scudo appoggiato a terra: l\'hanno costruito tante colate di lava fluida, una sull\'altra.',
    'Vulcano sottomarino', 'Un vulcano che sta sotto il mare.',
    'Campo vulcanico',
    'Caldera', 'Una grande conca, larga da 2 a 50 km: si forma quando la camera del magma si svuota e il terreno sopra sprofonda.',
    'Cono piroclastico', 'Una collina a forma di cono, fatta dai frammenti lanciati fuori dall\'eruzione e ricaduti intorno alla bocca.',
    'Vulcano complesso',
    'Duomo di lava', 'Un cumulo dai fianchi ripidi e dalla cima arrotondata, fatto di lava molto densa uscita dalla bocca.',
    'Bocca a fessura', 'Una lunga spaccatura nel terreno da cui esce la lava.',
    'Maar', 'Un cratere largo e basso, scavato da esplosioni di vapore quando il magma incontra l\'acqua del sottosuolo; spesso si riempie d\'acqua e diventa un lago.',
    'Vulcano di tipo Somma',
    'Vulcano subglaciale', 'Un vulcano che sta sotto un ghiacciaio.',
    'Scudo piroclastico',
    'Campo di fumarole', 'Una zona di bocche da cui escono i gas del vulcano.',
    'Le fonti non sono d\'accordo: per Wikidata è «{tipo}».', 'Tipo secondo Wikidata.',
    'Ultima eruzione conosciuta', 'dal 1964 in poi', 'fra l\'anno 1 e il 1499', 'prima dell\'anno 1, negli ultimi 12.000 anni circa', 'senza data, ma probabilmente negli ultimi 12.000 anni circa',
    'fra il {a} e il {b}', 'Fascia di tempo secondo NOAA, che la prende dal catalogo dello Smithsonian. NOAA può non avere le eruzioni più recenti: il vulcano può aver eruttato anche dopo.',
    'Intensità', 'grado {n} su 12 della scala Mercalli',
    'Non avvertito, o quasi.', 'Avvertito da poche persone ferme, soprattutto ai piani alti.', 'Avvertito in casa, come il passaggio di un camion.',
    'Avvertito in casa da molti; piatti, finestre e porte tremano.', 'Avvertito da quasi tutti; gli oggetti instabili cadono e qualche piatto si rompe.',
    'Avvertito da tutti; mobili pesanti spostati, danni leggeri.', 'Danni trascurabili negli edifici costruiti bene, notevoli in quelli costruiti male.',
    'Danni notevoli negli edifici comuni, con crolli parziali; gravi in quelli costruiti male.',
    'Danni notevoli anche negli edifici progettati apposta; edifici spostati dalle fondamenta, terreno spaccato.',
    'Distrutta la maggior parte degli edifici in muratura; rotaie piegate, frane.', 'Restano in piedi pochi edifici in muratura; ponti distrutti, larghe spaccature nel terreno.',
    'Danno totale; si vedono onde sulla superficie del terreno.',
    'La magnitudo misura l\'energia del terremoto; l\'intensità descrive i suoi effetti in superficie. Grado secondo NOAA.',
    'Per l\'USGS è un terremoto superficiale (da 0 a 70 km).', 'Per l\'USGS è un terremoto intermedio (da 70 a 300 km).', 'Per l\'USGS è un terremoto profondo (da 300 a 700 km).',
    'Ha liberato circa {n} volte l\'energia di un terremoto di magnitudo 6: ogni grado in più vale circa 32 volte (USGS).',
    'Scheda del maremoto (NOAA)',
    'dorsale oceanica', 'Sul fondo dell\'oceano due placche si allontanano e il magma che sale forma crosta nuova.',
    'rift continentale', 'Un continente si sta spaccando: le due parti si allontanano.',
    'zona di subduzione', 'Una placca scende sotto l\'altra e torna nel mantello.',
    'confine convergente oceanico', 'Due placche si spingono una contro l\'altra sotto l\'oceano.',
    'confine convergente continentale', 'Due placche si spingono una contro l\'altra sulla terraferma: la crosta si piega e si alzano le montagne.',
    'faglia trasforme oceanica', 'Sul fondo dell\'oceano due placche scorrono una accanto all\'altra: la crosta non nasce e non si consuma.',
    'faglia trasforme continentale', 'Sulla terraferma due placche scorrono una accanto all\'altra: la crosta non nasce e non si consuma.',
    'Il confine fra placche più vicino è a circa {km} km: {tipo}, fra le placche {a} e {b}.', 'Sta su un confine fra placche: {tipo}, fra le placche {a} e {b}.',
    'Le due placche si muovono una rispetto all\'altra di circa {n} cm l\'anno: in un milione di anni fanno {km} km.', 'Secondo il modello di Bird (2003).',
    'Qui vicino, in questo atlante', 'magnitudo {m}',
    'Spiegazioni scritte con l\'intelligenza artificiale a partire dalle pagine dell\'USGS e di NOAA, non ancora rilette da un esperto.',
    'Tipo', 'Foto', 'Dove', 'A circa {km} km da {luogo}.', 'Vulcani', 'Terremoti', 'Placche: {a} · {b}.',
    'Perché qui?', 'La gran parte dei terremoti e delle eruzioni avviene vicino ai confini fra le placche.',
    'Pezzi della placca che scende restano bloccati a lungo e poi si muovono di colpo: così nascono terremoti molto forti.',
    'Quando due continenti si scontrano nessuno dei due scende: la crosta si accartoccia e viene spinta in alto o di lato.',
    'Lungo queste faglie i terremoti sono di solito poco profondi.',
    'Quando la crosta di un continente si tende oltre il suo limite, si spacca.',
    'Molti dei vulcani attivi della Terra stanno lungo le zone di subduzione, in fila accanto alla fossa: il magma si forma in profondità, dove la placca scende.',
    'Nelle spaccature il magma sale, e a volte erutta e forma vulcani.',
    'Un confine non è sempre una linea sottile: in alcune regioni il movimento delle placche deforma una fascia larga.',
    'È a più di 70 km di profondità: per l\'USGS i terremoti così profondi avvengono dentro una placca che sta scendendo nel mantello.',
    'È lontano da ogni confine. Alcuni vulcani nascono in mezzo a una placca: per spiegarli gli studiosi parlano di «punti caldi», zone molto calde sotto la placca, come sotto le isole Hawaii. È un\'idea ancora discussa, e questo atlante non ha fra i suoi dati quali vulcani stiano sopra un punto caldo.',
    'È lontano da ogni confine: la gran parte dei terremoti avviene vicino ai confini fra le placche, questo è una delle eccezioni.',
    'Sezione in profondità', 'Sezione in profondità: {n} terremoti visti di profilo.',
    'Ogni punto è un terremoto visto di profilo, in una striscia larga 500 km che taglia il confine fra le placche. I punti grandi sono i terremoti di questo atlante; i piccoli sono quelli di magnitudo 6 dal 1973, dal catalogo dell\'USGS.',
    'Il cerchio dorato è questo terremoto.', 'Il triangolo è questo vulcano.',
    'Per l\'USGS i terremoti a più di 70 km di profondità avvengono dentro una placca che sta scendendo nel mantello.',
    'La profondità non è in scala uniforme: vicino alla superficie c\'è più spazio. La linea del confine è quella del modello di Bird (2003).',
    'placca {nome}'];

  /* da TESTI una tabella { sigla: [nome, spiegazione] }: nell'elenco «con» vale 1 se dopo il nome c'è la spiegazione, 0 se c'è solo il nome */
  function tabella(prima, con) {
    var t = {}, i = TESTI.indexOf(prima);
    for (var k = 0; k < con.length; k += 2) { t[con[k]] = [TESTI[i], con[k + 1] ? TESTI[i + 1] : '']; i += con[k + 1] ? 2 : 1; }
    return t;
  }
  /* le sigle sono quelle di strumenti/costruisci.py (FORME) e di Bird 2003 (STEPCLASS): prove/prova_scheda_terra.py controlla che combacino */
  var FORME = tabella('Stratovulcano', ['s', 1, 'sc', 1, 'sm', 1, 'cv', 0, 'ca', 1, 'cp', 1, 'cx', 0, 'dl', 1, 'fe', 1, 'ma', 1, 'so', 0, 'sg', 1, 'sp', 0, 'fu', 1]);
  var CONFINI = tabella('dorsale oceanica', ['OSR', 1, 'CRB', 1, 'SUB', 1, 'OCB', 1, 'CCB', 1, 'OTF', 1, 'CTF', 1]);
  var SCOSSA = TESTI.slice(TESTI.indexOf('Non avvertito, o quasi.'), TESTI.indexOf('Non avvertito, o quasi.') + 12);
  /* l'ultima eruzione: 1…8 come nei dati (costruisci.py ULTIMA); le fasce fra due anni si scrivono con i numeri */
  var ULTIME = { 1: 'dal 1964 in poi', 6: 'fra l\'anno 1 e il 1499', 7: 'prima dell\'anno 1, negli ultimi 12.000 anni circa', 8: 'senza data, ma probabilmente negli ultimi 12.000 anni circa' };
  var FASCE = { 2: [1900, 1963], 3: [1800, 1899], 4: [1700, 1799], 5: [1500, 1699] };
  var PROFONDI = { s: 'Per l\'USGS è un terremoto superficiale (da 0 a 70 km).', i: 'Per l\'USGS è un terremoto intermedio (da 70 a 300 km).', p: 'Per l\'USGS è un terremoto profondo (da 300 a 700 km).' };
  var RAGGIO = 300, QUANTI = 3;
  /* oltre questi chilometri dal confine più vicino la scheda non ne scrive la velocità */
  var LONTANO = 1000;
  /* «Perché qui?»: ogni frase viene da «This Dynamic Earth» del servizio geologico degli Stati Uniti (capitoli «Understanding plate motions» e «Hotspots»)
     o dalla sua pagina sulla profondità dei terremoti, lette il 29/12/2026. La frase in più entro VICINO km dal confine, secondo il tipo di luogo (t, v) e il tipo di confine; dove manca resta quella generale.
     La sezione in profondità si disegna solo se nella striscia ci sono almeno MINIMI terremoti */
  var VICINO = 300, MINIMI = 8, GENERALE = 'La gran parte dei terremoti e delle eruzioni avviene vicino ai confini fra le placche.';
  var PERCHE = { t: { SUB: 'Pezzi della placca che scende restano bloccati a lungo e poi si muovono di colpo: così nascono terremoti molto forti.',
      CCB: 'Quando due continenti si scontrano nessuno dei due scende: la crosta si accartoccia e viene spinta in alto o di lato.',
      OTF: 'Lungo queste faglie i terremoti sono di solito poco profondi.', CTF: 'Lungo queste faglie i terremoti sono di solito poco profondi.',
      CRB: 'Quando la crosta di un continente si tende oltre il suo limite, si spacca.' },
    v: { SUB: 'Molti dei vulcani attivi della Terra stanno lungo le zone di subduzione, in fila accanto alla fossa: il magma si forma in profondità, dove la placca scende.',
      CRB: 'Nelle spaccature il magma sale, e a volte erutta e forma vulcani.' } };

  /* o: { tr, trv, esc, numero, nome(l), lingua(), confini(), luoghi(), apri(id) } */
  function collega(o) {
    var tr = o.tr, trv = o.trv, esc = o.esc, numero = o.numero;
    function due() { return o.lingua() === 'fr' ? '\u00a0: ' : ': '; }
    function riga(etichetta, valore) { return '<p class="fatto"><strong>' + esc(tr(etichetta)) + due() + '</strong>' + esc(valore) + '</p>'; }
    function nota(testo, classe) { return '<p class="nota' + (classe ? ' ' + classe : '') + '">' + esc(testo) + '</p>'; }
    function maiuscola(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
    function tondo(km) { return km < 100 ? Math.round(km) : km < 1000 ? Math.round(km / 10) * 10 : Math.round(km / 50) * 50; }
    var disegni = typeof DisegniTerra !== 'undefined';   /* i disegni stanno in un file loro: senza, la scheda resta di sole parole */

    /* la foto: solo con autore e licenza scritti sotto (regola del Metodo); se manca uno dei due non si mostra */
    function foto(l) {
      var f = l.foto; if (!f || !f.url || !f.autore || !f.licenza) return '';
      return '<figure class="foto"><img src="' + esc(f.url) + '" alt="' + esc(o.nome(l)) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer"><figcaption>' + esc(tr('Foto')) + due() +
        '<span translate="no">' + esc(f.autore) + '</span>, ' + (f.pagina ? '<a href="' + esc(f.pagina) + '" target="_blank" rel="noopener">' + esc(f.licenza) + '</a>' : esc(f.licenza)) + '</figcaption></figure>';
    }

    /* ----- vulcano ----- */
    function forma(l) {
      var f = FORME[l.forma], f2 = FORME[l.forma2]; if (!f) return '';
      return riga('Tipo', tr(f[0])) + (f[1] && disegni ? DisegniTerra.vulcano(l.forma, tr(f[0]), tr) : '') + (f[1] ? nota(tr(f[1])) : '') +
        (f2 ? nota(trv('Le fonti non sono d\'accordo: per Wikidata è «{tipo}».', { tipo: tr(f2[0]) }), 'disaccordo') : '') +
        (l.fonteForma === 'Wikidata' ? nota(tr('Tipo secondo Wikidata.')) : '');
    }
    function ultima(l) {
      var f = FASCE[l.ult], u = ULTIME[l.ult]; if (!f && !u) return '';
      return riga('Ultima eruzione conosciuta', f ? trv('fra il {a} e il {b}', { a: f[0], b: f[1] }) : tr(u)) +
        nota(tr('Fascia di tempo secondo NOAA, che la prende dal catalogo dello Smithsonian. NOAA può non avere le eruzioni più recenti: il vulcano può aver eruttato anche dopo.'));
    }
    /* la città conosciuta più vicina, o il mare: «posto» è già nella lingua scelta */
    function dove(l, posto) {
      if (!posto) return '';
      return l.km >= 1 ? '<p class="fatto">' + esc(trv('A circa {km} km da {luogo}.', { km: numero(l.km), luogo: posto })) + '</p>' : riga('Dove', posto);
    }

    /* ----- terremoto ----- */
    function energia(l) {
      if (l.mag == null || l.stimata || l.mag < 7) return '';
      var n = Logica.volteEnergia(l.mag, 6);
      return n ? nota(trv('Ha liberato circa {n} volte l\'energia di un terremoto di magnitudo 6: ogni grado in più vale circa 32 volte (USGS).', { n: numero(n) })) : '';
    }
    function profondita(l) { var f = PROFONDI[Logica.fasciaProfondita(l.prof)]; return f ? nota(tr(f)) : ''; }
    function scossa(l) {
      var s = SCOSSA[l.int - 1]; if (!s) return '';
      return riga('Intensità', trv('grado {n} su 12 della scala Mercalli', { n: Logica.romano(l.int) })) + nota(tr(s)) +
        nota(tr('La magnitudo misura l\'energia del terremoto; l\'intensità descrive i suoi effetti in superficie. Grado secondo NOAA.'));
    }
    function maremoto(l) {
      return l.ondaN ? '<p class="fonte"><a href="https://www.ngdc.noaa.gov/hazel/view/hazards/tsunami/event-more-info/' + esc(encodeURIComponent(l.ondaN)) + '" target="_blank" rel="noopener">' + esc(tr('Scheda del maremoto (NOAA)')) + '</a></p>' : '';
    }

    /* ----- confini fra le placche ----- */
    function placca(c) { var d = o.confini(); return Logica.nellaLingua(((d && d.nomi) || {})[c], o.lingua()) || c; }
    /* la velocità è nei dati in millimetri l'anno: tanti millimetri l'anno sono altrettanti chilometri in un milione di anni */
    function velocita(x) {
      return x && x.v >= 1 ? trv('Le due placche si muovono una rispetto all\'altra di circa {n} cm l\'anno: in un milione di anni fanno {km} km.', { n: numero(x.v / 10, 1), km: numero(x.v) }) + ' ' : '';
    }
    /* dove passa un confine e quanto corre lo dice un modello: si scrive */
    function secondoBird(x, sempre) { var v = velocita(x); return v || sempre ? nota(v + tr('Secondo il modello di Bird (2003).')) : ''; }
    /* «Perché qui?»: il confine fra placche più vicino (si calcola qui, dalle linee di Bird 2003), che cosa succede lungo quel tipo di confine, a che velocità.
       Tre frasi e un disegno; ogni frase viene da una pagina letta dell'USGS. Lontano da ogni confine lo si dice, senza inventare una causa */
    function perche(l) {
      var d = o.confini(); if (!d || !d.confini) return '';
      var m = Logica.confineVicino(l.lat, l.lon, d.confini); if (!m) return '';
      var k = m.tratto.k, c = CONFINI[k], p = String(m.tratto.p || '').split('-'); if (!c || p.length !== 2) return '';
      var v = { tipo: tr(c[0]), a: placca(p[0]), b: placca(p[1]), km: numero(tondo(m.km)) }, vulcano = l.tipo === 'v', fatto = function (t) { return '<p class="fatto">' + esc(t) + '</p>'; };
      var h = '<h3>' + esc(tr('Perché qui?')) + '</h3>' +
        fatto(m.km < 15 ? trv('Sta su un confine fra placche: {tipo}, fra le placche {a} e {b}.', v) : trv('Il confine fra placche più vicino è a circa {km} km: {tipo}, fra le placche {a} e {b}.', v));
      var profondo = !vulcano && l.prof > 70 ? fatto(tr('È a più di 70 km di profondità: per l\'USGS i terremoti così profondi avvengono dentro una placca che sta scendendo nel mantello.')) : '';
      /* lontano da ogni confine (le Hawaii: 3.500 km) la velocità di quel confine non dice niente del posto: resta solo da chi viene la linea */
      if (m.km > LONTANO) return h + fatto(tr(vulcano
        ? 'È lontano da ogni confine. Alcuni vulcani nascono in mezzo a una placca: per spiegarli gli studiosi parlano di «punti caldi», zone molto calde sotto la placca, come sotto le isole Hawaii. È un\'idea ancora discussa, e questo atlante non ha fra i suoi dati quali vulcani stiano sopra un punto caldo.'
        : 'È lontano da ogni confine: la gran parte dei terremoti avviene vicino ai confini fra le placche, questo è una delle eccezioni.')) + profondo + secondoBird(null, true);
      return h + (disegni ? DisegniTerra.confine(k, tr(c[0]), tr) : '') +
        fatto(tr(c[1]) + ' ' + tr(m.km <= VICINO ? (PERCHE[l.tipo] || {})[k] || GENERALE : 'Un confine non è sempre una linea sottile: in alcune regioni il movimento delle placche deforma una fascia larga.')) +
        profondo + secondoBird(m.tratto, true);
    }
    /* la sezione in profondità: un posto vuoto nella scheda, che «dopo» riempie quando sono arrivati i terremoti di fondo (un file a parte, letto una volta sola) */
    var pFondo = null;
    function fondo() {
      return pFondo || (pFondo = fetch('dati/sismi_fondo.json').then(function (r) { if (!r.ok) throw new Error('sismi_fondo'); return r.json(); }).then(function (x) { return x.punti || []; })
        .catch(function () { pFondo = null; return null; }));   /* senza rete e senza copia: la sezione si fa con i soli terremoti dell'atlante */
    }
    function sezione() { return disegni ? '<div class="sezione-qui" data-sezione></div>' : ''; }
    function riempiSezione(radice, l) {
      var qui = radice.querySelector('[data-sezione]'), d = o.confini(); if (!qui || !l || !d || !d.confini) return;
      fondo().then(function (altri) {
        if (!qui.isConnected) return;
        var s = Logica.sezione(l, d.confini, o.luoghi(), altri); if (!s || s.punti.length < MINIMI || Math.abs(s.qui.x) > 1000) return;
        var nomi = s.lati ? s.lati.map(function (c) { return trv('placca {nome}', { nome: placca(c) }); }) : null, giu = s.punti.some(function (p) { return p.y > 70; });
        qui.innerHTML = '<h3>' + esc(tr('Sezione in profondità')) + '</h3>' +
          DisegniTerra.sezione(s, { t: tr, numero: numero, nomi: nomi, etichetta: trv('Sezione in profondità: {n} terremoti visti di profilo.', { n: numero(s.punti.length) }) }) +
          nota(tr('Ogni punto è un terremoto visto di profilo, in una striscia larga 500 km che taglia il confine fra le placche. I punti grandi sono i terremoti di questo atlante; i piccoli sono quelli di magnitudo 6 dal 1973, dal catalogo dell\'USGS.') + ' ' +
            tr(l.tipo === 'v' ? 'Il triangolo è questo vulcano.' : 'Il cerchio dorato è questo terremoto.')) +
          (giu && !(l.tipo === 't' && l.prof > 70) ? nota(tr('Per l\'USGS i terremoti a più di 70 km di profondità avvengono dentro una placca che sta scendendo nel mantello.')) : '') +
          nota(tr('La profondità non è in scala uniforme: vicino alla superficie c\'è più spazio. La linea del confine è quella del modello di Bird (2003).'));
      });
    }
    /* il corpo della scheda di un confine: «famiglia» è [titolo, spiegazione] delle tre famiglie (app.js), usata se il tipo preciso manca */
    function confine(p, famiglia) {
      var c = CONFINI[p.k], d = String(p.p || '').split('-');
      return '<p class="fatto"><strong>' + esc(tr(famiglia[0])) + '</strong></p>' +
        (c ? riga('Tipo', maiuscola(tr(c[0]))) + (disegni ? DisegniTerra.confine(p.k, tr(c[0]), tr) : '') + '<p>' + esc(tr(c[1])) + '</p>' : '<p>' + esc(tr(famiglia[1])) + '</p>') +
        (d.length === 2 ? '<p>' + esc(trv('Placche: {a} · {b}.', { a: placca(d[0]), b: placca(d[1]) })) + '</p>' : '') + secondoBird(p, false) + dichiara(true);
    }

    /* ----- i luoghi vicini di questo atlante: i vulcani dal più vicino, i terremoti dal più forte ----- */
    function vicini(l) {
      var m = Logica.intorno(l, o.luoghi(), RAGGIO, QUANTI); if (!m.vulcani.length && !m.terremoti.length) return '';
      function voce(x) {
        var d = x.l, pezzi = [];
        if (d.tipo === 't' && d.mag != null) pezzi.push(trv('magnitudo {m}', { m: numero(d.mag, 1) }));
        pezzi.push(numero(Math.max(1, Math.round(x.km))) + ' km');
        return '<li><button type="button" class="vicino" data-vicino="' + esc(d.id) + '"><span translate="no">' + esc(o.nome(d)) + '</span></button> <span class="quanto">' + esc(pezzi.join(' · ')) + '</span></li>';
      }
      function gruppo(titolo, v) { return v.length ? '<p class="fatto"><strong>' + esc(tr(titolo)) + '</strong></p><ul class="vicini">' + v.map(voce).join('') + '</ul>' : ''; }
      return '<div class="qui-vicino"><h3>' + esc(tr('Qui vicino, in questo atlante')) + '</h3>' + gruppo('Vulcani', m.vulcani) + gruppo('Terremoti', m.terremoti) + '</div>';
    }

    /* i testi scritti con l'intelligenza artificiale lo dicono: la riga compare solo nelle schede che hanno una spiegazione */
    function dichiara(l) {
      var d = o.confini(), c = l === true || (l && ((d && d.confini) || (FORME[l.forma] || [])[1] || SCOSSA[l.int - 1] || PROFONDI[Logica.fasciaProfondita(l.prof)]));
      return c ? nota(tr('Spiegazioni scritte con l\'intelligenza artificiale a partire dalle pagine dell\'USGS e di NOAA, non ancora rilette da un esperto.')) : '';
    }

    /* dopo che la scheda è nella pagina: i bottoni dei luoghi vicini, e una foto che non arriva (senza rete) si toglie invece di lasciare un riquadro rotto */
    function dopo(radice, l) {
      Array.prototype.forEach.call(radice.querySelectorAll('[data-vicino]'), function (b) { b.onclick = function () { o.apri(b.getAttribute('data-vicino')); }; });
      riempiSezione(radice, l);
      var img = radice.querySelector('.foto img');
      if (img) img.onerror = function () { var f = img.parentNode; if (f) f.hidden = true; };
    }
    return { foto: foto, forma: forma, ultima: ultima, dove: dove, energia: energia, profondita: profondita, scossa: scossa, maremoto: maremoto,
      perche: perche, sezione: sezione, confine: confine, vicini: vicini, dichiara: dichiara, dopo: dopo };
  }
  return { collega: collega, TESTI: TESTI, FORME: FORME, CONFINI: CONFINI, SCOSSA: SCOSSA, ULTIME: ULTIME, FASCE: FASCE, PROFONDI: PROFONDI };
})();
if (typeof module !== 'undefined') module.exports = SchedaTerra;
