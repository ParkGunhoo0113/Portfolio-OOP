// 기술의 이름, 분류, 두 언어의 설명 및 유효성 규칙을 관리한다.
class Skill {
  #name; #category; #details;
  constructor(name, category, details) {
    if (typeof name !== 'string' || !name.trim()) throw new Error('기술 이름은 필수입니다.');
    if (!['programming','web'].includes(category)) throw new Error('잘못된 기술 분류');
    if (!details || !['ko','en'].every(lang => typeof details[lang] === 'string' && details[lang].trim())) throw new Error('두 언어의 설명이 필요합니다.');
    this.#name = name.trim();
    this.#category = category;
    this.#details = Object.freeze({ko: details.ko.trim(), en: details.en.trim()});
  }
  get name() { return this.#name; }
  get category() { return this.#category; }
  description(language) {
    if (!Object.hasOwn(this.#details, language)) throw new Error('지원하지 않는 언어');
    return this.#details[language];
  }
}

// 원본 목록과 선택 상태를 관리한다. 등록 실패나 잘못된 선택은 기존 상태를 바꾸지 않는다.
class SkillManager {
  #skills = []; #selected = null;
  constructor(skills = []) { skills.forEach(skill => this.add(skill)); }
  add(skill) {
    if (!(skill instanceof Skill)) throw new Error('Skill 객체만 등록할 수 있습니다.');
    if (this.#skills.some(item => item.name.toLowerCase() === skill.name.toLowerCase())) throw new Error('이미 등록된 기술입니다.');
    this.#skills.push(skill);
  }
  getAll() { return [...this.#skills]; }
  get selected() { return this.#selected; }
  toggle(name) {
    const skill = this.#skills.find(item => item.name === name);
    if (!skill) throw new Error('등록되지 않은 기술입니다.');
    this.#selected = this.#selected === skill ? null : skill;
  }
}

// 선택 상태를 버튼과 상세 영역으로 표시한다. 데이터 변경은 콜백으로 요청한다.
class SkillRenderer {
  #list; #detail; #empty; #onSelect;
  constructor(list, detail, empty, onSelect) {
    this.#list = list; this.#detail = detail; this.#empty = empty; this.#onSelect = onSelect;
  }
  render(manager, language) {
    const skills = manager.getAll();
    // 기존 버튼에 있던 키보드 포커스를 다시 연결한다.
    const focused = this.#list.contains(document.activeElement) ? document.activeElement.dataset.skill : null;
    const buttons = skills.map(skill => {
      const button = document.createElement('button');
      button.type = 'button'; button.textContent = skill.name; button.dataset.skill = skill.name;
      button.setAttribute('aria-expanded', String(manager.selected === skill));
      button.setAttribute('aria-controls', this.#detail.id);
      button.addEventListener('click', () => this.#onSelect(skill.name));
      return button;
    });
    this.#list.replaceChildren(...buttons);
    buttons.find(button => button.dataset.skill === focused)?.focus();
    this.#empty.hidden = skills.length !== 0;
    this.#empty.textContent = language.text('empty');
    this.#detail.hidden = !manager.selected;
    this.#detail.replaceChildren();
    if (!manager.selected) return;
    const skill = manager.selected;
    const heading = document.createElement('h3'); heading.textContent = skill.name;
    const category = document.createElement('p'); category.className = 'skill-category'; category.textContent = language.text(skill.category);
    const description = document.createElement('p'); description.textContent = skill.description(language.value);
    this.#detail.append(heading, category, description);
  }
}
