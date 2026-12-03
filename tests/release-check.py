"""Release checks for navigation, local resources and search metadata on the single-page landing."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote
import xml.etree.ElementTree as ET
root = Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self, path):
        super().__init__(); self.path=path; self.tags=[]; self.feed(path.read_text())
    def handle_starttag(self, tag, attrs): self.tags.append((tag,dict(attrs)))
pages={name:Page(root/name) for name in ('index.html',)}
for name,page in pages.items():
    ids=[a['id'] for _,a in page.tags if 'id' in a]
    assert len(ids)==len(set(ids)),f'{name}: duplicate id'
    assert {'feedbackForm','feedbackDialog','feedbackDialogTitle','feedbackDialogText','feedbackClose'}.issubset(ids),f'{name}: feedback form/dialog integration missing'
    assert sum(t=='h1' for t,_ in page.tags)==1,f'{name}: h1 count'
    assert any(t=='link' and a.get('rel')=='canonical' and a.get('href','').startswith('https://iphone-select-lab9.vercel.app/') for t,a in page.tags),f'{name}: canonical'
    assert any(t=='meta' and a.get('name')=='description' and a.get('content') for t,a in page.tags),f'{name}: description'
    assert any(t=='meta' and a.get('property')=='og:image' for t,a in page.tags),f'{name}: sharing image'
    for tag,a in page.tags:
        if tag=='img': assert all(a.get(k) for k in ('width','height')) and 'alt' in a,f'{name}: image dimensions/alt'
        for attr in ('src','href'):
            ref=a.get(attr,'');u=urlsplit(ref)
            if not ref or u.scheme or u.netloc:continue
            target=root/unquote(u.path or name)
            assert target.is_file(),f'{name}: missing {ref}'
            if tag=='a' and u.fragment and target.name in pages:
                assert any(x.get('id')==u.fragment for _,x in pages[target.name].tags),f'{name}: missing anchor {ref}'
assert (root/'robots.txt').is_file()
assert len(ET.parse(root/'sitemap.xml').findall('.//{http://www.sitemaps.org/schemas/sitemap/0.9}loc'))==1
print('PASS release: 1 landing page; unique IDs, headings, metadata, image dimensions, local assets, internal anchors, robots and sitemap')
