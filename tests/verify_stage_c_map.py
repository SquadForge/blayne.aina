"""Verify the generated Stage C maps against their shared presentation contract."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.request import urlopen
import json
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
VOID = {'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'}

class Node:
    def __init__(self, tag='', attrs=()):
        self.tag, self.attrs, self.children = tag, dict(attrs), []
    def walk(self):
        yield self
        for child in self.children:
            yield from child.walk()

class Tree(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root, self.stack = Node(), []
        self.stack.append(self.root)
    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs)
        self.stack[-1].children.append(node)
        if tag not in VOID:
            self.stack.append(node)
    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, 0, -1):
            if self.stack[i].tag == tag:
                del self.stack[i:]
                return
    def handle_startendtag(self, tag, attrs):
        self.stack[-1].children.append(Node(tag, attrs))

def parse(path):
    tree = Tree()
    tree.feed((ROOT / path).read_text(encoding='utf-8'))
    return tree.root

def by_id(root, id_value):
    matches = [n for n in root.walk() if n.attrs.get('id') == id_value]
    assert len(matches) == 1, f'{id_value}: expected one id, got {len(matches)}'
    return matches[0]

def classes(node):
    return node.attrs.get('class', '').split()

def hrefs(node):
    return [n.attrs['href'] for n in node.walk() if n.tag == 'a' and 'href' in n.attrs]

metadata = json.loads(subprocess.check_output(['node', '-e', "process.stdout.write(JSON.stringify(require('./homepage_rebuild/01_CANONICAL_METADATA_SPEC_AND_MODULE.js').ARCHITECTURE_QUESTIONS_MAP))"], cwd=ROOT).decode('utf-8'))
home, assurance = parse('dist/index.html'), parse('dist/research-assurance/index.html')
for root in (home, assurance):
    ids = Counter(n.attrs['id'] for n in root.walk() if 'id' in n.attrs)
    assert not [key for key, count in ids.items() if count > 1], 'Duplicate HTML ids'
for id_value in ['recorded-cases', 'series-index', 'architecture-map', 'lawful-act-argument', 'argument-title', 'formal-confinement', 'refusal-cases', 'non-claim-discipline', 'about-blayne', 'career-snapshot', 'ai-reading-tiers']:
    by_id(home, id_value)
by_id(assurance, 'system-map'); by_id(assurance, 'sysmap-explorer')
assert sum(n.tag == 'h1' for n in home.walk()) == 1
assert len([n for n in by_id(home, 'lawful-act-argument').walk() if 'lifecycle-layer' in classes(n)]) == 2

all_routes = {'/act-lab/', '/refusal-proof/', '/claims/'}
for zone in metadata:
    home_zone = by_id(home, 'zone-' + zone['zoneId'])
    assurance_zone = by_id(assurance, 'assurance-zone-' + zone['zoneId'])
    assert home_zone.tag == 'h3' and assurance_zone.tag == 'h3'
    home_container = next(n for n in home.walk() if 'architecture-zone' in classes(n) and home_zone in list(n.walk()))
    zone_container = next(n for n in assurance.walk() if 'assurance-zone' in classes(n) and assurance_zone in list(n.walk()))
    assert len([n for n in home_container.walk() if 'question-node' in classes(n)]) == len(zone['articles'])
    for article in zone['articles']:
        num, slug = article['num'], article['slug']
        node = by_id(home, 'map-node-' + num)
        assert node.tag == 'article' and 'question-node' in classes(node)
        assert node in list(home_container.walk()), f'{num} is in the wrong home zone'
        assert node.attrs['data-claim-ids'].split() == article['claimIds']
        links = hrefs(node)
        canonical, brief = '/' + slug + '/', '/' + num + '/brief/'
        assert canonical in links and brief in links
        assert not any('/part-' in link for link in links), f'Chunk link in human card {num}'
        disclosures = [n for n in node.walk() if n.tag == 'details']
        assert len(disclosures) == 1 and any(n.tag == 'summary' for n in disclosures[0].children)
        assert len([n for n in disclosures[0].walk() if n.tag == 'dt']) == 2
        # The assurance map is rendered from the same contract and retains both destinations.
        assert canonical in hrefs(zone_container) and brief in hrefs(zone_container)
        all_routes.update((canonical, brief))
assert len([n for n in by_id(home, 'architecture-map').walk() if 'question-node' in classes(n)]) == 10
assert len([n for n in by_id(assurance, 'system-map').walk() if 'assurance-zone' in classes(n)]) == 6
print('PASS: both maps contain the same 6 zones, 10 canonical articles and 10 briefs')
print('PASS: all required anchors are unique; claim bindings, disclosures and machine-directory separation are intact')
if len(sys.argv) > 1:
    base = sys.argv[1].rstrip('/')
    for route in sorted(all_routes):
        with urlopen(base + route, timeout=10) as response:
            assert response.status == 200, f'{route}: HTTP {response.status}'
    print(f'PASS: {len(all_routes)} article, brief, lab, proof and claim routes return HTTP 200')
