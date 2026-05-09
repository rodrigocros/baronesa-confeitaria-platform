/**
 * Require hook: resolve .js imports to .ts files for ts-node-dev.
 * Same purpose as Jest's moduleNameMapper "^(\\.{1,2}/.*)\\.js$": "$1"
 */
const Module = require('module');
const originalResolveFilename = Module._resolveFilename;

Module._resolveFilename = function (request, parent, isMain, options) {
  if (
    request.endsWith('.js') &&
    parent &&
    parent.filename &&
    !parent.filename.includes('node_modules') &&
    !parent.filename.includes('dist' + require('path').sep)
  ) {
    const tsRequest = request.slice(0, -3) + '.ts';
    try {
      return originalResolveFilename.call(this, tsRequest, parent, isMain, options);
    } catch (_) {
      // fall through to original .js resolution
    }
  }
  return originalResolveFilename.call(this, request, parent, isMain, options);
};
