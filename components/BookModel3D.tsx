"use client";

import { useEffect, useRef, useState } from "react";

type Props = { title: string; coverUrl?: string | null; className?: string };

const vsSource = `
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec2 aUv;
attribute float aFront;
uniform vec2 uRotation;
varying vec2 vUv;
varying vec3 vNormal;
varying float vFront;
void main(){
  float cx=cos(uRotation.y), sx=sin(uRotation.y);
  float cy=cos(uRotation.x), sy=sin(uRotation.x);
  vec3 p=vec3(aPosition.x*cy+aPosition.z*sy,aPosition.y,-aPosition.x*sy+aPosition.z*cy);
  p=vec3(p.x,p.y*cx-p.z*sx,p.y*sx+p.z*cx);
  float perspective=2.65/(2.65-p.z);
  gl_Position=vec4(p.x*perspective*1.38,p.y*perspective*1.38,p.z*0.18,1.0);
  vUv=aUv;
  vNormal=vec3(aNormal.x*cy+aNormal.z*sy,aNormal.y,-aNormal.x*sy+aNormal.z*cy);
  vFront=aFront;
}`;
const fsSource = `
precision mediump float;
uniform sampler2D uCover;
uniform float uHasCover;
varying vec2 vUv;
varying vec3 vNormal;
varying float vFront;
void main(){
  vec3 light=normalize(vec3(-0.45,0.65,1.0));
  float shade=0.48+0.52*max(dot(normalize(vNormal),light),0.0);
  vec3 normal=normalize(vNormal);
  vec3 base=vec3(0.12,0.10,0.07);
  if(vFront>0.5){
    vec3 cover=uHasCover>0.5?texture2D(uCover,vUv).rgb:vec3(0.48,0.38,0.22);
    base=cover;
  } else if(normal.x>0.8 || normal.y>0.8 || normal.y< -0.8){
    float grain=step(0.86,fract(vUv.y*42.0));
    base=mix(vec3(0.79,0.72,0.57),vec3(0.93,0.87,0.73),grain*0.42);
  } else if(normal.x< -0.8){
    base=vec3(0.18,0.14,0.09);
  } else {
    base=vec3(0.23,0.18,0.11);
  }
  float rim=pow(1.0-max(dot(normal,light),0.0),3.0)*0.12;
  gl_FragColor=vec4(base*shade+vec3(0.10,0.075,0.035)*rim,1.0);
}`;

function geometry(){
  const p:number[]=[],n:number[]=[],uv:number[]=[],front:number[]=[];
  const faces=[
    {normal:[0,0,1],front:1,verts:[[-.72,-1,.12],[.72,-1,.12],[.72,1,.12],[-.72,1,.12]]},
    {normal:[0,0,-1],front:0,verts:[[.72,-1,-.12],[-.72,-1,-.12],[-.72,1,-.12],[.72,1,-.12]]},
    {normal:[1,0,0],front:0,verts:[[.72,-1,.12],[.72,-1,-.12],[.72,1,-.12],[.72,1,.12]]},
    {normal:[-1,0,0],front:0,verts:[[-.72,-1,-.12],[-.72,-1,.12],[-.72,1,.12],[-.72,1,-.12]]},
    {normal:[0,1,0],front:0,verts:[[-.72,1,.12],[.72,1,.12],[.72,1,-.12],[-.72,1,-.12]]},
    {normal:[0,-1,0],front:0,verts:[[-.72,-1,-.12],[.72,-1,-.12],[.72,-1,.12],[-.72,-1,.12]]}
  ];
  for(const f of faces){
    const order=[0,1,2,0,2,3],coords=[[0,1],[1,1],[1,0],[0,0]];
    for(const i of order){p.push(...f.verts[i]);n.push(...f.normal);uv.push(...coords[i]);front.push(f.front);}
  }
  return {p:new Float32Array(p),n:new Float32Array(n),uv:new Float32Array(uv),front:new Float32Array(front)};
}

export default function BookModel3D({title,coverUrl,className=""}:Props){
  const canvasRef=useRef<HTMLCanvasElement>(null);
  const [webglReady,setWebglReady]=useState(false);
  const pointer=useRef({x:-.22,y:.12});
  useEffect(()=>{
    const canvas=canvasRef.current;if(!canvas)return;
    setWebglReady(false);
    const gl=canvas.getContext("webgl",{alpha:true,antialias:true,powerPreference:"high-performance"});if(!gl)return;
    const context:WebGLRenderingContext=gl;
    const compile=(type:number,src:string)=>{const s=gl.createShader(type);if(!s)return null;gl.shaderSource(s,src);gl.compileShader(s);return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null;};
    const vs=compile(gl.VERTEX_SHADER,vsSource),fs=compile(gl.FRAGMENT_SHADER,fsSource);if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return;}
    const program=gl.createProgram();if(!program){gl.deleteShader(vs);gl.deleteShader(fs);return;}
    gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);return;}
    gl.useProgram(program);
    const g=geometry(),buffers:WebGLBuffer[]=[];
    const bind=(name:string,data:Float32Array,size:number)=>{const b=gl.createBuffer();if(!b)return;buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0);};
    bind("aPosition",g.p,3);bind("aNormal",g.n,3);bind("aUv",g.uv,2);bind("aFront",g.front,1);
    const rotation=gl.getUniformLocation(program,"uRotation"),hasCover=gl.getUniformLocation(program,"uHasCover"),sampler=gl.getUniformLocation(program,"uCover");
    const texture=gl.createTexture();if(!texture)return;
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([105,83,48,255]));
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(sampler,0);
    let has=0,alive=true,raf=0,visible=!document.hidden,inView=true,dragging=false;
    let lastPointerId:number|null=null;
    if(coverUrl){const img=new Image();img.crossOrigin="anonymous";img.onload=()=>{if(!alive)return;try{gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);has=1;setWebglReady(true);render(performance.now());}catch{setWebglReady(false);}};img.onerror=()=>{if(alive)setWebglReady(false);};img.src=coverUrl;}
    gl.enable(gl.DEPTH_TEST);
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const resize=()=>{const rect=canvas.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.5);canvas.width=Math.max(1,Math.floor(rect.width*d));canvas.height=Math.max(1,Math.floor(rect.height*d));gl.viewport(0,0,canvas.width,canvas.height);render(performance.now());};
    const observer=new ResizeObserver(resize);observer.observe(canvas);const intersection=new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;if(!inView){cancelAnimationFrame(raf);raf=0;}else{render(performance.now());start();}},{rootMargin:"120px"});intersection.observe(canvas);resize();
    function render(ms:number){if(!alive||!visible||!inView)return;context.clearColor(0,0,0,0);context.clear(context.COLOR_BUFFER_BIT|context.DEPTH_BUFFER_BIT);const drift=reduced?0:Math.sin(ms*.0006)*.035;context.uniform2f(rotation,pointer.current.x+drift,pointer.current.y);context.uniform1f(hasCover,has);context.drawArrays(context.TRIANGLES,0,36);}
    const tick=(ms:number)=>{render(ms);if(alive&&visible&&!reduced)raf=requestAnimationFrame(tick);};
    const start=()=>{if(!alive||!visible||!inView||reduced||raf)return;raf=requestAnimationFrame(tick);};
    const move=(e:PointerEvent)=>{if(e.pointerType!=="mouse"&&!dragging)return;const r=canvas.getBoundingClientRect();pointer.current={x:((e.clientX-r.left)/r.width-.5)*.75,y:((e.clientY-r.top)/r.height-.5)*-.5};if(reduced)render(performance.now());};
    const down=(e:PointerEvent)=>{if(e.pointerType==="mouse")return;dragging=true;lastPointerId=e.pointerId;canvas.setPointerCapture(e.pointerId);move(e);};
    const up=(e:PointerEvent)=>{if(lastPointerId!==e.pointerId)return;dragging=false;lastPointerId=null;pointer.current={x:-.22,y:.12};if(reduced)render(performance.now());};
    const leave=()=>{if(dragging)return;pointer.current={x:-.22,y:.12};if(reduced)render(performance.now());};
    const visibility=()=>{visible=!document.hidden;if(!visible){cancelAnimationFrame(raf);raf=0;}else{render(performance.now());start();}};
    const contextLost=(event:Event)=>{event.preventDefault();setWebglReady(false);cancelAnimationFrame(raf);raf=0;};
    canvas.addEventListener("webglcontextlost",contextLost);
    canvas.addEventListener("pointermove",move);canvas.addEventListener("pointerdown",down);canvas.addEventListener("pointerup",up);canvas.addEventListener("pointercancel",up);canvas.addEventListener("pointerleave",leave);document.addEventListener("visibilitychange",visibility);
    render(performance.now());start();
    return()=>{alive=false;cancelAnimationFrame(raf);observer.disconnect();intersection.disconnect();canvas.removeEventListener("webglcontextlost",contextLost);canvas.removeEventListener("pointermove",move);canvas.removeEventListener("pointerdown",down);canvas.removeEventListener("pointerup",up);canvas.removeEventListener("pointercancel",up);canvas.removeEventListener("pointerleave",leave);document.removeEventListener("visibilitychange",visibility);gl.deleteTexture(texture);buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);};
  },[coverUrl]);
  return <div className={`book-model-frame ${webglReady?"is-webgl-ready":""}`}><canvas ref={canvasRef} className={className} role="img" aria-label={`Interactive real-time 3D book model: ${title}`} /><div className="book-model-fallback" aria-hidden="true">{coverUrl&&<img className="book-model-fallback-image" src={coverUrl} alt="" decoding="async" onLoad={(event)=>event.currentTarget.classList.add("is-loaded")} onError={(event)=>{event.currentTarget.style.display="none";}} /> }<span className="book-model-fallback-mark">B.</span><span className="book-model-fallback-title">{title}</span><span className="book-model-fallback-note">EDITION PREVIEW</span></div></div>;
}
