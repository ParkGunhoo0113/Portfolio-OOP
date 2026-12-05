// 테스트마다 독립 객체를 생성하여 테스트 간 상태 공유를 방지한다.
function assert(condition, message) {
  if (!condition) throw new Error(message);
}
function assertThrows(action) {
  let rejected = false;
  try { action(); } catch (error) { rejected = true; }
  assert(rejected, "잘못된 요청이 거부되지 않았습니다.");
}
function createManager() {
  return new SkillManager([new Skill("Python", "Programming"), new Skill("CSS", "Web")]);
}
function names(skills) { return skills.map(skill => skill.name).join(", "); }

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

  await test("정상 등록 및 공백 정리", () => {
    const manager = createManager();
    manager.add(new Skill(" Java ", "Programming"));
    const actual = names(manager.getAll());
    assert(actual === "Python, CSS, Java", actual);
    return actual;
  });
  await test("빈 이름과 잘못된 카테고리 거부", () => {
    const manager = createManager();
    assertThrows(() => manager.add(new Skill("   ", "Web")));
    assertThrows(() => manager.add(new Skill("Java", "Invalid")));
    assert(manager.getAll().length === 2, "원본 목록 변경");
    return "두 요청 거부, 기존 2개 유지";
  });
  await test("대소문자가 다른 중복 등록 거부", () => {
    const manager = createManager();
    assertThrows(() => manager.add(new Skill(" python ", "Programming")));
    assert(names(manager.getAll()) === "Python, CSS", "원본 목록 변경");
    return "중복 거부, Python, CSS 유지";
  });
  await test("검색과 카테고리 조합", () => {
    const manager = createManager();
    const filter = new SkillFilter();
    filter.setKeyword(" pY ");
    filter.setCategory("Programming");
    assert(names(manager.search(filter)) === "Python", "검색 결과 불일치");
    return "Python";
  });
  await test("결과 없음과 초기화", () => {
    const manager = createManager();
    const filter = new SkillFilter();
    filter.setKeyword("없는 기술");
    assert(manager.search(filter).length === 0, "빈 결과 아님");
    filter.reset();
    assert(names(manager.search(filter)) === "Python, CSS", "초기화 실패");
    return "0개 → 2개 복구";
  });
  await test("잘못된 필터 요청 후 기존 조건 유지", () => {
    const manager = createManager();
    const filter = new SkillFilter();
    filter.setCategory("Web");
    assertThrows(() => filter.setCategory("Invalid"));
    assert(filter.category === "Web" && names(manager.search(filter)) === "CSS", "조건 변경");
    return "Web 조건과 CSS 결과 유지";
  });
  await test("반환 목록 변경 시 원본 유지", () => {
    const manager = createManager();
    manager.getAll().pop();
    assert(manager.getAll().length === 2, "원본 목록 변경");
    return "기존 2개 유지";
  });
  await test("빈 목록과 새 기술의 화면 표시", () => {
    const list = document.createElement("div");
    const count = document.createElement("p");
    const empty = document.createElement("p");
    const select = document.createElement("select");
    const renderer = new SkillRenderer(list, count, empty, select);
    const manager = new SkillManager();
    const filter = new SkillFilter();
    renderer.renderCategories();
    renderer.render(manager.search(filter));
    assert(list.children.length === 0 && !empty.hidden, "빈 화면 오류");
    manager.add(new Skill("Java", "Programming"));
    renderer.render(manager.search(filter));
    assert(list.textContent === "Java" && empty.hidden && count.textContent.includes("1개"), "렌더링 오류");
    return "빈 목록 안내 → Java 표시";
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
