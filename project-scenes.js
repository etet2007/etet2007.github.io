(() => {
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = matchMedia("(any-pointer: fine)");
  const stages = [...document.querySelectorAll("[data-scene]")];
  const grids = new Map();
  const visible = new Set();
  let frame = 0;
  let lastDraw = 0;

  function drawTunnel(context, width, height, time) {
    const centerX = width * 0.53;
    const centerY = height * 0.45;
    const nearX = width * 0.65;
    const nearY = height * 0.72;
    const far = 0.16;
    const drift = (time * 0.25) % 1;

    for (let ring = 0; ring < 14; ring += 1) {
      const depth = far * 1.18 ** (ring + drift);
      context.rect(centerX - nearX * depth, centerY - nearY * depth, 2 * nearX * depth, 2 * nearY * depth);
    }

    for (let division = -5; division <= 5; division += 1) {
      const x = nearX * division / 5;
      const y = nearY * division / 5;
      for (const side of [-1, 1]) {
        context.moveTo(centerX + x * far, centerY + nearY * side * far);
        context.lineTo(centerX + x * 2, centerY + nearY * side * 2);
        context.moveTo(centerX + nearX * side * far, centerY + y * far);
        context.lineTo(centerX + nearX * side * 2, centerY + y * 2);
      }
    }
  }

  function drawSurface(context, width, height, time, shape) {
    function plot(column, depth, first) {
      const x = (column - 0.5) * (0.7 + depth * 1.05);
      const profile = shape === "wave"
        ? Math.sin(column * 8.8 - depth * 4.2 + time * 0.7) * 0.14
        : -0.38 * x ** 2 + Math.sin(column * 5.4 + depth * 4.5 + time * 0.55) * 0.095;
      const y = 0.36 + 0.81 * depth ** 1.65 + profile * (0.43 + depth * 0.57);
      if (first) context.moveTo(width * (0.5 + x), height * y);
      else context.lineTo(width * (0.5 + x), height * y);
    }

    for (let row = 0; row <= 16; row += 1) {
      for (let sample = 0; sample <= 32; sample += 1) plot(sample / 32, row / 16, sample === 0);
    }

    for (let column = 0; column <= 24; column += 1) {
      for (let sample = 0; sample <= 24; sample += 1) plot(column / 24, sample / 24, sample === 0);
    }
  }

  function draw(grid, time) {
    const { context, width, height, color, shape } = grid;
    if (!width || !height) return;

    context.clearRect(0, 0, width, height);
    const light = context.createLinearGradient(0, height * 0.15, 0, height);
    light.addColorStop(0, "transparent");
    light.addColorStop(0.45, color);
    light.addColorStop(1, color);
    context.strokeStyle = light;
    context.globalAlpha = shape === "tunnel" ? 0.29 : 0.43;
    context.lineWidth = 0.9;
    context.beginPath();
    if (shape === "tunnel") drawTunnel(context, width, height, time);
    else drawSurface(context, width, height, time, shape);
    context.stroke();
  }

  function resize(stage, grid) {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    grid.canvas.width = Math.round(width * dpr);
    grid.canvas.height = Math.round(height * dpr);
    grid.width = width;
    grid.height = height;
    grid.context.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(grid, 0);
  }

  function render(now) {
    frame = 0;
    if (now - lastDraw >= 1000 / 30) {
      visible.forEach((stage) => draw(grids.get(stage), now / 1000));
      lastDraw = now;
    }
    syncAnimation();
  }

  function syncAnimation() {
    if (motion.matches || document.hidden || !visible.size) {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    } else if (!frame) {
      frame = requestAnimationFrame(render);
    }
  }

  function resetTilt(stage) {
    stage.classList.remove("is-tilting");
    stage.style.removeProperty("--scene-pitch");
    stage.style.removeProperty("--scene-yaw");
  }

  for (const stage of stages) {
    const canvas = stage.querySelector(".project-grid");
    const context = canvas.getContext("2d");
    if (context) {
      grids.set(stage, {
        canvas,
        context,
        color: getComputedStyle(stage).getPropertyValue("--scene-color").trim(),
        shape: stage.dataset.scene
      });
    }

    stage.addEventListener("pointermove", (event) => {
      if (motion.matches || !finePointer.matches || event.pointerType !== "mouse") return;
      const bounds = stage.getBoundingClientRect();
      const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
      const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
      stage.classList.add("is-tilting");
      stage.style.setProperty("--scene-pitch", `${(0.5 - y) * 18}deg`);
      stage.style.setProperty("--scene-yaw", `${(x - 0.5) * 22}deg`);
    }, { passive: true });

    stage.addEventListener("pointerleave", () => resetTilt(stage));
    stage.addEventListener("pointercancel", () => resetTilt(stage));
  }

  grids.forEach((grid, stage) => resize(stage, grid));
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver((entries) => {
      entries.forEach(({ target }) => resize(target, grids.get(target)));
    });
    grids.forEach((grid, stage) => observer.observe(stage));
  } else {
    window.addEventListener("resize", () => grids.forEach((grid, stage) => resize(stage, grid)), { passive: true });
  }

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) {
          target.classList.add("is-in-view");
          if (grids.has(target)) visible.add(target);
        } else {
          visible.delete(target);
        }
      }
      syncAnimation();
    }, { threshold: 0.15 });
    stages.forEach((stage) => observer.observe(stage));
  }

  document.addEventListener("visibilitychange", syncAnimation);
  motion.addEventListener("change", () => {
    if (motion.matches) {
      stages.forEach(resetTilt);
      visible.forEach((stage) => draw(grids.get(stage), 0));
    }
    syncAnimation();
  });
})();
