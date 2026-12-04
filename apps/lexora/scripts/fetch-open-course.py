"""Acquire only PDF/MP3 from MIT's licensed OCW edition; preserve the originals.
First --discover pins the catalog. Subsequent runs resume and verify pinned bytes.
"""
import argparse, concurrent.futures, hashlib, html, json, os, re, urllib.request
from pathlib import Path
from urllib.parse import urljoin, urlparse

BASE='https://ocw.mit.edu'
COURSE='/courses/res-21g-003-learning-chinese-a-foundation-course-in-mandarin-spring-2011/'
LICENSE='https://creativecommons.org/licenses/by-nc-sa/4.0/'
MP=Path('content/open-course.json')
def get(url):
    assert urlparse(url).hostname=='ocw.mit.edu' and urlparse(url).path.startswith(COURSE)
    with urllib.request.urlopen(url,timeout=60) as response:
        assert urlparse(response.url).hostname=='ocw.mit.edu'
        return response.read()
def page(url): return get(url).decode('utf-8')
def save(data):
    tmp=MP.with_suffix('.tmp');tmp.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8');os.replace(tmp,MP)
def resource(pair):
    url,part=pair;s=page(url)
    assert LICENSE in s,'License changed: '+url
    links=re.findall(r'href="([^"]+\.(?:pdf|mp3))"',s)
    links=list(dict.fromkeys(urljoin(BASE,x) for x in links if COURSE in x))
    assert len(links)==1,('Ambiguous resource',url,links)
    target=links[0];ext=target.rsplit('.',1)[1];slug=url.rstrip('/').rsplit('/',1)[1]
    title=html.unescape(re.search(r'<title>(.*?)</title>',s,re.S)[1].split('|')[0].strip())
    return {'id':'mit-'+slug,'part':part,'language':'zh','title':title,'kind':ext,'sourceUrl':url,'downloadUrl':target,'path':f'assets/open/mit-{slug}.{ext}','license':'CC-BY-NC-SA-4.0','licenseUrl':LICENSE,'status':'pending'}
def download(r):
    path=Path(r['path']);assert path.parent==Path('assets/open')
    if path.exists():
        data=path.read_bytes()
        if r.get('sha256'): assert hashlib.sha256(data).hexdigest()==r['sha256'],'Existing checksum mismatch: '+r['id']
    else: data=get(r['downloadUrl'])
    assert len(data)>1000,'Empty download'
    if r['kind']=='pdf': assert data.startswith(b'%PDF-'),'Not PDF'
    else: assert data.startswith(b'ID3') or data[:2] in [b'\xff\xfb',b'\xff\xf3',b'\xff\xf2'],'Not MP3'
    digest=hashlib.sha256(data).hexdigest()
    if r.get('sha256'): assert digest==r['sha256'],'Remote bytes changed: '+r['id']
    path.parent.mkdir(parents=True,exist_ok=True)
    if not path.exists():
        tmp=path.with_suffix('.download');tmp.write_bytes(data);os.replace(tmp,path)
    return {**r,'sha256':digest,'bytes':len(data),'status':'downloaded-original-unmodified'}
parser=argparse.ArgumentParser();parser.add_argument('--discover',action='store_true');args=parser.parse_args()
catalog=json.loads(MP.read_text(encoding='utf-8')) if MP.exists() else None
if args.discover or catalog is None:
    assert args.discover,'First acquisition requires --discover'
    index=BASE+COURSE+'pages/online-textbook/';s=page(index);assert LICENSE in s
    parts=list(dict.fromkeys(re.findall(r'href="('+COURSE+r'pages/online-textbook/part-[^\"]+/)"',s)))
    assert len(parts)==4
    links=[]
    for n,path in enumerate(parts,1):
        text=page(BASE+path);assert LICENSE in text
        for link,kind in re.findall(r'href="('+COURSE+r'resources/[^\"]+/)"[^>]*>(PDF|MP3)[^<]*</a>',text): links.append((BASE+link,n))
    # Front matter, contents, character summary and practice grid are also PDFs.
    for link in re.findall(r'href="('+COURSE+r'resources/[^\"]+/)"[^>]*>PDF</a>',s): links.append((BASE+link,0))
    links=list(dict.fromkeys(links));assert len(links)>70
    existing={r['sourceUrl']:r for r in catalog['items']} if catalog else {}
    missing=[pair for pair in links if pair[0] not in existing]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool: additions=list(pool.map(resource,missing))
    existing.update({r['sourceUrl']:r for r in additions});items=[existing[url] for url,part in links]
    assert len({x['id'] for x in items})==len(items)
    catalog={**(catalog or {}),'id':'mit-learning-chinese-2011','version':'2011-ocw-acquired-2026-11-28','title':'Learning Chinese: A Foundation Course in Mandarin (汉语基础教材)','author':'Julian K. Wheatley / MIT OpenCourseWare','audioCredit':'Julian K. Wheatley, Tong Chen, Jin Zhang, Min-Min Liang','sourceUrl':index,'license':'CC-BY-NC-SA-4.0','licenseUrl':LICENSE,'editionNote':'Original OCW edition, not the revised Yale commercial edition. Original files retained, no translation or modification. Dates, prices and some cultural examples are historical. No HSK/CEFR mapping or Lexora completion credit.','items':items};save(catalog)
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
    pending={pool.submit(download,r):i for i,r in enumerate(catalog['items'])};errors=[]
    for future in concurrent.futures.as_completed(pending):
        i=pending[future]
        try: catalog['items'][i]=future.result();save(catalog);print('Verified',catalog['items'][i]['id'],flush=True)
        except Exception as e: errors.append(str(e));print('Failed',catalog['items'][i]['id'],str(e),flush=True)
print(json.dumps({'downloaded':sum(r['status']=='downloaded-original-unmodified' for r in catalog['items']),'total':len(catalog['items']),'errors':errors}),flush=True)
if errors: raise SystemExit(1)
