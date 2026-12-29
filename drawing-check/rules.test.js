// node drawing-check/rules.test.js
const assert = require('assert'), R = require('./rules.js');

// 依 H4.0m 單面牆模圖（FW-002-T002）人工判讀的構件與接點，應算出使用者確認過的全部 26 項
const read = {
  system: 'honeycomb', title: 'H=4.0m', faces: 1, seams: 0,
  materials: [
    ['bb', 1800, 4], ['bb', 2100, 4], ['tb', 2400, 14], ['board', 0, 4], ['channel', 0, 2], ['waler', 0, 1], ['adjuster', 0, 4], ['rect', 0, 2], ['tri', 0, 2],
    ['clamp', 0, 12], ['pipeH', 2000, 6], ['pipeD', 2500, 3], ['platform', 0, 2], ['plate', 0, 4], ['jack', 0, 4], ['anchorRod', 0, 4], ['lotus', 0, 4], ['jbolt', 0, 4], ['anchorNut', 0, 4]
  ].map(([key, size_mm, qty]) => ({ key, size_mm, qty, sure: 'high', how: '' })),
  joints: [['clipV', 28], ['splice', 2], ['rectFace', 4], ['channel', 4], ['plateOther', 4], ['railJoint', 4]].map(([id, count]) => ({ id, count, sure: 'high' }))
};
const hand = R.parseManual(R.SAMPLE);
assert.deepEqual(hand.bad, []); assert.equal(hand.items.length, 26);
let out = R.compare(R.compute(R.clean(read)), hand.items);
assert.deepEqual(out.filter(r => r.state !== 'ok').map(r => [r.name, r.qty, r.hand, r.state]), []);
assert.equal(out.length, 26);

// 手算少算、漏列、多列都要抓得到
const wrong = R.parseManual(R.SAMPLE.replace('萬向活扣 10', '萬向活扣 6').replace('六角插銷 20\n', '') + '\n踏板 3');
out = R.compare(R.compute(R.clean(read)), wrong.items);
const st = n => out.find(r => r.name === n).state;
assert.equal(st('萬向活扣'), 'diff'); assert.equal(st('六角插銷'), 'nohand'); assert.equal(st('施工平台踏板'), 'noread');

// 看不清楚的數字要變待核，不能當 0
const un = structuredClone(read); un.materials.find(m => m.key === 'clamp').qty = null; un.joints[0].count = '約28';
out = R.compute(R.clean(un));
assert.equal(out.find(r => r.key === 'pin').qty, null); assert.equal(out.find(r => r.key === 'clip').qty, null); assert.equal(out.find(r => r.key === 'bolt').qty, 48);

// Claude 自行回報的配件數要忽略
const extra = structuredClone(read); extra.materials.push({ key: 'bolt', qty: 999 });
assert.equal(R.compute(R.clean(extra)).find(r => r.key === 'bolt').qty, 48);

// 三角背撐架用不同固定件；有片縫時不再加單片預列
const tri = R.compute(R.clean({ system: 'triangle', faces: 1, seams: 2, materials: [{ key: 'platform', qty: 2 }], joints: [{ id: 'triLower', count: 2 }, { id: 'channel', count: 9 }] }));
assert.equal(tri.find(r => r.key === 'triWasher').qty, 48); assert.equal(tri.find(r => r.key === 'platBolt').qty, 2); assert.equal(tri.find(r => r.key === 'seamNut').qty, 12); assert(!tri.find(r => r.key === 'bolt' || r.key === 'pin'));

// 雙面牆模：對拉盤帽兩端各 1；柱模：不預列續接用、座的插銷各 1
const dbl = R.compute(R.clean({ system: 'double', faces: 2, seams: 0, materials: [{ key: 'tieRod', qty: 6 }, { key: 'brace', qty: 3 }] }));
const q = (rows, k) => rows.find(r => r.key === k)?.qty;
assert.equal(q(dbl, 'tieNut'), 12); assert.equal(q(dbl, 'pin'), 6); assert.equal(q(dbl, 'seamRod'), 6); assert.equal(q(dbl, 'seamNut'), 12);
const col = R.compute(R.clean({ system: 'column', faces: 4, materials: [{ key: 'seat90', qty: 4 }, { key: 'tieSeat', qty: 8 }], joints: [{ id: 'rectFace', count: 36 }] }));
assert.equal(q(col, 'pin'), 12); assert.equal(q(col, 'bolt'), 144); assert.equal(q(col, 'seamRod'), undefined);
for (const s of ['auto', 'honeycomb', 'triangle', 'double', 'column']) assert(!R.prompt('x', s).includes('undefined'));

// 手算清單的各種寫法
const p = t => R.parseManual(t).items[0];
for (const [t, id, q] of [['BB1800\t4', 'bb|1800', 4], ['TP-2400 14支', 'tb|2400', 14], ['蜂巢鋼 200×161mm L=2.1m\t4', 'bb|2100', 4], ['斜拉鐵管 L2.5m 3', 'pipeD|2500', 3], ['矩型連接器：2個', 'rect', 2], ['蜂巢鋼緊結 12', 'clamp', 12], ['盤帽（續接用） 6', 'seamNut', 6], ['六分板 1220×2440 4張', 'board', 4], ['螺絲螺母 1,048', 'bolt', 1048], ['壓梁（雙C槽鋼） 1', 'waler', 1], ['WN-92P 4', 'anchorNut', 4], ['90度蜂巢鋼斜撐座 4', 'seat90', 4], ['三角背撐架-螺絲 48', 'triBolt', 48], ['蜂巢鋼斜撐座 8', 'seat', 8]])
  assert.deepEqual([p(t)?.id, p(t)?.qty], [id, q], t);
assert.deepEqual(R.parseManual('這行沒有數量').bad, ['這行沒有數量']);
const app = R.parseManual(JSON.stringify({ parts: [{ name: '蜂巢鋼', code: 'BB1800', spec: '200×161mm，L1.8m', qty: '4' }, { name: '螺桿（續接用）', code: '', spec: '', qty: '3' }] }));
assert.deepEqual(app.items.map(i => i.id), ['bb|1800', 'seamRod']);
assert.throws(() => R.clean({}));
console.log('rules ok');
