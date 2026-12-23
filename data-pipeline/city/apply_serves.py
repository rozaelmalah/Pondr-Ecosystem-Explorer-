import json
S={'M':'Municipalities & cities','U':'Utilities & grid','I':'Industry','B':'Buildings & real estate','H':'Homes & consumers','T':'Transport & mobility','A':'Agriculture'}
K={'H':'Hardware','S':'Software','B':'Hardware + software'}
a=open('serves_a.txt').read().split()
b=[l.split()[1] for l in open('serves_b.txt') if l.strip()]
idx=[int(l.split()[0]) for l in open('serves_b.txt') if l.strip()]
assert idx==list(range(165,488)), 'b index'
codes=a+b; d=json.load(open('city_tagged.json')); assert len(a)==165 and len(codes)==len(d),(len(a),len(codes))
for o,c in zip(d,codes):
    sv,k=c.split('/'); o['v']=[S[x] for x in sv]; o['k']=K[k]
json.dump(d,open('city_tagged.json','w'),ensure_ascii=False,indent=0)
import collections
print(collections.Counter(x for o in d for x in o['v'])); print(collections.Counter(o['k'] for o in d))
for i in (0,77,78,164,165,293,487): print(i,d[i]['n'],d[i]['v'],d[i]['k'])
