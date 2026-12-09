"""The redesigned home preserves the reference copy and ships usable local media."""
import json
from collections import Counter
from pathlib import Path
from urllib.parse import unquote, urlsplit
from bs4 import BeautifulSoup

P = Path(__file__).resolve().parent
D = P / 'dist'
doc = BeautifulSoup((D / 'index.html').read_text(), 'html.parser')
normalize = lambda value: ' '.join(value.split())
copy = normalize(doc.main.get_text(' ', strip=True))
for phrase in json.loads((P / 'sources/home-copy-reference.json').read_text()):
    assert normalize(phrase) in copy, phrase
ids = [node['id'] for node in doc.select('[id]')]
assert all(count == 1 for count in Counter(ids).values())
for file in D.glob('*.html'):
    page = BeautifulSoup(file.read_text(), 'html.parser')
    for link in page.select('a[href]'):
        url = urlsplit(link['href'])
        if not url.scheme and not url.netloc and url.fragment and (url.path == 'index.html' or (file.name == 'index.html' and not url.path)):
            assert unquote(url.fragment) in ids, (file.name, link['href'])
for node in doc.select('[src], [poster]'):
    for attr in ('src', 'poster'):
        if node.has_attr(attr):
            url = urlsplit(node[attr])
            if not url.scheme:
                assert (D / unquote(url.path)).stat().st_size > 0, node[attr]
albums = json.loads(doc.select_one('#home-album-data').string)
assert albums == json.loads((P / 'sources/home-albums.json').read_text())
assert len(albums) == 11 and sum(map(len, albums.values())) == 65
for button in doc.select('[data-album]'):
    assert button['data-album'] in albums
for photos in albums.values():
    for photo in photos:
        assert (D / photo).stat().st_size > 0
assert len(doc.select('main video')) == 7  # Hero, teaser, five testimonials.
assert len(doc.select('.ed-mvs > article.ed-mv')) == 7
assert len(doc.select('#proposal-form [required]')) == 4
assert doc.select_one('#email')['type'] == 'email'
assert doc.select_one('#pessoas')['min'] == '1'
assert doc.select_one('script[src^="app.js"]')['src'].endswith('20261209-editorial')
print('PASS: complete reference copy, unique IDs, home links, local media, 11 albums / 65 photos, 7 videos and form constraints.')

assert not doc.select('.virtu-intro button')
assert len(doc.select('.ed-browser > video')) == 5
assert doc.select_one('.ed-viver-portrait img')
assert len(doc.select('.ed-journeys .journey')) >= 4

assert doc.select_one('.ed-viver-portrait > img'), 'Keep the transparent portrait on mobile too'

assert len(doc.select('.ed-quotes blockquote')) == 5
assert len(doc.select('.ed-dep-2 video')) == 2
assert len(doc.select('.ed-vdepo video')) == 3
assert not doc.select('.ed-browser-bar span, .ed-card-index')
assert doc.select_one('.ed-viver-reading > .ed-vhead')

# Every format CTA must map to a real form option, not silently fall back to Presencial.
formats = {option.get_text(strip=True) for option in doc.select('#formato option')}
assert {link['data-format'] for link in doc.select('.ed-fcard a')} == formats
assert doc.select_one('.ed-more-events')['aria-controls'] == doc.select_one('.ed-gal')['id']
assert len(doc.select('.ed-photo-track > div')) == 2
assert len(doc.select('.ed-photo-track > div:first-child img')) == 3
assert doc.select_one('.ed-photo-loop')['aria-hidden'] == 'true'
