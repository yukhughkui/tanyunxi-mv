/* 云笺。两幕俯拍的桌面用静态底片，笔锋按下列手写笔路逐笔行进。*/
(() => {
  'use strict';
  const {sin,cos,PI,min,max} = Math;
  const clamp = x => min(1,max(0,x));
  const ease = x => (x=clamp(x),x*x*(3-2*x));
  const mix = (a,b,f) => a+(b-a)*f;
  const gold='#d4a45e', cream='#ffedc1', green='#173b3a', ink='#102825';
  let seed, plate, cachedMode;
  function random(){ seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296; }
  function grad(c,x,y,u,v,...colors) {
    const g=c.createLinearGradient(x,y,u,v);
    colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g;
  }
  function glow(c,x,y,w,h,a,b='#0000'){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,a);g.addColorStop(1,b);
    box(c,-1,-1,2,2,g);c.restore();
  }
  function box(c,x,y,w,h,f,s,b=1){
    if(f){c.fillStyle=f;c.fillRect(x,y,w,h)}
    if(s){c.strokeStyle=s;c.lineWidth=b;c.strokeRect(x,y,w,h)}
  }
  function draw(c,d,f,s,b=1){
    const p=typeof d==='string'?new Path2D(d):d;
    if(f){c.fillStyle=f;c.fill(p)}
    if(s){c.strokeStyle=s;c.lineWidth=b;c.stroke(p)}
  }
  function dot(c,x,y,w,h,f,rot=0,s,b){
    const p=new Path2D();p.ellipse(x,y,w,h,rot,0,PI*2);draw(c,p,f,s,b);
  }
  function edge(c,x,y,w,h,color,b=1){
    box(c,x,y,w,h,null,color,b);
    box(c,x+6,y+6,w-12,h-12,null,color,b*.6);
    for(const i of [0,1])for(const j of [0,1]){
      c.save();c.translate(x+i*w,y+j*h);c.scale(i?-1:1,j?-1:1);
      draw(c,'M0 52H18V34H36V17H17V26H26M52 0V18H36M3 3H12V12H3Z',null,color,b*1.55);
      c.restore();
    }
  }
  function paper(c,x,y,w,h){
    c.save();c.shadowColor='#090c0bd4';c.shadowOffsetX=10;c.shadowOffsetY=24;c.shadowBlur=40;
    box(c,x,y,w,h,'#dbb778');c.restore();
    box(c,x,y,w,h,grad(c,x,y,x+w,y+h,'#c68b55','#ebc68a','#fff0c7','#fbe3af','#e0b273'));
    glow(c,x+.48*w,y+.4*h,w*.58,h*.5,'#fff5d784');
    for(let i=0;i<15000;i++){
      const X=x+random()*w,Y=y+random()*h;
      if(i%11===0)dot(c,X,Y,.85+random()*2,.42,'#843c181e',random()*PI);
      else box(c,X,Y,.55+random()*2,.8+random(),i%2?'#ad6c3015':'#fffdd03a');
    }
    for(let i=0;i<550;i++){
      const X=x+random()*w,Y=y+random()*h;
      dot(c,X,Y,1+random()*3,.53+random()*1.2,i%3?'#9d571c34':'#fff9bdad',random()*PI);
    }
    for(let i=y;i<y+h;i+=6.5)box(c,x,i,w,.5,'#854b2815');
  }
  function desk(c,m){
    box(c,-160,-160,1920,1220,grad(c,50,0,1530,960,'#102b2d','#194044','#0a272d','#173f41'));
    for(let i=-200;i<1300;i+=10){
      draw(c,`M-170 ${i}Q450 ${i+10} 1040 ${i-24}T1800 ${i-26}`,null,'#89ab9224',.6);
    }
    c.save();c.translate(m?84:1162,-260); c.rotate(m?.22:-.24);
    box(c,-220,0,510,1600,grad(c,-220,0,290,0,'#371b1f','#973834','#852a29','#5a2327','#341d21'));
    for(let j=0;j<26;j++)for(let i=-3;i<=3;i++){
      const x=i*66+34,y=j*66+23;
      c.save();c.translate(x,y);
      draw(c,'M0 -32L32 0L0 32L-32 0ZM0 -19Q1 -3 18 0Q2 1 0 19Q-1 2 -18 0Q-2 -2 0 -19Z',null,'#eeb27339',1.2);
      dot(c,0,0,3.7,3.7,'#e6a34c41');c.restore();
    }
    for(const x of [-212,-202,-193,273,280,285])box(c,x,0,2,1550,'#b98246');
    c.restore();
  }
  function ridge(c,x,y,w,h,f,s){
    const p=new Path2D();p.moveTo(x,y);
    for(let i=0;i<=90;i++){
      const u=i/90;
      p.lineTo(x+w*u,y-h*sin(PI*u)*(.58+.13*sin(u*19+5)+.23*cos(u*11+1)+.055*sin(u*54)+random()*.042));
    }
    p.lineTo(x+w,y+52);p.lineTo(x,y+52);
    draw(c,p,grad(c,0,y-h,0,y+11,f,s,'#ffedbe00'));
  }
  function pine(c,x,y,h,shade) {
    c.save();c.translate(x,y);c.scale(h/100,h/100);
    draw(c,'M0 1L-7 -36L-2 -65L-6 -90M-2 -43Q-31 -45 -32 -59M-1 -60Q20 -55 21 -64M-2 -76L-19 -81',null,shade,3.2);
    for(let i=0;i<7;i++){
      const X=(i%2===0?1:-1)*(6-i)*5-4,Y=-38-i*9;
      for(let j=0;j<13;j++)dot(c,X+random()*27-13,Y+random()*7,random()*11+4,random()*3+1,shade,-.1);
    }
    c.restore();
  }
  function painting(c){
    c.save();c.beginPath();c.rect(270,123,930,531);c.clip();
    dot(c,608,295,62,62,grad(c,0,230,0,362,'#c14b2e','#e48348','#ffce86'));
    ridge(c,222,433,580,203,'#849988','#91a3979a');
    ridge(c,91,460,573,355,'#365154','#45757796');
    ridge(c,351,512,459,181,'#477071','#54817c70');
    ridge(c,147,551,418,307,'#214347','#345e58af');
    for(let i=0;i<136;i++){
      const x=270+random()*444,y=482+random()*156;
      box(c,x,y,random()*94,random()*2,i%3?'#13454a40':'#fff7ccca');
    }
    for(let i=0;i<6;i++){
      c.save();c.translate(593+i*25,374-21*sin(i*.83)-i*7);const r=.46+.4*random();c.scale(r,r);
      draw(c,'M-15 -8Q-5 -7 0 1Q9 -7 17 -6Q4 -2 0 5L-6 -2Z',ink);c.restore();
    }
    draw(c,'M234 329L311 427L345 436L380 498L414 504L421 536L520 560L261 566Z',grad(c,0,395,0,573,'#1c3e3e','#376259','#ffe4af00'));
    for(let i=0;i<11;i++) pine(c,303+i*10,420+11*i,28+random()*69,'#143d3cb9');
    for(let i=0;i<45;i++){
      const X=284+random()*105,Y=542+random()*100;
      dot(c,X,Y,9+random()*23,1+random()*8,'#203d38a5',-.2);
    }
    c.save();c.translate(583,551);
    draw(c,'M-56 -8Q10 0 61 -9L42 3Q4 7 -42 3Z',ink);
    draw(c,'M-33 -5Q-20 -39 12 -24L23 -5Z','#6f4d31',ink,1.8);
    for(let i=-19;i<14;i+=6)draw(c,`M${i} -24l8 17`,null,'#eda85c88',1.3);
    draw(c,'M31 -4L36 -28L40 -22L44 -5M28 -26L36 -34L47 -26Z',ink);
    draw(c,'M22 -28L60 7M-57 7L64 7M-18 12H35',null,ink,1.6);c.restore();
    c.restore();
  }
  function scroll(c){
    paper(c,198,75,1180,623);
    for(const x of [195,1246]){
      box(c,x,75,125,623,grad(c,x,0,x+125,0,'#1d4244','#35706b','#173e40'));
      for(let j=0;j<22;j++) for(let i=0;i<4;i++){
        const X=x+16+29*i,Y=90+j*28;
        dot(c,X,Y,15,13,null,0,'#d5a45786',.95);
        dot(c,X,Y,9,9,null,0,'#d5a45786',.95);
        dot(c,X,Y,3.4,3.4,'#d5a45786');
      }
      for(const d of [9,14,115,119])box(c,x+d,75,1.6,623,gold);
    }
    edge(c,337,94,889,582,'#a05833a8',1.7);
    painting(c);
    for(const x of [208,1362]){
      glow(c,x+19,390,82,455,'#130e0ff1');
      box(c,x-20,14,40,751,grad(c,x-20,0,x+20,0,'#2b1516','#9c5636','#542424','#2f1517'));
      for(const y of [14,42,51,64,711,723,744])box(c,x-22,y,44,y===14||y===744?15:5,grad(c,x-20,0,x+20,0,'#5e331f',gold,cream,'#bd8038','#633719'));
      box(c,x-38,74,76,626,grad(c,x-38,0,x+38,0,'#744828','#e0ad70','#fce0a4','#e8b375','#7e482a'));
      for(const y of [74,79,102,108,660,666,693])box(c,x-39,y,78,5,grad(c,x-32,0,x+38,0,'#6e3a25',gold,cream,'#a86435'));
    }
  }
  window.Letter = Object.freeze({
    desk(c, female=false) {
      seed = female ? 7319 : 1947;
      c.save();
      desk(c, female);
      c.restore();
    },
    scroll(c) {
      seed = 59173;
      c.save();
      scroll(c);
      c.restore();
    },
    draw, grad, box, dot, glow
  });
})();
