"use client";

import { useEffect, useRef } from "react";

const vertex = `
attribute vec3 position;
attribute vec3 color;
uniform vec2 uView;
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
  p.x+=uView.x+sin(a*0.7+uIndex)*0.22;
  p.y+=uView.y+cos(a*0.5+uIndex)*0.14;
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

function cubeData(){
  const faces=[
    {n:[0,0,1],c:[0.55,0.43,0.25],v:[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]},
    {n:[0,0,-1],c:[0.19,0.21,0.17],v:[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]]},
    {n:[1,0,0],c:[0.42,0.34,0.22],v:[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]]},
    {n:[-1,0,0],c:[0.72,0.61,0.40],v:[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]]},
    {n:[0,1,0],c:[0.82,0.75,0.60],v:[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]},
    {n:[0,-1,0],c:[0.29,0.24,0.17],v:[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]}
  ];
  const p:number[]=[],c:number[]=[];
  for(const f of faces) for(const i of [0,1,2,0,2,3]){p.push(...f.v[i]);c.push(...f.c);}
  return {p:new Float32Array(p),c:new Float32Array(c)};
}

export default function BookVerseWorld(){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current;if(!canvas)return;
    const gl=canvas.getContext("webgl",{alpha:true,antialias:true});if(!gl)return;
    const make=(type:number,src:string)=>{const s=gl.createShader(type);if(!s)return null;gl.shaderSource(s,src);gl.compileShader(s);return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null;};
    const vs=make(gl.VERTEX_SHADER,vertex),fs=make(gl.FRAGMENT_SHADER,fragment);if(!vs||!fs)return;
    const program=gl.createProgram();if(!program)return;
    gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
    gl.useProgram(program);
    const data=cubeData();
    const bind=(name:string,arr:Float32Array)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);const a=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0);};
    bind("position",data.p);bind("color",data.c);
    const view=gl.getUniformLocation(program,"uView"),time=gl.getUniformLocation(program,"uTime"),index=gl.getUniformLocation(program,"uIndex");
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    const resize=()=>{const d=Math.min(window.devicePixelRatio||1,1.3);canvas.width=Math.floor(innerWidth*d);canvas.height=Math.floor(innerHeight*d);gl.viewport(0,0,canvas.width,canvas.height);};
    resize();window.addEventListener("resize",resize);
    let raf=0;const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
    const draw=(ms:number)=>{gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(time,reduced?0:ms*.0003);
      for(let i=0;i<5;i++){const side=i%2===0?1:-1;gl.uniform2f(view,side*(0.95+(i%3)*0.16),(i-2)*0.28);gl.uniform1f(index,i);gl.drawArrays(gl.TRIANGLES,0,36);}
      raf=requestAnimationFrame(draw);
    };
    raf=requestAnimationFrame(draw);
    return()=>{cancelAnimationFrame(raf);window.removeEventListener("resize",resize);gl.deleteProgram(program);gl.deleteShader(vs);gl.deleteShader(fs);};
  },[]);
  return <canvas ref={ref} className="bookverse-world-webgl" aria-hidden="true"/>;
}
