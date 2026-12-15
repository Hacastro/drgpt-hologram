"""Load every scene of the DR GPT Hologram in a phone-sized browser and fail on any page error.

Usage: python3 tools/smoke_test.py [page_url]
Default page_url is a local copy served from tools/test_page.html (python3 -m http.server in tools/).
Needs: pip install playwright && playwright install chromium
"""
import sys
from playwright.sync_api import sync_playwright

SCENES = ['rocket', 'poker', 'hands', 'harvey', 'holoheart', 'neural', 'virus', 'earth', 'cells', 'dna',
          'body', 'logo', 'atom', 'mol', 'heart', 'pills', 'portrait']
url = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8822/test_page.html'
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 390, 'height': 844})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(url)
    pg.wait_for_timeout(4000)
    pg.click('#iTouch')
    for sc in SCENES:
        pg.click('#strip button[data-m="%s"]' % sc)
        pg.wait_for_timeout(1500)
        label = pg.inner_text('#hModel')
        print('%-10s %s' % (sc, label[:60]))
    pg.click('#shareFab'); pg.wait_for_timeout(300)
    assert pg.is_visible('#shp'), 'share sheet did not open'
    b.close()
print('errors:', errs if errs else 'none')
sys.exit(1 if errs else 0)
