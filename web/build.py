import pathlib
s = pathlib.Path('src')
html = '''<!doctype html>
<html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">
<meta name="theme-color" content="#F4F1EA">
<title>Fit İkili</title>
<style>%s</style></head>
<body><div id="app"></div><nav id="nav"></nav><div id="sheet"></div><div id="player"></div>
<script>%s</script></body></html>''' % (s.joinpath('style.css').read_text(), '\n'.join(s.joinpath(f).read_text() for f in ['rig.js','exercises.js','logic.js','foods.js','app.js']))
out = pathlib.Path('../app/src/main/assets'); out.mkdir(parents=True, exist_ok=True)
(out / 'index.html').write_text(html)
print(len(html)//1024, 'KB')
