/* 天宁街。远塔、中景、灯廊分层缓存，人物和悬灯逐帧绘制。 */
(() => {
  'use strict';
  const ink='#0c252d',deep='#163941', brass='#bd8d56', silk='#ffe3a0', red='#962e23';
  const pi=Math.PI, sin=Math.sin, cos=Math.cos;
  const layers=[];
  const hash=i=>{const v=sin(i*85.78+2.9)*26834.16;return v-Math.floor(v)};
  function brush(c) {
    c.lineCap='round'; c.lineJoin='round';
    function line(x,y,a,b,col,w=1){
      c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.lineWidth=w;c.strokeStyle=col;c.stroke();
    }
    function path(d,f,s,r=1){
      const p=new Path2D(d);
      if(f){c.fillStyle=f;c.fill(p)}
      if(s){c.strokeStyle=s;c.lineWidth=r;c.stroke(p)}
    }
    function rect(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
    function circle(x,y,r,f){c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
    function vertical(y0,y1,...colors){
      const gr=c.createLinearGradient(0,y0,0,y1);
      colors.forEach((s,i)=>gr.addColorStop(i/(colors.length-1),s));return gr;
    }
    function light(x,y,size,alpha){
      const gr=c.createRadialGradient(x,y,0,x,y,size);
      gr.addColorStop(0,'rgba(255,190,89,'+alpha+')');
      gr.addColorStop(.4,'rgba(255,155,50,'+alpha*.42+')');
      gr.addColorStop(1,'rgba(253,126,52,0)');
      rect(x-size,y-size,2*size,2*size,gr);
    }
    return {c,path,line,rect,circle,vertical,light};
  }

  // 翼角、琉璃瓦和檐下雀替
  function eave(g,x,y,width,hue,tower=false){
    const {c,path,line,rect,circle,vertical}=g;
    c.save();c.translate(x,y);c.scale(width/200,width/200);
    const top=tower?-40:-33;
    const ridge=tower?14:54;
    path('M-99 -23 Q-74 -4 0 -4 Q74 -4 99 -23 L69 6 H-69Z',hue[0]);
    rect(-72,0,144,7,hue[0]);rect(-73,1.4,146,1.4,hue[3]);
    for(let i=-3;i<=3;i++){
      const p=20*i;
      rect(p-3.2,0,6.4,9,hue[0]);rect(p-5,2,10,1.8,hue[2]);
      rect(p-1.3,2,2.6,5,hue[3]);
    }
    for(const dir of [-1,1]){
      c.save(); c.scale(dir,1);
      let d='M-0.4 '+top+' H'+ridge+' Q72 -8 99 -27 Q88 -1 -0.4 -1Z';
      if(tower)d='M-.4 -40H14 Q60 -9 99 -27 Q88 -1 -.4 -1Z';
      path(d,vertical(top,-1,hue[1],hue[2],hue[1]));
      c.save();c.clip(new Path2D(d));
      for(let j=0;j<15;j++){
        const u=j/14,z=99*u;
        const p='M'+Math.min(u*1.53,1)*ridge+' '+top+
          ' Q'+(z*.69)+' -8 '+z+' '+(-.5-24*u**5);
        path(p,null,hue[0],1.35);
        c.save();c.translate(1.3,0);path(p,null,hue[2],.7);c.restore();
      }
      c.restore();
      const curl='M0 '+top+'H'+ridge+' Q72 -8 99 -27';
      path(curl,null,hue[0],4);
      path(curl,null,hue[3],1.5);
      path('M-0.3 -1Q88 -1 99 -27 Q94 -25 94 -30',null,hue[0],4);
      path('M-0.3 -1Q88 -1 99 -27 Q94 -25 94 -30',null,hue[3],1.65);
      if(!tower)path('M51 -33Q61 -33 64 -39Q65 -31 56 -29',hue[0],hue[3],1.25);
      circle(86,-8,1.8,hue[3]);line(86,-10,86,-4,hue[3],.9);
      c.restore();
    }
    c.restore();
  }
  function storey(g,x,y,w,h,hue,id,tower=false){
    const {c,rect,line,vertical,light}=g;
    c.save();c.translate(x,y);
    const a=w*.36, n=tower?5:Math.max(3,1+2*Math.floor(w/68)), bw=2*a/n;
    rect(-a,0,2*a,h,vertical(0,h,hue[0],hue[1],hue[0]));
    const glass=vertical(.21*h,.77*h,'#ab5732','#ffd283','#ffb952','#a2502c');
    for(let i=0;i<n;i++){
      const x=-a+i*bw,b=hash(id*77+i*3);
      const side=tower&&Math.abs(i-2)>1;
      if(b>.28||tower){
        c.save();c.globalAlpha=(.42+.58*b)*(side?.4:1);
        rect(x+.11*bw,.19*h,.78*bw,.59*h,glass);c.restore();
      }else rect(x+.11*bw,.19*h,.78*bw,.59*h,hue[2]);
      rect(x+bw*.48,.16*h,bw*.065,.67*h,hue[0]);
      line(x+1,h*.33,x+bw-1,h*.33,hue[0],h*.034);
      line(x+1,h*.64,x+bw-1,h*.64,hue[0],h*.031);
      if(w>128){
        for(let j of [.26,.73])rect(x+bw*j,.19*h,bw*.035,h*.62,hue[0]);
        line(x+bw*.08,h*.24,x+.08*bw,h*.79,hue[3],.8);
      }
      if(b>.78)light(x+bw*.5,h*.45,bw*1.9,.27);
    }
    rect(-a-1,.8*h,2*a+2,.035*h,hue[3]);
    rect(-a-4,.93*h,2*a+8,.11*h,hue[0]);
    if(w>100||tower){
      rect(-a-4,.69*h,2*a+8,.05*h,hue[0]);
      rect(-a-4,.68*h,2*a+8,.021*h,hue[3]);
      for(let j=0;j<=n;j++){
        const x=-a+2*a*j/n;
        rect(x-1,.64*h,2,.3*h,hue[0]);
        rect(x-1.4,.64*h,2.8,1.5,hue[3]);
      }
    }
    c.restore();
  }
  const distant=['#26454e','#3c6066','#537576','#a48b63'];
  const temple=['#1b3a44','#2b5058','#37656a','#b29265'];
  const mid=['#0f2e3a','#234653','#2b5661','#b98a56'];
  const close=['#081e28','#193941','#2e5657','#d0a060'];
  function pagoda(g,x,y,w,n,hue){
    const {c,line,rect,circle,light}=g;
    c.save();c.translate(x,y);
    let width=w;
    for(let i=0;i<n;i++){
      const h=width*.34;
      storey(g,0,-h,width,h,hue,i,true);
      eave(g,0,-h,width,hue,true);
      if(i===n-1) {
        const u=width/100, v=-h-width*.198;
        line(0,v+1,0,v-35*u,hue[0],2.4*u);
        for(let j=0;j<5;j++)circle(0,v-(3+5*j)*u,(5-j*.7)*u,hue[3]);
        circle(0,v-32*u,1.9*u,silk);
        light(0,v-32*u,17*u,.26);
      }
      c.translate(0,-h);width*=.88;
    }
    c.restore();
  }
  function house(g,x,y,w,n,hue,id){
    const {c,rect}=g;
    c.save(); c.translate(x,y);
    const h=w*.266;
    for(let i=0;i<n;i++){
      storey(g,0,-h,w,h,hue,id+i);
      eave(g,0,-h,w*(i===n-1?1:1.08),hue,false);
      c.translate(0,-h*.97);
    }
    c.restore();
  }
  function bank(g,layer){
    const {c,rect,line,circle,path,vertical,light}=g;
    if(layer===0){
      // 两岸屋脊在桥心处逐渐降低。
      pagoda(g,1210,502,157,7,temple);
      pagoda(g,404,489,113,5,distant);
      pagoda(g,1541,427,100,5,distant);
      for(let i=0;i<34;i++){
        const x=-85+i*54;
        const d=Math.min(1,Math.abs(x-800)/512);
        const y=596-141*d**2+30*hash(i+12);
        const w=68+50*hash(i*39+4);
        rect(x-w*.38,y-1,w*.76,656-y,distant[1]);
        house(g,x,y,w,1+(+(hash(i*6+9)>.53)),distant,i);
      }
      rect(-175,590,1950,67,distant[1]);
      return;
    }
    if(layer===1){
      for(let i=0;i<19;i++){
        const x=-118+i*104, d=Math.min(1,Math.abs(x-800)/512);
        const y=646-103*d*d+11*hash(i*19);
        const w=140+54*hash(i*39+3);
        rect(x-w*.38,y-2,w*.76,658-y,mid[1]);
        house(g,x,y,w,1+ +(d>.65&&hash(i*7+3)>.46),mid,i*8);
      }
      house(g,140,540,238,3,mid,3);
      house(g,1461,567,230,3,mid,27);
      rect(-170,627,1940,29,vertical(627,656,mid[1],temple[0]));
      rect(-170,628,1940,1.5,temple[3]);
      for(let x=-150;x<1760;x+=38){
        rect(x,632,26,16,'#153744');
        rect(x,630,26,1.8,mid[2]);
      }
      return;
    }
    for(const side of [-1,1]){
      c.save();c.translate(800,0);c.scale(side,1);
      rect(245,591,760,65,vertical(591,656,mid[1],ink));
      const id=20+side*17;
      house(g,323,582,141,1,temple,id*9);
      house(g,463,585,209,2,close,id);
      house(g,633,580,226,side===1?2:1,close,id*6);
      house(g,796,594,268,2,close,id*4);
      house(g,929,594,260,2,close,id*3);
      rect(249,580,760,16,vertical(580,596,'#795b41','#3a4640',deep));
      rect(249,592,760,5,ink);
      rect(249,591,760,1.5,brass);
      for(let j=0;j<=16;j++){
        const x=248+44*j;
        rect(x,596,8,60,ink);rect(x,596,2,60,'#345353');
        line(x+3,616,x+18,596,ink,5);line(x+3,616,x-6,596,ink,5);
      }
      // 店铺幌子、提灯架。
      for(const [x,y,label] of [[429,483,0],[715,440,1],[851,465,2]]){
        line(x-11,y,x+41,y-4,ink,5);line(x-11,y-2,x+41,y-6,brass,1.4);
        line(x+34,y,x+34,y+74,ink,4);
        rect(x-6,y+2,24,61,red);
        rect(x-4,y+4,20,56,brass);
        rect(x-3,y+5,18,54,'#83372b');
        c.save();c.translate(x+6,y+33);c.scale(.66,.66);
        path('M-10 -20L0 -30L10 -20L0 -10ZM-10 15Q0 2 10 15Q0 29 -10 15ZM0 -8V5',null,silk,2.2);
        circle(0,15,3,brass);c.restore();
        for(let i=0;i<4;i++)line(x-4+i*6,y+63,x-4+i*6,y+69,brass,1.8);
      }
      c.restore();
    }
  }
  function lantern(g,x,y,h,t){
    const {c,path,rect,light,circle}=g;
    c.save();c.translate(x,y);c.rotate(.075*sin(t*1.1+x*.021)+.025*cos(t*.8));c.scale(h,h);
    rect(-.9,0,1.8,10,ink);
    light(0,19,43+1.1*sin(t*2),.57);
    path('M-3 8Q-14 10 -10 25Q-7 31 0 31Q7 31 10 25Q14 10 3 8Z','#bf4726','#d47639',1);
    path('M-1 9Q-9 11 -6 25Q-5 30 0 30Q5 30 6 25Q9 11 1 9Z','#ffad51');
    rect(-2,10,4,19,'#ffe296');
    rect(-5,7,10,2.5,ink);rect(-5,30,10,2.5,ink);
    rect(-5,9,10,1,silk);rect(-5,29,10,1,silk);
    rect(-.8,32,1.6,9,brass);circle(0,38,1.7,brass);rect(-1.4,40,2.8,6,red);
    c.restore();
  }
  function lamps(g,t){
    const {c,line,path}=g;
    for(const side of [-1,1]){
      c.save();c.translate(800,0);c.scale(side,1);
      const y=side===1?342:318;
      c.save();c.translate(0,y);
      line(382,-7,382,178,ink,5);
      line(384,-7,384,170,brass,1.15);
      path('M382 4Q566 142 968 -57',null,ink,2.6);
      path('M382 3Q566 141 968 -58',null,'#b99358',.85);
      for(let j=0;j<9;j++){
        const u=.025+j*.115, v=1-u;
        lantern(g,382*v*v+2*566*v*u+968*u*u,4*v*v+284*u*v-57*u*u,.63+.67*u,t+side);
      }
      c.restore();
      for(let i=0;i<14;i++){
        const x=302+i*47;
        lantern(g,x,525-8*hash(i),.61+.24*hash(i+44),t*1.2);
      }
      c.restore();
    }
  }
  function pedestrians(g,t){
    const {c,path,rect,line,circle}=g;
    const colors=['#09232e','#542e27','#10333a','#152838','#51332b','#0c2b31'];
    for(let i=0;i<37;i++){
      const side=i%2===0?1:-1;
      const offset=hash(i+118)*626+(hash(i*9+3)-.5)*13*t;
      const dx=280+(offset%626+626)%626;
      const x=800+side*dx,scale=.48+hash(i+16)*.66;
      const col=colors[i%colors.length], bob=sin(3.8*t+i*4);
      c.save(); c.translate(x,585+4*sin(i*79));c.scale(scale,scale);
      line(-1,-9,-2+bob*3,0,ink,3.1);line(1,-9,2-bob*3,0,ink,3.1);
      c.translate(0,-Math.abs(bob)*.8);
      path('M-8 -3Q-6 -12-6 -18Q-9 -22-3 -26L3 -26Q9 -20 6 -16Q5 -10 9 -3Z',col,ink,.9);
      circle(0,-29,4.4,ink);circle(-1,-33,2.3,ink);
      if(i%4===0)path('M-9 -29Q-8 -34 0 -36L9 -29Z',ink,brass,.6);
      else if(i%4===1)line(-4,-32,5,-34,brass,1.3);
      c.restore();
    }
  }
  function draw(ctx,t,p=0){
    const q=Math.max(0,Math.min(1,p))-.5;
    for(let layer=0;layer<3;layer++){
      const top=[110,190,300][layer],height=656-top;
      if(!layers[layer]){
        const canvas=makeCanvas(2880,Math.ceil(height*1.5));
        const c=canvas.getContext('2d');
        c.scale(1.5,1.5);c.translate(160,-top);
        bank(brush(c),layer);layers[layer]=canvas;
      }
      ctx.save();ctx.translate(-[34,88,156][layer]*q,0);
      ctx.globalAlpha*=[.69,.84,1][layer];
      ctx.drawImage(layers[layer],-160,top,1920,height);
      if(layer===2){const g=brush(ctx);lamps(g,t);pedestrians(g,t);}
      ctx.restore();
    }
  }
  window.City={draw};
})();
