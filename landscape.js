/* 山色、水光、云气。画面按 1600 × 900 的镜头坐标绘制。 */
(()=>{
'use strict';
const {sin,cos,PI,pow,sqrt,abs,max,min}=Math,TAU=PI*2;
const clamp=x=>min(1,max(0,x)),mix=(a,b,t)=>a+(b-a)*t;
function seed(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function grad(c,y,h,...colors){
 const f=c.createLinearGradient(0,y,0,h);colors.forEach((v,i)=>f.addColorStop(i/(colors.length-1),v));return f;
}
function glow(c,x,y,r,col){
 const f=c.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,col);f.addColorStop(1,col.slice(0,7)+'00');c.fillStyle=f;c.fillRect(x-r,y-r,r*2,r*2);
}
function ellipse(c,x,y,w,h,color,line=0,start=0,end=TAU){
 c.beginPath();c.ellipse(x,y,w,h,0,start,end);
 if(line){c.strokeStyle=color;c.lineWidth=line;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function trace(c,points,color,l=1,close=false){
 c.beginPath();let i=0; for(let [x,y] of points)i++?c.lineTo(x,y):c.moveTo(x,y);
 if(close)c.closePath();
 if(l){c.strokeStyle=color;c.lineWidth=l;c.stroke()}else{c.fillStyle=color;c.fill()}
}
const buf=new Map();
function texture(key,w,h,fn,z=1){
 if(!buf.has(key)){
   if(buf.size>17)buf.delete(buf.keys().next().value);
   const v=makeCanvas(Math.ceil(w*z),Math.ceil(h*z)),c=v.getContext('2d');
   c.scale(z,z);c.lineJoin='round';c.lineCap='round';fn(c);buf.set(key,v);
 }return buf.get(key);
}
/* 雾绡、初日、松烟、桃花、铅霜 */
const palettes=[
 ['#07182e','#104555','#3b8186','#ffc889','#31656b','#174852','#092734','#05172a','#71a4a1','#124151','#041528','#fff4c4'],
 ['#3b6972','#ddab80','#ffe5ac','#fff2c5','#8b9990','#47777a','#184a55','#082b39','#ebc491','#36777a','#0a2d40','#fc7946'],
 ['#070e20','#132947','#2b5268','#9bb1aa','#354e63','#1c3e54','#102e42','#061a2c','#507185','#163149','#061021','#ffdfae'],
 ['#612d42','#bb5a4b','#faad70','#fbda97','#b16557','#754351','#433344','#192234','#dc8864','#703c41','#1d2534','#fff2ad'],
 ['#224c55','#72a0a2','#efdbad','#ffecc6','#709998','#437777','#24565a','#0d343f','#abc0ac','#3a7777','#0a3848','#fff2c9']
];
function pine(c,x,y,size,col,R){
 c.save();c.translate(x,y);c.scale(size/30,size/30);c.rotate((R()-.5)*.26);c.fillStyle=col;
 c.beginPath();c.moveTo(-1,1);c.lineTo(.7,-29);c.lineTo(1.9,1);c.fill();
 for(let j=0;j<4;j++){
   const w=3.7+j*2.1,y=-30+j*5.3;
   c.beginPath();c.moveTo(-w*1.16,y+8);c.lineTo(0,y-2);c.lineTo(w,y+7);c.lineTo(w*.27,y+6.2);c.lineTo(w*.4,y+8.4);c.lineTo(-w*.38,y+6);c.fill()
 }c.restore()
}
function crag(c,x,b,w,h,col,haze,rand,detail){
 const tilt=(rand()-.5)*.29,peak=(rand()-.5)*.34;
 const pts=[];
 const f=u=>{
    let s=u-peak*(1-u*u);
    const top=pow(max(0,1-pow(abs(s),1.35)),1.85);
    return top*(1+.072*sin(13*s+tilt*24)+.047*sin(26*s)+.023*sin(67*s+5)+.008*sin(151*s))
 };
 for(let i=0;i<=120;i++){
   let u=i/60-1,z=f(u)*(1+.023*(rand()-.5));pts.push([x+(u*.5+tilt*z)*w,b-h*z]);
 }
 c.save();trace(c,pts,grad(c,b-h,b,col,col,haze),0,true);c.clip();
 const top=pts.reduce((a,v)=>a[1]<v[1]?a:v);
 for(let j=0;j<29;j++){
   const u=Math.floor(rand()*111)+3,[ax,ay]=pts[u],s=(ax-top[0])/w;
   const len=(b-ay)*(.4+.66*rand()),end=ax+len*(s*1.3+tilt*.4+(rand()-.5)*.42);
   let mid=mix(ax,end,.53)+(rand()-.5)*.05*w;
   const line=[[ax,ay],[mix(ax,mid,.48)+.016*w,ay+len*.23],[mid,ay+len*.52],[end,ay+len],[mid-w*.023,ay+len*.54],[ax-w*.012,ay+len*.24]];
   trace(c,line,rand()>.48?'#ffe4a00d':'#0221331c',0,true);
   if(j%3===0)trace(c,line.slice(0,4),'#ffe0a92e',.85);
 }
 c.restore();
 trace(c,pts.slice(18,78),detail?'#ffd68eaa':'#ffe7b04d',detail?1.3:.82);
 if(detail){
   for(let j=0;j<65;j++){
     let i=Math.floor(rand()*94)+12;const [a,y]=pts[i];if(j%2===0||abs(pts[i-1][1]-y)<3)pine(c,a,y+3,4+rand()**2*22,col,rand)
   }
   for(let j=0;j<62;j++){let [a,y]=pts[Math.floor(rand()*111)+4];ellipse(c,a,y+rand()*9,rand()*1.6+.3,rand()+.4,'#f7c77299')}
 }
}
function ranges(pal,idx,k){
 const g=palettes[pal],R=seed(712+idx*1105+k*17);
 return texture('r'+pal+'_'+idx+'_'+k,2160,620,c=>{
   c.translate(280,0);
   for(let x=-480;x<2150;){
    const v=clamp(abs(x-820)/840);
    const height=idx===0?130+R()*175+v*162:idx===1?85+R()*150+v*165:45+R()*90+v**2*364;
    const w=(idx===0?310:490)+R()*420;
    crag(c,x,615+R()*4,w,height,g[4+idx],idx===2?g[7]:g[3]+'bc',R,idx===2);
    x+=w*(.22+R()*.28)
   }
   c.fillStyle=grad(c,450,620,g[3]+'00',idx===2?g[6]+'11':g[3]+'7d');c.fillRect(-280,446,2160,174)
 },1);
}
function cloud(c,x,y,w,alpha,flip){
 c.save();c.translate(x,y);c.scale(flip?-w/500:w/500,w/500);c.globalAlpha*=alpha;
 const shape=new Path2D('M0 56 Q 67 53 99 49 C 139 44 109 18 151 20 C 170 20 177 34 194 29 C 225 22 215 -11 256 -15 C 305 -19 289 21 333 16 Q 378 13 379 35 C 379 55 411 41 500 52 Q432 53 355 55 C 293 57 333 39 303 38 C282 38 258 62 218 64 L 40 65 Q 11 65 122 61 Z');
 c.fillStyle='#ffebbd27';c.fill(shape);c.strokeStyle='#ffdc9b9a';c.lineWidth=1.4;c.stroke(shape);
 c.stroke(new Path2D('M125 50 Q146 47 157 40 C170 32 181 46 213 32 C 248 17 233 0 262 0 C 291 0 282 29 257 24 Q247 22 257 16 M297 28 C331 34 331 21 353 28 Q359 32 352 36 M 165 78 L 259 78 Q 274 78 306 61 M 298 73 L 398 70 M 53 41 L109 39'));
 c.restore();
}
function halo(c,x,y,r,t,bright,decor=1){
 const g=bright, warm=bright==='#fc7946';
 glow(c,x,y,r*3.2,warm?'#ffc36580':'#ffdb8866');
 glow(c,x,y,r*1.5,warm?'#ff7635a4':'#fff2be8c');
 c.save();c.translate(x,y);
 ellipse(c,0,0,r,r,grad(c,-r,r,warm?'#fde89e':'#fffdf1',g,warm?'#e13425':'#ffcc89'));
 const R=seed(53272);
 c.save();c.clip();
 for(let i=0;i<78;i++){
   const x=(R()*2-1)*r,y=(R()*2-1)*r;
   ellipse(c,x,y,R()*.17*r,R()**3*.081*r,'#be77390d')
 }
 c.restore();
 if(decor){
   c.rotate(t*.047);
   for(let j=0;j<3;j++){const k=r*[1.07,1.18,1.24][j];
     ellipse(c,0,0,k,k,'#ffe4a687',j===0?1.5:.85,j*2,j*2+(j===0?TAU:4.65))}
   for(let i=0;i<48;i++){
     const a=i/48*TAU,d=r*1.18,l=i%12===0?4:i%3===0?1.7:.83;
     ellipse(c,d*cos(a),d*sin(a),l,l,'#ffe6aece')
   }
 }c.restore();
}
function lake(c,t,pal,y,mx,r){
 const g=palettes[pal],R=seed(89),h=960-y;
 c.fillStyle=grad(c,y,940,g[8],g[9],g[10]);c.fillRect(-10,y,1620,h);
 c.fillStyle=g[3]+'60';c.fillRect(0,y,1600,1.2);
 if(r>0){
   c.save();c.translate(mx,y);c.scale(1,1.88);glow(c,0,0,r*1.9,'#ffdc8d91');c.restore()
 }
 for(let i=0;i<288;i++){
   let k=R(),w=10+R()*120*k,x=R()*1700-50+sin(t*(.3+R()*.45)+i)*32;
   const v=y+5+k*h+sin(t*1.3+i*4.4)*(1+k*4);
   c.fillStyle=i%4===0?'#091c2a36':'#f4edd328';
   c.fillRect(x,v,w,.6+k*1.5)
 }
 if(r>0)for(let i=0;i<146;i++){
   const k=R(),v=y+1+h*k,x=mx+(R()+R()-1)*r*(.88+k)+sin(t*1.76+i)*19;
   const w=(.2+R())*r*(.04+.12*k)*(.9+sin(t*2+i)*.7);
   ellipse(c,x,v+sin(t*2.25+i)*2,w,1+k*1.5,i%3===0?'#fff3b8db':'#ffdc8b70')
 }
}
function view(c,t,{pal=0,mx=800,my=275,r=140,pan=0,water=638,peaks=1,land=0,sky=true,decor=true,clouds=true}={}){
 const g=palettes[pal];
 c.fillStyle=grad(c,0,water,...g.slice(0,4));c.fillRect(-10,-10,1620,water+24);
 if(sky){
   const R=seed(10332);
   for(let i=0;i<120;i++){
     let x=R()*1600,y=R()**1.5*500,a=.5+.44*sin(t*1.22+i);
     ellipse(c,x,y,a*1.3+.28,a*1.25+.28,'#fff0bdba')
   }
 }
 if(r>0)halo(c,mx,my,r,t,g[11],decor);
 if(clouds){
  cloud(c,40+sin(t*.11)*70-pan*.1,96,470,.8,false);
  cloud(c,1350+cos(t*.14)*130-pan*.22,183,535,.95,true);
  cloud(c,170+cos(t*.145)*112-pan*.21,319,505,.55,false)
 }
 for(let j=0;j<3;j++){
    let k=peaks*(.87+.06*j),d=pan*[.16,.47,1][j];
    const Y=water-620*k;
    c.drawImage(ranges(pal,j,land),-280-d,Y,2160,620*k+1);
    if(j<2){
     c.save();c.translate(0,water-(152-j*56)*k);c.scale(1,.1);
     for(let q=0;q<3;q++)glow(c,150+q*655+65*sin(.16*t+j+q)-d,0,490,g[3]+'52');
     c.restore()
    }
 }
 if(water<920)lake(c,t,pal,water,mx,r);
}
function dust(c,t,qty=66,wind=1){
 const R=seed(3199);c.save();
 for(let i=0;i<qty;i++){
    const z=R(),v=t*(9+17*z),x=(R()*1800+v*wind+sin(t*(.36+z)+i)*24+18000)%1800-100;
    const y=960-((R()*1060+v*.73+cos(t*.78+i)*21+1060)%1060),a=.49+sin(t*2+i*7)*.4;
    let r=.4+z*z*2.24;
    if(i%8===0)glow(c,x,y,r*6,'#ffad4a85');
    c.globalAlpha=a;ellipse(c,x,y,r,r,'#ffefb2')
 }c.restore()
}
function grain(c){
 const tex=texture('grain',1600,900,k=>{
  const R=seed(9753),sheet=k.createImageData(1600,900);
  for(let i=0;i<sheet.data.length;i+=4){
    let v=R();sheet.data[i]=v>.51?245:15;sheet.data[i+1]=v>.51?225:26;sheet.data[i+2]=v>.51?197:35;sheet.data[i+3]=abs(v-.51)*24
  }
  k.putImageData(sheet,0,0);
  const f=k.createRadialGradient(800,407,350,800,412,960);
  f.addColorStop(0,'#020c1900');f.addColorStop(.76,'#06152432');f.addColorStop(1,'#02091891');
  k.fillStyle=f;k.fillRect(0,0,1600,900)
 });
 c.drawImage(tex,0,0,1600,900)
}
window.Land={view,halo,dust,grain,cloud,lake,trace,ellipse,grad,glow,clamp,mix,seed,texture,palettes};
})();
