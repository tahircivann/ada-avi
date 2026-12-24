import json, sys, io, contextlib, collections, traceback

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

def work_case(req, case, main, helper):
    env = {'__name__':'__main__'}
    output = TextOut()
    original = case['grid']
    grid = list(map(list,original))
    rows = len(grid)
    cols = len(grid[0]) if rows else 0
    steps, counts, pending = [], [], {}
    calls = set()
    budget = 0
    previous = None
    def index(r,c):
        if type(r) is int and type(c) is int and 0<=r<rows and 0<=c<cols:
            return r*cols+c
        return -1
    def pair(t):
        return index(*t) if type(t) in (tuple,list) and len(t)==2 else -1
    truncated = False
    def observe(frame, line, event):
        nonlocal previous, truncated
        if len(steps)>=1700:
            truncated = True
            return
        loc = frame.f_locals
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
        for key in ('seen','visited','gorulen','ziyaret'):
            s = loc.get(key)
            if type(s)==set and len(s)<=100:
                mark = sorted(set(mark).union(p for p in map(pair,s) if p>=0 and original[p//cols][p%cols]=='1'))
        q, qname = [], ''
        for key in ('q','stack','yigin','kuyruk','queue','todo'):
            a = loc.get(key)
            if type(a) in (list,collections.deque) and len(a)<=65:
                q = [p for p in map(pair,a) if p>=0]
                qname = key
                break
        count=loc.get('ada',loc.get('count',counts[-1] if counts else 0))
        if type(count)!=int or abs(count)>100000:
            count=counts[-1] if counts else 0
        if not counts or count!=counts[-1]:
            counts.append(count)
        def coords(names):
            for a,b in names:
                r,c=loc.get(a),loc.get(b)
                if type(r) is int and type(c) is int and max(abs(r),abs(c))<1000:
                    yield a,b,r,c
        # Robotun durduğu kare. Harita dışına çıkan ilk çift ayrıca bildirilir.
        current,outside=-1,None
        for a,b,r,c in coords((('x','y'),('r','c'),('i','j'),('row','col'),('satir','sutun'))):
            current=index(r,c)
            if current>=0:
                break
            outside=outside or [a,b,r,c]
        # Kodun baktığı komşu kare. Harita dışında da olabilir.
        probe=next((list(t) for t in coords((('a','b'),('nr','nc'),('nx','ny'),('ni','nj'),('rr','cc'),('r2','c2')))),None)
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
        steps.append([file,line,current,pos,count,q,mark,values,int(essential),qname,patch,len(output.text),event=='exception',probe,outside])
    def tracer(frame,event,arg):
        nonlocal budget
        if frame.f_code.co_filename not in ('cozum.py','hazir.py'):
            return None
        if event=='line':
            budget+=1
            if budget>26000:
                raise TimeoutError('Bu test 26.000 satır çalıştırdı.')
        if frame.f_code.co_name!='<module>' and event in ('line','return','exception'):
            key=id(frame)
            line=pending.pop(key,None)
            if line is not None:
                observe(frame,line,event)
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
    checks=[]
    for case in req['cases']:
        test=work_case(req,case,main,helper)
        checks.append(test)
        if test['error'] and test['error']['name'] in ('TimeoutError','MemoryError','RecursionError','SystemExit'):
            break
    return json.dumps(dict(checks=checks))
