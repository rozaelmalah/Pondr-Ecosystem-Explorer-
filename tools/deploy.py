# Deploy app/ to Vercel: VERCEL_TOKEN=... python3 tools/deploy.py  (token: vercel.com/account/tokens, short-lived)
import os,sys,json,base64,urllib.request
TOKEN=os.environ['VERCEL_TOKEN'];ROOT=os.environ.get("PONDR_DIR",os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','app'))
SKIP={'pondr-supabase-setup.sql','deploy.py','CLAUDE.md'}
files=[]
for dp,_,fs in os.walk(ROOT):
  for f in fs:
    p=os.path.join(dp,f);rel=os.path.relpath(p,ROOT)
    if rel in SKIP or not rel.endswith(('.html','.js','.css','.json','.webmanifest','.png','.svg','.ico')) or rel.startswith('.') or '/.' in rel:continue
    b=open(p,'rb').read()
    files.append({'file':rel,'data':base64.b64encode(b).decode(),'encoding':'base64'})
body={'name':'pondr','files':files,'target':'production','projectSettings':{'framework':None,'buildCommand':None,'outputDirectory':None,'installCommand':None}}
req=urllib.request.Request('https://api.vercel.com/v13/deployments?skipAutoDetectionConfirmation=1',data=json.dumps(body).encode(),headers={'Authorization':'Bearer '+TOKEN,'Content-Type':'application/json'},method='POST')
try:
  r=json.load(urllib.request.urlopen(req));print(json.dumps({k:r.get(k) for k in ['id','url','alias','readyState','projectId']},indent=1))
except urllib.error.HTTPError as e:
  print('HTTP',e.code,e.read().decode()[:800]);sys.exit(1)
