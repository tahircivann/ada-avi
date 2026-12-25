// Öğrenme günlüğü: her görev için denemeler, hatalar ve alınan yardım. Ekrandan ve depodan bağımsızdır.
const LIMIT=6000,MAX_ERRORS=12;
/** help: 0 yardımsız, 1 ve 2 ipucu, 3 kodu gördü. before: kayıt tutulmadan önce başlanmış görev. */
export const newLog=(before=false)=>({runs:0,help:0,errors:[],before,won:null,first:'',last:'',ran:''});
export function readLog(text){
 try{const log=JSON.parse(text);if(log&&Array.isArray(log.errors))return {...newLog(),...log}}catch{}
 return null;
}
/** Bir çalıştırmayı ekler. Aynı kod yeniden çalıştırılırsa deneme sayılmaz. */
export function addRun(log,{code,pass,title='',body='',line='',at=Date.now()}){
 code=code.slice(0,LIMIT);
 if(code===log.ran)return log;
 const next={...log,ran:code,runs:log.runs+1,first:log.first||code,errors:log.errors.map(e=>({...e}))};
 if(pass){
  next.last=code;
  // Daha az yardımla yeniden geçmek kaydı iyileştirir, daha çok yardım kaydı bozmaz.
  if(!log.won||log.help<log.won.help)next.won={at,help:log.help,runs:log.won?.runs||next.runs};
  next.errors.forEach(e=>e.fixed=true);
 }else{
  const same=next.errors.find(e=>e.title===title&&!e.fixed);
  if(same)Object.assign(same,{times:same.times+1,line:line||same.line,body});
  else next.errors=[...next.errors,{title,body,line,times:1,fixed:false}].slice(-MAX_ERRORS);
 }
 return next;
}
export const addHelp=(log,level)=>({...log,help:Math.max(log.help,level)});
/** Başlangıç koduna dönülünce yardım sayacı da sıfırlanır. */
export const restart=log=>({...log,help:0});
export const helpName=log=>log.before?'Kayıttan önce':log.won.help>2?'Kodu görerek':log.won.help?'İpucuyla':'Yardımsız';
/** İki kodu satır satır karşılaştırır: [' ', '-' ya da '+', satır]. */
export function diffLines(a,b){
 const x=a.trimEnd().split('\n'),y=b.trimEnd().split('\n'),t=Array.from({length:x.length+1},()=>new Uint16Array(y.length+1));
 for(let i=x.length-1;i>=0;i--)for(let j=y.length-1;j>=0;j--)t[i][j]=x[i]===y[j]?t[i+1][j+1]+1:Math.max(t[i+1][j],t[i][j+1]);
 const out=[];let i=0,j=0;
 while(i<x.length||j<y.length){
  if(i<x.length&&j<y.length&&x[i]===y[j]){out.push([' ',x[i]]);i++;j++}
  else if(i<x.length&&(j===y.length||t[i+1][j]>=t[i][j+1]))out.push(['-',x[i++]]);
  else out.push(['+',y[j++]]);
 }
 return out;
}
