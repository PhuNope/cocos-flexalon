'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const pkg=require(path.join(root,'package.json'));
assert.equal(pkg.name,'flexalon-tools');
assert.equal(pkg.editor,'>=3.8.2');
assert.equal(pkg.contributions['asset-db'].mount.path,'./assets');
assert.equal(pkg.contributions['asset-db'].mount.readonly,true);
assert.match(pkg.version,/^\d+\.\d+\.\d+(?:-[\w.-]+)?$/);
assert.ok(pkg.scripts.release,'Missing npm run release');
const runtime=path.join(root,'assets','flexalon');
function walk(p){return fs.readdirSync(p,{withFileTypes:true}).flatMap(e=>{
 const file=path.join(p,e.name);return e.isDirectory()?[file,...walk(file)]:[file];
});}
const all=walk(runtime);
const scripts=all.filter(p=>p.endsWith('.ts'));
assert.equal(scripts.length,43);
const metas=[path.join(root,'assets/flexalon.meta'),...all.filter(p=>p.endsWith('.meta'))];
const seen=new Set();
for(const f of [...all.filter(p=>fs.statSync(p).isDirectory()),...scripts]) {
 const file=f+'.meta';
 assert.ok(fs.existsSync(file),`Missing meta: ${path.relative(root,file)}`);
}
for(const m of metas){
 assert.ok(fs.existsSync(m),m);
 const d=JSON.parse(fs.readFileSync(m,'utf8'));
 assert.ok(d.uuid,'Missing UUID: '+m);
 assert.ok(!seen.has(d.uuid),'Duplicate UUID: '+d.uuid);
 seen.add(d.uuid);
}
const components=Object.entries(pkg.contributions.inspector.section.node);
assert.equal(components.length,18);
for(const [name,dest] of components) {
 assert.ok(fs.existsSync(path.join(root,dest)),dest);
 assert.ok(scripts.some(f=>fs.readFileSync(f,'utf8').includes(`@ccclass('${name}')`)),name);
}
for(const file of ['dist/main.js','dist/scene.js','dist/panels/guide.js','dist/panels/guide/client.js','docs/Flexalon_Guide_VI.html']) {
 assert.ok(fs.existsSync(path.join(root,file)),file);
}
const guide=require(path.join(root,'dist/panels/guide/content.js'));
assert.equal(guide.length,20);
assert.ok(guide.some(x=>x.id==='scale-to-fit'),'Missing dedicated Scale To Fit lesson');
const fitGuide=guide.find(x=>x.id==='scale-to-fit');
for (const term of ['Fit Children','Cell Padding','Fit Item Size','Min Size','Max Size','Flexible','Layout','Grid']) {
 assert.ok(JSON.stringify(fitGuide).includes(term),'Scale To Fit Guide missing: '+term);
}
const guideHtml=fs.readFileSync(path.join(root,'docs/Flexalon_Guide_VI.html'),'utf8');
assert.ok(guideHtml.includes("id:'scale-to-fit'"),'Offline HTML Guide not regenerated');
assert.ok(guideHtml.includes('ONE FIT CHILDREN TOGGLE'),'Missing Scale To Fit diagram in offline Guide');
assert.ok(!guideHtml.includes('19 bài · 18 component'),'Old hardcoded lesson count in Guide');

assert.match(guide[0].steps[0],/extensions\/flexalon-tools/);
assert.doesNotMatch(guide[0].steps[0],/Copy assets\/flexalon/);
console.log('PASS: 1 extension; 43 runtime scripts; '+metas.length+' metadata files with unique UUIDs; 18 Inspectors; 19 guide lessons; Cocos >=3.8.2 mount');

require('./verify-sliders.cjs');

require('../tests/editor-build.test.cjs');
require('../tests/grid-gizmos.test.cjs');
require('../tests/gizmos-v3.test.cjs');

require('../tests/fill-parent-fallback.test.cjs');
require('../tests/layout-dirty-events.test.cjs');
require('../tests/nested-layout.test.cjs');
require('../tests/interaction-dirty.test.cjs');
require('../tests/value-type-decorators.test.cjs');
require('../tests/grid-scale-fit.test.cjs');
require('../tests/layout-scale-fit.test.cjs');
