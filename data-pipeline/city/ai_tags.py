# AI-based = AI/ML is central to the product (same rule as the healthtech batch). Reviewed by hand, 2026-11-26.
import json
AI={48,54,59,65,66,69,112,119,132,136,
    180,186,199,202,207,211,227,250,255,281,287,293,307,309,310,311,313,316,320,322,328,337,343,346,351,361,
    382,389,404,405,417,422,435,438,439,442,444,445,451,454,455,457,458,460,461,462,463,
    466,467,468,472,473,481}
d=json.load(open('city_raw.json'))
for i,o in enumerate(d): o['ai']=1 if i in AI else 0
json.dump(d,open('city_tagged.json','w'),ensure_ascii=False,indent=0)
print(len(AI),'AI-based of',len(d)); print(', '.join(d[i]['n'] for i in sorted(AI)))
