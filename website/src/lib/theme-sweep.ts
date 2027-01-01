/**
 * WebGL2 Luminous Light-Band Appearance Sweep Transition.
 * Inspired by ui.nsh.dev's appearance switch: projects a soft refractive light band + radial ripple
 * tinted with the active Lucent hue across the viewport when switching Light/Dark appearance,
 * flipping the underlying theme right behind the luminous crest.
 * Falls back cleanly and instantaneously when WebGL2 is unavailable or `prefers-reduced-motion` is set.
 */

const VERT = `#version 300 es
in vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uSize;
uniform vec2 uOrigin;
uniform float uProgress;
uniform vec3 uPrimary;
uniform vec3 uAccent;
uniform float uToDark;
out vec4 outColor;

void main() {
  vec2 p = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  vec2 uv = p / uSize;

  // Parabolic luminous front descending from the trigger button
  float cx = (p.x - uOrigin.x) / max(uSize.x * 0.55, 1.0);
  float front = -0.18 + uProgress * 1.45;
  float distToBand = (uv.y - front) + 0.11 * cx * cx;

  // Bright core light band + soft trailing aurora veil
  float core = exp(-distToBand * distToBand * 62.0);
  float veil = exp(-distToBand * distToBand * 9.0) * 0.32;

  // Expanding ripple ring centered on the clicked appearance control
  float maxDim = max(uSize.x, uSize.y);
  float rDist = length(p - uOrigin) / maxDim;
  float rFront = uProgress * 1.25;
  float ring = exp(-pow((rDist - rFront) * 14.0, 2.0)) * (1.0 - uProgress) * 0.45;

  float envelope = sin(clamp(uProgress, 0.0, 1.0) * 3.14159265);
  float intensity = clamp((core + veil + ring) * envelope, 0.0, 0.92);

  vec3 tint = mix(uPrimary, uAccent, clamp(uv.x * 0.65 + uv.y * 0.35, 0.0, 1.0));
  vec3 highlight = mix(vec3(1.0), tint * 1.25, uToDark * 0.55);
  vec3 rgb = mix(tint, highlight, clamp(core * 1.2, 0.0, 1.0));

  outColor = vec4(rgb * intensity, intensity);
}`;

function parseHexToVec3(hex: string): [number, number, number] {
  const clean = hex.replace("#", "").trim();
  if (clean.length < 6) return [0.54, 0.46, 0.93];
  const n = Number.parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(n)) return [0.54, 0.46, 0.93];
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

let activeStop: (() => void) | null = null;

export function runAppearanceSweep(
  applyTheme: () => void,
  triggerEl: Element | null,
  toDark: boolean,
  primaryHex: string,
  secondaryHex: string,
) {
  activeStop?.();

  if (
    typeof window === "undefined" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    applyTheme();
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText =
    "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147483000;";

  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
  });

  if (!gl) {
    applyTheme();
    return;
  }

  const releaseGl = (
    programObj: WebGLProgram | null,
    vsObj: WebGLShader | null,
    fsObj: WebGLShader | null,
    bufObj: WebGLBuffer | null,
  ) => {
    try {
      if (bufObj) gl.deleteBuffer(bufObj);
      if (vsObj) gl.deleteShader(vsObj);
      if (fsObj) gl.deleteShader(fsObj);
      if (programObj) gl.deleteProgram(programObj);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      // Ignore context loss errors.
    }
  };

  const program = gl.createProgram();
  if (!program) {
    releaseGl(null, null, null, null);
    applyTheme();
    return;
  }

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type);
    if (!s) return null;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) {
    releaseGl(program, vs, fs, null);
    applyTheme();
    return;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, "aPos");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    releaseGl(program, vs, fs, null);
    applyTheme();
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);

  const box = triggerEl?.getBoundingClientRect();
  const originX = box ? (box.left + box.width / 2) * dpr : canvas.width * 0.86;
  const originY = box ? (box.top + box.height / 2) * dpr : 28 * dpr;

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.useProgram(program);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.viewport(0, 0, canvas.width, canvas.height);

  const uSize = gl.getUniformLocation(program, "uSize");
  const uOrigin = gl.getUniformLocation(program, "uOrigin");
  const uProgress = gl.getUniformLocation(program, "uProgress");
  const uPrimary = gl.getUniformLocation(program, "uPrimary");
  const uAccent = gl.getUniformLocation(program, "uAccent");
  const uToDark = gl.getUniformLocation(program, "uToDark");

  const c1 = parseHexToVec3(primaryHex);
  const c2 = parseHexToVec3(secondaryHex);

  gl.uniform2f(uSize, canvas.width, canvas.height);
  gl.uniform2f(uOrigin, originX, originY);
  gl.uniform3f(uPrimary, c1[0], c1[1], c1[2]);
  gl.uniform3f(uAccent, c2[0], c2[1], c2[2]);
  gl.uniform1f(uToDark, toDark ? 1.0 : 0.0);

  document.body.appendChild(canvas);

  const DURATION = 640;
  const start = performance.now();
  let switched = false;
  let raf = 0;

  const finish = () => {
    cancelAnimationFrame(raf);
    if (!switched) {
      switched = true;
      applyTheme();
    }
    releaseGl(program, vs, fs, buf);
    canvas.remove();
    if (activeStop === finish) activeStop = null;
  };
  activeStop = finish;

  const tick = (now: number) => {
    const raw = Math.min(1, (now - start) / DURATION);
    const eased = 1 - Math.pow(1 - raw, 2.2);

    if (!switched && raw >= 0.28) {
      switched = true;
      applyTheme();
    }

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uProgress, eased);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (raw < 1) {
      raf = requestAnimationFrame(tick);
    } else {
      finish();
    }
  };

  raf = requestAnimationFrame(tick);
}
