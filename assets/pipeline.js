/*
 * Computer-vision pipeline diagram rendered as plain HTML boxes and CSS
 * connectors, so text stays selectable and crisp at every container width.
 */
(function () {
  "use strict";

  function box(h, step, modifier) {
    const className = modifier ? `pipeline-box ${modifier}` : "pipeline-box";
    return h(
      "div",
      { class: className },
      h("div", { class: "pipeline-name" }, step.name),
      step.note ? h("div", { class: "pipeline-note" }, step.note) : null,
    );
  }

  function pair(h, steps, modifier, incomingArrow) {
    return h(
      "div",
      { class: `pipeline-pair ${modifier}` },
      steps.map((step) =>
        h(
          "div",
          { class: "pipeline-item" },
          incomingArrow ? h("span", { class: "pipeline-arm pipeline-arm-in pipeline-arrow", "aria-hidden": "true" }) : null,
          box(h, step),
          h("span", { class: "pipeline-arm pipeline-arm-out", "aria-hidden": "true" }),
        ),
      ),
    );
  }

  function stem(h, modifier, arrow) {
    const className = arrow ? `pipeline-stem ${modifier} pipeline-arrow` : `pipeline-stem ${modifier}`;
    return h("span", { class: className, "aria-hidden": "true" });
  }

  function draw(pipeline) {
    const { h } = window.Portfolio;
    return h(
      "figure",
      { class: "pipeline" },
      h("figcaption", { class: "pipeline-title" }, pipeline.title),
      h(
        "div",
        { class: "pipeline-diagram" },
        pair(h, pipeline.inputs, "pipeline-inputs", false),
        stem(h, "pipeline-stem-to-device", false),
        h(
          "div",
          { class: "pipeline-device" },
          h("span", { class: "pipeline-device-label" }, pipeline.device),
          stem(h, "pipeline-stem-entry", true),
          box(h, pipeline.prepare, "pipeline-prepare"),
          stem(h, "pipeline-stem-to-branches", false),
          pair(h, pipeline.branches, "pipeline-branches", true),
          stem(h, "pipeline-stem-to-output", true),
          box(h, pipeline.output, "pipeline-output"),
        ),
      ),
    );
  }

  window.Pipeline = { draw };
})();
