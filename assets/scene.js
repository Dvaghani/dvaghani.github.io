/*
 * Draws the recorded depth maps in scene-data.js as terminal characters: the nearer, the denser.
 * A probe follows the pointer, shows the colours of the thesis depth map and reads the distance.
 */
(function () {
  "use strict";

  const RAMP = " .:-=+*#%@";
  const FRAMES_PER_SECOND = 20;
  const CELL = { width: 8, height: 13 };
  const MAX_COLUMNS = 260;
  const SHADES = 32;
  const REVEAL_SECONDS = 1.8;
  const PROBE_RADIUS = 92;
  // How fast the exposure follows the scene, per drawn frame.
  const ADAPTATION = 0.08;
  // Far to near.
  const PURPLES = [[52, 57, 67], [84, 88, 108], [134, 104, 160], [199, 120, 221], [243, 214, 250]];
  // The "turbo" colours of the thesis depth map, far to near.
  const HEAT = [[70, 107, 227], [27, 207, 212], [98, 252, 108], [209, 232, 52], [254, 155, 45], [219, 57, 7]];

  async function unpack({ columns, rows, frames, data }) {
    const packed = Uint8Array.from(atob(data), (character) => character.charCodeAt(0));
    const stream = new Blob([packed]).stream().pipeThrough(new DecompressionStream("deflate"));
    const cells = new Uint8Array(await new Response(stream).arrayBuffer());
    const size = columns * rows;
    if (cells.length !== size * frames) throw new Error(`scene-data.js holds ${cells.length} cells, expected ${size * frames}`);
    for (let index = size; index < cells.length; index += 1) cells[index] += cells[index - size];
    return cells;
  }

  function mix(colours, position) {
    const at = Math.min(position, 0.9999) * (colours.length - 1);
    const left = colours[Math.floor(at)];
    const right = colours[Math.floor(at) + 1];
    return `rgb(${left.map((value, index) => Math.round(value + (right[index] - value) * (at % 1))).join(" ")})`;
  }

  /** Every character in every shade, drawn once, so a frame is only copying. */
  function atlas(colours, scale, font) {
    const sheet = document.createElement("canvas");
    sheet.width = Math.ceil(CELL.width * scale) * SHADES;
    sheet.height = Math.ceil(CELL.height * scale);
    const pen = sheet.getContext("2d");
    pen.scale(scale, scale);
    pen.font = `600 ${CELL.height}px ${font}`;
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    const step = Math.ceil(CELL.width * scale) / scale;
    for (let shade = 0; shade < SHADES; shade += 1) {
      const position = shade / (SHADES - 1);
      pen.fillStyle = mix(colours, position);
      pen.fillText(RAMP[Math.round(position * (RAMP.length - 1))], (shade + 0.5) * step, CELL.height / 2);
    }
    return sheet;
  }

  function quantile(cells, offset, size, levels, share) {
    const counts = new Uint32Array(levels + 1);
    for (let index = 0; index < size; index += 1) counts[cells[offset + index]] += 1;
    let seen = 0;
    for (let level = 0; level <= levels; level += 1) {
      seen += counts[level];
      if (seen >= size * share) return level;
    }
    return levels;
  }

  function play(canvas, scene, cells) {
    const pen = canvas.getContext("2d", { alpha: false });
    const style = getComputedStyle(canvas);
    const background = style.backgroundColor;
    const { columns, rows, frames, fps, levels, near, far } = scene;
    const size = columns * rows;
    let view = null;
    let pointer = null;
    let time = 0;
    let exposure = null;

    function resize() {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      const scale = Math.min(devicePixelRatio || 1, 2);
      const zoom = Math.max(1, clientWidth / CELL.width / MAX_COLUMNS);
      canvas.width = Math.round(clientWidth * scale);
      canvas.height = Math.round(clientHeight * scale);
      const font = style.fontFamily;
      view = {
        scale,
        zoom,
        width: clientWidth,
        height: clientHeight,
        across: Math.ceil(clientWidth / (CELL.width * zoom)),
        down: Math.ceil(clientHeight / (CELL.height * zoom)),
        // Fill the canvas and crop what sticks out. A cell of the recording is 4.8 x 7.5 pixels.
        fit: Math.max(clientWidth / (columns * 4.8), clientHeight / (rows * 7.5)),
        purple: atlas(PURPLES, scale * zoom, font),
        heat: atlas(HEAT, scale * zoom, font),
      };
      draw();
    }

    /** There and back again, so the loop has no cut. */
    function position(seconds) {
      const length = frames - 1;
      const at = (seconds * fps) % (2 * length);
      return at < length ? at : 2 * length - at;
    }

    /** The recorded level at a point of the canvas, between two frames. */
    function levelAt(x, y, frame) {
      const column = Math.round((x - view.width / 2) / (view.fit * 4.8) + columns / 2 - 0.5);
      const row = Math.round((y - view.height / 2) / (view.fit * 7.5) + rows / 2 - 0.5);
      const cell = Math.min(Math.max(row, 0), rows - 1) * columns + Math.min(Math.max(column, 0), columns - 1);
      const first = Math.floor(frame);
      const now = cells[first * size + cell];
      const next = cells[Math.min(first + 1, frames - 1) * size + cell];
      // Blend small changes only. A bar that moved would otherwise show twice.
      return Math.abs(next - now) > 4 ? (frame % 1 < 0.5 ? now : next) : now + (next - now) * (frame % 1);
    }

    function expose(frame) {
      const offset = Math.round(frame) * size;
      const target = { near: quantile(cells, offset, size, levels, 0.04), far: quantile(cells, offset, size, levels, 0.9) };
      target.far = Math.max(target.far, target.near + 8);
      if (!exposure) exposure = target;
      exposure.near += (target.near - exposure.near) * ADAPTATION;
      exposure.far += (target.far - exposure.far) * ADAPTATION;
    }

    function probe() {
      if (pointer) return pointer;
      if (!Motion.isOn()) return null;
      return { x: view.width * (0.5 + 0.36 * Math.sin(time * 0.31)), y: view.height * (0.5 + 0.28 * Math.sin(time * 0.53 + 1)) };
    }

    function drawProbe({ x, y }, frame) {
      const meters = near * (far / near) ** (levelAt(x, y, frame) / levels);
      const label = `${meters.toLocaleString(document.documentElement.lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m`;
      const arm = 9;
      pen.strokeStyle = "#ffffff";
      pen.lineWidth = 1.5;
      pen.beginPath();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        pen.moveTo(x + dx * 4, y + dy * 4);
        pen.lineTo(x + dx * (4 + arm), y + dy * (4 + arm));
      }
      pen.stroke();
      pen.font = `600 18px ${style.fontFamily}`;
      const width = pen.measureText(label).width + 16;
      const left = x + 20 + width > view.width ? x - 20 - width : x + 20;
      const top = Math.min(Math.max(y - 15, 4), view.height - 34);
      pen.fillStyle = "#ffffff";
      pen.fillRect(left, top, width, 30);
      pen.fillStyle = "#21252b";
      pen.textBaseline = "middle";
      pen.fillText(label, left + 8, top + 16);
    }

    function draw() {
      if (!view) return;
      const { scale, zoom, across, down, purple, heat } = view;
      const frame = position(time);
      const point = probe();
      // The picture builds up from near to far, the way the first sweep of a sensor would.
      const reveal = Motion.isOn() ? Math.min(1, time / REVEAL_SECONDS) : 1;
      const tile = { width: purple.width / SHADES, height: purple.height };
      const cell = { width: CELL.width * zoom, height: CELL.height * zoom };
      expose(frame);
      pen.setTransform(scale, 0, 0, scale, 0, 0);
      pen.fillStyle = background;
      pen.fillRect(0, 0, view.width, view.height);
      for (let row = 0; row < down; row += 1) {
        const y = (row + 0.5) * cell.height;
        for (let column = 0; column < across; column += 1) {
          const x = (column + 0.5) * cell.width;
          const depth = (levelAt(x, y, frame) - exposure.near) / (exposure.far - exposure.near);
          const nearness = Math.min(Math.max(1 - depth, 0), 1);
          if (nearness < 1 - reveal) continue;
          const shade = Math.round(nearness * (SHADES - 1));
          const probed = point && Math.hypot(x - point.x, y - point.y) < PROBE_RADIUS;
          if (shade < 3 && !probed) continue;
          const source = Math.max(shade, probed ? 5 : 0) * tile.width;
          pen.drawImage(probed ? heat : purple, source, 0, tile.width, tile.height, x - cell.width / 2, y - cell.height / 2, cell.width, cell.height);
        }
      }
      if (point) drawProbe(point, frame);
    }

    function point(event) {
      const box = canvas.getBoundingClientRect();
      pointer = { x: event.clientX - box.left, y: event.clientY - box.top };
      if (!Motion.isOn()) draw();
    }

    canvas.addEventListener("pointermove", point);
    canvas.addEventListener("pointerdown", point);
    canvas.addEventListener("pointerleave", () => {
      pointer = null;
      if (!Motion.isOn()) draw();
    });
    new ResizeObserver(resize).observe(canvas);
    Motion.loop(canvas, FRAMES_PER_SECOND, (seconds) => {
      time = seconds;
      draw();
    });
    Motion.watch(() => draw());
  }

  /** A canvas that fills its parent. `label` describes it to screen readers. */
  function create(label) {
    const canvas = Portfolio.h("canvas", { class: "scene", role: "img", "aria-label": label });
    Promise.all([unpack(window.SCENE), document.fonts.ready])
      .then(([cells]) => play(canvas, window.SCENE, cells))
      // The picture is decoration. Without it the page still says everything.
      .catch((error) => console.error("The scene could not be drawn.", error));
    return canvas;
  }

  window.Scene = { create };
})();
