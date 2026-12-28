// Riconoscimento di persone e banche, tutto in locale: nessun servizio esterno.
const NOMI = new Set(`abdul abramo achille ada adam adele adelaide adriana adriano agata agnese agostino ahmed aicha alba alberta alberto alda aldo alessandra alessandro alessia alessio alex alexandra alexandru alfio alfonso alfredo ali alice alida alina allegra alma amalia ambra amedeo amelia amina amir ana anastasia andrea andreea andrei angela angelica angelina angelo anita anna annalisa annamaria annarita annunziata antonella antonia antonietta antonino antonio arianna armando arturo asia assunta attilio augusto aurelio aurora azzurra barbara bartolomeo beatrice benedetta benedetto beniamino benito bernardo bianca biagio bogdan brando bruna bruno camilla candida carla carlo carlotta carmela carmelo carmen carmine carolina caterina catia cecilia celeste cesare chiara christian cinzia ciro clara clarissa claudia claudio clelia clemente clotilde concetta corrado cosimo costantino costanza cristian cristiana cristiano cristina dalila damiano daniel daniela daniele danilo dario davide debora deborah delia demetrio denis denise desiree diana diego dina dino domenica domenico donatella donato dora doriana edda edgardo edoardo eduardo elena eleonora elia eliana elisa elisabetta elio eloisa elsa elvira emanuela emanuele emilia emiliano emilio emma emmanuele enea ennio enrica enrico enza enzo erica erik erika ermanno ernesto ester ettore eugenia eugenio eva evelina ezio fabiana fabiano fabio fabiola fabrizia fabrizio fatima fatma fausta fausto federica federico felice ferdinando fernanda fernando filippo filomena fiorella fiorenza flavia flavio franca francesca francesco franco fulvia fulvio gabriele gabriella gaetana gaetano gaia gemma gennaro gerardo germana giacinto giacomo giada gian giancarlo gianfranco gianluca gianluigi gianmarco gianmaria gianna gianni gianpaolo gianpiero gigliola gilberto gilda gina gino giorgia giorgio giosue giovanna giovanni giulia giuliana giuliano giulio giuseppe giuseppina giusi glenda gloria graziana graziano graziella grazia greta gualtiero guglielmo guido hassan helena ibrahim ida igor ilaria ileana immacolata ines ioana ion irene iris irma isabella isabelle italo ivan ivana ivano ivo jacopo jennifer jessica john jonathan jose karim katia kevin khadija ksenia lamberto lara laura lea leandro leila leo leonarda leonardo leone letizia lia liana lidia liliana lina lino linda lisa livia livio loredana lorella lorena lorenza lorenzo loretta luana luca lucia luciana luciano lucio lucrezia ludovica ludovico luigi luigia luigina luisa luna maddalena maicol manuel manuela mara marcella marcello marco margherita maria marianna mariangela mariano mariella marika marilena marina mario marisa marta martina martino marzia massimiliano massimo matilde matteo mattia maura maurizia maurizio mauro melania melissa mercedes michael michela michele milena mimmo mirella miriam mirko moana mohamed mohammed monica morena moreno mustafa nadia natale natalia natalina nadir nicola nicole nicoletta nicolo nino noemi norma novella nunzia nunzio olga olivia omar orazio oriana orietta ornella orsola oscar osvaldo ottavio pamela paola paolo pasquale patrizia patrizio peter pier piera pierangelo piergiorgio pierluigi piero pierpaolo pietro pina pino placido primo priscilla raffaela raffaele raffaella ramona rachele rebecca regina remo renata renato renzo riccardo rinaldo rita roberta roberto robert rocco rodolfo romano romeo romina romolo rosa rosalba rosalia rosanna rosaria rosario rosella rossana rossella ruben ruggero sabina sabrina salvatore samantha samanta samira samuel samuele sandra sandro sara saverio savino sebastiano serena sergio silvana silvano silvestro silvia silvio simona simone sofia sonia stefania stefano stella susanna sveglia tamara tania tatiana teodoro teresa tiziana tiziano tommaso tullio ubaldo ugo umberto valentina valentino valeria valerio vanessa vania vasco vera veronica vincenza vincenzo viola virginia virgilio vito vittoria vittorio viviana vladimir walter wanda youssef ylenia yuri zeno zoe`.replace('sveglia ', '').split(/\s+/));
// Parole con la maiuscola che non sono cognomi.
const NO = new Set(`via viale piazza piazzale corso largo vicolo strada codice fiscale numero cliente contratto fattura bolletta servizio servizi totale importo data scadenza periodo pagina banca banco cassa credito società societa spa srl snc sas energia gas luce acqua elettrica elettricità distribuzione comune provincia regione ufficio telefono email indirizzo residente nato nata domicilio partita iva pod pdr iban bic gentile signor signora signore egregio spett spettabile dott dottor dottoressa avv ing geom rag sig intestata intestato intestatario nome cognome sede legale capitale sociale reg imp rea informazioni contatti offerta mercato libero tutelato lettura letture consumo consumi matricola contatore gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre lunedì martedì mercoledì giovedì venerdì sabato domenica italia italiana italiano bonus canone rata imposta imposte conto corrente bonifico pagamento agenzia entrate san santa santo sant di del della dei e il la lo le gli un una per con da in su al firma documento carta identità patente passaporto azienda cap tel fax pec sito internet orario sportello ospedale scuola università istituto fondazione associazione casa impianto fornitura tipologia dal alla allo alle nel nella`.split(/\s+/));
const piega = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const PART = new Set('de di del della dello dal dalla la lo li d van von el al ben bin degli dei'.split(' '));
const cons = s => piega(s).replace(/[^b-df-hj-np-tv-z]/g, ''), voc = s => piega(s).replace(/[^aeiou]/g, '');
const cCog = s => (cons(s) + voc(s) + 'xxx').slice(0, 3);
const cNom = s => { const c = cons(s); return c.length > 3 ? c[0] + c[2] + c[3] : (c + voc(s) + 'xxx').slice(0, 3); };
const CF = /(?<![A-Z0-9])([A-Z]{3}) ?([A-Z]{3}) ?[0-9LMNP-V]{2} ?[A-EHLMPRST] ?[0-9LMNP-V]{2} ?[A-Z] ?[0-9LMNP-V]{3} ?[A-Z](?![A-Z0-9])/gi;

/** Trova le persone nel testo di tutto il documento. Restituisce una lista di nomi completi. */
export function persone(testi) {
  const out = new Set, codici = new Set;
  for (const t of testi) for (const m of t.matchAll(CF)) codici.add((m[1] + m[2]).toLowerCase());
  const maiusc = w => /^\p{Lu}[\p{L}'’]*$/u.test(w) && w.length > 1, buono = w => maiusc(w) && !NO.has(piega(w)) && !NO.has(w.toLowerCase());
  const nome = w => maiusc(w) && NOMI.has(piega(w));
  const stile = (a, b) => (a === a.toUpperCase()) === (b === b.toUpperCase());
  for (const t of testi) for (const riga of t.split(/\n| {3}|[,;:()\[\]|\/]|\.(?=\s)/)) {
    const w = riga.split(/\s+/).filter(Boolean), n = w.length;
    // 1. Etichette: "Intestata a Tizio Caio", "Gentile Tizio Caio"
    const e = riga.match(/(?:intestat[aoi]\s+a|intestatario|cognome\s+e\s+nome|nome\s+e\s+cognome|nominativo|gentile|egregio|sottoscritt[oa]|sig(?:nor|nora|\.ra|\.)?|dott(?:oressa|or|\.ssa|\.)?)\s+(.+)/i);
    if (e) { const p = []; for (const x of e[1].split(/\s+/)) { if (buono(x) || (p.length && PART.has(piega(x)))) p.push(x); else break; if (p.length === 4) break; } while (p.length && PART.has(piega(p.at(-1)))) p.pop(); if (p.length > 1) out.add(p.join(' ')); }
    for (let i = 0; i < n; i++) {
      // 2. Nome proprio accanto a una parola con la maiuscola: "Mario Rossi", "ROSSI MARIO", "Anna De Luca"
      if (nome(w[i])) {
        if (/^(?:via|viale|piazza|piazzale|corso|largo|vicolo|strada|san|santa|santo)$/i.test(w[i - 1] || '')) continue;
        let z = i; while (nome(w[z + 1] || '') && stile(w[i], w[z + 1])) z++;
        let k = z + 1; while (PART.has(piega(w[k] || '')) && /^\p{Lu}/u.test(w[k])) k++;
        if (w[k] && buono(w[k]) && stile(w[i], w[k])) { out.add(w.slice(i, k + 1).join(' ')); }
        else if (i && buono(w[i - 1]) && stile(w[i], w[i - 1])) { let a = i - 1; while (a && PART.has(piega(w[a - 1])) && /^\p{Lu}/u.test(w[a - 1])) a--; out.add(w.slice(a, z + 1).join(' ')); }
        else if (z > i) out.add(w.slice(i, z + 1).join(' '));
        i = z;
      }
    }
    // 3. Conferma dal codice fiscale: riconosce anche nomi fuori elenco
    if (codici.size) for (let i = 0; i < n; i++) if (maiusc(w[i])) for (let l1 = 1; l1 <= 3; l1++) for (let l2 = 1; l2 <= 2; l2++) {
      const a = w.slice(i, i + l1), b = w.slice(i + l1, i + l1 + l2); if (b.length < l2 || ![...a, ...b].every(maiusc)) continue;
      const A = a.join(''), B = b.join('');
      if (codici.has(cCog(A) + cNom(B)) || codici.has(cCog(B) + cNom(A))) out.add([...a, ...b].join(' '));
    }
  }
  return [...out];
}
/** Parti di un nome da cercare anche da sole ("ROSSI" senza "MARIO"). */
export const parti = p => p.split(/\s+/).filter(x => x.replace(/[^\p{L}]/gu, '').length > 3 && !PART.has(piega(x)));

const M = "\\p{Lu}[\\p{L}'’]+", D = "(?:di|del|della|dei|delle|d['’]|e|per|DI|DEL|DELLA|DEI|DELLE|E|PER)";
export const BANCHE = [
  new RegExp(`(?<![\\p{L}])(?:Banca|BANCA|Banco|BANCO|Cassa di Risparmio|CASSA DI RISPARMIO|Cassa Rurale|CASSA RURALE|Credito Cooperativo|CREDITO COOPERATIVO|BCC|Bcc)(?: +${D}?(?: *${M})){1,4}`, 'gu'),
  /(?<![\p{L}])(?:uni ?credit|intesa ?san ?paolo|fideuram|bper|banco ?bpm|monte dei paschi(?: di siena)?|cr[eé]dit agricole|cari ?parma|mediolanum|fineco(?: ?bank)?|widiba|che ?banca|mediobanca|banco ?posta|poste italiane|poste ?pay|credem|credito emiliano|deutsche bank|bnp paribas|popolare di sondrio|illimity|isybank|buddy ?bank|revolut|n26|bunq|satispay|findomestic|ibl banca|bibanca|biver banca|cassa depositi e prestiti)(?![\p{L}])/giu,
  /(?<![\p{L}\p{N}])(?:ING|BNL|MPS|BCC|BPM|HYPE|Hype|Tinaba)(?![\p{L}\p{N}])/gu,
  /(?<=(?:BIC|SWIFT)(?:\/(?:BIC|SWIFT))?[ :]*)[A-Z]{6}[A-Z0-9]{2}(?:[A-Z0-9]{3})?(?![A-Z0-9])/g];
