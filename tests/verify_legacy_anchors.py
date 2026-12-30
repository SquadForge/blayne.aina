"""Check that every ID from the pre-rebuild publication remains available."""
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import subprocess

ROOT=Path(__file__).resolve().parents[1]
BASELINE='e7d6931670d5eb94edcedd295815769559604f85'
class Ids(HTMLParser):
    def __init__(self): super().__init__(); self.ids=[]
    def handle_starttag(self, tag, attrs):
        attrs=dict(attrs)
        if 'id' in attrs: self.ids.append(attrs['id'])

def parse(text):
    parser=Ids();parser.feed(text);return parser.ids

paths=subprocess.check_output(['git','ls-tree','-r','--name-only',BASELINE,'--','dist'],cwd=ROOT).decode('utf8').splitlines()
checked=0
for name in (p for p in paths if p.endswith('.html')):
    current=ROOT/name
    assert current.is_file(),f'Published page removed: {name}'
    before=parse(subprocess.check_output(['git','show',BASELINE+':'+name],cwd=ROOT).decode('utf8'))
    after=parse(current.read_text(encoding='utf8'))
    missing=set(before)-set(after)
    duplicates=[id_value for id_value,count in Counter(after).items() if count>1]
    assert not missing, f'{name} removed IDs: {sorted(missing)}'
    assert not duplicates, f'{name} duplicate IDs: {duplicates}'
    checked+=1
assert checked, 'No baseline pages inspected'
print(f'PASS: {checked} baseline HTML pages retain all prior IDs without duplicates')
