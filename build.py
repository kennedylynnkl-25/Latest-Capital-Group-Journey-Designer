#!/usr/bin/env python3
"""Bundle src/ into one self-contained dist/index.html."""
import json, pathlib
root = pathlib.Path(__file__).parent; src = root / 'src'
frag = {p.stem: p.read_text() for p in sorted((src / 'fragments').glob('*.html'))}
img = json.loads((src / 'images.json').read_text())
safe = lambda o: json.dumps(o).replace('</', '<\\/')
import os
env = {k: os.environ.get(k, '').strip() for k in ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'MAPJD_ROOM']}
if env['SUPABASE_URL'] and env['SUPABASE_ANON_KEY']:
    cfg_js = 'const MAPJD_CONFIG = ' + json.dumps({'supabaseUrl': env['SUPABASE_URL'], 'supabaseAnonKey': env['SUPABASE_ANON_KEY'], 'room': env['MAPJD_ROOM']}) + ';'
    print('shared database: on (from environment variables)')
else:
    cfg = src / 'config.js' if (src / 'config.js').exists() else src / 'config.example.js'
    cfg_js = cfg.read_text()
    print('shared database:', 'from ' + cfg.name)
kb = (src / 'ask-kb.txt').read_text()
(root / 'netlify' / 'functions').mkdir(parents=True, exist_ok=True)
(root / 'netlify' / 'functions' / 'ask-kb.mjs').write_text('// Written by build.py from src/ask-kb.txt. Edit that file, not this one.\nexport const ASK_KB = ' + json.dumps(kb) + ';\n')
js = [cfg_js, 'const FRAG = ' + safe(frag) + ';', 'const IMG = ' + safe(img) + ';', 'const ASK_KB = ' + safe(kb) + ';'] + [(src / f).read_text() for f in ['data.js', 'model.js', 'journeys.js', 'core.js', 'pages1.js', 'pages2.js', 'pages3.js', 'designer.js', 'indicators.js', 'brief.js', 'scenarios.js', 'fromto.js', 'keep.js', 'teams.js', 'readout.js', 'undo.js', 'extras.js', 'views.js', 'sync.js', 'ask.js']]
html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>MAP Journey Designer</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%230B2E59'/%3E%3Cpath d='M8 22h6l4-12h6' fill='none' stroke='%237BD0E2' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ccircle cx='8' cy='22' r='3' fill='%23fff'/%3E%3Ccircle cx='24' cy='10' r='3' fill='%23fff'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
{(src / 'styles.css').read_text()}
</style>
</head>
<body>
<div id="app"></div>
<div id="modal"></div>
<div id="drawerbd" data-act="closeDrawer"></div>
<div id="drawer" role="dialog" aria-label="Challenge who decides"></div>
<div id="toast" role="status" aria-live="polite"></div>
<script>
{chr(10).join(js)}
</script>
</body>
</html>
'''
out = root / 'dist'; out.mkdir(exist_ok=True)
# Marketing Hub prototype, shown inside the Run and tune tab's illustrative browser
import shutil
hub_out = out / 'hub'
if hub_out.exists(): shutil.rmtree(hub_out)
hub_out.mkdir()
for f in sorted((src / 'hub').iterdir()):
    if f.suffix == '.html':
        page = f.read_text()
        page = page.replace('</body>', '<script src="hub-embed.js"></script>\n</body>', 1)
        (hub_out / f.name).write_text(page)
    else:
        shutil.copyfile(f, hub_out / f.name)
shutil.copyfile(src / 'hub-embed.js', hub_out / 'hub-embed.js')
(out / 'index.html').write_text(html)
print('built', out / 'index.html', len(html) // 1024, 'KB')
