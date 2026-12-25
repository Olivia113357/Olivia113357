// Convert the public avatar into a palette index for each square of a 40×40 grid.
// Optional helper. The card renderer only needs the resulting text file.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
const rgb = execFileSync("magick",[process.argv[2],"-auto-orient","-resize","40x40^","-gravity","center","-extent","40x40","-depth","8","rgb:-"])
const pixels = Array.from({length:40},(_,y)=>Array.from({length:40},(_,x)=>{
  const i=3*(40*y+x),[r,g,b]=rgb.subarray(i,i+3)
  const n=r*.25+g*.65+b*.1
  if (n>138 && Math.max(r,g,b)-Math.min(r,g,b)<13 && (y<30 || x<14 || x>25)) return '.'
  return Math.min(15,Math.max(0,Math.floor((n-12)/15))).toString(16)
}).join(''))
writeFileSync(new URL('pixels.txt',import.meta.url),pixels.join('\n')+'\n')
