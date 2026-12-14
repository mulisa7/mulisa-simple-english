// Mulisa Compiler • second edition. Lower extended instructions to Python.
export function mulisa(source,target,core){
 const ops=[],imports=new Set(),schemas=new Map(),classes=new Map(),modules=new Set();
 const lines=source.split(/\r?\n/).map((line,i)=>{
  const s=line.trim(), pad=line.slice(0,line.length-line.trimStart().length);
  const fail=msg=>{throw Error('Line '+(i+1)+': '+msg)};
  const name=x=>{
   if(!/^[a-z][a-z0-9]*$/.test(x)||('and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield print input list str int float len sum max min round abs range type id dict set map filter sorted open format next iter object random math time zip all any bool').split(' ').includes(x)) fail('Choose a simple lowercase name instead of '+x);
   return x;
  };
  const value=x=>/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(x)?x:/^"[^"\\]*"$/.test(x)?JSON.stringify(x.slice(1,-1)):name(x);
  const emit=code=>{
   if(target!=='python')fail('Choose python for extended instructions.');
   const mark='MULISAOP'+i+'END';
   if(source.includes(mark)) fail('Reserved marker.');
   ops.push([mark,code]);return pad+'say "'+mark+'"';
  };
  let m;
  if(m=/^class (\w+)(?: extends (\w+))? with (.+)$/.exec(s)){
   const id=name(m[1]),parent=m[2]&&name(m[2]),fields=m[3].split(/, */).map(name);
   if(pad||schemas.has(id)||classes.has(id)||parent&&!classes.has(parent))fail('Check class name, indentation and parent declaration.');
   const all=[...(classes.get(parent)||[]),...fields];
   if(all.includes('self')||new Set(all).size!==all.length)fail('Choose unique field names.');
   classes.set(id,all);
   return emit('class '+id+(parent?'('+parent+')':'')+':\n    def __init__(self, '+all.join(', ')+'):\n'+(parent?'        super().__init__('+classes.get(parent).join(', ')+')\n':'')+fields.map(f=>'        self.'+f+' = '+f).join('\n'));
  }
  if(m=/^change (\w+) of (\w+) to (.+)$/.exec(s))return emit(name(m[2])+'.'+name(m[1])+' = '+value(m[3]));
  if(m=/^use module (math|statistics|json)$/.exec(s)){
   modules.add(m[1]);return emit('import '+m[1]+' as _'+m[1]);
  }
  if(m=/^call (\w+) (\w+) with (.+) into (\w+)$/.exec(s)){
   if(!modules.has(m[1])||!['math sqrt','math ceil','math floor','statistics median','statistics mean','statistics stdev','json loads','json dumps'].includes(m[1]+' '+m[2]))fail('Import a supported module and check the operation.');
   return emit(name(m[4])+' = _'+m[1]+'.'+m[2]+'('+value(m[3])+')');
  }
  if(m=/^open database "([a-z0-9_-]+\.db|:memory:)" as (\w+)$/.exec(s)){
   imports.add('import sqlite3 as _sql');
   const db=name(m[2]);return emit(db+' = _sql.connect("'+m[1]+'")\n'+db+'.execute("CREATE TABLE IF NOT EXISTS entries (label TEXT PRIMARY KEY, amount REAL NOT NULL)")');
  }
  if(m=/^store (.+?) under (.+?) in (\w+)$/.exec(s)){
   const db=name(m[3]);return emit(db+'.execute("INSERT OR REPLACE INTO entries VALUES (?, ?)", ('+value(m[2])+', '+value(m[1])+'))\n'+db+'.commit()');
  }
  if(m=/^fetch (.+?) from (\w+) into (\w+)$/.exec(s))return emit(name(m[3])+' = '+name(m[2])+'.execute("SELECT amount FROM entries WHERE label = ?", ('+value(m[1])+',)).fetchone()[0]');
  if(m=/^close database (\w+)$/.exec(s))return emit(name(m[1])+'.close()');
  if(m=/^exchange (.+) over (tcp|http) into (\w+)$/.exec(s)){
   const v=value(m[1]),dst=name(m[3]);imports.add('import json as _json');
   if(m[2]==='tcp'){
    imports.add('import socket as _socket');
    return emit('_data = _json.dumps('+v+').encode()\nif len(_data)>4096: raise ValueError("Message too long")\nwith _socket.socket() as _server:\n    _server.bind(("127.0.0.1", 0))\n    _server.listen(1)\n    _server.settimeout(3)\n    with _socket.create_connection(_server.getsockname(), timeout=3) as _client:\n        with _server.accept()[0] as _peer:\n            _peer.settimeout(3)\n            _client.sendall(_data)\n            with _peer.makefile("rb") as _stream:\n                '+dst+' = _json.loads(_stream.read(len(_data)))');
   }
   imports.add('from http.server import HTTPServer as _Server, BaseHTTPRequestHandler as _Handler');
   imports.add('from http.client import HTTPConnection as _Connection');
   imports.add('from threading import Thread as _Thread');
   return emit('_data = _json.dumps('+v+').encode()\nclass _API(_Handler):\n    def log_message(self, *args): pass\n    def do_GET(self):\n        if self.path != "/value": return self.send_error(404)\n        self.send_response(200)\n        self.send_header("Content-Type", "application/json")\n        self.end_headers()\n        self.wfile.write(_data)\nwith _Server(("127.0.0.1",0), _API) as _api:\n    _api.timeout = 3\n    _worker = _Thread(target=_api.handle_request, daemon=True)\n    _worker.start()\n    _conn = _Connection(*_api.server_address, timeout=3)\n    try:\n        _conn.request("GET", "/value")\n        '+dst+' = _json.loads(_conn.getresponse().read())\n    finally:\n        _conn.close()\n        _worker.join(3)');
  }
  if(m=/^open window (".*") as (\w+)$/.exec(s)){
   imports.add('import tkinter as _tk');const w=name(m[2]);return emit(w+' = _tk.Tk()\n'+w+'.title('+value(m[1])+')\n'+w+'.geometry("380x220")');
  }
  if(m=/^show label (.+) in (\w+)$/.exec(s))return emit('_tk.Label('+name(m[2])+', text='+value(m[1])+', font=("Arial", 16)).pack(pady=24)');
  if(m=/^run window (\w+)$/.exec(s)){const w=name(m[1]);return emit('_tk.Button('+w+', text="Close", command='+w+'.destroy).pack()\n'+w+'.mainloop()')}
  if(m=/^robot (\w+) at (-?\d+), (-?\d+)$/.exec(s))return emit(name(m[1])+' = ['+Number(m[2])+', '+Number(m[3])+']');
  if(m=/^move (\w+) (north|south|east|west) by (.+)$/.exec(s))return emit(name(m[1])+(/[ew]/.test(m[2][0])?'[0]':'[1]')+(['north','east'].includes(m[2])?' += ':' -= ')+value(m[3]));
  if(m=/^fit line (\w+) using (\w+) and (\w+)$/.exec(s)){
   imports.add('from statistics import linear_regression as _fit');
   return emit(name(m[1])+' = _fit('+name(m[2])+', '+name(m[3])+')');
  }
  if(m=/^forecast with (\w+) for (.+) into (\w+)$/.exec(s)){
   const model=name(m[1]);return emit(name(m[3])+' = '+model+'.slope * '+value(m[2])+' + '+model+'.intercept');
  }
  if(m=/^structure (\w+) with (.+)$/.exec(s)){
   const fields=m[2].split(/, */).map(name);
   if(pad||classes.has(m[1])||schemas.has(m[1])||new Set(fields).size!==fields.length)fail('Use a unique top-level structure and distinct fields.');
   schemas.set(name(m[1]),fields);imports.add('from collections import namedtuple as _tuple');
   return emit(m[1]+' = _tuple("'+m[1]+'", "'+fields.join(' ')+'")');
  }
  if(m=/^create (\w+) as (\w+) with (.+)$/.exec(s)){
   const fields=schemas.get(m[2])||classes.get(m[2]),args=m[3].split(/, *(?=(?:[^"]*"[^"]*")*[^"]*$)/).map(value);
   if(!fields||args.length!==fields.length)fail('Check the structure and its field count.');
   return emit(name(m[1])+' = '+name(m[2])+'('+args.join(', ')+')');
  }
  if(m=/^get (\w+) from (\w+) into (\w+)$/.exec(s))return emit(name(m[3])+' = '+name(m[2])+'.'+name(m[1]));
  if(m=/^take (first|last) from (\w+) into (\w+)$/.exec(s))return emit(name(m[3])+' = '+name(m[2])+'.pop('+(m[1]==='first'?'0':'')+')');
  if(m=/^(deduplicate|average|lowercase|split words in|count values in) (\w+) into (\w+)$/.exec(s)){
   const x=name(m[2]);
   if(m[1]==='count values in')imports.add('from collections import Counter as _counts');
   return emit(name(m[3])+' = '+({deduplicate:'list(dict.fromkeys('+x+'))',average:'sum('+x+') / len('+x+')',lowercase:x+'.lower()','split words in':x+'.split()','count values in':'dict(_counts('+x+'))'})[m[1]]);
  }
  if(m=/^look up (.+) in (\w+) into (\w+)$/.exec(s))return emit(name(m[3])+' = '+name(m[2])+'.get('+value(m[1])+', 0)');
  if(m=/^expect (.+?) equals (.+)$/.exec(s))return emit('if '+value(m[1])+' != '+value(m[2])+': raise AssertionError("Expectation failed at MSE line '+(i+1)+'")');
  if(m=/^save (text|json) (\w+) to "([a-zA-Z0-9_-]+\.(?:txt|json))"$/.exec(s)){
   const x=name(m[2]);if(m[1]==='json')imports.add('import json as _json');
   return emit('with open("'+m[3]+'", "x", encoding="utf-8") as _file: _file.write('+(m[1]==='json'?'_json.dumps('+x+')':'str('+x+')')+')');
  }
  if(m=/^read (text|json) "([a-zA-Z0-9_-]+\.(?:txt|json))" into (\w+)$/.exec(s)){
   if(m[1]==='json')imports.add('import json as _json');
   return emit('with open("'+m[2]+'", encoding="utf-8") as _file: '+name(m[3])+' = '+(m[1]==='json'?'_json.load(_file)':'_file.read()'));
  }
  if(m=/^train (\w+) using (\w+) and (\w+)$/.exec(s)){
   const model=name(m[1]),x=name(m[2]),y=name(m[3]);
   return emit('if not '+x+' or len('+x+') != len('+y+'): raise ValueError("Use equal nonempty lists")\n'+model+' = list(zip('+x+', '+y+'))');
  }
  if(m=/^predict with (\w+) for (.+) into (\w+)$/.exec(s))return emit(name(m[3])+' = min('+name(m[1])+', key=lambda _pair: abs(_pair[0] - '+value(m[2])+'))[1]');
  if(/^(structure|create|take first|take last|save (text|json)|read (text|json)|train|predict|expect|deduplicate|average|look up|count values|split words|lowercase|get \w+ from)\b/.test(s))fail('Check the instruction, names and file format.');
  return line;
 });
 const files=core(lines.join('\n'),target);
 if(!ops.length)return files;
 let code=files[0].code;
 for(const [key,replacement] of ops){
  const re=new RegExp('^( *)print\\(["\\x27]'+key+'["\\x27]\\) *$','m');
  if(!re.test(code))throw Error('Extended instructions require a separate line in a console program.');
  code=code.replace(re,(_,indent)=>indent+replacement.split('\n').join('\n'+indent));
 }
 files[0].code=[...imports,code].join('\n');
 return files;
}
