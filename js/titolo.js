// Titolo: le barre nere coprono un nome e un numero inventati, che si rimescolano e cambiano ogni volta. Clic per fermare.
const N = 'Ada Alba Aldo Amir Anna Ben Bruno Carla Chen Clara Dario Elia Elsa Emma Enzo Eva Hugo Ines Ivan Kai Lars Leo Lina Lucas Luna Maya Milo Nadia Nina Noor Omar Otto Rita Rosa Sara Theo Vera Yuki Zoe'.split(' ');
const C = 'Alvarez Bell Berg Conti Costa Diaz Farah Fox Galli Grant Haddad Ito Khan Klein Lane Leone Lopez Marsh Meyer Moreau Neri Novak Okoro Olsen Park Patel Quill Reyes Riva Sato Serra Silva Stone Tran Vidal Volta Weiss Young Zanetti'.split(' ');
const caso = a => a[Math.random() * a.length | 0], attendi = ms => new Promise(r => setTimeout(r, ms));
const mescola = s => { const a = [...s]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a.join(''); };
/** Rimescola le lettere del nome dal carattere k in poi. Usa le stesse lettere, così la larghezza non cambia. */
const strappa = (s, k) => s.slice(0, k) + mescola(s.slice(k));
const cifre = () => Array.from({ length: 8 }, () => Math.random() * 10 | 0).join('').replace(/^..../, '$& ');
export function avvia(bottone, inizio) {
  const pezzi = [...bottone.children], calmo = matchMedia('(prefers-reduced-motion:reduce)'); let dati = [], fermo = false;
  const nuovi = () => { let n; do n = caso(N) + ' ' + caso(C); while (n === dati[0] || n.length > 12); return [n, cifre()]; };
  const scrivi = k => pezzi.forEach((e, i) => e.textContent = strappa(dati[i], k));
  const vivo = async () => { while (fermo || calmo.matches || inizio.hidden || document.hidden) await attendi(300); };
  bottone.onclick = () => bottone.setAttribute('aria-pressed', fermo = !fermo);
  dati = nuovi(); scrivi(99); if (calmo.matches) bottone.classList.add('coperto');
  (async () => {
    for (;;) {
      await attendi(1500); await vivo();                                            // si ferma solo qui, a nome scoperto: mai con la barra nera
      bottone.classList.add('coperto');                                             // le barre arrivano mentre i caratteri si rimescolano
      for (let i = 0; i < 7; i++) { scrivi(0); await attendi(65); }
      await attendi(250); bottone.classList.add('nascosto'); dati = nuovi();                          // un nome più lungo spunterebbe dalla barra
      const prima = pezzi.map(e => e.offsetWidth); scrivi(99); pezzi.forEach(e => e.style.width = 'auto'); const dopo = pezzi.map(e => e.offsetWidth);
      pezzi.forEach((e, i) => e.style.width = prima[i] + 'px'); bottone.offsetWidth; pezzi.forEach((e, i) => e.style.width = dopo[i] + 'px');   // le barre si adattano ai nuovi dati
      await attendi(650); pezzi.forEach(e => e.style.width = ''); bottone.classList.remove('nascosto');
      bottone.classList.add('via'); bottone.classList.remove('coperto');            // le barre escono e i dati si ricompongono
      for (let k = 0; k <= Math.max(...dati.map(d => d.length)); k++) { scrivi(k); await attendi(60); }
      scrivi(99); bottone.classList.remove('via');
    }
  })();
}
