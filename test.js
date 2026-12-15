// 실행: node test.js  (규칙을 고친 뒤 깨진 게 없는지 확인)
const assert = require('assert');
const { check, bytes, findHeader, pickTextCol, guessArea } = require('./rules.js');
const msgs = (t, a) => check(t, a).map(i => `${i.lv}:${t.slice(i.s, i.e)}`);

assert.deepStrictEqual(msgs('발표 활동에 적극적으로 참여함. 협력하는 모습을 보임.'), []);
assert.ok(msgs('유튜브 영상을 보고 발표함.').includes('error:유튜브'));
assert.ok(msgs('구글 클래스룸에 과제를 제출함.').includes('error:구글 클래스룸'));
assert.ok(msgs('교내 과학 대회에서 수상함.').includes('error:대회'));
assert.deepStrictEqual(msgs('교내 과학 대회 금상', '수상'), []);
assert.ok(msgs('친구를 도왔다.').includes('error:다'));
assert.ok(msgs('역활을 맡음.').includes('error:역활'));
assert.ok(msgs('할수 있음.').some(m => m.startsWith('warn:할수')));
assert.ok(msgs('기간은 3월~6월임.').includes('error:~'));
assert.deepStrictEqual(msgs('2026.03.02.-2026.06.07. 동안 활동함.'), []);
assert.ok(msgs('2026-3-2 활동함.').some(m => m.startsWith('warn:2026')));
assert.ok(msgs('PPT를 만들고 software를 설명함.').includes('warn:software'));
assert.ok(!msgs('PPT로 발표함.').length);
assert.ok(msgs('漢字를 씀.').includes('error:漢'));
assert.ok(msgs('중요성을 알게 됨.').includes('warn:알게 됨'));
assert.strictEqual(bytes('가a\n'), 6);

const rows = [['2026 세특'], ['반', '번호', '성명', '세부능력 및 특기사항'], [1, 1, '가', '아주 긴 문장으로 활동함.'], [1, 2, '나', '긴 문장으로 활동함.']];
assert.strictEqual(findHeader(rows), 1);
assert.strictEqual(pickTextCol(rows, 1), 3);
assert.strictEqual(guessArea('행동특성 및 종합의견'), '행발');
console.log('모든 점검 통과');
