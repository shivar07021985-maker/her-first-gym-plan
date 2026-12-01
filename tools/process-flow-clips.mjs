// Turns raw generated clips (flow/raw/<exerciseId>.mp4) into app-ready loops:
// square crop, one clean loop (optionally ping-pong), poster frame, small size.
// Usage: node tools/process-flow-clips.mjs [--pingpong] [--size 480] [--start 0.5 --dur 4]
//   Per-clip overrides go in flow/clips.json: { "legPress": { "start": 1.2, "dur": 4, "pingpong": false, "cropX": 0.5 } }
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';

const args = process.argv.slice(2);
const flag = (n, d) => {
  const i = args.indexOf(n);
  return i >= 0 ? args[i + 1] : d;
};
const PINGPONG = args.includes('--pingpong');
const SIZE = Number(flag('--size', '480'));
const START = Number(flag('--start', '0'));
const DUR = Number(flag('--dur', '0')); // 0 = whole clip
const RAW = 'flow/raw';
const OUT = 'public/media';
const overrides = existsSync('flow/clips.json') ? JSON.parse(readFileSync('flow/clips.json', 'utf8')) : {};

mkdirSync(OUT, { recursive: true });
const files = readdirSync(RAW).filter((f) => /\.(mp4|mov|webm)$/i.test(f));
if (files.length === 0) {
  console.log(`No clips in ${RAW}. Name them <exerciseId>.mp4 (see flow/PROMPTS.md).`);
  process.exit(0);
}

for (const f of files) {
  const id = basename(f).replace(/\.[^.]+$/, '');
  const view = (overrides[id]?.view ?? 'side');
  const o = { start: START, dur: DUR, pingpong: PINGPONG, cropX: 0.5, ...(overrides[id] ?? {}) };
  const input = join(RAW, f);
  const outMp4 = join(OUT, `${id}_${view}.mp4`);
  const outPoster = join(OUT, `${id}_${view}.webp`);

  // Default: keep the full 16:9 frame (machines need the width), trim 4% off the right edge
  // where Flow puts its sparkle mark, and scale to 640 wide. Set square: true for a centred crop.
  let vf = o.square
    ? `crop='min(iw,ih)':'min(iw,ih)':'(iw-min(iw,ih))*${o.cropX}':'(ih-min(iw,ih))/2',scale=${SIZE}:${SIZE}:flags=lanczos`
    : `crop=iw*0.96:ih:0:0,scale=640:-2:flags=lanczos`;
  const trim = [];
  if (o.start > 0) trim.push('-ss', String(o.start));
  if (o.dur > 0) trim.push('-t', String(o.dur));

  if (o.pingpong) {
    // Forward then reversed, so the loop is seamless even if start and end differ.
    vf = `${vf},split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1:a=0`;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...trim, '-i', input, '-filter_complex', vf, '-an',
      '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-crf', '27', '-preset', 'slow', '-movflags', '+faststart', outMp4]);
  } else {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...trim, '-i', input, '-vf', vf, '-an',
      '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-crf', '27', '-preset', 'slow', '-movflags', '+faststart', outMp4]);
  }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', outMp4, '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '70', outPoster]);
  console.log(`processed ${id} -> ${outMp4}`);
}
execFileSync('node', ['tools/build-media-manifest.mjs'], { stdio: 'inherit' });
