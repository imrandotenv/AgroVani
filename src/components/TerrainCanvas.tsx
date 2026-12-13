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
  #ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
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
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  vec2 projectUv(vec2 uvCoord) {
    vec2 aspect = vec2(u_res.x / max(1.0, u_res.y), 1.0);
    vec2 uv = (uvCoord - 0.5) * aspect;

    // Smooth scroll-to-3D perspective tilt + gentle pointer parallax + 3D explore relief zoom
    float tilt = clamp(u_tilt * 0.58 + u_explore * 0.78, 0.0, 1.3);
    float persp = 1.0 / (1.0 + (uv.y + 0.5) * tilt * 0.52);
    float zoom = mix(2.35, 1.92, u_explore);
    vec2 tiltedUv = vec2(uv.x * persp, (uv.y - tilt * 0.08) * persp);

    return tiltedUv * zoom + u_mouse * 0.16 + vec2(u_time * 0.016, u_tilt * 0.22);
  }

  void main() {
    vec2 px = vec2(1.0 / max(1.0, u_res.x), 1.0 / max(1.0, u_res.y));
    vec2 p = projectUv(v_uv);
    float h = fbm(p);
    float hx = fbm(projectUv(v_uv + vec2(px.x, 0.0)));
    float hy = fbm(projectUv(v_uv + vec2(0.0, px.y)));

    // Warm Botanical Daylight Palette on Alabaster #F4F2EF
    vec3 canvasBg  = vec3(0.9569, 0.9490, 0.9373); // #F4F2EF
    vec3 ridgeTint = vec3(0.9216, 0.9490, 0.9059); // #EBF2E7 pale botanical ridge tint
    vec3 lineHair  = vec3(0.2000, 0.3765, 0.1294); // #336021
    vec3 lineIndex = vec3(0.1529, 0.2941, 0.0941); // #274B18

    // Subtle botanical elevation tint ONLY on ridges so headline stays WCAG AAA razor-sharp
    float ridgeMask = smoothstep(0.56, 0.78, h);
    float slope = clamp((hx - h) * 140.0 + (hy - h) * 100.0, -0.14, 0.14);
    vec3 col = mix(canvasBg, ridgeTint, ridgeMask * mix(0.65, 1.0, u_explore));
    col += ridgeMask * slope * mix(0.025, 0.12, u_explore);

    // Subtle survey coordinate micro-dots on ridges in 3D explore mode
    vec2 cell = fract(v_uv * u_density * 0.42) - 0.5;
    float dotDist = length(cell);
    float stipple = 1.0 - smoothstep(0.08, 0.18, dotDist);
    col = mix(col, lineHair, stipple * ridgeMask * u_explore * 0.08);

    // Razor-sharp constant-pixel-width contour iso-lines + bolder every-5th index contour
    float levels = 18.0;
    float scaled = h * levels;
    float nearestBand = floor(scaled + 0.5);
    float bandMod = mod(nearestBand, 5.0);
    float isIndex = clamp(step(bandMod, 0.5) + step(4.5, bandMod), 0.0, 1.0);

    float distToLine = abs(fract(scaled - 0.5) - 0.5);
    float gradPerPx = length(vec2(hx - h, hy - h)) * levels;
    float distPx = distToLine / max(gradPerPx, 0.00025);

    float halfWidth = mix(0.55, 0.95, isIndex);
    float lineMask = (1.0 - smoothstep(halfWidth - 0.45, halfWidth + 0.45, distPx)) *
                     smoothstep(0.0002, 0.0014, gradPerPx);

    // Hairlines: #336021 @ 0.15 opacity; Every-5th index contours: #274B18 @ 0.28 opacity
    float baseAlpha = mix(0.15, 0.28, isIndex);
    float lineAlpha = baseAlpha * mix(1.0, 1.38, u_explore);
    vec3 contourCol = mix(lineHair, lineIndex, isIndex);

    // Clean vertical border fade into #F4F2EF
    float edgeFade = smoothstep(0.0, 0.07, v_uv.y) * smoothstep(1.0, 0.93, v_uv.y);
    col = mix(col, contourCol, lineMask * clamp(lineAlpha, 0.0, 0.48) * edgeFade);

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
  const redrawRef = useRef<(() => void) | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    exploreRef.current = explore3d;
    redrawRef.current?.();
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
    let tiltFactor = Math.min(1.5, window.scrollY / 600);
    let mouseX = 0;
    let mouseY = 0;
    let exploreSmooth = exploreRef.current ? 1 : 0;
    let gridN = window.innerWidth < 768 ? 120 : 260;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      gridN = window.innerWidth < 768 ? 120 : 260;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    resize();

    const drawFrame = (timeMs: number) => {
      const targetExplore = exploreRef.current ? 1 : 0;
      exploreSmooth += (targetExplore - exploreSmooth) * (reducedMotion ? 1 : 0.12);

      gl.uniform1f(uTime, reducedMotion ? 0 : timeMs * 0.001);
      gl.uniform1f(uTilt, tiltFactor);
      gl.uniform1f(uExplore, exploreSmooth);
      gl.uniform2f(uMouse, mouseX, mouseY);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uDensity, gridN);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    redrawRef.current = () => {
      if (reducedMotion) {
        drawFrame(0);
      }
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
      redrawRef.current = null;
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
        /* Crisp CONTOUR SVG Topographic Fallback */
        <svg
          viewBox="0 0 1200 650"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id="fallbackRidgeGlow" cx="68%" cy="42%" r="48%">
              <stop offset="0%" stopColor="#EBF2E7" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#F4F2EF" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1200" height="650" fill="#F4F2EF" />
          <rect width="1200" height="650" fill="url(#fallbackRidgeGlow)" />
          <g fill="none">
            <path d="M-40 130 Q 260 65, 560 155 T 1240 115" stroke="#274B18" strokeOpacity="0.28" strokeWidth="1.6" />
            <path d="M-40 175 Q 270 105, 570 195 T 1240 155" stroke="#336021" strokeOpacity="0.15" strokeWidth="1.0" />
            <path d="M-40 220 Q 280 150, 580 240 T 1240 200" stroke="#336021" strokeOpacity="0.15" strokeWidth="1.0" />
            <path d="M-40 265 Q 290 195, 590 285 T 1240 245" stroke="#336021" strokeOpacity="0.15" strokeWidth="1.0" />
            <path d="M-40 315 Q 310 240, 610 330 T 1240 290" stroke="#336021" strokeOpacity="0.15" strokeWidth="1.0" />
            <path d="M-40 365 Q 330 285, 630 375 T 1240 335" stroke="#274B18" strokeOpacity="0.28" strokeWidth="1.6" />
            <path d="M-40 415 Q 350 335, 650 420 T 1240 385" stroke="#336021" strokeOpacity="0.15" strokeWidth="1.0" />
            <path d="M-40 470 Q 370 390, 670 470 T 1240 440" stroke="#336021" strokeOpacity="0.15" strokeWidth="1.0" />
          </g>
        </svg>
      )}
    </div>
  );
}
