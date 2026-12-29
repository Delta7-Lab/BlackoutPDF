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
export async function paint(page, scale, giro) {
  const vp = vista(page, scale, giro), c = document.createElement('canvas');
  c.width = Math.round(vp.width); c.height = Math.round(vp.height);
  await page.render({ canvas: c, viewport: vp }).promise;
  return c;
}
