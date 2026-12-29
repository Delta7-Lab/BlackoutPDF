// Apre i PDF con pdf.js (copia locale in vendor/, nessun file esterno).
let lib;
const V = new URL('../vendor/pdfjs/', import.meta.url).href;
export async function getLib() {
  if (!lib) { lib = await import('../vendor/pdfjs/pdf.min.mjs'); lib.GlobalWorkerOptions.workerSrc = V + 'pdf.worker.min.mjs'; }
  return lib;
}
export async function open(data) {
  const L = await getLib();
  const task = L.getDocument({ data, verbosity: 0, cMapUrl: V + 'cmaps/', standardFontDataUrl: V + 'standard_fonts/', wasmUrl: V + 'wasm/', iccUrl: V + 'iccs/' });
  return { task, d: await task.promise };
}
/** giro: gradi da aggiungere alle pagine scansionate di traverso. */
export const vista = (page, scale, giro = 0) => page.getViewport({ scale, rotation: (page.rotate + giro) % 360 });
/** La pagina in grigi, k = pixel per punto. */
export async function grigi(page, k, giro) {
  const c = await paint(page, k, giro), w = c.width, h = c.height, p = c.getContext('2d').getImageData(0, 0, w, h).data, d = new Uint8Array(w * h); c.width = 0;
  for (let i = 0, j = 0; j < d.length; i += 4, j++) d[j] = (p[i] * 77 + p[i + 1] * 150 + p[i + 2] * 29) >> 8;
  return { d, w, h, k };
}
export async function paint(page, scale, giro) {
  const vp = vista(page, scale, giro), c = document.createElement('canvas');
  c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  await page.render({ canvas: c, viewport: vp }).promise;
  return c;
}
