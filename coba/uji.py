import json,os,re,sys,time,urllib.request
from concurrent.futures import ThreadPoolExecutor
TOK=os.environ['GH']
def get(u,h={}):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'pustaka',**h}),timeout=30).read().decode('utf8','ignore')
    except Exception as e: return ''
SISTEM=open('coba/petunjuk.txt').read()
def readme(n):
    for b in ('README.md','readme.md','README.rst','README'):
        t=get(f'https://raw.githubusercontent.com/{n}/HEAD/{b}')
        if t:
            t=re.sub(r'<!--.*?-->|<[^>]+>|!\[[^\]]*\]\([^)]*\)|```.*?```','',t,flags=re.S); t=re.sub(r'\[([^\]]*)\]\([^)]*\)',r'\1',t); return re.sub(r'\s+',' ',t).strip()[:1200]
    return ''
def siap(x):
    n,topik,b=x; j=json.loads(get('https://api.github.com/repos/'+n,{'Authorization':'Bearer '+TOK}) or '{}'); d=(j.get('description') or '').strip()
    r=readme(n) if len(d)<40 else ''
    return n,d,f"Repo: {n}\nBahasa kode: {b or '-'}\nTopik: {', '.join(j.get('topics') or topik) or '-'}\nDeskripsi asli: {d or '(kosong)'}"+(f"\nAwal README: {r}" if r else '')
def tulis(x):
    n,d,p=x; b=json.dumps({'messages':[{'role':'system','content':SISTEM},{'role':'user','content':p}],'temperature':0,'max_tokens':260,'cache_prompt':True,'chat_template_kwargs':{'enable_thinking':False}}).encode()
    j=json.loads(urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8080/v1/chat/completions',data=b,headers={'Content-Type':'application/json'}),timeout=600).read())
    return n,d,j['choices'][0]['message']['content'],j['usage']
C=json.load(open('coba/contoh.json'))
with ThreadPoolExecutor(8) as e: S=list(e.map(siap,C))
for p in map(int,sys.argv[1].split(',')):
    t=time.time()
    with ThreadPoolExecutor(p) as e: H=list(e.map(tulis,S))
    dt=time.time()-t; print(f'PARALEL {p}: {len(H)} repo {dt:.0f} dtk = {len(H)/dt:.2f} repo/dtk, keluar {sum(h[3]["completion_tokens"] for h in H)/dt:.1f} tok/dtk, masuk {sum(h[3]["prompt_tokens"] for h in H)}',flush=True)
for n,d,h,u in H: print('*',n,'\n  EN',d,'\n  '+h.strip().replace('\n','\n  '))
