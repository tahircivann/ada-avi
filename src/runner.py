import ast, json, sys, io, contextlib, collections, traceback

class TextOut:
    def __init__(self):
        self.text = ''
    def write(self, value):
        self.text += value[:max(0, 1000-len(self.text))]
        return len(value)
    def flush(self):
        pass

def message(exc):
    line = getattr(exc,'lineno',0)
    file = getattr(exc,'filename','')
    local_line = 0
    for fr in traceback.extract_tb(exc.__traceback__):
        if fr.filename in ('cozum.py','hazir.py'):
            line, file = fr.lineno, fr.filename
            if file == 'cozum.py':
                local_line = line
    return dict(name=type(exc).__name__, msg=str(getattr(exc,'msg',exc))[:280], line=local_line or line or 0, where='cozum.py' if local_line else file)

HERE = (('x','y'),('r','c'),('i','j'),('row','col'),('satir','sutun'))
NEAR = (('a','b'),('nr','nc'),('nx','ny'),('ni','nj'),('rr','cc'),('r2','c2'))
QUEUES = ('q','stack','yigin','kuyruk','queue','todo')
SEEN = ('seen','visited','gorulen','ziyaret')
# Bu fonksiyonlar çağıranın baktığı kareyle çalışır. Robot yürümez, o kareye eğilir.
LEAVES = ('kare_oku','kara_mi','isaretle')
# Isınmada ve ara aşamalarda sayaç, ada_say yerine bu fonksiyonlarda durur.
COUNTERS = ('satir_kara','kara_say','tara')
NO_ROLES = dict(here=HERE,near=NEAR,count=('ada','count'),queue=QUEUES,seen=SEEN)

def split_headers(source):
    """Birden çok satıra yazılmış for başlıkları: satır -> başlığın ilk satırı."""
    return {line: n.lineno for n in ast.walk(ast.parse(source)) if isinstance(n,ast.For)
            for line in range(n.lineno,n.iter.end_lineno+1) if n.iter.end_lineno>n.lineno}

def find_roles(source, filename):
    """Sayaç, konum, komşu, kuyruk ve ziyaret değişkenlerini adlarından değil, koddaki kullanımlarından bulur."""
    tree=ast.parse(source)
    name=lambda n: n.id if isinstance(n,ast.Name) else None
    functions=[n for n in ast.walk(tree) if isinstance(n,ast.FunctionDef)]
    defined={f.name for f in functions}|{'tara',*LEAVES,'komsular'}
    def body(node):
        for child in ast.iter_child_nodes(node):
            if not isinstance(child,(ast.FunctionDef,ast.Lambda)):
                yield child
                yield from body(child)
    def duo(node):
        if isinstance(node,(ast.Tuple,ast.List)) and len(node.elts)==2 and all(map(name,node.elts)):
            return tuple(map(name,node.elts))
    found={}
    for f in functions:
        popped,indexed,passed,looped,shifted=[],[],[],[],set()
        count,queue,seen=[],[],[]
        for n in body(f):
            if isinstance(n,ast.Subscript) and isinstance(n.value,ast.Subscript) and name(n.slice) and name(n.value.slice):
                indexed.append((name(n.value.slice),name(n.slice)))
            elif isinstance(n,ast.For) and duo(n.target):
                looped.append(duo(n.target))
            elif isinstance(n,ast.Return) and name(n.value) and (f.name=='ada_say' or filename=='cozum.py' and f.name in COUNTERS):
                count.append(name(n.value))
            elif isinstance(n,ast.Call):
                if isinstance(n.func,ast.Attribute) and name(n.func.value):
                    if n.func.attr in ('pop','popleft'):
                        queue.append(name(n.func.value))
                    if n.func.attr=='add':
                        seen.append(name(n.func.value))
                elif name(n.func) in defined and len(n.args)>=2 and name(n.args[-1]) and name(n.args[-2]):
                    passed.append((name(n.args[-2]),name(n.args[-1])))
            elif isinstance(n,ast.Assign) and len(n.targets)==1:
                target,value=n.targets[0],n.value
                pair=duo(target)
                if pair and isinstance(value,ast.Call) and isinstance(value.func,ast.Attribute) and value.func.attr in ('pop','popleft'):
                    popped.append(pair)
                parts=zip(target.elts,value.elts) if pair and isinstance(value,ast.Tuple) and len(value.elts)==2 else [(target,value)]
                for t,v in parts:
                    if name(t) and isinstance(v,ast.BinOp) and isinstance(v.op,(ast.Add,ast.Sub)) and name(t) not in {name(x) for x in ast.walk(v)}:
                        shifted.add(name(t))
                # a, b = x, y + 1: satır aynı kalsa da ikisi birlikte komşuyu gösterir.
                if pair and set(pair)&shifted and isinstance(value,ast.Tuple) and not set(pair)&{name(x) for x in ast.walk(value)}:
                    shifted.update(pair)
        # grid[y][x] kullanan kodda satır y'dir. Sırayı indeksleme belirler.
        popped=[p[::-1] if p[::-1] in indexed and p not in indexed else p for p in popped]
        used=indexed+passed
        near=[p for p in used if p not in popped and (p in looped or p[::-1] in looped or set(p)<=shifted)]
        here=[p for p in popped+used if p not in near]
        taken={x for p in here+near for x in p}
        rest=lambda pairs:[p for p in pairs if not taken&set(p)]
        merge=lambda own,default: tuple(dict.fromkeys([*own,*default]))
        found[filename,f.name]=dict(here=merge(here,rest(HERE)),near=merge(near,rest(NEAR)),
            count=merge(count,('ada','count')),queue=merge(queue,QUEUES),seen=merge(seen,SEEN))
    return found

def work_case(req, case, main, helper, roles,headers):
    env = {'__name__':'__main__'}
    output = TextOut()
    original = case['grid']
    grid = list(map(list,original))
    rows = len(grid)
    cols = len(grid[0]) if rows else 0
    steps, counts, pending = [], [], {}
    calls = set()
    places = {}
    budget = 0
    previous = None
    def index(r,c):
        if type(r) is int and type(c) is int and 0<=r<rows and 0<=c<cols:
            return r*cols+c
        return -1
    def pair(t):
        return index(*t) if type(t) in (tuple,list) and len(t)==2 else -1
    truncated = False
    def shown(v):
        if v is None or type(v) in (int,bool) or type(v)==str and len(v)<=28:
            return repr(v)[:28]
        if type(v) in (list,tuple) and len(v)<=6 and all(type(p)==tuple and len(p)==2 and all(type(x)==int for x in p) for p in v):
            return repr(v)[:70]
        return '?'
    def observe(frame, line, event, result=None, call=None):
        nonlocal previous, truncated
        if len(steps)>=2400:
            truncated = True
            return
        loc = frame.f_locals
        names=roles.get((frame.f_code.co_filename,frame.f_code.co_name),NO_ROLES)
        state = loc.get('grid',grid)
        if type(state)!=list or len(state)!=rows:
            state = grid
        mark, patch = [], {}
        if rows and all(type(row) in (list,str) and len(row)==cols for row in state):
            for r in range(rows):
                for c in range(cols):
                    value = state[r][c]
                    if type(value)==str and value==original[r][c]:
                        continue
                    idx = r*cols+c
                    patch[idx] = repr(value)[:15] if type(value) in (str,int,bool,float,type(None)) else type(value).__name__[:15]
                    if original[r][c]=='1':
                        mark.append(idx)
        for key in names['seen']:
            s = loc.get(key)
            if type(s)==set and len(s)<=100:
                mark = sorted(set(mark).union(p for p in map(pair,s) if p>=0 and original[p//cols][p%cols]=='1'))
        q, qname = [], ''
        for key in names['queue']:
            a = loc.get(key)
            if type(a) in (list,collections.deque) and len(a)<=65:
                q = [p for p in map(pair,a) if p>=0]
                qname = key
                break
        count=next((loc[k] for k in names['count'] if type(loc.get(k))==int and abs(loc[k])<=100000),counts[-1] if counts else 0)
        if not counts or count!=counts[-1]:
            counts.append(count)
        def value(pair):
            r,c=loc.get(pair[0]),loc.get(pair[1])
            return (r,c) if type(r) is int and type(c) is int and max(abs(r),abs(c))<1000 else None
        # Robot, değeri en son değişen konum çiftini izler. Harita dışındaysa çift ayrıca bildirilir.
        old,active=places.get(id(frame),({},None))
        now={p:value(p) for p in names['here']}
        fresh=[p for p in names['here'] if now[p] and now[p]!=old.get(p)]
        if fresh:
            active=fresh[0]
        if active and not now[active]:
            active=None
        if event=='return':
            places.pop(id(frame),None)
        else:
            places[id(frame)]=(now,active)
        current,outside,who=-1,None,active
        if active:
            current=index(*now[active])
            if current<0:
                outside=[*active,*now[active]]
        # Kodun baktığı komşu kare. Harita dışında da olabilir.
        probe=next(([*p,*value(p)] for p in names['near'] if value(p)),None)
        if frame.f_code.co_name in LEAVES and id(frame.f_back) in places:
            seen_by,holder=places[id(frame.f_back)]
            if active:
                # Bakılan kare, çağıran fonksiyondaki adıyla bildirilir. Aynı anda iki farklı c görünmez.
                caller=frame.f_back
                known=roles.get((caller.f_code.co_filename,caller.f_code.co_name),NO_ROLES)
                spot=now[active]
                name=next((p for p in (*known['near'],*known['here']) if tuple(caller.f_locals.get(k) for k in p)==spot),active)
                probe=[*name,*spot]
            outside=None
            current=index(*seen_by[holder]) if holder else -1
            who=holder
        pos=index(probe[2],probe[3]) if probe else -1
        file=int(frame.f_code.co_filename=='hazir.py')
        key = (file,current,outside,count,q,mark,patch,len(output.text))
        essential = key!=previous
        previous = key
        values = {}
        for name,value in loc.items():
            if len(values)>=15 or len(name)>32:
                continue
            if type(value)==int and abs(value)<=100000 or type(value)==bool:
                values[name]=value
            elif type(value)==str and len(value)<=28:
                values[name]=repr(value)
        steps.append([file,line,current,pos,count,q,mark,values,int(essential),qname,patch,len(output.text),event=='exception',probe,outside,frame.f_code.co_name,shown(result) if event=='return' else '',who if current>=0 else None,frame.f_lineno if event=='line' else 0,call])
    def tracer(frame,event,arg):
        nonlocal budget
        if frame.f_code.co_filename not in ('cozum.py','hazir.py'):
            return None
        caller=frame.f_back
        if event=='call' and frame.f_code.co_name[0]!='<' and caller and caller.f_code.co_filename in ('cozum.py','hazir.py') and caller.f_code.co_name!='<module>':
            # Çağıran satır, fonksiyonun içine girilmeden önce de kaydedilir.
            observe(caller,caller.f_lineno,event,call=[frame.f_code.co_name,[v for v in frame.f_locals.values() if type(v) is int]])
        if event=='line':
            budget+=1
            if budget>26000:
                raise TimeoutError('Bu test 26.000 satır çalıştırdı.')
        if frame.f_code.co_name!='<module>' and event in ('line','return','exception'):
            key=id(frame)
            line=pending.pop(key,None)
            # Bölünmüş for başlığı hesaplanırken döngü değişkenleri hâlâ eski değerdedir. Yalnızca son hâli kaydedilir.
            head=headers.get(frame.f_code.co_filename,{})
            if line is not None and not (event=='line' and line!=frame.f_lineno and line in head and head.get(frame.f_lineno)==head[line]):
                observe(frame,line,event,arg)
            if event=='line':
                pending[key]=frame.f_lineno
        return tracer
    def profile(frame,event,arg):
        if event=='c_call' and frame.f_code.co_filename=='cozum.py':
            name=getattr(arg,'__name__','')
            obj=getattr(arg,'__self__',None)
            if name=='popleft' and isinstance(obj,collections.deque):
                calls.add('bfs')
            if name=='pop' and isinstance(obj,list):
                calls.add('dfs')
    ans=None
    error=None
    try:
        with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
            try:
                sys.settrace(tracer)
                if req['task'] in (1,2):
                    sys.setprofile(profile)
                exec(helper,env)
                exec(main,env)
                if 'ada_say' not in env:
                    raise NameError('ada_say(grid) fonksiyonu bulunamadı.')
                ans=env['ada_say'](grid)
            finally:
                sys.settrace(None)
                sys.setprofile(None)
    except BaseException as exc:
        error=message(exc)
    if error is None and req.get("protect") and grid != list(map(list,original)):
        error=dict(name='Girdi değişti',msg='Fonksiyon döndüğünde grid ilk hâlinden farklı. Her satırı ayrı kopyala veya ziyaretleri bir kümede sakla.',line=0)
    if error is None and case['expected']>0:
        if req['task']==1 and 'bfs' not in calls:
            error=dict(name='BFS',msg='Bu görevde kuyruğun solundan deque.popleft() ile bir hücre çıkar.',line=0)
        if req['task']==2 and 'dfs' not in calls:
            error=dict(name='DFS',msg='Bu görevde Python listesinin sonundaki hücreyi pop() ile çıkar.',line=0)
    passed = type(ans)==int and ans==case['expected'] and not error
    return dict(ok=passed,result=str(ans)[:90] if type(ans) in (int,float,bool,str,type(None)) else type(ans).__name__,error=error,steps=steps,out=output.text,cut=truncated)

def grade(s):
    req=json.loads(s)
    try:
        main=compile(req['code'],'cozum.py','exec')
        helper=compile(req['helper'],'hazir.py','exec')
    except BaseException as e:
        return json.dumps(dict(syntax=message(e)))
    roles={**find_roles(req['helper'],'hazir.py'),**find_roles(req['code'],'cozum.py')}
    headers={'hazir.py':split_headers(req['helper']),'cozum.py':split_headers(req['code'])}
    checks=[]
    for case in req['cases']:
        test=work_case(req,case,main,helper,roles,headers)
        checks.append(test)
        if test['error'] and test['error']['name'] in ('TimeoutError','MemoryError','RecursionError','SystemExit'):
            break
    return json.dumps(dict(checks=checks))
