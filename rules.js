// 생기부 점검 규칙. 규칙을 고치거나 추가할 때는 아래 표만 바꾸면 됩니다.
// 출처: 2026 학교생활기록부 최종 점검 가이드, 입력 및 점검 참고자료(금지어)

// 상호명·외국어 → 대체어 (🔴). '다음', '라인', '줌'은 일반 단어와 겹쳐서 제외.
const SUBST = {
  '구글 클래스룸': '학습 플랫폼', '네이버 밴드': '학습 플랫폼',
  '구글 미트': '화상 회의', 'zoom': '화상 회의', '구글 티비': '동영상 플랫폼',
  '구글': '포털사이트', '네이버': '포털사이트',
  '카카오톡': '메신저', '카톡': '메신저',
  '미리캔버스': '디자인 제작 플랫폼', '캔바': '디자인 제작 플랫폼',
  '패들렛': '온라인 협업 플랫폼', '띵커벨': '온라인 협업 플랫폼',
  '인스타그램': '소셜네트워크서비스', '트위터': '소셜네트워크서비스', '페이스북': '소셜네트워크서비스',
  '유튜버': '개인 미디어 제작자', '유튜브': '동영상 플랫폼', '넷플릭스': '동영상 플랫폼',
  '홀랜드 검사': '직업 선호도 조사', '홀랜드': '직업 선호도 조사',
  '크롬북': '휴대용 컴퓨터', 'MBTI': '성격유형 검사',
  'KTX': '초고속 열차', 'SRT': '초고속 열차',
  'WTO': '국제기구', 'UN': '국제기구', 'EU': '국제기구',
  'LED': '발광다이오드', '3D': '삼차원', 'CSS': '스타일 시트 언어', 'CS': '스타일 시트 언어',
  'EBS': '교육 방송', '에버랜드': '놀이공원', '레고': '블록 교구',
};

// 기재 불가 기관명 (🔴)
const ORGS = ['국제축구연맹', '유네스코', '한국민속촌', '커리어넷'];

// 대회·수상·어학 등: '수상경력' 영역 밖에서 나오면 🔴
const CONTEST = ['대회', '수상', '입상', '금상', '은상', '최우수상', '우수상', '장려상', '경시',
  '자격증', '토익', '토플', '텝스', 'TOEIC', 'TOEFL', '어학', '특허', '장학', '소논문', 'K-MOOC'];

// 영어 예외 (일반화된 명사, 단위)
const EN_OK = ['CEO', 'PD', 'UCC', 'SNS', 'PAPS', 'PPT', 'kg', 'g', 'cm', 'm', 'km', 'L', 'mL'];

// 학생 입장 표현 (🟡)
const STUDENT_VIEW = ['라고 느낌', '느낌', '느꼈음', '생각함', '생각했음', '다짐함', '다짐했음', '배움', '배웠음', '알게 됨', '알게 되었음', '알게 됐음', '이해함', '이해했음', '깨달음', '깨달았음'];
// 학생 입장 표현 → 교사가 본 행동으로 바꿔 쓸 말 (문장 끝에 올 때만 지적)
// 기재 참고자료(금지어) PDF의 대체표현을 앞에 두고, 앞에 나온 말(원리·중요성·진로 등)에 맞는 말을 먼저 보여줌
const VIEW_ALTS = {
  '이해함': ['설명함', '적용하여 해결함', '비교함', '발표함', '활동지를 작성함', '에 대해 토의함'],
  '배움': ['발표함', '활동지를 작성함', '익혀 활용함', '실습함', '기록함', '에 대해 토의함'],
  '알게 됨': ['심도 있게 탐색함', '조사하여 정리함', '발표함', '기록함', '에 대해 토의함'],
  '생각함': ['의견을 제시함', '발표함', '표현함', '대안을 제시함'],
  '다짐함': ['포부를 밝힘', '계획을 세움', '발표함'],
  '라고 느낌': ['라고 표현함', '라고 소감을 발표함', '라고 기록함'],
  '느꼈음': ['표현함', '소감을 발표함', '기록함'],
  '깨달음': ['기록함', '발표함', '성찰하여 기록함'],
  '느낌': ['표현함', '소감을 발표함', '기록함'],
};
// 지난 일로 쓴 말도 같은 추천 (배웠음 → 배움과 같게)
Object.assign(VIEW_ALTS, { '생각했음': VIEW_ALTS['생각함'], '다짐했음': VIEW_ALTS['다짐함'], '배웠음': VIEW_ALTS['배움'], '알게 되었음': VIEW_ALTS['알게 됨'],
  '알게 됐음': VIEW_ALTS['알게 됨'], '이해했음': VIEW_ALTS['이해함'], '깨달았음': VIEW_ALTS['깨달음'] });
const VIEW_CONTEXT = [
  [/원리|개념|방법|규칙|구조|과정|공식|기술|전략|용어/, ['설명함', '적용하여 해결함', '비교함', '익혀 활용함', '실습함']],
  [/중요성|필요성|소중함|가치|의미|역할|태도/, ['발표함', '에 대해 토의함', '활동지를 작성함', '표현함']],
  [/진로|꿈|직업|미래|전공|적성/, ['심도 있게 탐색함', '포부를 밝힘', '발표함']],
  [/차이|공통점|장단점|특징/, ['비교함', '설명함', '에 대해 토의함']],
  [/문제|해결|대안|개선/, ['대안을 제시함', '에 대해 토의함', '적용하여 해결함']],
  [/소감|감정|마음|기분|보람/, ['표현함', '라고 표현함', '소감을 발표함', '기록함']],
];
// 더 나아간 추천 (행동으로 실천·달라진 모습·더 깊이 탐구). '?' = 실제로 한 행동인지 선생님이 확인 (chk)
// '@…' = 앞의 '을/를'을 살려 이어 씀 (중요성을 바탕으로 …), '에 …' = 을/를까지 바꿈, '하며'·'근거' 등은 '~다고' 뒤에만
const VIEW_MORE = {
  learn: ['?@바탕으로 모둠 활동에 앞장섬', '?@바탕으로 점차 성장한 모습을 보임', '?에 대해 자료를 찾아 탐구함', '?@실제 활동에 적용함'],
  '다짐함': ['?다짐한 대로 꾸준히 실천함', '?다짐한 뒤 점차 달라진 태도를 보임'],
  '생각함': ['^근거를 들어 주장함'],
  '느낌': ['^소감문에 씀', '?^하며 적극적으로 참여함', '?@바탕으로 활동에 더욱 적극적으로 참여함', '?@바탕으로 점차 달라진 태도를 보임', '?@소감문에 구체적으로 표현함'],
  '라고 느낌': ['라고 소감문에 씀', '?라고 하며 적극적으로 참여함'],
};
const VIEW_MORE_CONTEXT = [
  [/원리|기술|방법|동작|자세|전략/, '?@익혀 기록이 향상됨'],
  [/진로|꿈|직업|미래|전공|적성/, '?에 대해 조사하고 진로 계획을 세움'],
];
// '을/를'과 학생 입장 표현 사이의 꾸며 주는 말 (원리를 '잘' 이해함, 내용을 '정확하게' 이해함)
const ADV = '(?:잘|더|꼭|다시|직접|함께|스스로|많이|깊이|새로이|[가-힣]+(?:히|게))';
const OBJ_ADV = new RegExp(`[을를] (?:${ADV} )+$`);
// 꾸며 주는 말이 있을 때: 그 말은 두고 표현만 이어 씀 (원리를 잘 이해함 → 원리를 잘 이해하여 실제 활동에 적용함)
const VIEW_LINK = { '이해함': '이해하여', '이해했음': '이해하여', '배움': '익혀', '배웠음': '익혀', '알게 됨': '알고', '알게 되었음': '알고', '알게 됐음': '알고',
  '깨달음': '깨닫고', '깨달았음': '깨닫고', '느낌': '느끼고', '느꼈음': '느끼고' };
const VIEW_FAMILY = { '이해함': 'learn', '이해했음': 'learn', '배움': 'learn', '배웠음': 'learn', '알게 됨': 'learn', '알게 되었음': 'learn', '알게 됐음': 'learn',
  '깨달음': 'learn', '깨달았음': 'learn', '다짐했음': '다짐함', '생각했음': '생각함', '느꼈음': '느낌' };

// 추천 말: 기본 3개 + 더 나아간 추천 최대 4개. [{ from: 바꿀 글, to: 바꿀 말, chk?: 내용 확인 }]. '에 대해 토의함'은 앞의 '을/를'까지 바꿈
function viewAlts(text, s, phrase) {
  return [...viewBase(text, s, phrase), ...viewMore(text, s, phrase)];
}
function viewMore(text, s, phrase) {
  const before = text.slice(Math.max(0, s - 40), s), obj = before.match(/[을를] $/), quote = /고 $/.test(before), about = /에 대해 $/.test(before);
  const adv = !obj && OBJ_ADV.test(before) && VIEW_LINK[phrase];
  const list = [...VIEW_MORE_CONTEXT.filter(([re]) => VIEW_FAMILY[phrase] === 'learn' || phrase === 'learn' ? re.test(before) : false).map(([, a]) => a),
    ...(VIEW_MORE[VIEW_FAMILY[phrase] || phrase] || [])];
  const out = [];
  for (let a of list) {
    const chk = a.startsWith('?'); if (chk) a = a.slice(1);
    if (a.startsWith('^')) { if (!quote) continue; a = a.slice(1); }
    if (a.startsWith('@')) {
      const feel = (VIEW_FAMILY[phrase] || phrase) === '느낌'; // '많은 것을 바탕으로'는 어색 → '많은 것을 느끼고 …'
      if (obj && feel) out.push({ from: phrase, to: '느끼고 ' + a.slice(1).replace(/^바탕으로 /, ''), chk });
      else if (obj) out.push({ from: obj[0] + phrase, to: obj[0] + a.slice(1), chk });
      else if (adv) out.push({ from: phrase, to: adv + ' ' + a.slice(1).replace(/^(바탕으로|익혀) /, ''), chk });
    }
    else if (a.startsWith('에 ')) {
      if (obj) out.push({ from: obj[0] + phrase, to: a, chk });
      else if (about && a.startsWith('에 대해 ')) out.push({ from: phrase, to: a.slice(5), chk }); // 진로에 대해 알게 됨 → 진로에 대해 조사하고 …
    }
    else out.push({ from: phrase, to: a, chk });
  }
  return out.slice(0, 4);
}
function viewBase(text, s, phrase) {
  const before = text.slice(Math.max(0, s - 25), s), pool = VIEW_ALTS[phrase] || [];
  const prefer = VIEW_CONTEXT.filter(([re]) => re.test(before)).flatMap(([, l]) => l);
  const rank = a => (prefer.includes(a) ? prefer.indexOf(a) : 100) * 100 + pool.indexOf(a);
  const obj = before.match(/[을를] $/);
  return pool.filter(a => !a.startsWith('에 ') || obj).sort((x, y) => rank(x) - rank(y)).slice(0, 3)
    .map(a => a.startsWith('에 ') ? { from: obj[0] + phrase, to: a }
      : obj && /[을를] /.test(a) ? { from: obj[0] + phrase, to: '에 대한 ' + a }   // 중요성을 활동지를 → 중요성에 대한 활동지를
      : { from: phrase, to: a });
}
const TEACHER_VIEW = '~발표함, ~기록함, ~하는 모습을 보임, ~대안을 제시함, ~한 모습이 돋보임';

// 자주 틀리는 맞춤법 (🔴). 쓰면서 계속 추가하세요.  '틀린 말': '바른 말'
const MISSPELL = {
  '몇일': '며칠', '역활': '역할', '금새': '금세', '어떻해': '어떻게', '할려고': '하려고', '할려는': '하려는',
  '됬': '됐', '웬지': '왠지', '왠만': '웬만', '왠일': '웬일', '희안': '희한', '오랫만': '오랜만', '오랜동안': '오랫동안',
  '일일히': '일일이', '깨끗히': '깨끗이', '곰곰히': '곰곰이', '틈틈히': '틈틈이', '꼼꼼이': '꼼꼼히', '솔직이': '솔직히',
  '바램': '바람', '설레임': '설렘', '내노라': '내로라', '문안하': '무난하', '되뇌이': '되뇌', '삼가하': '삼가',
  '함으로서': '함으로써', '하므로써': '함으로써', '않하': '안 하', '설겆이': '설거지',
  '최대값': '최댓값', '최소값': '최솟값', '기대값': '기댓값', '대표값': '대푯값', '등교길': '등굣길', '하교길': '하굣길',
  '장미빛': '장밋빛', '갯수': '개수', '촛점': '초점', '댓가': '대가', '안밖': '안팎', '희노애락': '희로애락',
  '알맞는': '알맞은', '걸맞는': '걸맞은', '익숙치': '익숙지', '넉넉치': '넉넉지', '생각컨대': '생각건대', '서슴치': '서슴지',
  '어줍잖': '어쭙잖', '눈쌀': '눈살', '덩쿨': '덩굴', '폐쇠': '폐쇄', '그리고 나서': '그러고 나서',
  '던지 말던지': '든지 말든지', '되서': '돼서', '되야': '돼야',
  '뒷풀이': '뒤풀이', '윗층': '위층', '윗쪽': '위쪽', '할께': '할게', '어의없': '어이없', '염두해': '염두에', '단언컨데': '단언컨대',
  '으례': '으레', '맞친': '마친', '맞쳤': '마쳤', '맞침': '마침', '건데기': '건더기', '애띤': '앳된', '구비구비': '굽이굽이',
  '널부러': '널브러', '움추': '움츠', '어짜피': '어차피', '대수롭잖': '대수롭지 않', '빈털털이': '빈털터리', '오도방정': '오두방정',
};

// '하다'가 붙는 명사 (생기부에 자주 나오는 말). '참여 함'처럼 띄우면 붙여 쓰라고 알려 줌
const HADA_NOUNS = ['참여', '참가', '발표', '활동', '노력', '조사', '토의', '토론', '탐구', '탐색', '연습', '이해', '분석', '정리', '작성', '기록', '제작',
  '실천', '협력', '협동', '표현', '설명', '수행', '준비', '계획', '제시', '비교', '관찰', '실험', '체험', '공부', '학습', '연구', '운동', '봉사', '배려',
  '존중', '경청', '소통', '개선', '해결', '완성', '성장', '향상', '기여', '주도', '진행', '지원', '도전', '집중', '응원', '감상', '창작', '설계', '측정',
  '평가', '반성', '성찰', '발전', '적용', '활용', '실습', '시도', '수정', '보완', '공유', '안내', '지도', '협의', '논의', '질문', '답변', '요약', '구상',
  '구성', '기획', '운영', '관리', '사용', '선택', '결정', '판단', '추론', '예측', '확인', '점검', '검토', '발휘', '극복', '인식', '파악', '습득', '터득',
  '공감', '격려', '칭찬', '양보', '인내', '소개', '전달', '제안', '조율', '참관', '견학', '방문', '독서', '감독', '심판', '시범', '연주', '공연', '촬영',
  '편집', '검색', '수집', '정돈', '청소', '정비', '구현', '개발', '설정', '모색', '고민', '토로', '다짐', '약속', '실행', '시행'];

// 문맥으로 보는 맞춤법·띄어쓰기 규칙: [찾을 패턴, 고칠 말(함수), 설명, 수준]
// 고칠 말이 null이면 자동 수정 없이 알려만 줌
// 'ㄹ 수'가 아니라 원래 '~수'로 끝나는 낱말 (실수 없이, 별수 없이는 붙여 씀)
const SU_NOUNS = ['실수', '별수', '말수', '일수', '술수', '철수', '절수', '발수', '갈수', '열수', '물수'];
const RULES = [
  [/돼(고|는|면|기|었|어|도록|며)/g, m => '되' + m[1], "'되어'로 바꿔 말이 안 되면 '되'", 'error'],
  [/않(?=\s+[가-힣])/g, () => '안', "'아니'의 뜻이면 '안' (예: 안 함)", 'error'],
  [/들어(나|난|남|낸|냄|내)/g, m => '드러' + m[1], "'보이게 되다'는 '드러나다'", 'error'],
  [/구지(?!가)/g, () => '굳이', "'굳이'가 바른 말", 'error'],
  [/가르키/g, null, "가르치다(가르침) 또는 가리키다(손가락으로 가리킴)", 'error'],
  [/([가-힣])(율|률)/g, m => m[1] + (jong(m[1]) === 0 || jong(m[1]) === 4 ? '율' : '률'),
    "받침 없거나 ㄴ 받침 뒤는 '율', 그 밖은 '률' (참여율, 출석률)", 'error', m => jong(m[1]) >= 0],
  [/(?<![마못머])지(않|못)/g, m => '지 ' + m[1], "띄어 쓰기 (하지 않음)", 'warn'],
  [/([가-힣])게(됨|되었|되어|된)/g, m => m[1] + '게 ' + m[2], "띄어 쓰기 (알게 됨)", 'warn'],
  [/([가-힣])고(있|없)(?=[음었는고으다])/g, m => m[1] + '고 ' + m[2], "띄어 쓰기 (하고 있음)", 'warn'],
  [/ 수(있|없)/g, m => ' 수 ' + m[1], "띄어 쓰기 (할 수 있음)", 'warn'],
  [/([가-힣])(수 ?있|수 ?없|때|것)/g, m => m[1] + ' ' + m[2].replace(/^수 ?/, '수 '), "띄어 쓰기 (할 수 있음, 할 때)", 'warn',
    m => (jong(m[1]) === 8 && !(m[2] !== '때' && m[2] !== '것' && SU_NOUNS.includes(m[1] + '수'))) || (m[2] === '것' && /[는은던]/.test(m[1]))],
  [/뿐만아니라/g, () => '뿐만 아니라', "띄어 쓰기", 'warn'],
  [/몇(번|명|개|가지)/g, m => '몇 ' + m[1], "띄어 쓰기 (몇 번)", 'warn'],
  // --- 띄어쓰기 더 ---
  // 조사 앞을 띄운 것 (친구 와 → 친구와). '이 활동'의 '이'는 조사가 아니라서 문장부호 앞일 때만
  [/(?<=[가-힣)’”'"」』]) (을|를|은|는|이|가|에|에서|에게|에게서|께|께서|한테|으로|로|으로서|로서|으로써|로써|의|와|과|랑|이랑|도|처럼|까지|부터|마다|조차|밖에|이나|이며|와의|과의|에서의|으로의|로의|에서도|에게도|으로도|로도|에는|에서는|으로는|로는|와도|과도|까지도|부터는|만이|만을|만의|보다는)(?=[\s.,!?)]|$)/g,
    m => m[1], "조사는 앞말에 붙여 쓰기 (친구와, 학교에서)", 'warn', m => m[1] !== '이' || /^[.,!?)]?$/.test(m.input[m.index + m[0].length] || '')],
  // 명사 + 하다를 띄운 것 (참여 함 → 참여함). '하다'가 붙는 명사 목록에 있을 때만 ('기르고자 함', '싶어 함'은 띄우는 게 맞음)
  [new RegExp(`(${HADA_NOUNS.join('|')}) (함|하였음|했음|하며|하고|하여|하는|하기|하면서|하였고|했고|하였으며|했으며|하였다|했다)(?=[\\s.,!?]|$)`, 'g'),
    m => m[1] + m[2], "'하다'는 앞말에 붙여 쓰기 (참여함, 발표하며)", 'warn'],
  // 의존 명사 (하는 동안, 할 만큼, 할 줄, 하는 척, 하는 중)
  [/([가-힣])(동안|만큼|대로|척|뻔|줄)(?=[\s.,!?]|이|을|에|으로|도|만|$)/g, m => m[1] + ' ' + m[2], "의존 명사는 띄어 쓰기 (하는 동안, 할 만큼)", 'warn',
    m => /[는던]/.test(m[1]) || jong(m[1]) === 8],
  [/(는|던)중(?![가-힣])/g, m => m[1] + ' 중', "띄어 쓰기 (하는 중)", 'warn'],
  [/([가-힣])동안/g, m => m[1] + ' 동안', "'동안'은 띄어 쓰기 (방학 동안). '그동안·오랫동안'은 붙임", 'warn', m => !/[그랫한는던]/.test(m[1]) && jong(m[1]) !== 8],
  [/([가-힣]{2})때(?=[\s.,!?]|에|의|는|도|부터|까지|마다|$)/g, m => m[1] + ' 때', "'때'는 띄어 쓰기 (수업 때)", 'warn', m => !/(끼니|저녁|점심|아침|어느|요즘)$/.test(m[1]) && jong(m[1].slice(-1)) !== 8],
  [/([가-힣])때문/g, m => m[1] + ' 때문', "'때문'은 띄어 쓰기 (그것 때문에)", 'warn'],
  // 수량 (두 명, 여러 가지, 두 번째). '한번(시도)', '한편'은 붙임
  [/(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|여러)(명|개|번|가지|권|편|곡|회|시간|살|마리|장|차례)/g, m => m[1] + ' ' + m[2], "수 뒤 단위는 띄어 쓰기 (두 명, 여러 가지)", 'warn',
    m => !(m[1] === '한' && /^(번|편|장|회|시간)$/.test(m[2])) && !(m[1] === '열' && m[2] === '차례') && !/[가-힣]/.test(m.input[m.index - 1] || '')],
  // 너무 띄운 것
  [/([가-힣]) 수록/g, m => m[1] + '수록', "'~수록'은 붙여 쓰기 (할수록)", 'warn', m => jong(m[1]) === 8],
  [/뿐 만 아니라|뿐 만아니라/g, () => '뿐만 아니라', "띄어 쓰기 (뿐만 아니라)", 'warn'],
  // ~에 대해, ~을 통해, ~에 따라 …
  [/(에|을|를|로|으로)(대해|대한|대하여|따라|따른|통해|통한|통하여|위해|위한|위하여|관한|관해|관하여|의해|의한|인해|인한|비해|걸쳐|바탕으로)/g, m => m[1] + ' ' + m[2], "띄어 쓰기 (~에 대해, ~을 통해)", 'warn'],
  [/되어지|잊혀지|쓰여지|읽혀지|불려지|놓여지|짜여지|믿겨지/g, null, "이중 피동 표현 (되어짐 → 됨)", 'warn'],
  // 헷갈리는 말 (뜻에 따라 다름 → 🟡)
  [/반듯이(?= *(지킴|지키|참여|해냄|해내|완수|실천|기억|확인))/g, () => '반드시', "'꼭'의 뜻이면 '반드시' (반듯이 = 바르게)", 'warn'],
  [/(정답|답|문제|퀴즈|과녁|표적|골대)(을|를|도)? ?맞(추|춤|춰|췄|출)/g, m => m[1] + (m[2] || '') + (m[0].includes(' ') ? ' ' : '') + '맞' + { 추: '히', 춤: '힘', 춰: '혀', 췄: '혔', 출: '힐' }[m[3]],
    "답을 바르게 대는 것은 '맞히다' (맞추다 = 서로 대어 보다)", 'warn'],
  [/(리더|대표|반장|부반장|회장|부회장|학생|부장|주장|일원|구성원|선배|후배|교사|시민|청소년|봉사자|도우미|멘토|멘티|사회자|진행자|기자|심판|팀장|조장|모둠장)(으로써|로써)/g,
    m => m[1] + m[2].replace('써', '서'), "자격·신분은 '~로서' (도구·방법은 '~로써')", 'warn'],
  [/(대화|토론|토의|운동|노력|협력|소통|방법|수단|도구|실험|연습|실천|봉사|활동)(으로서|로서)/g,
    m => m[1] + m[2].replace('서', '써'), "도구·방법은 '~로써' (자격·신분은 '~로서')", 'warn'],
  [/(산|강|바다|창문|창|담|벽|국경|고개|언덕|울타리|담장) 넘어(?! ?(가|감|갔|와|옴|왔|서|섬|오))/g, m => m[1] + ' 너머', "'저쪽 공간'은 '너머' (넘어 = 넘다)", 'warn'],
  [/(일을 ?벌려|벌려 ?놓은 ?일|판을 ?벌려|잔치를 ?벌려)/g, m => m[0].replace('벌려', '벌여'), "일·잔치를 시작하는 것은 '벌이다' (벌리다 = 사이를 넓히다)", 'warn'],
  [/(반복|연습|성공|줄넘기|출석|시도|참여|도전) ?회수|회수를 (세|셈|기록|측정|늘)/g, m => m[0].replace('회수', '횟수'), "몇 번인지는 '횟수' (회수 = 도로 거두어들임)", 'warn'],
  [/안(되는|되어|되었|되면|되고|되서|돼서|되기|됨|된다|돼)/g, m => '안 ' + m[1], "'안 되다'는 띄어 쓰기 (가엾다는 뜻의 '안되다'만 붙임)", 'warn'],
  // 현존 인물 이름 (○○○ 선수/가수/배우 …) → 직업군으로 바꾸기
  [/(?<![가-힣])([가-힣]{3}) ?(선수|가수|배우|감독|코치|작가|교수|박사|회장|아나운서|유튜버|개그맨|코미디언|방송인|아이돌|래퍼|셰프|요리사|대통령|의원|장관)(?=[\s.,!?)]|의|가|이|처럼|같이|를|을|은|는|와|과|에게|께서|도|님|$)/g, null,
    "현존 인물 이름은 쓰지 않는 게 좋아요 (직업군이나 다른 표현으로). 이름이 아니면 무시", 'warn',
    m => !/[한는던된인의적을를이가은과와도며고서에]$/.test(m[1]) && !/(테니스|마라톤|태권도|스케이트|핸드볼|레슬링|소프트볼|배드민턴|국가대표|아마추어|청소년|올림픽|세계적|운동부|축구부|야구부|농구부|배구부|육상부|뮤지컬|드라마|영화계|방송국|대학교|외국인|여자부|남자부|프로팀|은퇴한|좋아함|선생님|친구들|학생회|동아리|체육관|담당자|전문가|우리반|우리팀|상대팀|국내외|초등부|중등부|고등부|일반부|외부의|유명한|인기|최고)$/.test(m[1])],
  [/것 같음|것 같다|듯함/g, null, "추측 표현 → 관찰한 사실로 쓰기", 'warn'],
];

// 영역 추정: 파일 이름, 시트 이름, 머리글에서
const AREAS = ['공통', '자율', '동아리', '진로', '창체', '세특', '과목별 세특', '행발', '자유학기', '봉사', '독서', '수상'];

// 영역별 바이트 한도 (0 = 검사 안 함). 화면에서 바꿀 수 있고, 바꾼 값은 브라우저에 저장됨.
// 진로 1,500·행발 900은 2026학년도 축소 기준. 나머지는 2026 기재요령에서 꼭 확인하세요.
// 자유학기는 한 학생의 주제선택끼리, 진로탐색끼리 각각 합쳐서 3000바이트 (totalLimitIssues)
// 세특: 과목마다 900바이트지만 출력본은 여러 과목이 한 칸에 이어져 나와서 한도를 두지 않음 (0 = 한도 없음, 바이트 수만 보여 줌)
const LIMITS = { 자율: 1500, 동아리: 1500, 진로: 1500, 창체: 1500, 세특: 0, '과목별 세특': 900, 행발: 900, 자유학기: 3000 };
// 과목명이 따로 있는 세특(과목 세특 양식: 한 줄 = 한 학생의 한 과목)은 과목마다 900바이트
const limitOf = r => r.area === '세특' && r.sub ? LIMITS['과목별 세특'] : LIMITS[r.area];
const TOTAL_AREAS = ['자유학기'];
function guessArea(s) {
  if (/세부능력|세특|과목/.test(s)) return '세특';
  if (/행동|행발|종합의견/.test(s)) return '행발';
  if (/자유학기/.test(s)) return '자유학기';
  if (/봉사/.test(s)) return '봉사';
  if (/독서/.test(s)) return '독서';
  if (/수상/.test(s)) return '수상';
  if (/진로/.test(s)) return '진로';
  if (/동아리/.test(s)) return '동아리';
  if (/자율|자치/.test(s)) return '자율';
  if (/창의|창체/.test(s)) return '창체';
  return '공통';
}

// ---------- 점검 ----------
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const words = ks => ks.sort((a, b) => b.length - a.length)
  .map(k => /^[\x00-\x7f]+$/.test(k) ? `\\b${esc(k)}\\b` : esc(k)).join('|');
const RE = {
  subst: new RegExp(words(Object.keys(SUBST)), 'gi'),
  org: new RegExp(words(ORGS) + '|[가-힣]{2,}대학교', 'g'),
  contest: new RegExp(words(CONTEST), 'g'),
  view: new RegExp(`(${words(STUDENT_VIEW)})(?=\\s*(\\.|$))`, 'g'),
  miss: new RegExp(words(Object.keys(MISSPELL)), 'g'),
};
const substKey = Object.fromEntries(Object.entries(SUBST).map(([k, v]) => [k.toLowerCase(), v]));
// 받침 번호: 8 = ㄹ, 16 = ㅁ
const jong = ch => { const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 ? c % 28 : -1; };

// 결과: [{ s, e, lv: 'error'|'warn', msg, fix? }]  s~e = 글자 위치, fix = 자동으로 바꿀 말
// 한국어 맞춤법 사전 (hunspell-dict-ko): 사전에 없는 낱말 → 🟡 + 추천
// ponytail: 화면 쪽 한 줄에서 처리 (낱말마다 결과를 기억해서 두 번째부터는 바로)
let speller = null, myWords = new Set(); // speller: 낱말 → 추천 결과표 (Map)
function makeSpeller(Mod, aff, dic) { // Mod: 준비된 hunspell 엔진, aff·dic: 사전 파일 바이트 → '사전에 있는 말인가' 함수
  Mod.FS.writeFile('/ko.aff', aff); Mod.FS.writeFile('/ko.dic', dic);
  const str = t => Mod.allocateUTF8(t), ptr = Mod.cwrap('Hunspell_create', 'number', ['number', 'number'])(str('/ko.aff'), str('/ko.dic'));
  const spell = Mod.cwrap('Hunspell_spell', 'number', ['number', 'number']);
  return w => { const wp = str(w.normalize()), ok = !!spell(ptr, wp); Mod._free(wp); return ok; };
}
// 사전에 없는 말 → 자모 하나만 바꿔서 사전에 있는 말이 되면 그게 추천 (참어함 → 참여함). 엔진의 추천 기능은 느려서(낱말당 최대 0.5초) 안 씀
function spellSuggest(w, speller) { // 화면 뒤 일꾼(lib/spell/worker.js)에서 실행
  let res = null;
  const cs = [...w];
  if (!speller(w) && cs.length <= 10) {
    // 붙여 쓴 합성어(스포츠클럽, 자기주도적으로)는 넘김: 두 낱말로 나눠서 둘 다 사전에 있으면
    const compound = cs.some((_, i) => i > 0 && speller(cs.slice(0, i).join('')) && speller(cs.slice(i).join('')));
    if (!compound) {
      const set = new Set();
      cs.forEach((c, i) => {
        const k = c.charCodeAt(0) - 0xAC00; if (k < 0 || k > 11171) return;
        const L = k / 588 | 0, V = (k / 28 | 0) % 21, T = k % 28;
        const vars = [];
        for (let x = 0; x < 19; x++) if (x !== L) vars.push((x * 21 + V) * 28 + T);
        for (let x = 0; x < 21; x++) if (x !== V) vars.push((L * 21 + x) * 28 + T);
        for (let x = 0; x < 28; x++) if (x !== T) vars.push((L * 21 + V) * 28 + x);
        for (const v of vars) { const cand = cs.slice(0, i).join('') + String.fromCharCode(0xAC00 + v) + cs.slice(i + 1).join(''); if (speller(cand)) set.add(cand); }
      });
      res = [...set].slice(0, 3);
    }
  }
  return res;
}
// 화면 쪽: 일꾼이 보내 준 결과표만 봄. 아직 모르는 낱말은 spellMissing에 모아 일꾼에게 보냄 → 화면이 멈추지 않음
const spellMissing = new Set();
const setSpeller = (map, words = []) => { speller = map; myWords = new Set(words); };

function check(text, area = '공통', limit = LIMITS[area] || 0) {
  const out = [];
  const add = (s, e, lv, msg, fix) => out.push({ s, e, lv, msg, ...(fix != null && { fix }) });
  const each = (re, f) => { re.lastIndex = 0; for (const m of text.matchAll(re)) f(m, m.index, m.index + m[0].length); };
  text = String(text ?? '');
  if (!text.trim()) return out;

  each(RE.subst, (m, s, e) => add(s, e, 'error', '상호명·외국어는 쓸 수 없어요', substKey[m[0].toLowerCase()]));
  each(/\bAI\b/g, (m, s, e) => add(s, e, 'warn', 'AI는 허용 예외이기도 해요. 학교 기준에 맞춰 확인', '인공지능'));
  each(RE.org, (m, s, e) => add(s, e, 'error', '기관명·대학명은 쓸 수 없어요'));
  if (area !== '수상') each(RE.contest, (m, s, e) => add(s, e, 'error', "대회·수상·어학 실적은 '수상경력'에만 써요"));
  each(RE.miss, (m, s, e) => add(s, e, 'error', '맞춤법', MISSPELL[m[0]]));
  for (const [re, fix, msg, lv, when] of RULES) each(re, (m, s, e) => {
    if (when && !when(m)) return;
    const f = fix && fix(m);
    if (f === m[0]) return; // 이미 바름
    add(s, e, lv, msg, f);
  });
  each(/[\u4E00-\u9FFF\u3040-\u30FF]/g, (m, s, e) => add(s, e, 'error', '한자·일본어는 쓸 수 없어요'));
  if (area !== '독서') each(/[A-Za-z][A-Za-z-]*/g, (m, s, e) => {
    const k = m[0].toLowerCase();
    if (out.some(o => o.s <= s && o.e >= e)) return; // '3D'처럼 이미 상호명으로 잡은 곳
    if (!substKey[k] && k !== 'ai' && !EN_OK.includes(m[0])) add(s, e, 'warn', '영어는 한글로 (외국인 이름 등 예외면 그대로)');
  });
  each(/~/g, (m, s, e) => add(s, e, 'error', '물결(~) 대신 붙임표(-): 2026.03.02.-2026.06.07.'));
  each(/[•※★☆◆■□▶►◎○●①-⑳]|(?<![\d.])-(?!\d{4})|(?:^|\s)\d+[).]\s/g,
    (m, s, e) => add(s, e, 'warn', '특수문자·번호 기호는 쓰지 않아요'));
  each(/\d{4}\s*[./년-]\s*\d{1,2}\s*[./월-]\s*\d{1,2}[.일]?/g, (m, s, e) => {
    if (!/^\d{4}\.\d{2}\.\d{2}\.$/.test(m[0])) add(s, e, 'warn', '날짜는 2026.03.01. 형식으로');
  });
  each(RE.view, (m, s, e) => { if (m[1] === '느낌' && !/(고|[을를]) $/.test(text.slice(0, s)) && !OBJ_ADV.test(text.slice(0, s))) return; /* '편안한 느낌.'은 넘김 */ add(s, e, 'warn', '학생 입장 표현이에요. 교사가 본 행동으로 바꿔 보세요'); out.at(-1).alts = viewAlts(text, s, m[0]); });
  each(/ {2,}/g, (m, s, e) => add(s, e, 'warn', '빈칸이 두 번 이상', ' '));
  if (speller) each(/[가-힣]{2,}/g, (m, s, e) => {
    if (myWords.has(m[0]) || out.some(o => o.s < e && o.e > s)) return; // 내 사전·이미 지적한 곳
    // 띄어쓰기만 다른 추천(스포츠클럽 → 스포츠 클럽)이나 추천이 없는 말(고유명사 등)은 넘김: 진짜 오타만
    if (!speller.has(m[0])) { spellMissing.add(m[0]); return; }
    const sug = speller.get(m[0]) || []; // 추천이 없는 말(외래어·고유명사 등)은 넘김: 자모 하나 차이 진짜 오타만
    if (sug.length) { add(s, e, 'warn', '사전에 없는 말이에요. 오타인지 확인 (맞으면 ✔ 맞는 말)'); Object.assign(out.at(-1), { alts: sug.map(to => ({ from: m[0], to })), word: m[0] }); }
  });

  // 문장 끝: 개조식이면 됨 (~함, ~임, ~이끎, ~만듦, '성실한 태도.' 같은 명사 끝)
  // '~다.', '~요.' 서술형은 고칠 곳, '~하며.', '~하고.'처럼 덜 끝난 문장은 확인
  if (!['수상', '독서', '봉사'].includes(area)) {
    each(/([가-힣]+)\.(?=\s|$)/g, (m, s) => {
      const w = m[1], last = w.slice(-1), e = s + w.length, j = jong(last);
      if (j === 16 || j === 10) return; // 받침 ㅁ, ㄻ (명사형 어미)
      if (/[다요]/.test(last)) {
        const f = toNoun(w);
        add(f ? e - f[0] : e - 1, e, 'error', "'~다', '~요'로 끝나는 서술형이에요. '~함', '~임' 같은 개조식으로", f?.[1]);
      } else if (/[며고서면게지]/.test(last)) add(e - 1, e, 'warn', '문장이 덜 끝난 것 같아요. 끝맺음을 확인');
    });
    const t = text.trimEnd();
    if (!/[.)]$/.test(t)) add(t.length - 1, t.length, 'warn', '마침표로 끝나지 않아요');
  }
  // 바이트 한도: 넘치기 시작하는 글자부터 끝까지 표시
  const total = bytes(text);
  if (limit && total > limit) {
    let n = 0, i = 0;
    for (const ch of text) { n += bytes(ch); if (n > limit) break; i += ch.length; }
    add(i, text.length, 'error', `바이트 초과: ${total.toLocaleString()}/${limit.toLocaleString()}, ${(total - limit).toLocaleString()}바이트 줄여야 해요 (표시된 부분부터 넘침)`);
  }
  return out.sort((a, b) => a.s - b.s || b.e - a.e);
}

// 자동 수정본: fix가 있는 지적만 바꿈 (겹치면 앞의 것만)
function applyFixes(text, issues) {
  let res = '', at = 0;
  for (const i of issues) {
    if (i.fix == null || i.s < at) continue;
    res += text.slice(at, i.s) + i.fix;
    at = i.e;
  }
  return res + text.slice(at);
}

// NEIS 바이트 계산: 한글 3, 영문·숫자 1, 엔터 2
const bytes = s => [...String(s ?? '')].reduce((n, c) => n + (c === '\n' ? 2 : c.charCodeAt(0) < 128 ? 1 : 3), 0);

// ---------- 엑셀 열 자동 찾기 ----------
// 칸 제목처럼 생긴 말 (나이스는 '번 호', '성 명'처럼 띄어 쓰기도 해서 빈칸을 빼고 봄)
const HEAD_RE = /^(학년|학급|반|번호|번|성명|이름|학번)$|특기|세부|내용|의견|과목|영역/;
function findHeader(rows) {
  // 제목 행이 아니라 머리글처럼 생긴 칸이 가장 많은 행
  let best = 0, max = 0;
  rows.slice(0, 10).forEach((r, i) => {
    const n = r.filter(c => HEAD_RE.test(String(c).replace(/\s/g, ''))).length;
    if (n > max) { max = n; best = i; }
  });
  return best;
}
function pickTextCol(rows, h) {
  // '특기사항'·'세부능력'·'종합의견' 제목이 붙은 칸이 있으면 그 칸 (제목이 두 줄인 출력본도)
  for (const r of rows.slice(h, h + 3)) {
    const c = r.findIndex(v => /특기사항|세부능력|종합의견/.test(String(v).replace(/\s/g, '')) && !/창의적체험활동상황/.test(String(v).replace(/\s/g, '')));
    if (c >= 0) return c;
  }
  const body = rows.slice(h + 1), n = Math.max(0, ...rows.map(r => r.length));
  let best = 0, max = -1;
  for (let c = 0; c < n; c++) {
    const avg = body.reduce((t, r) => t + String(r[c] ?? '').length, 0) / (body.length || 1);
    if (avg > max) { max = avg; best = c; }
  }
  return best;
}
// 학생은 '반-번호'로만 표시 (이름 칸은 화면에 띄우지 않음)
// 칸 제목으로 먼저 찾고(띄어쓰기 무시), 제목이 없으면 숫자 모양으로 추측
function idCols(head, body = []) {
  const H = head.map(c => String(c ?? '').replace(/[\s·.\/()-]/g, ''));
  const f = re => H.findIndex(c => re.test(c));
  let num = f(/^(출석)?번호?$|^학번$|^(학년)?반번호$/), ban = f(/^(학급|학?반)$/);
  const name = f(/^(성명|이름|학생명|학생이름)$/);
  if (num >= 0) return { ban, num, name };
  const cols = head.map((_, c) => body.map(r => String(r[c] ?? '').trim()).filter(Boolean));
  const share = (vs, re) => vs.length > 0 && vs.filter(v => re.test(v)).length / vs.length >= 0.8;
  num = cols.findIndex(vs => share(vs, /^\d{4,5}$/) || share(vs, /\d+\s*반\D*\d+/)); // 학번, '3반 5번'
  if (num >= 0) return { ban: -1, num, name };
  const small = c => share(cols[c], /^\d{1,2}$/) && cols[c].every(v => !/^\d+$/.test(v) || (+v >= 1 && +v <= 60));
  const distinct = c => new Set(cols[c]).size;
  num = cols.map((_, c) => c).filter(small).sort((a, b) => distinct(b) - distinct(a))[0] ?? -1;
  if (num >= 0 && distinct(num) < 3) num = -1;
  if (num > 0 && ban < 0 && small(num - 1) && distinct(num - 1) <= 20) ban = num - 1; // 번호 바로 왼쪽이 반
  return { ban, num, name };
}

// 한 줄 → '3-5' 같은 학생 표시 (못 찾으면 null)
function studentId(r, { ban, num }) {
  if (num < 0) return null;
  const v = String(r[num] ?? '').trim();
  let m;
  if (!v) return null;
  if ((m = v.match(/(\d+)\s*반\D*(\d+)/))) return `${+m[1]}-${+m[2]}`;                       // 3반 5번
  if ((m = v.match(/^(\d+)\s*\/\s*(\d+)$/))) return `${+m[1]}-${+m[2]}`;                      // 반/번호 칸 '7/3'
  if ((m = v.match(/^\d+\s*[-./]\s*(\d+)\s*[-./]\s*(\d+)$/))) return `${+m[1]}-${+m[2]}`; // 1-3-5
  if (/^\d{5}$/.test(v)) return `${+v.slice(1, 3)}-${+v.slice(3)}`;                        // 학번 10305
  if (/^\d{4}$/.test(v)) return `${+v[1]}-${+v.slice(2)}`;                                  // 학번 1305
  const b = ban >= 0 ? String(r[ban] ?? '').replace(/\D/g, '') : '';
  return b ? `${+b}-${+v || v}` : `${+v || v}번`;
}

// ---------- 중복 검사 ----------
// 짧은 문장(띄어쓰기 빼고 15자 미만)은 흔한 표현이라 제외
const MIN_SENT = 15;
const norm = s => s.replace(/[\s.,·'"]/g, '');
const sentences = t => String(t).split(/(?<=[.!?])\s+/).map(s => s.trim()).filter(s => norm(s).length >= MIN_SENT);
function bigrams(s) {
  const m = new Map();
  for (let i = 0; i < s.length - 1; i++) { const k = s.slice(i, i + 2); m.set(k, (m.get(k) || 0) + 1); }
  return m;
}
// 글자 겹침 비율 (0~1): 두 글자씩 묶은 조각이 얼마나 같은지
function similarity(a, b) {
  const A = bigrams(norm(a)), B = bigrams(norm(b));
  let same = 0, na = 0, nb = 0;
  for (const [k, v] of A) { na += v; same += Math.min(v, B.get(k) || 0); }
  for (const v of B.values()) nb += v;
  return na + nb ? 2 * same / (na + nb) : 0;
}

// recs: [{ id: '1-3', area: '세특', text }]
function findDuplicates(recs, minSim = 0.6) {
  // 1. 학생끼리 비슷한 기록 (같은 영역끼리만 비교)
  // ponytail: 모든 쌍 비교(n²). 학년 전체 수백 건까지는 즉시 끝남, 수천 건이면 미리 거르기 추가
  const pairs = [];
  for (let i = 0; i < recs.length; i++) for (let j = i + 1; j < recs.length; j++) {
    const a = recs[i], b = recs[j];
    if (a.id === b.id || a.area !== b.area || norm(a.text).length < 30 || norm(b.text).length < 30) continue;
    const sim = similarity(a.text, b.text);
    if (sim < minSim) continue;
    // 겹치는 문장 짝 (화면에서 형광펜으로 표시)
    const sb = sentences(b.text);
    const same = sentences(a.text).flatMap(x => {
      const best = sb.map(y => [y, similarity(x, y)]).sort((p, q) => q[1] - p[1])[0];
      return best && best[1] >= minSim ? [[x, best[0]]] : [];
    });
    pairs.push({ a, b, sim, same });
  }
  pairs.sort((x, y) => y.sim - x.sim);

  // 문장별로 어디에 나왔는지 모으기
  const seen = new Map();
  recs.forEach((r, ri) => sentences(r.text).forEach(s => {
    const k = norm(s);
    if (!seen.has(k)) seen.set(k, { text: s, uses: [] });
    seen.get(k).uses.push({ id: r.id, area: r.area, ri });
  }));

  // 2. 여러 학생에게 똑같이 쓴 문장
  const shared = [...seen.values()]
    .map(e => ({ text: e.text, ids: [...new Set(e.uses.map(u => u.id))], uses: e.uses }))
    .filter(e => e.ids.length >= 2)
    .sort((x, y) => y.ids.length - x.ids.length);

  // 3. 한 학생 안에서 여러 번 나온 문장 (영역이 달라도)
  const inner = [];
  for (const e of seen.values()) {
    const byId = new Map();
    e.uses.forEach(u => byId.set(u.id, [...(byId.get(u.id) || []), u]));
    for (const [id, us] of byId) if (us.length >= 2) inner.push({ id, text: e.text, areas: us.map(u => u.area) });
  }
  return { pairs, shared, inner };
}

// ---------- PDF·스캔 글 → 학생별 기록 ----------
// 나이스 출력본의 목차 제목으로 영역을 나눔. 인적·학적, 출결, 학교폭력은 개인정보라 읽지 않음.
const SECTION_RE = /^\s*\d{1,2}\s*[.．]\s*(인적|학적|출결|수상|자격|학교폭력|창의적|교과학습|자유학기|독서|행동특성)/;
const SECTION_AREA = { 수상: '수상', 창의적: '창체', 교과학습: '세특', 자유학기: '자유학기', 독서: '독서', 행동특성: '행발' };
const SUB_RE = /^\s*(?:\d\s+)?(자율(?:[-·ㆍ.\s]*자치)?|동아리|진로|봉사)(?:\s*활동(?=[\s\d]|$)[\d.\s]*|\s+\d+\s+)/; // '진로활동 17' 처럼 활동·시간이 붙어야 제목
const SUB_AREA = { 자율: '자율', 동아리: '동아리', 진로: '진로', 봉사: '봉사' };
const SUBJECT_RE = /^\s*(?:\(\d학기\)\s*)?([가-힣ⅠⅡⅢ·\s]{1,12}?)\s*[:：]\s*/;
const STU_RE = /(\d)\s*학년\s*(\d{1,2})\s*반\s*(\d{1,2})\s*번/;
// 표 머리글 줄(학년 영역 시간 …)과 숫자 줄은 내용이 아니라서 버림
const TABLE_WORDS = new Set('학년 학기 영역 시간 이수시간 특기사항 세부능력 및 과목 교과 원점수 과목평균 표준편차 성취도 수강자수 석차등급 구분 활동내용 일자 기간 장소 주관기관명 누계시간 도서명 저자 비고'.split(' '));
const isProse = l => (l.match(/[가-힣]/g) || []).length >= 8 && !l.split(/[\s(/)]+/).filter(Boolean).every(w => TABLE_WORDS.has(w) || !/[가-힣]/.test(w));

function splitRecords(fullText) {
  const recs = [];
  let stu = null, n = 0, area = null, sub = null, buf = [], name = '';
  const flush = () => {
    const text = buf.join(' ').replace(/\s+/g, ' ').trim();
    if (stu && area && text) recs.push({ id: stu, ...(name && { name }), area, ...(sub && { sub }), text });
    buf = [];
  };
  // PDF에 따라 띄어쓰기가 보이지 않는 특수 문자로 나와서 빈칸으로 바꿈
  const clean = String(fullText).replace(/[\u0000-\u0009\u000b\u000c\u000e-\u001f\u00a0\u2000-\u200b\u3000]/g, ' ')
    .replace(/[|｜│┃ㅣ]/g, ' '); // 스캔에서 표 테두리가 글자로 읽힌 것
  for (const raw of clean.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || /\d{6}\s*-\s*\d{7}/.test(line)) continue; // 주민등록번호가 있는 줄은 절대 읽지 않음
    // 'N학년 N반 N번' 줄: 학생 바뀜 (이름이 같이 있는 줄이라 내용으로 쓰지 않음)
    const s = line.match(STU_RE);
    if (s) {
      const id = `${s[2]}-${s[3]}`;
      if (id !== stu) { flush(); stu = id; area = sub = null; name = (line.slice(s.index + s[0].length).match(/^\s*([가-힣]{2,5})/) || [])[1] || ''; }
      continue;
    }
    if (/학교생활기록부/.test(line)) continue;
    const sec = line.match(SECTION_RE);
    if (sec) {
      flush(); sub = null;
      area = SECTION_AREA[sec[1]] || null; // 인적·출결·학교폭력 등은 null → 읽지 않음
      // 반·번호 줄이 없는 출력본: '1. 인적' 제목마다 새 학생
      if (sec[1] === '인적' && (!stu || recs.some(r => r.id === stu))) { stu = `학생${++n}`; name = ''; }
      continue;
    }
    if (!area) continue;
    if (area === '창체' || SUB_AREA[sub]) {
      const m = line.match(SUB_RE);
      const ns = m && (m[1].startsWith('자율') ? '자율' : m[1]);
      if (m && ns !== sub) {
        flush(); sub = ns; area = SUB_AREA[ns];
        const rest = line.slice(m[0].length);
        if (isProse(rest)) buf.push(rest);
        continue;
      }
    }
    if (area === '세특') {
      const m = line.match(SUBJECT_RE);
      if (m && isProse(line)) { flush(); sub = m[1].trim(); buf.push(line.slice(m[0].length)); continue; }
    }
    if (isProse(line)) buf.push(line);
  }
  flush();
  return recs;
}

// 엑셀 → 학생별 기록
// 나이스 엑셀은 한 학생 글이 다음 쪽으로 넘어가면 번호·이름 칸이 빈 줄로 이어져서, 그런 줄은 위 학생 글에 붙임.
// 쪽마다 반복되는 칸 제목 줄은 건너뜀.
// 칸 제목처럼 생긴 짧은 글 ('특기사항', '세 부 능 력 및 특 기 사 항', '행동특성 및 종합의견' 등)은 학생 글이 아님
function isHeaderish(t) {
  const n = String(t).replace(/[\s·.:：()\[\]]/g, '');
  if (!n || n.length > 25 || /[.!?]\s*$/.test(String(t).trim())) return false;
  return /(특기사항|종합의견|세부능력|활동상황|발달상황|활동내용|이수시간|희망분야|영역|과목|시간|비고)$/.test(n)
    || String(t).split(/[\s(/)]+/).filter(Boolean).every(w => TABLE_WORDS.has(w));
}

// 서술형 끝 → 개조식: [바꿀 끝 글자 수, 바꿀 말] (했다→함, 됐다→됨, 이다→임, 있다→있음, 한다→함)
function toNoun(w) {
  const setJ = (c, j) => String.fromCharCode(c.charCodeAt(0) - jong(c) + j);
  const nounOf = c => jong(c) ? c + '음' : setJ(c, 16);   // 읽→읽음, 하→함, 이→임
  let m;
  if ((m = w.match(/(하였다|했다|한다|했어요|해요|합니다|하였습니다|했습니다)$/))) return [m[1].length, '함'];
  if ((m = w.match(/(되었다|됐다|된다|됐어요|돼요|됩니다)$/))) return [m[1].length, '됨'];
  if ((m = w.match(/(이에요|입니다)$/))) return [m[1].length, '임'];
  if (/는다$/.test(w)) return null;                         // 돕는다 등은 직접 고치기
  if ((m = w.match(/([가-힣])([었았였])다$/)) ) return [3, nounOf(m[1])];  // 읽었다→읽음, 이었다→임
  if ((m = w.match(/([가-힣])다$/))) {
    const c = m[1], j = jong(c);
    if (j === 20 && c !== '있') return [2, nounOf(setJ(c, 0))];          // 냈다→냄, 갔다→감, 좋았다는 위에서
    if (j === 4 && w.length > 2) return [2, setJ(c, 16)];  // 본다→봄, 간다→감
    return [2, nounOf(c)];                                  // 이다→임, 있다→있음
  }
  if ((m = w.match(/([가-힣])(어|아)요$/)) && jong(m[1])) return [3, m[1] + '음']; // 있어요→있음
  return null;
}

// 합산 한도: 같은 학생·같은 세부 영역(주제선택, 진로탐색)의 기록을 합쳐서 넘치기 시작하는 곳부터 표시 (rs[i].iss에 추가)
function totalLimitIssues(rs) {
  for (const area of TOTAL_AREAS) {
    const lim = LIMITS[area], by = new Map();
    if (!lim) continue;
    rs.filter(r => r.area === area).forEach(r => { const k = `${r.id}|${r.sub || ''}`; by.set(k, [...(by.get(k) || []), r]); });
    for (const group of by.values()) {
      const total = group.reduce((n, r) => n + bytes(r.text), 0);
      if (total <= lim) continue;
      const msg = `${group[0].sub || area} 합계 바이트 초과: ${total.toLocaleString()}/${lim.toLocaleString()}, ${(total - lim).toLocaleString()}바이트 줄여야 해요 (표시된 부분부터 넘침)`;
      let n = 0;
      for (const r of group) {
        let i = 0;
        for (const ch of r.text) { if (n + bytes(ch) > lim) break; n += bytes(ch); i += ch.length; }
        if (i < r.text.length) { r.iss.push({ s: i, e: r.text.length, lv: 'error', msg }); r.iss.sort((a, b) => a.s - b.s || b.e - a.e); n = lim + 1; }
      }
    }
  }
  return rs;
}

function sheetRecords(rows, hd, col, ids, area) {
  const recs = [], norm = v => String(v ?? '').replace(/\s/g, '');
  const headKey = rows[hd].map(norm).join('|');
  const body = rows.slice(hd + 1);
  // 반: 칸이 없으면 제목 줄('1학년 7반')에서 가장 많이 나온 반
  const cls = {};
  rows.forEach(r => r.forEach(c => { const m = String(c).match(/(\d)\s*학년\s*(\d+)\s*반/); if (m && +m[2]) cls[m[2]] = (cls[m[2]] || 0) + 1; }));
  const classNo = Object.entries(cls).sort((x, y) => y[1] - x[1])[0]?.[0];
  // 영역 칸: '자율·자치활동', '동아리활동', '진로활동'이 적힌 칸 (줄마다 영역이 다른 창체 출력본)
  const AREA_RE = /자율|자치|동아리|진로|봉사|주제선택|예술|체육/, isFree = area === '자유학기';
  const areaCol = rows[0].map((_, c) => c).find(c => {
    if (c === col) return false;
    const vs = body.map(r => String(r[c] ?? '').trim()).filter(v => v && !/활동상황|^영역$/.test(v.replace(/\s/g, '')));
    return vs.length > 0 && vs.filter(v => AREA_RE.test(v) && v.length <= 15).length / vs.length >= 0.5;
  }) ?? -1;
  // 과목명 칸 (과목 세특 양식): 한 줄이 한 과목 → 과목마다 따로
  const subjCol = area === '세특' ? rows[hd].findIndex(c => /^(과목명?|교과명?|교과목)$/.test(String(c ?? '').replace(/\s/g, ''))) : -1;
  const semCol = subjCol >= 0 ? rows[hd].findIndex(c => String(c ?? '').replace(/\s/g, '') === '학기') : -1; // 학기 칸: 1학기·2학기 따로
  const areaOf = v => /진로/.test(v) ? '진로' : /동아리/.test(v) ? '동아리' : /봉사/.test(v) ? '봉사' : /자율|자치/.test(v) ? '자율' : null;

  let brk = false; // 쪽이 넘어감 (반복 제목 줄을 지나옴)
  let lastSubj = '', lastSem = ''; // 과목·학기는 묶음 첫 줄에만 적히고 아래 줄은 비어 있는 출력본 → 위 값을 이어 씀
  let endSp = false; // 앞 칸 글이 빈칸·줄바꿈으로 끝났는지 (쪽이 넘어가며 잘린 곳에 띄어쓰기 살리기)
  body.forEach((r, n) => {
    const raw = String(r[col] ?? '').replace(/_x000D_/g, '');
    let text = String(r[col] ?? '').replace(/_x000D_/g, '').replace(/\r\n?/g, '\n').trim(); // 칸 안 줄바꿈은 그대로
    if (r.map(norm).join('|') === headKey || (norm(r[col]) && norm(r[col]) === norm(rows[hd][col]))) return brk = true; // 반복 제목 줄
    if (/^(번호|번|학번|출석번호)$/.test(norm(r[ids.num])) || /^(성명|이름)$/.test(norm(r[ids.name]))) return brk = true; // 모양이 조금 다른 제목 줄
    if (text && !/[가-힣]/.test(text)) return;                       // 쪽 번호('1 / 12') 같은 줄
    if (/^[※*]/.test(text)) return;                                  // '※ 안내' 줄
    if (isHeaderish(text)) text = '';                                // '희망분야' 같은 칸 이름: 글은 아니지만 학생·영역 시작은 맞음
    if (r.some(c => /\d\s*학년\s*\d+\s*반/.test(String(c)))) return;   // '1학년 7반' 제목 줄
    let id = studentId(r, ids);
    if (id && classNo && ids.ban < 0 && /^\d+번$/.test(id)) id = `${classNo}-${parseInt(id)}`;
    const name = ids.name >= 0 ? String(r[ids.name] ?? '').trim() : '';
    const prev = recs[recs.length - 1];
    // 영역 칸: 창체는 자율·동아리·진로, 자유학기는 '자유학기' 안에서 주제선택·진로탐색 등으로 나눔
    const av = areaCol >= 0 ? String(r[areaCol] ?? '').trim() : '';
    let rowArea = !av ? null : isFree ? '자유학기' : areaOf(av);
    let rowSub = isFree && av ? av.replace(/\s/g, '').replace(/활동$/, '') : undefined;
    if (rowSub && /^(영역|자유학기활동상황)$/.test(rowSub)) rowArea = rowSub = undefined;
    let subj = subjCol >= 0 ? String(r[subjCol] ?? '').trim() : '';
    if (subjCol >= 0) { if (/학년.*반/.test(subj)) subj = ''; subj = lastSubj = subj || lastSubj; }
    let sem = semCol >= 0 ? String(r[semCol] ?? '').replace(/\D/g, '') : '';
    if (semCol >= 0) sem = lastSem = sem || lastSem;
    if (subj) { rowArea = '세특'; rowSub = sem ? `${sem}학기 · ${subj}` : subj; }
    const sameStu = prev && (!id || id === prev.id) && (!name || !prev.name || name === prev.name);
    const sameArea = !rowArea || (prev && rowArea === prev.area && (rowSub ?? '') === (prev.sub ?? ''));
    // 같은 쪽에서 번호·영역이 또 적힌 줄은 새 항목 (동아리 2개, 주제선택 여러 개).
    // 쪽이 넘어간 바로 뒤에 같은 번호·영역이 다시 적힌 줄은 앞 글이 이어지는 것
    const newItem = (areaCol >= 0 || subjCol >= 0) && id && rowArea && !brk;
    if (sameStu && sameArea && !newItem) { // 이어지는 줄 (다음 쪽으로 넘어간 글 포함)
      if (text) brk = false;
      if (text) { prev.text += (/[.!?]$/.test(prev.text) || endSp || /^\s/.test(raw) ? ' ' : '') + text; endSp = /\s$/.test(raw); }
      if (name && !prev.name) prev.name = name;
      return;
    }
    if (!text && !id) return;
    if (!rowArea && areaCol >= 0 && prev) { rowArea = prev.area; rowSub = prev.sub; } // 영역 칸이 빈 줄은 위 영역
    brk = false; endSp = /\s$/.test(raw);
    recs.push({ id: id || (prev && sameStu ? prev.id : `엑셀 ${hd + n + 2}번째 줄`), name: name || (sameStu ? prev.name : ''), area: rowArea || area, ...(rowSub && { sub: rowSub }), ...(subj && sem && { sem: sem + '학기' }), text });
  });
  // 번호 순서대로 (반 → 번호). 번호를 못 찾은 줄은 뒤로.
  const key = id => { const m = String(id).match(/^(\d+)-(\d+)$/) || String(id).match(/^()(\d+)번$/); return m ? [+m[1] || 0, +m[2]] : [1e9, 0]; };
  const names = {}; recs.forEach(r => { if (r.name) names[r.id] ??= r.name; }); // 뒤 영역에서 이름 칸이 빈 학생
  recs.forEach(r => { if (!r.name && names[r.id]) r.name = names[r.id]; });
  return recs.filter(r => r.text).map((r, i) => [key(r.id), i, r])
    .sort((a, b) => a[0][0] - b[0][0] || a[0][1] - b[0][1] || a[1] - b[1]).map(x => x[2]);
}

if (typeof module !== 'undefined') module.exports = { limitOf, makeSpeller, setSpeller, spellSuggest, spellMissing, totalLimitIssues, TOTAL_AREAS, isHeaderish, sheetRecords, studentId, splitRecords, check, applyFixes, bytes, LIMITS, guessArea, findHeader, pickTextCol, idCols, AREAS, similarity, findDuplicates };
