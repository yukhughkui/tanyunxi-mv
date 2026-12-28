/* 叹云兮 · 亭、桥、舟。所有几何使用千分之一物件宽度，人物放在两次绘制之间。 */
(() => {
  'use strict';
  const ink = '#081f27', wood = '#102e35', brass = '#c28d51', gold = '#e6bd79',
        jade = '#457b78', wine = '#772f25', pi = Math.PI, sin = Math.sin;
  const shapes = new Map();
  function shape(d) {
    let p = shapes.get(d);
    if (!p) { p = new Path2D(d); shapes.set(d, p); }
    return p;
  }
  function begin(c, x, y, w) {
    c.save(); c.translate(x,y); c.scale(w/1000,w/1000);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const m = c.getTransform ? c.getTransform() : {a:1,b:0};
    const detailed = Math.hypot(m.a,m.b) > .42;
    function paint(p,f,s,r=1) {
      if (f) { c.fillStyle = f; c.fill(p); }
      if (s) { c.lineWidth = r; c.strokeStyle = s; c.stroke(p); }
    }
    function path(d, f, s, r) { paint(shape(d),f,s,r); }
    function ell(x,y,rx,ry,f,s,r) {
      const p = new Path2D(); p.ellipse(x,y,rx,ry,0,0,pi*2); paint(p,f,s,r);
    }
    function rect(x,y,w,h,f) { c.fillStyle=f; c.fillRect(x,y,w,h); }
    function line(x,y,x1,y1,s,r=1) {
      c.strokeStyle=s; c.lineWidth=r; c.beginPath(); c.moveTo(x,y); c.lineTo(x1,y1); c.stroke();
    }
    function grad(x0,y0,x1,y1,...colors) {
      const g=c.createLinearGradient(x0,y0,x1,y1);
      colors.forEach((f,i)=>g.addColorStop(i/(colors.length-1),f));
      return g;
    }
    function pair(draw) {
      for (const a of [-1,1]) { c.save(); c.scale(a,1); draw(a); c.restore(); }
    }
    function glow(x,y,h,f,mid) {
      const g = c.createRadialGradient(x,y,.001,x,y,h);
      g.addColorStop(0,f); g.addColorStop(.34,mid); g.addColorStop(1,'rgba(255,125,41,0)');
      rect(x-h,y-h,2*h,2*h,g);
    }
    // 纱灯的光、流苏和灯身共用一个悬挂点。
    function lamp(x,y,size,t,angle) {
      c.save(); c.translate(x,y); c.rotate(angle + .018*sin(t*1.44)); c.scale(size,size);
      line(0,0,0,29,ink,2.8); line(.6,0,.6,28,brass,1);
      ell(0,15,2.7,4.5,gold); ell(0,21,1.3,1.3,wine);
      path('M-8 77L-5 84L0 86L5 84L8 77M-9 36L-7 28H7L9 36',ink,brass,1.3);
      path('M0 85L0 93L-4 97L0 100L4 97L0 93M0 101Q-5 108-4 123L1 120L4 121Q5 108 0 101','#be3924',brass,.9);
      line(0,104,0,119,'#f29341',1.2);
      const flicker = 85 + 1.9*sin(t*2.1) + .6*sin(t*4.7);
      glow(0,57,flicker,'rgba(255,217,132,.76)','rgba(255,136,42,.24)');
      const lantern = c.createRadialGradient(0,57,4,0,57,27);
      lantern.addColorStop(0,'#fff6c6'); lantern.addColorStop(.48,'#ffc570');
      lantern.addColorStop(.84,'#f68239'); lantern.addColorStop(1,'#b03924');
      path('M-9 33C-26 36-26 77-9 80H9C26 77 26 36 9 33Z',lantern,'#f2ab59',1.5);
      if (detailed) {
        path('M-6 34C-16 41-16 72-6 79M6 34C16 41 16 72 6 79M0 34V80M-19 42Q0 45 19 42M-19 70Q0 68 19 70',null,'rgba(159,73,25,.34)',.95);
        path('M0 48L6 56L0 64L-6 56Z',null,'rgba(182,78,27,.54)',1.3);
      }
      rect(-11,31,22,3,brass); rect(-11,79,22,3,brass);
      line(-10,33,9,33,gold); line(-10,79,9,79,gold); c.restore();
    }
    return {c,paint,path,ell,rect,line,grad,pair,glow,lamp,detailed};
  }

  function roof(g, t) {
    const {c,path,ell,rect,line,grad,pair,detailed}=g;
    // 攒尖顶，宝瓶与额枋。
    path('M-185 -549H185L177 -488H-177Z',wood,brass,2);
    rect(-164,-543,328,44,grad(0,-539,0,-508,ink,'#644633'));
    for (let i=-7;i<=7;i++) {
      rect(22*i-5,-539,10,28,'#102f35');
      line(22*i-5,-538,22*i-5,-516,'#936939',1.6);
    }
    rect(-174,-524,348,4,ink); rect(-174,-520,348,2,brass);
    const gourd=grad(-11,0,13,0,'#95502d',gold,'#fff0b7','#af7537','#683e28');
    path('M0 -690Q-1 -680-7 -674Q-12 -667-3 -663Q-21 -651-6 -642H6Q21 -651 3 -663Q12 -667 7 -674Q1 -680 0 -690',gourd,brass,1.5);
    ell(0,-641,15,4,gourd,brass,1);
    ell(0,-636,20,4,gourd,brass,1);
    // 两层飞檐。瓦垄由同一条三次曲线取样，保持透视和起翘一致。
    function tier(small) {
      const [span,apex,neck,low,tip] = small ? [290,-637,8,-548,-596] : [494,-517,155,-403,-474];
      const h = low-apex;
      const az = (x)=>low+(tip-low)*Math.pow(x/span,4);
      const eave = new Path2D();
      eave.moveTo(-span,tip); eave.bezierCurveTo(-span*.75,low+9,span*.75,low+9,span,tip);
      eave.lineTo(span*.73,low+24); eave.lineTo(-span*.73,low+24); eave.closePath();
      g.paint(eave,grad(0,low-41,0,low+28,wood,ink,'#412f29'),ink,3);
      const tile=grad(0,apex,0,low,ink,'#1b4951','#306366','#173b44');
      const ridge=grad(0,apex,0,low,'#996235','#f3ce89','#ae7944');
      const main=new Path2D();
      main.moveTo(-neck,apex); main.lineTo(neck,apex);
      main.bezierCurveTo(neck+span*.14,apex+.46*h,span*.75,tip+.51*h,span,tip);
      for (let j=50;j>=-50;j--) main.lineTo(j*span/50,az(j*span/50));
      main.bezierCurveTo(-span*.75,tip+.51*h,-neck-span*.14,apex+.46*h,-neck,apex);
      main.closePath(); g.paint(main,tile,wood,3);
      pair(()=>{
        const side=new Path2D();
        side.moveTo(neck,apex);
        side.bezierCurveTo(neck+span*.14,apex+.46*h,span*.75,tip+.51*h,span,tip);
        for (let j=50;j>=32;j--) side.lineTo(j*span/50,az(j*span/50));
        side.quadraticCurveTo(neck+span*.09,apex+.76*h,neck,apex);
        g.paint(side,'#07242f50');
        const n = small ? 18 : 30;
        const ribs = new Path2D(), lit=new Path2D();
        ribs.moveTo(0,apex); ribs.lineTo(0,low);
        lit.moveTo(2,apex); lit.lineTo(2,low);
        for (let j=1;j<n;j++) {
          const v=j/n, u=v<.68?v/.68:1, a=neck*u, z=span*v;
          const y1=apex+h*(.66-.18*Math.pow(v,2)), y2=az(z);
          const ctrl=(a+z)*.5-span*.048*u;
          ribs.moveTo(a,apex); ribs.quadraticCurveTo(ctrl,y1,z,y2);
          lit.moveTo(a+.8,apex+1); lit.quadraticCurveTo(ctrl+1.4,y1,z+2.8,y2);
        }
        c.save(); c.clip(main);
        g.paint(ribs,null,'rgba(5,27,34,.65)',3.8);
        if(detailed)g.paint(lit,null,'rgba(157,195,172,.48)',1.6);
        c.restore();
        const crown = new Path2D();
        crown.moveTo(0,apex); crown.lineTo(neck,apex);
        crown.bezierCurveTo(neck+span*.14,apex+.46*h,span*.75,tip+.51*h,span-8,tip+2);
        crown.quadraticCurveTo(span-20,tip+5,span-20,tip-12);
        crown.quadraticCurveTo(span-15,tip-4,span-2,tip-11);
        g.paint(crown,null,wood,9); g.paint(crown,null,ridge,3.4);
        const edge=new Path2D(); edge.moveTo(0,low);
        for(let j=1;j<=46;j++) edge.lineTo(span*j/46,az(span*j/46));
        g.paint(edge,null,ink,10);
        g.paint(edge,null,ridge,3.8);
        c.save(); c.translate(0,5); g.paint(edge,null,'#95613a',1.6); c.restore();
        if(detailed) for(let j=1;j<n;j++) {
          const x=span*j/n;
          ell(x,az(x)+5.4,2.2,2.1,gold);
        }
        // 檐铃
        c.save(); c.translate(span*.939,az(span*.939)+2);
        c.rotate(.07*sin(t*1.69+(small?.2:0))+.032*sin(t*2.78));
        const k=small?.7:1; c.scale(k,k);
        line(0,0,0,21,brass,1.5); ell(0,18,2.8,2.8,gold);
        path('M-8 32Q-5 29-5 24Q0 16 5 24Q5 29 8 32Z',brass,gold,1);
        line(0,33,0,42,brass,1.5);
        path('M0 37L3.8 44L0 59L-3.8 44Z','#cd4a32',brass,.8); c.restore();
      });
    }
    tier(true); tier(false);
    rect(-370,-392,740,17,ink); rect(-359,-378,718,4,'#985f36');
    rect(-336,-370,672,15,grad(0,-370,0,-355,'#274344',ink));
    rect(-335,-359,670,2,brass);
    for (let i=-7;i<=7;i++) {
      c.save();c.translate(i*46,-391);
      path('M-15 0H15V5H10V11H5V16H-5V11H-10V5H-15Z','#534336','#a17440',1.4);
      rect(-4,2,8,6,wood);
      c.restore();
    }
    path('M-64 -391H64L56 -382V-350L-56 -350V-382Z',ink,brass,2);
    path('M-46 -384H46L49 -381V-360L45 -356H-45L-49 -360V-381Z',wood,'#8a643c',1.3);
    path('M-33 -368H-24Q-19 -376-14 -368Q-8 -363 0 -378Q8 -363 14 -368Q19 -376 24 -368H33M-10 -364Q0 -368 10 -364',null,gold,1.6);
  }

  function balcony(g,a,b,y,rear) {
    const {c,path,ell,rect,line}=g;
    const count=Math.max(2,Math.round((b-a)/80));
    rect(a,y-52,b-a,49,rear?'rgba(8,38,43,.48)':'rgba(8,38,43,.6)');
    for(let j=0;j<count;j++) {
      c.save();c.translate(a+(b-a)*(j+.5)/count,y);
      c.scale((b-a)/count/80,1);
      const d='M-40 -26H-19L0 -44L19 -26H40M-19 -26L0 -9L19 -26M0 -44V-9M-30 -46V-8M30 -46V-8';
      path(d,null,ink,5.7); path(d,null,rear?'#52685a':'#9d7344',1.8);
      ell(0,-26,4.6,4.6,rear?jade:gold); c.restore();
    }
    for(const h of [4,49]) {
      rect(a,y-h-6,b-a,10,ink);
      rect(a,y-h-5,b-a,2,rear?'#716346':brass);
      rect(a,y-h-2,b-a,2,rear?'#455148':wine);
    }
    for(let j=0;j<=count;j++) {
      const x=a+(b-a)*j/count;
      rect(x-6,y-65,12,65,ink); rect(x-4,y-61,2.6,57,rear?'#64654f':'#9b6941');
      rect(x-9,y-65,18,6,wood); rect(x-9,y-65,18,1.8,rear?'#8e8557':gold);
      ell(x,y-70,5.7,6.3,rear?'#71765a':brass,wood,1.3);
    }
  }

  function pavilion(c,x,y,w,t=0,opts={}) {
    const g=begin(c,x,y,w), {path,rect,grad,ell,pair,line,lamp,glow,paint}=g;
    if(!opts.front) {
      // 悬挑木台和入水石础
      pair(()=>{
        for(const x of [104,294]) {
          c.save();c.translate(x,0);
          rect(-20,21,40,94,grad(-20,0,20,0,ink,'#294747',ink));
          rect(-25,66,50,49,'#18363b'); rect(-27,66,54,7,'#45625b');
          path('M-67 26Q-23 31-19 65H19Q23 31 67 26Z',ink,'#385555',2);
          rect(-31,32,62,8,'#234046'); c.restore();
        }
        path('M185 -364H205V-14H185Z',grad(185,0,205,0,'#553528','#512e24',ink));
        rect(181,-332,28,8,ink); rect(181,-331,28,2,brass);
        rect(183,-44,24,33,ink); rect(183,-44,24,2,brass);
        path('M191 -348H108V-338H145V-319H166V-302H190',null,wood,6);
        path('M166 -339V-319H191M132 -346Q165 -338 182 -308',null,'#755935',2.3);
        path('M-1 -346H190V-336H-1',wood,'#745332',1);
        path('M195 -352H290L226 -309L203 -250H195Z','rgba(82,67,48,.4)');
        rect(205,-358,63,332,grad(205,0,268,0,'rgba(8,29,32,.08)','rgba(8,29,32,.52)'));
      });
      balcony(g,-269,269,-25,true);
      path('M-392 1L-283 -29H283L392 1V20H-392Z',grad(0,-29,0,6,'#163235','#61543f','#a9794c'),ink,3);
      path('M-390 -1H390V26H-390Z',grad(0,-1,0,26,'#174044',ink),ink,2);
      rect(-361,24,722,9,'#10282e'); rect(-364,24,728,2,'#916439');
      rect(-393,1,786,3,'#e2b578'); rect(-391,7,782,2,'#82492f');
      rect(-378,19,756,1.7,'#725b3e');
      for(let i=-8;i<=8;i++) ell(i*45,14,2.35,2.35,brass);
      roof(g,t);
      c.restore(); return;
    }
    pair(side=>{
      const curtain=new Path2D(), fold=new Path2D(), edge=new Path2D();
      const a=18*sin(t*.93+.8)*side, b=24*sin(t*1.21+1.4)*side;
      // 帘边及下摆根据独立的相位摆动。
      curtain.moveTo(125,-355); curtain.lineTo(303,-355);
      curtain.lineTo(302,-160); curtain.bezierCurveTo(295+a,-98,313+b,-69,340+b,-33);
      curtain.quadraticCurveTo(309+b,-4,247+a,-16);
      curtain.bezierCurveTo(265+b,-52,285+a,-109,268,-159);
      curtain.bezierCurveTo(201+a,-182,154+a,-263,125,-355);
      curtain.closePath();
      paint(curtain,grad(130,0,330,0,'rgba(241,201,142,.28)','rgba(213,164,103,.61)','rgba(153,72,39,.78)','rgba(255,210,142,.52)'),'rgba(255,222,164,.48)',1.8);
      for(const i of [0,1,2,3]) {
        fold.moveTo(149+i*34,-355); fold.quadraticCurveTo(176+i*30+a,-221,274+i*5,-160);
        fold.quadraticCurveTo(294+a,-85,263+b+i*17,-23);
      }
      c.save(); c.clip(curtain); paint(fold,null,'rgba(96,40,22,.32)',6);
      c.translate(-3.6,0); paint(fold,null,'rgba(255,228,168,.27)',3); c.restore();
      edge.moveTo(133,-355); edge.bezierCurveTo(162+a,-261,208+a,-186,270,-162);
      edge.bezierCurveTo(292+a,-94,282+b,-71,257+a,-22);
      paint(edge,null,'rgba(255,220,161,.76)',1.45);
      path('M261 -168Q280 -163 302 -171V-159Q292 -152 266 -156Z',wine,brass,2);
      path('M268 -161Q245 -160 246 -141Q248 -133 268 -161Q243 -127 255 -97',null,'#c2472e',3.6);
      // 红木柱、垂花、斗拱
      rect(280,-361,31,339,grad(279,0,311,0,'#502a22','#9f4930','#672b20','#321f1c',ink));
      rect(280,-357,1.6,327,'#ba8050');
      path('M221 -370H371V-358H350V-344H335V-332H318V-315H274V-332H257V-344H241V-358H221Z',wood,ink,3);
      path('M220 -366H370M241 -352H350M259 -339H333M276 -320H315',null,brass,3);
      path('M277 -329H315L311 -310H280Z','#824227',brass,1.2);
      path('M286 -325L296 -316L306 -325Z',gold);
      for(const h of [-297,-47]) {rect(279,h,33,7,brass);line(279,h+2,312,h+2,gold,1.4);}
      rect(271,-36,49,29,wood); rect(269,-37,53,7,'#44605b');
      rect(266,-15,59,11,ink); rect(266,-16,59,2,brass);
      balcony(g,154,350,0,false);
      glow(264,-274,133,'rgba(255,168,64,.18)','rgba(255,124,41,.10)');
      lamp(228,-355,1.05,t+side*.38,side*(.055*sin(t*.95)+.016));
    });
    c.restore();
  }

  function bridge(c,x,y,w,t=0,opts={}) {
    const g=begin(c,x,y,w), {path,rect,grad,pair,line,ell,paint,detailed}=g;
    const deck=x=>.000368*x*x;
    function arc(y) {
      const p = new Path2D(); p.moveTo(-500,92+y); p.quadraticCurveTo(0,-92+y,500,92+y); return p;
    }
    function rail(front) {
      const offset=front ? 3 : -9, color=front ? '#375957':'#5b7870';
      const posts=14, delta=1000/posts;
      for(let i=0;i<=posts;i++) {
        const xx=i*delta-500, yy=deck(xx)+offset;
        if(i>0) {
          // 透雕望柱和抱鼓石。
          const sep=xx-delta*.5, center=deck(sep)+offset;
          c.save();c.translate(sep,center); c.transform(1,.000736*sep,0,1,0,0);
          path('M-37 -29H37V-4H-37Z',front?'rgba(9,39,44,.41)':'rgba(41,80,81,.58)');
          if (detailed) {
            const rail='M-29 -4L-18 -16L-8 -4H8L18 -16L29 -4M-18 -16L-9 -26L0 -16L9 -26L18 -16M0 -16V0';
            path(rail,null,wood,5);path(rail,null,front?'#a58a58':'#738e7f',1.9);
          }
          c.restore();
        }
      }
      paint(arc(offset-27),null,ink,10);
      paint(arc(offset-29),null,color,5.5);
      paint(arc(offset-31),null,front?'#c7ae76':'#a1a77e',1.7);
      paint(arc(offset-4),null,ink,8);paint(arc(offset-6),null,color,3);
      for(let i=0;i<=posts;i++) {
        const xx=i*delta-500, yy=deck(xx)+offset;
        c.save();c.translate(xx,yy);
        rect(-5,-37,10,37,ink);rect(-4.5,-36,6.7,35,color);
        rect(-4.5,-35,1.6,32,front?'#879783':'#779e91');
        rect(-8,-5,16,6,wood);rect(-7,-36,14,5,wood);
        rect(-7,-37,14,1.6,front?brass:'#98ab94');
        if(front) {
          ell(0,-41,4.1,4.8,'#af8853',wood,1.5);
          line(-1,-44,-1,-42,'#ffdfa3',1.1);
        }
        c.restore();
      }
    }
    if(opts.front) {rail(true); c.restore();return;}
    rail(false);
    const outline=new Path2D();
    outline.moveTo(-500,92);outline.quadraticCurveTo(0,-92,500,92);
    outline.lineTo(500,180);
    outline.ellipse(0,180,260,132,0,0,pi,true);
    outline.lineTo(-500,180);outline.closePath();
    const ring=(a,b)=>{const p=new Path2D();p.ellipse(0,180,a,b,0,pi,2*pi);return p;};
    c.save(); c.lineCap='butt';
    paint(ring(254,128),null,'#0a252c',18);
    paint(ring(248,121),null,'#305152',2.5);
    c.restore();
    paint(outline,grad(0,10,0,180,'#4d6f69','#2c5152','#153b44',ink),ink,2);
    c.save(); c.clip(outline);
    if(detailed) {
      for(let i=0;i<8;i++) {
        const y=15+22*i;
        line(-500,y,500,y,'rgba(3,24,32,.45)',2.4);
        line(-500,y+1.4,500,y+1.4,'rgba(207,181,132,.19)',1.1);
        for(let j=-7;j<=7;j++) {
          const x=j*79+(i%2)*38+13*sin(i*2.4+j*3.7);
          line(x,y,x-1,y+22,'rgba(3,24,32,.53)',1.9);
          if(sin(i*47+j*21)>.2)rect(x+1,y+1,73,20,'rgba(153,158,121,.09)');
        }
      }
    }
    const arch=ring(260,132);arch.ellipse(0,180,300,157,0,0,pi,true);arch.closePath();
    paint(arch,grad(0,22,0,180,'#607c6d','#416260','#214549'),ink,3.3);
    const seams=new Path2D();
    for(let j=1;j<29;j++) {
      const a=j*pi/29;
      seams.moveTo(-Math.cos(a)*260,180-sin(a)*132);
      seams.lineTo(-Math.cos(a)*300,180-sin(a)*157);
    }
    paint(seams,null,'#143639',2.7);
    if(detailed) {c.save(); c.translate(2,0); paint(seams,null,'#83937a',1.5); c.restore();}
    paint(ring(299,156),null,'#988858',2.2);paint(ring(261,133),null,'#c0965b',2);
    path('M-20 18H20L14 52H-14Z','#244548','#bf975b',2);
    path('M0 24L10 35L0 45L-10 35Z',brass,wood,1.8);
    pair(()=>{
      path('M255 168H311V181H255Z',wood,ink,2);
      line(254,168,313,168,'#897748',2.4);
      ell(383,117,28,28,'#37575a',ink,2.2);ell(383,117,23,23,ink,'#a98856',2.5);
      path('M363 117H403M383 97V137M373 99V107H365M393 99V107H401M373 135V127H365M393 135V127H401',null,'#506759',4);
      ell(383,117,7,7,wood,brass,2.5);
    });
    c.restore();
    paint(arc(6),null,ink,16); paint(arc(9),null,'#a68d5e',2);
    paint(arc(-4),null,'#516e62',14); paint(arc(2),null,'#d3b77c',2.2);
    paint(arc(-9),null,'#b6ae7d',1.4);
    c.restore();
  }

  function boat(c,x,y,w,t=0,opts={}) {
    const g=begin(c,x,y,w), {path,rect,grad,line,ell,lamp,glow,detailed}=g;
    if (!opts.front) {
      // 乌篷下的舱门与竹帘，在船头甲板上留出站人的位置。
      path('M-496 -141Q-409 -88-217 -85Q307 -73 470 -134L425 -53H-442Z',wood,brass,3.2);
      path('M-424 -90Q-58 -76 404 -95L365 -54H-407Z',grad(0,-90,0,-54,'#82603e','#a88152','#352e27'),ink,3);
      path('M-409 -74Q-12 -55 406 -85',null,'#d29e5c',1.6);
      path('M-329 -84Q-330 -254-213 -269L-13 -265Q94 -255 97 -80Z',grad(0,-240,0,-80,'#351e18',ink,'#132d2f'),ink,6);
      path('M-220 -225H62Q80 -206 81 -176V-91H-220Z',grad(0,-224,0,-88,'#654328','#e89442','#ffce70','#77472e'));
      for(let i=-215;i<84;i+=20) {
        rect(i,-226,4,137,'#422e28');
      }
      for(const y of [-207,-184,-121,-109]) rect(-220,y,301,4,'#46332c');
      path('M-126 -247V-80M-36 -247V-80M42 -236V-80',null,ink,12);
      path('M-123 -242V-80M-33 -242V-80M45 -236V-80',null,'#a96c37',2.8);
      path('M-148 -244H12Q-28 -227-43 -185Q-72 -116-131 -109Z',wood,brass,2);
      path('M16 -233Q-57 -209-24 -87H9Q-9 -155 16 -233Z','#9a3d2a',brass,2);
      path('M-17 -188Q-33 -149-18 -111M-8 -200Q-26 -146-10 -102',null,'#e07e47',2);
      // 篷顶的织纹与横向竹骨。
      const cover='M-385 -94Q-383 -259-269 -271Q-145 -286 7 -272Q67 -266 87 -217Q66 -229 35 -227Q10 -229-5 -219Q-81 -159-87 -71Q-229 -73-385 -94Z';
      path(cover,grad(0,-273,-10,-81,'#638680','#315a5a','#1a4046','#0a252e'),ink,6);
      if(detailed) {
        c.save();c.clip(shape(cover));
        for(let i=0;i<18;i++) {
          c.save(); c.translate(0,-271+10*i+.072*i*i);
          path('M-393 -8Q-221 6 15 -2',null,'#0b2832a6',3.4);
          path('M-393 -7Q-221 7 15 -1',null,'#cdba8178',1.3);c.restore();
        }
        c.restore();
      }
      for(let i=0;i<5;i++) {
        c.save(); c.translate(72*i,0); c.transform(1,0,0,1+.047*i,0,12*i);
        const rib='M-380 -95Q-381 -229-290 -267';
        path(rib,null,ink,10);path(rib,null,'#956539',5.8);
        c.translate(1.4,0);path(rib,null,'#e1ba74',1.8);
        c.restore();
      }
      const lip='M-94 -76Q-90 -181-22 -222Q47 -261 78 -188Q92 -156 90 -79';
      path(lip,null,ink,17);path(lip,null,'#9d6438',10);
      path(lip,null,'#d9a258',2.4);
      path('M-383 -96Q-233 -74-90 -75',null,ink,10);
      path('M-383 -96Q-233 -74-90 -75',null,'#a06a3b',3.5);
      c.save(); c.translate(-336,-156); c.transform(1,.07,-.25,1,0,0);
      ell(0,0,24,31,ink,brass,2.6);
      ell(0,0,19.5,26,grad(0,-26,0,25,'#ad5d31','#ffc266','#a65f31'),wood,2.5);
      path('M-14 -18V17M14 -18V17M-20 0H20M-12 0L0 -14L12 0L0 14ZM0 -26V26',null,wood,3.7);
      c.restore();
      glow(24,-144,129,'rgba(255,178,62,.46)','rgba(235,115,28,.12)');
      // 船头的提灯挂在向内弯曲的竹竿上。
      const pole='M419 -79Q418 -219 374 -255Q348 -275 323 -254Q311 -245 318 -240Q326 -236 328 -244';
      path(pole,null,ink,8.3);path(pole,null,'#a97545',3.1);
      path('M403 -190L414 -193M371 -248L376 -256M412 -135L421 -138',null,gold,3.7);
      lamp(342,-263,1.14,t,.045*sin(t*1.2+.5));
      c.restore();return;
    }
    // 船舷弯成一笔，下缘收在水线上。
    const hull='M-496 -138Q-430 -75-139 -63Q318 -43 484 -150L499 -147Q480 -88 421 -40Q374 -7 315 -3Q-7 12-356 -6Q-444 -31-496 -138Z';
    path(hull,grad(0,-130,0,0,'#6d3b27','#352a23','#4c3427','#142e30','#081d25'),ink,5);
    const gunwale='M-493 -138Q-430 -75-139 -63Q318 -43 484 -150L494 -149';
    path(gunwale,null,ink,13);path(gunwale,null,'#8e512b',7.8);path(gunwale,null,'#e3b671',2.9);
    path('M-478 -112Q-391 -47-140 -48Q346 -23 485 -128M-456 -81Q-405 -45-341 -32T-119 -15Q376 3 457 -77',null,'#a37041',2.6);
    path('M-434 -74Q-368 -41-172 -32T243 -38Q365 -47 427 -76',null,'#326064',8);
    path('M-439 -76Q-396 -47-332 -46Q-383 -60-383 -43Q-379 -29-361 -40M435 -82Q397 -51 312 -49Q373 -53 378 -65Q382 -84 361 -70Q351 -61 360 -59',null,brass,3.6);
    if(detailed)for(let i=-7;i<8;i++) {
      const u=i*41, v=-27-(u*u)*.00017;
      ell(u,v,3.5,3.5,'#c3904a',ink,1.5);
    }
    path('M-65 -49H70L60 -14H-54Z',wood,brass,2.5);
    path('M-49 -34H-28L-18 -26L0 -42L18 -26L28 -34H50M-20 -34L0 -21L20 -34',null,gold,2.2);
    ell(0,-31,3.8,3.8,'#b73322');
    glow(345,-92,74,'rgba(245,136,57,.22)','rgba(245,116,48,.08)');
    c.restore();
  }
  window.Arch = {pavilion,bridge,boat};
})();
