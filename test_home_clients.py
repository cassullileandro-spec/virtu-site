"""Home indicators and client carousel keep the requested order and accessible logos."""
from pathlib import Path
from bs4 import BeautifulSoup
import json

P = Path(__file__).resolve().parent
doc = BeautifulSoup((P / 'dist/index.html').read_text(), 'html.parser')
sections = doc.select('main > section')
assert [s['class'][0] for s in sections[:4]] == ['hero', 'home-numbers', 'ed-gallery', 'home-clients']
assert len(doc.select('.ed-gallery')) == 1
groups_photos=doc.select('.ed-gallery-group')
assert len(groups_photos)==2 and groups_photos[1]['aria-hidden']=='true'
assert len(groups_photos[0].select('img'))==6
assert [i['src'] for i in groups_photos[0].select('img')]==[i['src'] for i in groups_photos[1].select('img')]
assert not doc.select('.ed-gallery button')
assert all(int(i['width'])>=2048 for i in groups_photos[0].select('img'))
assert [n.get_text(strip=True) for n in doc.select('.home-numbers dt')] == ['20 milhões', '300+', '10.000+', '30 mil']
clients = json.loads((P / 'sources/home-clients.json').read_text())['clients']
groups = doc.select('.home-clients-group')
assert len(groups) == 2 and groups[1]['aria-hidden'] == 'true'
assert [im['alt'] for im in groups[0].select('img')] == [c['name'] for c in clients]
assert len(groups[1].select('img')) == len(clients) == 38
assert all(im['alt'] == '' for im in groups[1].select('img'))
for im in doc.select('.home-clients img'):
    assert (P / 'dist' / im['src']).stat().st_size > 0, im['src']
assert not doc.select('.home-clients-pause')
assert doc.select_one('.ed-hero-film source')['src'] == 'assets/video/hero-hd-m.mp4'
assert doc.select_one('.ed-hero-film')['poster'] == 'assets/video/hero-hd-poster.jpg'
print('PASS: video preserved, hero → indicators → photos → clients, 38 logos, accessible duplicate and local files.')
