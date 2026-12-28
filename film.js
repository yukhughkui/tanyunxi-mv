/* 叹云兮 · 完整分镜。1600×900 镜头坐标，所有动作由时间 t 驱动，可逐帧复现。 */
(() => {
  'use strict';
  const W=1600,H=900,PI=Math.PI,TAU=PI*2;
  const {sin,cos,abs,min,max,sqrt,pow,floor}=Math;
  const clamp=(x,a=0,b=1)=>min(b,max(a,x));
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  const out=x=>1-pow(1-clamp(x),3);
  const mix=(a,b,x)=>a+(b-a)*x;
  const seg=(t,a,b)=>clamp((t-a)/(b-a));
  const hash=n=>{const x=sin(n*127.17+31.3)*43758.5453;return x-floor(x)};
  const gold='#e8bd78',paper='#fff2d4',red='#d94a35',deep='#071b27';

  function bg(c,t,pal=0){
    const p=Land.palettes[pal];
    const g=c.createLinearGradient(0,0,0,H);
    g.addColorStop(0,p[0]);g.addColorStop(.58,p[2]);g.addColorStop(1,p[7]);
    c.fillStyle=g;c.fillRect(0,0,W,H);
  }
  function overlay(c,a,color='#061522'){
    if(a<=0)return;c.save();c.globalAlpha=clamp(a);c.fillStyle=color;c.fillRect(0,0,W,H);c.restore();
  }
  function warmWash(c,a=1,y=520){
    c.save();c.globalCompositeOperation='screen';
    const g=c.createRadialGradient(800,y,20,800,y,650);
    g.addColorStop(0,`rgba(255,183,95,${.23*a})`);
    g.addColorStop(.45,`rgba(219,85,53,${.08*a})`);
    g.addColorStop(1,'rgba(0,0,0,0)');
    c.fillStyle=g;c.fillRect(0,0,W,H);c.restore();
  }
  function vignette(c){
    const g=c.createRadialGradient(800,430,280,800,430,920);
    g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.65,'rgba(2,12,21,.08)');
    g.addColorStop(1,'rgba(1,8,16,.58)');c.fillStyle=g;c.fillRect(0,0,W,H);
  }
  function line(c,x1,y1,x2,y2,col,w=1,dash=null){
    c.save();c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;
    if(dash)c.setLineDash(dash);c.stroke();c.restore();
  }
  function dot(c,x,y,r,col,glow=0){
    if(r<=0)return;if(glow){const g=c.createRadialGradient(x,y,0,x,y,r*glow);g.addColorStop(0,col);g.addColorStop(1,'rgba(255,190,90,0)');c.fillStyle=g;c.fillRect(x-r*glow,y-r*glow,r*glow*2,r*glow*2)}
    c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();
  }
  function label(c,text,x,y,size=36,opts={}){
    c.save();c.translate(x,y);c.rotate(opts.rotate||0);c.scale(opts.sx??1,opts.sy??1);
    c.font=`${opts.weight||400} ${size}px ${opts.font||'Kai'}`;c.textAlign=opts.align||'center';c.textBaseline='middle';
    if(opts.glow){c.shadowColor=opts.glow;c.shadowBlur=opts.blur||18}
    if(opts.stroke){c.lineWidth=opts.strokeWidth||4;c.strokeStyle=opts.stroke;c.lineJoin='round';c.strokeText(text,0,0)}
    c.fillStyle=opts.color||paper;c.fillText(text,0,0);c.restore();
  }
  function seal(c,text,x,y,size=34,alpha=1){
    c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(-.035);
    c.shadowColor='#1b0806aa';c.shadowBlur=12;c.shadowOffsetY=4;
    c.fillStyle='#b83a2c';c.fillRect(-size*.72,-size*.8,size*1.44,size*1.6);
    c.shadowColor='transparent';c.strokeStyle='#f5d195';c.lineWidth=2;
    c.strokeRect(-size*.58,-size*.66,size*1.16,size*1.32);
    const chars=[...text];
    c.font=`${Math.round(size*(chars.length>2?.52:.68))}px Kai`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffe8bd';
    chars.forEach((ch,i)=>c.fillText(ch,0,(i-(chars.length-1)/2)*size*.54));c.restore();
  }
  function petals(c,t,n=54,color='#ff8a65',opts={}){
    const R=Land.seed(opts.seed||977);
    c.save();
    for(let i=0;i<n;i++){
      const z=R(),sp=.55+z*1.5, x=(R()*1750+t*(12+23*z)*(opts.wind??1)+23000)%1780-90;
      const y=(R()*1080+t*(22+34*z)+16000)%1080-90+sin(t*1.4+i)*17;
      const a=(.32+.58*R())*(.68+.32*sin(t*1.8+i*4));
      c.save();c.translate(x,y);c.rotate(t*(.65+z*1.1)+i);c.scale(1,.48+z*.4);
      c.globalAlpha=a;c.fillStyle=i%5===0?'#ffd39a':color;
      c.beginPath();c.moveTo(-4*z-3,0);c.bezierCurveTo(-6,-7*z-4,5,-10*z-6,9*z+5,-3);c.bezierCurveTo(11*z+8,2,6,9*z+6,0,2);c.fill();c.restore();
    }c.restore();
  }
  function birds(c,t,n=7,x=800,y=240,sc=1,dir=1){
    c.save();
    for(let i=0;i<n;i++){
      const px=x+(i-(n-1)/2)*42*sc+dir*t*18*sc+(hash(i)*32-16)*sc;
      const py=y+sin(i*1.7)*20*sc+sin(t*.9+i)*8*sc;
      const f=.5+.5*sin(t*3.25+i*1.1),w=(11+hash(i+8)*9)*sc;
      c.save();c.translate(px,py);c.scale(dir,1);c.strokeStyle='#0b232b';c.lineWidth=2.1*sc;
      c.beginPath();c.moveTo(-w, -4*sc*f);c.quadraticCurveTo(-w*.4,-8*sc*f,0,0);c.quadraticCurveTo(w*.4,-8*sc*f,w,-4*sc*f);c.stroke();c.restore();
    }c.restore();
  }
  function crackPath(c,y0=70,y1=720,seed=7,alpha=1,width=8){
    const R=Land.seed(seed);let pts=[],x=700;
    for(let i=0;i<=12;i++){pts.push([x+(i? (R()-.5)*105:0),mix(y0,y1,i/12)])}
    c.save();c.globalAlpha*=alpha;c.lineJoin='round';c.lineCap='round';
    for(const [col,w,off] of [['#ffcf83aa',width+8,0],['#aa3d2e',width,0],['#07151e',width*.5,0]]){
      c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x+off,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.stroke();
    }
    for(let i=1;i<pts.length-1;i+=2){
      const [x,y]=pts[i];const dir=i%4===1?1:-1;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+dir*(35+20*R()),y-36-25*R());c.moveTo(x+dir*18,y-18);c.lineTo(x+dir*58,y-8);c.strokeStyle='#13313b';c.lineWidth=5;c.stroke();
    }
    return pts;
  }
  function thread(c,t,strength=1,color='#e8a34f',width=3){
    const pts=[];for(let i=0;i<=44;i++){
      const u=i/44,x=mix(-40,1640,u),y=520+70*sin(u*PI*2.1+t*.6)+40*sin(u*TAU*1.2-t*.45)+22*sin(t*1.15+u*9);
      pts.push([x,y]);
    }
    c.save();c.globalAlpha*=strength;c.lineCap='round';
    for(const [w,col] of [[width*4,'#ff9f4b24'],[width,color],[width*.32,'#fff0bdbb']]){
      c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.stroke();
    }c.restore();
  }
  function stitch(c,pts,progress,alpha=1){
    progress=clamp(progress);if(progress<=0)return;
    c.save();c.globalAlpha*=alpha;c.lineCap='round';let total=530,limit=total*progress,walk=0;
    for(let i=1;i<pts.length;i++){
      const [x0,y0]=pts[i-1],[x1,y1]=pts[i],len=Math.hypot(x1-x0,y1-y0);
      if(walk+len>limit)break;walk+=len;
      for(let k=.2;k<1;k+=.32){
        const x=mix(x0,x1,k),y=mix(y0,y1,k),a=(i%2?1:-1)*.9;
        c.save();c.translate(x,y);c.rotate(a+Math.atan2(y1-y0,x1-x0));
        c.shadowColor='#ffb34ecc';c.shadowBlur=13;c.strokeStyle='#ffe0a6';c.lineWidth=3.5;c.beginPath();c.moveTo(-11,0);c.lineTo(12,0);c.stroke();c.restore();
      }
    }
    c.restore();
  }
  function beads(c,t,x,y,count=9,color='#ff6a49'){
    for(let i=0;i<count;i++){
      const a=i/count*TAU+t*.08,r=5+hash(i)*8,px=x+cos(a)*(38+14*hash(i+7)),py=y+sin(a)*(20+9*hash(i))*sin(t*.5+i);
      dot(c,px,py,r,color,3);
    }
  }
  function figurePair(c,t,x1,y1,h1,x2,y2,h2,opt1={},opt2={}){
    Figures.woman(c,x1,y1,h1,t,opt1);
    Figures.man(c,x2,y2,h2,t,opt2);
  }
  function pavilionScene(c,t,{pal=0,x=800,y=745,w=1000,woman=.38,man=.62,opt1={},opt2={},pan=40}={}){
    Land.view(c,t,{pal,mx:800,my:250,r:138,pan,water:632,peaks:.92,land:0});
    Arch.pavilion(c,x,y,w,t);
    const baseY=y-(.045*w);
    if(woman!==null)Figures.woman(c,x+w*(woman-.5),baseY,w*.27,t,opt1);
    if(man!==null)Figures.man(c,x+w*(man-.5),baseY,w*.29,t,opt2);
    Arch.pavilion(c,x,y,w,t,{front:true});
  }
  function boatScene(c,t,{pal=1,x=800,y=735,w=980,woman=.225,man=null,opt1={},opt2={},water=632,pan=0}={}){
    Land.view(c,t,{pal,mx:800,my:245,r:145,pan,water,peaks:.9,land:1});
    const bob=4*sin(t*1.7);
    Arch.boat(c,x,y+bob,w,t);
    if(woman!==null)Figures.woman(c,x+w*(woman-.5),y-w*.069+bob,w*.26,t,opt1);
    if(man!==null)Figures.man(c,x+w*(man-.5),y-w*.069+bob,w*.28,t,opt2);
    Arch.boat(c,x,y+bob,w,t,{front:true});
  }
  function memoryCard(c,x,y,w,h,kind,t,a=1,rot=0){
    c.save();c.globalAlpha*=a;c.translate(x+w/2,y+h/2);c.rotate(rot);c.translate(-w/2,-h/2);
    c.shadowColor='#020a11bb';c.shadowBlur=28;c.shadowOffsetY=15;
    c.fillStyle='#e7c990';c.fillRect(0,0,w,h);c.shadowColor='transparent';
    c.fillStyle='#173036';c.fillRect(12,12,w-24,h-24);
    c.save();c.beginPath();c.rect(18,18,w-36,h-36);c.clip();c.translate(12,8);c.scale((w-24)/1600,(h-24)/900);
    if(kind===0)pavilionScene(c,t,{pal:4,w:1000,woman:.39,man:.62,pan:25});
    else if(kind===1)boatScene(c,t,{pal:1,w:1040,woman:.22,man:.12,water:635,pan:15});
    else {Land.view(c,t,{pal:2,mx:1050,my:240,r:120,water:640,peaks:1.05,pan:30});Nature.plum(c,-160,-30,1050,t);}
    c.restore();
    c.strokeStyle='#bb8c52';c.lineWidth=2;c.strokeRect(10,10,w-20,h-20);
    c.strokeStyle='#f5d9a3';c.lineWidth=1;c.strokeRect(22,22,w-44,h-44);
    for(const [xx,yy] of [[13,13],[w-13,13],[13,h-13],[w-13,h-13]]){c.fillStyle='#d2a25e';c.beginPath();c.arc(xx,yy,5,0,TAU);c.fill();}
    c.restore();
  }
  function cityScene(c,t,u){
    const p=u-.5;
    const g=c.createLinearGradient(0,0,0,900);
    g.addColorStop(0,'#0b2432');g.addColorStop(.42,'#31616a');g.addColorStop(.7,'#d4a77d');g.addColorStop(1,'#17383c');
    c.fillStyle=g;c.fillRect(0,0,W,H);
    Land.halo(c,1200+40*p,245,95,t,'#ffbf7a',1);
    Land.cloud(c,20+p*20,115,440,.55);Land.cloud(c,970-p*35,180,530,.72,true);
    City.draw(c,t,p);
    c.fillStyle='rgba(7,24,32,.18)';c.fillRect(0,0,W,H);
  }
  function scrollScene(c,t,u){
    bg(c,t,0);warmWash(c,.75,510);
    const settle=ease(seg(u,0,.18));
    c.save();c.translate(800,440);c.scale(.92+.08*settle,.92+.08*settle);c.rotate((1-settle)*.035);c.translate(-800,-440);
    Letter.desk(c,false);
    c.save();c.beginPath();c.rect(210,82,1180,630);c.clip();
    Letter.scroll(c);
    // 药笺上的手书与朱砂印记
    const write=ease(seg(u,.12,.72));
    c.globalAlpha=write;
    const med=['云','笺','当','归'];
    med.forEach((ch,i)=>label(c,ch,875+i*95,290,51,{font:'Xing',color:'#402a25',stroke:'#ffefd488',strokeWidth:.8,rotate:.05}));
    label(c,'愿君岁岁常安',866,364,28,{font:'Kai',color:'#71372d',rotate:.02});
    label(c,'久病当愈　所念皆归',860,417,24,{font:'Kai',color:'#6d342b'});
    c.strokeStyle='rgba(136,48,35,.64)';c.lineWidth=2;c.beginPath();c.moveTo(803,452);c.bezierCurveTo(934,437,1018,458,1118,444);c.stroke();
    seal(c,'春',1105,518,24,write);
    c.restore();c.restore();
    // 梅瓣与草药落在案上
    Nature.flower(c,1280+10*sin(t*.8),250,60,t,{bloom:.88+.12*ease(seg(u,.2,.7)),angle:.4});
    Nature.flower(c,337,655,42,t,{bloom:ease(seg(u,.38,.95)),angle:-.3});
    petals(c,t,26,'#f4805d',{wind:.32,seed:47});
  }

  const scenes=[
    {a:0,b:7.8,fn(c,t){
      bg(c,t,0);
      Land.view(c,t,{pal:0,mx:800,my:610,r:0,water:790,peaks:.52,land:0,decor:false,sky:false,clouds:false});
      const R=Land.seed(101);
      for(let i=0;i<110;i++){
        const x=R()*W,y=R()*H*.75,r=.4+R()*1.1;
        dot(c,x,y,r,`rgba(255,224,167,${.2+.38*(.6+.4*sin(t*1.4+i))})`);
      }
      Land.halo(c,800,370,122,t,'#ffcc87',1);
      for(let i=0;i<3;i++){c.save();c.translate(800,370);c.rotate(t*.025*(i+1));c.strokeStyle=`rgba(255,223,161,${.26-i*.055})`;c.lineWidth=1;c.beginPath();c.arc(0,0,160+i*30,0,TAU);c.stroke();c.restore()}
      Nature.plum(c,-165+20*ease(seg(t,.3,4)),-25,1030,t,{bloom:ease(seg(t,.5,4.8)),phase:.7});
      c.save();c.globalAlpha=ease(seg(t,.4,1.5));
      label(c,'鞠婧祎  ·  一曲云笺',800,154,22,{color:'#d5c7a8',font:'Kai'});
      const chars=['叹','云','兮'];
      chars.forEach((ch,i)=>{
        const a=ease(seg(t,1.05+i*.42,1.85+i*.42)),y=350+(1-a)*26;
        c.save();c.globalAlpha=a;label(c,ch,728+i*74,y,104,{font:'Xing',color:'#fff1cf',stroke:'#4b201f',strokeWidth:4.5,glow:'#ff9d4d',blur:24});c.restore();
      });
      seal(c,'云笺',968,354,27,ease(seg(t,2.45,3.2)));
      label(c,'THE BALLAD OF TANYUNXI',800,458,15,{color:'#d3c6ad',font:'Arial',weight:400});
      c.restore();
      const a=ease(seg(t,3.7,5.0));
      label(c,'山有尽时　念无归期',800,670,23,{color:`rgba(244,225,190,${a*.88})`,font:'Kai'});
      petals(c,t,30,'#ff9a73',{wind:.45,seed:73});
    }},
    {a:7.8,b:14.93,fn(c,t){
      const u=seg(t,7.8,14.93),pan=90*u-45;
      Land.view(c,t,{pal:0,mx:1075,my:242,r:128,pan,water:640,peaks:1.03,land:1});
      Nature.crane(c,225+u*330,270-u*70+14*sin(t*1.7),184,t,{phase:.2,flap:.86});
      Nature.crane(c,1240-u*190,365-u*85+8*sin(t*1.5+1.7),115,t,{phase:2.1,flap:.92,flip:true});
      petals(c,t,35,'#ffb28a',{wind:.55,seed:82});
      overlay(c,.16*seg(u,.72,1));
    }},
    {a:14.93,b:21.86,fn(c,t){
      const u=seg(t,14.93,21.86);
      Land.view(c,t,{pal:3,mx:930+35*u,my:230,r:120,pan:70*u,water:646,peaks:.96,land:0});
      Nature.plum(c,-130,-50,980,t,{bloom:1-.72*u,phase:.5});
      Arch.pavilion(c,800,748,930,t);
      Figures.woman(c,705,710,252,t,{reach:.15+.15*ease(seg(u,.1,.5)),tilt:.035,closed:.7*ease(seg(u,.2,.7)),wind:.65});
      Figures.man(c,905,710,266,t,{reach:.38*ease(seg(u,.2,.85)),smile:.35*(.5+.5*sin(t*.9)),wind:.68});
      Arch.pavilion(c,800,748,930,t,{front:true});
      // 她的伞沿把风雨挡在外面
      c.save();c.translate(790,438);c.rotate(-.13+.025*sin(t*.7));
      c.strokeStyle='#0b2831';c.lineWidth=7;c.beginPath();c.moveTo(0,10);c.lineTo(-10,246);c.stroke();
      const g=c.createLinearGradient(-180,0,190,100);g.addColorStop(0,'#d94a35cc');g.addColorStop(.5,'#ffad67e6');g.addColorStop(1,'#8d2c32dd');
      c.fillStyle=g;c.strokeStyle='#f6d396';c.lineWidth=2;
      c.beginPath();c.moveTo(-216,22);c.quadraticCurveTo(-170,-87,-5,-102);c.quadraticCurveTo(170,-88,223,20);c.quadraticCurveTo(165,4,112,24);c.quadraticCurveTo(55,-2,0,25);c.quadraticCurveTo(-56,-2,-112,24);c.quadraticCurveTo(-165,3,-216,22);c.fill();c.stroke();
      for(let i=-3;i<=3;i++){c.strokeStyle='rgba(255,230,180,.36)';c.lineWidth=1.2;c.beginPath();c.moveTo(0,-101);c.quadraticCurveTo(i*44,-25,i*60,20);c.stroke()}
      c.restore();
      petals(c,t,46,'#ff8d75',{wind:-.42,seed:59});
      overlay(c,.09*ease(seg(u,.88,1)));
    }},
    {a:21.86,b:28.61,fn(c,t){
      const u=seg(t,21.86,28.61);bg(c,t,2);
      Land.halo(c,800,288+12*sin(t*.35),132,t,'#ffe1a4',1);
      Land.view(c,t,{pal:2,mx:800,my:260,r:0,water:715,peaks:.72,land:0,sky:false,clouds:false,decor:false});
      // 飘散的万语千言，被两人之间的金色静默收束
      const R=Land.seed(443);
      for(let i=0;i<22;i++){
        const z=R(),side=i%2?1:-1,px=800+side*(230+215*z)+sin(t*.7+i)*25,py=220+260*R()+cos(t*.5+i*2)*18;
        const fade=ease(seg(u,.08+i*.012,.5+i*.013));
        c.save();c.globalAlpha=fade*(.28+.4*z);c.translate(px,py);c.rotate((R()-.5)*1.2);c.font=`${13+14*z}px Kai`;c.fillStyle=i%3?'#f9e3b5':'#ffc180';
        const words=['言','语','声','念','云','思','梦','归'];c.fillText(words[i%words.length],0,0);c.restore();
      }
      thread(c,t,.72,'#e8bb75',4.2);
      Arch.boat(c,800+18*sin(t*.42),741,820,t);
      Figures.woman(c,850+18*sin(t*.42),685,246,t,{reach:.28,closed:.66,smile:.35,wind:.5});
      Figures.man(c,748+18*sin(t*.42),682,262,t,{reach:.48,smile:.42,wind:.5});
      Arch.boat(c,800+18*sin(t*.42),741,820,t,{front:true});
      petals(c,t,31,'#ffd090',{wind:.2,seed:35});
    }},
    {a:28.61,b:41.25,fn(c,t){
      const u=seg(t,28.61,41.25),repair=ease(seg(t,35.0,39.1));
      Land.view(c,t,{pal:2,mx:800,my:242+(1-repair)*25,r:118,pan:50*sin(u*PI),water:670,peaks:1.06,land:0});
      // 世界沿一道金红色裂隙错开，再用手中的线从中间缝回
      const pts=crackPath(c,92,710,29,1-repair*.34,9);
      stitch(c,pts,seg(t,35.25,38.25),1);
      if(repair>0){
        c.save();c.beginPath();c.rect(0,0,W,H);c.clip();
        c.globalAlpha=repair*.64;Land.view(c,t,{pal:4,mx:800,my:245,r:126,pan:0,water:670,peaks:1.03,land:0});c.restore();
      }
      const reach=ease(seg(t,34.5,36.4));
      Figures.woman(c,420+45*reach,746,376,t,{reach:.92*reach,tilt:.05,closed:.32*repair,wind:.55});
      Figures.man(c,1190-45*reach,746,397,t,{reach:.82*reach,smile:.45*repair,wind:.55,flip:true});
      // 从她指间拉出的线头
      const handX=595,handY=464;
      c.save();c.lineCap='round';c.shadowColor='#ffae4f';c.shadowBlur=18;
      c.strokeStyle='#ffe0a0';c.lineWidth=3.5;c.beginPath();c.moveTo(handX,handY);
      const prog=seg(t,34.2,38.5),ex=handX+430*prog,ey=handY+50*sin(prog*5.2+t);
      c.bezierCurveTo(handX+130,handY-90,ex-120,ey+120,ex,ey);c.stroke();c.restore();
      petals(c,t,42,'#f4bd87',{wind:-.28,seed:62});
      warmWash(c,.7*repair,420);
    }},
    {a:41.25,b:48.9,fn(c,t){
      const u=seg(t,41.25,48.9);bg(c,t,1);
      // 日月在同一轨道升落
      const a0=u*PI;
      const sunX=800-420*cos(a0),sunY=365-192*sin(a0),moonX=800+420*cos(a0),moonY=365+192*sin(a0);
      Land.view(c,t,{pal:1,mx:sunX,my:sunY,r:92*(1-.25*u),pan:20*u,water:625,peaks:.86,land:1,decor:0});
      Land.halo(c,moonX,moonY,73,t,'#fff1ca',1);
      c.save();c.translate(800,365);c.rotate(-.08);c.strokeStyle='rgba(255,229,182,.24)';c.lineWidth=1.5;c.setLineDash([4,12]);c.beginPath();c.ellipse(0,0,420,192,0,0,TAU);c.stroke();c.restore();
      boatScene(c,t,{pal:1,y:728,w:900,woman:.22,man:.12,water:625,pan:12});
      birds(c,t,6,980,240,.84,1);
      Land.dust(c,t,42,.6);
    }},
    {a:48.9,b:55.7,fn(c,t){
      const u=seg(t,48.9,55.7),rise=water=>0;
      Land.view(c,t,{pal:4,mx:1110,my:250,r:122,pan:170*u,water:640,peaks:1.0,land:1});
      // 沧海变迁：两层水峰以错速前进，白鹤从谷口穿出
      c.save();c.globalAlpha=.33;
      Land.view(c,t,{pal:2,mx:0,my:0,r:0,pan:260*u,water:768,peaks:.58,land:0,sky:false,clouds:false,decor:false});
      c.restore();
      Nature.crane(c,270+u*490,300+20*sin(t*1.4),236,t,{phase:.7,flap:1});
      Nature.crane(c,1020-u*210,240+16*sin(t*1.6+1),166,t,{phase:1.9,flap:.84,flip:true});
      Nature.crane(c,565+u*280,382+13*sin(t*1.7+2),119,t,{phase:3.5,flap:.9});
      Land.dust(c,t,38,.8);
    }},
    {a:55.7,b:62.62,fn(c,t){
      const u=seg(t,55.7,62.62);
      Land.view(c,t,{pal:0,mx:1040,my:240,r:116,pan:88*u,water:636,peaks:.95,land:1});
      Arch.pavilion(c,800,747,960,t);
      Figures.woman(c,700,713,274,t,{reach:.28+.18*u,wind:1.05,tilt:.05*sin(t*.6)});
      Figures.man(c,890,713,291,t,{reach:.65*.8+.12*u,smile:.72,wind:1.02});
      Arch.pavilion(c,800,747,960,t,{front:true});
      // 诗句化作有字的纸鸢，从亭前飞向天际
      for(let i=0;i<11;i++){
        const p=clamp((u*1.15+i*.085)%1.15),x=380+i*85+70*sin(i*1.7)+120*p,y=580-360*p+40*sin(t*1.1+i);
        c.save();c.translate(x,y);c.rotate(-.26+.18*sin(t*.8+i));c.globalAlpha=Math.sin(p*PI)*.82;
        c.fillStyle='#f3d59c';c.fillRect(-21,-14,42,28);c.strokeStyle='#b27342';c.lineWidth=1;c.strokeRect(-21,-14,42,28);
        c.font='19px Kai';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#684032';c.fillText('诗篇改写八荒'[i%6],0,1);c.restore();
      }
      petals(c,t,43,'#ffc188',{wind:.45,seed:17});
    }},
    {a:62.62,b:72.9,fn(c,t){
      const u=seg(t,62.62,72.9);bg(c,t,2);
      // 深青色神龛，一道心头朱砂成为全片的核心符号
      Land.view(c,t,{pal:2,mx:310,my:310,r:66,water:720,peaks:.6,pan:-20,land:0,decor:0,clouds:false});
      Land.glow(c,980,430,390,'#f3683938');
      Figures.woman(c,930+14*sin(t*.7),813,748,t,{reach:.35,closed:.58+.3*ease(seg(u,.15,.72)),smile:.4,tilt:-.065});
      thread(c,t,.8,'#e1a756',4.6);
      // 指间红线连接一滴悬浮的朱砂
      const bp=ease(seg(u,.14,.55)),hx=752,hy=485,dx=1160,dy=395;
      c.save();c.lineCap='round';c.shadowColor='#ff6c43';c.shadowBlur=24;
      c.strokeStyle='#ff6d49';c.lineWidth=4.5;c.beginPath();c.moveTo(hx,hy);c.bezierCurveTo(hx+105,hy-90,dx-125,dy+120,dx,dy);c.stroke();c.restore();
      Land.glow(c,dx,dy,130,'#ff8b5de0');
      c.save();c.translate(dx,dy+7*sin(t*1.8));c.scale(bp,bp);c.rotate(.13*sin(t*.8));
      const g=c.createRadialGradient(-13,-18,2,0,0,53);g.addColorStop(0,'#ffe6ba');g.addColorStop(.24,'#ff8e61');g.addColorStop(.64,'#d9352d');g.addColorStop(1,'#76172c');
      c.fillStyle=g;c.strokeStyle='#ffd39a';c.lineWidth=2.2;
      c.beginPath();c.moveTo(0,-68);c.bezierCurveTo(43,-26,62,17,33,49);c.bezierCurveTo(0,84,-56,49,-43,8);c.bezierCurveTo(-34,-17,-16,-42,0,-68);c.fill();c.stroke();
      c.fillStyle='rgba(255,242,207,.72)';c.beginPath();c.ellipse(-17,-12,8,17,-.5,0,TAU);c.fill();c.restore();
      beads(c,t,dx,dy,11,'#ff724c');
      label(c,'心头血',1270,280,44,{color:'#ffe1ad',stroke:'#551e23',strokeWidth:6,font:'Xing',rotate:.02});
      seal(c,'缘',1316,367,22,ease(seg(u,.55,.82)));
      overlay(c,.15*ease(seg(u,.85,1)));
    }},
    {a:72.9,b:79.79,fn(c,t){
      const u=seg(t,72.9,79.79);bg(c,t,2);
      Land.view(c,t,{pal:2,mx:800,my:345,r:0,water:704,peaks:.68,land:0,sky:false,clouds:false,decor:false});
      Land.halo(c,800,340+8*sin(t*.28),205,t,'#ffe4ad',1);
      // 缘分的红绸把两个方向牵到同一轮月下
      thread(c,t,.94,'#e6b16c',5);
      c.save();c.strokeStyle='#a9342d';c.lineWidth=7;c.globalAlpha=.72;c.lineCap='round';
      c.beginPath();c.moveTo(570,604);c.bezierCurveTo(680,470,870,690,1008,520);c.stroke();
      c.strokeStyle='#ffb66c';c.lineWidth=2;c.beginPath();c.moveTo(570,604);c.bezierCurveTo(680,470,870,690,1008,520);c.stroke();c.restore();
      Nature.plum(c,-150,-50,920,t,{bloom:ease(seg(u,.02,.42)),phase:.8});
      Arch.bridge(c,800,740,1080,t);
      Figures.man(c,620+38*u,634,291,t,{reach:.84,wind:.9,smile:.28});
      Figures.woman(c,956-38*u,634,273,t,{reach:.83,wind:.9,smile:.66,closed:.18});
      Arch.bridge(c,800,740,1080,t,{front:true});
      petals(c,t,48,'#ff9e7d',{wind:.35,seed:93});
      Land.dust(c,t,38,.45);
    }},
    {a:79.79,b:86.61,fn(c,t){
      const u=seg(t,79.79,86.61);bg(c,t,3);
      Land.view(c,t,{pal:1,mx:1130,my:250,r:0,water:676,peaks:.73,land:0,sky:false,clouds:false,decor:false});
      Land.halo(c,1150,250,154,t,'#ffdd9d',1);
      // 人物的笑意成为画面的光
      c.save();c.globalAlpha=.68;Nature.plum(c,850,-20,980,t,{bloom:1,phase:.4});c.restore();
      Figures.woman(c,565+18*sin(t*.7),805,626,t,{reach:.22,smile:.25+.75*ease(seg(u,.22,.58)),closed:.2+.62*ease(seg(u,.18,.62)),wind:.72,tilt:-.045});
      Figures.man(c,1110-10*sin(t*.7),808,650,t,{reach:.22*.6,smile:.88,closed:.5*ease(seg(u,.24,.62)),wind:.68,tilt:.04,flip:true});
      const light=ease(seg(u,.28,.74));
      c.save();c.globalCompositeOperation='screen';const g=c.createRadialGradient(690,300,10,690,300,320);g.addColorStop(0,`rgba(255,234,177,${.34*light})`);g.addColorStop(1,'rgba(255,198,120,0)');c.fillStyle=g;c.fillRect(300,0,800,700);c.restore();
      label(c,'笑',320,310,166,{font:'Xing',color:`rgba(255,234,185,${.12+.1*light})`,glow:'#ffb36d',blur:22});
      petals(c,t,54,'#ffb08a',{wind:.3,seed:61});
      warmWash(c,.8,440);
    }},
    {a:86.61,b:102.38,fn(c,t){
      const u=seg(t,86.61,102.38);bg(c,t,0);
      Land.view(c,t,{pal:0,mx:800,my:245,r:110,pan:30,water:738,peaks:.68,land:0,clouds:true,decor:1});
      // 记忆像一叠会呼吸的画笺，依次浮现又叠回心上
      const drift=ease(seg(u,.02,.22));
      memoryCard(c,106,164,504,286,0,t,drift,-.065+ .012*sin(t*.9));
      memoryCard(c,979,212,520,294,1,t,drift,.067-.01*sin(t*.8));
      memoryCard(c,582,446,476,264,2,t,ease(seg(u,.18,.46)),.012*sin(t));
      // 心口处始终悬浮着同一枚朱砂
      Figures.woman(c,1210,696,360,t,{wind:.5,smile:.32,closed:.38,reach:.16});
      const p=ease(seg(u,.1,.4));
      Land.glow(c,1276,516,72*p,'#ff8e5fd8');
      dot(c,1276,516,18*p,'#ff6243',4.2);
      dot(c,1271,509,5*p,'#fff0c8');
      Nature.plum(c,-152,-54,890,t,{bloom:ease(seg(u,.1,.46)),phase:.3});
      // 第二遍副歌前，白色药笺与花瓣向右上方散去
      const burst=ease(seg(u,.84,1));
      for(let i=0;i<13;i++){
        const x=250+i*89+140*burst,y=570-hash(i)*160-150*burst+60*hash(i+4);
        c.save();c.globalAlpha=(1-burst*.5)*(.38+.4*hash(i));c.translate(x,y);c.rotate((hash(i+5)-.5)*.7);c.fillStyle='#f7ddb3';c.fillRect(-15,-10,30,20);c.font='12px Kai';c.fillStyle='#694334';c.fillText('一念'[i%2],-7,4);c.restore();
      }
      petals(c,t,38,'#ffad86',{wind:.48,seed:52});
    }},
    {a:102.38,b:114.2,fn(c,t){
      const u=seg(t,102.38,114.2),pan=180*u-90;
      Land.view(c,t,{pal:2,mx:930,my:238,r:128,pan,water:638,peaks:1.02,land:1});
      Land.halo(c,400,210+18*sin(t*.5),62,t,'#ffddab',1);
      // 鹤影穿过四季：随行羽色与花枝逐段换色
      const bloom=u<.5?1-u*2:.0+(u-.5)*2;
      Nature.plum(c,890-90*u,-63,810,t,{bloom:ease(clamp(bloom*1.1)),phase:2.2});
      Nature.crane(c,320+u*740,344-78*sin(u*PI)+12*sin(t*1.7),285,t,{phase:.5,flap:.92});
      Nature.crane(c,120+u*560,290+55*sin(u*PI)+12*sin(t*1.5+1.2),165,t,{phase:2.4,flap:.86});
      Nature.crane(c,1280-u*470,248-35*sin(u*PI)+10*sin(t*1.9+2),132,t,{phase:4.1,flap:.95,flip:true});
      // 流动云带承接时段
      for(let j=0;j<3;j++){c.save();c.translate(-100+j*610+u*180,565+j*38);c.scale(1.3,1);Land.cloud(c,0,0,520,.36,j%2===1);c.restore()}
      Land.dust(c,t,65,.85);
      petals(c,t,40,u>.5?'#ffe0a0':'#ff967b',{wind:.5,seed:72});
    }},
    {a:114.2,b:126.8,fn(c,t){
      const u=seg(t,114.2,126.8);bg(c,t,2);
      Land.view(c,t,{pal:2,mx:800,my:315,r:88,pan:70*u,water:688,peaks:.77,land:0});
      // 两个命运的圆互相重叠，边缘的缺口也保持完整
      const p=ease(seg(u,.04,.55));
      const left=800-190*p,right=800+190*p,y=393;
      for(const [x,col,begin] of [[left,'#e4b36f',0],[right,'#ff7a58',1]]){
        Land.glow(c,x,y,178,col+'4e');
        for(let k=0;k<3;k++){c.save();c.strokeStyle=k===0?col:'#ffe2aa99';c.lineWidth=k===0?3.5:1.2;c.setLineDash(k===0?[42,11,8,11]:[2,12]);c.beginPath();c.arc(x,y,116+k*14,begin?-.5:2.1,(begin?1.2:3.8)+u*.35);c.stroke();c.restore()}
        dot(c,x,y,10,col,4);
      }
      // 完美与残缺：圆环上刻意缺失的一段，被金线轻轻补齐
      c.save();c.strokeStyle='#ffdca0';c.lineWidth=3;c.setLineDash([7,10]);c.beginPath();c.arc(800,y,114,.35+PI,1.55+PI+u*.2);c.stroke();c.restore();
      Figures.woman(c,left-145,686,318,t,{wind:.8,smile:.52,closed:.36,reach:.38,flip:true});
      Figures.man(c,right+145,686,338,t,{wind:.78,smile:.54,reach:.42});
      thread(c,t,.68,'#e7b16a',3.6);
      label(c,'圆缺皆缘',800,172,38,{font:'Xing',color:'#ffe4b2',stroke:'#102c38',strokeWidth:5});
      Land.dust(c,t,42,.38);
    }},
    {a:126.8,b:141.1,fn(c,t){
      const u=seg(t,126.8,141.1);
      cityScene(c,t,clamp(u*1.08));
      // 时间穿过街巷，而她停在温柔的一点
      const still=ease(seg(u,.46,.68));
      Figures.woman(c,745,678+4*sin(t*.8),320,t,{wind:.42+.12*still,smile:.6,closed:.24*still,reach:.25*still});
      // 落叶飞花
      petals(c,t,78,'#f6b46f',{wind:1.55,seed:27});
      const R=Land.seed(32);
      for(let i=0;i<27;i++){
        const p=(u*1.9+hash(i+72))%1,x=1400-p*1380,y=80+p*620+sin(t+i)*24;
        c.save();c.globalAlpha=Math.sin(p*PI)*.7;c.translate(x,y);c.rotate(t*1.4+i);c.fillStyle=i%3?'#e6c477':'#bf7443';c.beginPath();c.ellipse(0,0,8,3,0,0,TAU);c.fill();c.restore();
      }
      const light=ease(seg(u,.48,.72));
      c.save();c.globalCompositeOperation='screen';const g=c.createRadialGradient(745,430,10,745,430,310);g.addColorStop(0,`rgba(255,218,153,${.34*light})`);g.addColorStop(1,'rgba(255,180,99,0)');c.fillStyle=g;c.fillRect(350,80,800,660);c.restore();
      warmWash(c,.53,470);
    }},
    {a:141.1,b:148.32,fn(c,t){
      const u=seg(t,141.1,148.32);bg(c,t,2);
      Land.view(c,t,{pal:2,mx:1025,my:245,r:0,water:673,peaks:.84,land:0,sky:false,clouds:false,decor:false});
      Land.halo(c,1025,245,158,t,'#ffe6b4',1);
      Nature.plum(c,-170+28*u,-65,1120,t,{bloom:1,phase:.5});
      // 落花在月下汇成一条香雪之路
      for(let i=0;i<32;i++){
        const x=190+i*47+18*sin(i*3.2+t),y=580+45*hash(i)+12*sin(t+i);
        Nature.flower(c,x,y,7+hash(i+4)*12,t,{bloom:.72+.28*sin(u*PI),tilt:.56,angle:i*.7});
      }
      Figures.woman(c,920+80*u,765,350,t,{wind:.9,smile:.6,closed:.2,reach:.2});
      Figures.man(c,1054+80*u,761,366,t,{wind:.92,smile:.72,reach:.32,flip:true});
      petals(c,t,72,'#ff9680',{wind:.55,seed:44});
      Land.dust(c,t,55,.5);
    }},
    {a:148.32,b:155.18,fn(c,t){
      const u=seg(t,148.32,155.18);
      cityScene(c,t,clamp(.18+.36*u));
      Land.halo(c,1200+32*u,205,86,t,'#ffe0ab',1);
      Figures.woman(c,740+66*u,693,330,t,{wind:.7,smile:.58,closed:.22,reach:.19});
      // 药笺卷轴从街景右侧展开
      const reveal=ease(seg(u,.46,.75));
      if(reveal>0){
        c.save();c.translate(1170,409);c.scale(reveal,1);c.translate(-1170,-409);c.globalAlpha*=.94;
        c.fillStyle='#edcd91';c.strokeStyle='#b67e47';c.lineWidth=4;c.fillRect(1010,232,333,356);c.strokeRect(1010,232,333,356);
        c.fillStyle='rgba(255,243,206,.68)';c.fillRect(1025,247,303,326);
        ['云','笺','久','安'].forEach((ch,i)=>label(c,ch,1090+i*55,315,29,{font:'Xing',color:'#59352d',rotate:.04}));
        for(let i=0;i<4;i++)line(c,1060,366+i*34,1288-20*i,363+i*34,'#99534488',1.7);
        seal(c,'归',1255,516,20,1);
        c.restore();
      }
      petals(c,t,50,'#ffc184',{wind:.65,seed:61});
      warmWash(c,.52,465);
    }},
    {a:155.18,b:162.02,fn(c,t){
      const u=seg(t,155.18,162.02),x=720+140*u;
      bg(c,t,0);
      Land.view(c,t,{pal:0,mx:1110,my:245,r:120,pan:100*u,water:635,peaks:.95,land:1});
      const bob=4*sin(t*1.7);
      Arch.boat(c,x,753+bob,990,t);
      Figures.woman(c,x+213,753-990*.069+bob,260,t,{wind:.75,smile:.6,closed:.24,reach:.32});
      Figures.man(c,x+12,753-990*.069+bob,278,t,{wind:.76,smile:.64,reach:.42});
      Arch.boat(c,x,753+bob,990,t,{front:true});
      Nature.plum(c,-160,-48,900,t,{bloom:.72+.28*sin(u*PI),phase:.4});
      petals(c,t,55,'#ffb18a',{wind:.5,seed:36});
      Land.dust(c,t,44,.5);
    }},
    {a:162.02,b:171.95,fn(c,t){
      const u=seg(t,162.02,171.95);bg(c,t,2);
      Land.view(c,t,{pal:2,mx:825,my:240,r:104,pan:32*u,water:727,peaks:.75,land:0});
      // 夜航灯与不后退的人
      Arch.boat(c,760-28*u,778,980,t);
      Figures.woman(c,980-55*u,710,267,t,{wind:.92,smile:.65,closed:.25,reach:.42+.16*u});
      Figures.man(c,745-55*u,712,287,t,{wind:.9,smile:.68,reach:.5+.1*u});
      Arch.boat(c,760-28*u,778,980,t,{front:true});
      const R=Land.seed(813);
      for(let i=0;i<34;i++){
        const x=R()*W,y=145+R()*460,a=.35+.6*sin(t*(.7+R())+i)**2;
        dot(c,x,y,.7+R()*1.8,`rgba(255,225,158,${a})`,i%4===0?4:0);
      }
      for(let i=0;i<13;i++){
        const x=160+R()*1280,y=360+R()*325,base=380+R()*95;
        c.save();c.globalAlpha=.26+.32*R();c.translate(x,y);c.rotate(.1*sin(t*.6+i));
        c.strokeStyle='#e1aa5d';c.lineWidth=1.3;c.beginPath();c.moveTo(0,0);c.lineTo(0,base);c.stroke();
        c.fillStyle='rgba(255,193,91,.42)';c.beginPath();c.ellipse(0,base,18,28,0,0,TAU);c.fill();
        c.strokeStyle='#ffe0a1';c.lineWidth=1;c.stroke();c.restore();
      }
      Land.dust(c,t,35,.3);
    }},
    {a:171.95,b:179.16,fn(c,t){
      const u=seg(t,171.95,179.16);bg(c,t,3);
      // 唇齿间的留恋：大面积朱砂与贴近的侧影
      c.save();c.globalAlpha=.92;Nature.plum(c,720,-130,1100,t,{bloom:1,phase:.7});c.restore();
      Land.halo(c,470,320,170,t,'#ffd8a0',1);
      Figures.woman(c,610-12*u,794,620,t,{wind:.65,smile:.42,closed:.4+.37*ease(seg(u,.3,.8)),reach:.36,tilt:-.06});
      Figures.man(c,1020+12*u,794,646,t,{wind:.64,smile:.68,closed:.6*ease(seg(u,.35,.84)),reach:.48,tilt:.055,flip:true});
      // 两唇之间悬着未说出的一线红线
      const p=ease(seg(u,.18,.68)),x1=686,y1=347,x2=912,y2=356;
      c.save();c.lineCap='round';c.shadowColor='#ff8656';c.shadowBlur=20;c.strokeStyle='#ff8661';c.lineWidth=3.5;
      c.beginPath();c.moveTo(x1,y1);c.bezierCurveTo(765,275+60*p,842,435-80*p,x2,y2);c.stroke();c.restore();
      seal(c,'念',810,212,28,p);
      petals(c,t,58,'#ff9272',{wind:.42,seed:49});
      warmWash(c,.9,460);
    }},
    {a:179.16,b:186.04,fn(c,t){
      const u=seg(t,179.16,186.04);bg(c,t,2);
      Land.view(c,t,{pal:2,mx:800,my:330,r:0,water:696,peaks:.74,land:0,sky:false,clouds:false,decor:false});
      Land.halo(c,800,330,184,t,'#ffdba2',1);
      // 月满之前，人已各向一侧
      Figures.woman(c,535-105*ease(u),695,354,t,{wind:1.02,closed:.58,reach:.2,tilt:-.06});
      Figures.man(c,1090+105*ease(u),695,371,t,{wind:1.02,closed:.44,reach:.28,tilt:.05,flip:true});
      const p=ease(seg(u,.22,.78));
      thread(c,t,.66,'#dfa765',4.2);
      // 断开的红线成为星屑
      for(let i=0;i<29;i++){
        const a=i/29*TAU,rad=20+130*p+hash(i)*35,x=800+cos(a)*rad,y=430+sin(a)*rad*.56;
        dot(c,x,y,(1-hash(i))*2.5*p,'#ffbd77',3);
      }
      c.save();c.translate(800,430);c.rotate(u*.15);c.strokeStyle='#efbd7488';c.lineWidth=1.4;c.setLineDash([3,10]);c.beginPath();c.arc(0,0,166+20*sin(u*PI),0,TAU);c.stroke();c.restore();
      petals(c,t,46,'#ffd2a0',{wind:.3,seed:29});
    }},
    {a:186.04,b:200.48,fn(c,t){
      const u=seg(t,186.04,200.48);bg(c,t,1);
      Land.view(c,t,{pal:1,mx:1080,my:250,r:145,pan:60*u,water:654,peaks:.94,land:0});
      // 她没有伸手挽留，而把前方整个黎明交还给他
      Figures.woman(c,770+32*u,750,356,t,{wind:1.02,smile:.72,closed:.18,reach:.44,tilt:-.025});
      Figures.man(c,1225+50*u,737,372,t,{wind:.92,smile:.82,closed:.22,reach:.34+.35*ease(seg(u,.48,.72)),tilt:.025});
      c.save();c.globalAlpha=ease(seg(u,.2,.6));
      const R=Land.seed(819);
      for(let i=0;i<34;i++){
        const x=120+R()*1360,y=620+R()*170+6*sin(t+i);
        Nature.flower(c,x,y,3+hash(i+2)*6,t,{bloom:.8,tilt:.55,angle:i});dot(c,x,y,1.8,'#ffd794',3);
      }c.restore();
      // 一片金叶从她手中飞向对方，暗示"拾起笑脸"
      const p=ease(seg(u,.58,.9)),lx=mix(830,1130,p),ly=430-105*sin(p*PI)+45*p;
      c.save();c.translate(lx,ly);c.rotate(t*1.4);Land.glow(c,0,0,65,'#ffd387bb');c.fillStyle='#ffe3a5';c.strokeStyle='#d78a41';c.lineWidth=2;c.beginPath();c.moveTo(-22,0);c.quadraticCurveTo(0,-22,28,0);c.quadraticCurveTo(0,20,-22,0);c.fill();c.stroke();c.restore();
      petals(c,t,54,'#ffb47d',{wind:.55,seed:14});
      Land.dust(c,t,54,.6);warmWash(c,1,440);
    }},
    {a:200.48,b:211.04,fn(c,t){
      const u=seg(t,200.48,211.04);
      bg(c,t,0);warmWash(c,.82,440);
      // 故事重演：旧画笺在圆环中重组，所有记忆随之倒流
      const turn=u*TAU*.65,sceneIndex=floor(u*6)%3;
      for(let j=2;j>=0;j--){
        const k=(j+u*1.4)%3,ang=turn+j*TAU/3,rad=235+34*sin(t*.7+j);
        const x=800+cos(ang)*rad*1.3,y=405+sin(ang)*rad*.54;
        const a=.36+.64*(.5+.5*cos(ang+PI))*(1-ease(seg(u,.82,1)));
        memoryCard(c,x-205,y-118,410,236,j,t,a,sin(ang)*.13);
      }
      Land.halo(c,800,402,98,t,'#ffe2ae',1);
      if(sceneIndex===0)Nature.plum(c,860,-72,760,t,{bloom:.92,phase:.3});
      else if(sceneIndex===1)Figures.woman(c,1055,678,300,t,{wind:.55,smile:.58,closed:.2});
      else Arch.pavilion(c,1040,645,590,t);
      thread(c,t,.78,'#e9b36c',4);
      Land.dust(c,t,71,.9);
      petals(c,t,62,'#ffc594',{wind:.5,seed:41});
    }},
    {a:211.04,b:219.3,fn(c,t){
      const u=seg(t,211.04,219.3);bg(c,t,2);
      Land.view(c,t,{pal:2,mx:800,my:345,r:0,water:704,peaks:.73,land:0,sky:false,clouds:false,decor:false});
      Land.halo(c,800,345+8*sin(t*.35),174,t,'#ffe1ad',1);
      // 红线从两个人的指尖绕成完整的世界，终点回到她心口
      thread(c,t,1,'#eab66e',5.2);
      const p=ease(seg(u,.05,.62));
      c.save();c.translate(800,435);c.rotate(u*.35);c.shadowColor='#ff8e50';c.shadowBlur=20;
      for(const [rad,speed,w,al] of [[230,1,3.2,.76],[276,-.68,1.5,.47],[326,.42,.9,.27]]){
        c.save();c.rotate(u*speed);c.strokeStyle=`rgba(244,180,103,${al})`;c.lineWidth=w;c.setLineDash([35,12,6,12]);c.beginPath();c.ellipse(0,0,rad,rad*.53,0,0,TAU*p);c.stroke();c.restore();
      }c.restore();
      Figures.woman(c,610,697,305,t,{wind:.82,smile:.76,closed:.25,reach:.68});
      Figures.man(c,1010,697,321,t,{wind:.82,smile:.78,closed:.23,reach:.7});
      const hx=705,hy=458;
      Land.glow(c,hx,hy,85*p,'#ff9662da');dot(c,hx,hy,15*p,'#ff6544',4.5);dot(c,hx-5,hy-6,4.5*p,'#fff0c9');
      beads(c,t,hx,hy,8,'#ffae70');
      seal(c,'永世不变',800,207,24,p);
      Land.dust(c,t,52,.55);
    }},
    {a:219.3,b:233.4,fn(c,t){
      const u=seg(t,219.3,233.4);
      // 副歌回归，月下的他们已能坦然相望
      Land.view(c,t,{pal:1,mx:930,my:238,r:143,pan:76*u-38,water:641,peaks:1.02,land:0});
      Land.halo(c,415,205,81,t,'#ffe0aa',1);
      Nature.plum(c,-150,-48,940,t,{bloom:1,phase:.7});
      Arch.pavilion(c,800,750,1080,t);
      Figures.woman(c,664,708,296,t,{wind:.94,smile:.82,closed:.42*ease(seg(u,.28,.65)),reach:.45+.25*ease(seg(u,.18,.52)),tilt:-.035});
      Figures.man(c,936,708,318,t,{wind:.92,smile:.86,closed:.35*ease(seg(u,.3,.68)),reach:.5+.25*ease(seg(u,.18,.52)),tilt:.03});
      Arch.pavilion(c,800,750,1080,t,{front:true});
      Land.dust(c,t,65,.75);
      petals(c,t,78,'#ffa181',{wind:.5,seed:24});
      warmWash(c,.9,460);
    }},
    {a:233.4,b:248.22,fn(c,t){
      const u=seg(t,233.4,248.22);
      if(u<.43){
        const q=u/.43;
        bg(c,t,0);
        Land.view(c,t,{pal:0,mx:800,my:250,r:112,pan:100*q,water:720,peaks:.76,land:0});
        memoryCard(c,112,175,505,285,0,t,1,-.06);
        memoryCard(c,985,185,498,280,1,t,1,.065);
        memoryCard(c,560,438,480,270,2,t,1,.012*sin(t));
        Figures.woman(c,1270,700,356,t,{wind:.62,smile:.64,closed:.24});
        Nature.plum(c,-155,-50,900,t,{bloom:1,phase:.8});
        petals(c,t,54,'#ffb28a',{wind:.48,seed:65});
      }else{
        const q=(u-.43)/.57;
        cityScene(c,t,clamp(q*.86));
        Figures.woman(c,760+80*q,681,330,t,{wind:.92,smile:.78,closed:.2,reach:.34,tilt:-.03});
        Figures.man(c,906+80*q,681,348,t,{wind:.9,smile:.8,closed:.24,reach:.38,tilt:.025,flip:true});
        label(c,'记住　我在你心里面',800,183,43,{font:'Xing',color:'#ffe4b2',stroke:'#102834',strokeWidth:6,glow:'#ffac62',blur:12});
        petals(c,t,76,'#ffb482',{wind:.7,seed:12});
        warmWash(c,.9,465);
      }
    }},
    {a:248.22,b:255.1,fn(c,t){
      const u=seg(t,248.22,255.1);bg(c,t,2);
      Land.view(c,t,{pal:2,mx:1060,my:256,r:119,pan:-30*u,water:704,peaks:.84,land:0});
      Land.halo(c,355,270,112,t,'#ffe0a7',1);
      Figures.woman(c,700-16*u,807,590,t,{wind:.76,smile:.72,closed:.46+.35*ease(seg(u,.25,.76)),reach:.3,tilt:-.045});
      Figures.man(c,1050+18*u,797,616,t,{wind:.77,smile:.8,closed:.36*ease(seg(u,.28,.68)),reach:.52,tilt:.045,flip:true});
      // 最后一线红线化作她心口永不坠落的朱砂
      const p=ease(seg(u,.16,.68)),x=803,y=465;
      c.save();c.lineCap='round';c.shadowColor='#ff7953';c.shadowBlur=28;c.strokeStyle='#ff8861';c.lineWidth=4;
      c.beginPath();c.moveTo(1030,393);c.bezierCurveTo(930,305,880,580,x,y);c.stroke();c.restore();
      Land.glow(c,x,y,106*p,'#ff9265dd');
      c.save();c.translate(x,y+5*sin(t*1.8));c.scale(.58+.42*p,.58+.42*p);c.rotate(-.08);
      const g=c.createRadialGradient(-12,-17,2,0,0,49);g.addColorStop(0,'#fff1c8');g.addColorStop(.24,'#ff9c70');g.addColorStop(.65,'#d93d32');g.addColorStop(1,'#73172c');
      c.fillStyle=g;c.strokeStyle='#ffe2ae';c.lineWidth=2.5;c.beginPath();c.moveTo(0,-66);c.bezierCurveTo(44,-26,65,18,34,51);c.bezierCurveTo(0,84,-55,50,-43,9);c.bezierCurveTo(-35,-18,-17,-43,0,-66);c.fill();c.stroke();c.restore();
      beads(c,t,x,y,11,'#ffad72');
      seal(c,'永世',1184,262,26,p);
      petals(c,t,52,'#ff9c82',{wind:.38,seed:55});
      warmWash(c,.85,455);
    }},
    {a:255.1,b:269.6,fn(c,t){
      const u=seg(t,255.1,269.6);bg(c,t,0);
      Land.view(c,t,{pal:0,mx:1000-70*u,my:244,r:132,pan:140*u,water:646,peaks:1.02,land:1});
      Nature.plum(c,-180+50*u,-64,1000,t,{bloom:1,phase:.4});
      Nature.crane(c,180+u*760,330-90*sin(u*PI)+14*sin(t*1.8),262,t,{phase:.4,flap:.95});
      Nature.crane(c,1010-u*470,318+42*sin(u*PI)+12*sin(t*1.6+1.8),184,t,{phase:2.5,flap:.86,flip:true});
      Land.dust(c,t,67,.62);
      petals(c,t,70,'#ffb38a',{wind:.55,seed:28});
      const titleA=ease(seg(u,.12,.36));
      c.save();c.globalAlpha=titleA;
      label(c,'叹 云 兮',730,178,70,{font:'Xing',color:'#fff3d3',stroke:'#46231f',strokeWidth:4.8,glow:'#ff9e54',blur:21});
      seal(c,'心',905,181,20,titleA);
      c.restore();
    }},
    {a:269.6,b:283.06,fn(c,t){
      const u=seg(t,269.6,283.06);bg(c,t,0);
      Land.view(c,t,{pal:0,mx:800,my:342,r:126,pan:24,water:695,peaks:.72,land:0});
      // 回到开篇的月与梅，首尾相合
      Nature.plum(c,-170,-62,1040,t,{bloom:1,phase:.7});
      Nature.crane(c,980-140*u,368-90*u+12*sin(t*1.6),184,t,{phase:1.3,flap:.8,flip:true});
      const a=ease(seg(u,.08,.28)),b=ease(seg(u,.62,.8)),b2=ease(seg(u,.8,.92));
      c.save();c.globalAlpha=a*(1-b*.65);
      label(c,'叹 云 兮',800,300,112,{font:'Xing',color:'#fff3d3',stroke:'#46231f',strokeWidth:5.5,glow:'#ff9e54',blur:28});
      seal(c,'云笺',1014,310,28,a);
      label(c,'鞠婧祎',800,402,29,{color:'#f5e4c4',font:'Kai'});
      c.restore();
      c.save();c.globalAlpha=b;
      label(c,'若世界凋谢',800,406,27,{color:'#f4e2c0',font:'Kai'});
      label(c,'我会守在你身边',800,451,27,{color:'#f4e2c0',font:'Kai'});
      c.restore();
      label(c,'歌词  ·  分镜  ·  MG 动画',800,625,18,{color:`rgba(231,220,196,${.73*b2})`,font:'Kai'});
      label(c,'山高水长　后会有期',800,669,17,{color:`rgba(231,220,196,${.56*b2})`,font:'Kai'});
      petals(c,t,45,'#ffb38a',{wind:.4,seed:86});
      const fade=ease(seg(u,.9,1));overlay(c,fade,'#040e19');
    }}
  ];

  function drawSubtitles(c,t,on=true){
    if(!on)return;
    const L=Time.lines;let idx=-1;
    for(let i=0;i<L.length;i++)if(L[i][0]<=t+.12){idx=i}else break;
    if(idx<0||idx>=L.length)return;
    const start=L[idx][0],text=L[idx][1];
    let end=L[idx][2]??(L[idx+1]?.[0]??Time.duration);if(end<=start)end=start+2.8;
    if(t<start-.25||t>end+.12)return;
    const a=ease(seg(t,start-.16,start+.3)),outA=1-ease(seg(t,end-.32,end+.12));
    const y=827+(1-a)*10;
    c.save();c.globalAlpha=a*outA;
    const g=c.createLinearGradient(0,760,0,H);g.addColorStop(0,'rgba(2,12,20,0)');g.addColorStop(.49,'rgba(2,12,20,.48)');g.addColorStop(1,'rgba(2,9,16,.78)');c.fillStyle=g;c.fillRect(0,744,W,H-744);
    // 两侧渐隐的金线
    const lw=ease(seg(t,start,start+.55));c.strokeStyle='rgba(232,189,120,.56)';c.lineWidth=1.2;
    c.beginPath();c.moveTo(800-300*lw,y+35);c.lineTo(800+300*lw,y+35);c.stroke();
    dot(c,800-310*lw,y+35,2.3,'#f2c985');dot(c,800+310*lw,y+35,2.3,'#f2c985');
    // 由淡金逐字点亮，保持成片与实时绘制的歌词一致
    c.font='46px Kai';c.textAlign='center';c.textBaseline='middle';
    const chars=[...text],widths=chars.map(ch=>c.measureText(ch).width),total=widths.reduce((a,b)=>a+b,0);
    let x=800-total/2;
    c.save();c.shadowColor='#021019';c.shadowBlur=10;c.fillStyle='rgba(5,20,28,.76)';c.fillText(text,800+1,y+2);c.restore();
    const prog=seg(t,start,start+Math.max(1.5,(text.length*.128)));
    for(let i=0;i<chars.length;i++){
      const w=widths[i];c.textAlign='left';const lit=clamp(prog*chars.length-i);
      c.fillStyle='#fff1d3';c.globalAlpha=a*outA*(.72+.28*lit);c.fillText(chars[i],x,y);
      if(lit>0&&lit<1){c.save();c.globalAlpha=a*outA*lit;c.fillStyle='#ffd18e';c.fillText(chars[i],x,y);c.restore()}
      x+=w;
    }
    c.restore();
  }

  function draw(c,t,lyrics=true){
    const w=c.canvas.width,h=c.canvas.height;
    c.save();c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.scale(w/W,h/H);
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    let i=scenes.findIndex(s=>t>=s.a&&t<s.b);if(i<0)i=t<1?0:scenes.length-1;
    const s=scenes[i],fade=.62;
    if(i>0&&t<s.a+fade){
      scenes[i-1].fn(c,t);
      c.save();c.globalAlpha=ease((t-s.a)/fade);s.fn(c,t);c.restore();
    }else s.fn(c,t);
    // 全片一致的纸纹、浮尘与收边
    Land.dust(c,t,22,.25);
    Land.grain(c);
    vignette(c);
    // 开场和终场的整体淡入淡出
    const cover=Math.max(1-ease(seg(t,0,1.35)),ease(seg(t,281.8,283.02)));
    overlay(c,cover,'#030c17');
    drawSubtitles(c,t,lyrics&&t>=13.5&&t<=255.7);
    c.restore();
  }
  window.Movie={draw,scenes};
})();
