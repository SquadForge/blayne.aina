'use strict';

// Pure checks used by the publication build and by negative tests.
const { evaluateStanding } = require('./standing_evaluator.js');
const insist = (ok, message) => { if (!ok) throw new Error(message); };
const htmlEscape = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const scriptsRemoved = html => html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '');
function elementWithId(html, id) {
  const open = new RegExp(`<([a-z][a-z0-9-]*)\\b[^>]*\\bid=["']${id}["'][^>]*>`, 'i').exec(html);
  insist(open, `missing #${id}`);
  const tag = open[1], token = new RegExp(`<\\/?${tag}\\b[^>]*>`, 'gi');
  token.lastIndex = open.index;
  let depth = 0, match;
  while ((match = token.exec(html))) {
    depth += /^<\//.test(match[0]) ? -1 : 1;
    if (!depth) return html.slice(open.index, token.lastIndex);
  }
  throw new Error(`unclosed #${id}`);
}
function anchors(html) { return [...html.matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi)].map(m => m[1].replace(/&amp;/g, '&')); }
function checkSimulator({ meta, home, clientJs }) {
  const contract = meta.STANDING_SIMULATION_CONTRACT;
  const data = home.match(/<script\s+type="application\/json"\s+id="standing-contract">([\s\S]*?)<\/script>/i);
  insist(data, 'simulator contract missing from rendered page');
  const renderedContract = JSON.parse(data[1]);
  insist(JSON.stringify(renderedContract) === JSON.stringify({controls:contract.controls,outcomes:contract.outcomes}), 'rendered simulator contract differs from metadata');
  insist(clientJs.includes('function evaluateStanding(') && clientJs.includes('evaluateStanding(contract, choices)'), 'published client does not use shared evaluator');
  const ids = contract.controls.map(c => c.id);
  insist(ids.length === 3 && ids.join(',') === 'submittedValue,authorityState,recordState', 'expected three standing controls');
  const expectedChoices = [ {authorized:true,substituted:false}, {authorized:true,revoked:false}, {unchanged:true,modified:false} ];
  for (let i=0;i<ids.length;i++) {
    const options=contract.controls[i].options, expected=expectedChoices[i];
    insist(options.length === 2 && new Set(options.map(option=>option.value)).size === 2, `expected two distinct choices for ${ids[i]}`);
    for (const option of options) insist(Object.hasOwn(expected,option.value) && expected[option.value] === option.matchesPredicate, `incorrect standing predicate for ${ids[i]}=${option.value}`);
  }
  insist(new Set(contract.truthTable.map(row=>[row.exactValue,row.currentAuthority,row.expectedState].join(','))).size === 8, 'truth table must contain eight unique predicate combinations');
  let checked = 0;
  for (const a of contract.controls[0].options) for (const b of contract.controls[1].options) for (const c of contract.controls[2].options) {
    const options = [a,b,c], choices = Object.fromEntries(ids.map((id,i)=>[id,options[i].value]));
    const result = evaluateStanding(contract, choices);
    const failed = ids.filter((id,i)=>!options[i].matchesPredicate);
    const expected = failed.length ? 'REFUSED' : 'ADMISSIBLE';
    insist(result.outcome.badge === expected, `incorrect decision for ${JSON.stringify(choices)}`);
    insist(JSON.stringify(result.failures.map(f=>f.id)) === JSON.stringify(failed), 'simultaneous failure list differs');
    const table = contract.truthTable.find(row => row.exactValue === a.matchesPredicate && row.currentAuthority === b.matchesPredicate && row.expectedState === c.matchesPredicate);
    insist(table && table.decision === expected && JSON.stringify(table.failedPredicates) === JSON.stringify(failed), 'truth table differs from evaluator');
    const explanation = [result.outcome.headline,result.outcome.summary,result.outcome.destinationNote,...result.failures.map(f=>f.option.failureDetail)].join(' ');
    insist(!/execution successful/i.test(explanation), 'execution overclaim');
    if (!failed.length) insist(/separately/i.test(explanation), 'admissibility must not claim execution success');
    if (!c.matchesPredicate) insist(/version-15 state is preserved/i.test(explanation), 'newer version-15 state not preserved');
    checked++;
  }
  insist(checked === 8 && contract.truthTable.length === 8, 'eight unique combinations required');
  try { evaluateStanding(contract, {submittedValue:'invalid',authorityState:'authorized',recordState:'unchanged'}); throw new Error('invalid choice accepted'); } catch (error) { insist(/Invalid standing choice/.test(error.message), error.message); }
  const section = elementWithId(home,'standing-simulation');
  insist(section.includes(htmlEscape(contract.simulationDisclaimer)), 'non-runtime disclaimer missing');
  insist(/aria-live="polite"/.test(section) && /Choose the conditions, then evaluate/.test(section), 'initial non-executing verdict state missing');
  const fallback = section.match(/<details class="truth-table">[\s\S]*?<\/details>/i);
  insist(fallback && (fallback[0].match(/<tr\b/gi)||[]).length === 9, 'static eight-row truth table missing');
  return { tuples_checked: checked, invalid_choice_refused: true, rendered_contract_matches: true };
}
function checkCanonical({articles,meta,home,assurance,files,claims,manifest,proofCounts}) {
  const mapped = meta.ARCHITECTURE_QUESTIONS_MAP.flatMap(z=>z.articles);
  insist(articles.length === 10 && mapped.length === articles.length, 'expected ten canonical and mapped articles');
  insist(new Set(mapped.map(a=>a.slug)).size === articles.length, 'duplicate map article');
  const assuranceLinks = new Set(anchors(elementWithId(assurance,'system-map')));
  for (const article of articles) {
    insist(mapped.some(m=>m.num === article.num && m.slug === article.slug), `map missing ${article.slug}`);
    insist(assuranceLinks.has(`/${article.slug}/`), `assurance map missing ${article.slug}`);
  }
  const chunkCount = articles.reduce((n,a)=>n+a.parts.length,0);
  insist(manifest.articles.length === articles.length && manifest.articles.reduce((n,a)=>n+a.chunk_count,0) === chunkCount, 'manifest article or chunk count mismatch');
  insist(proofCounts.conformance === 45 && proofCounts.evidence === 20 && proofCounts.schemas === 12 && proofCounts.manifestFiles === 39, 'proof artifact counts differ from presentation');
  const registry = new Set(claims.map(c=>c.id)); let bindings=0;
  function visit(value) { if (!value || typeof value !== 'object') return; if (Array.isArray(value)) { value.forEach(visit); return; } if (Array.isArray(value.claimIds)) for(const id of value.claimIds){insist(registry.has(id), `unknown metadata claim ${id}`);bindings++;} Object.values(value).forEach(visit); }
  visit(meta);
  for (const file of files) insist(!/\b(?:nine-part|nine articles|9-part)\b/i.test(file.text), `stale article count in ${file.name}`);
  insist(elementWithId(home,'architecture-map'), 'homepage map missing');
  return { articles:articles.length, article_chunks:chunkCount, proof_counts:proofCounts, mapped_claim_bindings:bindings, scanned_text_files:files.length };
}
function checkNoJs({articles,meta,home,resolve}) {
  const html=scriptsRemoved(home), all=new Set(anchors(html));
  const required=[...articles.flatMap(a=>[`/${a.slug}/`,`/${a.num}/brief/`]),'/act-lab/','/refusal-proof/','/claims/','/research-assurance/',...meta.EVIDENCE_EXHIBITS.exhibits.map(e=>e.artifact.href),'/proof/case-studies/2026-10-13-record-484.json',...meta.ARCHITECT_PROFILE.printableBriefs.map(x=>x.href)];
  for(const route of new Set(required)) { insist(all.has(route), `static link missing ${route}`); insist(resolve(route).exists, `static route missing ${route}`); }
  const dir=new Set(anchors(elementWithId(html,'ai-reading-tiers')));
  for(const item of meta.CONVERSION_AND_DIRECTORY.machineReadableDirectory.tiers) insist(dir.has(item.href), `directory link missing ${item.href}`);
  const history=elementWithId(html,'account-484-history');
  insist(/<details\b/.test(history) && /Reveal what happened in between/.test(history), 'static history disclosure missing');
  insist((html.match(/class="node-disclosure"/g)||[]).length === articles.length, 'article disclosures missing');
  insist(/<details class="mobile-nav-drawer"/.test(html), 'static mobile navigation missing');
  return { static_destinations:new Set(required).size, directory_links:dir.size, article_disclosures:articles.length };
}
function checkContrast({css}) {
  const light = css.match(/\.editorial-home\s*\{([^{}]+)\}/);
  const dark = css.match(/\[data-theme\s*=\s*["']?dark["']?\]\s*\.editorial-home\s*\{([^{}]+)\}/);
  insist(light && dark, 'editorial theme declarations missing');
  const variables = block => Object.fromEntries([...block.matchAll(/(--[\w-]+)\s*:\s*(#[\da-fA-F]{3,8})\s*;/g)].map(m=>[m[1],m[2]]));
  const modes={light:variables(light[1]),dark:variables(dark[1])};
  const parse = hex => { insist(/^#[\da-f]{3}(?:[\da-f]{3})?$/i.test(hex||''), `missing or unsupported CSS color ${hex}`); let s=hex.slice(1);if(s.length===3)s=[...s].map(c=>c+c).join('');return [0,2,4].map(i=>parseInt(s.slice(i,i+2),16)/255); };
  const lum = color => parse(color).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);
  const ratio=(a,b)=>{let x=lum(a),y=lum(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const results=[];
  for(const [mode,v] of Object.entries(modes)) for(const bg of ['--lab-bg','--lab-card']) for(const fg of ['--lab-ink','--lab-muted','--lab-link','--lab-accent']) {
    const value=ratio(v[fg],v[bg]);insist(value>=4.5, `${mode} ${fg}/${bg} contrast ${value.toFixed(2)} < 4.5`);results.push(value);
  }
  for(const [fg,bg] of [['#f8fafc','#0b2545'],['#cbd5e1','#0b2545'],['#ffffff','#9a3412']]) insist(ratio(fg,bg)>=4.5, `dark panel/button contrast fails: ${fg}/${bg}`);
  insist(/assurance-tier-grid article\s*\{[^}]*background:\s*#0b2545;[^}]*color:\s*#f8fafc/i.test(css), 'dark tier panel scope missing');
  insist(/assurance-tier-grid article p\s*\{[^}]*color:\s*#cbd5e1/i.test(css), 'dark tier body scope missing');
  insist(/assurance-tier-grid article strong\s*\{[^}]*color:\s*#f8fafc/i.test(css), 'dark tier strong-text scope missing');
  insist(/\.evaluate-group button\s*\{[^}]*background:\s*#9a3412;\s*color:\s*white/i.test(css), 'simulator button color scope missing');
  insist(/\.stage-d \.verifier-panel pre\s*\{[^}]*background:\s*#0b2545;\s*color:\s*#f8fafc/i.test(css), 'verifier dark panel scope missing');
  insist(/:focus-visible\s*\{[^}]*outline:\s*3px solid #1d4ed8/i.test(css) && /\[data-theme=dark\]\s+:focus-visible\s*\{[^}]*outline-color:\s*#5eead4/i.test(css), 'focus ring scope missing');
  insist(ratio('#1d4ed8',modes.light['--lab-card'])>=3 && ratio('#5eead4',modes.dark['--lab-card'])>=3, 'focus indicator contrast fails');
  insist(/prefers-reduced-motion\s*:\s*reduce/.test(css), 'reduced motion rules missing');
  return { token_pairs:results.length, minimum_ratio:Number(Math.min(...results).toFixed(2)), panel_and_focus_pairs:5, scope:'declared CSS tokens; rendered WCAG requires browser review' };
}
function checkClaims({meta,home,claims}) {
  const html=scriptsRemoved(home), hero=elementWithId(html,'home-hero');
  insist(meta.SITE_IDENTITY.maturityStatement === 'Independent R&D · Windows reference implementation · Author-tested · Public verification materials available · Full runtime not independently reproduced or commercially deployed', 'maturity declaration differs from the approved statement');
  insist(hero.includes(htmlEscape(meta.SITE_IDENTITY.maturityStatement)), 'maturity declaration absent from hero');
  for(const term of ['63/996,553','64/004,193','64/027,093','Stage-Zero Privacy Switch','SeveranceAntiKnowledge','DomainCharterObject','TreatyObject','expected-complexity AKO','125-record']) insist(!html.toLowerCase().includes(term.toLowerCase()), `forbidden overclaim: ${term}`);
  insist(!/\b\d{1,3}(?:\.\d+)?\s*%\s*(?:safe|secure|safety)\b/i.test(html), 'generalized safety percentage claim');
  for(const c of claims) insist(c.established_scope && c.not_established, `claim ${c.id} lacks a boundary`);
  return { maturity_declaration:true, forbidden_overclaims:0, bounded_claims:claims.length };
}
module.exports={checkSimulator,checkCanonical,checkNoJs,checkContrast,checkClaims,elementWithId};
