/* 梅枝、梅花、丹顶鹤 | All coordinates are relative to the requested art size.
   Classic script.  No scene clock, random generator or external assets required. */
(() => {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, sin = Math.sin, cos = Math.cos;
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = v => (v = clamp(v), v * v * (3 - 2 * v));
  const paths = new Map();
  const path = d => {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    return paths.get(d);
  };
  function draw(c, d, fill, line, width = 1) {
    const p = typeof d === 'string' ? path(d) : d;
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (line) { c.strokeStyle = line; c.lineWidth = width; c.stroke(p); }
  }
  function grad(c, x0, y0, x1, y1, ...colors) {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  }
  function disc(c, x, y, r, color) {
    c.fillStyle = color;
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  function start(c, x, y, scale, opts) {
    c.save(); c.translate(x, y);
    if (opts.angle) c.rotate(opts.angle);
    c.scale(opts.flip ? -scale : scale, scale);
    c.lineCap = c.lineJoin = 'round';
  }

  // One flower consists of five individually shaped petals. Narrow, turned
  // petals unfold before the filaments emerge from behind the foreground lip.
  const petals = [
    'M-3 3C-8-20-43-30-49-61C-55-86-27-108-9-99C1-93 7-102 18-98C66-84 47-33 17-15L4 1Z',
    'M0 1C-18-23-52-38-45-69C-38-102-19-94-6-98C23-110 51-84 45-57C42-32 17-24 6 1Z',
    'M-4 4C-4-18-54-41-46-72C-37-98-18-99-6-94C0-91 6-101 21-95C49-86 51-60 42-46C32-25 14-26 5 3Z'
  ];
  const rim = [
    'M-48-55C-61-85-29-110-9-99C1-93 7-102 18-98C34-93 43-83 45-70Q36-91 15-95C4-96 0-90-14-96Q-40-102-48-55',
    'M-46-60C-42-101-20-93-6-98C23-110 51-84 45-57C44-93 14-102 1-97C-16-89-36-102-46-60',
    'M-46-72C-37-98-18-99-6-94C0-91 6-101 21-95C40-89 50-74 46-58Q40-84 17-92C5-96 0-87-8-91Q-32-99-46-72'
  ];
  const petalVeins = 'M-7-14Q-36-49-30-75M-5-14Q-28-52-18-89M-4-14Q-20-49-12-65M-1-9Q-7-50-3-83M0-10Q-5-56 10-78M3-13Q11-55 26-78M5-13Q24-57 32-60M7-15Q30-51 37-54';
  const petalWash = 'M-4-1Q-30-33-43-51C-26-35-25-45-31-58Q-9-23-14-55Q-6-31-4-72Q4-49 1-34Q14-69 11-44Q16-63 28-68Q13-50 12-26Q24-43 33-42Q23-36 4 0';
  const petalGlint = 'M-34-66C-38-77-29-91-18-90Q-34-82-34-66M-13-78L-11-85L-11-80M24-85Q33-80 33-69Q30-78 24-85';
  function bud(c, x, y, r, a) {
    c.save(); c.translate(x, y); c.rotate(a); c.scale(r / 10, r / 10);
    draw(c,'M-6 7C-15-1-6-14 1-13C11-12 13 3 5 8L0 10Z','#b82622','#f09a5b',.8);
    draw(c,'M-7 2Q-9-10 2-13Q8-11 7-4Q0-8-7 2','#fa8761');
    draw(c,'M-2 12Q-10 8-10 0L-3 6L1 1L3 7L9 2Q8 11-2 12','#532725','#d28c53',.65);
    c.restore();
  }
  function blossom(c, x, y, r, angle, opened, tilt, clock, detailed) {
    const b = clamp(opened);
    c.save(); c.translate(x,y); c.rotate(angle); c.scale(r/100, r/100);
    if (b < .43) {
      c.save(); c.globalAlpha *= 1-ease((b-.055)/.22);
      bud(c, 0, -5, 31 - b*32, -.14);
      c.restore();
    }
    if (b <= .012) { c.restore(); return; }
    c.globalAlpha *= ease(b/.18);
    c.scale(1, tilt);
    const wash = grad(c,-3,0,4,-101,'#771825','#b21f23','#d83c29','#f5613c','#ffa878');
    const light = grad(c,11,-5,-18,-101,'#931123','#ca2523','#eb4b2c','#fb8058','#ffb98a');
    for (const i of [0, 2, 4, 1, 3]) {
      const u = ease((b-.035*i)/.86);
      c.save();
      c.rotate(TAU*i/5 + .055*sin(i*7.1+clock*.56) + (1-u)*.46);
      c.scale((.21+.79*u)*(1.05+.055*cos(i*9)), (.28+.72*u)*(.966+.052*sin(i*8)));
      draw(c,petals[i%3], i===0 || i===3 ? light : wash, '#f5b676',detailed ? .65 : 1.5);
      draw(c,petalWash,'#86172252');
      if (detailed) {
        draw(c,petalVeins,null,'#ffd69f80',.53);
        draw(c,petalGlint,'#ffe3b473');
        draw(c,rim[i%3],'#ffe8bcba');
        draw(c,'M-41-43Q-29-32-20-24M19-20Q35-32 39-40', null, '#9c282474',.84);
      }
      c.restore();
    }
    const spread = .12+.88*ease((b-.16)/.8);
    c.scale(spread,spread);
    disc(c,0,0,14,'#731923');
    disc(c,0,0,8,'#d3732c');
    const n = detailed ? 29 : 12;
    const stalks = new Path2D(), dots = new Path2D(), shade = new Path2D();
    for (let i = 0; i < n; ++i) {
      const a = i*2.39996 + .09*sin(i*3.712+clock*.6);
      const l = 19+24*(i*.672356 % 1), sx = cos(a), sy = sin(a);
      const x1 = sx*l, y1 = sy*l-4;
      stalks.moveTo(sx*4,sy*4);
      stalks.quadraticCurveTo(sx*l*.74+sy*6,sy*l*.74-2-sx*5,x1,y1);
      const size = detailed ? 1.6+.85*(i%2) : 3.4;
      shade.moveTo(x1+size,y1); shade.arc(x1,y1+.6,size+.4,0,TAU);
      dots.moveTo(x1+size,y1); dots.arc(x1-.17,y1-.15,size,0,TAU);
    }
    draw(c,stalks,null,'#ffe5a9',detailed ? .87 : 2);
    draw(c,shade,'#a63920'); draw(c,dots,'#ffe394');
    disc(c,1,-2,3.1,'#ffedb1');
    c.restore();
  }
  function flower(c, x, y, r, t=0, opts={}) {
    if (!(r > 0)) return;
    start(c,x,y,1,opts);
    blossom(c,0,0,r,.038*sin(t*.85),opts.bloom??1,opts.tilt??1,t,true);
    c.restore();
  }

  // Angular shoot placement and broad carved bark are drawn at 1000 units.
  const trunk = 'M-87-98C-6-86 34-42 80 8Q116 46 155 48L176 51Q201 52 220 73L253 125L279 147Q303 171 331 182L360 201Q381 214 417 199L425 193L436 193Q457 183 475 185C521 189 526 225 572 236L618 245L647 263Q674 284 720 287Q745 291 779 312L832 334L891 340L925 337L988 346L931 344L895 347Q824 346 796 332L745 309L661 289L616 257L577 255L557 248C518 243 512 207 471 206Q447 204 420 221L413 229Q407 233 396 232Q370 240 339 224L305 204Q249 179 203 115L185 106Q165 92 143 99L95 91L67 84Q-29 41-87 31Z';
  const limbs = 'M266 149Q293 184 260 231L250 254Q245 273 269 292L317 319Q327 326 351 326Q379 326 402 344L435 386L473 415Q491 426 528 433L570 442L603 475Q625 489 677 498L613 489Q602 485 593 474L568 450L512 438Q478 434 461 420L421 391L394 351Q374 336 341 336Q323 335 310 329L254 301Q221 287 231 244L237 219Q251 200 233 152ZM409 217L428 192L452 147Q467 125 497 114L530 94L556 63L599 48L637 49L676 28L747 37L672 33L641 55L600 55L562 72L534 104L489 131Q466 141 451 178L435 206ZM712 293Q745 285 787 240L798 221L840 206L882 200L914 170L882 205L836 213L806 226Q782 278 739 298ZM288 310Q247 322 221 353L209 393L175 446L202 391L215 349L257 308Z';
  const shoots = 'M167 56L211 31L286 24L347 39L281 27L217 37L182 60M219 87L259 76L309 87L346 106L420 103L345 111L309 92L261 82L222 96M313 191L345 182L382 144L388 114L386 150L352 187L328 201M87 78L97 130L153 169L189 216L224 230L187 221L147 174L87 136L68 78M454 160L436 112L442 73L454 40L447 76L441 112L459 149M541 85L559 107L607 132L687 135L651 139L603 136L550 111L535 93M577 242L622 213L645 175L683 147L740 130L686 151L650 180L628 218L587 250M620 254L692 235L747 203L797 193L749 207L692 241L629 260M690 286L712 333L754 369L815 381L869 418L910 427L866 421L812 385L750 373L707 338L681 285M859 338L884 317L918 306L949 274L921 309L885 322L867 342M794 239L855 261L886 254L854 265L787 246M303 319L331 288L342 256L356 232L347 259L336 291L313 326M367 331L415 294L473 299L512 281L473 304L416 300L375 335M428 386L470 370L539 382L611 363L649 343L609 367L540 387L471 376L434 393M514 434L544 473L567 538L540 475L506 435M247 320L221 287L181 280L145 258L180 283L217 292L241 327M214 365L165 368L120 391L167 372L216 370';
  const spurs = 'M139 165L151 136M280 26L307 5M315 92L341 72M370 108L359 92M445 69L427 51M498 121L501 89M566 61L556 32M617 54L651 75M627 138L656 115M651 174L643 153M700 237L702 210M743 204L765 169M793 235L838 234M843 209L855 182M848 263L872 284M908 313L925 332M787 317L805 294L832 283M735 356L743 334M814 381L839 371M887 424L889 437M358 332L375 372M410 296L418 271M460 300L488 321M472 370L495 347M565 377L581 399M617 361L623 333M558 443L601 432M549 489L524 485M600 477L643 462M287 318L295 366L326 402L361 418M325 402L315 428M262 301L277 258L302 246M282 278L304 275M207 390L241 398L267 419M177 283L180 304M165 370L146 350M120 391L97 389';
  const bark = 'M-47-30C60-21 51 64 140 67Q95 68 74 51Q110 90 177 77Q151 88 109 83C36 66 49 26-49 8M163 65Q200 62 218 92L245 134Q195 68 163 65M196 99C242 119 233 165 309 189Q275 182 244 147M239 260Q242 230 258 211Q253 233 239 260M279 164L353 204L371 222Q334 196 279 164M354 213Q370 224 398 224L431 209Q399 241 354 213M431 193L461 145L446 181M448 196Q492 183 521 222Q485 192 448 196M537 232Q566 250 604 246L626 255L572 251M97 90L128 90L143 94M266 293L320 324L290 312';
  const barkGold = 'M-33-78Q20-69 66-2Q112 51 155 49L177 53M190 57Q213 60 236 107L255 130M277 147L305 172L336 187M354 202Q370 217 411 204M426 198L455 146Q465 132 498 116M524 99L558 64L599 50M444 192Q484 171 530 215M538 222Q556 236 617 246L650 268M679 282L721 289L754 301M756 278L791 240L800 222L838 209M786 316L842 338L891 342M261 164Q273 183 247 222L239 246M237 266Q235 285 280 308M293 312L326 329L351 328M377 332L398 346L425 380M444 398L478 420L559 442M216 352L206 391L190 421M129 76Q161 87 182 76Q200 76 210 97M203 33L246 29M70 40Q89 68 118 72';
  const knots = 'M110 62Q122 57 137 62Q116 73 110 62M182 87Q181 78 193 84Q201 91 190 91Q183 91 182 87M257 168Q251 157 245 159Q241 166 254 173Q259 173 257 168M383 219Q401 210 404 216Q404 222 383 219M243 276Q248 287 255 287Q250 277 243 276M560 244Q553 238 542 236Q550 244 560 244';
  function tree(c) {
    const wood = grad(c,130,14,91,114,'#27383a','#142e32','#0e2027','#101b23');
    draw(c,'M146 175L139 165M275 264L282 278M340 328L358 332M775 313L787 317M854 265L848 263M565 383L565 377M551 502L549 489M237 296L247 320M247 318L288 310M637 346L617 361M888 421L887 424M524 96L541 85',null,'#17282c',2.4);
    draw(c,spurs,null,'#17282c',2.8);
    draw(c,shoots,'#14272e','#bd915b',.7);
    draw(c,limbs,wood,'#ca975b',1.05);
    draw(c,trunk,wood,'#dab275',1.1);
    draw(c,bark,'#9274518c');
    draw(c,knots,'#172326','#c99459',1.22);
    draw(c,barkGold,null,'#e4bd78',1.35);
    draw(c,'M-25-7Q39 16 74 50M0-28Q29-18 50 7M65 69L123 90M154 84L172 83M205 75L236 119M224 122L229 129M234 131L245 145M278 176L299 187M250 194L244 214M323 200L367 224L384 229M399 226L409 223M560 73L596 55M460 155L482 134M254 234L246 259M267 300L279 304M400 350L409 363M355 323L381 308M447 385L467 376L493 378M685 287L706 291M747 367L803 379M764 276L782 257',null,'#d9b37591',1.1);
    for(const [x,y,s] of [[34,12,5.4],[92,63,3.4],[153,59,3.1],[198,81,2.5],[270,163,2.1],[240,245,1.7],[326,193,2.3],[411,211,1.9],[483,191,1.4],[587,249,1.3]]){
      disc(c,x,y,s,'#a08a61'); disc(c,x+s*1.85,y+s*1.3,s*.64,'#c5a96c');
      disc(c,x+s*.18,y-s*1.7,s*.42,'#f5d68f');
    }
  }
  // x, y, radius, viewed aspect ratio, rotation.
  const flowers = [
    [146,52,29,.81,.27],[187,60,24,1,.1],[213,29,15,.79,-.61],[262,25,12,.97,.3],
    [309,89,21,.86,1],[340,106,16,.62,-.4],[388,135,13,.9,1.4],
    [96,131,17,.76,-.4],[126,150,28,1,.24],[185,210,18,.95,-.28],
    [242,202,23,.77,-.14],[221,247,34,.96,.8],[258,272,22,.74,1.92],[210,290,17,.88,-.18],
    [166,369,15,.86,1.72],[208,371,20,.98,-.6],[202,404,13,.72,.5],
    [303,373,21,.9,.32],[325,400,15,.8,-.5],[339,333,27,.96,.2],
    [402,298,15,.77,-.7],[435,298,20,1,.25],[482,298,16,.79,1.35],
    [420,383,30,1,-.18],[466,373,23,.9,.26],[491,348,12,.66,.5],
    [541,384,14,.98,.8],[592,370,20,.9,1.42],[531,441,21,.79,.7],[551,473,14,.9,-.25],
    [608,482,13,.72,.67],[638,490,15,.92,-.62],
    [424,205,24,.92,-.7],[444,156,19,.86,1.1],[437,104,15,.87,.5],
    [510,114,18,.7,-.52],[550,79,22,1,.2],[574,48,14,.72,.6],[617,52,17,.95,-.51],
    [598,131,15,.88,.76],[647,136,11,.87,.15],[583,241,24,.95,.34],
    [621,218,19,.84,.74],[650,183,12,.92,-.66],[695,235,14,.72,-.15],
    [680,290,22,.92,.4],[713,333,13,.82,.32],[761,375,20,.97,1.88],
    [817,385,15,.74,.5],[867,416,11,.92,-.7],[781,257,16,.96,-.68],
    [800,221,20,.94,.2],[838,207,12,.81,.6],[884,200,11,.76,-.3],
    [839,338,19,.89,.16],[887,323,12,.77,-.74],[923,306,10,.92,.13],[947,342,12,.93,1.2]
  ];
  const buds = [
    [284,25,7,1],[307,5,6,1.1],[347,39,5,1.6],[341,72,7,.8],[358,90,6,-.6],[418,104,6,1.3],
    [149,132,10,.3],[225,230,7,2.2],[143,258,6,-.7],[180,302,9,3.28],[277,258,8,.57],
    [302,246,7,1.23],[304,275,6,1.4],[146,350,7,-.65],[96,389,6,-1.31],[176,444,8,-2.54],[375,372,7,2.7],
    [239,398,8,1.91],[266,418,6,2.1],[361,417,7,2],[315,429,7,3.53],[347,254,8,.45],
    [417,269,7,.18],[510,283,7,1.42],[488,322,6,2.33],[578,399,8,2.2],[623,332,6,.18],
    [650,340,6,1.16],[524,484,6,-1.1],[567,533,6,2.63],[603,430,7,1.26],[643,461,6,.94],
    [676,498,7,1.71],[454,39,6,.42],[427,49,6,-.91],[500,90,9,-.15],[554,30,6,-.4],
    [651,76,7,2.1],[676,30,8,.84],[744,37,6,1.6],[657,114,6,.7],[686,135,7,1.54],
    [643,153,7,-.43],[741,130,6,1.36],[701,210,6,-.33],[766,168,7,.67],[798,192,5,1.35],
    [744,336,7,.43],[837,371,7,.88],[890,436,6,3.2],[912,427,5,1.88],[855,182,6,.3],
    [914,169,7,.85],[886,254,6,1.19],[871,284,6,2.32],[831,282,6,1.15],[949,274,6,.8],[987,346,6,1.45]
  ];
  const branchCache = {};
  function stamp(name, width, height, render) {
    if (!branchCache[name]) {
      const layer=globalThis.makeCanvas(width,height);
      const ctx=layer.getContext('2d');
      ctx.lineCap=ctx.lineJoin='round';
      render(ctx); branchCache[name]=layer;
    }
    return branchCache[name];
  }
  function branch(c,b,useSprites) {
    tree(c);
    for (const [bx,by,r,a] of buds) bud(c,bx,by,r,a+.08*sin(bx));
    for (const [fx,fy,r,tilt,a] of flowers) {
      const bloom = clamp((b-(fx/1000)*.22-.13*(.5+.5*sin(fx)))/.65);
      const sway = sin(fx*.018+fy*.009);
      const clock=fx%5;
      if(useSprites && (bloom===1 || bloom===0)){
        const kind=bloom===0?'bud':'petals'+clock;
        const sprite=stamp(kind,208,208,g=>blossom(g,104,104,100,0,bloom,1,clock,false));
        c.save();c.translate(fx,fy);c.rotate(a+.06*sway);
        c.scale(r/100,(tilt+.028*sway)*r/100);
        c.drawImage(sprite,-104,-104);
        c.restore();
      } else blossom(c,fx,fy,r,a+.06*sway,bloom,tilt+.028*sway,clock,false);
    }
  }
  function plum(c,x,y,w,t=0,opts={}) {
    if (!(w>0)) return;
    start(c,x,y,w/1000,opts);
    const b=clamp(opts.bloom??1), phase=t*.93+(opts.phase||0);
    c.rotate(.0058*sin(phase)+.0026*cos(phase*1.56));
    c.transform(1,0,.004*cos(phase),1+.005*sin(phase*1.1),0,0);
    const cache=typeof globalThis.makeCanvas==='function';
    if(cache && (b===1 || b===0)){
      const layer=stamp('branch'+b,1760,1056,g=>{
        g.scale(1.6,1.6);g.translate(90,100);branch(g,b,false);
      });
      c.drawImage(layer,-90,-100,1100,660);
    }else branch(c,b,cache);
    c.restore();
  }
  // The humerus, wrist and wingtips move out of phase. Projecting the span
  // onto the side view lets the long primaries flex as the wing changes stroke.
  function wing(c,p,amp,near) {
    const side = near ? 1 : -1;
    const pitch = -cos(p)*amp - .25*(1-amp);
    const sweep = (near ? -63 : 58) + 52*amp*sin(p-.16);
    const length = near ? 1 : .93;
    const curl = -(cos(p-.55)-cos(p))*amp*length;
    const dy = 382 * pitch*length + side * 38;
    const rootY = near ? -5 : -19;
    const vertex = (x,v) => [
      x + sweep*v - (1-Math.abs(pitch))*(near ? 97 : 14)*v*v,
      rootY + dy*v + 223*curl*v*v + (x-20)*(.036*side + .07*sin(p)*amp)
    ];
    function contour(points) {
      const q = new Path2D();
      q.moveTo(...vertex(...points[0]));
      for(let i=1; i<points.length; i+=3) {
        q.bezierCurveTo(...vertex(...points[i]),...vertex(...points[i+1]),...vertex(...points[i+2]));
      }
      return q;
    }
    const ink = near ? '#102a31' : '#122932', tip = near ? '#13393f' : '#09232d';
    const shade = near ? '#99a5a0' : '#6a8182', feather = near ? '#f3e1be' : '#b4bda9';
    const gold = near ? '#dfb77b' : '#b6966f';
    const wingFill = grad(c,...vertex(0,0),...vertex(0,.78),shade,feather,near?'#fff1ce':'#dfd2b1');
    draw(c,contour([[66,0],[96,.18],[89,.38],[77,.51],[56,.67],[-49,.82],[-149,.82],[-179,.77],[-183,.32],[-157,.07],[-109,.05],[-43,-.04],[66,0]]),wingFill,gold,1.5);
    // Elongated fingers and rounder inner flight feathers.
    function vane(ax,av,bx,bv,w,color,line,streak) {
      const bend = 11*sin(p-bv*.6)*amp;
      const q = contour([
        [ax,av],[ax-w,av+.07],[bx-w+bend,bv-.026],[bx,bv],
        [bx+w*.5,bv+.008],[ax+w*.69,av+.055],[ax+w*.24,av-.027],
        [ax+w*.12,av-.031],[ax-w*.22,av-.037],[ax,av]
      ]);
      draw(c,q,color,line,1.2);
      if(streak) {
        draw(c,contour([[ax,av],[ax,av+.06],[bx+bend,bv-.058],[bx,bv-.012]]),null,streak,1);
      }
    }
    for(let i=0; i<10; ++i) {
      const u=i/9;
      vane(55-138*u,.44-.035*u, 8-212*u,
        .957+.09*sin(4.36*u)-.085*u,27+13*u,i%2 ? ink : tip, gold,'#d1bd8266');
    }
    for(let i=0; i<8; ++i) {
      const u=i/7;
      vane(-85+u*58,.42-.37*u,-222+34*u,.78-.64*u,42,ink,gold,'#c5a26799');
    }
    for(let i=0; i<10; ++i) {
      const u=i/9;
      vane(60-100*u,.33-.04*u,51-195*u,.745-.11*u,30,wingFill,gold,near ? '#ac815f9c' : null);
    }
    for(let i=0;i<8;++i){
      const u=i/7;
      vane(-39+u*32,.29-.24*u,-151+u*20,.59-.48*u,34,feather,gold,null);
    }
    draw(c,contour([[51,-.025],[96,.11],[96,.41],[69,.564],[66,.624],[49,.67],[27,.689],[25,.646],[24,.598],[18,.574],[0,.60],[-12,.576],[-16,.54],[-41,.573],[-45,.501],[-45,.458],[-66,.503],[-83,.45],[-77,.409],[-99,.409],[-98,.368],[-93,.327],[-115,.333],[-125,.296],[-115,.23],[-155,.23],[-135,.13],[-135,.104],[-113,.039],[-79,-.044],[51,-.025]]),wingFill,near?'#ffe8b5':'#b29b78',1.7);
    draw(c,contour([[72,.077],[104,.321],[66,.61],[41,.649],[50,.58],[88,.332],[72,.077]]),near ? '#ffefd2':'#dbd0b0');
    draw(c,contour([[-121,.078],[-2,.082],[47,.24],[44,.53]]),null,'#8b816763',1.5);
    draw(c,contour([[-77,.114],[-6,.12],[46,.31],[36,.435]]),null,'#fff8dca0',2.3);
  }
  function crane(c,x,y,w,t=0,opts={}) {
    if (!(w>0)) return;
    start(c,x,y,w/1000,opts);
    const phase=t*4.58+(opts.phase||0), amp=clamp(opts.flap??1);
    c.translate(0,7.2*cos(phase-.25)*amp);
    c.rotate(-.016*amp*sin(phase-.12));
    const gold='#d3ad78', ink='#0b2129';
    const ivory=grad(c,5,-48,4,56,'#fff7da','#efdebd','#c4c3ad','#7c9692');
    // Extended, slightly offset legs and relaxed toes.
    c.save(); c.translate(-136,5); c.rotate(.027*amp*sin(phase-.79));
    draw(c,'M-19-5L-178 5Q-190 2-196 6L-302 3L-354-2L-319 6L-358 10L-319 11L-356 16L-303 10L-195 13Q-185 18-177 14L-14 12ZM-9 10L-178 21Q-188 18-192 23L-291 25L-343 21L-314 27L-353 30L-320 32L-345 39L-292 33L-190 30Q-183 35-175 29L-9 24Z',ink,gold,1.2);
    draw(c,'M-40-3L-178 6M-196 7L-302 4M-52 14L-178 22M-197 24L-286 26',null,'#6c8480',1.5);
    c.restore();
    wing(c,phase+.10,amp,false);
    // Tail, white saddle and sweeping black throat.
    draw(c,'M-129-21Q-205-29-278-8Q-247 3-215 1L-267 10L-210 18L-251 25Q-162 37-92 18Z',ivory,gold,1.6);
    draw(c,'M-201-4L-256-8M-185 4L-239 11M-179 11L-224 23',null,'#927d5e',1.5);
    draw(c,'M-196-16C-134-27-98-51 1-47C67-48 100-52 153-60Q215-63 280-73L343-88L351-58C293-32 205-32 169-16C113 8 98 52 30 59Q-34 69-101 36Q-150 13-196 13Z',ivory,gold,1.8);
    draw(c,'M-194 5C-57 2-34 81 64 39Q24 45 23 39L40 30Q6 41-35 26Q-94-3-194 5','#79949388');
    draw(c,'M-172-12C-97-10-78 36-8 32L-38 24L-18 23Q-83-5-172-12','#fff0ca95');
    draw(c,'M76-21C65-2 62 14 29 20Q62 22 79 1Q74 12 60 21Q80 15 101-6L96 6L142-17Q158-24 171-34Z','#fff3ce');
    draw(c,'M76-32C138-60 202-53 280-69Q315-73 336-87C354-100 386-94 399-80L396-65Q383-56 360-54C333-53 297-37 245-33Q187-29 152-3L146-11Q132-8 123 5L125-8L92 12L109-11L77 0L94-20L66-17Z',ink,gold,1.5);
    draw(c,'M81-35C162-64 219-48 305-75L342-92L363-90L352-84C334-73 318-65 275-60Q196-53 180-48L213-48Q152-46 81-35','#ffefd1');
    draw(c,'M117-11Q152-34 204-36L168-34C235-39 290-43 325-59Q287-44 238-45Q147-41 117-11','#6082809c');
    draw(c,'M317-77Q339-106 370-97Q388-93 399-80L373-84Q348-89 317-77','#ce3126','#ffcb82',1.45);
    draw(c,'M329-86Q345-98 360-96L344-91','#ffb882');
    draw(c,'M389-80Q430-81 500-73L390-64L396-72Z','#cc9e60','#f6da9b',1.35);
    draw(c,'M397-72L494-73L395-69','#714731');
    draw(c,'M400-78L458-75L424-77','#fff1bd');
    disc(c,371,-76,5.3,'#efc874'); disc(c,372,-76,3.6,'#182126'); disc(c,373,-77,1.45,'#fff5d1');
    wing(c,phase,amp,true);
    c.restore();
  }
  window.Nature={plum,flower,crane};
})();
