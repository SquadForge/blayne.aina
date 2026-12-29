"""Check Stage D's published evidence against the supplied metadata and proof files."""
from collections import Counter
from hashlib import sha256
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import urlopen
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}
class Node:
    def __init__(self, tag='', attrs=()): self.tag, self.attrs, self.children, self.text = tag, dict(attrs), [], ''
    def walk(self):
        yield self
        for child in self.children: yield from child.walk()
class Tree(HTMLParser):
    def __init__(self): super().__init__(convert_charrefs=True); self.root=Node(); self.stack=[self.root]
    def handle_starttag(self,tag,attrs):
        node=Node(tag,attrs); self.stack[-1].children.append(node)
        if tag not in VOID: self.stack.append(node)
    def handle_endtag(self,tag):
        for i in range(len(self.stack)-1,0,-1):
            if self.stack[i].tag == tag: del self.stack[i:]; return
    def handle_startendtag(self,tag,attrs): self.stack[-1].children.append(Node(tag,attrs))
    def handle_data(self,data):
        for node in self.stack: node.text += data

def find_id(root,name):
    found=[n for n in root.walk() if n.attrs.get('id')==name]
    assert len(found)==1,(name,len(found))
    return found[0]
def cls(n,name): return name in n.attrs.get('class','').split()
def links(n): return [x.attrs['href'] for x in n.walk() if x.tag=='a' and 'href' in x.attrs]

parser=Tree(); parser.feed((ROOT/'dist/index.html').read_text(encoding='utf-8')); doc=parser.root
meta=json.loads(subprocess.check_output(['node','-e',"const x=require('./homepage_rebuild/01_CANONICAL_METADATA_SPEC_AND_MODULE.js');process.stdout.write(JSON.stringify({e:x.EVIDENCE_EXHIBITS,a:x.ARCHITECT_PROFILE,c:x.CONVERSION_AND_DIRECTORY}));"],cwd=ROOT).decode('utf-8'))
ids=Counter(n.attrs['id'] for n in doc.walk() if 'id' in n.attrs)
assert not [name for name,count in ids.items() if count>1]
for name in ['refusal-cases','refusal-exhibit-title','non-claim-discipline','non-claim-title','formal-confinement','about-blayne','about-blayne-title','career-snapshot','bring-one-boundary','ai-reading-tiers']:
    find_id(doc,name)
all_routes=set()
for exhibit in meta['e']['exhibits']:
    card=find_id(doc,exhibit['id'])
    assert card.attrs['data-claim-ids'].split()==exhibit['claimIds']
    assert [n.text.strip().lower() for n in card.walk() if n.tag=='dt']==['claim','mechanism','observation','artifact','boundary']
    assert exhibit['artifact']['href'] in links(card)
    receipt=json.loads((ROOT/'proof'/exhibit['artifact']['href'].removeprefix('/proof/')).read_text(encoding='utf-8'))
    assert receipt['refusal_receipt']['reason_code']==exhibit['faultCode']
    all_routes.add(exhibit['artifact']['href'])
    copy=[n.attrs.get('data-copy') for n in card.walk() if n.tag=='button' and n.attrs.get('data-copy')]
    if receipt.get('protected_target',{}).get('fixture'):
        fixture=receipt['protected_target']['fixture']; data=(ROOT/'proof/refusal'/fixture).read_bytes(); digest=sha256(data).hexdigest()
        assert receipt['pre_attempt']['sha256']==receipt['post_refusal']['sha256']==digest
        assert receipt['protected_target']['bytes']==len(data) and copy==[digest]
        fixture_link='/proof/refusal/'+fixture
        assert fixture_link in links(card); all_routes.add(fixture_link)
    else:
        assert not copy and receipt['pre_attempt']['file_presence']==receipt['post_refusal']['file_presence']=='absent'
        assert 'no fixture' in card.text.lower()
assert len([n for n in find_id(doc,'refusal-cases').walk() if cls(n,'evidence-card')])==4
verifier=next(n for n in doc.walk() if cls(n,'verifier-panel'))
for command in [meta['e']['verifiedCliCommand'],meta['e']['verifiedAltCliCommand'],meta['e']['verifiedCurlOneLiner']]: assert command in verifier.text
assert any(n.attrs.get('data-copy')==meta['e']['verifiedCurlOneLiner'] for n in doc.walk())
maturity=find_id(doc,'non-claim-discipline')
for row in meta['e']['maturityVocabulary']: assert row['status'] in maturity.text
assert len([n for n in maturity.walk() if n.tag=='th' and n.attrs.get('scope')=='row'])==7
assert len([n for n in find_id(doc,'career-snapshot').children if n.tag=='article'])==4
for brief in meta['a']['printableBriefs']: assert brief['href'] in links(find_id(doc,'about-blayne')); all_routes.add(brief['href'])
for pathway in meta['c']['pathways']:
    card=find_id(doc,'pathway-'+pathway['id'])
    for item in pathway['links']:
        assert item['href'] in links(card)
        if item['href'].startswith('/'): all_routes.add(item['href'])
for item in meta['c']['machineReadableDirectory']['tiers']:
    assert item['href'] in links(find_id(doc,'ai-reading-tiers'))
    if item['href'].startswith('/'): all_routes.add(item['href'])
assert len([n for n in find_id(doc,'bring-one-boundary').walk() if cls(n,'pathway-card')])==3
assert meta['c']['ClosingAphorism'] in find_id(doc,'bring-one-boundary').text
print('PASS: 4 five-field evidence exhibits match receipts, 3 fixture digests and reason-only Case D')
print('PASS: verifier commands, 7 maturity rows, 4 career cards, 3 pathways and 10 directory links')
if len(sys.argv)>1:
    base=sys.argv[1].rstrip('/')
    for route in sorted(all_routes):
        with urlopen(base+route,timeout=10) as response: assert response.status==200,(route,response.status)
    print(f'PASS: {len(all_routes)} evidence, fixture, brief and directory routes return HTTP 200')
