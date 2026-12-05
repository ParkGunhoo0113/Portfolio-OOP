// 사용자 요청을 받아 각 객체의 책임을 연결한다.
class PortfolioApp {
  #manager; #renderer; #language; #theme; #clipboard; #reveal; #backToTop;
  #languageSelect; #themeButton;
  constructor() {
    let storage;
    try { storage = window.localStorage; } catch (_) { /* 저장소 접근 불가 */ }
    this.#language = new LanguageManager(storage);
    this.#theme = new ThemeManager(storage);
    this.#manager = new SkillManager([
      new Skill('Python','programming',{ko:'읽기 쉬운 문법을 사용하는 범용 프로그래밍 언어입니다.',en:'A general-purpose programming language with readable syntax.'}),
      new Skill('C','programming',{ko:'메모리와 자료형을 직접 다룰 수 있는 프로그래밍 언어입니다.',en:'A programming language that allows direct control of memory and data types.'}),
      new Skill('HTML','web',{ko:'웹페이지의 구조와 콘텐츠를 정의합니다. 이 포트폴리오의 기본 구조에 사용했습니다.',en:'Defines web page structure and content. It is used for the structure of this portfolio.'}),
      new Skill('CSS','web',{ko:'웹페이지의 디자인과 배치를 정의합니다. 이 포트폴리오의 레이아웃과 테마에 사용했습니다.',en:'Defines web page design and layout. It is used for the layout and themes of this portfolio.'}),
      new Skill('JavaScript','web',{ko:'웹페이지의 상호작용을 구현합니다. 이 포트폴리오의 언어, 테마, 기술 상세 정보 기능에 사용했습니다.',en:'Implements web page interactions. It powers the language, theme, and skill details in this portfolio.'})
    ]);
    this.#renderer = new SkillRenderer(document.getElementById('skillList'), document.getElementById('skillDetail'), document.getElementById('skillEmpty'), name => {
      this.#manager.toggle(name);
      this.#renderer.render(this.#manager,this.#language);
    });
    this.#languageSelect = document.getElementById('languageSelect');
    this.#themeButton = document.getElementById('themeBtn');
    this.#clipboard = new ClipboardController(document.getElementById('copyBtn'),document.getElementById('githubLink'),document.getElementById('copyStatus'),navigator.clipboard,this.#language);
    this.#languageSelect.addEventListener('change', () => { this.#language.set(this.#languageSelect.value); this.refresh(); });
    this.#themeButton.addEventListener('click', () => { this.#theme.toggle(); this.#theme.render(document.documentElement,this.#themeButton,this.#language); });
    this.refresh();
    this.#reveal = new ScrollReveal(document.querySelectorAll('.reveal')); this.#reveal.start();
    this.#backToTop = new BackToTop(document.getElementById('topBtn'));
  }
  refresh() {
    this.#languageSelect.value = this.#language.value;
    this.#language.render(document);
    this.#theme.render(document.documentElement,this.#themeButton,this.#language);
    this.#renderer.render(this.#manager,this.#language);
    this.#clipboard.render();
  }
}
new PortfolioApp();
