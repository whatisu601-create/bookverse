"use client";

import { useEffect, useRef } from "react";

const vertex = `
attribute vec3 position;
attribute vec3 color;
uniform vec2 uView;
uniform vec2 uPointer;
uniform float uTime;
uniform float uIndex;
varying vec3 vColor;
varying float vFade;
void main(){
  float a=uTime*0.12+uIndex*1.7;
  vec3 p=position*vec3(0.34,0.62,0.09);
  float x=p.x*cos(a)-p.z*sin(a);
  float z=p.x*sin(a)+p.z*cos(a);
  p=vec3(x,p.y,z);
  p.x+=uView.x+uPointer.x*0.045+sin(a*0.7+uIndex)*0.22;
  p.y+=uView.y-uPointer.y*0.035+cos(a*0.5+uIndex)*0.14;
  p.z+=-0.55+uIndex*0.08;
  gl_Position=vec4(p.x*0.46,p.y*0.46,p.z*0.1,1.0);
  vColor=color;
  vFade=0.23+0.12*sin(a+uIndex);
}`;
const fragment = `
precision mediump float;
varying vec3 vColor;
varying float vFade;
void main(){gl_FragColor=vec4(vColor,vFade);}
`;


const particleVertex = `
attribute vec3 position;
attribute vec3 color;
uniform float uTime;
uniform vec2 uPointer;
varying vec3 vColor;
varying float vAlpha;
void main(){
  float t=uTime+position.z*5.0;
  vec2 p=position.xy;
  p.x+=sin(t*0.7+position.y*8.0)*0.025+uPointer.x*0.012;
  p.y+=cos(t*0.55+position.x*7.0)*0.035-uPointer.y*0.012;
  gl_Position=vec4(p,0.0,1.0);
  gl_PointSize=1.8+2.2*(0.5+0.5*sin(t+position.x*11.0));
  vColor=color;
  vAlpha=0.35+0.45*(0.5+0.5*sin(t*1.2));
}`;
const particleFragment = `
precision mediump float;
varying vec3 vColor;
varying float vAlpha;
void main(){
  vec2 p=gl_PointCoord-vec2(0.5);
  float d=length(p);
  float glow=1.0-smoothstep(0.12,0.5,d);
  gl_FragColor=vec4(vColor,glow*vAlpha);
}`;

function cubeData(){
  const faces=[
    {c:[0.55,0.43,0.25],v:[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]},
    {c:[0.19,0.21,0.17],v:[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]},
    {c:[0.42,0.34,0.22],v:[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]]},
    {c:[0.72,0.61,0.40],v:[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]},
    {c:[0.82,0.75,0.60],v:[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]},
    {c:[0.29,0.24,0.17],v:[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]}
  ];
  const p:number[]=[],c:number[]=[];
  for(const f of faces) for(const i of [0,1,2,0,2,3]){p.push(...f.v[i]);c.push(...f.c);}
  return {p:new Float32Array(p),c:new Float32Array(c)};
}

export default function BookVerseWorld(){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current;if(!canvas)return;
    const gl=canvas.getContext("webgl",{alpha:true,antialias:false,powerPreference:"low-power"});if(!gl)return;
    const make=(type:number,src:string)=>{
      const shader=gl.createShader(type);if(!shader)return null;
      gl.shaderSource(shader,src);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)){gl.deleteShader(shader);return null;}
      return shader;
    };
    const vs=make(gl.VERTEX_SHADER,vertex),fs=make(gl.FRAGMENT_SHADER,fragment);
    if(!vs||!fs){if(vs)gl.deleteShader(vs);if(fs)gl.deleteShader(fs);return;}
    const program=gl.createProgram();if(!program){gl.deleteShader(vs);gl.deleteShader(fs);return;}
    gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);return;}
    gl.useProgram(program);
    const data=cubeData(),buffers:WebGLBuffer[]=[];
    const bind=(name:string,arr:Float32Array)=>{
      const b=gl.createBuffer();if(!b)return;
      buffers.push(b);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);
      const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);
    };
    bind("position",data.p);bind("color",data.c);
    const view=gl.getUniformLocation(program,"uView"),pointer=gl.getUniformLocation(program,"uPointer");
    const time=gl.getUniformLocation(program,"uTime"),index=gl.getUniformLocation(program,"uIndex");
    const pvs=make(gl.VERTEX_SHADER,particleVertex),pfs=make(gl.FRAGMENT_SHADER,particleFragment);
    const particleProgram=gl.createProgram();
    if(!pvs||!pfs||!particleProgram){if(pvs)gl.deleteShader(pvs);if(pfs)gl.deleteShader(pfs);if(particleProgram)gl.deleteProgram(particleProgram);return;}
    gl.attachShader(particleProgram,pvs);gl.attachShader(particleProgram,pfs);gl.linkProgram(particleProgram);
    if(!gl.getProgramParameter(particleProgram,gl.LINK_STATUS)){gl.deleteProgram(particleProgram);gl.deleteShader(pvs);gl.deleteShader(pfs);return;}
    const particlePositions:number[]=[],particleColors:number[]=[];
    for(let i=0;i<54;i++){
      const a=i*2.399963;
      const radius=0.22+(i%9)*0.075;
      particlePositions.push(Math.cos(a)*radius,Math.sin(a*1.13)*(0.22+(i%7)*0.055),((i%11)/11)-0.5);
      const palette=[[0.44,0.91,0.85],[0.72,0.62,0.95],[0.86,0.73,0.48],[0.92,0.64,0.77]];
      particleColors.push(...palette[i%palette.length]);
    }
    const particlePositionBuffer=gl.createBuffer(),particleColorBuffer=gl.createBuffer();
    if(!particlePositionBuffer||!particleColorBuffer)return;
    gl.bindBuffer(gl.ARRAY_BUFFER,particlePositionBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(particlePositions),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,particleColorBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(particleColors),gl.STATIC_DRAW);
    const pTime=gl.getUniformLocation(particleProgram,"uTime"),pPointer=gl.getUniformLocation(particleProgram,"uPointer");
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    let raf=0,alive=true,visible=!document.hidden;
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cursor={x:0,y:0};
    const resize=()=>{
      const d=Math.min(window.devicePixelRatio||1,1.15);
      const width=Math.max(1,Math.floor(window.innerWidth*d)),height=Math.max(1,Math.floor(window.innerHeight*d));
      if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);}
      render(0);
    };
    const render=(ms:number)=>{
      if(!alive||!visible)return;
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(time,reduced?0:ms*.0003);gl.uniform2f(pointer,cursor.x,cursor.y);
      for(let i=0;i<5;i++){
        const side=i%2===0?1:-1;
        gl.uniform2f(view,side*(0.95+(i%3)*0.16),(i-2)*0.28);
        gl.uniform1f(index,i);gl.drawArrays(gl.TRIANGLES,0,36);
      }
      gl.useProgram(particleProgram);
      gl.bindBuffer(gl.ARRAY_BUFFER,particlePositionBuffer);
      const particlePosition=gl.getAttribLocation(particleProgram,"position");
      gl.enableVertexAttribArray(particlePosition);gl.vertexAttribPointer(particlePosition,3,gl.FLOAT,false,0,0);
      gl.bindBuffer(gl.ARRAY_BUFFER,particleColorBuffer);
      const particleColor=gl.getAttribLocation(particleProgram,"color");
      gl.enableVertexAttribArray(particleColor);gl.vertexAttribPointer(particleColor,3,gl.FLOAT,false,0,0);
      gl.uniform1f(pTime,reduced?0:ms*.00042);gl.uniform2f(pPointer,cursor.x,cursor.y);
      gl.drawArrays(gl.POINTS,0,54);
      gl.useProgram(program);
    };
    const tick=(ms:number)=>{render(ms);if(alive&&visible&&!reduced)raf=requestAnimationFrame(tick);};
    const start=()=>{if(alive&&visible&&!reduced&&!raf)raf=requestAnimationFrame(tick);};
    const onMove=(event:PointerEvent)=>{
      if(event.pointerType==="touch")return;
      cursor.x=(event.clientX/window.innerWidth-.5)*2;
      cursor.y=(event.clientY/window.innerHeight-.5)*2;
      if(reduced)render(0);
    };
    const onLeave=()=>{cursor.x=0;cursor.y=0;if(reduced)render(0);};
    const onVisibility=()=>{visible=!document.hidden;if(!visible){cancelAnimationFrame(raf);raf=0;}else{render(0);start();}};
    const onContextLost=(event:Event)=>{event.preventDefault();cancelAnimationFrame(raf);raf=0;};
    const observer=new ResizeObserver(resize);observer.observe(document.documentElement);
    canvas.addEventListener("webglcontextlost",onContextLost);
    window.addEventListener("pointermove",onMove,{passive:true});
    window.addEventListener("blur",onLeave);
    document.addEventListener("visibilitychange",onVisibility);
    resize();render(0);start();
    return()=>{
      alive=false;cancelAnimationFrame(raf);observer.disconnect();
      canvas.removeEventListener("webglcontextlost",onContextLost);
      window.removeEventListener("pointermove",onMove);window.removeEventListener("blur",onLeave);
      document.removeEventListener("visibilitychange",onVisibility);
      buffers.forEach(b=>gl.deleteBuffer(b));gl.deleteBuffer(particlePositionBuffer);gl.deleteBuffer(particleColorBuffer);
      gl.deleteProgram(particleProgram);gl.deleteShader(pvs);gl.deleteShader(pfs);
      gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);
    };
  },[]);
  return <canvas ref={ref} className="bookverse-world-webgl" aria-hidden="true"/>;
}
