from playwright.sync_api import sync_playwright
fc=['#7BD3F7','#00AEEF','#008AD1','#0062AE','#15459A','#0B1D3A']
svg='<svg viewBox="0 0 100 64" width="%d" style="overflow:visible;transform:translateY(-4%%)">'+''.join(f'<rect x="42" y="4" width="16" height="66" rx="2" fill="{c}" transform="rotate({(i-2.5)*22} 50 74)"/>' for i,c in enumerate(fc))+'</svg>'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for n in(180,192,512):
        g=b.new_page(viewport={'width':n,'height':n});g.set_content(f'<body style="margin:0;height:{n}px;display:grid;place-items:center;background:#fff;overflow:hidden">'+svg%(n*.62));g.screenshot(path=f'site/img/icon-{n}.png')
    b.close()
