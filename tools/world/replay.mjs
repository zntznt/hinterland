// node tools/world/replay.mjs grow 311 past nz OUTPUT_DIR
// Validate before loading world code. Avoid changing math mode in a live VM.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { math } from './runtime.mjs';

const reference = '157f5968da47639b48f4fa001d737438c6e9b33ef1cfb6b3204835318b49eace';
const [, , command, ...args] = process.argv;
const commands = ['grow','coarse-trace','convergence','outlet-history','sensitivity','history','drainage','replay-check'];
if (!commands.includes(command)) throw new Error('Expected one of ' + commands.join(', '));
if (math !== reference) {
  const flag = '--no-use-std-math-pow';
  if (process.execArgv.includes(flag)) throw new Error('Runtime failed the reference math check: ' + math);
  const result = spawnSync(process.execPath,[flag,...process.argv.slice(1)],{stdio:'inherit'});
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} else {
  const tool = new URL('./' + command + '.mjs',import.meta.url);
  process.argv = [process.execPath,fileURLToPath(tool),...args];
  await import(tool);
}
