/* 原创人物 · 风中双影
 * x,y = 足底，h = 含冠总高，t = 秒。内部坐标以身高 1000 为基准。
 * flip 镜像，wind 风力，reach 伸手 0…1，tilt 低头弧度，closed 闭眼，smile 微笑 0…1。
 */
(() => {
  'use strict';
  const paths = new Map();
  const { sin, cos, PI, max, min } = Math;

  function person(c, x, y, h, t, opt, male) {
    const wind = min(2, max(0, opt.wind ?? 1));
    const reach = min(1, max(0, opt.reach || 0));
    const smile = min(1, max(0, opt.smile || 0));
    const w = wind * sin(t*1.65 + (male ? .5 : 0));
    const k = wind * cos(t*1.29 + (male ? 0 : .8));
    const v = wind * sin(t*2.39-1.8);
    const breathe = sin(t*1.56 + (male ? .7 : 0));
    const outline = '#361e24', ink = '#0a1921';
    const gold = '#d8a355', pearl = '#fff1bf', bronze = '#965637';
    const deep = male ? '#081f2b' : '#631f2c';
    const main = male ? '#154750' : '#ac3030';
    const silk = male ? '#2f6e70' : '#da5341';
    const light = male ? '#65a39b' : '#f48857';
    const lining = male ? '#0c303b' : '#85262e';
    const skin = male ? '#edb784' : '#ffdcac';

    // Only reusable, static curves are interned.
    function curve(d, fill, stroke, width = 1, live = false) {
      let p = !live && paths.get(d);
      if (!p) {
        p = new Path2D(d);
        if (!live) paths.set(d, p);
      }
      if (fill) { c.fillStyle=fill; c.fill(p); }
      if (stroke) { c.lineWidth=width; c.strokeStyle=stroke; c.stroke(p); }
    }
    const move = (d, a, b, r) => curve(d,a,b,r,true);
    const line = (d, col, r) => curve(d,null,col,r);
    const dash = (d, col, r) => move(d,null,col,r);
    function dot(X,Y,R,F,H=R,rot=0) {
      c.fillStyle=F; c.beginPath(); c.ellipse(X,Y,R,H,rot,0,PI*2); c.fill();
    }
    function gr(a,b,d,e,...colors) {
      const g = c.createLinearGradient(a,b,d,e);
      colors.forEach((color,i) => g.addColorStop(i/(colors.length-1), color)); return g;
    }
    const metal = gr(-22,13,-57,100,pearl,gold,'#aa5f32',pearl);
    const hair = gr(-130,200,25,115,'#0c1b25','#142835','#0d1721','#211e27');
    const flesh = gr(23,143,90,102,'#bc6750',skin,'#ffebc3');

    function flower(X,Y,r,petal,turn=0) {
      c.save(); c.translate(X,Y); c.rotate(turn); c.scale(r/10,r/10);
      curve('M0 -3C-9 -16 9 -16 0 -3C10 -15 18 -1 3 -1C19 3 7 15 2 3C6 18 -9 13 -2 3C-13 14 -17 -2 -3 -1C-18 -2 -10 -15 0 -3Z',petal,pearl,.48);
      dot(0,0,3.8,gold); dot(-.6,-.7,1.9,pearl); c.restore();
    }
    function diamond(X,Y,r) {
      c.save(); c.translate(X,Y); c.scale(r/10,r/10);
      curve('M0 -15L9 0L0 15L-9 0Z',gold,pearl,.7);
      curve('M0 -10L5 0L0 10L-5 0Z',male ? '#16887c' : '#ba3625');
      dot(-1,-2,1.8,pearl); c.restore();
    }
    function strand(X,Y,L,A,drop) {
      c.save(); c.translate(X,Y); c.rotate(A);
      line('M0 0L0 1',gold,1); // anchor
      dash('M0 0V'+L,gold,1.12);
      for (let i=6;i<L;i+=9) dot(0,i,1.65,pearl);
      dot(0,L,3.2,gold); dot(-.4,L-.6,1.8,pearl);
      dot(0,L+8,3.2,drop,5.8); dot(-1,L+7,1,pearl,2);
      c.restore();
    }

    function face() {
      // The throat turns into the silk collar at the shoulder.
      curve('M-9 112Q18 153 -24 191L33 228L66 213Q44 174 54 134Z',
        gr(20,185,55,151,'#ae5442','#e89d73',skin),outline,.95);
      curve('M9 146Q35 182 54 174L52 147Z','#88443596');
      const profile = male
        ? 'M1 60Q39 23 82 66Q95 80 92 98C89 104 92 111 96 115L104 124Q108 129 95 130Q94 134 96 136Q98 138 93 140Q97 143 92 146Q90 148 91 151Q93 163 83 164L52 159L15 139Q-14 115 1 60Z'
        : 'M-2 65Q53 25 86 77Q93 89 91 100C88 106 90 111 94 115L101 123Q105 128 93 129Q92 132 94 134Q96 136 92 137Q95 140 91 143Q89 144 89 147Q90 157 81 157Q55 154 34 137L10 135Z';
      curve(profile,flesh,'#69332c',1.28);
      curve(male ? 'M18 96L69 70L44 111L38 139L29 128Z':'M9 98Q43 105 71 68Q57 98 31 129L37 140Z','#bd67504f');
      const blush = c.createRadialGradient(66,125,0,66,125,21);
      blush.addColorStop(0,male ? '#cd57344a':'#f3654b85'); blush.addColorStop(1,'#ec795300');
      c.save(); c.globalAlpha*=.65+.35*smile;
      dot(66,125-smile*3,23,blush,21,-.27); c.restore();
      curve('M82 126Q86 124 90 128Q87 126 82 126','#924d43');
      line('M94 117L100 124',pearl,.93);
      c.save();
      c.translate(male ? 93:92,male ? 139:137);
      c.transform(1+smile*.23,smile*.24,0,1,0,0);
      c.translate(male ? -93:-92,male ? -139:-137);
      curve(male ? 'M78 138Q87 137 95 136Q98 138 93 140Q96 143 92 144Q88 144 85 140L78 138':'M79 135Q85 136 89 133Q95 132 94 136L92 137Q94 141 90 142Q87 142 84 137Z',
        male ? '#9a5044':'#ae2d2d');
      move(male ? `M78 138Q85 ${138.5+smile*2.6} 94 139`:`M79 135Q85 ${138+smile*1.42} 93 137`,null,'#6c2d2a',.91);
      c.restore();
      line(male ? 'M89 142L92 142':'M89 140L91 140','#ffd5a2',.89);
      curve(male ? 'M44 86Q69 93 87 98Q88 104 80 101Q70 97 57 95Z':'M46 98Q59 85 82 96Q85 100 79 98Q62 89 46 98',outline);
      const blink = opt.closed ? 1 : max(0,1-Math.abs(((t+(male ? 1.9 : .62))%4.93)-2.5)*9);
      c.save(); c.translate(76,108); c.scale(1,1-smile*.24); c.rotate(smile*.058); c.translate(-76,-108);
      c.save(); c.translate(74,112); c.scale(1,1-blink*.99); c.translate(-74,-112);
      curve('M60 108Q69 103 81 108L82 113Q76 117 60 108','#fff0cf');
      dot(77,110,4.25,'#542b22',4.7); dot(77,109.3,3.2,'#271e24',3.7);
      dot(78.6,110.7,1.18,'#fff8c7'); dot(75.4,112,1,'#ae692d');
      line('M71 114Q76 116 81 113','#b2604a',.82);
      c.restore();
      move(`M53 ${102+blink*5}Q64 ${105+blink*6} 69 ${105+blink*6}Q80 ${105+blink*7} 87 ${109+blink}Q82 ${109+blink*3} 82 ${113-blink}Q77 ${107+blink*7} 67 ${108+blink*5}Q60 ${109+blink*3} 53 ${102+blink*5}`,'#301e25');
      if (!male) {
        line('M58 101Q71 99 79 103','#975440',.85);
        move(`M66 ${107+blink*5}L52 ${106+blink*3}L62 ${109+blink*4}L56 ${109+blink*4}L69 ${110+blink*4}Z`,outline);
        dot(58,117,1.04,'#a44037');
      }
      c.restore();
      // Silk-black hair, with combed highlights.
      curve(male
        ? 'M-38 173C-45 137 -79 115 -52 64Q-43 33 9 30Q65 32 87 71L81 78L74 69Q45 74 40 99L32 120L27 106L4 110L8 149Z'
        : 'M-42 160Q-39 141 -58 109C-96 26 62 1 89 78Q84 83 76 68Q58 105 30 108Q40 138 23 150L22 124L-3 135L-18 156Z',hair,ink,1.5);
      curve('M5 119C-1 91 26 101 25 120Q25 139 13 130Z',flesh,outline,1.2);
      line('M12 122Q3 104 16 109Q23 114 16 120L20 124','#934832',1.04);
      curve(male ? 'M27 59Q45 73 34 106Q35 131 51 145Q23 132 24 98Z':'M33 76Q41 98 30 129Q27 137 43 150Q22 143 23 119Z',hair);
      line(male ? 'M-48 113Q-39 60 22 43M-44 93Q-14 45 58 50M49 58Q66 60 77 70M30 92Q40 77 65 68'
        : 'M-48 123C-78 56 39 67 62 48M-47 137Q-39 81 25 74Q53 72 65 50M25 94Q67 80 69 54M-34 50Q-1 27 49 42','#35505a',1.34);
      line(male ? 'M-31 75Q-4 46 36 47M-31 88Q-1 55 43 50M33 109Q32 90 50 78':'M-43 100Q-29 73 2 72M18 74Q45 68 52 60M38 93Q63 78 70 61',
        '#bb987365',.88);
      line('M35 95Q22 131 50 148','#1b1c28',.9);
      if (!male) {
        dash(`M63 60Q78 79 54 115Q39 138 ${69-w*9} ${161+k*8}`,'#321e23',1.08);
      } else {
        dash(`M79 68Q60 78 56 95Q46 121 ${63-w*6} ${137+k*7}`,ink,1.34);
      }
    }

    function crown() {
      if (male) {
        curve('M-48 46Q-57 -1 -18 3Q19 3 12 35Z',hair,ink,1.6);
        curve('M-50 39L-58 17L-40 26L-34 11L-17 23L-3 7L6 23L19 13L14 36Z',
          gr(-56,30,19,23,bronze,gold,pearl,bronze),'#754732',1.33);
        curve('M-48 36L-52 26L-38 32L-33 20L-15 29L-4 16L-1 31L13 21L10 34Z','#192a33');
        line('M-83 34L41 21',gold,3); line('M-84 33L41 20',pearl,.8);
        diamond(-20,28,8); diamond(-77,33,4.5);
        line('M-49 40L14 36',pearl,1.25);
        return;
      }
      curve('M-67 86Q-75 85 -93 64C-116 32 -75 -7 -39 3Q-11 6 11 41Q7 65 -21 70Z',hair,ink,1.86);
      curve('M-83 65C-91 31 -61 16 -29 30Q-56 8 -80 29Q-95 41 -83 65','#334952');
      line('M-48 67Q-69 22 -26 20M-70 55Q-69 10 -25 16M-93 48Q-86 21 -60 16M-46 6Q-14 18 -10 46','#45545a',1.22);
      curve('M-76 73Q-43 35 18 42L9 47Q-15 44 -37 60Z',metal);
      line('M-108 86L16 22',gold,3.5); line('M-104 83L15 22',pearl,1);
      curve('M-47 71Q-40 49 -61 27Q-58 43 -47 51Q-53 26 -44 19Q-36 44 -42 54Q-34 33 -26 32L-40 64Z',
        metal,gold,1);
      curve('M-68 56Q-73 26 -96 28Q-83 47 -68 56Q-82 42 -100 54Q-90 56 -68 56','#db9a49',pearl,1);
      line('M-55 69Q-58 94 -24 93Q-4 96 2 79',gold,1.22);
      for (let i=0;i<7;i++) dot(-43+i*7,83+11*sin(i*.49),2,pearl);
      strand(-78,70,81,.07+w*.16,'#c23d29');
      strand(-63,80,56,.08+k*.13,'#ffcc71');
      flower(-54,66,18,'#eb6545',-.4); flower(-31,52,10,'#f7cb89');
      flower(-77,56,9,'#d94f3b',.4); flower(-54,86,8,'#ffbd6a',1);
      diamond(-105,84,5.8);
    }

    function locks() {
      // Separate locks catch the wind with staggered phase.
      c.save(); c.translate(0,-1.9*breathe);
      if(male) { c.translate(9,1); c.scale(.73,.94); }
      move(`M-53 78C-111 148 ${-54+v*14} 261 ${-182+k*29} ${301+w*22}C-259 ${341+w*33} ${-225-w*27} ${431+v*19} ${-333-v*21} ${461+w*36}Q-275 ${461+w*26} -234 ${402+v*18}Q-267 ${458+w*29} ${-350+w*15} ${477+w*34}C-141 ${497+k*30} -130 ${309+v*13} -36 280Q-8 254 6 119Z`,hair,ink,1.6);
      move(`M-39 91C-66 155 -45 237 ${-161+w*14} ${308+v*11}Q-215 ${332+k*30} -261 ${402+w*26}Q-213 ${349+w*24} -164 ${342+v*10}Q-48 277 -39 91`,'#2f4450');
      for(let i=0;i<6;i++) {
        dash(`M${-40+5*i} 90C${-118+i*12} ${201-k*20} ${-51+i*8} 269 ${-180+k*21+i*5} ${304+w*19+i*7}S${-223-v*52+i*12} ${454+w*28} ${-324-w*20+i*7} ${451+v*50+i*6}`,
          i%2 ? '#41606a97' : '#0b1b25',1.14);
      }
      dash(`M-59 86C-132 152 -39 239 -194 ${289+w*26}S-281 ${427+v*40} -370 ${428+w*56}`,ink,1.24);
      c.restore();
    }

    function sash(X,Y,angle,H,col,phase) {
      const a = sin(t*2.02+phase)*wind, b = cos(t*1.45+phase)*wind;
      c.save(); c.translate(X,Y); c.rotate(angle);
      c.scale(.85+.1*wind,H);
      const A=123+29*a, B=58+b*45, E=184+a*50;
      move(`M0 0C-118 61 -163 ${A} -283 ${A}S-452 ${B} -526 ${B}Q-584 ${B} -650 ${E}Q-603 ${E-40} -535 ${B+19}C-480 ${B-19} -406 ${A+51} -276 ${A+51}Q-139 ${A+51} 6 16Z`,col,'#ffd47890',1.7);
      move(`M-188 ${A-21}C-339 ${A+59} -394 ${B} -526 ${B}C-411 ${B-7} -362 ${A+65} -188 ${A-21}`,'#ffedb238');
      dash(`M0 9Q-144 ${A+40} -276 ${A+40}C-413 ${A+40} -489 ${B-29} -538 ${B+15}Q-608 ${E-44} -650 ${E}`,gold,1.3);
      c.restore();
    }

    function hem() {
      const z = -361 + w*21, A = 973+k*6;
      curve('M-122 965Q-87 985 38 977Q62 957 100 974Q140 983 126 994Q28 1005 -106 989Z',deep,ink,1.7);
      line('M18 992Q101 998 125 991',gold,1.9);
      move(`M-69 397C-95 642 ${-167+v*20} 871 ${z} ${A}Q-169 1006 -81 979Q38 991 160 970C76 788 122 569 72 391Z`,
        gr(-241,722,107,810,deep,main,deep,silk,main),deep,2);
      move(`M-50 431C-123 640 -85 880 ${z+2} ${A}Q-205 985 ${-133+k*11} 936Q-158 973 -193 986Q-95 987 -31 925C37 852 12 495 -50 431`,
        gr(-293,911,-1,884,lining,silk,main,deep));
      move(`M-26 432C-51 682 -55 890 ${-161+w*17} 983Q-58 973 -33 926Q-46 956 -91 984L-2 972Q58 802 -26 432`,lining);
      move(`M21 442C-4 689 14 898 ${-63+v*9} 977Q45 969 69 939Q58 840 32 678Z`,
        gr(-34,764,58,750,main,silk,light));
      curve('M76 508Q118 779 149 964L78 974Q114 947 66 832Q103 911 77 795Z',silk);
      curve('M70 570Q79 816 91 889Q58 804 70 570M22 559Q-24 827 -60 900Q7 826 22 559',deep);
      move(`M-70 447Q-115 803 ${z+38} ${A-19}Q-155 898 -100 701Q-133 858 ${z+107} ${A-17}Q-73 872 -70 447`,'#ffd88b38');
      dash(`M${z} ${A}Q${-170+v*8} 1006 -81 979Q38 991 160 970M${z+21} ${A-9}Q-163 987 -88 966Q45 983 154 960`,gold,2.3);
      line('M71 483Q39 736 121 971M68 492Q47 736 130 973M-18 690Q-18 894 -115 979',gold,1.5);
      line('M-39 468Q-84 795 -130 851M46 725Q53 868 27 918','#f8cf9270',2.45);
      c.save(); c.translate(-32,937); c.rotate(-.29);
      ornament(.95); c.restore();
      if(!male) { c.save(); c.translate(-184,953); c.rotate(-.8); ornament(.74); c.restore(); }
    }

    function ornament(scale) {
      c.save(); c.scale(scale,scale);
      if(male) {
        line('M-34 6Q-13 -4 16 -2C44 0 31 -24 17 -14Q15 -27 3 -27C-12 -26 -8 -11 0 -14Q5 -17 1 -21M-54 20C-18 10 -5 2 26 4Q47 2 41 -15Q38 -26 22 -20M43 -7Q52 -9 63 -20',gold,1.9);
        line('M-24 -9L2 -40L28 -9L4 -33L-8 -18M-57 1L-29 -27L-21 -22L-3 -44',gold,1);
        dot(38,-39,5,gold);
      } else {
        line('M-53 17C-10 11 -5 -11 24 -32Q41 -44 48 -70M-16 1Q5 1 25 -12M-2 -10Q11 -25 1 -41M27 -33Q38 -45 48 -42',gold,1.65);
        curve('M-21 4Q-24 -9 -16 -23Q-10 -10 -21 4M14 -7Q24 -15 40 -2Q20 -1 14 -7M12 -22Q19 -40 9 -49Q4 -31 12 -22M37 -49Q38 -58 28 -64Q25 -52 37 -49',gold);
        flower(-4,-7,10,'#f3ac5c'); flower(25,-34,7,'#ffd793'); flower(44,-62,4.3,pearl);
        dot(35,-17,2.7,pearl); dot(1,-41,3,pearl);
      }
      c.restore();
    }

    function jacket() {
      c.save(); c.translate(0,-1.9*breathe);
      curve('M-12 175Q-78 190 -90 222Q-58 352 -76 413Q-8 444 78 408L69 337C122 289 97 241 69 193L49 172Z',
        gr(-87,267,104,242,deep,main,silk,main),deep,1.4);
      curve('M-8 176L46 218L58 174L80 212L4 380L-23 209Z',pearl,gold,1.4);
      curve('M52 172L59 172L83 223L80 248L65 212L49 190Z',deep,gold,1.55);
      curve('M-13 160Q-6 180 61 218L86 278L7 245L-24 188Z','#fce2af',gold,1.45);
      curve('M-34 177Q66 215 91 291L73 328Q33 234 -57 192Z',lining,gold,3.1);
      line('M-28 186Q37 213 84 292M-21 196Q55 236 79 300',gold,1);
      curve('M83 259Q94 285 81 308L49 373L-56 407Q23 356 83 259',deep,gold,2.63);
      line('M86 278Q55 353 -16 389',gold,1.7);
      curve('M-77 379Q-4 409 77 379L79 425Q-21 445 -77 422Z',deep,gold,2.2);
      line('M-74 388Q-2 415 78 389M-74 414Q-7 432 77 412',gold,1.63);
      diamond(59,404,14);
      c.restore();
      c.save(); c.translate(59,418); c.rotate(.085+.062*k);
      line('M-3 0Q-31 72 0 115M3 0Q18 35 1 115',gold,2.5);
      diamond(0,90,7); diamond(0,113,15);
      curve('M-3 133Q-4 176 -19 226L9 218L3 133Z',male ? '#a23730' : gold);
      line('M0 133L-7 211M2 133L1 218',pearl,1.2); dot(0,134,5,pearl);
      c.restore();
    }

    function palm(X,Y,R,far) {
      c.save(); c.translate(X,Y); c.rotate(R);
      if(far) c.scale(.89,-.94);
      curve('M-24 -12Q13 -18 30 -15Q44 -11 62 -16L78 -23Q83 -24 82 -19L71 -11L85 -14Q92 -12 85 -8L76 -4Q83 -4 78 0Q46 22 17 14L-21 15Z',
        gr(27,-19,26,14,far ? '#d4895e' : '#fff2d2',skin,'#d57b55'),'#7f422d',1.35);
      curve('M14 -13Q29 -23 47 -25Q52 -24 48 -20L36 -13L43 -5Z',skin,'#995743',1);
      line('M46 -7Q59 -6 72 -11M52 3Q63 2 76 -4M56 8Q69 6 75 2','#ab5542',.89);
      curve('M-10 -18L-3 -16Q4 1 -3 17L-10 18Z',pearl,gold,1.4);
      c.restore();
    }

    function farArm() {
      palm(90,415,-.29,true);
      curve('M54 194Q82 208 99 280L136 403Q129 516 41 631L18 601Q83 461 69 374Z',
        gr(61,402,148,417,deep,main,lining),deep,2.2);
      line('M129 395Q119 513 35 620',gold,2.52);
    }

    function sleeve() {
      const X=107+211*reach, Y=395-79*reach-breathe*1.2;
      const E=-34+143*reach, B=425-66*reach;
      const trail=E-88+23*w, drop=B+(male ? 128 : 221)+k*9;
      palm(X,Y,-.16+reach*.33,false);
      // Cuff falls vertically while shoulder and elbow rotate separately.
      move(`M${X-49} ${Y-34}Q${X-18} ${Y-28} ${X+2} ${Y-21}Q${X+9} ${Y+1} ${X-2} ${Y+28}L${X-48} ${Y+42}Z`,pearl,gold,1.7);
      move(`M-66 200Q-6 174 28 243Q${22+reach*75} ${B-98} ${E+40} ${Y-17}L${X-13} ${Y-37}Q${X-2} ${Y+80} ${X-56} ${Y+141}Q${E-22} ${drop+44} ${trail} ${drop}C${trail-19} ${drop-61} ${E-69} ${B+54} ${E-68} ${B-6}Q-124 243 -66 200Z`,
        gr(-85,239,27,drop,light,silk,main,lining,deep),deep,1.87);
      move(`M-76 232Q-39 278 ${E-53} ${B+40}Q${E-6} ${Y+56} ${X-65} ${Y-14}Q${E-58} ${B+34} -76 232`,lining);
      move(`M-85 254Q-45 240 ${E+33} ${Y-4}Q-10 198 -85 254`,'#ffe9ab34');
      move(`M${E-68} ${B-4}Q${E-40} ${Y+125} ${X-49} ${Y+34}Q${E-80} ${Y+198} ${E-68} ${B-4}`,silk);
      move(`M${trail+11} ${drop-25}Q${E-17} ${Y+187} ${X-68} ${Y+75}Q${E-47} ${Y+190} ${trail+11} ${drop-25}`,main);
      move(`M${X-13} ${Y-37}Q${X-2} ${Y+80} ${X-56} ${Y+141}Q${E-22} ${drop+44} ${trail} ${drop}L${trail-4} ${drop-23}Q${E-27} ${drop+17} ${X-78} ${Y+128}Q${X-29} ${Y+70} ${X-38} ${Y-33}Z`,deep,gold,2.14);
      dash(`M${X-24} ${Y-35}Q${X-14} ${Y+79} ${X-67} ${Y+136}Q${E-25} ${drop+31} ${trail-2} ${drop-11}`,gold,1.2);
      c.save(); c.translate(-35,265); c.rotate(-1.35+reach*.68); ornament(.62); c.restore();
      c.save(); c.translate(X-100,Y+86); c.rotate(-.51); ornament(.64); c.restore();
      diamond(X-30,Y+51,6.5);
    }

    c.save();
    c.translate(x,y-h); c.scale(h/1000*(opt.flip ? -1 : 1),h/1000);
    c.lineCap='round'; c.lineJoin='round';
    if(male) {
      move(`M-53 180C-173 273 -104 637 -378 ${825+w*42}Q-250 ${917+k*59} -168 920Q-34 765 24 227Z`,
        gr(-278,559,-66,619,deep,main,ink),ink,1.7);
      dash(`M-66 200C-145 338 -137 656 -354 ${831+w*42}Q-250 ${907+k*54} -154 911`,gold,2.08);
    }
    sash(-24,218,-.27,male ? .29 : .91,male ? lining : '#c74439ed',.7);
    sash(-49,350,-.31,.39,male ? '#9e302f' : '#ffd781cd',2.5);
    hem(); farArm(); locks();
    c.save(); c.translate(11,162-breathe*1.9); c.rotate((opt.tilt||0)+.009*breathe);
    c.translate(-11,-162); face(); crown(); c.restore();
    jacket(); sleeve();
    if(!male) {
      c.save(); c.translate(11,162-breathe*1.9); c.rotate((opt.tilt||0)+.009*breathe);
      c.translate(-11,-162);
      strand(18,130,45,.045+w*.11-(opt.tilt||0),'#ef7152');
      dot(18,130,4.6,gold); dot(18,129,2.7,pearl);
      c.restore();
    }
    c.restore();
  }

  window.Figures = Object.freeze({
    woman: (ctx,x,y,h,t,opt={}) => person(ctx,x,y,h,t,opt,false),
    man:   (ctx,x,y,h,t,opt={}) => person(ctx,x,y,h,t,opt,true)
  });
})();
