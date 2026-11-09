// Reads data out of reference/ without changing it.
// Asset scripts run in a sandbox with a stub `window`; data written into the
// .dc.html pages is cut out as JavaScript literals and evaluated the same way.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import vm from "node:vm";

export const REFERENCE = join(import.meta.dirname, "..", "..", "reference");

export function readReference(file: string): string {
  return readFileSync(join(REFERENCE, file), "utf8");
}

/** Runs reference asset scripts in one sandbox and returns its `window`. */
export function runAssets(files: string[]): Record<string, unknown> {
  const window: Record<string, unknown> = {};
  const sandbox = { window, setInterval: () => 0, clearInterval: () => undefined, console };
  vm.createContext(sandbox);
  for (const file of files) vm.runInContext(readReference(file), sandbox, { filename: file });
  return window;
}

/** The first `<script data-dc-script>` block of a page (Governance has a stray copy after </html>). */
export function pageScript(page: string): string {
  const html = readReference(page);
  const start = html.indexOf("data-dc-script");
  if (start < 0) throw new Error(`No data-dc-script in ${page}`);
  const open = html.indexOf(">", start) + 1;
  const close = html.indexOf("</script>", open);
  return html.slice(open, close);
}

/**
 * Returns the source text of the bracketed literal that follows `marker`
 * (the first `[`, `{` or `(` after it), matching brackets and skipping strings.
 */
export function literalAfter(source: string, marker: string, from = 0): string {
  const at = source.indexOf(marker, from);
  if (at < 0) throw new Error(`Marker not found: ${marker}`);
  let i = at + marker.length;
  while (i < source.length && !"[{(".includes(source[i]!)) i++;
  const begin = i;
  const stack: string[] = [];
  const pairs: Record<string, string> = { "[": "]", "{": "}", "(": ")" };
  for (; i < source.length; i++) {
    const c = source[i]!;
    if (c === "'" || c === '"' || c === "`") {
      i++;
      while (i < source.length && source[i] !== c) {
        if (source[i] === "\\") i++;
        i++;
      }
      continue;
    }
    if (pairs[c]) stack.push(pairs[c]);
    else if (c === "]" || c === "}" || c === ")") {
      if (stack.pop() !== c) throw new Error(`Unbalanced literal after ${marker}`);
      if (stack.length === 0) return source.slice(begin, i + 1);
    }
  }
  throw new Error(`Unterminated literal after ${marker}`);
}

/** Evaluates a literal with the given helper functions in scope. */
export function evaluate<T>(literal: string, scope: Record<string, unknown> = {}): T {
  const context = vm.createContext({ ...scope });
  return vm.runInContext(`(${literal})`, context) as T;
}

/** Cuts out and evaluates `marker`'s literal from a page script. */
export function pageLiteral<T>(
  page: string,
  marker: string,
  scope: Record<string, unknown> = {},
): T {
  return evaluate<T>(literalAfter(pageScript(page), marker), scope);
}
