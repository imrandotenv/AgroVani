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
  uniform float u_tilt;
  uniform float u_explore;
  uniform vec2 u_mouse;
  uniform vec2 u_res;
  uniform float u_density;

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
      p = rot * p * 2.04;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 uv = (v_uv - 0.5) * aspect;

    // 3D perspective tilt + subtle mouse parallax + zoom in 3D explore mode
    float tilt = clamp(u_tilt * 0.6 + u_explore * 0.72, 0.0, 1.25);
    float persp = 1.0 / (1.0 + (uv.y + 0.5) * tilt * 0.58);
    float zoom = mix(2.6, 2.05, u_explore);
    vec2 tiltedUv = vec2(uv.x * persp, (uv.y - tilt * 0.1) * persp);

    vec2 p = tiltedUv * zoom + u_mouse * 0.22 + vec2(u_time * 0.03, u_tilt * 0.24);
    float h = fbm(p);

    // Slope shading for 3D relief depth
    float hx = fbm(p + vec2(0.022, 0.0));
    float hy = fbm(p + vec2(0.0, 0.022));
    float relief = clamp((hx - h) * 10.0 + (hy - h) * 7.5, -0.22, 0.22) * (0.55 + tilt * 0.8);

    // Daylight West Bengal Satellite Topographic Shader Palette
    vec3 canvasBg   = vec3(0.9608, 0.9686, 0.9608); // #F5F7F5
    vec3 canalTeal  = vec3(0.6235, 0.8275, 0.8784); // #9FD3E0
    vec3 paddyLight = vec3(0.4353, 0.7255, 0.5608); // #6FB98F
    vec3 paddyDeep  = vec3(0.1804, 0.4902, 0.3294); // #2E7D54
    vec3 soilBeige  = vec3(0.8471, 0.7451, 0.5882); // #D8BE96
    vec3 isoEmerald = vec3(0.0235, 0.3725, 0.2745); // #065F46

    vec3 col = mix(canalTeal, paddyLight, smoothstep(0.22, 0.44, h));
    col = mix(col, paddyDeep, smoothstep(0.44, 0.66, h));
    col = mix(col, soilBeige, smoothstep(0.66, 0.86, h));
    col += relief * 0.42;

    // Stippled point-cloud texture scaled by grid density (N=120 mobile, N=260 desktop)
    vec2 cell = fract(v_uv * u_density * 0.48) - 0.5;
    float dotDist = length(cell);
    float stipple = 1.0 - smoothstep(0.12, 0.28, dotDist);
    col = mix(col, isoEmerald, stipple * (0.075 + u_explore * 0.08));

    // Crisp emerald topographic contour iso-lines + bolder index contour every 5th band
    float levels = 15.0;
    float scaled = h * levels;
    float bandIdx = floor(scaled);
    float distToLine = abs(fract(scaled - 0.5) - 0.5);
    float isIndex = step(4.5, mod(bandIdx, 5.0));
    float lineWidth = mix(0.045, 0.075, isIndex);
    float lineMask = 1.0 - smoothstep(0.0, lineWidth, distToLine);
    float lineAlpha = mix(0.34, 0.58, isIndex) * mix(0.85, 1.15, u_explore);
    col = mix(col, isoEmerald, lineMask * clamp(lineAlpha, 0.0, 0.75));

    // Subtle irrigation grid lines
    vec2 gridUv = abs(fract(tiltedUv * 5.5 - 0.5) - 0.5);
    float gridLine = 1.0 - smoothstep(0.0, 0.022, min(gridUv.x, gridUv.y));
    col = mix(col, isoEmerald, gridLine * 0.09);

    // Graceful edge fade into #F5F7F5 while keeping terrain clearly visible
    float edgeFade = smoothstep(0.0, 0.14, v_uv.y) * smoothstep(1.0, 0.84, v_uv.y) *
                     smoothstep(0.0, 0.08, v_uv.x) * smoothstep(1.0, 0.92, v_uv.x);
    float intensity = mix(0.68, 0.95, u_explore);
    col = mix(canvasBg, col, edgeFade * intensity);

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface TerrainCanvasProps {
  explore3d?: boolean;
}

export function TerrainCanvas({ explore3d = false }: TerrainCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const exploreRef = useRef(explore3d);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    exploreRef.current = explore3d;
  }, [explore3d]);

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
    const uTilt = gl.getUniformLocation(program, "u_tilt");
    const uExplore = gl.getUniformLocation(program, "u_explore");
    const uMouse = gl.getUniformLocation(program, "u_mouse");
    const uRes = gl.getUniformLocation(program, "u_res");
    const uDensity = gl.getUniformLocation(program, "u_density");

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let isVisibleInViewport = true;
    let isTabVisible = !document.hidden;
    let rafId = 0;
    let tiltFactor = 0;
    let mouseX = 0;
    let mouseY = 0;
    let exploreSmooth = exploreRef.current ? 1 : 0;
    let gridN = window.innerWidth < 768 ? 120 : 260;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      gridN = window.innerWidth < 768 ? 120 : 260;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();

    const drawFrame = (timeMs: number) => {
      const targetExplore = exploreRef.current ? 1 : 0;
      exploreSmooth += (targetExplore - exploreSmooth) * 0.12;

      gl.uniform1f(uTime, reducedMotion ? 0 : timeMs * 0.001);
      gl.uniform1f(uTilt, tiltFactor);
      gl.uniform1f(uExplore, exploreSmooth);
      gl.uniform2f(uMouse, mouseX, mouseY);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uDensity, gridN);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const tick = (now: number) => {
      if (!isVisibleInViewport || !isTabVisible || reducedMotion) return;
      drawFrame(now);
      rafId = requestAnimationFrame(tick);
    };

    drawFrame(0);
    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    const onScroll = () => {
      tiltFactor = Math.min(1.5, window.scrollY / 600);
      if (reducedMotion) {
        drawFrame(0);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 0.6;
      mouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * -0.6;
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
      { threshold: 0.02 }
    );
    observer.observe(container);

    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("mousemove", onMouseMove);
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
        /* Animated SVG Topographic Contour Fallback */
        <svg
          viewBox="0 0 1200 650"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <defs>
            <linearGradient id="fallbackTopoBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#F5F7F5" />
              <stop offset="50%" stopColor="#DDECE2" />
              <stop offset="100%" stopColor="#CBE4EC" />
            </linearGradient>
          </defs>
          <rect width="1200" height="650" fill="url(#fallbackTopoBg)" />
          <g fill="none" stroke="#065F46">
            <path d="M-40 130 Q 260 65, 560 155 T 1240 115" strokeOpacity="0.45" strokeWidth="1.8" />
            <path d="M-40 175 Q 270 105, 570 195 T 1240 155" strokeOpacity="0.25" strokeWidth="1.0" />
            <path d="M-40 220 Q 280 150, 580 240 T 1240 200" strokeOpacity="0.25" strokeWidth="1.0" />
            <path d="M-40 265 Q 290 195, 590 285 T 1240 245" strokeOpacity="0.25" strokeWidth="1.0" />
            <path d="M-40 315 Q 310 240, 610 330 T 1240 290" strokeOpacity="0.45" strokeWidth="1.8" />
            <path d="M-40 365 Q 330 285, 630 375 T 1240 335" strokeOpacity="0.25" strokeWidth="1.0" />
            <path d="M-40 415 Q 350 335, 650 420 T 1240 385" strokeOpacity="0.25" strokeWidth="1.0" />
            <path d="M-40 470 Q 370 390, 670 470 T 1240 440" strokeOpacity="0.45" strokeWidth="1.8" />
          </g>
        </svg>
      )}
    </div>
  );
}
