// 테스트마다 독립 객체를 생성하여 테스트 간 상태 공유를 방지한다.
function assert(condition, message) {
  if (!condition) throw new Error(message);
}
function assertThrows(action) {
  let rejected = false;
  try { action(); } catch (error) { rejected = true; }
  assert(rejected, "잘못된 요청이 거부되지 않았습니다.");
}
function makeSkill(name, category = 'programming') { return new Skill(name, category, {ko:'한국어 설명',en:'English description'}); }
function createManager() { return new SkillManager([makeSkill('Python'),makeSkill('CSS','web')]); }
function names(skills) { return skills.map(skill => skill.name).join(', '); }
function memoryStorage() { const data = new Map(); return {getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)}; }

async function runTests() {
  const results = document.getElementById("results");
  let passed = 0;
  let total = 0;
  async function test(title, action) {
    total++;
    const item = document.createElement("li");
    try {
      const actual = await action();
      item.textContent = `PASS — ${title}: ${actual}`;
      passed++;
    } catch (error) {
      item.textContent = `FAIL — ${title}: ${error.message}`;
    }
    results.appendChild(item);
  }

  await test('정상 등록 및 공백 정리', () => {
    const manager = createManager(); manager.add(makeSkill(' Java '));
    assert(names(manager.getAll()) === 'Python, CSS, Java','등록 결과 오류'); return names(manager.getAll());
  });
  await test('필수 정보, 분류, 번역 누락 거부', () => {
    const manager = createManager();
    assertThrows(() => manager.add(makeSkill(' '))); assertThrows(() => makeSkill('Java','invalid'));
    assertThrows(() => new Skill('Java','programming',{ko:'설명'}));
    assert(manager.getAll().length === 2,'원본 변경'); return '잘못된 3개 요청 거부, 기존 목록 유지';
  });
  await test('중복 기술 거부와 원본 보호', () => {
    const manager = createManager(); assertThrows(() => manager.add(makeSkill(' python ')));
    manager.getAll().pop(); assert(names(manager.getAll()) === 'Python, CSS','원본 변경'); return '기존 2개 유지';
  });
  await test('기술 선택, 변경, 닫기', () => {
    const manager = createManager(); manager.toggle('Python'); assert(manager.selected.name === 'Python','선택 오류');
    manager.toggle('CSS'); assert(manager.selected.name === 'CSS','변경 오류'); manager.toggle('CSS'); assert(manager.selected === null,'닫기 오류'); return 'Python → CSS → 선택 없음';
  });
  await test('존재하지 않는 기술 선택 거부', () => {
    const manager = createManager(); manager.toggle('CSS'); assertThrows(() => manager.toggle('invalid'));
    assert(manager.selected.name === 'CSS','선택 변경'); return 'CSS 선택 유지';
  });
  await test('빈 목록, 새 기술 추가, 선택과 번역 표시', () => {
    const manager = new SkillManager(); const language = new LanguageManager();
    const list = document.createElement('div'), detail = document.createElement('div'), empty = document.createElement('p'); detail.id = 'testDetail';
    const renderer = new SkillRenderer(list,detail,empty,name=>{manager.toggle(name);renderer.render(manager,language);});
    renderer.render(manager,language); assert(!empty.hidden && detail.hidden,'빈 목록 오류');
    manager.add(makeSkill('Java')); renderer.render(manager,language); list.firstElementChild.click();
    assert(!detail.hidden && detail.textContent.includes('한국어 설명'),'상세 표시 오류');
    language.set('en'); renderer.render(manager,language); assert(detail.textContent.includes('English description') && manager.selected.name === 'Java','언어 전환 오류');
    return '빈 목록 → Java 추가 → 상세 정보 한국어/영어 표시';
  });
  await test('언어 저장, 잘못된 변경 거부, 복구', () => {
    const storage = memoryStorage(); const language = new LanguageManager(storage); language.set('en');
    assertThrows(() => language.set('fr')); assert(language.value === 'en' && new LanguageManager(storage).value === 'en','언어 상태 오류'); return '영어 유지 및 재생성 후 복구';
  });
  await test('테마 변경과 언어 상태 독립', () => {
    const storage = memoryStorage(); const theme = new ThemeManager(storage), language = new LanguageManager(storage); language.set('en'); theme.toggle();
    assertThrows(() => theme.set('invalid')); assert(theme.value === 'dark' && new ThemeManager(storage).value === 'dark' && language.value === 'en','테마 상태 오류');
    theme.toggle(); assert(theme.value === 'light','테마 복구 오류'); return 'dark 저장 → light 복귀, 영어 유지';
  });
  await test('손상된 저장값 및 저장소 차단 처리', () => {
    const storage = memoryStorage(); storage.setItem('portfolio-oop:theme','invalid'); assert(new ThemeManager(storage).value === 'light','기본값 오류');
    const blocked = {getItem(){throw Error('blocked');},setItem(){throw Error('blocked');}};
    const language = new LanguageManager(blocked); language.set('en'); assert(language.value === 'en','세션 변경 오류'); return '기본값 복구 및 저장 실패 시에도 언어 전환';
  });
  await test("복사 중복 요청 및 초기화 (모의 Clipboard)", async () => {
    const button = document.createElement("button");
    const link = document.createElement("a");
    link.href = "https://example.com/";
    const status = document.createElement("span");
    let resolveCopy;
    let calls = 0;
    const clipboard = { writeText: text => { calls++; assert(text === link.href, "주소 불일치"); return new Promise(resolve => { resolveCopy = resolve; }); } };
    const controller = new ClipboardController(button, link, status, clipboard);
    const pending = controller.copy();
    assert(controller.state === "pending" && button.disabled, "대기 상태 오류");
    assert(await controller.copy() === false && calls === 1, "중복 요청 실행");
    resolveCopy();
    assert(await pending && controller.state === "success", "성공 상태 오류");
    await new Promise(resolve => setTimeout(resolve, 2100));
    assert(controller.state === "idle" && button.textContent === "복사", "초기화 오류");
    return "중복 거부 → 성공 → 초기화";
  });
  await test("복사 실패 처리 (모의 Clipboard)", async () => {
    const button = document.createElement("button");
    const link = document.createElement("a");
    const status = document.createElement("span");
    const clipboard = { writeText: async () => { throw new Error("권한 없음"); } };
    const controller = new ClipboardController(button, link, status, clipboard);
    assert(await controller.copy() === false && controller.state === "failure" && button.textContent === "복사 실패", "실패 상태 오류");
    return "실패 안내 표시";
  });
  document.getElementById("summary").textContent = `${passed}/${total}개 통과`;
}
runTests();
