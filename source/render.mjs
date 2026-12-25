import {readFileSync,writeFileSync,rmSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {pathToFileURL} from 'node:url'
import {loadUser,summarize} from './data.mjs'
const xml = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const shorten = (s,n)=>[...s].length<=n?s:[...s].slice(0,n-1).join('')+'…'

const read=f=>readFileSync(new URL(f,import.meta.url),'utf8')
let seed=2026
const rnd=()=> (seed=seed*16807%2147483647)/2147483647
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const group=(attrs,s)=>`<g ${attrs}>${s}</g>`
const glyphs={
 G:[14,17,16,23,17,17,14], B:[30,17,17,30,17,17,30],
 I:[14,4,4,4,4,4,14], A:[14,17,17,31,17,17,17], O:[14,17,17,17,17,17,14]
}
const animated=(kind,t,inner)=>group(`class="${kind}" style="animation-delay:${t.toFixed(2)}s"`,inner)
const text=(x,y,s,color,size=22,weight=500,mono=true)=>`<text x="${x}" y="${y}" font-family="${mono?'ui-monospace,Consolas,Liberation Mono,monospace':'-apple-system,BlinkMacSystemFont,Segoe UI,Arial,sans-serif'}" font-size="${size}" font-weight="${weight}" fill="${color}">${xml(s)}</text>`
const path=(d,c,w=2)=>`<path stroke="${c}" stroke-width="${w}" fill="none" d="${d}"/>`
const portrait=read('pixels.txt').trim().split('\n')
const motion=`
.noise{opacity:0}
@media(prefers-reduced-motion:no-preference){
 .portrait,.letter,.noise,.line,.tile,.progress,.success{animation:scan 12s linear infinite backwards}
 .spark{animation:spark 12s ease-out infinite backwards}
 .letter{animation-name:spell}
 .noise{animation-name:shuffle}
 .line{animation-name:type}
 .tile{animation-name:flip;transform-box:fill-box;transform-origin:center}
 .progress{animation-name:load}
 .success{animation-name:done}
}
@keyframes spark{0%,16%{opacity:.18}21%,92%{opacity:1}99%,100%{opacity:.18}}
@keyframes scan{0%{opacity:.04}1%,79%{opacity:1}81%,100%{opacity:.04}}
@keyframes spell{0%,14%{opacity:0}15%,82%{opacity:1}83%,100%{opacity:0}}
@keyframes shuffle{0%,12%{opacity:1}15%,82%{opacity:0}85%,100%{opacity:1}}
@keyframes type{0%,21%{opacity:0;transform:translateX(-8px)}25%,86%{opacity:1;transform:none}89%,100%{opacity:0}}
@keyframes flip{0%,25%{transform:scaleY(0)}29%,86%{transform:scaleY(1)}90%,100%{transform:scaleY(0)}}
@keyframes load{0%,33%{opacity:0}34%,80%{opacity:1}83%,100%{opacity:0}}
@keyframes done{0%,53%{opacity:0}56%,93%{opacity:1}95%,100%{opacity:0}}`
function make(light,data,history,files){
 const theme=light?'light':'dark'
 function save(name,h,title,content){
  files.set('art/'+name+'-'+theme+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" width="864" height="${h}" viewBox="0 0 864 ${h}" role="img"><title>${xml(title)}</title><style>${motion}</style>${content}</svg>\n`)
 }
 seed=2026
 const [bg,fg,muted,border,mint,blue,chip,orange]=light?
 ['#f7fbff','#11253b','#476584','#c6dae7','#027267','#1760a2','#e5f0fb','#c04724']:
 ['#0c1723','#ebf6ff','#9ebad0','#233b50','#64f7dd','#70c2ff','#142c40','#ff916b']
 const centered=(x,y,s,c,size,w=500)=>text(x,y,s,c,size,w).replace('<text ', '<text text-anchor="middle" ')
 const panel=(y,h,body)=>group('transform="translate(0 '+y+')"', '<rect x=".5" y=".5" width="863" height="'+(h-1)+'" rx="14" fill="'+bg+'" stroke="'+border+'"/>'+body)
 const command=s=>text(26,40,'$',mint,23,700)+text(55,40,s,fg,23,700)
 const colors='061324 0b2034 10304b 144361 1a5c77 1d7d91 2899a2 36b7b6 42c9c4 58dccc 74eed8 97f7e5 b4fff1 d2fffa ecfffd ffffff'.split(' ')
 const bands=Array(81).fill('')
 let hero=rect(20,20,244,244,'#081829',6)
 portrait.forEach((row,y)=>[...row].forEach((k,x)=>{
  let c=k==='.'?(rnd()>.5?'143149':'122c42'):colors[parseInt(k,16)]
  if((y===15||y===18)&&((x>=14&&x<=18)||(x>=22&&x<=26)))c=y===15?'154059':'348e9a'
  if(y===16&&x>=19&&x<=21)c='1d596c'
  if(y>=16&&y<=17&&[13,19,21,27].includes(x))c='18435b'
  bands[x+y+Math.floor(rnd()*3)]+=rect(22+x*6,22+y*6,5.6,5.6,'#'+c,.6)
 }))
 hero+=bands.map((b,i)=>animated('portrait',.019*i-.14,b)).join('')
 hero+=path('M20 39V20H39M245 20H264V39M20 245V264H39M245 264H264V245',mint,2)
 const matrix=new Set()
 for(const [i,a] of [...'GIABAO'].entries()){
  const start=6*i+(i>=3?3:0)
  glyphs[a].forEach((row,j)=>{for(let k=0;k<5;k++)if(row&(16>>k))matrix.add(start+k+','+(j+4))})
 }
 for(const [x,y] of [[28,0],[29,0],[30,1],[29,2]])matrix.add(x+','+y)
 const noise=[mint,blue,light?'#35b4ae':'#268cac',light?'#246c93':'#195573']
 for(let i=0;i<38;i++)for(let j=0;j<11;j++){
  const x=306+i*13.5,y=21+j*13.5
  const dot=c=>rect(x,y,11.6,11.6,c,1.9)
  if(j>=4)hero+=dot(chip)
  if(j>=3)hero+=animated('noise',rnd()*.45,group('opacity="'+(.4+rnd()*.6).toFixed(2)+'"',dot(noise[Math.floor(rnd()*4)])))
  if(matrix.has(i+','+j))hero+=animated('letter',i*.033+rnd()*.04,dot(i<18?blue:mint))
 }
 hero+=centered(561,213,'Xin chào! I’m exploring code.',fg,25,700)+centered(561,248,'Pixel art · Coding puzzles',muted,21)
 const log=command('git log --graph')+text(767,40,'main',muted,21,600)+
 history.map(([id,subject],i)=>{
  const c=i?blue:mint, y=84+i*42
  const label=({'972799d':'Add a pixel portrait and tool icons','429b1c8':'Create a README with a name puzzle'})[id] || subject
  return animated('line',.35*i,(!i && history.length>1?path('M36 77V120',border,4):'')+
   rect(29,y-14,14,14,c,3)+text(57,y,id,c,22,700)+text(173,y,shorten(label,46),fg,22))
 }).join('')
 const icon=(i,x,y,c)=>{
  const shapes=[
   '<path d="M0 10L10 0L20 10L10 20Z" fill="'+c+'"/>'+path('M6 4L15 13M10 8V16',bg,1.7)+rect(8.3,6.2,3.5,3.5,bg,1)+rect(8.3,14,3.5,3.5,bg,1)+rect(13,11,3.5,3.5,bg,1),
   '<path d="M1 0H19L17 18L10 20L3 18Z" fill="#f16a38"/>'+path('M15 4H5L5.5 9H14.5L14 14L10 15L6 14L5.8 12', '#fff',1.8),
   '<path d="M5 5V3Q5 0 10 0T15 3V7Q15 9.5 12 9.5H8Q4 9.5 4 14H2Q0 14 0 10T3 6H10V5Z" fill="'+blue+'"/>'+rect(7,2,2,2,bg,1)+
   '<path transform="rotate(180 10 10)" d="M5 5V3Q5 0 10 0T15 3V7Q15 9.5 12 9.5H8Q4 9.5 4 14H2Q0 14 0 10T3 6H10V5Z" fill="'+(light?'#eaa513':'#ffdb62')+'"/>'+rect(11,16,2,2,bg,1),
   '<path d="M10 0L20 5V15L10 20L0 15V5Z" fill="'+c+'"/>'+path('M11 6L8 5L4 7V13L8 15L11 14',bg,2)+path('M10 10H14M12 8V12M15 10H19M17 8V12',bg,1.2)
  ]
  return group('transform="translate('+x+' '+y+')"',shapes[i])
 }
 const tools=[['Git',orange],['HTML',orange],['Python',blue],['C++',mint]]
 const stack=command('ls stack/')+tools.map(([name,c],i)=>{
  const x=24+206*i
  return animated('tile',i*.24,rect(x,61,196,113,chip,9)+group('transform="translate('+(x+73)+' 75) scale(2.5)"',icon(i,0,0,c))+centered(x+98,157,name,fg,22,600))
 }).join('')
 const push=command('git push origin main')+seq(68,i=>rect(26+i*12,64,9,21,chip,1.6)+animated('progress',i*.034,rect(26+i*12,64,9,21,i<37?mint:blue,1.6)))+animated('success',0,text(582,40,'Everything up-to-date',mint,20))
 save('intro',664,'Gia Bảo • Git, HTML, Python and C++', panel(0,284,hero)+panel(298,155,log)+panel(467,196,stack))
 save('push',111,'git push origin main',panel(0,110,push))
 const units=n=>n===1?'day':'days'
 const right=(x,y,t,c,size)=>text(x,y,t,c,size).replace('<text ','<text text-anchor="end" ')
 const metrics=[['Contributions',data.contributions],['Commits',data.commits],['Stars',data.stars],['Followers',data.followers]]
 const stats=command('git stats')+right(836,40,'Activity · past year',muted,21)+metrics.map(([label,count],i)=>{
  const x=24+206*i
  return rect(x,61,196,106,chip,9)+animated('spark',i*.21,centered(x+98,111,count,i%2?blue:mint,40,700))+centered(x+98,146,label,fg,21)
 }).join('')
 const palette=light?['#dfebf5','#6dbaca','#24a6a0','#02817e','#045564']:['#193349','#227d91','#21acae','#46dfca','#a1ffea']
 const step=814/data.weeks.length
 let chart='',lastLabel=-99
 for(const [i,week] of data.weeks.entries()){
  const x=25+i*step
  if((i>0 || Number(week[0].date.slice(8))<8) && week[0].date.slice(5,7)!==data.weeks[i-1]?.[0].date.slice(5,7) && i-lastLabel>=4 && x<798){
   const month='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')[Number(week[0].date.slice(5,7))-1]
   chart+=text(x,213,month,muted,17)
   lastLabel=i
  }
  chart+=animated('spark',i*.028,week.map(d=>{
   const count=d.contributionCount
   return rect(x,228+16*d.weekday,step-2.6,13,palette[Math.min(4,count)],2)
  }).join(''))
 }
 const streak=text(26,382,'Current streak',muted,21)+text(220,382,data.streak+' '+units(data.streak),mint,22,700)+
 text(464,382,'Longest streak',muted,21)+text(661,382,data.best+' '+units(data.best),blue,22,700)
 save('stats',411,'Contributions over the past year',panel(0,410,stats+chart+streak))
 if(data.languages.length){
  const total=data.languages.reduce((sum,[,n])=>sum+n,0)
  const rows=data.languages.slice(0,4)
  if(data.languages.length>4)rows.push(['Other',data.languages.slice(4).reduce((s,[,n])=>s+n,0)])
  const languages=command('git languages')+right(836,40,'Public projects · bytes',muted,21)+rows.map(([name,n],i)=>{
   const y=85+i*40, pct=n/total*100
   return text(26,y,shorten(name,18),fg,21)+rect(276,y-16,437,16,chip,4)+
   animated('spark',i*.2,rect(276,y-16,Math.max(2,4.37*pct),16,[mint,blue,orange,muted,mint][i],4))+
   right(836,y,pct<.1?'＜0.1%':pct.toFixed(1)+'%',fg,21)
  }).join('')
  const h=80+40*rows.length
  save('languages',h+1,'Languages by code size',panel(0,h,languages))
 }
 data.projects.forEach((r,i)=>{
  const name=shorten(r.name,37)
  const label=shorten(r.primaryLanguage?.name||'Repository',16)
  const item=text(25,55,'0'+(i+1),mint,23,700)+text(76,55,name,fg,23,700)+
   right(779,55,label,muted,20)+animated('spark',.28*i,path('M805 53l18 -18m-17 0h17v17',blue,3))
  save('project-'+i,89,r.name,panel(0,88,item))
 })
}

function picture(name,alt,url){
 const open=url?'<a href="'+xml(url)+'">':''
 return `${open}<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./art/${name}-dark.svg">
  <img width="100%" alt="${xml(alt)}" src="./art/${name}-light.svg">
</picture>${url?'</a>':''}`
}

export function render(data, history){
 const files=new Map()
 for(const light of [true,false]) make(light,data,history,files)
 const parts=[
  picture('intro','Gia Bảo • Xin chào! I’m exploring code. Pixel art and coding puzzles. Git, HTML, Python and C++.'),
  picture('stats',`Past year: ${data.contributions} contributions, ${data.commits} commits. ${data.stars} stars, ${data.followers} followers. Current streak: ${data.streak}d, longest: ${data.best}d.`)
 ]
 if(data.languages.length) parts.push(picture('languages','Public projects • '+data.languages.slice(0,4).map(([name])=>name).join(', ')))
 if(data.projects.length){
  parts.push('### `$ ls projects/`')
  data.projects.forEach((r,i)=>parts.push(picture('project-'+i,r.name,'https://github.com/'+data.login+'/'+r.name)))
 }
 parts.push(read('puzzle.md').trim(),picture('push','git push origin main • Everything up-to-date'))
 files.set('README.md',parts.join('\n\n')+'\n')
 return files
}

if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
 const login=process.env.GITHUB_REPOSITORY_OWNER || 'Olivia113357'
 const data=summarize(loadUser(login))
 const history=execFileSync('git',['log','--no-merges','--invert-grep','--grep=^Refresh public profile stats$','-2','--format=%h %s'],{encoding:'utf8'})
  .trim().split('\n').map(line=>[line.slice(0,7),line.slice(line.indexOf(' ')+1)])
 const files=render(data,history)
 for(const [file,content] of files)writeFileSync(new URL('../'+file,import.meta.url),content)
 for(const name of ['languages','project-0','project-1','project-2','project-3']){
  for(const theme of ['light','dark']){
   const file='art/'+name+'-'+theme+'.svg'
   if(!files.has(file))rmSync(new URL('../'+file,import.meta.url),{force:true})
  }
 }
}
