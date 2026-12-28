// Titolo: la barra nera copre un nome inventato, che si rimescola e cambia ogni volta. Clic per fermare.
const N = 'Ada Alba Aldo Amir Anna Ben Bruno Carla Chen Clara Dario Elia Elsa Emma Enzo Eva Hugo Ines Ivan Kai Lars Leo Lina Lucas Luna Maya Milo Nadia Nina Noor Omar Otto Rita Rosa Sara Theo Vera Yuki Zoe'.split(' ');
const C = 'Alvarez Bell Berg Conti Costa Diaz Farah Fox Galli Grant Haddad Ito Khan Klein Lane Leone Lopez Marsh Meyer Moreau Neri Novak Okoro Olsen Park Patel Quill Reyes Riva Sato Serra Silva Stone Tran Vidal Volta Weiss Young Zanetti'.split(' ');
const caso = a => a[Math.random() * a.length | 0], attendi = ms => new Promise(r => setTimeout(r, ms));
const mescola = s => { const a = [...s]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a.join(''); };
/** Rimescola le lettere del nome dal carattere k in poi. Usa le stesse lettere, così la larghezza non cambia. */
const strappa = (s, k) => s.slice(0, k) + mescola(s.slice(k));
export function avvia(bottone, inizio) {
  const testo = bottone.firstElementChild, calmo = matchMedia('(prefers-reduced-motion:reduce)'); let nome, fermo = false;
  const nuovo = () => { let n; do n = caso(N) + ' ' + caso(C); while (n === nome || n.length > 12); return n; };
  const vivo = async () => { while (fermo || calmo.matches || inizio.hidden || document.hidden) await attendi(300); };
  bottone.onclick = () => bottone.setAttribute('aria-pressed', fermo = !fermo);
  testo.textContent = nome = nuovo(); if (calmo.matches) bottone.classList.add('coperto');
  (async () => {
    for (;;) {
      await attendi(1500); await vivo();
      bottone.classList.add('coperto');                                             // la barra arriva mentre le lettere si rimescolano
      for (let i = 0; i < 7; i++) { testo.textContent = strappa(nome, 0); await attendi(65); }
      await attendi(250); nome = nuovo();
      const prima = bottone.offsetWidth; testo.textContent = nome; bottone.style.width = 'auto'; const dopo = bottone.offsetWidth;
      bottone.style.width = prima + 'px'; bottone.offsetWidth; bottone.style.width = dopo + 'px';   // la barra si adatta al nuovo nome
      await attendi(650); await vivo(); bottone.style.width = '';
      bottone.classList.add('via'); bottone.classList.remove('coperto');            // la barra esce e il nome si ricompone
      for (let k = 0; k <= nome.length; k++) { testo.textContent = strappa(nome, k); await attendi(60); }
      testo.textContent = nome; bottone.classList.remove('via');
    }
  })();
}
