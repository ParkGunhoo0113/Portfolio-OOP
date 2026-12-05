// 사용자 요청을 받아 각 객체의 역할을 연결한다.
class PortfolioApp {
  #manager;
  #filter;
  #renderer;
  #search;
  #category;
  #reset;
  #clipboard;
  #reveal;
  #backToTop;

  constructor() {
    // 기술을 추가할 때는 이 목록에 Skill 객체를 추가한다.
    this.#manager = new SkillManager([
      new Skill("Python", "Programming"),
      new Skill("C", "Programming"),
      new Skill("HTML", "Web"),
      new Skill("CSS", "Web"),
      new Skill("JavaScript", "Web")
    ]);
    this.#filter = new SkillFilter();
    this.#search = document.getElementById("skillSearch");
    this.#category = document.getElementById("skillCategory");
    this.#reset = document.getElementById("skillReset");
    this.#renderer = new SkillRenderer(
      document.getElementById("skillList"),
      document.getElementById("skillCount"),
      document.getElementById("skillEmpty"),
      this.#category
    );
    this.#renderer.renderCategories();
    this.#search.addEventListener("input", () => {
      this.#filter.setKeyword(this.#search.value);
      this.refreshSkills();
    });
    this.#category.addEventListener("change", () => {
      this.#filter.setCategory(this.#category.value);
      this.refreshSkills();
    });
    this.#reset.addEventListener("click", () => {
      this.#filter.reset();
      this.#search.value = this.#filter.keyword;
      this.#category.value = this.#filter.category;
      this.refreshSkills();
    });
    this.refreshSkills();

    this.#clipboard = new ClipboardController(
      document.getElementById("copyBtn"),
      document.getElementById("githubLink"),
      document.getElementById("copyStatus")
    );
    this.#reveal = new ScrollReveal(document.querySelectorAll(".reveal"));
    this.#reveal.start();
    this.#backToTop = new BackToTop(document.getElementById("topBtn"));
  }

  refreshSkills() {
    const results = this.#manager.search(this.#filter);
    this.#renderer.render(results);
  }
}

new PortfolioApp();
