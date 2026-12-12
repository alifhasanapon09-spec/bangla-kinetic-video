// Downloads the free Noto Sans Bengali Bold font (SIL OFL) into public/.
// Run once after cloning:  node tools/fetch-font.mjs
import {createWriteStream} from 'node:fs';
import {pipeline} from 'node:stream/promises';

const url =
  'https://github.com/googlefonts/noto-fonts/raw/main/hinted/ttf/NotoSansBengali/NotoSansBengali-Bold.ttf';
const res = await fetch(url);
if (!res.ok) throw new Error(`Font download failed: ${res.status}`);
await pipeline(res.body, createWriteStream(new URL('../public/NotoSansBengali-Bold.ttf', import.meta.url)));
console.log('Font saved to public/NotoSansBengali-Bold.ttf');
