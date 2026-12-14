// Chart specifications are deliberately limited to labelled numeric observations.
export function chartRequest(value){
 const s=String(value).trim().replace(/[?!.]+$/,'');
 const m=/^(?:(?:please )?(?:make|draw|create|plot|show|build)(?: me)? (?:a |the )?)?(?:(bar|line|pie) )?(?:chart|graph)(?: (?:for|of|with|showing))?\s*:?\s*(.*)$/i.exec(s);
 if(!m)return;
 const type=(m[1]||'bar').toLowerCase();
 const parts=m[2].split(/\s*[,;]\s*/);
 if(parts.length<2||parts.length>12)return;
 const items=[];
 for(const part of parts){
   const pair=/^([a-zA-Z0-9][a-zA-Z0-9 _-]{0,15}?)\s*(?:=|:|\s)\s*(\d{1,10}(?:\.\d{1,4})?)$/.exec(part);
   if(!pair||items.some(([label])=>label.toLowerCase()===pair[1].toLowerCase()))return;
   items.push([pair[1],Number(pair[2])]);
 }
 if(type==='pie'&&!items.some(([,v])=>v>0))return;
 return {type,items,english:'draw a '+type+' chart: '+items.map(([k,v])=>k+'='+v).join('; ')};
}
export function chartProgram(input,lang){
 const chart=chartRequest(input);
 if(!chart)return;
 const {type,items,english}=chart;
 const labels=JSON.stringify(items.map(i=>i[0])),values=JSON.stringify(items.map(i=>i[1]));
 const python='import matplotlib.pyplot as plt\n\nlabels = '+labels+'\nvalues = '+values+'\n'+(type==='pie'?'plt.pie(values, labels=labels, autopct="%1.1f%%")':type==='line'?'plt.plot(labels, values, marker="o")':'plt.bar(labels, values)')+'\nplt.tight_layout()\nplt.show()\n';
 const js='const labels = '+labels+';\nconst values = '+values+';\n'+
 'const canvas = document.querySelector("canvas");\nif (!canvas) throw Error("Add a canvas element to the page");\n'+
 'const ctx = canvas.getContext("2d");\nif (!ctx) throw Error("Canvas unavailable");\n'+
 'const max = Math.max(1, ...values);\nconst total = values.reduce((a,b)=>a+b,0);\n'+
 'ctx.font="18px system-ui";\nctx.textAlign="center";\nlet angle=0;\n'+
 'values.forEach((v,i)=>{\n  const step=840/values.length, x=60+step*(i+0.5), y=360-300*v/max;\n'+
 '  ctx.fillStyle="hsl("+(88+i*47)+",75%,64%)";\n'+
 (type==='pie'?'  const end=angle+Math.PI*2*v/total;\n  ctx.beginPath();ctx.moveTo(280,215);ctx.arc(280,215,180,angle,end);ctx.fill();angle=end;\n  ctx.textAlign="left";ctx.fillText(labels[i]+"  "+v,520,50+i*30);\n':
 ((type==='line'?'  ctx.strokeStyle="#B3FD1D";ctx.lineWidth=4;ctx.lineTo(x,y);ctx.stroke();ctx.fillRect(x-5,y-5,10,10);\n':'  ctx.fillRect(x-step*.3,y,step*.6,360-y);\n')+
 '  ctx.fillStyle="white";ctx.fillText(labels[i],x,395,step-5);ctx.fillText(String(v),x,y-14,step-5);\n'))+'});\n';
 const web=[{name:'index.html',part:'front',code:'<!doctype html><html lang="en"><meta name="viewport" content="width=device-width"><title>Data chart</title><link rel="stylesheet" href="style.css"><main><h1>Data chart</h1><canvas width="960" height="440" aria-label="'+type+' chart"></canvas><p>'+items.map(([l,v])=>l+' = '+v).join(' · ')+'</p></main><script src="script.js"></script></html>'},
 {name:'style.css',part:'styling',code:'body{background:#101410;color:white;font:16px system-ui;margin:5%}main{max-width:950px;margin:auto}canvas{width:100%}p{line-height:1.8;color:#c8eb9e}'},
 {name:'script.js',part:'front',code:js}];
 const files=lang==='web'?web:lang==='python'?[{name:'main.py',part:'code',code:python}]:['javascript','typescript'].includes(lang)?[{name:lang==='typescript'?'main.ts':'main.js',part:'code',code:js}]:[];
 return {files,chart:true,english,plan:'Plot the '+items.length+' values as a '+type+' chart. '+(lang==='python'?'Python uses Matplotlib.':lang==='web'?'':'Use a web page with a canvas.'),unknown:[],needsAi:!files.length};
}
