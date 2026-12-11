import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import type { MediaKitDocument } from './kit';
import { mediaKitLines } from './kit';

export interface MediaKitPdfAssets {
  hockeyJpg?: Uint8Array;
  basketballJpg?: Uint8Array;
}

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const NAVY = rgb(0 / 255, 29 / 255, 66 / 255);
const GOLD = rgb(198 / 255, 161 / 255, 90 / 255);
const INK = rgb(0 / 255, 29 / 255, 66 / 255);
const PAPER = rgb(246 / 255, 243 / 255, 236 / 255);

function ascii(value: string): string {
  return value.replace(/[^\x20-\x7E]/g, '-');
}

function wrap(value: string, width = 86): string[] {
  const text = ascii(value);
  if (text.length <= width) return [text];
  const rows: string[] = [];
  let rest = text;
  while (rest.length > width) {
    let cut = rest.lastIndexOf(' ', width);
    if (cut < 24) cut = width;
    rows.push(rest.slice(0, cut).trimEnd());
    rest = rest.slice(cut).trimStart();
  }
  if (rest) rows.push(rest);
  return rows;
}

/**
 * Buyer-facing PDF. Both league marks are drawn at the same size, or neither is drawn.
 */
export async function renderMediaKitPdf(
  doc: MediaKitDocument,
  assets: MediaKitPdfAssets = {},
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const lines = mediaKitLines(doc).flatMap((line) => wrap(line));

  let page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  let y = PAGE_HEIGHT - 36;

  const paintHeader = () => {
    page.drawRectangle({ x: 0, y: PAGE_HEIGHT - 28, width: PAGE_WIDTH, height: 28, color: NAVY });
    page.drawRectangle({ x: 0, y: PAGE_HEIGHT - 32, width: PAGE_WIDTH, height: 4, color: GOLD });
    page.drawText('GOLDEN GUILD  DEMO', {
      x: 40,
      y: PAGE_HEIGHT - 20,
      size: 12,
      font: bold,
      color: GOLD,
    });
  };

  const nextPage = () => {
    page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
    page.drawRectangle({ x: 0, y: 0, width: PAGE_WIDTH, height: PAGE_HEIGHT, color: PAPER });
    paintHeader();
    y = PAGE_HEIGHT - 52;
  };

  page.drawRectangle({ x: 0, y: 0, width: PAGE_WIDTH, height: PAGE_HEIGHT, color: PAPER });
  paintHeader();
  y = PAGE_HEIGHT - 52;

  const hockey = assets.hockeyJpg;
  const basketball = assets.basketballJpg;
  if (hockey && basketball) {
    const left = await pdf.embedJpg(hockey);
    const right = await pdf.embedJpg(basketball);
    const size = 96;
    page.drawRectangle({ x: 40, y: y - size - 8, width: size + 8, height: size + 8, color: GOLD });
    page.drawRectangle({
      x: 40 + size + 24,
      y: y - size - 8,
      width: size + 8,
      height: size + 8,
      color: GOLD,
    });
    page.drawImage(left, { x: 44, y: y - size - 4, width: size, height: size });
    page.drawImage(right, { x: 44 + size + 24, y: y - size - 4, width: size, height: size });
    y -= size + 28;
  }

  for (const line of lines) {
    if (y < 48) nextPage();
    const heading =
      line === 'INVENTORY' ||
      line === 'RIGHTS BY TERRITORY AND WINDOW' ||
      line === 'PLATFORM REACH' ||
      line === 'AD AND SPONSOR INVENTORY' ||
      line === 'TECH SPECS' ||
      line === 'GOLDEN GUILD';
    page.drawText(line, {
      x: 40,
      y,
      size: heading ? 13 : 10,
      font: heading ? bold : font,
      color: INK,
    });
    y -= heading ? 18 : 14;
  }

  const bytes = await pdf.save();
  return bytes;
}
