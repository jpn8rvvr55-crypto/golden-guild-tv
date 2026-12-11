import { deflateSync } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const navy = [0x00, 0x1d, 0x42];
const gold = [0xc6, 0xa1, 0x5a];

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      const mask = -(c & 1);
      c = (c >>> 1) ^ (0xedb88320 & mask);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const name = Buffer.from(type);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])), 0);
  return Buffer.concat([length, name, data, crc]);
}

function solidPng(width, height) {
  const border = Math.max(4, Math.round(Math.min(width, height) * 0.045));
  const stripe = Math.max(4, Math.round(height * 0.08));
  const mid = Math.floor(height / 2);
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const row = (width * 4 + 1) * y;
    raw[row] = 0;
    const stripeOn = y >= mid - stripe / 2 && y < mid + stripe / 2;
    for (let x = 0; x < width; x += 1) {
      const edge = x < border || y < border || x >= width - border || y >= height - border;
      const color = edge || stripeOn ? gold : navy;
      const offset = row + 1 + x * 4;
      raw[offset] = color[0];
      raw[offset + 1] = color[1];
      raw[offset + 2] = color[2];
      raw[offset + 3] = 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const files = [
  ['apps/app/assets/brand/icon-1024.png', 1024, 1024],
  ['apps/app/assets/brand/favicon-48.png', 48, 48],
  ['apps/app/assets/tv/banner-400x240.png', 400, 240],
  ['apps/app/assets/tv/icon-400x240.png', 400, 240],
  ['apps/app/assets/tv/icon-800x480.png', 800, 480],
  ['apps/app/assets/tv/icon-1280x768.png', 1280, 768],
  ['apps/app/assets/tv/shelf-1920x720.png', 1920, 720],
  ['apps/app/assets/tv/shelf-3840x1440.png', 3840, 1440],
  ['apps/app/assets/tv/shelf-wide-2320x720.png', 2320, 720],
  ['apps/app/assets/tv/shelf-wide-4640x1440.png', 4640, 1440],
];

for (const [file, width, height] of files) {
  const target = path.join(root, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, solidPng(width, height));
  console.log(file, width, height);
}
