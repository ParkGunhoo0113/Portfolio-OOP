// 복사 상태, 버튼 표시, 초기화 타이머를 하나의 객체에서 관리한다.
class ClipboardController {
  #button;
  #link;
  #status;
  #clipboard;
  #timer;
  #state = "idle";

  constructor(button, link, status, clipboard = navigator.clipboard) {
    this.#button = button;
    this.#link = link;
    this.#status = status;
    this.#clipboard = clipboard;
    button.addEventListener("click", () => this.copy());
  }

  get state() { return this.#state; }

  #setState(state, label, message) {
    this.#state = state;
    this.#button.textContent = label;
    this.#status.textContent = message;
    this.#button.disabled = state === "pending";
  }

  async copy() {
    // 복사 요청이 끝나기 전에는 중복 실행하지 않는다.
    if (this.#state === "pending") return false;
    clearTimeout(this.#timer);
    this.#setState("pending", "복사 중...", "");
    let success = false;
    try {
      await this.#clipboard.writeText(this.#link.href);
      this.#setState("success", "복사 완료!", "GitHub 주소가 복사되었습니다.");
      success = true;
    } catch (error) {
      this.#setState("failure", "복사 실패", "주소를 복사할 수 없습니다. 링크를 직접 복사해 주세요.");
    }
    this.#timer = setTimeout(() => {
      this.#setState("idle", "복사", "");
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
