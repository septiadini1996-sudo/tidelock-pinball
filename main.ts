// EMBERTIDE — grader handoff program (Node 22, standard library only).
//
// What this file does, in order:
//   1. works out where the graded output belongs (MAKEFUN_OUTPUT_DIR when set, else /output),
//   2. stages this directory's static game/ tree and the screenshots/ folder into it,
//   3. asks the vendored make.fun library to summarise the staged tree as dossier.json.
// If the library refuses the entry, this program prints every refusal it can find on its own
// (the library stops at the first) and finishes with exit code 1, so a local run shows the
// whole problem list before anything is submitted.

import * as fs from 'node:fs';
import * as path from 'node:path';
import {
  fileURLToPath,
} from 'node:url';
import * as kit from './vendor/makefun-game.ts';
import type { DossierCaps } from './vendor/makefun-game.ts';

// ---- the scorer's limits for this competition, named once and used everywhere below ----

const TEXT_BUDGET_BYTES = 160 * 1024; // dossier text ceiling
const SHOT_COUNT_LIMIT = 4; // screenshots the judge will look at, cover first
const SHOT_SIZE_LIMIT = 256 * 1024; // per-screenshot byte ceiling
const TREE_ENTRY_LIMIT = 993; // files + directories allowed under game/
const TREE_SIZE_LIMIT = 48 * 1024 * 1024; // total bytes allowed under game/
const PATH_BYTE_LIMIT = 1000; // longest allowed path under game/, in bytes

const ENTRY_CAPS: DossierCaps = {
  text_max_bytes: TEXT_BUDGET_BYTES,
  screenshots: { max: SHOT_COUNT_LIMIT, max_bytes: SHOT_SIZE_LIMIT },
  game_max_files: TREE_ENTRY_LIMIT,
  game_max_bytes: TREE_SIZE_LIMIT,
  game_path_max_bytes: PATH_BYTE_LIMIT,
};

// ---- small shared helpers ----

const NUMBERS = new Intl.NumberFormat('en-US');
const show = (value: number): string => NUMBERS.format(value);

function isDirectory(target: string): boolean {
  try {
    return fs.lstatSync(target).isDirectory();
  } catch {
    return false;
  }
}

// Directory entries of `target`, or null (recording why) when it cannot be listed.
function listEntries(target: string, label: string, problems: string[]): fs.Dirent[] | null {
  try {
    return fs.readdirSync(target, { withFileTypes: true });
  } catch {
    problems.push(`dossier: ${label} cannot be read`);
    return null;
  }
}

// ---- staging ----

function sourceDir(): string {
  return fileURLToPath(new URL('.', import.meta.url));
}

function targetDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv === undefined ? '/output' : fromEnv;
}

function stageGame(from: string, to: string): void {
  fs.mkdirSync(to, { recursive: true });
  fs.cpSync(path.join(from, 'game'), path.join(to, 'game'), { recursive: true });
  const shotsOut = path.join(to, 'screenshots');
  fs.mkdirSync(shotsOut, { recursive: true });
  const shotsIn = path.join(from, 'screenshots');
  if (fs.existsSync(shotsIn)) {
    fs.cpSync(shotsIn, shotsOut, { recursive: true });
  }
}

// ---- refusal audit: the same ground buildDossier covers, walked without stopping early ----

interface TreeSurvey {
  entryCount: number;
  byteTotal: number;
  files: Array<{ rel: string; bytes: number }>;
  directories: string[];
  perTopLevel: Map<string, number>;
  overlongPaths: string[];
}

function surveyTree(root: string, problems: string[]): TreeSurvey {
  const survey: TreeSurvey = {
    entryCount: 0,
    byteTotal: 0,
    files: [],
    directories: [],
    perTopLevel: new Map(),
    overlongPaths: [],
  };
  const visit = (rel: string): void => {
    const here = rel === '' ? root : path.join(root, rel);
    const entries = listEntries(here, rel === '' ? 'game/' : `game/${rel}/`, problems);
    if (entries === null) return;
    for (const entry of entries) {
      const childRel = rel === '' ? entry.name : `${rel}/${entry.name}`;
      survey.entryCount += 1;
      if (rel !== '') {
        const top = childRel.split('/')[0] as string;
        survey.perTopLevel.set(top, (survey.perTopLevel.get(top) ?? 0) + 1);
      }
      if (Buffer.byteLength(childRel) > PATH_BYTE_LIMIT) survey.overlongPaths.push(childRel);
      const stat = fs.lstatSync(path.join(root, childRel));
      if (stat.isDirectory()) {
        survey.directories.push(childRel);
        visit(childRel);
      } else if (stat.isFile()) {
        survey.files.push({ rel: childRel, bytes: stat.size });
        survey.byteTotal += stat.size;
      } else {
        problems.push(`dossier: game/${childRel} is a symbolic link or special file (game/ holds plain files and directories only)`);
      }
    }
  };
  visit('');
  return survey;
}

function auditGameTree(dir: string, problems: string[]): void {
  const root = path.join(dir, 'game');
  if (!isDirectory(root)) {
    problems.push('dossier: game/ is missing or not a directory (it is a directory of static files, its index.html at its root)');
    return;
  }
  const survey = surveyTree(root, problems);

  for (const rel of survey.overlongPaths.slice(0, 5)) {
    problems.push(`dossier cap: game/${rel} is a path of ${show(Buffer.byteLength(rel))} bytes (max ${show(PATH_BYTE_LIMIT)})`);
  }
  if (survey.overlongPaths.length > 5) {
    problems.push(`dossier cap: ... and ${show(survey.overlongPaths.length - 5)} more paths under game/ over ${show(PATH_BYTE_LIMIT)} bytes`);
  }

  if (survey.entryCount > TREE_ENTRY_LIMIT) {
    const busiest = [...survey.perTopLevel.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([top, count]) => `game/${top}/ (${show(count)})`);
    const suffix = busiest.length > 0 ? `; the most in ${busiest.join(', ')}` : '';
    problems.push(`dossier cap: game/ has ${show(survey.entryCount)} files and directories (max ${show(TREE_ENTRY_LIMIT)})${suffix}`);
  }

  if (survey.byteTotal > TREE_SIZE_LIMIT) {
    const largest = [...survey.files]
      .sort((a, b) => b.bytes - a.bytes)
      .slice(0, 3)
      .map((f) => `game/${f.rel} (${show(f.bytes)} bytes)`);
    problems.push(`dossier cap: game/'s files come to ${show(survey.byteTotal)} bytes (max ${show(TREE_SIZE_LIMIT)}); the largest: ${largest.join(', ')}`);
  }

  const indexFile = survey.files.find((f) => f.rel === 'index.html');
  if (survey.directories.includes('index.html')) {
    problems.push('dossier: game/index.html is a directory, not the page');
  } else if (indexFile === undefined) {
    problems.push("dossier: game/index.html is missing (the page a browser opens, at game/'s root)");
  } else if (indexFile.bytes > kit.INDEX_HTML_MAX_BYTES) {
    problems.push(`dossier cap: game/index.html is ${show(indexFile.bytes)} bytes (max ${show(kit.INDEX_HTML_MAX_BYTES)})`);
  }
}

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const SHOT_NAME_PATTERN = /^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/;

function startsWithPng(bytes: Buffer): boolean {
  return PNG_SIGNATURE.every((byte, i) => bytes[i] === byte);
}

function startsWithJpeg(bytes: Buffer): boolean {
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function firstBytes(target: string, count: number): Buffer {
  const head = Buffer.alloc(count);
  const fd = fs.openSync(target, 'r');
  try {
    fs.readSync(fd, head, 0, count, 0);
  } finally {
    fs.closeSync(fd);
  }
  return head;
}

function auditScreenshots(dir: string, problems: string[]): void {
  const shotsDir = path.join(dir, 'screenshots');
  if (!isDirectory(shotsDir)) {
    problems.push('dossier: screenshots/ is missing or not a directory (it holds your PNG or JPEG screenshots, the first by name the cover)');
    return;
  }
  // The scorer's own hard maxima bind even if this entry's caps were set looser.
  const countLimit = Math.min(ENTRY_CAPS.screenshots?.max ?? kit.DOSSIER_MAX_IMAGES, kit.DOSSIER_MAX_IMAGES);
  const sizeLimit = Math.min(ENTRY_CAPS.screenshots?.max_bytes ?? kit.DOSSIER_MAX_BYTES, kit.DOSSIER_MAX_BYTES);

  const listed = listEntries(shotsDir, 'screenshots/', problems) ?? [];
  const names = listed
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  if (names.length === 0) {
    problems.push('dossier: screenshots/ holds no image (the first by name is the cover)');
  }
  if (names.length > countLimit) {
    problems.push(`dossier cap: screenshots/ has ${show(names.length)} files (max ${show(countLimit)}): ${names.join(', ')}`);
  }
  for (const name of names) {
    const target = path.join(shotsDir, name);
    if (!SHOT_NAME_PATTERN.test(name)) {
      problems.push(`dossier: screenshots/${name}: a name is letters, digits and . _ -, 1 to 128 characters, not starting with . or -`);
    }
    const size = fs.lstatSync(target).size;
    if (size > sizeLimit) {
      problems.push(`dossier cap: screenshots/${name} is ${show(size)} bytes (max ${show(sizeLimit)})`);
    }
    const head = firstBytes(target, PNG_SIGNATURE.length);
    if (!startsWithPng(head) && !startsWithJpeg(head)) {
      problems.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG (screenshots/ holds only the images: keep a file such as shots.json beside it)`);
    }
  }
}

function collectRefusals(dir: string): string[] {
  const problems: string[] = [];
  auditGameTree(dir, problems);
  auditScreenshots(dir, problems);
  return problems;
}

function describeRefusal(dir: string, err: Error): string {
  let problems: string[] = [];
  try {
    problems = collectRefusals(dir);
  } catch {
    problems = []; // a file vanished mid-audit; the library's own message below still stands
  }
  if (problems.length === 0) {
    return `main.ts: no dossier.json written: ${err.message}`;
  }
  const headline = `main.ts: no dossier.json written: buildDossier refuses this entry (${problems.length === 1 ? '1 reason' : `${problems.length} reasons`}):`;
  const body = problems.map((line) => `  ${line}`);
  const footnote = `(buildDossier stopped at the first it met: ${err.message})`;
  return [headline, ...body, footnote].join('\n');
}

// ---- the run itself ----

function main(): void {
  const from = sourceDir();
  const to = targetDir();
  stageGame(from, to);
  try {
    const dossier = kit.buildDossier(to, ENTRY_CAPS);
    fs.writeFileSync(path.join(to, 'dossier.json'), dossier);
  } catch (failure) {
    if (!(failure instanceof kit.DossierError)) throw failure;
    console.error(describeRefusal(to, failure));
    process.exitCode = Number(true);
  }
}

main();
