// Turns this project's Claude Code chat transcripts into readable Markdown, one file per session,
// so the conversation history lives in git (docs-private) and survives a lost or corrupted machine.
//
//   node scripts/export-chat-history.mjs                 export every session for this folder
//   node scripts/export-chat-history.mjs --out <dir>     write somewhere else (default docs-private/chat-history)
//
// Keeps: your messages, Claude's replies, and a one-line note per tool action.
// Drops: hidden reasoning, raw tool output, system reminders and internal records.
// Redacts email addresses. Safe to re-run: files are overwritten, never deleted.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const outDir = path.resolve(args.includes('--out') ? args[args.indexOf('--out') + 1] : path.join(repoRoot, 'docs-private', 'chat-history'));

/** Claude Code keys its project folder by the working-directory path with every non-alphanumeric
 *  character replaced by "-". Also accept the other drive-letter case. */
function transcriptDirs() {
  const base = path.join(os.homedir(), '.claude', 'projects');
  const key = repoRoot.replace(/[^A-Za-z0-9]/g, '-');
  const candidates = new Set([key, key.charAt(0).toLowerCase() + key.slice(1), key.charAt(0).toUpperCase() + key.slice(1)]);
  // Sessions from where the project used to live (before it moved out of OneDrive).
  for (const extra of (process.env.CHAT_HISTORY_EXTRA_KEYS ?? '').split(',').filter(Boolean)) candidates.add(extra);
  // Windows paths are case-insensitive, so the same folder can match twice: dedupe by real path.
  const seen = new Set();
  return [...candidates]
    .map((name) => path.join(base, name))
    .filter((dir) => fs.existsSync(dir))
    .filter((dir) => {
      const real = fs.realpathSync.native(dir).toLowerCase();
      if (seen.has(real)) return false;
      seen.add(real);
      return true;
    });
}

const emails = new Set();
try {
  const own = execSync('git config user.email', { cwd: repoRoot }).toString().trim();
  if (own) emails.add(own);
} catch {
  // No git email configured; the generic pattern below still applies.
}
function redact(text) {
  let out = text;
  for (const email of emails) out = out.split(email).join('[email]');
  return out.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, (match) => (match.endsWith('anthropic.com') ? match : '[email]'));
}

/** User text minus the wrappers the harness adds (system reminders, IDE context, command plumbing). */
function cleanUserText(text) {
  const command = text.match(/<command-name>([^<]*)<\/command-name>/);
  let out = text
    .replace(/<system-reminder>[\s\S]*?<\/system-reminder>/g, '')
    .replace(/<ide_opened_file>[\s\S]*?<\/ide_opened_file>/g, '')
    .replace(/<ide_selection>[\s\S]*?<\/ide_selection>/g, '')
    .replace(/<local-command-caveat>[\s\S]*?<\/local-command-caveat>/g, '')
    .replace(/<local-command-stdout>[\s\S]*?<\/local-command-stdout>/g, '')
    .replace(/<command-(name|message|args)>[\s\S]*?<\/command-\1>/g, '')
    .trim();
  // A slash command expands into its whole skill file; keep just the command.
  if (command) {
    if (/^Base directory for this skill:/.test(out)) out = '';
    out = `\`${command[1].trim()}\`${out ? `\n\n${out}` : ''}`;
  }
  if (/^Base directory for this skill:/.test(out)) return '';
  return out;
}

function toolNote(block) {
  const input = block.input ?? {};
  const detail = input.description || input.file_path || input.pattern || input.skill || input.prompt?.slice(0, 80) || input.command?.slice(0, 80) || '';
  return `- _${block.name}${detail ? `: ${String(detail).replace(/\s+/g, ' ').trim()}` : ''}_`;
}

function exportSession(file) {
  const records = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).flatMap((line) => {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });
  let title = '';
  const parts = [];
  let toolRun = [];
  const flushTools = () => {
    if (toolRun.length) parts.push(toolRun.join('\n'));
    toolRun = [];
  };
  let first = null;
  let last = null;

  for (const record of records) {
    if (record.type === 'ai-title' && (record.aiTitle || record.title)) title = record.aiTitle || record.title;
    if (record.isSidechain || record.isMeta) continue;
    if (record.timestamp) {
      first ??= record.timestamp;
      last = record.timestamp;
    }
    const content = record.message?.content;
    if (record.type === 'user') {
      const texts = typeof content === 'string' ? [content] : (content ?? []).filter((c) => c.type === 'text').map((c) => c.text);
      const text = cleanUserText(texts.join('\n\n'));
      if (!text) continue;
      flushTools();
      parts.push(`### You\n\n${text}`);
    } else if (record.type === 'assistant') {
      for (const block of content ?? []) {
        if (block.type === 'text' && block.text.trim()) {
          flushTools();
          parts.push(`### Claude\n\n${block.text.trim()}`);
        } else if (block.type === 'tool_use') {
          toolRun.push(toolNote(block));
        }
      }
    }
  }
  flushTools();
  if (!parts.length) return null;

  const id = path.basename(file, '.jsonl');
  const day = (first ?? '').slice(0, 10) || 'undated';
  const name = `${day}-${id.slice(0, 8)}.md`;
  const header = [
    `# ${title || 'Claude Code session'}`,
    '',
    `Session \`${id}\` · ${first ?? '?'} to ${last ?? '?'} (UTC)`,
    '',
    'Exported by `scripts/export-chat-history.mjs`: messages and replies only; tool actions are one-line notes; hidden reasoning and raw tool output are left out.',
    '',
    '---',
    '',
  ].join('\n');
  fs.writeFileSync(path.join(outDir, name), redact(header + parts.join('\n\n') + '\n'));
  return name;
}

fs.mkdirSync(outDir, { recursive: true });
const dirs = transcriptDirs();
if (!dirs.length) {
  console.error('No Claude Code transcripts found for this folder.');
  process.exit(1);
}
let count = 0;
for (const dir of dirs) {
  for (const entry of fs.readdirSync(dir)) {
    if (!entry.endsWith('.jsonl')) continue;
    const name = exportSession(path.join(dir, entry));
    if (name) {
      count += 1;
      console.log(`wrote ${name}`);
    }
  }
}
console.log(`${count} session(s) exported to ${path.relative(repoRoot, outDir) || outDir}`);
