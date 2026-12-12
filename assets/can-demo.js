/*
 * What polars-can does, in small: raw CAN frames on the left become a signal on the right.
 * The frames are made up, the decoding is the real rule for J1939 engine speed (SPN 190):
 * bytes 4 and 5, low byte first, 0.125 rpm per bit.
 */
(function (root, factory) {
  "use strict";
  const api = factory(root);
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.CanDemo = api;
})(typeof globalThis === "undefined" ? this : globalThis, function (root) {
  "use strict";

  const ID = "0CF00400";
  const RPM_PER_BIT = 0.125;
  const NOT_AVAILABLE = 0xff;
  const FRAMES_PER_SECOND = 10;
  const LINES = 12;
  const POINTS = 120;
  const MAX_RPM = 2800;

  /** A driver playing with the pedal. */
  function engineSpeed(seconds) {
    return 1500 + 620 * Math.sin(seconds * 0.9) + 330 * Math.sin(seconds * 2.3 + 1) + 120 * Math.sin(seconds * 5.1);
  }

  function encode(rpm) {
    const raw = Math.round(rpm / RPM_PER_BIT);
    const bytes = new Array(8).fill(NOT_AVAILABLE);
    bytes[3] = raw & 0xff;
    bytes[4] = raw >> 8;
    return bytes;
  }

  function decode(bytes) {
    return (bytes[3] | (bytes[4] << 8)) * RPM_PER_BIT;
  }

  function hex(bytes) {
    return bytes.map((byte) => byte.toString(16).toUpperCase().padStart(2, "0")).join(" ");
  }

  function create() {
    const { h } = root.Portfolio;
    const SVG = "http://www.w3.org/2000/svg";
    const lines = Array.from({ length: LINES }, () => {
      const parts = { before: new Text(), speed: h("b", null), after: new Text() };
      return { parts, node: h("li", null, h("i", null, ID), parts.before, parts.speed, parts.after) };
    });
    const value = h("strong", null);
    const plot = root.document.createElementNS(SVG, "svg");
    plot.setAttribute("viewBox", `0 0 ${POINTS - 1} 100`);
    plot.setAttribute("preserveAspectRatio", "none");
    const curve = root.document.createElementNS(SVG, "path");
    plot.append(curve);
    const element = h(
      "div",
      { class: "can", "aria-hidden": "true" },
      h("ol", null, lines.map((line) => line.node)),
      h("div", { class: "can-signal" }, h("p", null, value, " rpm"), plot),
    );

    root.Motion.loop(element, FRAMES_PER_SECOND, (seconds) => {
      const frameAt = (back) => encode(engineSpeed(seconds - back / FRAMES_PER_SECOND));
      lines.forEach(({ parts }, index) => {
        const text = hex(frameAt(LINES - 1 - index));
        parts.before.data = `  ${text.slice(0, 9)}`;
        parts.speed.textContent = text.slice(9, 14);
        parts.after.data = text.slice(14);
      });
      const speeds = Array.from({ length: POINTS }, (_, index) => decode(frameAt(POINTS - 1 - index)));
      value.textContent = speeds[POINTS - 1].toFixed(0);
      curve.setAttribute("d", `M${speeds.map((rpm, index) => `${index} ${(100 - (rpm / MAX_RPM) * 100).toFixed(1)}`).join("L")}`);
    });
    return element;
  }

  return { create, encode, decode };
});
