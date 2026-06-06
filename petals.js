(function () {
  const canvas = document.createElement("canvas");
  canvas.id = "petalsCanvas";
  Object.assign(canvas.style, {
    position: "absolute",
    top: "0", left: "0",
    width: "800px", height: "600px",
    pointerEvents: "none",
    zIndex: "9",  // higher — just below modal (10)
    borderRadius: "16px",
  });
  document.querySelector(".app").appendChild(canvas);

  const ctx = canvas.getContext("2d");
  canvas.width = 800;
  canvas.height = 600;

  function drawPetal(x, y, size, angle, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = opacity;

    const g = ctx.createRadialGradient(0, -size * 0.2, 0, 0, 0, size);
    g.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    g.addColorStop(0.5, "rgba(255, 220, 225, 0.6)");
    g.addColorStop(1, "rgba(255, 180, 190, 0)");

    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.42, size, 0, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.shadowColor = "rgba(255, 255, 255, 0.8)";
    ctx.shadowBlur = 6;
    ctx.fill();
    ctx.restore();
  }

  function spawnPetal(randomY = false) {
    return {
      x: Math.random() * 800,
      y: randomY ? Math.random() * 600 : -20,
      size: 7 + Math.random() * 11,
      speedY: 0.5 + Math.random() * 0.8,
      speedX: (Math.random() - 0.5) * 0.5,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.03,
      opacity: 0.55 + Math.random() * 0.4,  // more visible
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.015 + Math.random() * 0.02,
    };
  }

  const petals = Array.from({ length: 22 }, () => spawnPetal(true));

  function animate() {
    ctx.clearRect(0, 0, 800, 600);
    petals.forEach((p, i) => {
      p.wobble += p.wobbleSpeed;
      p.x += p.speedX + Math.sin(p.wobble) * 0.6;
      p.y += p.speedY;
      p.angle += p.spin;
      drawPetal(p.x, p.y, p.size, p.angle, p.opacity);
      if (p.y > 620) petals[i] = spawnPetal(false);
    });
    requestAnimationFrame(animate);
  }

  animate();
})();