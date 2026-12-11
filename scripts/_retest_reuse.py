import os, re, collections, sys
d = sys.argv[1] if len(sys.argv) > 1 else 'content/articles'
files = sorted(f for f in os.listdir(d) if f.endswith(('.md', '.mdx')))
sent2page = collections.defaultdict(set)
for f in files:
    t = open(os.path.join(d, f), encoding='utf8').read()
    body = t.split('---', 2)[-1] if t.startswith('---') else t
    body = re.sub(r'^#.*', '', body, flags=re.M)
    body = re.sub(r'\*\*|`|\[|\]\(.*?\)', '', body)
    for s in re.split(r'(?<=[.!?])\s+', body):
        s = s.strip()
        if len(s) > 60:
            sent2page[s].add(f)
reps = sorted([(n, ps) for n, ps in sent2page.items() if len(ps) > 5], key=lambda x: -len(x[1]))
print('files:', len(files), '| distinct >60-char sentences:', len(sent2page))
print('repeated (>5 pages):', len(reps))
for n, ps in reps[:25]:
    print(f'  {len(ps):4d}x  {n[:95]}')
