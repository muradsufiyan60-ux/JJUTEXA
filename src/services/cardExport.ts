/**
 * High-resolution export helpers for the digital membership card.
 * The heavy libraries are dynamically imported so they never enter the
 * initial public bundle.
 */

const EXPORT_PIXEL_RATIO = 3; // ~500 DPI at credit-card size
const MIN_EXPORT_WIDTH = 1900; // keep mobile previews crisp in print exports

async function waitForCardAssets(node: HTMLElement): Promise<void> {
  if (typeof document !== 'undefined' && 'fonts' in document) {
    try {
      await document.fonts.ready;
    } catch {
      /* fonts API unavailable — continue with fallbacks */
    }
  }

  const images = Array.from(node.querySelectorAll('img'));
  await Promise.all(
    images.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          const done = () => resolve();
          img.addEventListener('load', done, { once: true });
          img.addEventListener('error', done, { once: true });
          // Never hang the export on a broken image.
          window.setTimeout(done, 4000);
        })
    )
  );
}

async function renderCard(node: HTMLElement): Promise<string> {
  await waitForCardAssets(node);
  const { toPng } = await import('html-to-image');
  const width = node.offsetWidth;
  const height = node.offsetHeight;
  // The on-screen preview is smaller on phones, so raise the device ratio to
  // keep every export at a consistent, print-ready resolution.
  const pixelRatio = Math.min(
    8,
    Math.max(EXPORT_PIXEL_RATIO, MIN_EXPORT_WIDTH / Math.max(width, 1))
  );
  return toPng(node, {
    pixelRatio,
    // cacheBust breaks blob: URLs (it appends a query string), and the card's
    // photo is resolved to a blob URL — so it must stay off.
    cacheBust: false,
    width,
    height,
    style: { transform: 'none', animation: 'none' },
  });
}

function triggerDownload(href: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function cardFileBaseName(studentId: string): string {
  const safe = studentId.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return `JJUTEXA-Membership-ID-${safe || 'member'}`;
}

export async function downloadCardImage(node: HTMLElement, fileName: string): Promise<void> {
  const dataUrl = await renderCard(node);
  triggerDownload(dataUrl, `${fileName}.png`);
}

export async function downloadCardPdf(node: HTMLElement, fileName: string): Promise<void> {
  const dataUrl = await renderCard(node);
  const { jsPDF } = await import('jspdf');
  // ISO/IEC 7810 ID-1 credit card size: 85.6mm x 53.98mm.
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: [85.6, 53.98],
    compress: true,
  });
  pdf.addImage(dataUrl, 'PNG', 0, 0, 85.6, 53.98, undefined, 'FAST');
  pdf.save(`${fileName}.pdf`);
}
