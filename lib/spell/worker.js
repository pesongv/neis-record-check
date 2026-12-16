// 맞춤법 사전 일꾼: 화면과 따로 돌아서, 사전을 준비하고 낱말을 검사하는 동안에도 화면이 멈추지 않음
importScripts('hunspell.js', '../../rules.js');
const gz = async f => { // GitHub Pages가 압축을 풀어서 줄 때도 있어서 첫 두 바이트로 확인
  const b = new Uint8Array(await (await fetch(f)).arrayBuffer());
  return b[0] === 0x1f && b[1] === 0x8b ? new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : b;
};
const ready = (async () => {
  const [aff, dic] = await Promise.all([gz('ko.aff.gz'), gz('ko.dic.gz')]);
  let done; const wait = new Promise(r => done = r), M = Module({ onRuntimeInitialized: () => done() }); await wait;
  return makeSpeller(M, aff, dic);
})();
onmessage = async e => { const ok = await ready; postMessage(e.data.map(w => [w, spellSuggest(w, ok)])); };
