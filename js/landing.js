(() => {
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const progressBar = document.getElementById('scrollProgress');
  const header = document.getElementById('siteHeader');
  const processSection = document.getElementById('how-it-works');
  const cursorLight = document.getElementById('cursorLight');

  let scrollQueued = false;

  function updateScrollState() {
    scrollQueued = false;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = clamp(window.scrollY / maxScroll, 0, 1);
    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 28);
    }
    if (processSection) {
      const rect = processSection.getBoundingClientRect();
      const travel = Math.max(1, rect.height * 0.72);
      const entered = window.innerHeight * 0.72 - rect.top;
      processSection.style.setProperty('--process-progress', clamp(entered / travel, 0, 1).toFixed(3));
    }
  }

  function queueScrollUpdate() {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(updateScrollState);
  }

  window.addEventListener('scroll', queueScrollUpdate, { passive: true });
  window.addEventListener('resize', queueScrollUpdate);
  updateScrollState();

  if (cursorLight && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
    window.addEventListener('pointermove', (event) => {
      root.style.setProperty('--pointer-x', `${event.clientX}px`);
      root.style.setProperty('--pointer-y', `${event.clientY}px`);
      cursorLight.style.opacity = '0.55';
    }, { passive: true });
    document.addEventListener('pointerleave', () => {
      cursorLight.style.opacity = '0';
    });
  }

  const revealItems = Array.from(document.querySelectorAll('[data-reveal]'));

  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const navLinks = Array.from(document.querySelectorAll('.landing-nav a[href^="#"]'));

  if ('IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => link.classList.toggle('is-active', link.getAttribute('href') === id));
      });
    }, { rootMargin: '-42% 0px -48% 0px' });

    navLinks.forEach((link) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) navObserver.observe(target);
    });
  }

  const scienceBoard = document.getElementById('scienceBoard');
  const wavePath = document.getElementById('wavePath');
  const intervalEls = [
    document.getElementById('intervalOne'),
    document.getElementById('intervalTwo'),
    document.getElementById('intervalThree'),
    document.getElementById('intervalFour')
  ];
  const modeButtons = Array.from(document.querySelectorAll('[data-wave-mode]'));

  const waveSets = {
    steady: { values: [118, 126, 121, 124], duration: '2.1s' },
    rushed: { values: [72, 61, 68, 59], duration: '0.9s' },
    irregular: { values: [88, 184, 104, 231], duration: '1.4s' }
  };

  function wavePoints(values) {
    const xs = [20, 150, 280, 410, 500];
    return xs.map((x, index) => {
      const value = values[Math.min(index, values.length - 1)];
      const y = clamp(178 - (value / 240) * 142, 24, 178);
      return `${x},${Math.round(y)}`;
    }).join(' ');
  }

  function setWaveMode(mode) {
    const next = waveSets[mode];
    if (!next || !scienceBoard || !wavePath) return;
    scienceBoard.dataset.mode = mode;
    scienceBoard.style.setProperty('--pulse-duration', next.duration);
    wavePath.setAttribute('points', wavePoints(next.values));
    intervalEls.forEach((el, index) => {
      if (el) el.textContent = `${next.values[index]} ms`;
    });
    modeButtons.forEach((button) => {
      const active = button.dataset.waveMode === mode;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });
  }

  modeButtons.forEach((button) => {
    button.addEventListener('click', () => setWaveMode(button.dataset.waveMode));
  });
  setWaveMode('steady');

  if (!reduceMotion) {
    document.querySelectorAll('.magnetic').forEach((element) => {
      element.addEventListener('pointermove', (event) => {
        const rect = element.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        element.style.setProperty('--mx', `${(x * 0.08).toFixed(2)}px`);
        element.style.setProperty('--my', `${(y * 0.12).toFixed(2)}px`);
      }, { passive: true });
      element.addEventListener('pointerleave', () => {
        element.style.setProperty('--mx', '0px');
        element.style.setProperty('--my', '0px');
      });
    });
  }

  const canvas = document.getElementById('signalCanvas');
  const stage = document.getElementById('signalStage');

  if (canvas && stage) {
    const ctx = canvas.getContext('2d');

    if (ctx) {
      let width = 0;
      let height = 0;
      let ratio = 1;
      let rafId = 0;
      let running = false;
      let visible = true;
      let pointerX = 0.5;
      let pointerY = 0.5;

      function resizeCanvas() {
        const rect = canvas.getBoundingClientRect();
        ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = Math.max(1, rect.width);
        height = Math.max(1, rect.height);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        drawFrame(performance.now());
      }

      function lineGrid(time) {
        ctx.strokeStyle = 'rgba(255,255,255,0.055)';
        ctx.lineWidth = 1;
        const step = Math.max(38, width / 13);
        for (let x = 0; x <= width; x += step) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, height);
          ctx.stroke();
        }
        for (let y = 0; y <= height; y += step) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        const scanY = ((time * 0.035) % (height + 160)) - 80;
        const gradient = ctx.createLinearGradient(0, scanY - 30, 0, scanY + 30);
        gradient.addColorStop(0, 'rgba(47,124,255,0)');
        gradient.addColorStop(0.5, 'rgba(47,124,255,0.16)');
        gradient.addColorStop(1, 'rgba(47,124,255,0)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, scanY - 30, width, 60);
      }

      function signalY(x, time) {
        const nx = x / width;
        const base = height * (0.38 + pointerY * 0.04);
        const primary = Math.sin(nx * Math.PI * 8 + time * 0.0012) * height * 0.07;
        const secondary = Math.sin(nx * Math.PI * 21 - time * 0.0021) * height * 0.022;
        const pointerPull = Math.exp(-Math.pow((nx - pointerX) * 5, 2)) * (pointerY - 0.5) * height * 0.08;
        return base + primary + secondary + pointerPull;
      }

      function drawSignal(time) {
        ctx.beginPath();
        for (let x = 0; x <= width; x += 3) {
          const y = signalY(x, time);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = 'rgba(47,124,255,0.65)';
        ctx.lineWidth = 12;
        ctx.globalAlpha = 0.28;
        ctx.stroke();
        ctx.globalAlpha = 1;

        ctx.beginPath();
        for (let x = 0; x <= width; x += 3) {
          const y = signalY(x, time) - 3;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#ffe500';
        ctx.lineWidth = 2.4;
        ctx.stroke();

        const markerCount = 7;
        for (let i = 0; i < markerCount; i += 1) {
          const x = width * (0.08 + i * 0.14);
          const y = signalY(x, time);
          ctx.fillStyle = i % 3 === 0 ? '#ff2f3a' : '#2f7cff';
          ctx.fillRect(x - 2, y - 2, 4, 4);
          ctx.strokeStyle = 'rgba(255,255,255,0.1)';
          ctx.beginPath();
          ctx.moveTo(x, y + 10);
          ctx.lineTo(x, height * 0.78);
          ctx.stroke();
        }

        const pulseX = ((time * 0.075) % (width + 80)) - 40;
        const pulseY = signalY(clamp(pulseX, 0, width), time);
        ctx.fillStyle = '#ffe500';
        ctx.fillRect(pulseX - 3, pulseY - 3, 6, 6);
        ctx.strokeStyle = 'rgba(255,229,0,0.35)';
        ctx.beginPath();
        ctx.moveTo(pulseX, 0);
        ctx.lineTo(pulseX, height);
        ctx.stroke();
      }

      function drawBars(time) {
        const barTop = height * 0.67;
        const count = 24;
        const gap = 3;
        const barWidth = Math.max(2, (width * 0.84) / count - gap);
        const startX = width * 0.08;
        for (let i = 0; i < count; i += 1) {
          const wave = Math.abs(Math.sin(i * 0.62 + time * 0.0016));
          const barHeight = height * (0.035 + wave * 0.12);
          ctx.fillStyle = i % 6 === 1 ? 'rgba(255,47,58,0.75)' : i % 3 === 0 ? 'rgba(255,229,0,0.72)' : 'rgba(47,124,255,0.58)';
          ctx.fillRect(startX + i * (barWidth + gap), barTop, barWidth, barHeight);
        }
      }

      function drawFrame(time) {
        if (!width || !height) return;
        ctx.clearRect(0, 0, width, height);
        lineGrid(time);
        drawSignal(time);
        drawBars(time);
      }

      function loop(time) {
        if (!running) return;
        drawFrame(time);
        rafId = window.requestAnimationFrame(loop);
      }

      function start() {
        if (reduceMotion || running || !visible || document.hidden) return;
        running = true;
        rafId = window.requestAnimationFrame(loop);
      }

      function stop() {
        running = false;
        if (rafId) window.cancelAnimationFrame(rafId);
        rafId = 0;
      }

      window.addEventListener('resize', resizeCanvas);

      window.addEventListener('pointermove', (event) => {
        pointerX = clamp(event.clientX / window.innerWidth, 0, 1);
        pointerY = clamp(event.clientY / window.innerHeight, 0, 1);
      }, { passive: true });

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
        else start();
      });

      if ('IntersectionObserver' in window) {
        const stageObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            visible = entry.isIntersecting;
            if (visible) start();
            else stop();
          });
        }, { threshold: 0.08 });
        stageObserver.observe(stage);
      }

      resizeCanvas();
      if (reduceMotion) drawFrame(0);
      else start();
    }
  }
})();
