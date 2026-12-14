const { registerHooks } = require('node:module');
const { readFileSync } = require('node:fs');
const { fileURLToPath, pathToFileURL } = require('node:url');
const path = require('node:path');
const ts = require('typescript');

// Run the actual TypeScript modules with the app's alias, without a second build.
registerHooks({
  resolve(specifier, context, next) {
    if (specifier.startsWith('@/')) {
      return { url: pathToFileURL(path.resolve(__dirname, '../src', specifier.slice(2) + '.ts')).href, shortCircuit: true };
    }
    return next(specifier, context);
  },
  load(url, context, next) {
    if (url.endsWith('.ts')) {
      const source = ts.transpileModule(readFileSync(fileURLToPath(url), 'utf8'), {
        compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
      }).outputText;
      return { format: 'commonjs', source, shortCircuit: true };
    }
    return next(url, context);
  },
});
