# Builds public/facts/*.json from factbook.json + world-countries. Run from the project root:
# python3 scripts/facts.py <factbook dir> <flag-icons/flags/4x3 dir>
import json,re,glob,sys,colorsys,html
W=json.load(open('node_modules/world-countries/countries.json')) if glob.glob('node_modules/world-countries') else json.load(open('../../node_modules/world-countries/countries.json'))
def clean(s): return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>',' ',s or ''))).strip()
def get(d,*p):
    for k in p: d=d.get(k,{}) if isinstance(d,dict) else {}
    if isinstance(d,str): return clean(d)
    if 'text' in d: return clean(d['text'])
    for v in d.values():  # newest year comes first
        if isinstance(v,dict) and 'text' in v: return clean(v['text'])
    return ''
F={};N={}
for f in glob.glob(sys.argv[1]+'/*/*.json'):
    d=json.load(open(f));
    t=get(d,'Communications','Internet country code').split(';')[0].split()
    if t:F.setdefault(t[0],d)
    for k in ('conventional short form','conventional long form'):N[get(d,'Government','Country name',k).lower()]=d
def accent(cc):
    try:s=open(f'{sys.argv[2]}/{cc}.svg').read()
    except OSError:return '#5cc8ff'
    best={}
    for h in re.findall(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b',s):
        if len(h)==3:h=''.join(c*2 for c in h)
        hu,l,sat=colorsys.rgb_to_hls(*(int(h[i:i+2],16)/255 for i in (0,2,4)))
        if sat>.35 and .15<l<.85:best[(hu,sat)]=best.get((hu,sat),0)+1
    if not best:return '#e8e4da'
    hu,sat=max(best,key=best.get)  # lifted so it reads on the dark page
    return '#%02x%02x%02x'%tuple(int(x*255) for x in colorsys.hls_to_rgb(hu,.68,max(sat,.65)))
P={'intro':'Introduction/Background','pop':'People and Society/Population/total','growth':'People and Society/Population growth rate','age':'People and Society/Median age/total','life':'People and Society/Life expectancy at birth/total population','urban':'Environment/Urbanization/urban population','literacy':'People and Society/Literacy/total population','languages':'People and Society/Languages/Languages','religions':'People and Society/Religions','ethnic':'People and Society/Ethnic groups','climate':'Geography/Climate','terrain':'Geography/Terrain','high':'Geography/Elevation/highest point','coast':'Geography/Coastline','resources':'Geography/Natural resources','hazards':'Geography/Natural hazards','government':'Government/Government type','independence':'Government/Independence','holiday':'Government/National holiday','symbols':'Government/National symbol(s)','flag':'Government/Flag','gdp':'Economy/Real GDP (purchasing power parity)','percap':'Economy/Real GDP per capita','rate':'Economy/Real GDP growth rate','industries':'Economy/Industries','farm':'Economy/Agricultural products','exports':'Economy/Exports - commodities','partners':'Economy/Exports - partners','internet':'Communications/Internet users/percent of population'}
for c in W:
    d=F.get((c['tld'] or ['-'])[0]) or N.get(c['name']['common'].lower()) or {}
    o={k:get(d,*p.split('/')) for k,p in P.items()}
    o={k:v.split(' note:')[0][:700 if k in('intro','flag') else 260] for k,v in o.items() if v and v!='NA'}
    if len(o.get('intro',''))==700: o['intro']=o['intro'].rsplit('. ',1)[0]+'.'
    o['accent']=accent(c['cca2'].lower())
    json.dump(o,open(f"public/facts/{c['cca3']}.json",'w'),ensure_ascii=False,separators=(',',':'))
print(sum(bool(F.get((c['tld'] or ['-'])[0]) or N.get(c['name']['common'].lower())) for c in W),len(W))
