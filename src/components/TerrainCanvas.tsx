"use client";

import React, { useEffect, useRef, useState } from "react";

const VERTEX_SHADER_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER_SRC = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform float u_scroll;
  uniform vec2 u_res;
  uniform float u_density;

  // Lightweight 2D value noise
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 uv = (v_uv - 0.5) * aspect;

    // Gentle scroll tilt & slow drift
    vec2 p = uv * (2.6 + u_density * 0.001) + vec2(u_time * 0.03, u_scroll * 0.35);
    float h = fbm(p);

    // Light-mode alabaster -> sage agricultural bands -> subtle canal tint
    vec3 alabaster = vec3(0.9686, 0.9765, 0.9725); // #F7F9F8
    vec3 sageLight = vec3(0.8902, 0.9373, 0.9059); // #E3EFE7
    vec3 sageMid   = vec3(0.7804, 0.8784, 0.8157); // #C7E0D0
    vec3 canalTint = vec3(0.8471, 0.9333, 0.9608); // #D8EEF5
    vec3 emeraldLine = vec3(0.0157, 0.4706, 0.3412); // #047857

    vec3 baseCol = mix(alabaster, sageLight, smoothstep(0.28, 0.58, h));
    baseCol = mix(baseCol, sageMid, smoothstep(0.58, 0.84, h));
    baseCol = mix(baseCol, canalTint, smoothstep(0.32, 0.16, h) * 0.55);

    // Crisp hairline topographic iso-lines
    float levels = 11.0;
    float scaled = h * levels;
    float distToLine = abs(fract(scaled - 0.5) - 0.5);
    float lineMask = 1.0 - smoothstep(0.0, 0.045, distToLine);
    float lineOpacity = mix(0.16, 0.30, smoothstep(0.35, 0.8, h));
    vec3 col = mix(baseCol, emeraldLine, lineMask * lineOpacity);

    // Soft top & bottom fade into #F7F9F8 so hero typography stays WCAG AA crisp
    float edgeFade = smoothstep(0.0, 0.24, v_uv.y) * smoothstep(1.0, 0.72, v_uv.y);
    float leftReadability = smoothstep(0.05, 0.62, v_uv.x);
    col = mix(alabaster, col, edgeFade * mix(0.45, 0.95, leftReadability));

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function TerrainCanvas() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl =
      canvas.getContext("webgl", { alpha: false, antialias: false }) ||
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);

    if (!gl) {
      const id = requestAnimationFrame(() => setWebglFailed(true));
      return () => cancelAnimationFrame(id);
    }

    const compileShader = (type: number, src: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC);
    if (!vs || !fs) {
      const id = requestAnimationFrame(() => setWebglFailed(true));
      return () => cancelAnimationFrame(id);
    }

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      const id = requestAnimationFrame(() => setWebglFailed(true));
      return () => cancelAnimationFrame(id);
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "u_time");
    const uScroll = gl.getUniformLocation(program, "u_scroll");
    const uRes = gl.getUniformLocation(program, "u_res");
    const uDensity = gl.getUniformLocation(program, "u_density");

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let isVisibleInViewport = true;
    let isTabVisible = !document.hidden;
    let rafId = 0;
    let scrollFactor = 0;
    let gridN = window.innerWidth < 768 ? 100 : 240;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      gridN = window.innerWidth < 768 ? 100 : 240;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();

    const drawFrame = (timeMs: number) => {
      gl.uniform1f(uTime, reducedMotion ? 0 : timeMs * 0.001);
      gl.uniform1f(uScroll, scrollFactor);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uDensity, gridN);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const tick = (now: number) => {
      if (!isVisibleInViewport || !isTabVisible || reducedMotion) return;
      drawFrame(now);
      rafId = requestAnimationFrame(tick);
    };

    // Draw initial frame immediately
    drawFrame(0);
    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    const onScroll = () => {
      scrollFactor = Math.min(1.5, window.scrollY / 800);
      if (reducedMotion) {
        drawFrame(0);
      }
    };

    const onVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && isVisibleInViewport && !reducedMotion) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisibleInViewport = Boolean(entries[0]?.isIntersecting);
        if (isVisibleInViewport && isTabVisible && !reducedMotion) {
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(tick);
        } else {
          cancelAnimationFrame(rafId);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {!webglFailed ? (
        <canvas ref={canvasRef} className="h-full w-full block" />
      ) : (
        /* Static SVG Topographic Contour Fallback */
        <svg
          viewBox="0 0 1200 600"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full opacity-60"
        >
          <rect width="1200" height="600" fill="#F7F9F8" />
          <g fill="none" stroke="#047857" strokeOpacity="0.2" strokeWidth="1.2">
            <path d="M-50 180 Q 260 110, 560 200 T 1250 160" />
            <path d="M-50 230 Q 280 155, 580 245 T 1250 205" />
            <path d="M-50 280 Q 300 200, 600 290 T 1250 250" />
            <path d="M-50 330 Q 320 250, 620 335 T 1250 295" />
            <path d="M-50 385 Q 340 300, 640 385 T 1250 345" />
            <path d="M-50 440 Q 360 355, 660 435 T 1250 400" />
          </g>
        </svg>
      )}
      {/* Bottom fade into #F7F9F8 */}
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#F7F9F8] to-transparent" />
    </div>
  );
}
