import {readFileSync,writeFileSync} from 'node:fs'
const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
const save=(f,s)=>writeFileSync(new URL('../art/'+f+'.svg',import.meta.url),s+'\n')
let seed=2026
const rnd=()=> (seed=seed*16807%2147483647)/2147483647
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const group=(attrs,s)=>`<g ${attrs}>${s}</g>`
const glyphs={
 G:[14,17,16,23,17,17,14],B:[30,17,17,30,17,17,30],o:[0,0,14,17,17,17,14],
 ả:[0,0,14,1,15,17,15],I:[14,4,4,4,4,4,14],A:[14,17,17,31,17,17,17],
 O:[14,17,17,17,17,17,14],l:[12,4,4,4,4,4,14],i:[4,0,12,4,4,4,14],v:[0,0,17,17,17,10,4],a:[0,0,14,1,15,17,15],
 1:[4,12,4,4,4,4,14],3:[30,1,1,14,1,1,30],5:[31,16,16,30,1,1,30],7:[31,1,2,4,8,8,8]
}
const pixels=(a,x,y,s,c,gap=0)=>seq(7,j=>seq(5,i=>glyphs[a][j]&(16>>i)?rect(x+i*s,y+j*s,s-gap,s-gap,c):''))
function handle(size,fg,mint){
 let x=268, result=''
 for(const a of 'Gia Bảo'){
  if(a===' '){x+=3*size;continue}
  const thin=a==='i'
  const offset=thin?1:0
  for(let i=0;i<5;i++)for(let j=0;j<7;j++){
   if(!(glyphs[a][j]&(16>>i)))continue
   result+=animated('log',(x-268)*.002+.35*rnd(),rect(x+(i-offset)*size,25+j*size,size-.45,size-.45,'Bảo'.includes(a)?mint:fg))
  }
  if(a==='ả'){
   const u=size*.65
   result+=animated('log',.72,group('transform="translate('+(x+1.45*size)+' '+(25-1.5*size)+') scale('+u+')"','<path fill="'+mint+'" d="M0 0h3v2h-1v1H1V1.6h1V.9H0z"/>'))
  }
  x+=(thin?4:6)*size
 }
 return result+animated('glow',0,rect(x+4,25+6*size,3*size,size,mint))
}
const motion=`
@keyframes log{0%{opacity:0;transform:translateY(6px)}4%,86%{opacity:1;transform:none}90%,100%{opacity:0}}
@keyframes fit{0%{opacity:0;transform:translateY(-13px)}5%,86%{opacity:1;transform:none}91%,100%{opacity:0}}
@keyframes flip{0%{opacity:0;transform:scaleX(0)}4%,85%{opacity:1;transform:scaleX(1)}89%,100%{opacity:0}}
@keyframes glow{0%,100%{opacity:.3}50%{opacity:1}}
@keyframes wave{0%,21%,100%{transform:none}8%{transform:translateY(-6px)}}
@keyframes look{0%,43%,47%,91%,95%,100%{transform:scaleY(1)}45%,93%{transform:scaleY(.12)}}
@keyframes load{0%,6%{opacity:0}8%,66%{opacity:1}72%,100%{opacity:0}}
@keyframes done{0%,36%,96%,100%{opacity:0}42%,90%{opacity:1}}
@media(prefers-reduced-motion:no-preference){
.log,.fit,.flip{animation:log 16s steps(6) infinite backwards}
.fit{animation-name:fit}.flip{animation-name:flip;transform-box:fill-box;transform-origin:center}
.wave{animation:wave 4.5s ease-in-out infinite}
.glow{animation:glow 3s ease-in-out infinite}
.look{animation:look 7s steps(2) infinite;transform-box:fill-box;transform-origin:center}
.load{animation:load 7s linear infinite backwards}.done{animation:done 7s linear infinite}
}`
const animated=(kind,t,inner)=>group(`class="${kind}" style="animation-delay:${t.toFixed(2)}s"`,inner)
const text=(x,y,s,color,size=22,weight=500,mono=true)=>`<text x="${x}" y="${y}" font-family="${mono?'ui-monospace,Consolas,Liberation Mono,monospace':'-apple-system,BlinkMacSystemFont,Segoe UI,Arial,sans-serif'}" font-size="${size}" font-weight="${weight}" fill="${color}">${s}</text>`
const path=(d,c,w=2)=>`<path stroke="${c}" stroke-width="${w}" fill="none" d="${d}"/>`
const portrait=read('pixels.txt').trim().split('\n')
function avatar(){
 const colors='080e23 0f1b38 192e56 254576 36629a 4782ba 5e9acc 70b3df 86cae9 94d9ef a6e9f3 bcfcf7 d9fffa e5ffff f1ffff ffffff'.split(' ')
 const batches=Array(16).fill('')
 portrait.forEach((row,y)=>[...row].forEach((k,x)=>{
  let c=k==='.'?(rnd()>.62?'294d7a':'25446e'):colors[parseInt(k,16)]
  // Bring out the thin spectacle rims and jacket collar on a very small grid.
  if((y===15||y===18)&&((x>=14&&x<=18)||(x>=22&&x<=26)))c=y===15?'1b3962':'518eb7'
  if(y===16&&x>=19&&x<=21)c='34527c'
  if(y>=16&&y<=17&&[13,19,21,27].includes(x))c='32577a'
  if(y>32&&x>=16&&x<=23&&parseInt(k,16)>9)c='e0feff'
  batches[Math.floor((y/40*.49+rnd()*.51)*16)]+=rect(28+x*5,28+y*5,4.78,4.78,'#'+c)
 }))
 return rect(23,23,210,210,'#102444',5)+batches.map((b,i)=>animated('fit',.06*i,b)).join('')+
 path('M23 42V23H42M214 23H233V42M23 214V233H42M214 233H233V214','#66eced',3)
}
const face=avatar()
function cat(){
 const rows=[
 '  cc          cc  ','  cdc        cdc  ','  cddccccccccddc  ','  cdppddddddppdc  ',' cddddddddddddddc ',' cddddddddddddddc ','cddddddddddddddddc','cddddddddddddddddc','cddddddddddddddddc','cddddddddddddddddc','cddppdddwdddp pddc'.replace('p p','pp'),' cddddddddddddddc ','  cddddddddddddc  ','   rrrrrrrrrrrr   ','  rrrrooooorrorr  ',' rrdddddddddddddc ','rrcddwwdddwwddddc ','  cddwwdddwwddddc '
 ]
 const colors={c:'#6c82b2',d:'#111e3a',w:'#faf5cf',r:'#fc795c',o:'#ffad6d',p:'#b55769'}
 const body=rows.map((r,j)=>[...r].map((a,i)=>a===' '?'':rect(i*4,j*4,4,4,colors[a])).join('')).join('')
 return group('transform="translate(24 20)"',body+animated('look',0,rect(17,29,7,9,'#ffd488')+rect(48,29,7,9,'#ffd488')))
}
function make(light){
 const tag=light?'light':'dark'
 const [bg,fg,muted,border,mint,blue,purple,chip,orange]=light?
 ['#f3f7ff','#101f3d','#425678','#c9d9f3','#00796f','#225dab','#6f44b7','#e2ebfa','#b54621']:
 ['#101b32','#ecf5ff','#acbedb','#26395a','#72f0df','#82c1ff','#c1a5ff','#1d3050','#ff9f80']
 function panel(name,h,title,body){
  save(name+'-'+tag,`<svg xmlns="http://www.w3.org/2000/svg" width="864" height="${h}" viewBox="0 0 864 ${h}" role="img"><title>${title}</title><style>${motion}</style><rect x=".5" y=".5" width="863" height="${h-1}" rx="12" fill="${bg}" stroke="${border}"/>${body}</svg>`)
 }
 const row=(i,t,c)=>animated('log',.6+i*.29,rect(267,82+i*39,12,12,c,2)+text(296,96+i*39,t,fg,22,500,false))
 const icon=(i,x,y,c)=>{
  const shapes=[
   '<path d="M0 10L10 0L20 10L10 20Z" fill="'+c+'"/>'+path('M6 4L15 13M10 8V16',bg,1.7)+rect(8.3,6.2,3.5,3.5,bg,1)+rect(8.3,14,3.5,3.5,bg,1)+rect(13,11,3.5,3.5,bg,1),
   '<path d="M1 0H19L17 18L10 20L3 18Z" fill="#f16a38"/>'+path('M15 4H5L5.5 9H14.5L14 14L10 15L6 14L5.8 12', '#fff',1.8),
   '<path d="M5 5V3Q5 0 10 0T15 3V7Q15 9.5 12 9.5H8Q4 9.5 4 14H2Q0 14 0 10T3 6H10V5Z" fill="'+blue+'"/>'+rect(7,2,2,2,bg,1)+
   '<path transform="rotate(180 10 10)" d="M5 5V3Q5 0 10 0T15 3V7Q15 9.5 12 9.5H8Q4 9.5 4 14H2Q0 14 0 10T3 6H10V5Z" fill="'+(light?'#eaa513':'#ffdb62')+'"/>'+rect(11,16,2,2,bg,1),
   '<path d="M10 0L20 5V15L10 20L0 15V5Z" fill="'+c+'"/>'+path('M12 6L9 5L5 7V13L9 15L12 14M12 10H18M15 7V13',bg,2)
  ]
  return group('transform="translate('+x+' '+y+')"',shapes[i])
 }
 const tools=[['Git',orange],['HTML',orange],['Python',blue],['C++',mint]]
 let about=face+handle(6,fg,mint)+
 path('M754 29v18m0-5q14 0 14-11',muted,2)+[ [754,30],[754,48],[768,30] ].map(([x,y])=>rect(x-3,y-3,7,7,muted,2)).join('')+text(781,47,'main',muted,20)+
 animated('log',.55,path('M273 88V166',border,3))+
 row(0,'Xin chào! I’m exploring programming.',mint)+
 row(1,'I like turning code into pixel art.',blue)+
 row(2,'I hid a puzzle in my name.',purple)+
 tools.map(([name,c],i)=>animated('flip',1.3+i*.17,rect(266+i*144,197,132,36,chip,6)+icon(i,317+i*144-name.length*6,205,c)+text(347+i*144-name.length*6,222,name,fg,20,600))).join('')
 panel('about',256,'About me',about)
 const mline=(i,t,c)=>animated('log',.5+i*.23,rect(270,108+54*i,14,14,c,2)+text(308,126+54*i,t,fg,31,500,false))
 const small=face+handle(9,fg,mint)+
 animated('log',.44,path('M277 115V223',border,4))+
 mline(0,'Xin chào! I’m exploring code.',mint)+mline(1,'I like making pixel art.',blue)+mline(2,'My name hides a puzzle.',purple)+
 tools.map(([name,c],i)=>animated('flip',1.3+i*.17,rect(26+i*207,266,190,62,chip,8)+group('transform="translate('+(99+i*207-name.length*9)+' 282) scale(1.5)"',icon(i,0,0,c))+text(142+i*207-name.length*9,308,name,fg,30,650))).join('')
 panel('about-small',354,'About me',small)
 let puzzle=cat()+text(117,67,'Name puzzle',fg,30,700,false)
 puzzle+=[...'GIABAO'].map((a,i)=>{
  const x=466+i*63
  return animated('wave',.15*i,rect(x,28,53,57,chip,7)+pixels(a,x+14,39,5,[blue,purple,mint,blue,mint,orange][i],.45))
 }).join('')
 panel('puzzle',112,'Name puzzle • GIABAO',puzzle)
 panel('push-small',123,'git push origin main • Everything up-to-date',text(28,51,'$ git push origin main',mint,32,600)+seq(16,i=>rect(30+23*i,79,17,22,chip,1)+animated('load',i*.105,rect(30+23*i,79,17,22,i<9?mint:blue,1)))+animated('done',0,text(430,101,'Everything up-to-date',fg,30,500)))
 const bars=seq(16,i=>rect(338+14*i,34,10,16,chip,1)+animated('load',i*.105,rect(338+14*i,34,10,16,i<9?mint:blue,1)))
 panel('push',84,'git push origin main • Everything up-to-date',text(25,49,'$ git push origin main',mint,21,600)+bars+animated('done',0,text(582,49,'Everything up-to-date',fg,19,500)))
}
make(true)
make(false)
