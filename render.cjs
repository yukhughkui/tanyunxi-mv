/* Offline, frame-accurate renderer. Run node render.cjs --help */
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),{spawn,spawnSync,fork}=require('node:child_process'),{once}=require('node:events');
process.chdir(__dirname);
const opt=Object.fromEntries(process.argv.slice(2).map(a=>{const [k,...v]=a.replace(/^--/,'').split('=');return [k,v.length?v.join('='):true]}));
if(opt.help){console.log('node render.cjs [--width=1920] [--fps=24] [--jobs=5] [--out=out/film.mp4] [--start=0] [--end=283.058639] [--clean]\nnode render.cjs --sheet=3,15,60 --cols=3 --width=640 --out=out/check.jpg\nnode render.cjs --still=10 --out=out/cover.png');process.exit(0)}
let lib;
for (const r of ['@napi-rs/canvas',path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/@napi-rs/canvas')])try{lib=require(r);break}catch{}
if(!lib)throw Error('Please install @napi-rs/canvas with npm install');
globalThis.window=globalThis;
const {createCanvas,Path2D,GlobalFonts}=lib;
Object.assign(globalThis,{Path2D,makeCanvas:createCanvas});
if(fs.existsSync('C:/Windows/Fonts/STXINGKA.TTF'))GlobalFonts.registerFromPath('C:/Windows/Fonts/STXINGKA.TTF','Xing');
if(fs.existsSync('C:/Windows/Fonts/STKAITI.TTF'))GlobalFonts.registerFromPath('C:/Windows/Fonts/STKAITI.TTF','Kai');
for(const name of ['timeline','landscape','nature','figures','architecture','city','letter','film']) require('./'+name+'.js');
const W=+(opt.width||1920),H=Math.round(W*9/32)*2,fps=+(opt.fps||24),start=+(opt.start||0),end=+(opt.end||Time.duration),N=Math.round((end-start)*fps);
const canvas=createCanvas(W,H),ctx=canvas.getContext('2d');
const draw=t=>Movie.draw(ctx,t,!('clean'in opt));
fs.mkdirSync('out',{recursive:true});
const filename=opt.out||('out/'+('sheet'in opt?'frames.jpg':'still'in opt?'still.png':'film.mp4'));
fs.mkdirSync(path.dirname(filename),{recursive:true});
const save=(can)=>fs.writeFileSync(filename,can.encodeSync(/\.png$/i.test(filename)?'png':'jpeg',94));
const dir='work/'+(opt.cache||'render-'+W+'-'+fps+'-'+start+'-'+end+(opt.clean?'c':''));
const segment=i=>path.resolve(dir,'v'+String(i).padStart(3,'0')+'.mp4');
const exec=(args)=>{const p=spawnSync('ffmpeg',['-loglevel','error','-y',...args],{stdio:'inherit',windowsHide:true});if(p.status!==0)throw Error('FFmpeg failed')};
async function part(i){
 const [a,b]=opt.range.split(',').map(Number),file=segment(i),begin=Date.now();
 const p=spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-threads','1','-f','rawvideo','-pix_fmt','rgba','-s',W+'x'+H,'-r',String(fps),'-i','pipe:0','-an','-filter_threads','1','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','2','-preset','veryfast','-crf',opt.crf||'16','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g',String(fps*3),file],{stdio:['pipe','ignore','inherit'],windowsHide:true});
 const done=once(p,'close');
 for(let f=a;f<b;f++){
    draw(start+f/fps);
    if(!p.stdin.write(canvas.data()))await once(p.stdin,'drain');
    if((f-a+1)%120===0)console.log(i+'   '+(f-a+1)+'/'+(b-a)+'   '+((f-a+1)*1000/(Date.now()-begin)).toFixed(1)+' fps');
 }
 p.stdin.end();if((await done)[0]!==0)throw Error('Encoder failed');
 fs.writeFileSync(file+'.ok',a+'-'+b);
 console.log('Done '+i+' in '+((Date.now()-begin)/1000).toFixed(1)+'s');
}
async function main(){
 if('part' in opt)return part(+opt.part);
 if('still'in opt){draw(+opt.still);save(canvas);return}
 if('bench'in opt){for(let t of opt.bench.split(',').map(Number)){const dt=Date.now();draw(t);const a=Date.now();for(let j=1;j<=12;j++) {draw(t+j*.02);canvas.data()}console.log(t,'cold ms',a-dt,'hot ms',(Date.now()-a)/12)}return}
 if('sheet'in opt){
    const times=opt.sheet.split(',').map(Number),cols=Math.min(times.length,+(opt.cols||3)),rows=Math.ceil(times.length/cols);
    const sheet=createCanvas(cols*W,rows*H),g=sheet.getContext('2d');
    times.forEach((t,i)=>{draw(t); const x=i%cols*W,y=Math.floor(i/cols)*H; g.drawImage(canvas,x,y);g.font='14px Arial';g.fillStyle='#0009';g.fillRect(x,y,55,20);g.fillStyle='white';g.fillText(String(t),x+4,y+15)});
    save(sheet);return;
 }
 fs.mkdirSync(dir,{recursive:true});
 const jobs=+(opt.jobs||5), count=Math.ceil(N/(fps*10));let next=0;
 const worker=async()=>{while(next<count){const i=next++,a=i*fps*10,b=Math.min(N,a+fps*10);
  if(opt.resume&&fs.existsSync(segment(i))&&fs.existsSync(segment(i)+'.ok')&&fs.readFileSync(segment(i)+'.ok','utf8')===a+'-'+b)continue;
  const p=fork(__filename,[...process.argv.slice(2),'--part='+i,'--range='+a+','+b],{windowsHide:true,env:{...process.env,RAYON_NUM_THREADS:'1',UV_THREADPOOL_SIZE:'1'}});
  if((await once(p,'exit'))[0]!==0)throw Error('Render failed at '+i);
 }};
 await Promise.all(Array.from({length:jobs},worker));
 const list=path.resolve(dir,'concat.txt');
 fs.writeFileSync(list,Array.from({length:count},(_,i)=>"file 'v"+String(i).padStart(3,'0')+".mp4'").join('\n'));
 exec(['-f','concat','-safe','0','-i',list,'-ss',String(start),'-i','song.m4a','-map','0:v','-map','1:a','-c','copy','-t',String(end-start),'-movflags','+faststart','-metadata','title=叹云兮','-metadata','artist=鞠婧祎',filename]);
 console.log('Saved '+filename);
}
main().catch(err=>{console.error(err);process.exitCode=1});
