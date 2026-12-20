"use client";

import { useEffect, useRef } from "react";

const vertexShader = `
attribute vec3 position;
attribute vec3 normal;
attribute vec3 color;
uniform vec3 uScale;
uniform vec3 uOffset;
uniform vec2 uTurn;
uniform float uSpin;
uniform vec3 uTint;
varying vec3 vColor;
varying float vLight;
void main() {
  vec3 p = position * uScale;
  float cx = cos(uTurn.y), sx = sin(uTurn.y);
  float cy = cos(uTurn.x + uSpin), sy = sin(uTurn.x + uSpin);
  p = vec3(p.x, p.y * cx - p.z * sx, p.y * sx + p.z * cx);
  p = vec3(p.x * cy + p.z * sy, p.y, -p.x * sy + p.z * cy);
  p += uOffset;
  float depth = 1.0 + (p.z + 4.0) * 0.075;
  gl_Position = vec4(p.x * 0.66 / depth, p.y * 0.66 / depth, (p.z - 2.0) * 0.12, 1.0);
  vec3 n = vec3(normal.x * cy + normal.z * sy, normal.y, -normal.x * sy + normal.z * cy);
  vLight = 0.48 + 0.52 * max(dot(normalize(n), normalize(vec3(-0.4, 0.8, 1.0))), 0.0);
  vColor = color * uTint;
}`;

const fragmentShader = `
precision mediump float;
varying vec3 vColor;
varying float vLight;
void main() {
  gl_FragColor = vec4(vColor * vLight, 1.0);
}`;

function createCube() {
  const faces = [
    { n:[0,0,1], c:[0.39,0.30,0.18], v:[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]] },
    { n:[0,0,-1], c:[0.16,0.19,0.16], v:[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]] },
    { n:[1,0,0], c:[0.78,0.70,0.53], v:[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]] },
    { n:[-1,0,0], c:[0.20,0.24,0.19], v:[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]] },
    { n:[0,1,0], c:[0.72,0.65,0.49], v:[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]] },
    { n:[0,-1,0], c:[0.62,0.54,0.39], v:[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]] }
  ];
  const p = [], n = [], c = [];
  for (const f of faces) {
    const order = [0,1,2,0,2,3];
    for (const i of order) {
      p.push(...f.v[i]); n.push(...f.n); c.push(...f.c);
    }
  }
  // Fine embossed frame details make the front face read as a bound volume.
  const detailColor=[0.88,0.72,0.43];
  const quad=(x1:number,y1:number,x2:number,y2:number,z:number)=>{
    const verts=[[x1,y1,z],[x2,y1,z],[x2,y2,z],[x1,y2,z]];
    for(const i of [0,1,2,0,2,3]){p.push(...verts[i]);n.push(0,0,1);c.push(...detailColor);}
  };
  quad(-0.78,0.82,0.78,0.85,1.012);
  quad(-0.78,-0.85,0.78,-0.82,1.012);
  quad(-0.78,-0.82,-0.75,0.82,1.012);
  quad(0.75,-0.82,0.78,0.82,1.012);
  quad(-0.28,0.48,0.28,0.50,1.014);
  quad(-0.18,-0.52,0.18,-0.50,1.014);
  return { p:new Float32Array(p), n:new Float32Array(n), c:new Float32Array(c) };
}

export default function ThreeDBookScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x:0, y:0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha:true, antialias:true, powerPreference:"high-performance" });
    if (!gl) return;
    const compile = (type:number, source:string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source); gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) { gl.deleteShader(shader); return null; }
      return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, vertexShader), fs = compile(gl.FRAGMENT_SHADER, fragmentShader);
    if (!vs || !fs) return;
    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const cube = createCube();
    const bind = (name:string, data:Float32Array, size:number) => {
      const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
    };
    bind("position", cube.p, 3); bind("normal", cube.n, 3); bind("color", cube.c, 3);
    const uniforms = {
      scale:gl.getUniformLocation(program,"uScale"),
      offset:gl.getUniformLocation(program,"uOffset"),
      turn:gl.getUniformLocation(program,"uTurn"),
      spin:gl.getUniformLocation(program,"uSpin"),
      tint:gl.getUniformLocation(program,"uTint")
    };
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    const books = [
      { at:[-1.05,-0.02,-0.15], size:[0.72,1.02,0.13], turn:-0.28, spin:0.05, tint:[0.82,1.02,0.76] },
      { at:[0.02,0.18,0.22], size:[0.78,1.16,0.15], turn:0.22, spin:-0.04, tint:[1.22,1.05,0.78] },
      { at:[1.06,-0.08,-0.12], size:[0.70,0.98,0.13], turn:0.48, spin:0.08, tint:[0.78,0.88,1.2] }
    ];
    let raf = 0, visible = !document.hidden;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const resize = () => {
      const rect = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.7);
      canvas.width = Math.max(1,Math.floor(rect.width*dpr)); canvas.height = Math.max(1,Math.floor(rect.height*dpr));
      gl.viewport(0,0,canvas.width,canvas.height);
    };
    const observer = new ResizeObserver(resize); observer.observe(canvas); resize();
    const render = (time:number) => {
      const t = reduced ? 0 : time * 0.00035;
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(uniforms.turn, pointerRef.current.x * 0.32, pointerRef.current.y * 0.2);
      books.forEach((book,i) => {
        const bob = reduced ? 0 : Math.sin(t*2+i*1.8)*0.055;
        gl.uniform3f(uniforms.scale,book.size[0],book.size[1],book.size[2]);
        gl.uniform3f(uniforms.offset,book.at[0],book.at[1]+bob,book.at[2]);
        gl.uniform1f(uniforms.spin,book.turn + (reduced ? 0 : Math.sin(t+i)*0.025));
        gl.uniform3f(uniforms.tint,book.tint[0],book.tint[1],book.tint[2]);
        gl.drawArrays(gl.TRIANGLES,0,cube.p.length/3);
      });
      if (!reduced && visible) raf = window.requestAnimationFrame(render);
    };
    const start = () => {
      if (!visible) return;
      if (reduced) render(0);
      else if (!raf) raf = window.requestAnimationFrame(render);
    };
    const onVisibility = () => {
      visible = !document.hidden;
      if (!visible) { cancelAnimationFrame(raf); raf = 0; }
      else start();
    };
    start();
    document.addEventListener("visibilitychange", onVisibility);
    const onMove = (event:PointerEvent) => {
      if (event.pointerType === "touch") return;
      const r = canvas.getBoundingClientRect();
      pointerRef.current = { x:((event.clientX-r.left)/r.width-.5)*2, y:((event.clientY-r.top)/r.height-.5)*2 };
    };
    const onLeave = () => { pointerRef.current = {x:0,y:0}; };
    canvas.addEventListener("pointermove",onMove); canvas.addEventListener("pointerleave",onLeave);
    return () => { cancelAnimationFrame(raf); document.removeEventListener("visibilitychange",onVisibility); observer.disconnect(); canvas.removeEventListener("pointermove",onMove); canvas.removeEventListener("pointerleave",onLeave); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs); };
  }, []);

  return (
    <div className="book-scene book-scene-webgl" role="img" aria-label="Original real-time 3D BookVerse sculpture with three floating books, real depth, lighting and pointer-responsive perspective">
      <div className="scene-halo" />
      <div className="webgl-book-label webgl-label-left">IDEAS / CULTURE</div>
      <canvas ref={canvasRef} className="bookverse-webgl-canvas" />
      <div className="webgl-book-label webgl-label-right">BOOKVERSE ORIGINALS</div>
      <div className="scene-floor" />
      <div className="scene-caption"><span>THE LIBRARY, REIMAGINED</span><span>REAL-TIME 3D / VOL. 001</span></div>
    </div>
  );
}
