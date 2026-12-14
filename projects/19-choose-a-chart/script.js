const labels = ["Jan","Feb","Mar"];
const values = [12,18,15];
const canvas = document.querySelector("canvas");
if (!canvas) throw Error("Add a canvas element to the page");
const ctx = canvas.getContext("2d");
if (!ctx) throw Error("Canvas unavailable");
const max = Math.max(1, ...values);
const total = values.reduce((a,b)=>a+b,0);
ctx.font="18px system-ui";
ctx.textAlign="center";
let angle=0;
values.forEach((v,i)=>{
  const step=840/values.length, x=60+step*(i+0.5), y=360-300*v/max;
  ctx.fillStyle="hsl("+(88+i*47)+",75%,64%)";
  ctx.fillRect(x-step*.3,y,step*.6,360-y);
  ctx.fillStyle="white";ctx.fillText(labels[i],x,395,step-5);ctx.fillText(String(v),x,y-14,step-5);
});
