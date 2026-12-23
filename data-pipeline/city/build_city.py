import json, re, glob, tomllib, sys, unicodedata
TM='/home/claude/techmap/companies'; SDB='/home/claude/startup-db/data/startups'
CODES={'CC':('Energy','Carbon capture & energy from waste'),'EV':('Energy','EV charging & e-mobility'),
'ST':('Energy','Energy storage & batteries'),'GR':('Energy','Grid & energy management'),'HY':('Energy','Hydrogen & clean fuels'),
'SO':('Energy','Solar'),'WI':('Energy','Wind & other renewables'),'WA':('Infrastructure','Water'),
'IN':('Infrastructure','Inspection & monitoring'),'CO':('Infrastructure','Construction & building materials'),
'TR':('Infrastructure','Transport infrastructure'),'UP':('Infrastructure','Utilities & pipelines'),
'CS':('Smart city','City services & gov-tech'),'PS':('Smart city','Public safety & emergency'),
'LC':('Smart city','Lighting & city connectivity'),'MO':('Smart city','Mobility & traffic'),'PA':('Smart city','Parking'),
'SB':('Smart city','Smart buildings'),'WC':('Smart city','Waste & cleanliness'),
'BE':('Energy','Borderline'),'BI':('Infrastructure','Borderline'),'BS':('Smart city','Borderline')}
SIZE={'xs':'1–10','s':'11–50','m':'51–200','l':'201–1,000','xl':'1,001+'}
out=[]
for line in open('/home/claude/city/sheet_map.txt'):
    if line.startswith('#') or not line.strip(): continue
    row,reg,code=line.split(); g,sub=CODES[code]
    j=json.load(open(f'{TM}/{reg}.json'))
    city=(j.get('addresses') or [{}])[0].get('city')
    out.append({'id':reg,'n':j['name'],'t':sub,'g':g,'d':j.get('description') or '','s':SIZE.get(j.get('size')),
                'c':city,'w':j.get('websiteUrl'),'l':j.get('linkedinId'),'ai':0,'src':'techmap','row':int(row),
                'act':j.get('isActive',True)})
def norm(s): return re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFKD',s).lower().replace('ltd',''))
sdb={}
for f in glob.glob(f'{SDB}/*.toml'):
    d=tomllib.load(open(f,'rb'))
    if 'redirect_to' in d: continue
    sdb.setdefault(norm(d['name']),d)
def size(e):
    m=re.search(r'(\d[\d,]*)\s*[-–]\s*(\d[\d,]*)',e or '')
    if m:
        a=m.group(1); return {'1':'1–10','11':'11–50','51':'51–200','201':'201–1,000'}.get(a)
    if re.match(r'\s*1,?001',e or ''): return '1,001+'
    return None
miss=[]; n=0
for line in open('/home/claude/city/sheet_sdb.txt'):
    if line.startswith('#') or not line.strip(): continue
    row,name,code=line.strip().split('|'); g,sub=CODES[code]; n+=1
    d=sdb.get(norm(name)) or next((v for k,v in sdb.items() if k.startswith(norm(name)) or norm(name).startswith(k) and len(k)>4),None)
    if not d: miss.append(name); continue
    hq=re.split(r'[;(]',d.get('headquarters',''))[0].strip().removesuffix(', Israel')
    w=d.get('website'); w=None if not w or w=='Unknown' else w
    out.append({'id':f'uc{n}','n':name,'t':sub,'g':g,'d':d['description'],'s':size(d.get('employees')),
                'c':hq or None,'w':w,'l':None,'ai':0,'src':'startup-db','row':int(row),
                'kt':d.get('key_technologies',[])[:4]})
print('total',len(out),'missing',miss)
inact=[o['n'] for o in out if o.get('act') is False]; print('inactive in techmap:',inact)
json.dump(out,open('/home/claude/city/city_raw.json','w'),ensure_ascii=False,indent=0)
