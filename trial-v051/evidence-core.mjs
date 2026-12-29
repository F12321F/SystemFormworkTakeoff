// Local evidence extraction. No network or inferred quantities.
export function extractGeometry(raw){
 const t=String(raw).normalize('NFKC');
 const fields={};
 const patterns={wallLength:/(?:牆長|wall\s*length)\s*[:=：]?\s*(\d+(?:\.\d+)?)\s*(mm|m)(?![a-z])/gi,wallHeight:/(?:澆置淨高|net\s*pour\s*height)\s*[:=：]?\s*(\d+(?:\.\d+)?)\s*(mm|m)(?![a-z])/gi};
 for(const [key,re] of Object.entries(patterns)){const matches=[...t.matchAll(re)].map(m=>({value:Number(m[1])/(m[2].toLowerCase()==='mm'?1000:1),evidence:m[0]}));if(matches.length&&matches.every(m=>m.value===matches[0].value)&&matches[0].value>0)fields[key]=matches[0];}
 const single=/單面牆模|single.sided wall formwork/i.test(t),double=/雙面牆模|double.sided wall formwork/i.test(t);if(single!==double)fields.faces={value:single?1:2,evidence:single?'單面牆模文字':'雙面牆模文字'};
 return fields;
}
export function candidateQuantity(count,factor){if(!Number.isSafeInteger(count)||count<0||!Number.isSafeInteger(factor)||factor<1||!Number.isSafeInteger(count*factor))throw Error('接點數或倍率無效');return count*factor;}
