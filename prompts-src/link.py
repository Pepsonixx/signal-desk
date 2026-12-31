# Adds a "Prompts" card and nav link to the live hub page, copying the ESKIRA ones.
import re, sys
p = sys.argv[1]
s = open(p, encoding='utf-8', newline='').read()
if '/prompts/' in s:
    # The extra top-bar link overflows the bar, so only the card stays.
    s, n = re.subn(r'\n?<a\b[^>]*href="/prompts/"[^>]*>\s*Prompts\s*</a>', '', s)
    print('removed nav links:', n)
    open(p, 'w', encoding='utf-8', newline='').write(s)
    sys.exit(0)
links = [m for m in re.finditer(r'<a\b[^>]*href="/eskira/"[^>]*>.*?</a>', s, re.S)]
if not links:
    print(s[:20000]); sys.exit('no ESKIRA link found')
for m in reversed(links):
    a = m.group(0).replace('/eskira/', '/prompts/')
    a = a.replace('Graphic design studio', '30 prompts to connect with AI').replace('ESKIRA', 'Prompts')
    a = re.sub(r'>(\s*)10(\s*)<', r'>\g<1>11\2<', a)
    s = s[:m.end()] + '\n' + a + s[m.end():]
    print('added:', a[:600])
s = re.sub(r'\b10 pages\b', '11 pages', s)
open(p, 'w', encoding='utf-8', newline='').write(s)
