/*
 * One switch for everything that moves on its own. It starts off for visitors whose
 * system asks for less motion, and their choice is kept for the next page.
 */
(function () {
  "use strict";

  const KEY = "motion";
  const listeners = new Set();

  function stored() {
    try {
      return localStorage.getItem(KEY);
    } catch {
      // Storage is blocked in some private windows. The switch then lasts for one page.
      return null;
    }
  }

  const choice = stored();
  let on = choice ? choice === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches;

  function apply() {
    document.documentElement.classList.toggle("still", !on);
    listeners.forEach((listener) => listener(on));
  }

  function toggle() {
    on = !on;
    try {
      localStorage.setItem(KEY, on ? "on" : "off");
    } catch {
      // See stored().
    }
    apply();
  }

  /** Call `listener` now and on every change. */
  function watch(listener) {
    listeners.add(listener);
    listener(on);
  }

  /**
   * Call `draw(seconds)` about `fps` times a second while `element` is on screen and motion is on.
   * `seconds` counts only the time spent running. `draw` is called once at the start either way.
   */
  function loop(element, fps, draw) {
    let visible = false;
    let request = 0;
    let last = 0;
    let seconds = 0;

    function step(now) {
      request = requestAnimationFrame(step);
      const passed = (now - last) / 1000;
      if (passed < 1 / fps) return;
      // After a break, such as a hidden tab, continue where it stopped.
      seconds += Math.min(passed, 2 / fps);
      last = now;
      draw(seconds);
    }

    function update() {
      const run = visible && on;
      if (run && !request) {
        last = performance.now();
        request = requestAnimationFrame(step);
      } else if (!run && request) {
        cancelAnimationFrame(request);
        request = 0;
      }
    }

    draw(0);
    listeners.add(update);
    new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      update();
    }).observe(element);
  }

  apply();
  window.Motion = { toggle, watch, loop, isOn: () => on };
})();
