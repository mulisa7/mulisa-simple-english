"""Mulisa Studio • desktop editor for trusted local programs."""
from pathlib import Path
import os, sys, tkinter as tk, subprocess as sp, tempfile, threading, queue, webbrowser
from tkinter import ttk, filedialog, messagebox
from tkinter.scrolledtext import ScrolledText
ROOT=Path(__file__).resolve().parent
HOME=Path.home()/'Documents'/'Mulisa Projects'
if '--test' in sys.argv: HOME=Path(tempfile.mkdtemp())
HOME.mkdir(exist_ok=True,parents=True)
files=sorted((ROOT/'examples').glob('*.mse'))
window=tk.Tk()
window.title('Mulisa Studio   /   Compiler 3.0')
window.geometry('970x740')
window.minsize(740,560)
bg='#0b201c'
lime='#c2fa62'
window.configure(bg=bg)
def bar():
 f=tk.Frame(window,bg=bg)
 f.pack(fill='x',padx=18,pady=6)
 return f
def label(f,text,color='white'):
 return tk.Label(f,text=text,bg=bg,fg=color,font=('Segoe UI',11,'bold'))
header=bar()
label(header,'MULISA   /   STUDIO     3.0',lime).pack(side='left')
label(header,'Run only trusted code   ·   Ctrl + Enter to run').pack(side='right')
tools=bar()
choice=ttk.Combobox(tools,state='readonly',width=31,values=[f.stem.replace('-',' ').capitalize() for f in files])
choice.pack(side='left',padx=3)
status=label(bar(),'Ready',lime)
status.pack(side='left')
panes=tk.PanedWindow(window,orient='vertical',bg=bg,sashwidth=8)
panes.pack(fill='both',expand=True,padx=18)
def area(font,size,height,color):
 a=ScrolledText(panes,bg=color,fg='#effbf4',insertbackground=lime,selectbackground='#326654',font=(font,size),undo=True,wrap='none',height=height,padx=14,pady=12,relief='flat')
 panes.add(a,minsize=90)
 return a
source=area('Consolas',13,16,'#14342e')
output=area('Consolas',11,9,'#061512')
bottom=bar()
label(bottom,'Input  ·  one value per line').pack(side='left')
stdin=tk.Text(bottom,height=2,width=25,font=('Consolas',11))
stdin.pack(side='left',fill='x',expand=True,padx=10)
footer=bar()
label(footer,'Working folder   '+str(HOME),'#b4d3c6').pack(side='left')
path=None
last=2
events=queue.Queue()
busy=False
cancel=threading.Event()
def replace(text,p=None):
 global path
 path=p
 source.delete('1.0','end');source.insert('1.0',text);source.edit_reset();source.edit_modified(False)
 status.config(text=p.name if p else 'New program')
def discard():
 return not source.edit_modified() or messagebox.askyesno('Mulisa Studio','Discard unsaved changes?')
def lesson(event=None):
 global last
 if not discard():choice.current(last);return
 last=choice.current()
 replace(files[last].read_text('utf8'))
 stdin.delete('1.0','end')
 if last==4:stdin.insert('1.0','3')
def load():
 if not discard():return
 f=filedialog.askopenfilename(filetypes=[('Mulisa','*.mse')],initialdir=HOME)
 if f:replace(Path(f).read_text('utf-8-sig'),Path(f));choice.set('')
def save():
 global path
 f=filedialog.asksaveasfilename(initialdir=HOME,initialfile=path.name if path else 'program.mse',defaultextension='.mse',filetypes=[('Mulisa','*.mse')])
 if f:
  path=Path(f);path.write_text(source.get('1.0','end-1c'),'utf8')
  source.edit_modified(False);status.config(text=path.name)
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
   web=any(line.strip().startswith(('make a page','make a chart','draw a chart','make the page','make a bar chart','when ')) for line in src.splitlines())
   args=['node',str(ROOT/'mulisa.mjs'),str(file)]
   if web:
    folder=Path(tempfile.mkdtemp(dir=HOME))/'web'
    result=command(args+['web',str(folder)],'',tmp)
    if not build:webbrowser.open((folder/'index.html').as_uri())
   else:
    result=command(args+['python'],'',tmp)
    if not build:
     py=Path(tmp)/'program.py';py.write_text(result,'utf8')
     exe=Path(sys.executable)
     if exe.name.lower()=='pythonw.exe':exe=exe.with_name('python.exe')
     result=command([str(exe),'-I','-X','utf8',str(py)],data,HOME)
   events.put(('Compiled' if build else 'Finished',result or 'No output. Try say "Hello".'))
 except Exception as e:events.put(('Stopped',str(e)))
def poll():
 global busy
 try:state,text=events.get_nowait()
 except queue.Empty:window.after(80,poll);return
 output.delete('1.0','end');output.insert('1.0',text)
 status.config(text=state);busy=False
def run(build=False):
 global busy
 if busy:return
 busy=True;cancel.clear();status.config(text='Compiling…' if build else 'Running…')
 output.delete('1.0','end')
 threading.Thread(target=worker,args=(source.get('1.0','end-1c'),stdin.get('1.0','end'),build),daemon=True).start()
 poll()
def button(text,fn):
 tk.Button(tools,text=text,command=fn,relief='flat',font=('Segoe UI',10,'bold'),bg=lime if text=='Run' else '#225043',fg=bg if text=='Run' else 'white',padx=10).pack(side='left',padx=3)
button('New',lambda:discard() and (choice.set(''),replace('')))
button('Open',load);button('Save as',save);button('Compile',lambda:run(True));button('Run',run);button('Stop',cancel.set)
choice.bind('<<ComboboxSelected>>',lesson);choice.current(last);lesson()
window.bind('<Control-Return>',lambda e:run())
window.bind('<Control-s>',lambda e:save())
def quit_app():
 if busy:cancel.set();window.after(120,quit_app)
 elif discard():window.destroy()
window.protocol('WM_DELETE_WINDOW',quit_app)
if '--test' in sys.argv:
 def verify():
  if busy:window.after(100,verify);return
  print('Studio test:',output.get('1.0','end').strip(),flush=True)
  window.destroy()
 window.after(100,run);window.after(200,verify)
window.mainloop()
