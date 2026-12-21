document.addEventListener("DOMContentLoaded", () => {
  // 1. Live Oscilloscope Hero Canvas
  const homeSection = document.querySelector("section.home");
  if (homeSection) {
    const canvas = document.createElement("canvas");
    canvas.id = "ee-scope-canvas";
    homeSection.prepend(canvas);

    const ctx = canvas.getContext("2d");
    let width, height, phase = 0, mode = "sine", mouseAmp = 1;

    const resize = () => {
      width = canvas.width = homeSection.offsetWidth;
      height = canvas.height = homeSection.offsetHeight;
    };
    window.addEventListener("resize", resize);
    resize();

    homeSection.addEventListener("mousemove", (e) => {
      const rect = homeSection.getBoundingClientRect();
      const normY = (e.clientY - rect.top) / rect.height;
      mouseAmp = 0.6 + (1 - normY) * 0.9;
    });

    // Inject Waveform Controls under Hero Buttons
    const intro = homeSection.querySelector(".intro");
    if (intro) {
      const controls = document.createElement("div");
      controls.className = "scope-controls";
      controls.innerHTML = `
        <button type="button" class="scope-btn active" data-wave="sine">CH1: SINE (60Hz)</button>
        <button type="button" class="scope-btn" data-wave="pwm">CH2: PWM</button>
        <button type="button" class="scope-btn" data-wave="can">CAN-H / CAN-L</button>
      `;
      intro.appendChild(controls);

      controls.querySelectorAll(".scope-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          controls.querySelectorAll(".scope-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          mode = btn.dataset.wave;
        });
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      const midY = height * 0.52;
      const baseAmp = Math.min(height * 0.14, 95) * mouseAmp;

      // Primary Trace (Cyan)
      ctx.beginPath();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#38bdf8";

      for (let x = 0; x < width; x += 2) {
        const t = x * 0.014 + phase;
        let y = midY;

        if (mode === "sine") {
          y = midY + Math.sin(t) * baseAmp;
        } else if (mode === "pwm") {
          const duty = Math.sin(t * 0.5) > 0 ? 1 : -1;
          y = midY + duty * (baseAmp * 0.75);
        } else if (mode === "can") {
          const bit = Math.floor((x + phase * 40) / 28) % 5;
          const level = (bit === 1 || bit === 3) ? -1 : 0;
          y = midY + level * (baseAmp * 0.65);
        }

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Secondary Reference / Differential Trace (Emerald)
      ctx.beginPath();
      ctx.lineWidth = 1.3;
      ctx.strokeStyle = "rgba(16, 185, 129, 0.55)";

      for (let x = 0; x < width; x += 2) {
        const t = x * 0.014 + phase;
        let y = midY;

        if (mode === "sine") {
          y = midY + Math.cos(t * 0.5) * (baseAmp * 0.45);
        } else if (mode === "pwm") {
          y = midY + Math.sin(t) * (baseAmp * 0.35);
        } else if (mode === "can") {
          const bit = Math.floor((x + phase * 40) / 28) % 5;
          const level = (bit === 1 || bit === 3) ? 1 : 0;
          y = midY + level * (baseAmp * 0.65);
        }

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      phase += 0.035;
      requestAnimationFrame(draw);
    };
    draw();
  }

  // 2. Interactive Diagnostic Bench Simulator in Projects
  const firstProject = document.querySelector("#experience .col-md-6:last-child .timeline .timeline-container .content");
  if (firstProject) {
    const benchData = {
      can: {
        id: "ID: 0x18DAF110 | 500 kbps HS-CAN",
        metrics: "CAN-H: 2.85V | CAN-L: 2.15V | Bus Load: 34%",
        note: "Traced intermittent bus-off fault to chafed twisted-pair harness; restored 60Ω termination impedance."
      },
      maf: {
        id: "PID: 0x10 MAF Air Flow | Bank 1",
        metrics: "Idle: 3.42 g/s | IAT: 24°C | LTFT: +1.6%",
        note: "Isolated lean trim code via live OBD-II telemetry & intake pressure drop check; verified sensor voltage curve."
      },
      adas: {
        id: "MOD: 24GHz Blind-Spot Radar Retrofit",
        metrics: "Supply: 13.8V (IGN-Switched) | Current: 180mA",
        note: "Built custom fused relay harness, mounted bumper transceivers at 22° azimuth, and calibrated LED indicators."
      }
    };

    const bench = document.createElement("div");
    bench.className = "diag-bench";
    bench.innerHTML = `
      <div class="diag-header">
        <span>BENCH TELEMETRY // OBD-II &amp; HARNESS</span>
        <span class="diag-status"><span class="diag-dot"></span>LINK ACTIVE</span>
      </div>
      <div class="diag-tabs">
        <button type="button" class="diag-tab active" data-sys="can">HS-CAN Bus</button>
        <button type="button" class="diag-tab" data-sys="maf">MAF / Fuel Trim</button>
        <button type="button" class="diag-tab" data-sys="adas">ADAS Retrofit</button>
      </div>
      <div class="diag-readout" id="diag-readout"></div>
    `;
    firstProject.appendChild(bench);

    const readout = bench.querySelector("#diag-readout");
    const renderBench = (key) => {
      const d = benchData[key];
      readout.innerHTML = `
        <div><span class="hex">${d.id}</span></div>
        <div><span class="ok">${d.metrics}</span></div>
        <div style="margin-top:6px; color:#94a3b8;">&gt; ${d.note}</div>
      `;
    };
    renderBench("can");

    bench.querySelectorAll(".diag-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        bench.querySelectorAll(".diag-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        renderBench(tab.dataset.sys);
      });
    });
  }
});
EOF