/*
 * Checks content.js, builds DOM nodes safely and
 * reports mistakes in content.js on the page instead of leaving it blank.
 *
 * This is a classic script on purpose. Browsers refuse ES modules from
 * file://, and the site has to work when opened straight from disk.
 */
(function (root, factory) {
  "use strict";
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Portfolio = api;
})(typeof globalThis === "undefined" ? this : globalThis, function (root) {
  "use strict";

  const LINK_PROTOCOLS = ["http:", "https:", "mailto:", "tel:"];
  const DEMOS = ["can"];
  const PERIOD_END = /^(0[1-9]|1[0-2])\/(\d{4})$/;
  const IDENTIFIER = /^[a-z0-9][a-z0-9-]*$/;
  const MISSING_SCHEME = /^(www\.|[\w-]+\.[a-z]{2,}\/)/i;

  // Links and images in content.js are relative to the folder content.js is in, one above this one.
  const script = root.document && root.document.currentScript;
  const SITE_ROOT = script ? new URL("../", script.src).href : "https://portfolio.invalid/";

  /** A mistake in content.js, worded for the person editing it. */
  class ContentError extends Error {
    constructor(message) {
      super(message);
      this.name = "ContentError";
    }
  }

  function text(value, path) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new ContentError(`${path} is missing. It has to be a text in quotes.`);
    }
    return value.trim();
  }

  function optionalText(value, path) {
    if (value === undefined || value === null || value === "") return "";
    return text(value, path);
  }

  function identifier(value, path) {
    const id = text(value, path);
    if (!IDENTIFIER.test(id)) {
      throw new ContentError(`${path} is "${id}". Use only lower-case letters, numbers and hyphens.`);
    }
    return id;
  }

  function list(value, path, parseItem) {
    if (value === undefined || value === null) return [];
    if (!Array.isArray(value)) throw new ContentError(`${path} has to be a list in [ ].`);
    return value.map((item, index) => parseItem(item, `${path}[${index}]`));
  }

  function object(value, path) {
    if (typeof value !== "object" || value === null || Array.isArray(value)) {
      throw new ContentError(`${path} has to be an object in { }.`);
    }
    return value;
  }

  /** Resolve a link against the site root and refuse anything that could run code. */
  function url(value, path) {
    const raw = text(value, path);
    if (MISSING_SCHEME.test(raw)) {
      throw new ContentError(`${path} is "${raw}". Put https:// in front of it.`);
    }
    let resolved;
    try {
      resolved = new URL(raw, SITE_ROOT);
    } catch (cause) {
      throw new ContentError(`${path} is "${raw}", which is not a valid link.`);
    }
    const isLocalFile = resolved.protocol === new URL(SITE_ROOT).protocol;
    if (!LINK_PROTOCOLS.includes(resolved.protocol) && !isLocalFile) {
      throw new ContentError(`${path} is "${raw}". Only web, mailto: and tel: links are allowed.`);
    }
    return resolved.href;
  }

  function size(value, path) {
    if (!Number.isInteger(value) || value <= 0) throw new ContentError(`${path} has to be a whole number of pixels.`);
    return value;
  }

  function parseLink(value, path) {
    const entry = object(value, path);
    return { label: text(entry.label, `${path}.label`), href: url(entry.href, `${path}.href`) };
  }

  function parseVideo(value, path) {
    const video = object(value, path);
    return {
      src: url(video.src, `${path}.src`),
      poster: url(video.poster, `${path}.poster`),
      width: size(video.width, `${path}.width`),
      height: size(video.height, `${path}.height`),
      crop: video.crop === true,
      length: optionalText(video.length, `${path}.length`),
      caption: text(video.caption, `${path}.caption`),
      credit: video.credit ? parseLink(video.credit, `${path}.credit`) : null,
    };
  }

  function parsePhoto(value, path) {
    const photo = object(value, path);
    return {
      src: url(photo.src, `${path}.src`),
      width: size(photo.width, `${path}.width`),
      height: size(photo.height, `${path}.height`),
      alt: text(photo.alt, `${path}.alt`),
      caption: text(photo.caption, `${path}.caption`),
    };
  }

  function parseStep(value, path) {
    const step = object(value, path);
    return { name: text(step.name, `${path}.name`), note: optionalText(step.note, `${path}.note`) };
  }

  /** The diagram has two places for the inputs and two for the branches. */
  function pairOfSteps(value, path) {
    const steps = list(value, path, parseStep);
    if (steps.length !== 2) throw new ContentError(`${path} needs exactly two entries.`);
    return steps;
  }

  function parsePipeline(value, path) {
    const pipeline = object(value, path);
    return {
      title: text(pipeline.title, `${path}.title`),
      device: text(pipeline.device, `${path}.device`),
      inputs: pairOfSteps(pipeline.inputs, `${path}.inputs`),
      prepare: parseStep(pipeline.prepare, `${path}.prepare`),
      branches: pairOfSteps(pipeline.branches, `${path}.branches`),
      output: parseStep(pipeline.output, `${path}.output`),
    };
  }

  function parseResult(value, path) {
    const entry = object(value, path);
    return { value: text(entry.value, `${path}.value`), label: text(entry.label, `${path}.label`) };
  }

  function parseTranslation(value, path) {
    const entry = object(value, path);
    return { lang: identifier(entry.lang, `${path}.lang`), label: text(entry.label, `${path}.label`) };
  }

  function parseDemo(value, path) {
    if (!DEMOS.includes(value)) throw new ContentError(`${path} is "${value}". Possible: ${DEMOS.join(", ")}.`);
    return value;
  }

  function parseDetail(value, path) {
    const entry = object(value, path);
    return { title: text(entry.title, `${path}.title`), text: text(entry.text, `${path}.text`) };
  }

  function parseProject(value, path) {
    const project = object(value, path);
    return {
      slug: identifier(project.slug, `${path}.slug`),
      name: text(project.name, `${path}.name`),
      short: optionalText(project.short, `${path}.short`) || text(project.name, `${path}.name`),
      result: project.result ? parseResult(project.result, `${path}.result`) : null,
      year: optionalText(project.year, `${path}.year`),
      summary: text(project.summary, `${path}.summary`),
      detail: list(project.detail, `${path}.detail`, parseDetail),
      stack: list(project.stack, `${path}.stack`, text),
      demo: project.demo ? parseDemo(project.demo, `${path}.demo`) : "",
      video: project.video ? parseVideo(project.video, `${path}.video`) : null,
      preview: project.preview ? parseVideo(project.preview, `${path}.preview`) : null,
      clip: project.clip ? parseVideo(project.clip, `${path}.clip`) : null,
      photo: project.photo ? parsePhoto(project.photo, `${path}.photo`) : null,
      pipeline: project.pipeline ? parsePipeline(project.pipeline, `${path}.pipeline`) : null,
      links: list(project.links, `${path}.links`, parseLink),
    };
  }

  function parseGroup(value, path) {
    const group = object(value, path);
    return { title: text(group.title, `${path}.title`), items: list(group.items, `${path}.items`, text) };
  }

  function parseExperience(value, path) {
    const job = object(value, path);
    return {
      from: job.from,
      to: job.to,
      start: months(text(job.from, `${path}.from`), `${path}.from`),
      // The last month counts in full.
      end: months(text(job.to, `${path}.to`), `${path}.to`) + 1,
      role: text(job.role, `${path}.role`),
      org: text(job.org, `${path}.org`),
      summary: optionalText(job.summary, `${path}.summary`),
      detail: list(job.detail, `${path}.detail`, text),
      // For a long list of tasks: the same, under headings.
      groups: list(job.groups, `${path}.groups`, parseGroup),
    };
  }

  function parseSkill(value, path) {
    const skill = object(value, path);
    return { group: text(skill.group, `${path}.group`), items: list(skill.items, `${path}.items`, text) };
  }

  function parseContact(value, path) {
    const entry = object(value, path);
    return {
      label: text(entry.label, `${path}.label`),
      text: text(entry.text, `${path}.text`),
      href: url(entry.href, `${path}.href`),
    };
  }

  function refuseDuplicates(values, path) {
    const seen = new Set();
    for (const value of values) {
      if (seen.has(value)) throw new ContentError(`${path} "${value}" is used twice. Each one has to be different.`);
      seen.add(value);
    }
  }

  /** Check the raw content and return it with every optional field filled in. */
  function parse(raw) {
    if (raw === undefined) {
      throw new ContentError("content.js did not load. It is missing, or has a typo such as a lost comma or quote.");
    }
    const content = object(raw, "window.PORTFOLIO");
    const parsed = {
      name: text(content.name, "name"),
      handle: identifier(content.handle, "handle"),
      role: text(content.role, "role"),
      focus: list(content.focus, "focus", text),
      location: optionalText(content.location, "location"),
      headline: text(content.headline, "headline"),
      status: optionalText(content.status, "status"),
      resume: content.resume ? parseLink(content.resume, "resume") : null,
      translation: content.translation ? parseTranslation(content.translation, "translation") : null,
      about: list(content.about, "about", text),
      projects: list(content.projects, "projects", parseProject),
      skills: list(content.skills, "skills", parseSkill),
      experience: list(content.experience, "experience", parseExperience),
      education: list(content.education, "education", parseExperience),
      contact: list(content.contact, "contact", parseContact),
    };
    refuseDuplicates(parsed.projects.map((project) => project.slug), "projects slug");
    if (parsed.contact.length === 0) throw new ContentError("contact is empty. Add at least one way to reach you.");
    return parsed;
  }

  /**
   * Create an element. Strings become text nodes, so content is never read as
   * HTML. `on…` props add listeners; null, undefined and false are skipped.
   */
  function h(tag, props, ...children) {
    const node = root.document.createElement(tag);
    for (const [key, value] of Object.entries(props || {})) {
      if (value === null || value === undefined || value === false) continue;
      if (key === "class") node.className = value;
      else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
      else node.setAttribute(key, value === true ? "" : String(value));
    }
    const present = children.flat(Infinity).filter((child) => child !== null && child !== undefined && child !== false);
    node.append(...present);
    return node;
  }

  /** A link. Web links open in a new tab, mailto: and tel: stay in place. */
  function link(href, props, ...children) {
    const external = /^https?:/.test(href) ? { target: "_blank", rel: "noopener noreferrer" } : {};
    return h("a", { href, ...external, ...props }, ...children);
  }

  function period(entry) {
    return entry.to === entry.from ? entry.from : `${entry.from} – ${entry.to}`;
  }

  /** "07/2023" as a number of months, so periods can be drawn to scale. */
  function months(value, path) {
    const match = PERIOD_END.exec(value);
    if (!match) throw new ContentError(`${path} is "${value}". Write month and year, such as 07/2023.`);
    return Number(match[2]) * 12 + Number(match[1]) - 1;
  }

  function showError(error) {
    const message = error instanceof ContentError ? error.message : "Something went wrong while drawing this page.";
    const box = h(
      "div",
      { role: "alert", style: "margin:2rem;padding:1.25rem;border:2px solid #b00020;background:#fff;color:#1a1a1a;font:16px/1.5 monospace" },
      h("strong", null, error instanceof ContentError ? "Please check content.js" : "Page error"),
      h("p", { style: "margin:.5rem 0 0" }, message),
    );
    root.document.body.replaceChildren(box);
  }

  /** Read window.PORTFOLIO and hand it to the page. */
  function start(render) {
    try {
      render(parse(root.PORTFOLIO));
    } catch (error) {
      showError(error);
      throw error;
    }
  }

  return { ContentError, SITE_ROOT, parse, h, link, period, start };
});
