/*
 * Builds the home page, one long scroll with every section, and the page of each project.
 * `data-page` on <html> says which one, `data-name` is its file name.
 */
(function () {
  "use strict";

  const { SITE_ROOT, h, link, period, start } = window.Portfolio;
  const { Motion, Words: words } = window;
  const { lang } = document.documentElement;
  const { page: current, name: fileName } = document.documentElement.dataset;

  const DESIGN_CREDIT = "https://www.figma.com/community/file/1164933568884615740/portfolio";
  // In months. Shorter periods have no room for a label inside their bar.
  const SHORT_PERIOD = 12;
  const SECTIONS = ["projects", "experience", "about", "contact"];

  function pageUrl(name, language = lang) {
    return `${SITE_ROOT}${language === "en" ? "" : `${language}/`}${name}.html`;
  }

  /** The address of a section. The names are the same in both languages. */
  function sectionUrl(id) {
    return current === "home" ? `#${id}` : `${pageUrl("index")}#${id}`;
  }

  function arrow() {
    return h("span", { class: "arrow", "aria-hidden": "true" }, "→");
  }

  /** A large title that prints from left to right, one character at a time. */
  function title(tag, text, props) {
    return startWhenSeen(h(tag, { ...props, class: `print ${(props && props.class) || ""}`.trim(), style: `--characters: ${text.length}` }, text));
  }

  function button(href, label, props) {
    return link(href, { class: "button", ...props }, label);
  }

  function resumeButton(content) {
    return content.resume && button(content.resume.href, content.resume.label, { target: "_blank", rel: "noopener" });
  }

  /* ---- Moving pictures ---- */

  /** A silent clip that plays in a loop while it is on screen. */
  function loopingVideo({ src, poster, width, height, crop }, label) {
    const video = h("video", { class: crop && "crop", src, poster, width, height, loop: true, playsinline: true, preload: "none", "aria-label": label });
    video.muted = true;
    let visible = false;
    const update = () => {
      if (visible && Motion.isOn()) {
        // Browsers may refuse to start a video, for example to save power. The poster stays then.
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    };
    new IntersectionObserver((entries) => {
      visible = entries[entries.length - 1].isIntersecting;
      update();
    }).observe(video);
    Motion.watch(update);
    return video;
  }

  /** Adds the class "seen" once the element is on screen. */
  function startWhenSeen(element) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        element.classList.add("seen");
        observer.disconnect();
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return element;
  }

  function preview(project) {
    if (project.demo) return window.CanDemo.create();
    return project.preview && loopingVideo(project.preview, project.preview.caption);
  }

  function caption({ caption: text, credit }) {
    return h("figcaption", null, text, credit && [" ", link(credit.href, null, credit.label)]);
  }

  /** The full video. Nothing but the still picture is downloaded before the visitor presses play. */
  function fullVideo({ src, poster, width, height, caption: label }) {
    const video = h("video", { src, poster, width, height, controls: true, playsinline: true, preload: "none", "aria-label": label });
    video.addEventListener("play", () => {
      document.querySelectorAll("video[controls]").forEach((other) => other !== video && other.pause());
    });
    return video;
  }

  /** A button on top of a picture that says there is a video, and how long it is. */
  function watchButton(project, onWatch) {
    const { length } = project.video;
    const name = `${words.watch}: ${project.short}`;
    return h("button", { class: "watch", type: "button", "aria-label": length ? `${name}, ${length}` : name, onclick: onWatch }, words.watch, length && h("span", null, length));
  }

  function film(project) {
    const video = fullVideo(project.video);
    const watch = watchButton(project, () => video.play());
    // Until the film runs, the browser's controls would only cover the picture.
    video.controls = false;
    video.addEventListener("click", () => video.play(), { once: true });
    video.addEventListener(
      "play",
      () => {
        video.controls = true;
        if (document.activeElement === watch) video.focus();
        watch.remove();
      },
      { once: true },
    );
    return h("figure", { class: "film" }, h("div", { class: "screen" }, video, watch), caption(project.video));
  }

  /** The silent loop of a project. The button swaps it for the full video, in the same place. */
  function panelMedia(project) {
    const media = h("div", { class: `panel-media ${project.demo ? "demo" : ""}` }, preview(project));
    if (!project.video) return media;
    media.append(
      watchButton(project, () => {
        const video = fullVideo(project.video);
        media.replaceChildren(video);
        video.focus();
        video.play();
        // Nobody wants sound from a video they have scrolled past.
        new IntersectionObserver((entries) => !entries[entries.length - 1].isIntersecting && video.pause()).observe(video);
      }),
    );
    return media;
  }

  /* ---- Frame around every page ---- */

  function motionSwitch() {
    const control = h("button", { class: "motion", type: "button" });
    control.addEventListener("click", Motion.toggle);
    Motion.watch((on) => {
      control.setAttribute("aria-label", on ? words.pause : words.resume);
      control.title = on ? words.pause : words.resume;
      control.classList.toggle("paused", !on);
    });
    return control;
  }

  function menuButton(nav) {
    const control = h("button", { class: "menu", type: "button", "aria-expanded": "false", "aria-controls": "pages" }, words.menu);
    const setOpen = (open) => {
      control.setAttribute("aria-expanded", String(open));
      control.textContent = open ? words.close : words.menu;
      nav.classList.toggle("open", open);
    };
    control.addEventListener("click", () => setOpen(control.getAttribute("aria-expanded") === "false"));
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || control.getAttribute("aria-expanded") === "false") return;
      setOpen(false);
      control.focus();
    });
    return control;
  }

  /** Where the visitor is, written the way a shell writes it. */
  function path(section) {
    const where = current === "project" ? `~/${words.projects}/${fileName}` : section ? `~/${words[section]}` : "~";
    return h("span", { class: "typed", style: `--characters: ${where.length}` }, where);
  }

  function header(content) {
    const nav = h(
      "nav",
      { id: "pages", "aria-label": words.sections },
      SECTIONS.map((id) => h("a", { href: sectionUrl(id), "data-section": id, "aria-current": current === "project" && id === "projects" && "true" }, words[id])),
      content.translation && h("a", { class: "translation", href: pageUrl(fileName, content.translation.lang), lang: content.translation.lang, hreflang: content.translation.lang }, content.translation.label),
    );
    return h(
      "header",
      null,
      h("a", { class: "brand", href: current === "home" ? "#top" : pageUrl("index") }, h("strong", null, content.name), h("span", { class: "path", "aria-hidden": "true" }, path(""))),
      nav,
      motionSwitch(),
      menuButton(nav),
    );
  }

  /** Keep the path and the menu in step with the section in the middle of the screen. */
  function followScroll() {
    let shown = "";
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (!entered) return;
        const id = SECTIONS.includes(entered.target.id) ? entered.target.id : "";
        if (id === shown) return;
        shown = id;
        document.querySelector(".path").replaceChildren(path(id));
        for (const item of document.querySelectorAll("nav a[data-section]")) {
          if (item.dataset.section === id) item.setAttribute("aria-current", "true");
          else item.removeAttribute("aria-current");
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    document.querySelectorAll("main > section").forEach((section) => observer.observe(section));
  }

  function footer(content) {
    return h(
      "footer",
      null,
      h("p", null, current === "home" ? content.location : link(content.contact[0].href, null, content.contact[0].text)),
      h("p", null, words.layoutAfter, " ", link(DESIGN_CREDIT, null, "Portfolio by Elias")),
    );
  }

  /* ---- Pages ---- */

  function opening(content) {
    return h(
      "section",
      { id: "top", class: "opening" },
      h("figure", { class: "stage" }, window.Scene.create(words.scene), h("figcaption", null, words.sceneCaption)),
      title("h1", content.name, { class: "name" }),
      h(
        "div",
        { class: "intro" },
        h("p", { class: "role" }, content.role),
        h("p", null, content.headline),
        h("div", { class: "actions" }, content.status && h("p", { class: "status" }, content.status), h("div", { class: "buttons" }, button(sectionUrl("projects"), words.seeProjects), resumeButton(content))),
      ),
    );
  }

  function panel(project) {
    const media = panelMedia(project);
    const name = h("a", { href: pageUrl(project.slug) }, project.short, " ", arrow());
    // Only the project that was opened moves to its place on the next page.
    name.addEventListener("click", () => {
      media.style.viewTransitionName = `media-${project.slug}`;
      name.style.viewTransitionName = `title-${project.slug}`;
    });
    return h(
      "article",
      { class: "panel" },
      h(
        "div",
        { class: "panel-text" },
        h("h3", null, name),
        h("p", { class: "lead" }, project.summary),
        project.result && h("p", { class: "result" }, h("strong", null, project.result.value), " ", project.result.label),
      ),
      media,
    );
  }

  function projects(content) {
    return h("section", { id: "projects" }, title("h2", words.projects, { class: "section-title" }), content.projects.map(panel));
  }

  /** A part of a page: its name on the left, the content on the right. */
  function block(tag, label, ...body) {
    return h("div", { class: "block" }, h(tag, { class: "block-title" }, label), h("div", null, body));
  }

  function project(content) {
    const index = content.projects.findIndex((entry) => entry.slug === fileName);
    if (index === -1) throw new Error(`No project has the slug "${fileName}".`);
    const entry = content.projects[index];
    const neighbour = (step) => content.projects[(index + step + content.projects.length) % content.projects.length];
    const { photo } = entry;
    const turn = (label, other, kind) => h("a", { class: kind, href: pageUrl(other.slug) }, h("span", null, label), h("strong", null, other.short));
    return [
      h(
        "div",
        { class: "panel project-top" },
        h(
          "div",
          { class: "panel-text" },
          h("a", { class: "back", href: sectionUrl("projects") }, words.allProjects),
          h("h1", { style: `view-transition-name: title-${entry.slug}` }, entry.short),
          h("p", { class: "lead" }, entry.summary),
          entry.result && h("p", { class: "result" }, h("strong", null, entry.result.value), " ", entry.result.label),
          entry.stack.length > 0 && h("p", null, entry.stack.join(", ")),
          entry.links.length > 0 && h("div", { class: "buttons" }, entry.links.map((item) => button(item.href, item.label, { "aria-label": `${entry.short}: ${item.label}` }))),
        ),
        h("div", { style: `view-transition-name: media-${entry.slug}` }, entry.video ? film(entry) : entry.demo && h("figure", null, h("div", { class: "panel-media demo" }, window.CanDemo.create()), h("figcaption", null, words.canCaption))),
      ),
      entry.detail.length > 0 && block("h2", words.details, h("div", { class: "detail" }, entry.detail.map((part) => h("div", null, h("h3", null, part.title), h("p", null, part.text))))),
      entry.clip && block("h2", words.fieldTest, h("figure", null, loopingVideo(entry.clip, entry.clip.caption), caption(entry.clip))),
      entry.pipeline && block("h2", words.pipeline, startWhenSeen(window.Pipeline.draw(entry.pipeline))),
      photo && block("h2", words.rig, h("figure", { class: "photo" }, h("img", { src: photo.src, width: photo.width, height: photo.height, alt: photo.alt, loading: "lazy" }), h("figcaption", null, photo.caption))),
      h("nav", { class: "turn", "aria-label": words.projects }, turn(words.previousProject, neighbour(-1), "previous"), turn(words.nextProject, neighbour(1), "next")),
    ];
  }

  function timeline(content) {
    const lanes = [
      { label: words.education, kind: "education", entries: content.education },
      { label: words.work, kind: "work", entries: content.experience },
    ];
    const all = lanes.flatMap((lane) => lane.entries);
    const first = Math.floor(Math.min(...all.map((entry) => entry.start)) / 12);
    const last = Math.ceil(Math.max(...all.map((entry) => entry.end)) / 12);
    const share = (month) => `${(((month - first * 12) / ((last - first) * 12)) * 100).toFixed(2)}%`;
    const years = Array.from({ length: last - first }, (_, index) => first + index);
    return startWhenSeen(h(
      "div",
      { class: "timeline", role: "group", "aria-label": words.timeline },
      h("ol", { class: "years", "aria-hidden": "true" }, years.map((year) => h("li", { style: `left: ${share(year * 12)}` }, String(year)))),
      lanes.map((lane) =>
        h(
          "ul",
          { class: `lane ${lane.kind}`, "aria-label": lane.label },
          lane.entries.map((entry, index) =>
            h("li", { class: entry.end - entry.start < SHORT_PERIOD && "short", style: `left: ${share(entry.start)}; width: calc(${share(entry.end)} - ${share(entry.start)}); --order: ${lane.entries.length - index}` }, h("a", { href: `#${lane.kind}-${index}` }, h("span", null, entry.org))),
          ),
        ),
      ),
    ));
  }

  function tasks(items) {
    return h("ul", null, items.map((item) => h("li", null, item)));
  }

  function station(entry, kind, index) {
    return h(
      "li",
      { id: `${kind}-${index}`, class: "station" },
      h("div", null, h("h4", null, entry.org), h("p", { class: "role" }, entry.role), h("p", null, period(entry)), entry.summary && h("p", null, entry.summary)),
      h(
        "div",
        { class: "tasks" },
        entry.groups.map((group) => h("div", null, h("h5", null, group.title), tasks(group.items))),
        entry.detail.length > 0 && tasks(entry.detail),
      ),
    );
  }

  function experience(content) {
    const stations = (label, entries, kind) => entries.length > 0 && block("h3", label, h("ol", null, entries.map((entry, index) => station(entry, kind, index))));
    return h(
      "section",
      { id: "experience" },
      title("h2", words.experience, { class: "section-title" }),
      timeline(content),
      stations(words.work, content.experience, "work"),
      stations(words.education, content.education, "education"),
    );
  }

  function about(content) {
    const [statement, ...others] = content.about;
    const facts = [
      [words.focus, content.focus.join(", ")],
      [words.basedIn, content.location],
      [words.status, content.status],
    ].filter(([, value]) => value);
    return h(
      "section",
      { id: "about" },
      title("h2", words.about, { class: "section-title" }),
      h(
        "div",
        { class: "about" },
        h("p", { class: "statement" }, statement),
        h("div", { class: "about-more" }, others.map((line) => h("p", null, line)), resumeButton(content)),
        h("dl", null, facts.map(([term, value]) => h("div", null, h("dt", null, term), h("dd", null, value)))),
      ),
      h(
        "div",
        { class: "skills" },
        h("h3", { class: "unseen" }, words.skills),
        h("dl", null, content.skills.map((skill) => h("div", null, h("dt", null, skill.group), h("dd", null, skill.items.map((item) => h("span", null, item)))))),
      ),
    );
  }

  function copyButton(text) {
    const control = h("button", { class: "button", type: "button", "aria-live": "polite" }, words.copy);
    control.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text);
        control.textContent = words.copied;
      } catch {
        // No access to the clipboard: select the address instead, so one key press copies it.
        getSelection().selectAllChildren(document.querySelector(".address"));
      }
    });
    return control;
  }

  function contact(content) {
    const [main, ...others] = content.contact;
    return h(
      "section",
      { id: "contact" },
      title("h2", words.contact, { class: "section-title" }),
      h(
        "div",
        { class: "contact" },
        h("p", { class: "statement" }, words.invitation),
        title("a", main.text, { class: "address", href: main.href }),
        h("div", { class: "buttons" }, copyButton(main.text), resumeButton(content)),
        h("ul", null, others.map((item) => h("li", null, link(item.href, null, h("span", null, item.label), h("strong", null, item.text), arrow())))),
      ),
    );
  }

  function home(content) {
    return [opening(content), projects(content), experience(content), about(content), contact(content)];
  }

  const RENDER = { home, project };

  start((content) => {
    const main = h("main", { id: "main" }, RENDER[current](content));
    document.getElementById("page").replaceChildren(h("a", { class: "skip", href: "#main" }, words.skip), header(content), main, footer(content));
    if (current === "home") followScroll();
    // The browser looked for the #part of the address before the page was built.
    if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  });
})();
