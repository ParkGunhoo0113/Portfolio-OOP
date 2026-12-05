// 복사 상태, 버튼 표시, 초기화 타이머를 하나의 객체에서 관리한다.
class ClipboardController {
  #button;
  #link;
  #status;
  #clipboard;
  #timer;
  #state = "idle";
  #language;

  constructor(button, link, status, clipboard = navigator.clipboard, language = new LanguageManager()) {
    this.#button = button;
    this.#link = link;
    this.#status = status;
    this.#clipboard = clipboard;
    this.#language = language;
    this.render();
    button.addEventListener("click", () => this.copy());
  }

  get state() { return this.#state; }

  #setState(state) {
    this.#state = state;
    this.render();
  }

  render() {
    this.#button.textContent = this.#language.text(this.#state === 'idle' ? 'copy' : this.#state);
    this.#status.textContent = ['success','failure'].includes(this.#state) ? this.#language.text(this.#state + 'Message') : '';
    this.#button.disabled = this.#state === 'pending';
  }

  async copy() {
    // 복사 요청이 끝나기 전에는 중복 실행하지 않는다.
    if (this.#state === "pending") return false;
    clearTimeout(this.#timer);
    this.#setState("pending");
    let success = false;
    try {
      await this.#clipboard.writeText(this.#link.href);
      this.#setState("success");
      success = true;
    } catch (error) {
      this.#setState("failure");
    }
    this.#timer = setTimeout(() => {
      this.#setState("idle");
    }, 2000);
    return success;
  }
}

// 각 요소가 처음 화면에 나타날 때 한 번만 애니메이션을 적용한다.
class ScrollReveal {
  #elements;
  #observer;

  constructor(elements) { this.#elements = [...elements]; }

  start() {
    if (this.#observer || !("IntersectionObserver" in window)) return;
    this.#observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("show");
          this.#observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    document.documentElement.classList.add("js-reveal");
    this.#elements.forEach(element => this.#observer.observe(element));
  }
}

// 스크롤 위치에 따른 버튼 표시와 맨 위 이동을 관리한다.
class BackToTop {
  #button;
  #threshold;

  constructor(button, threshold = 200) {
    this.#button = button;
    this.#threshold = threshold;
    window.addEventListener("scroll", () => this.update(), { passive: true });
    button.addEventListener("click", () => this.scrollToTop());
    this.update();
  }

  update() {
    this.#button.classList.toggle("show", window.scrollY > this.#threshold);
  }

  scrollToTop() {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
  }
}
