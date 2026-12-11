import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? files(join(dir, e.name)) : e.name.endsWith('.ts') ? [join(dir, e.name)] : [],
  );
}

// The safety rules of the code itself. Returns a list of problems; empty means safe.
export function safetyProblems(root: string): string[] {
  const problems: string[] = [];
  for (const file of [...files(join(root, 'src')), ...files(join(root, 'practice'))]) {
    const name = relative(root, file);
    const text = readFileSync(file, 'utf8');
    if (/unlink|rmSync|rmdir|\.delete\(|'DELETE'|"DELETE"|XMLHttpRequest|node:net|node:https?/.test(text)) problems.push(`${name}: can delete, or reaches the network by a side door`);
    if (/\bfetch\s*\(|\bsend\s*\(|from 'undici'/.test(text) && name !== 'src/runtime/transport.ts') problems.push(`${name}: reaches the network outside the one door`);
    if (/writeFile|appendFile/.test(text) && name !== 'src/runtime/store.ts') problems.push(`${name}: writes files outside the store`);
    if (name.startsWith('src/connectors/windchill/') && /'(POST|PUT|PATCH)'/.test(text)) problems.push(`${name}: could send something to Windchill`);
    if (name.startsWith('src/core/')) {
      if (/windchill|jira|xray|odata|irillic/i.test(text)) problems.push(`${name}: the central part names a specific system`);
      if (/from '\.\.\/(connectors|runtime)/.test(text)) problems.push(`${name}: the central part depends on a connector`);
    }
  }
  return problems;
}
