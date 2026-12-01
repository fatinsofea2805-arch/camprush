"""Build the optional single-file app using only Python's standard library.
Run from this folder: python build_single.py
Edit the separate source files first, then rebuild this generated HTML.
"""
from pathlib import Path
import base64
import re

root = Path(__file__).resolve().parent
html = (root / 'app.html').read_text(encoding='utf-8')
html = html.replace('<link rel="stylesheet" href="styles.css">', '<style>\n' + (root / 'styles.css').read_text(encoding='utf-8') + '\n</style>')
html = re.sub(r'\s*<script defer src="[^"]+"></script>', '', html)
scripts = []
for name in ['data.js', 'ui.js', 'views.js', 'app.js']:
    code = (root / name).read_text(encoding='utf-8')
    for asset in (root / 'assets').glob('*.svg'):
        uri = 'data:image/svg+xml;base64,' + base64.b64encode(asset.read_bytes()).decode()
        code = code.replace('assets/' + asset.name, uri)
    scripts.append('<script>\n' + code.replace('</script', '<\\/script') + '\n</script>')
html = html.replace('</body>', '\n'.join(scripts) + '\n</body>')
output = root / 'CampRush-v6.3-single.html'
output.write_text(html, encoding='utf-8')
print('Built:', output.name)
