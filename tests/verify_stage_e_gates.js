'use strict';
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const checks = require('../homepage_acceptance.js');
const meta = require('../homepage_rebuild/01_CANONICAL_METADATA_SPEC_AND_MODULE.js');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root,p),'utf8');
const home = read('dist/index.html'), assurance = read('dist/research-assurance/index.html'), css=read('dist/style.css'), clientJs=read('dist/script.js');
const claims=JSON.parse(read('dist/claims.json')).claims, manifest=JSON.parse(read('dist/corpus-manifest.json'));
const articles=manifest.articles.map(a=>({num:a.num,slug:a.slug,parts:a.chunks}));
const proofCounts={conformance:45,evidence:20,schemas:12,manifestFiles:39};
const files=[{name:'README.md',text:read('README.md')}];
const resolve=route=>({exists:fs.existsSync(path.join(root,'dist',route.replace(/^\//,''),'index.html')) || fs.existsSync(path.join(root,'dist',route.replace(/^\//,'')))});
const sim={meta,home,clientJs};
const canonical={articles,meta,home,assurance,files,claims,manifest,proofCounts};
const nojs={articles,meta,home,resolve};
const clone=x=>JSON.parse(JSON.stringify(x));
const failures=[];
function reject(label, fn) { assert.throws(fn, undefined, label); failures.push(label); }
function contractInHome(m) { const value=JSON.stringify({controls:m.STANDING_SIMULATION_CONTRACT.controls,outcomes:m.STANDING_SIMULATION_CONTRACT.outcomes}).replace(/</g,'\\u003c');return home.replace(/(<script type="application\/json" id="standing-contract">)[\s\S]*?(<\/script>)/,(_,a,b)=>a+value+b); }
checks.checkSimulator(sim);checks.checkCanonical(canonical);checks.checkNoJs(nojs);checks.checkContrast({css});checks.checkClaims({meta,home,claims});
reject('simulator rejects a missing shared evaluator',()=>checks.checkSimulator({...sim,clientJs:'no evaluator'}));
{const m=clone(meta);m.STANDING_SIMULATION_CONTRACT.controls[0].options.forEach(o=>o.matchesPredicate=!o.matchesPredicate);reject('simulator rejects inverted approved-value semantics',()=>checks.checkSimulator({meta:m,home:contractInHome(m),clientJs}));}
{const m=clone(meta);m.STANDING_SIMULATION_CONTRACT.truthTable[1]=clone(m.STANDING_SIMULATION_CONTRACT.truthTable[0]);reject('simulator rejects duplicate truth-table rows',()=>checks.checkSimulator({meta:m,home:contractInHome(m),clientJs}));}
reject('simulator rejects a mismatched embedded contract',()=>checks.checkSimulator({...sim,home:home.replace('id="standing-contract"','id="wrong-contract"')}));
{const m=clone(meta);m.STANDING_SIMULATION_CONTRACT.truthTable[0].decision='REFUSED';reject('simulator rejects an incorrect passing decision',()=>checks.checkSimulator({meta:m,home:contractInHome(m),clientJs}));}
{const m=clone(meta);m.STANDING_SIMULATION_CONTRACT.outcomes.refusedInterveningChange.destinationNote='Unknown';m.STANDING_SIMULATION_CONTRACT.controls[2].options[1].failureDetail='Changed';reject('simulator rejects a missing newer-state guarantee',()=>checks.checkSimulator({meta:m,home:contractInHome(m),clientJs}));}
reject('canonical gate rejects a stale count',()=>checks.checkCanonical({...canonical,files:[{name:'test',text:'a nine-part series'}]}));
reject('canonical gate rejects a mismatched proof count',()=>checks.checkCanonical({...canonical,proofCounts:{...proofCounts,evidence:19}}));
reject('canonical gate rejects a missing assurance article',()=>checks.checkCanonical({...canonical,assurance:assurance.replaceAll('/10-the-write-landed-the-call-failed/','/missing/')}));
{const m=clone(meta);m.ARCHITECTURE_QUESTIONS_MAP[0].articles[0].claimIds.push('AINA-CLAIM-UNKNOWN');reject('canonical gate rejects an unknown claim binding',()=>checks.checkCanonical({...canonical,meta:m}));}
reject('no-JS gate rejects a missing article link',()=>checks.checkNoJs({...nojs,home:home.replaceAll('href="/10-the-write-landed-the-call-failed/"','href="/missing/"')}));
reject('no-JS gate rejects a missing brief',()=>checks.checkNoJs({...nojs,home:home.replaceAll('href="/09/brief/"','href="/missing/"')}));
reject('no-JS gate rejects a missing receipt',()=>checks.checkNoJs({...nojs,home:home.replaceAll('href="/proof/refusal/stale-generation.json"','href="/missing/"')}));
reject('contrast gate rejects low-contrast text',()=>checks.checkContrast({css:css.replace('--lab-ink:#0f172a','--lab-ink:#ffffff')}));
reject('contrast gate rejects an unscoped dark panel',()=>checks.checkContrast({css:css.replace('assurance-tier-grid article strong { color:#f8fafc; }','assurance-tier-grid article strong { color:#0f172a; }')}));
reject('claims gate rejects an absent maturity declaration',()=>checks.checkClaims({meta,claims,home:home.replace(meta.SITE_IDENTITY.maturityStatement.replace(/&/g,'&amp;'),'')}));
reject('claims gate rejects a forbidden term',()=>checks.checkClaims({meta,claims,home:home.replace('</body>','<p>Stage-Zero Privacy Switch</p></body>')}));
reject('claims gate rejects a generalized safety score',()=>checks.checkClaims({meta,claims,home:home.replace('</body>','<p>99% safe</p></body>')}));
const assetSources=['build.js','homepage_stage_b.css','homepage_stage_c.css','homepage_stage_d.css','homepage_stage_b_client.js','standing_evaluator.js'];
const fingerprint=crypto.createHash('sha256').update(assetSources.map(name=>name+'\0'+read(name).replace(/\r\n/g,'\n')).join('\0')).digest('hex').slice(0,16);
function htmlFiles(dir) { return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?htmlFiles(path.join(dir,e.name)):(e.name.endsWith('.html')?[path.join(dir,e.name)]:[])); }
const publishedHtml=htmlFiles(path.join(root,'dist'));
for(const file of publishedHtml) { const html=fs.readFileSync(file,'utf8');assert(html.includes(`/style.css?v=${fingerprint}`), `stylesheet version mismatch: ${file}`);assert(html.includes(`/script.js?v=${fingerprint}`), `script version mismatch: ${file}`); }
console.log(`PASS: ${publishedHtml.length} HTML pages reference matching content-derived CSS and JS versions`);
console.log(`PASS: ${failures.length} targeted negative scenarios were rejected across PUB-14..PUB-18`);
