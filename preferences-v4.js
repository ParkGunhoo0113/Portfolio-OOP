// 언어와 테마의 유효한 값만 저장하며, 저장소 접근 실패 시에도 화면은 동작한다.
class Preference {
  #key; #allowed; #value; #storage;
  constructor(key, allowed, initial, storage) {
    this.#key = `portfolio-oop:${key}`;
    this.#allowed = [...allowed];
    this.#storage = storage;
    if (!this.#allowed.includes(initial)) throw new Error('잘못된 기본 설정');
    this.#value = initial;
    try {
      const saved = storage?.getItem(this.#key);
      if (this.#allowed.includes(saved)) this.#value = saved;
    } catch (_) { /* 저장소가 차단되어도 기본값을 사용한다. */ }
  }
  get value() { return this.#value; }
  set(value) {
    if (!this.#allowed.includes(value)) throw new Error('지원하지 않는 설정');
    this.#value = value;
    try { this.#storage?.setItem(this.#key, value); } catch (_) { /* 현재 세션은 유지 */ }
  }
}

// 번역 문자열을 한곳에서 관리한다. 언어 변경은 원본 콘텐츠를 수정하지 않는다.
class LanguageManager {
  #preference;
  static #messages = {
    ko: { title:'박건후 | Portfolio', greeting:'안녕하세요, 박건후입니다.', intro:'프로그래밍을 통해 새로운 아이디어를 구현하는 것을 좋아합니다.', about1:'안녕하세요! 한국외국어대학교에서 컴퓨터공학을 전공하고 있는 대학생 박건후입니다.', about2:'프로그래밍과 컴퓨터 코딩에 관심이 있으며, 다양한 분야를 공부하며 개발 역량을 키워가고 있습니다.', hint:'기술을 클릭하면 상세 정보를 확인할 수 있습니다.', programming:'프로그래밍', web:'웹 개발', copy:'복사', pending:'복사 중...', success:'복사 완료!', failure:'복사 실패', successMessage:'GitHub 주소가 복사되었습니다.', failureMessage:'주소를 복사할 수 없습니다. 링크를 직접 복사해 주세요.', top:'맨 위로 이동', dark:'다크 모드', light:'라이트 모드', empty:'등록된 기술이 없습니다.', language:'표시 언어' },
    en: { title:'Gunhoo Park | Portfolio', greeting:"Hello, I'm Gunhoo Park.", intro:'I enjoy bringing new ideas to life through programming.', about1:"Hello! I'm Gunhoo Park, a computer science student at Hankuk University of Foreign Studies.", about2:'I am interested in programming and coding, and I am developing my skills by studying a variety of topics.', hint:'Select a skill to see more information.', programming:'Programming', web:'Web Development', copy:'Copy', pending:'Copying...', success:'Copied!', failure:'Copy failed', successMessage:'The GitHub URL has been copied.', failureMessage:'Unable to copy the URL. Please copy the link manually.', top:'Back to top', dark:'Dark mode', light:'Light mode', empty:'No skills available.', language:'Display language' }
  };
  constructor(storage) { this.#preference = new Preference('language', ['ko','en'], 'ko', storage); }
  get value() { return this.#preference.value; }
  set(value) { this.#preference.set(value); }
  text(key) {
    const messages = LanguageManager.#messages[this.value];
    if (!Object.hasOwn(messages,key)) throw new Error('존재하지 않는 번역 키');
    return messages[key];
  }
  render(root) {
    root.documentElement.lang = this.value;
    root.title = this.text('title');
    root.querySelectorAll('[data-i18n]').forEach(element => { element.textContent = this.text(element.dataset.i18n); });
    root.querySelectorAll('[data-i18n-label]').forEach(element => { element.setAttribute('aria-label', this.text(element.dataset.i18nLabel)); });
  }
}

class ThemeManager {
  #preference;
  constructor(storage) { this.#preference = new Preference('theme', ['light','dark'], 'light', storage); }
  get value() { return this.#preference.value; }
  set(value) { this.#preference.set(value); }
  toggle() { this.set(this.value === 'light' ? 'dark' : 'light'); }
  render(root, button, language) {
    root.dataset.theme = this.value;
    button.textContent = language.text(this.value === 'light' ? 'dark' : 'light');
  }
}
