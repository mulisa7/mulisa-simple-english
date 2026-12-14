"""Mulisa Studio for Windows • Mulisa Maphaha"""
from pathlib import Path
import os,sys,tkinter as tk, subprocess as sp, tempfile, threading, queue, webbrowser,re,ctypes
from tkinter import ttk, filedialog, messagebox
from tkinter.scrolledtext import ScrolledText
try:ctypes.windll.shcore.SetProcessDpiAwareness(1)
except Exception:pass
ROOT=Path(__file__).resolve().parent
TEST='--test' in sys.argv
HOME=Path.home()/'Documents'/'Mulisa Projects'
if TEST:HOME=Path(tempfile.mkdtemp())
HOME.mkdir(exist_ok=True,parents=True)
import json
starters=json.loads((ROOT/'starters.json').read_text('utf8'))
easy=True
marker='note: Simple English\n'
files=sorted((ROOT/'examples').glob('*.mse'))
titles=[f.stem[3:].replace('-',' ').capitalize() for f in files]
window=tk.Tk()
window.title('Mulisa Studio')
if (ROOT/'studio.ico').exists():window.iconbitmap(str(ROOT/'studio.ico'))
scale=window.winfo_fpixels('1i')/96
def u(x):return int(x*scale)
window.geometry('%dx%d'%(min(u(1240),window.winfo_screenwidth()-40),min(u(820),window.winfo_screenheight()-90)))
window.minsize(min(u(850),window.winfo_screenwidth()-40),min(u(550),window.winfo_screenheight()-100))
bg='#0e1518';rail='#131e21';edge='#293639';ink='#ecf5f2';sub='#a2b8b4';mint='#79efb0';deep='#08291e'
window.configure(bg=bg)
def frame(parent,color=bg,**kw):return tk.Frame(parent,bg=color,**kw)
def txt(parent,text,color=ink,size=10,bold=False,**kw):
 return tk.Label(parent,text=text,bg=parent['bg'],fg=color,font=('Segoe UI',size,'bold' if bold else 'normal'),bd=0,**kw)
def button(p,text,fn,primary=False):
 b=tk.Button(p,text=text,command=fn,font=('Segoe UI',10,'bold'),relief='flat',bd=0,highlightthickness=0,bg=mint if primary else p['bg'],fg=deep if primary else ink,activebackground='#adffd0' if primary else edge,activeforeground=deep if primary else mint,cursor='hand2',padx=u(13),pady=u(6))
 b.bind('<Enter>',lambda e:b.config(bg='#a5ffcd' if primary else edge))
 b.bind('<Leave>',lambda e:b.config(bg=mint if primary else p['bg']))
 b.pack(side='left',padx=2)
 return b
def line(parent):frame(parent,edge,height=1).pack(fill='x')
top=frame(window,rail);top.pack(fill='x')
txt(top,'M',deep,15,True,width=3,pady=u(3)).pack(side='left',padx=(u(20),u(9)),pady=u(13))
top.winfo_children()[0].configure(bg=mint)
txt(top,'Mulisa Studio',ink,14,True).pack(side='left')
txt(top,'3.1',sub,9).pack(side='left',padx=u(8))
actions=frame(top,rail);actions.pack(side='right',padx=u(16))
button(actions,'New',lambda:new())
button(actions,'Open',lambda:load())
button(actions,'Save as',lambda:save())
frame(actions,edge,width=1,height=u(24)).pack(side='left',padx=u(9))
button(actions,'Compile',lambda:run(True))
button(actions,'Stop',lambda:cancel.set())
button(actions,'▶   Run',lambda:run(),True)
line(window)
foot=frame(window,'#133129');foot.pack(side='bottom',fill='x')
status=txt(foot,'●   Ready',mint,9,True);status.pack(side='left',padx=u(16),pady=u(6))
position=txt(foot,'',ink,9);position.pack(side='right',padx=u(14))
txt(foot,'Mulisa Compiler 3.0    /    Local',sub,9).pack(side='right',padx=u(12))
side=frame(window,rail,width=u(255));side.pack(side='left',fill='y');side.pack_propagate(False)
frame(window,edge,width=1).pack(side='left',fill='y')
modes=frame(side,rail);modes.pack(fill='x',padx=u(8),pady=u(12))
first=button(modes,'Simple',lambda:switch(True))
full=button(modes,'All 47 lessons',lambda:switch(False))
search=tk.StringVar()
box=frame(side,edge);box.pack(fill='x',padx=u(14),pady=(0,u(10)))
txt(box,'Find',sub,9).pack(side='left',padx=u(8),pady=u(8))
tk.Entry(box,textvariable=search,font=('Segoe UI',10),bg=edge,fg=ink,relief='flat',insertbackground=mint,width=12).pack(fill='x',expand=True,side='left',padx=4)
links=frame(side,rail);links.pack(side='bottom',fill='x',padx=u(6),pady=u(10))
button(links,'Book ↗',lambda:os.startfile(ROOT/'MULISA-SIMPLE-ENGLISH.pdf'))
button(links,'Projects ↗',lambda:os.startfile(HOME))
line(side)
library=tk.Listbox(side,font=('Segoe UI',10),selectbackground='#215141',selectforeground=mint,fg='#cfdfdb',bg=rail,relief='flat',highlightthickness=0,bd=0,activestyle='none',exportselection=False,cursor='hand2')
library.pack(fill='both',expand=True,padx=u(10),pady=u(10))
main=frame(window);main.pack(fill='both',expand=True)
tab=frame(main);tab.pack(fill='x',padx=u(20),pady=u(14))
txt(tab,'‹/›',mint,14,True).pack(side='left')
title=txt(tab,'',ink,11,True);title.pack(side='left',padx=u(10))
explainButton=button(tab,'Explain',lambda:run('explain'))
panes=tk.PanedWindow(main,orient='vertical',bg=edge,sashwidth=u(4),bd=0,relief='flat')
panes.pack(fill='both',expand=True)
editor=frame(panes);panes.add(editor,minsize=u(110),stretch='always')
gutter=tk.Canvas(editor,width=u(56),bg=bg,highlightthickness=0)
gutter.pack(side='left',fill='y')
font=('Consolas',13)
source=tk.Text(editor,bg=bg,fg=ink,font=font,insertbackground=mint,selectbackground='#245945',undo=True,wrap='none',bd=0,highlightthickness=0,padx=u(10),pady=u(12),spacing3=u(5),width=10,height=14)
def scroll(parent,target):
 sb=tk.Scrollbar(parent,command=target.yview,width=u(10),bd=0)
 sb.pack(side='right',fill='y')
 target.config(yscrollcommand=sb.set)
 return sb
sb=scroll(editor,source)
hor=tk.Scrollbar(editor,command=source.xview,orient='horizontal',width=u(9),bd=0);hor.pack(side='bottom',fill='x')
source.configure(xscrollcommand=hor.set)
source.pack(fill='both',expand=True)
console=frame(panes,'#101b1f');panes.add(console,minsize=u(140),stretch='never')
head=frame(console,console['bg']);head.pack(fill='x',padx=u(16),pady=(u(9),0))
outtitle=txt(head,'OUTPUT',mint,9,True);outtitle.pack(side='left')
txt(head,'Only run code you trust',sub,9).pack(side='right')
bottom=frame(console,edge);bottom.pack(side='bottom',fill='x',padx=u(16),pady=u(12))
txt(bottom,'Input',ink,10,True).pack(side='left',padx=u(12))
txt(bottom,'One value per line',sub,9).pack(side='right',padx=u(10))
stdin=tk.Text(bottom,height=2,width=12,font=('Consolas',11),bg=edge,fg=ink,insertbackground=mint,bd=0,highlightthickness=0)
stdin.pack(fill='x',expand=True,pady=u(6))
output=tk.Text(console,bg=console['bg'],fg=ink,insertbackground=mint,wrap='word',font=('Consolas',11),height=6,width=10,bd=0,highlightthickness=0,padx=u(17),pady=u(10))
scroll(console,output);output.pack(fill='both',expand=True)
def display(text,state='Ready'):
 output.config(state='normal',fg='#ffa38c' if state=='Stopped' else ink)
 output.delete('1.0','end');output.insert('1.0',text);output.config(state='disabled')
 status.config(text='●   '+state)
def numbers(*args):
 if args:sb.set(*args)
 gutter.delete('all');idx=source.index('@0,0')
 while True:
  info=source.dlineinfo(idx)
  if not info:break
  gutter.create_text(u(43),info[1],text=idx.split('.')[0],font=font,fill='#688481',anchor='ne')
  idx=source.index(idx+' +1line')
def position_update(*_):
 a,b=source.index('insert').split('.')
 position.config(text='Ln '+a+'    Col '+str(int(b)+1)+'     •     MSE')
 numbers()
source.config(yscrollcommand=numbers)
source.bind('<Configure>',position_update)
source.bind('<ButtonRelease-1>',position_update)
for tag,color in [('str','#f1cc83'),('num','#8cc8ff'),('key',mint),('note','#88a09d')]:source.tag_configure(tag,foreground=color)
rx=re.compile(r'(?P<note>note:.*)|(?P<str>"[^"\n]*")|(?P<num>\b\d+(?:\.\d+)?\b)|(?P<key>\b(?:let|be|message|set|to|say|make|with|called|define|give back|for each|in|if|otherwise|expect|equals|train|predict|class|extends|create|into|store|fetch|open|close|exchange|fit|forecast|use|call|show|run|move|robot|change|get|add|repeat|while|times|minus|plus|read|save|ask|try)\b)',re.I)
def paint(*_):
 for tag in ('str','num','key','note'):source.tag_remove(tag,'1.0','end')
 for m in rx.finditer(source.get('1.0','end-1c')[:75000]):source.tag_add(m.lastgroup,'1.0+%dc'%m.start(),'1.0+%dc'%m.end())
 position_update()
source.bind('<KeyRelease>',paint)
def indent(e):source.insert('insert','  ');return 'break'
source.bind('<Tab>',indent)
path=None
last=0
events=queue.Queue()
busy=False
cancel=threading.Event()
matches=[]
def filter_list(*_):
 matches.clear();library.delete(0,'end')
 for i,t in enumerate([a[0] for a in starters] if easy else titles):
  row='  %02d    %s'%(i+1,t)
  if search.get().lower() in row.lower():
   matches.append(i);library.insert('end',row)
 if last in matches:library.selection_set(matches.index(last));library.see(matches.index(last))
def replace(text,p=None):
 global path
 path=p
 source.delete('1.0','end');source.insert('1.0',text);source.edit_reset();source.edit_modified(False)
 title.config(text=p.name if p else (starters[last][0] if easy else files[last].name) if last>=0 else 'untitled.mse')
 stdin.delete('1.0','end')
 if (easy and last==6) or (not easy and last==4):stdin.insert('1.0','3')
 outtitle.config(text='OUTPUT')
 display('Press Run to try this program.' if text else 'Write a program above, then press Run.')
 if easy:
  display(('Press Run to see the answer.   '+starters[last][3]) if last>=0 else 'Start with Show message Hello or Show 2 plus 3. Press Explain to read the steps.')
 paint();source.focus_set()
def discard():
 return not source.edit_modified() or messagebox.askyesno('Mulisa Studio','Discard unsaved changes?')
def lesson(event=None):
 global last
 if busy or not library.curselection():return
 selected=matches[library.curselection()[0]]
 if not discard():filter_list();return
 last=selected
 replace(starters[last][1] if easy else files[last].read_text('utf8'))
def mode(flag):
 global easy,last
 easy=flag;last=-1
 first.config(fg=mint if easy else sub);full.config(fg=sub if easy else mint)
 explainButton.config(state='normal' if easy else 'disabled')
 search.set('');filter_list()
def switch(flag):
 global last
 if busy or not discard():return
 mode(flag);last=0 if easy else 2;filter_list()
 replace(starters[0][1] if easy else files[2].read_text('utf8'))
def new():
 global last
 if discard():last=-1;filter_list();replace('')
def load():
 global last
 if not discard():return
 f=filedialog.askopenfilename(filetypes=[('Mulisa','*.mse')],initialdir=HOME)
 if f:
  try:
   data=Path(f).read_text('utf-8-sig')
   mode(data.startswith(marker));replace(data.removeprefix(marker),Path(f))
  except Exception as e:messagebox.showerror('Open failed',str(e))
def save():
 global path
 f=filedialog.asksaveasfilename(initialdir=HOME,initialfile=path.name if path else 'program.mse',defaultextension='.mse',filetypes=[('Mulisa','*.mse')])
 if f:
  try:
   Path(f).write_text((marker if easy else '')+source.get('1.0','end-1c'),'utf8')
   path=Path(f);source.edit_modified(False);title.config(text=path.name);status.config(text='●   Saved')
  except Exception as e:messagebox.showerror('Save failed',str(e))
def command(args,data,cwd):
 with tempfile.TemporaryFile() as o,tempfile.TemporaryFile() as inp:
  inp.write(data.encode());inp.seek(0)
  with sp.Popen(args,stdin=inp,stdout=o,stderr=sp.STDOUT,cwd=cwd,creationflags=getattr(sp,'CREATE_NO_WINDOW',0)) as p:
   for _ in range(1200):
    if p.poll() is not None:break
    if cancel.wait(.05) or os.fstat(o.fileno()).st_size>500000:
     p.kill();raise RuntimeError('Stopped or output limit reached.')
   else:p.kill();raise RuntimeError('Stopped after 60 seconds.')
   o.seek(0);text=o.read(500000).decode('utf8','replace')
   if p.returncode:raise RuntimeError(text)
   return text
def worker(src,data,build):
 try:
  with tempfile.TemporaryDirectory() as tmp:
   file=Path(tmp)/'program.mse';file.write_text(src,'utf8')
   web=not src.startswith(marker) and any(line.strip().startswith(('make a page','make a chart','draw a chart','draw a bar chart','draw a line chart','draw a pie chart','make the page','make a bar chart','when ')) for line in src.splitlines())
   args=['node',str(ROOT/'mulisa.mjs'),str(file)]
   if build=='explain':
    result=command(args[:2]+['--explain',str(file)],'',tmp)
   elif web:
    folder=Path(tempfile.mkdtemp(dir=HOME))/'web'
    result=command(args+['web',str(folder)],'',tmp)
    if not build:webbrowser.open((folder/'index.html').as_uri())
   else:
    result=command(args+['python'],'',tmp)
    if not build:
     py=Path(tmp)/'program.py';py.write_text(result,'utf8')
     exe=Path(sys.executable)
     if exe.name.lower()=='pythonw.exe':exe=exe.with_name('python.exe')
     result=command([str(exe),'-I','-B','-X','utf8',str(py)],data,HOME)
   events.put(('Explained' if build=='explain' else 'Compiled' if build else 'Finished',result or 'No output. Try say "Hello".'))
 except Exception as e:events.put(('Stopped',str(e)))
def poll():
 global busy
 try:state,text=events.get_nowait()
 except queue.Empty:window.after(80,poll);return
 display(text,state);busy=False
def run(build=False):
 global busy
 if busy:return
 busy=True;cancel.clear();status.config(text='Compiling…' if build else 'Running…')
 outtitle.config(text='WHAT EACH LINE DOES' if build=='explain' else 'COMPILED SOURCE' if build else 'OUTPUT')
 display('', 'Compiling…' if build else 'Running…')
 threading.Thread(target=worker,args=((marker if easy else '')+source.get('1.0','end-1c'),stdin.get('1.0','end'),build),daemon=True).start()
 poll()
search.trace_add('write',filter_list)
library.bind('<<ListboxSelect>>',lesson)
switch(True)
window.bind('<Control-Return>',lambda e:run())
window.bind('<Control-s>',lambda e:save())
window.bind('<Control-o>',lambda e:load())
window.bind('<Control-n>',lambda e:new())
def quit_app():
 if busy:cancel.set();window.after(120,quit_app)
 elif discard():window.destroy()
window.protocol('WM_DELETE_WINDOW',quit_app)
if TEST:
 def verify():
  if busy:window.after(100,verify);return
  result=output.get('1.0','end').strip()
  (Path(tempfile.gettempdir())/'Mulisa-Studio-check.txt').write_text(result,encoding='utf8')
  window.destroy()
  if result!='48':sys.exit(1)
 window.after(120,run);window.after(350,verify)
window.mainloop()
