// 개별 기술의 정보와 유효성 규칙을 관리한다.
class Skill {
  static #categories = Object.freeze(["Programming", "Web"]);
  #name;
  #category;

  constructor(name, category) {
    if (typeof name !== "string" || name.trim() === "") {
      throw new Error("기술 이름은 비워 둘 수 없습니다.");
    }
    if (!Skill.#categories.includes(category)) {
      throw new Error("유효하지 않은 카테고리입니다.");
    }
    this.#name = name.trim();
    this.#category = category;
  }

  static get categories() { return [...Skill.#categories]; }
  get name() { return this.#name; }
  get category() { return this.#category; }

  matchesName(keyword) {
    return this.#name.toLowerCase().includes(keyword.toLowerCase());
  }
}

// 검색어와 카테고리 조건은 원본 기술 목록과 독립적으로 유지한다.
class SkillFilter {
  #keyword = "";
  #category = "all";

  get keyword() { return this.#keyword; }
  get category() { return this.#category; }

  setKeyword(keyword) {
    if (typeof keyword !== "string") throw new Error("검색어는 문자열이어야 합니다.");
    this.#keyword = keyword.trim();
  }

  setCategory(category) {
    if (category !== "all" && !Skill.categories.includes(category)) {
      throw new Error("유효하지 않은 검색 카테고리입니다.");
    }
    this.#category = category;
  }

  matches(skill) {
    return skill.matchesName(this.#keyword) &&
      (this.#category === "all" || skill.category === this.#category);
  }

  reset() {
    this.#keyword = "";
    this.#category = "all";
  }
}

// 원본 목록과 중복 등록 규칙을 관리한다. 검색은 원본을 변경하지 않는다.
class SkillManager {
  #skills = [];

  constructor(skills = []) {
    skills.forEach(skill => this.add(skill));
  }

  add(skill) {
    if (!(skill instanceof Skill)) throw new Error("Skill 객체만 등록할 수 있습니다.");
    if (this.#skills.some(item => item.name.toLowerCase() === skill.name.toLowerCase())) {
      throw new Error("이미 등록된 기술입니다.");
    }
    this.#skills.push(skill);
  }

  getAll() { return [...this.#skills]; }

  search(filter) {
    return this.#skills.filter(skill => filter.matches(skill));
  }
}

// 객체 목록을 DOM으로 변환한다. 검색 판단이나 원본 데이터 관리는 하지 않는다.
class SkillRenderer {
  #list;
  #count;
  #empty;
  #categorySelect;

  constructor(list, count, empty, categorySelect) {
    this.#list = list;
    this.#count = count;
    this.#empty = empty;
    this.#categorySelect = categorySelect;
  }

  renderCategories() {
    this.#categorySelect.replaceChildren(new Option("전체", "all"));
    Skill.categories.forEach(category => {
      this.#categorySelect.add(new Option(category, category));
    });
  }

  render(skills) {
    const fragment = document.createDocumentFragment();
    skills.forEach(skill => {
      const tag = document.createElement("span");
      tag.textContent = skill.name;
      fragment.appendChild(tag);
    });
    this.#list.replaceChildren(fragment);
    this.#empty.hidden = skills.length !== 0;
    this.#count.textContent = `총 ${skills.length}개의 기술 스택`;
  }
}
