import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const files=fs.readdirSync(path.join(root,'src')).filter(f=>f.endsWith('.js'));
for(const file of files)execFileSync(process.execPath,['--check',path.join(root,'src',file)],{stdio:'inherit'});
const dist=path.join(root,'dist');fs.mkdirSync(dist,{recursive:true});
fs.copyFileSync(path.join(root,'index.html'),path.join(dist,'index.html'));
fs.cpSync(path.join(root,'src'),path.join(dist,'src'),{recursive:true});
// The project deliberately uses only named local imports. Bundle that small subset
// into isolated module closures, giving Windows users a double-clickable HTML.
const emitted=new Set(),chunks=['"use strict";\nconst __modules=Object.create(null);'];
function emit(file) {
  if(emitted.has(file))return;
  let source=fs.readFileSync(path.join(root,'src',file),'utf8');
  const imports=[...source.matchAll(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/([^'"]+)['"];?/g)];
  for(const m of imports)emit(m[2]);
  const exports=[...source.matchAll(/export\s+(?:const|let|function|class)\s+(\w+)/g)].map(m=>m[1]);
  source=source.replace(/import\s*\{([^}]+)\}\s*from\s*['"]\.\/([^'"]+)['"];?/g,(_,names,dep)=>`const {${names}}=__modules[${JSON.stringify(dep)}];`)
    .replace(/export\s+(?=(?:const|let|function|class)\b)/g,'');
  if(/(^|\n)\s*(import|export)\s/.test(source))throw Error(`Unsupported module syntax in ${file}`);
  chunks.push(`(()=>{\n${source}\n__modules[${JSON.stringify(file)}]={${exports.join(',')}};\n})();`);emitted.add(file);
}
emit('app.js');const bundle=chunks.join('\n');new vm.Script(bundle);
const css=fs.readFileSync(path.join(root,'src/styles.css'),'utf8');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8')
  .replace('<link rel="stylesheet" href="./src/styles.css">',`<style>${css}</style>`)
  .replace('<script type="module" src="./src/app.js"></script>',`<script>${bundle.replaceAll('</script','<\\/script')}</script>`);
fs.writeFileSync(path.join(dist,'play.html'),html);
execFileSync(process.execPath,[path.join(root,'scripts/create-demo.mjs'),path.join(dist,'saves')],{stdio:'inherit'});
console.log(`Build complete: ${files.length} checked modules + index.html + CSS -> dist/; standalone: dist/play.html; experience saves: dist/saves/`);
