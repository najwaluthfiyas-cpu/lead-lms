import { build } from 'vite';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';

// Filenames are hashed. Check the actual module graph AND emitted assets.
const graph = new Set();
await build({ mode:'production',plugins:[{
  name:'check-production-boundary',
  generateBundle(_options,bundle) {
    for (const chunk of Object.values(bundle)) {
      if (chunk.type==='chunk') for (const id of Object.keys(chunk.modules)) graph.add(id.replaceAll('\\','/'));
    }
  },
}] });
const paths = [...graph].join('\n');
assert.match(paths,/src\/lib\/firebase\.ts/);
assert.doesNotMatch(paths,/\/(?:src\/demo|tests\/local)\//);
let files = 0;
for (const name of await readdir('dist',{recursive:true})) {
  assert.doesNotMatch(name,/(?:^|\/)(?:src\/demo|tests\/local)\//);
  if (!/\.(?:html|js|map|json)$/.test(name)) continue;
  files++;
  const output = await readFile('dist/'+name,'utf8');
  assert.equal(/sample-session|sample27_only|sample23flow|tests\/local|src\/demo\/|demoFetch|Google is disabled for Sample accounts/.test(output),
    false,'Unexpected test entry in '+name);
}
assert.ok(files>0);
console.log('Production boundary verified:',graph.size,'modules and',files,'assets');
