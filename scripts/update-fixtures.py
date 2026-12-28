"""Public FVCL calendar snapshot. Never import official scores into local observations."""
import base64, json, re, sys, time, urllib.request, urllib.parse
from datetime import datetime, timezone
from pathlib import Path
from bs4 import BeautifulSoup
ROOT=Path(__file__).resolve().parents[1]
base='https://fvcl.es'
competitions=json.loads((ROOT/'scripts/fvcl-competitions.json').read_text())
def get(path):
    u=urllib.parse.urljoin(base,path)
    if urllib.parse.urlparse(u).hostname!='fvcl.es': raise ValueError('Unexpected host')
    req=urllib.request.Request(u,headers={'User-Agent':'ROTACyL FVCL calendar snapshot','Accept':'text/html'})
    with urllib.request.urlopen(req,timeout=25) as resp:
        if urllib.parse.urlparse(resp.url).hostname!='fvcl.es':raise ValueError('Unexpected redirect')
        return BeautifulSoup(resp.read(10_000_000),'html.parser')
def url_paths(s):
    for a in s.select('a[href]'):
        p=urllib.parse.urlparse(urllib.parse.urljoin(base,a['href']))
        if p.hostname=='fvcl.es':yield p.path
def parse(s,tid,comp,phase):
    matches=[]
    for a in s.select('td.colstyle-equipo a[href*="/match/"]'):
        p=urllib.parse.urlparse(urllib.parse.urljoin(base,a['href']))
        m=re.fullmatch(rf'/es/tournament/{tid}/match/(\d+)/results',p.path)
        if p.hostname!='fvcl.es' or not m:continue
        tr=a.find_parent('tr'); teams=[x.get_text(' ',strip=True) for x in tr.select('td.colstyle-equipo span.ellipsis')]
        if len(teams)!=2 or not all(teams) or teams[0]==teams[1]:continue
        datecell=tr.select_one('td.colstyle-fecha')
        date=datecell.get_text(' ',strip=True) if datecell else ''
        venuecell=datecell.select_one('span.ellipsis') if datecell else None
        venue=venuecell.get_text(' ',strip=True) if venuecell else ''
        md=re.search(r'(\d{2})/(\d{2})/(\d{4})(?:\s+(\d{2}:\d{2}))?',date)
        day=f'{md[3]}-{md[2]}-{md[1]}' if md else ''
        clock=md[4] or '' if md else ''
        wrap=tr.find_parent('table')
        head=wrap.find_previous('h2') if wrap else None
        roundname=head.get_text(' ',strip=True).split('(')[0].strip() if head else ''
        matches.append({'id':m[1],'competition':comp,'tournament':str(tid),'phase':str(phase),'round':roundname[:100],'home':teams[0][:100],'away':teams[1][:100],'date':day,'time':clock,'venue':venue[:180]})
    return matches
def run():
    data={}; failures=[]; scanned=[]
    for comp,tid in competitions.items():
        try:
            s=get(f'/es/tournament/{tid}/summary')
            # Discover actual public phase IDs from links, including ranking-only phases.
            phase_ids=set(re.findall(rf'^/es/tournament/{tid}/(?:ranking|calendar)/(\d+)(?:/[^/]*)?$',p)[0] for p in url_paths(s) if re.fullmatch(rf'/es/tournament/{tid}/(?:ranking|calendar)/(\d+)(?:/[^/]*)?$',p))
            if not phase_ids:
                r=get(f'/es/tournament/{tid}/ranking')
                phase_ids.update(m[1] for p in url_paths(r) if (m:=re.fullmatch(rf'/es/tournament/{tid}/(?:ranking|calendar)/(\d+)(?:/[^/]*)?',p)))
            if not phase_ids: raise ValueError('No calendar phase links')
            # Each phase page may reveal additional phases.
            done=set()
            while phase_ids-done:
                phase=sorted(phase_ids-done)[0];done.add(phase)
                try:
                    c=get(f'/es/tournament/{tid}/calendar/{phase}')
                    phase_ids.update(m[1] for p in url_paths(c) if (m:=re.fullmatch(rf'/es/tournament/{tid}/(?:ranking|calendar)/(\d+)(?:/[^/]*)?',p)))
                    all_path=f'/es/tournament/{tid}/calendar/{phase}/all'
                    if all_path in set(url_paths(c)):c=get(all_path)
                    rows=parse(c,tid,comp,phase)
                    for row in rows:data[row['id']]=row
                    print(f'{comp} / {phase}: {len(rows)} matches',flush=True)
                except Exception as e:failures.append(f'{comp} / {phase}: {type(e).__name__}: {e}')
                time.sleep(.25)
            scanned.append(comp)
        except Exception as e:failures.append(f'{comp}: {type(e).__name__}: {e}')
    if not data:raise SystemExit('No public matches retrieved: '+repr(failures))
    result={'season':'2026/27','updated':datetime.now(timezone.utc).isoformat(),'source':'https://fvcl.es/es/tournaments','scanned':scanned,'failures':failures,'matches':sorted(data.values(),key=lambda x:(x['competition'],x['date'],x['time'],x['id']))}
    raw=('/* Calendario público FVCL. No contiene actas ni resultados. */\n(function(g){const D='+json.dumps(result,ensure_ascii=False,separators=(',',':'))+';if(typeof module!=="undefined"&&module.exports)module.exports=D;else g.RotaFixtures=D})(globalThis);\n').encode()
    (ROOT/'fixtures.js').write_bytes(raw)
    print(f'FIXTURE_COUNT {len(data)} competitions {len(scanned)} failures {len(failures)}',flush=True)
    for f in failures:print('FIXTURE_WARNING',f)
    b64=base64.b64encode(raw).decode()
    for i in range(0,len(b64),6000):print(f'FIXTURE_DATA {i//6000:04d} {b64[i:i+6000]}')
if __name__=='__main__':run()
