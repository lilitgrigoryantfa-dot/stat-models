#!/usr/bin/env python3
"""Մոդելների HTML էջերի գեներատոր. python3 build.py"""
import json, os, importlib.util, glob

HERE = os.path.dirname(os.path.abspath(__file__))
TPL = """<!DOCTYPE html>
<html lang="hy">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{num} · {title}</title>
<meta name="claude:search" content="Դինամիկ մոդել {num}. {title}։ {short} Ինտերակտիվ վիճակագրության մոդել դպրոցականների համար, հայերեն։">
<link rel="stylesheet" href="assets/common.css">
<style>{css}</style>
</head>
<body>
<header class="top"><div class="in">
  <span class="badge">{num}</span>
  <div class="grow"><h1>{title}</h1><div class="sub">{chapter} · {grades}</div></div>
  <a class="home" href="index.html">Բոլոր մոդելները →</a>
</div></header>
<main>
  <div class="intro">{intro}</div>
  {body}
  <div class="qs"><h3>Հարցեր և առաջադրանքներ</h3><ol>{questions}</ol></div>
</main>
<div class="foot">«Վիճակագրություն և հավանականություն» · Ուսուցչի ձեռնարկ, միջին դպրոց · Լ. Գրիգորյան, Ա. Մանուկյան, Մ. Սարգսյան</div>
<script src="assets/common.js"></script>
<script>
{js}
</script>
</body>
</html>
"""

def load_models():
    out = []
    for f in sorted(glob.glob(os.path.join(HERE, 'src', 'm*.py'))):
        spec = importlib.util.spec_from_file_location(os.path.basename(f)[:-3], f)
        mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        out.append(mod.M)
    return out

def main():
    models = load_models()
    for m in models:
        html = TPL.format(num=m['num'], title=m['title'], short=m['short'], chapter=m['chapter'], grades=m['grades'], intro=m['intro'],
                          body=m['body'], questions=''.join(f'<li>{q}</li>' for q in m['questions']), js=m['js'], css=m.get('css', ''))
        with open(os.path.join(HERE, m['file']), 'w', encoding='utf-8') as fh: fh.write(html)
    # index
    chapters = {}
    for m in models: chapters.setdefault(m['chapter'], []).append(m)
    cards = []
    for ch, ms in chapters.items():
        items = ''.join(f'<a class="mc" href="{m["file"]}"><span class="badge">{m["num"]}</span><b>{m["title"]}</b><span class="small">{m["grades"]}</span><span class="d">{m["short"]}</span></a>' for m in ms)
        cards.append(f'<h2>{ch}</h2><div class="grid">{items}</div>')
    idx = f"""<!DOCTYPE html>
<html lang="hy"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Վիճակագրություն և հավանականություն · Դինամիկ մոդելներ</title>
<meta name="claude:search" content="Հայերեն ինտերակտիվ մոդելների ցանկ վիճակագրության և հավանականության դասերի համար՝ միջին, մեդիան, դիագրամներ, ցողուն-տերև, հիստոգրամ, տուփ-բեղ, ցրվածություն, վանդակների մեթոդ, զառեր։ Քարտերով էջ՝ բաժանված ըստ գլուխների։">
<link rel="stylesheet" href="assets/common.css">
<style>
h2 {{ color: var(--p); font-size: 18px; margin: 22px 0 10px; }}
.grid {{ display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 12px; }}
.mc {{ display: flex; flex-direction: column; gap: 6px; background: #fff; border: 1px solid var(--line); border-radius: 12px; padding: 14px; text-decoration: none; color: var(--ink); transition: .15s; }}
.mc:hover {{ border-color: var(--p3); box-shadow: 0 4px 14px rgba(74,42,110,.12); transform: translateY(-2px); }}
.mc .badge {{ align-self: flex-start; }}
.mc b {{ color: var(--p); font-size: 16px; }}
.mc .d {{ font-size: 14px; color: var(--mute); }}
</style></head><body>
<header class="top"><div class="in"><div class="grow"><h1>Վիճակագրություն և հավանականություն</h1><div class="sub">Դինամիկ մոդելներ ուսուցչի ձեռնարկի համար · միջին դպրոց</div></div></div></header>
<main>
<div class="intro">Մոդելները համարակալված են այնպես, ինչպես ձեռնարկում (օրինակ՝ 2.3-ը Գլուխ 2-ի երրորդ մոդելն է)։ Աշխատում են համակարգչով, պլանշետով և հեռախոսով, առանց ինտերնետի էլ։</div>
{''.join(cards)}
</main>
<div class="foot">«Վիճակագրություն և հավանականություն» · Ուսուցչի ձեռնարկ, միջին դպրոց · Լ. Գրիգորյան, Ա. Մանուկյան, Մ. Սարգսյան</div>
</body></html>"""
    with open(os.path.join(HERE, 'index.html'), 'w', encoding='utf-8') as fh: fh.write(idx)
    print('built', len(models), 'models')

if __name__ == '__main__':
    main()
