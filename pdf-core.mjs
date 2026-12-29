export function parsePages(value,total){
 if(!Number.isSafeInteger(total)||total<1)throw Error('頁數無效');
 const v=String(value).trim().toLowerCase();
 if(v==='all')return Array.from({length:total},(_,i)=>i+1);
 if(!v)throw Error('請輸入頁碼');
 const set=new Set();
 for(const token of v.split(',')){
 const m=token.trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
 if(!m)throw Error('頁碼格式錯誤');
 const a=Number(m[1]),b=Number(m[2]||m[1]);
 if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<1||b<a||b>total)throw Error('頁碼超出範圍');
 for(let i=a;i<=b;i++)set.add(i);
 }
 return [...set].sort((a,b)=>a-b);
}
export function candidateCodes(text){
 return [...new Set(String(text).toUpperCase().match(/\b(?:BB|TB)\s*\d{3,4}\b/g)||[])].map(x=>x.replace(/\s/g,''));
}
