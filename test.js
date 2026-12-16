// 실행: node test.js  (규칙을 고친 뒤 깨진 게 없는지 확인)
const assert = require('assert');
const { totalLimitIssues, isHeaderish, sheetRecords, studentId, idCols, splitRecords, check, applyFixes, bytes, LIMITS, findHeader, pickTextCol, guessArea, similarity, findDuplicates } = require('./rules.js');
const msgs = (t, a) => check(t, a).map(i => `${i.lv}:${t.slice(i.s, i.e)}`);

assert.deepStrictEqual(msgs('발표 활동에 적극적으로 참여함. 협력하는 모습을 보임.'), []);
assert.ok(msgs('유튜브 영상을 보고 발표함.').includes('error:유튜브'));
assert.ok(msgs('구글 클래스룸에 과제를 제출함.').includes('error:구글 클래스룸'));
assert.ok(msgs('교내 과학 대회에서 수상함.').includes('error:대회'));
assert.deepStrictEqual(msgs('교내 과학 대회 금상', '수상'), []);
assert.ok(msgs('친구를 도왔다.').includes('error:왔다'));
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
// 바이트 한도: 행발 900 = 한글 300자
const long = '가'.repeat(298) + '함.';
assert.ok(!check(long, '행발').some(i => i.msg.startsWith('바이트')));       // 299자+마침표 = 898바이트 → 통과
assert.ok(check(long + '가', '행발').some(i => i.msg.startsWith('바이트')));
const over = check('가'.repeat(310) + '함.', '행발').find(i => i.msg.startsWith('바이트'));
assert.strictEqual(over.s, 300);                                              // 301번째 글자부터 표시
assert.ok(!check('가'.repeat(400) + '함.', '봉사').some(i => i.msg.startsWith('바이트'))); // 한도 없는 영역
assert.ok(check('가'.repeat(10) + '함.', '세특', 20).some(i => i.msg.startsWith('바이트')));  // 직접 준 한도
assert.strictEqual(guessArea('진로활동 특기사항'), '진로');

const rows = [['2026 세특'], ['반', '번호', '성명', '세부능력 및 특기사항'], [1, 1, '가', '아주 긴 문장으로 활동함.'], [1, 2, '나', '긴 문장으로 활동함.']];
assert.strictEqual(findHeader(rows), 1);
assert.strictEqual(pickTextCol(rows, 1), 3);
assert.strictEqual(guessArea('행동특성 및 종합의견'), '행발');

// 문맥 맞춤법 + 자동 수정
const fixed = t => applyFixes(t, check(t, '세특'));
assert.strictEqual(fixed('반장이 돼고 싶어 함.'), '반장이 되고 싶어 함.');
assert.strictEqual(fixed('숙제를 않 함.'), '숙제를 안 함.');
assert.strictEqual(fixed('재능이 들어남.'), '재능이 드러남.');
assert.strictEqual(fixed('참여률과 출석율이 높음.'), '참여율과 출석률이 높음.');
assert.strictEqual(fixed('자율 활동과 법률 수업에 참여함.'), '자율 활동과 법률 수업에 참여함.'); // 바른 말은 그대로
assert.strictEqual(fixed('포기하지않고 중요성을 알게됨.'), '포기하지 않고 중요성을 알게 됨.');
assert.strictEqual(fixed('스스로 할수있음.'), '스스로 할 수 있음.');
assert.strictEqual(fixed('스스로 할 수있음.'), '스스로 할 수 있음.');
assert.strictEqual(fixed('몇가지 방법을 유튜브에서 찾음.'), '몇 가지 방법을 동영상 플랫폼에서 찾음.');
assert.strictEqual(fixed('존경해 마지않음. 머지않아 성장함.'), '존경해 마지않음. 머지않아 성장함.'); // 한 단어는 그대로
assert.ok(check('구지가를 낭송함.').every(i => i.msg !== "'굳이'가 바른 말"));
assert.ok(check('결과가 좋을 것 같음.').some(i => i.msg.startsWith('추측')));

// 중복 검사
assert.strictEqual(similarity('같은 문장임.', '같은 문장임.'), 1);
assert.ok(similarity('수업에 적극적으로 참여함.', '체육 활동을 즐김.') < 0.3);
const S = '모둠 활동에서 친구들의 의견을 경청하고 조율하는 모습을 보임.';
const recs = [
  { id: '1-1', area: '세특', text: '배드민턴 기본 기술을 꾸준히 연습함. ' + S },
  { id: '2-5', area: '세특', text: '배드민턴 기본 기술을 꾸준히 연습함. ' + S },
  { id: '1-2', area: '세특', text: '줄넘기 기록을 스스로 측정하며 향상시키려 노력함.' },
  { id: '1-2', area: '행발', text: S },
  { id: '1-2', area: '창체', text: S },
];
const d = findDuplicates(recs);
assert.strictEqual(d.pairs.length, 1);
assert.deepStrictEqual([d.pairs[0].a.id, d.pairs[0].b.id], ['1-1', '2-5']);
assert.strictEqual(d.shared.find(e => e.text === S).ids.length, 3);
assert.deepStrictEqual(d.inner.map(e => e.id), ['1-2']);

// PDF·스캔 글 나누기 (가상 출력본)
const pdfText = `학교생활기록부
1학년 3반 5번 가상학생
1. 인적·학적사항
주민등록번호 000000-0000000 주소 어딘가
2. 출결상황
1 190 0 0 0 개근
5. 창의적 체험활동상황
학년 영역 시간 특기사항
1 자율·자치활동 34 학급 회의에서 의견을 조율하며
규칙을 정하는 데 기여함.
동아리활동 34 (체육부) 배드민턴 기술을 꾸준히 연습함.
진로활동 17 진로 탐색 활동에서 체육 교사의 역할을 조사함.
진로 검사 결과를 바탕으로 계획을 세움.
6. 교과학습발달상황
과목 원점수 성취도
국어 92/75.3 A
국어: 시를 낭송하며 운율을 살려 표현하는 능력이 뛰어남.
체육: 배드민턴 경기에서 전략을 세워 협력하는 모습을 보임.
- 2 -
1학년 3반 5번 가상학생
9. 행동특성 및 종합의견
규칙을 잘 지키며 친구를 배려하는 태도가 돋보임.
1학년 3반 6번 가상학생2
1. 인적·학적사항
9. 행동특성 및 종합의견
학급 일에 책임감을 가지고 성실히 참여함.`;
const pr = splitRecords(pdfText);
assert.deepStrictEqual(pr.map(r => `${r.id}|${r.area}|${r.sub || ''}`), [
  '3-5|자율|자율', '3-5|동아리|동아리', '3-5|진로|진로', '3-5|세특|국어', '3-5|세특|체육', '3-5|행발|', '3-6|행발|']);
assert.strictEqual(pr[0].text, '학급 회의에서 의견을 조율하며 규칙을 정하는 데 기여함.');
assert.strictEqual(pr[2].text, '진로 탐색 활동에서 체육 교사의 역할을 조사함. 진로 검사 결과를 바탕으로 계획을 세움.');
assert.ok(!JSON.stringify(pr).includes('주민') && pr.every(r => !r.text.includes('가상학생'))); // 주민번호 없음, 이름은 내용에 안 섞임
assert.strictEqual(pr[0].name, '가상학생'); assert.strictEqual(pr.at(-1).id, '3-6');
// 반·번호 줄이 없는 출력본
assert.deepStrictEqual(splitRecords('1. 인적·학적사항\n9. 행동특성 및 종합의견\n친구를 배려하는 태도가 돋보임.\n1. 인적·학적사항\n9. 행동특성 및 종합의견\n학급 일에 성실히 참여함.').map(r => r.id), ['학생1', '학생2']);

// 보이지 않는 빈칸 문자, 주민번호 줄
assert.strictEqual(splitRecords('1학년\u00013반\u00015번\n9.\u0001행동특성\u0001및\u0001종합의견\n학급\u0001일에\u0001성실히\u0001참여함.')[0].text, '학급 일에 성실히 참여함.');
assert.ok(!JSON.stringify(splitRecords('1학년 3반 5번\n9. 행동특성 및 종합의견\n주민등록번호 000000-0000000 성실한 태도로 참여함.')).includes('000000'));

// 스캔 글자 인식 결과 (표 테두리, 칸이 빠진 줄)
const sc = splitRecords('1학년 3반 5번\n5. 창의적 체험활동상황\n 자율-자치활동|34 ㅣ학급 회의에서 의견을 조율함.\n 진로 탐색 활동에서 체육 교사의 역할을 조사함.');
assert.strictEqual(sc[0].area, '자율');
assert.strictEqual(sc[0].text, '학급 회의에서 의견을 조율함. 진로 탐색 활동에서 체육 교사의 역할을 조사함.');

// 학생 반·번호 찾기 (나이스 파일마다 칸 모양이 달라서)
const sid = (head, body) => { const ids = idCols(head, body); return body.map(r => studentId(r, ids)); };
assert.deepStrictEqual(sid(['반', '번 호', '성명', '내용'], [[3, 5, '가', '글'], [3, 6, '나', '글']]), ['3-5', '3-6']);
assert.deepStrictEqual(sid(['학번', '성명', '내용'], [['10305', '가', '글'], ['10306', '나', '글']]), ['3-5', '3-6']);
assert.deepStrictEqual(sid(['구분', '성명', '내용'], [['3반 5번', '가', '글'], ['3반 6번', '나', '글']]), ['3-5', '3-6']);
assert.deepStrictEqual(sid(['', '', '', '세부능력'], [[1, 3, 5, '글'], [1, 3, 6, '글'], [1, 3, 7, '글']]), ['3-5', '3-6', '3-7']); // 제목 없음
assert.deepStrictEqual(sid(['반/번호', '내용'], [['1-3-5', '글']]), ['3-5']);
assert.deepStrictEqual(sid(['성명', '내용'], [['가', '글']]), [null]); // 못 찾으면 null

// 나이스식 띄어 쓴 칸 제목 + 위에 제목 줄
const nr = [['2026학년도 세부능력 및 특기사항'], ['', ''], ['학년', '반', '번 호', '성 명', '세부능력 및 특기사항'], [1, 3, 5, '가', '글']];
assert.strictEqual(findHeader(nr), 2);
assert.deepStrictEqual(idCols(nr[2], nr.slice(3)), { ban: 1, num: 2, name: 3 });

// 다음 쪽으로 넘어간 글 이어 붙이기, 쪽마다 반복되는 제목 줄 건너뛰기
const pg = [['반', '번 호', '성 명', '세부능력 및 특기사항'],
  [3, 5, '가', '배드민턴 단원에서 기본 기술을 꾸준히 연습하며 협'],
  ['', '', '', '력하는 모습을 보임. 경기 규칙을 잘 지킴.'],
  ['반', '번 호', '성 명', '세부능력 및 특기사항'],
  [3, 6, '나', '농구 수업에서 패스를 연습함.'],
  ['', '', '', '수비 전략을 친구들과 토의함.']];
const sr = sheetRecords(pg, 0, 3, idCols(pg[0], pg.slice(1)), '세특');
assert.deepStrictEqual(sr.map(r => r.id + '|' + r.text), [
  '3-5|배드민턴 단원에서 기본 기술을 꾸준히 연습하며 협력하는 모습을 보임. 경기 규칙을 잘 지킴.',
  '3-6|농구 수업에서 패스를 연습함. 수비 전략을 친구들과 토의함.']);

// 제목처럼 생긴 칸은 학생 글이 아님
for (const x of ['희망분야', '특기사항', '세 부 능 력 및 특 기 사 항', '행동특성 및 종합의견', '자율·자치활동 특기사항', '과목 시간']) assert.ok(isHeaderish(x), x);
for (const x of ['성실하게 참여함.', '배드민턴 단원에서 기본 기술을 꾸준히 연습함', '친구를 배려하는 태도가 돋보임.']) assert.ok(!isHeaderish(x), x);
const hdr = [['번호', '성명', '내용'], [1, '가', '특기사항'], [2, '나', '특 기 사 항'], [3, '다', '친구를 배려하는 태도가 돋보임.']];
assert.deepStrictEqual(sheetRecords(hdr, 0, 2, idCols(hdr[0], hdr.slice(1)), '행발').map(r => r.id), ['3번']);
// 짧은 글끼리는 중복 비교 안 함
assert.strictEqual(findDuplicates([{ id: 'a', area: '세특', text: '특기사항 없음' }, { id: 'b', area: '세특', text: '특기사항 없음' }]).pairs.length, 0);

// 번호 순서, 방과후는 확인(🟡)
const od = [['반', '번호', '내용'], [3, 10, '열 번째 학생 글.'], [3, 2, '두 번째 학생 글.'], [2, 7, '다른 반 학생 글.']];
assert.deepStrictEqual(sheetRecords(od, 0, 2, idCols(od[0], od.slice(1)), '세특').map(r => r.id), ['2-7', '3-2', '3-10']);
assert.ok(check('(방과후) 배드민턴 활동에 참여함.', '세특').every(i => i.lv === 'warn'));

// 개조식 문장 끝
const ends = x => check(x, '세특').filter(i => /서술형|덜 끝난/.test(i.msg)).map(i => i.lv);
assert.deepStrictEqual(ends('토론을 이끎. 작품을 만듦. 원리를 앎. 성실한 태도. 참여함. 모범생임.'), []);
assert.deepStrictEqual(ends('친구를 도왔다. 열심히 했어요.'), ['error', 'error']);
assert.deepStrictEqual(ends('적극적으로 참여하며.'), ['warn']);

// 나이스 창체 출력본 모양 (가상): 쪽마다 제목 2줄, 줄마다 영역, 쪽 번호 줄, '1학년 7반' 제목
const E = '';
const cc = [
  [E, E, E, E, E, E, E, E, E, E],
  ['1학년 7반', E, E, E, E, E, E, '사용자명 :', E, E],
  ['번 호', '성  명', E, '학 년', '창의적 체험활동상황', E, E, E, E, E],
  [E, E, E, E, '영 역', E, '특기사항', E, E, E],
  [1, '가상갑', E, 1, '자율·자치활동', E, '학급 회의에서 의견을 조율하며 규칙을 정하는 데 기여', E, E, E],
  [E, E, E, E, E, E, 1, '/', 12, E],
  ['번 호', '성  명', E, '학 년', '창의적 체험활동상황', E, E, E, E, E],
  [E, E, E, E, '영 역', E, '특기사항', E, E, E],
  [1, E, E, 1, '자율·자치활동', E, '함. 학급 행사를 주도함.', E, E, E],
  [E, E, E, E, E, E, 1, '/', 12, E],
  ['번 호', '성  명', E, '학 년', '창의적 체험활동상황', E, E, E, E, E],
  [E, E, E, E, '영 역', E, '특기사항', E, E, E],
  [1, E, E, 1, '동아리활동', E, E, E, E, E],
  [E, E, E, E, E, E, '(체육부) 배드민턴 기술을 꾸준히 연습함.', E, E, E],
  [2, '가상을', E, 1, '자율·자치활동', E, '친구들의 의견을 경청하는 태도가 돋보임.', E, E, E],
  [E, E, E, E, E, E, '※ 학교 안내 문구', E, E, E],
  [1, E, E, 1, '진로활동', E, '희망분야', E, E, E],
  [E, E, E, E, E, E, '진로 탐색 활동에 참여함.', E, E, E],
  [2, E, E, 1, '진로활동', E, '희망분야', E, E, E],
  [E, E, E, E, E, E, '직업 체험 보고서를', E, E, E],
  [E, E, E, E, E, E, 3, '/', 12, E],
  ['번 호', '성  명', E, '학년', '창의적체험활동', E, E, E, E, E],
  [E, E, E, E, '영역', E, '특기사항', E, E, E],
  [E, E, E, E, E, E, '작성함.', E, E, E],
  [E, E, E, E, E, E, 2, '/', 12, E]];
const ch = findHeader(cc), cr = sheetRecords(cc, ch, pickTextCol(cc, ch), idCols(cc[ch], cc.slice(ch + 1)), '창체');
assert.deepStrictEqual(cr.map(r => `${r.id}|${r.name}|${r.area}|${r.text}`), [
  '7-1|가상갑|자율|학급 회의에서 의견을 조율하며 규칙을 정하는 데 기여함. 학급 행사를 주도함.',
  '7-1|가상갑|동아리|(체육부) 배드민턴 기술을 꾸준히 연습함.',
  '7-1|가상갑|진로|진로 탐색 활동에 참여함.',
  '7-2|가상을|자율|친구들의 의견을 경청하는 태도가 돋보임.',
  '7-2|가상을|진로|직업 체험 보고서를작성함.']);

// 서술형 끝 자동 고치기, ')' 끝 허용, 방과후 지적 안 함
const fx = x => applyFixes(x, check(x, '세특'));
assert.deepStrictEqual(['실험에 참여했다.', '보고서를 작성하였다.', '성실한 학생이다.', '관심이 있다.', '역할을 잘 해냈다.', '책을 읽었다.', '발표했어요.', '열심히 노력하는 학생이었다.'].map(fx),
  ['실험에 참여함.', '보고서를 작성함.', '성실한 학생임.', '관심이 있음.', '역할을 잘 해냄.', '책을 읽음.', '발표함.', '열심히 노력하는 학생임.']);
assert.strictEqual(fx('친구를 돕는다.'), '친구를 돕는다.');
assert.deepStrictEqual(check('배드민턴 기술을 익힘 (방과후)', '세특'), []);
assert.deepStrictEqual(check('방과후 활동에 성실히 참여함.', '세특'), []);

// 학생 입장 표현: 문장 끝에서만, 추천 말 붙음
assert.deepStrictEqual(check('배움을 실천함. 이해한 내용을 발표함.', '세특'), []);
const vw = check('협동의 중요성을 배움. 원리를 이해함.', '세특');
assert.deepStrictEqual(vw.map(i => i.alts.filter(a => !a.chk).map(a => a.to)), [['발표함', '에 대해 토의함', '에 대한 활동지를 작성함'], ['설명함', '적용하여 해결함', '비교함']]);
assert.deepStrictEqual(vw[0].alts[1], { from: '을 배움', to: '에 대해 토의함' });
assert.strictEqual(check('진로에 대해 알게 됨.', '세특')[0].alts[0].to, '심도 있게 탐색함');

// 중복: 겹치는 문장 짝
const dd = findDuplicates([{ id: '1-1', area: '세특', text: '배드민턴 기본 기술을 꾸준히 연습하며 실력을 키움. 경기 규칙을 잘 지키고 친구를 배려함.' },
  { id: '1-2', area: '세특', text: '배드민턴 기본 기술을 꾸준히 연습하며 실력을 키움. 경기 규칙을 잘 지키고 친구를 배려함.' }]);
assert.strictEqual(dd.pairs[0].same.length, 2);

// 칸 안 줄바꿈 유지
const nl = [['번호', '내용'], [1, '첫째 줄 내용임.\r\n둘째 줄 내용임.']];
assert.strictEqual(sheetRecords(nl, 0, 1, idCols(nl[0], nl.slice(1)), '세특')[0].text, '첫째 줄 내용임.\n둘째 줄 내용임.');

// 나이스 자유학기 출력본 모양 (가상): 영역 줄마다 항목 하나, 주제선택 여러 개
const fr = [
  [E, '1학년 7반', E, E, E, E, E, E, E, E, E],
  [E, '번 호', '성  명', '학년', E, '학기', '자유학기활동상황', E, E, E, E],
  [E, E, E, E, E, E, '영 역', E, '시 간', E, '특기사항'],
  [E, 1, '가상갑', 1, E, 1, '주제선택활동', E, 17, E, '연극 수업에서 대본을 함께 씀.'],
  [E, 1, E, 1, E, 1, '주제선택활동', E, 17, E, '코딩 수업에서 간단한 게임을 만듦.'],
  [E, 1, E, 1, E, 1, '진로탐색활동', E, 34, E, '직업 체험에서 질문을 꾸준히'],
  [E, E, E, E, E, E, E, E, E, 1, '/'],
  [E, '번 호', '성  명', '학년', E, '학기', '자유학기활동상황', E, E, E, E],
  [E, E, E, E, E, E, '영 역', E, '시 간', E, '특기사항'],
  [E, 1, E, 1, E, 1, '진로탐색활동', E, 34, E, '이어 감.'],
  [E, 2, '가상을', 1, E, 1, '주제선택활동', E, 17, E, '미술 수업에서 협동 작품을 만듦.'],
  [E, 3, '가상병', 1, E, 1, E, E, 17, E, '연극 수업에서 무대를 꾸밈.']];
const fh = findHeader(fr), fc = pickTextCol(fr, fh);
assert.deepStrictEqual(sheetRecords(fr, fh, fc, idCols(fr[fh], fr.slice(fh + 1)), '자유학기').map(r => `${r.id}|${r.name}|${r.area}|${r.sub}|${r.text}`), [
  '7-1|가상갑|자유학기|주제선택|연극 수업에서 대본을 함께 씀.',
  '7-1|가상갑|자유학기|주제선택|코딩 수업에서 간단한 게임을 만듦.',
  '7-1|가상갑|자유학기|진로탐색|직업 체험에서 질문을 꾸준히이어 감.',
  '7-2|가상을|자유학기|주제선택|미술 수업에서 협동 작품을 만듦.',
  '7-3|가상병|자유학기|주제선택|연극 수업에서 무대를 꾸밈.']);

// 자유학기 합계 3000바이트: 1500씩 두 개(합 3000)는 통과, 넘치면 넘친 곳부터
const half = '가'.repeat(499) + '.';   // 1498 바이트
const ok2 = totalLimitIssues([{ id: '1-1', area: '자유학기', sub: '주제선택', text: half + half, iss: [] }, { id: '1-1', area: '자유학기', sub: '진로탐색', text: half + half, iss: [] }]);
assert.ok(ok2.every(r => !r.iss.length)); // 주제선택 2996, 진로탐색 2996: 따로 세서 통과
const big = totalLimitIssues([{ id: '1-1', area: '자유학기', sub: '주제선택', text: half + half, iss: [] }, { id: '1-1', area: '자유학기', sub: '주제선택', text: '나나나.', iss: [] }]);
assert.strictEqual(big[0].iss.length, 0); assert.strictEqual(big[1].iss[0].s, 1);

// 띄어쓰기 더: 잡아야 하는 것
const sp = x => applyFixes(x, check(x, '세특'));
assert.deepStrictEqual([
  '친구 와 함께 발표함.', '학교 에서 활동함.', '규칙 을 지킴.', '‘협동’ 의 의미를 발표함.', '친구들 과 토의함.',
  '수업에 참여 함.', '원리를 이해 함.', '자료를 조사 하며 발표함.', '꾸준히 노력 하는 모습을 보임.',
  '경기하는동안 집중함.', '할수 있는만큼 노력함.', '작업하는중 질문함.', '방학동안 독서함.', '수업때 발표함.', '그것때문에 노력함.',
  '두명이 함께함.', '여러가지 방법을 씀.', '두번째 시도에서 성공함.', '연습할 수록 실력이 늘었음.', '규칙에대해 토의함.', '영상을통해 배움을 실천함.'].map(sp), [
  '친구와 함께 발표함.', '학교에서 활동함.', '규칙을 지킴.', '‘협동’의 의미를 발표함.', '친구들과 토의함.',
  '수업에 참여함.', '원리를 이해함.', '자료를 조사하며 발표함.', '꾸준히 노력하는 모습을 보임.',
  '경기하는 동안 집중함.', '할 수 있는 만큼 노력함.', '작업하는 중 질문함.', '방학 동안 독서함.', '수업 때 발표함.', '그것 때문에 노력함.',
  '두 명이 함께함.', '여러 가지 방법을 씀.', '두 번째 시도에서 성공함.', '연습할수록 실력이 늘었음.', '규칙에 대해 토의함.', '영상을 통해 배움을 실천함.']);
// 잡으면 안 되는 것 (바르게 쓴 문장)
const spOk = x => check(x, '세특').filter(i => /띄어|붙여/.test(i.msg)).map(i => x.slice(i.s, i.e));
for (const x of ['이 활동에서 협력함.', '학생 한 명이 발표함.', '열심히 함.', '발표를 함.', '최선을 다함.', '그동안 노력함.', '오랫동안 연습함.', '평등한 태도를 보임.',
  '고등학교 진학을 준비함.', '한번 더 시도함.', '집중하여 참여함.', '규칙대로 경기함.', '그때 발표함.', '한편 친구를 도움.', '마음대로 하지 않음.', '이만큼 성장함.',
  '함께 활동함.', '스스로 함.', '반장이 되고 싶어 함.', '체력을 기르고자 함.', '갈등을 조율함.', '공, 줄넘기 등등을 활용함.', '사과, 배 등을 그림.', '점심때 연습함.', '한동안 쉬었음.', '친구를 도우려 함.', '끝까지 해내려고 함.', '함께 하기로 함.', '문제를 어려워 함.', '스스로 하도록 함.', '신호등 모형을 만듦.', '열차례 반복함.', '세계 여러 나라를 조사함.', '가로등을 그림.', '저녁때 연습함.', '할수록 실력이 늚.'])
  assert.deepStrictEqual(spOk(x), [], x);

// A~D 보완
const fx2 = x => applyFixes(x, check(x, '세특'));
assert.ok(check('경기가 재미있다고 느낌.', '세특').some(i => i.alts), '느낌');
assert.ok(check('협동의 중요성을 배웠음.', '세특').some(i => i.alts), '배웠음');
assert.deepStrictEqual(check('3D 프린터로 작품을 만듦.', '세특').map(i => i.fix), ['삼차원']);
assert.strictEqual(fx2('CS 문법을 익힘.'), '스타일 시트 언어 문법을 익힘.');
assert.deepStrictEqual(['뒷풀이에 참여함.', '윗층을 청소함.', '어의없는 실수를 줄임.', '염두해 두고 연습함.', '단언컨데 성실함.', '으례 준비 운동을 함.', '활동을 맞친 후 정리함.',
  '규칙을 반듯이 지킴.', '정답을 맞춤.', '문제를 맞춰 봄.', '리더로써 역할을 함.', '대화로서 갈등을 해결함.', '산 넘어 마을을 그림.', '일을 벌려 놓음.', '줄넘기 회수를 기록함.', '안되는 이유를 찾음.'].map(fx2),
  ['뒤풀이에 참여함.', '위층을 청소함.', '어이없는 실수를 줄임.', '염두에 두고 연습함.', '단언컨대 성실함.', '으레 준비 운동을 함.', '활동을 마친 후 정리함.',
  '규칙을 반드시 지킴.', '정답을 맞힘.', '문제를 맞혀 봄.', '리더로서 역할을 함.', '대화로써 갈등을 해결함.', '산 너머 마을을 그림.', '일을 벌여 놓음.', '줄넘기 횟수를 기록함.', '안 되는 이유를 찾음.']);
assert.ok(check('손흥민 선수처럼 꾸준히 노력함.', '세특').some(i => /현존 인물/.test(i.msg)));
for (const x of ['축구 선수를 꿈꿈.', '국가대표 선수의 경기를 분석함.', '좋아하는 가수의 노래를 부름.', '유명한 배우의 연기를 감상함.', '배드민턴 선수처럼 연습함.', '산을 넘어 목적지에 도착함.',
  '퍼즐 조각을 맞춤.', '팀원과 호흡을 맞춤.', '학급 반장으로서 노력함.', '반듯이 앉아 수업에 참여함.', '편안한 느낌을 줌.'])
  assert.ok(!check(x, '세특').some(i => /현존 인물|맞히다|로서|로써|너머|반드시|학생 입장/.test(i.msg)), x);

// 더 나아간 추천 (실천·달라진 모습·탐구, 👀 내용 확인)
const more = (x, ph) => check(x, '세특').find(i => i.alts && !i.word).alts.filter(a => a.chk).map(a => { const k = x.lastIndexOf(a.from); return x.slice(0, k) + a.to + x.slice(k + a.from.length); });
assert.deepStrictEqual(more('협동의 중요성을 깨달음.'), ['협동의 중요성을 바탕으로 모둠 활동에 앞장섬.', '협동의 중요성을 바탕으로 점차 성장한 모습을 보임.', '협동의 중요성에 대해 자료를 찾아 탐구함.', '협동의 중요성을 실제 활동에 적용함.']);
assert.ok(more('배드민턴 기술을 배움.').includes('배드민턴 기술을 익혀 기록이 향상됨.'));
assert.ok(more('진로에 대해 알게 됨.').includes('진로에 대해 조사하고 진로 계획을 세움.'));
assert.ok(more('최선을 다하겠다고 다짐함.').includes('최선을 다하겠다고 다짐한 대로 꾸준히 실천함.'));
assert.ok(more('경기가 재미있다고 느낌.').includes('경기가 재미있다고 하며 적극적으로 참여함.'));
assert.ok(!check('편안한 느낌.', '세특').some(i => i.alts), '명사로 끝난 느낌은 지적 안 함');
assert.ok(more('원리를 잘 이해함.').includes('원리를 잘 이해하여 실제 활동에 적용함.'), '꾸며 주는 말');
assert.ok(more('배드민턴 기술을 꾸준히 배움.').includes('배드민턴 기술을 꾸준히 익혀 기록이 향상됨.'));
assert.ok(more('협동의 중요성을 깊이 깨달음.').includes('협동의 중요성을 깊이 깨닫고 모둠 활동에 앞장섬.'));
assert.ok(more('많은 것을 느낌.').includes('많은 것을 느끼고 활동에 더욱 적극적으로 참여함.'), '을/를 + 느낌은 다시 지적');
assert.ok(more('소중함을 느꼈음.').includes('소중함을 느끼고 점차 달라진 태도를 보임.'));

// 세특 출력본 모양 (번호 | 성명 | 학년 | 세부능력 및 특기사항, 쪽 번호가 '1' '/' '12' 세 칸에 나뉨, 쪽마다 제목 반복)
{
  const pg = (n) => [['1학년 3반'], [], ['번 호', '성  명', '학 년', '세부능력 및 특기사항']];
  const rows = [...pg(), [1, '가짜하나', 1, '기본 기술을 꾸준히 연습함.'], [], ['', '', '', '', '', 1, '/', 12],
    ...pg(), [2, '가짜둘', 1, '기록을 측정하여 그래프로 정리하고 '], [], ['', '', '', '', '', 2, '/', 12],
    ...pg(), [2, '가짜둘', 1, '꾸준히 연습함.'], [3, '가짜셋', 1, '체력 측정 결과를 분석함.']];
  const hd = findHeader(rows), head = rows[hd].map(String), ids = idCols(head, rows.slice(hd + 1));
  const recs = sheetRecords(rows, hd, pickTextCol(rows, hd), ids, guessArea('세특 ' + head.join(' ')));
  assert.deepStrictEqual(recs.map(r => [r.id, r.area, r.text]), [['3-1', '세특', '기본 기술을 꾸준히 연습함.'],
    ['3-2', '세특', '기록을 측정하여 그래프로 정리하고 꾸준히 연습함.'], ['3-3', '세특', '체력 측정 결과를 분석함.']]);
}

// 세특은 바이트 한도 없음 (여러 과목이 한 칸에)
assert.ok(!check('가'.repeat(2000) + '함.', '세특').some(i => /바이트|넘/.test(i.msg)), '세특 한도 없음');

// '~수'로 끝나는 낱말은 붙여 씀
for (const x of ['실수 없이 해냄.', '말실수 없이 발표함.', '별수 없이 따름.', '실수없이 해냄.'])
  assert.ok(!check(x, '세특').some(i => /할 수 있음/.test(i.msg)), x);
assert.strictEqual(applyFixes('알수 있음.', check('알수 있음.', '세특')), '알 수 있음.');
assert.strictEqual(applyFixes('만들수 없음.', check('만들수 없음.', '세특')), '만들 수 없음.');

// 과목 세특 양식 (학년도 | 학기 | 학년 | 반/번호 | 학생개인번호 | 성명 | 과목명 | 세부능력 및 특기사항): 한 줄 = 한 학생 한 과목, 과목마다 900바이트
{
  const rows = [['학년도', '학기', '학년', '반/번호', '학생개인번호', '성명', '과목명', '세부능력 및 특기사항'],
    [2026, 1, 1, '3/1', '', '가짜하나', '체육', '기본 기술을 익힘.'], [2026, 1, 1, '3/1', '', '가짜하나', '음악', '합주에 참여함.'],
    [2026, 1, 1, '3/2', '', '가짜둘', '체육', '가'.repeat(310) + '함.'], [2026, 1, 1, '3/3', '', '', '체육', '']];
  const hd = findHeader(rows), head = rows[hd].map(String), ids = idCols(head, rows.slice(hd + 1));
  const recs = sheetRecords(rows, hd, pickTextCol(rows, hd), ids, guessArea('과목 세특 ' + head.join(' ')));
  assert.deepStrictEqual(recs.map(r => [r.id, r.area, r.sub, r.sem, r.text.length]), [['3-1', '세특', '1학기 · 체육', '1학기', 10], ['3-1', '세특', '1학기 · 음악', '1학기', 8], ['3-2', '세특', '1학기 · 체육', '1학기', 312]]);
  // 같은 학생·같은 과목이라도 학기가 다르면 따로 (바로 붙어 있어도)
  const r2 = sheetRecords([rows[0], [2026, 1, 1, '3/1', '', '가', '체육', '일 학기 글.'], [2026, 2, 1, '3/1', '', '가', '체육', '이 학기 글.']], 0, 7, ids, '세특');
  assert.deepStrictEqual(r2.map(r => [r.sub, r.text]), [['1학기 · 체육', '일 학기 글.'], ['2학기 · 체육', '이 학기 글.']]);
  const { limitOf } = require('./rules.js');
  assert.strictEqual(limitOf(recs[2]), 900);
  assert.ok(check(recs[2].text, '세특', limitOf(recs[2])).some(i => /바이트/.test(i.msg)), '과목별 900 넘김');
  assert.strictEqual(limitOf({ area: '세특' }), 0, '과목 없는 세특 출력본은 한도 없음');
}

// 과목세특 최종 출력본: 과목·학년은 묶음 첫 줄에만, 학기·번호는 줄마다, 쪽마다 제목 반복, 새 쪽 첫 줄에 과목만 있는 줄
{
  const H = ['과목', '', '학년', '', '학기', '', '번 호', '', '성  명', '', '', '성취수준', '', '', '학교자율시간', '', '세부능력 및 특기사항'];
  const row = (subj, gr, sem, no, name, text) => { const r = Array(17).fill(''); Object.assign(r, { 0: subj, 2: gr, 4: sem, 6: no, 8: name, 16: text }); return r; };
  const rows = [['1학년 3반'], H, row('체육', 1, 1, 1, '가', '일 학기 글.'), row('', '', '', '', '', '이어지는 글.'), row('', '', 1, 2, '나', '둘째 학생.'), ['', '', '', '', '', '', '', '', '', '', '', '', '', '', '', 1, '/', 3],
    ['1학년 3반'], H, row('체육', 1, '', '', '', ''), row('', '', 2, 1, '가', '이 학기 글.'), row('', '', 2, 2, '나', '이 학기 둘째.')];
  const hd = findHeader(rows), head = rows[hd].map(String), ids = idCols(head, rows.slice(hd + 1));
  const recs = sheetRecords(rows, hd, pickTextCol(rows, hd), ids, guessArea('과목세특 ' + head.join(' ')));
  assert.deepStrictEqual(recs.map(r => [r.id, r.sub, r.text]), [['3-1', '1학기 · 체육', '일 학기 글. 이어지는 글.'], ['3-1', '2학기 · 체육', '이 학기 글.'],
    ['3-2', '1학기 · 체육', '둘째 학생.'], ['3-2', '2학기 · 체육', '이 학기 둘째.']]);
}

// 맞춤법 사전 (화면용 엔진을 node에서 브라우저인 척 실행)
const zlib = require('zlib'), fsx = require('fs');
global.window = global; global.document = { currentScript: null };
const HM = require('./lib/spell/hunspell.js')({ onRuntimeInitialized() {
  const R = require('./rules.js'), gz = f => zlib.gunzipSync(fsx.readFileSync(f));
  const ok = R.makeSpeller(HM, gz('lib/spell/ko.aff.gz'), gz('lib/spell/ko.dic.gz')), map = new Map();
  // 화면처럼: 점검 → 모르는 낱말을 일꾼(여기선 바로)에게 → 결과표 채우고 다시 점검
  const fill = () => { for (const w of R.spellMissing) map.set(w, R.spellSuggest(w, ok)); R.spellMissing.clear(); };
  const chk = R.check; R.check = (x, a) => { chk(x, a); fill(); return chk(x, a); };
  R.setSpeller(map);
  const sp = x => R.check(x, '세특').filter(i => i.word).map(i => i.word);
  const has = (x, w, to) => assert.ok(R.check(x, '세특').some(i => i.word === w && i.alts.some(a => a.to === to)), `${w} → ${to}`);
  has('체육 시간에 참어함.', '참어함', '참여함');
  has('리더쉽을 발휘하여 목표를 달셩함.', '리더쉽을', '리더십을'); has('리더쉽을 발휘하여 목표를 달셩함.', '달셩함', '달성함');
  has('발표를 잘 햇음.', '햇음', '했음'); has('꾸쥰히 연습함.', '꾸쥰히', '꾸준히');
  // 속도: 25명 분량(약 1만 5천 자)도 1초 안에
  const big = '배드민턴 단원에서 기본 기술을 꾸준히 연습하며 학급자치회의에서 의견을 제시함. '.repeat(400), t0 = Date.now();
  R.check(big, '세특'); assert.ok(Date.now() - t0 < 1000, '사전 점검이 너무 느려요');
  R.setSpeller(new Map()); assert.deepStrictEqual(chk('체육 시간에 참어함.', '세특').filter(i => i.word), [], '결과표에 없으면 일단 넘김 (화면 안 멈춤)');
  R.setSpeller(map);
  for (const x of ['모둠원과 협력하여 작품을 완성함.', '자기주도적으로 학습함.', '스포츠클럽 활동에서 주장을 맡음.', '하이클리어와 드롭샷의 차이를 이해함.',
    '레이업슛 동작을 분석함.', '심폐소생술 실습을 성실히 수행함.', '스포츠 마케터에 관심을 보임.', '플라잉디스크 던지기를 익힘.'])
    assert.deepStrictEqual(sp(x), [], x);
  R.setSpeller(map, ['참어함']);
  assert.deepStrictEqual(sp('체육 시간에 참어함.'), [], '내 사전');
  console.log('모든 점검 통과');
} });
