You are given a task to integrate an existing React component in the codebase

The codebase should support:
- shadcn project structure  
- Tailwind CSS
- Typescript

If it doesn't, provide instructions on how to setup project via shadcn CLI, install Tailwind or Typescript.

Determine the default path for components and styles. 
If default path for components is not /components/ui, provide instructions on why it's important to create this folder
Copy-paste this component to /components/ui folder:
```tsx
aperture-scroll-driven-3d-lens.tsx
"use client"

import * as T from 'three'
import {gsap} from 'gsap'
import {ScrollTrigger} from 'gsap/ScrollTrigger'
import {ScrollToPlugin} from 'gsap/ScrollToPlugin'
import React, {useEffect,useId,useImperativeHandle,useRef,useState} from 'react'
import {ArrowDown, ArrowUp, ArrowUpRight, ChevronLeft, ChevronRight, Expand, Layers, Minimize, RotateCcw, Rotate3d, X} from 'lucide-react'
import '@fontsource-variable/manrope'

const lensMedia:Record< string,string>={
  "iris-4.webp": "https://cdn.21st.dev/assets/mirror/3d/3db431c7c34fcf60a6661c8ab029e8bab08d490337a2f1d98f5b45f4ffc5baf9.webp",
  "iris-6.webp": "https://cdn.21st.dev/assets/mirror/19/1940cf6c5b845218d7d34b3dbae1f3e94c7a3f1e0f7702e28d81ef03256a2751.webp",
  "assembly.webp": "https://cdn.21st.dev/assets/mirror/a4/a446924099bc62d0bdf3e31e2405ab8fbc42049fd0a9ee7de64269ab3353ab13.webp",
  "lens.webp": "https://cdn.21st.dev/assets/mirror/24/24c47a3997beb4a1a343dc32f73700c30c6c114fe978611d4a531df17f0f92b7.webp",
  "focus.jpg": "https://cdn.21st.dev/assets/mirror/07/075fe5060f9e0f06b2bdd7fd8e5480dcc94e80048c67e18412bdba7dce73377b.jpg",
  "iris-5.webp": "https://cdn.21st.dev/assets/mirror/75/757df83860f6ae4ba23cb194b1b3eae80deb2d67d78e8c55f714f66853e09f19.webp",
  "iris-0.webp": "https://cdn.21st.dev/assets/mirror/3c/3c30525bf4ea8371b90272ab31184597dbd28960e1ce96eb17859a4bab2faac9.webp",
  "iris-1.webp": "https://cdn.21st.dev/assets/mirror/24/24e0444f5f2d70ef25a094ef38e8c4c62e40e1538276fb3de0bd90370a154606.webp",
  "iris-3.webp": "https://cdn.21st.dev/assets/mirror/ab/abf84615a0845d440ef629fce038288c58a138c0e5b3f5878d609fae82bc15c6.webp",
  "iris-7.webp": "https://cdn.21st.dev/assets/mirror/cc/ccba9bacbac29b090ab963032e3dc07eccf3ed42df299c38666c96eedfe1b148.webp",
  "cells.webp": "https://cdn.21st.dev/assets/mirror/2c/2ca433970f9cd3dd300f59c589ad7943699bf8fdf3413a7cd39d3d2e3a8b174a.webp",
  "iris-2.webp": "https://cdn.21st.dev/assets/mirror/35/35c87c711b051689b9fb1d0a60cd0126cef01fe61d3137a66aa7741e4a7f9efc.webp"
}
function asset(base:string,filename:string,retry=0){
  const url=base ? base+filename : lensMedia[filename]
  return url+(retry?'?reload='+retry:'')
}


// Original framing from https://cdn.21st.dev/assets/mirror/07/075fe5060f9e0f06b2bdd7fd8e5480dcc94e80048c67e18412bdba7dce73377b.jpg
const photoWidth = 1800
const photoHeight = 1192
const photoAlt = "A hiker in a yellow rain jacket overlooks a deep blue lake between rocky mountains."
const photoCredit = "Sergey Nikolaev / Unsplash"
const photoUrl = "https://unsplash.com/photos/a-person-in-a-yellow-jacket-standing-on-top-of-a-mountain-VKjxhBaKmpQ"

// Full image, normalized to a 1000 × 1000 viewBox. The second contour
// winds in reverse to let the lake show through the bend in the left arm.
const photoPath = [
  "M512.8 295.3",
  "C526.1 295.3 532.8 312.1 536.7 333.9",
  "C538.9 347.3 538.3 362.4 535 375",
  "L535 380.9 536.1 385.9 533.9 385.9 531.1 401.8",
  "L537.8 401.8 545 405.2 545.6 403.5",
  "C553.9 404.4 559.4 413.6 563.9 423.7",
  "L566.7 439.6 572.2 458.1 575.6 470.6 573.3 487.4 574.4 492.4",
  "Q573.9 508.4 569.4 534.4",
  "C573.9 559.6 572.2 583.9 568.9 602.3",
  "L570.6 614.9 568.3 647.7 565 664.4 564.4 676.2 562.8 686.2",
  "C562.2 707.2 555 734.9 552.8 750.8",
  "L550.6 773.5 550 798.7 547.8 825.5 549.4 845.6",
  "Q546.1 851.5 533.9 847.3",
  "L532.2 856.5 535 858.2",
  "Q541.1 870 536.1 880.9",
  "L532.8 890.9 530.6 906.9",
  "Q527.8 913.6 512.2 905.2",
  "L510 901.8 513.3 885.9",
  "Q501.7 861.6 513.9 848.2",
  "L517.8 845.6 518.3 837.2",
  "L510.6 835.6 512.2 825.5 514.4 820.5",
  "Q513.3 802.9 516.1 784.4",
  "L518.3 764.3 517.2 749.2 518.9 724 515.6 706.4 513.9 687.1 507.8 687.9",
  "L503.3 716.4 496.7 763.4 494.4 807 492.2 845.6",
  "L495 849 493.3 860.7 482.8 864.9 483.3 886.7 481.1 902.7",
  "Q480 917.8 466.7 916.1",
  "L462.8 911.9 460 896 454.4 880.9",
  "Q451.1 865.8 458.3 855.7",
  "L461.7 854 461.1 812.9 464.4 761.7 461.7 719.8",
  "L462.8 686.2 461.1 667.8 461.7 656 463.3 651 465.6 632.6",
  "Q463.9 614.9 459.4 602.3",
  "L458.3 581.4 454.4 579.7 447.2 568",
  "Q433.9 568.8 425.6 547.8",
  "L422.8 521 422.8 505 426.7 493.3",
  "Q433.9 459.7 442.8 448.8",
  "L441.1 447.1 451.7 424.5 458.9 416.1 461.7 411.9 476.1 403.5 476.7 399.3 487.2 394.3",
  "L486.1 380.9 486.7 372.5",
  "Q482.8 341.4 487.8 320.5",
  "Q498.9 295.3 512.8 295.3 Z",
  "M463.3 495.8",
  "L462.2 505 458.9 505.9 458.3 510.1 452.2 521 453.9 534.4 456.7 541.9 464.4 550.3 465.6 558.7",
  "L469.4 542.8 470 524.3 463.3 519.3 465.6 496.6 Z",
].join(" ")


const count = 9;
const step = (Math.PI * 2) / count;
const pivot = 0.758;
const curvature = 1.4;
const pivotToCenter = 1.54;
const leafLimit = 0.813;

/** A turned profile, with the optical axis along Z. */
function turned(profile: number[][], segments: number) {
  const points = profile.map(([r, z]) => new T.Vector2(r, z));
  const shape = new T.LatheGeometry(points, segments);
  shape.rotateX(Math.PI / 2);
  const shades = profile.map(([, , hex]) => new T.Color(hex));
  const colors = new Float32Array(shape.attributes.position.count * 3);
  for (let i = 0; i < colors.length / 3; ++i) {
    shades[i % shades.length].toArray(colors, i * 3);
  }
  shape.setAttribute("color", new T.BufferAttribute(colors, 3));
  return shape;
}

function carrier() {
  const body = 0x383b3e, black = 0x151719, edge = 0x919596;
  const face = [
    [0.898, 0.028, body], [0.898, 0.036, body], [0.890, 0.044, edge],
    [0.881, 0.044, body], [0.858, 0.044, body], [0.854, 0.039, black],
    [0.849, 0.039, black], [0.844, 0.044, edge], [0.839, 0.044, body],
    [0.695, 0.044, body], [0.690, 0.044, body], [0.683, 0.038, black],
    [0.671, 0.038, black], [0.662, 0.048, edge], [0.655, 0.048, body],
    [0.636, 0.031, black], [0.635, 0.025, black],
  ];
  const profile = [...face, ...face.slice().reverse().map(([r, z, c]) => [r, -z, c]), face[0]];
  const steel = new T.MeshStandardMaterial({
    vertexColors: true, metalness: 0.82, roughness: 0.33,
  });
  const ring = new T.Mesh(turned(profile, 144), steel);
  ring.name = "Diaphragm carrier";

  const stud = turned([
    [0.044, 0.043, black], [0.042, 0.046, black], [0.033, 0.046, black],
    [0.030, 0.050, edge], [0.025, 0.055, 0xd6d3cd], [0.012, 0.055, edge],
    [0.009, 0.053, body], [0.006, 0.049, black], [0, 0.049, black],
  ], 24);
  const pins = new T.InstancedMesh(stud, steel, count * 2);
  pins.name = "Leaf pivots";
  const matrix = new T.Matrix4();
  for (let i = 0; i < count; i++) {
    const a = step * i;
    const x = pivot * Math.cos(a), y = pivot * Math.sin(a);
    pins.setMatrixAt(i, matrix.makeTranslation(x, y, 0));
    pins.setMatrixAt(i + count, matrix.makeRotationX(Math.PI).setPosition(x, y, 0));
  }
  ring.add(pins);
  return ring;
}

function makeIris() {
  const group = new T.Group();
  group.name = "Nine-blade iris";
  group.add(carrier());

  // Sweep the cross-section around the cutting radius. The first points
  // catch light on the honed edge, the last tuck under the next leaf.
  // [fraction of exposed width, offset, bevel height, normal tilt, brightness]
  const section = [
    [0, 0, 0, -1.2, 1.35], [0, 0.002, 0.002, -0.42, 2.1],
    [0, 0.004, 0.0025, 0, 1.14], [0.28, 0.003, 0.0025, 0, 1],
    [0.68, 0.002, 0.0025, 0, 0.92], [0.88, 0.001, 0.0025, 0, 0.80],
    [0.97, 0, 0.0025, 0, 0.49], [1, 0, 0.0025, 0, 0.22],
    [1, 0.034, 0.0025, 0, 0.18],
  ];
  const rows = 48;
  const cols = section.length * 2 - 1;
  const leaf = new T.BufferGeometry();
  function attribute(name: string) {
    const attr = new T.BufferAttribute(new Float32Array((rows + 1) * cols * 3), 3);
    attr.setUsage(T.DynamicDrawUsage);
    leaf.setAttribute(name, attr);
    return attr;
  }
  const position = attribute("position"), normal = attribute("normal"), color = attribute("color");
  const indices: number[] = [];
  for (let i = 0; i < rows * cols; ++i) {
    const j = i % cols === cols - 1 ? i - cols + 1 : i + 1;
    indices.push(i, j, i + cols, j, j + cols, i + cols);
  }
  leaf.setIndex(indices);
  leaf.boundingSphere = new T.Sphere(new T.Vector3(), leafLimit + 0.001);
  const graphite = new T.Color(0x42494f);
  const blades = new T.InstancedMesh(leaf, new T.MeshStandardMaterial({
    vertexColors: true, metalness: 0.57, roughness: 0.42,
  }), count);
  const transform = new T.Matrix4();
  for (let i = 0; i < count; ++i) blades.setMatrixAt(i, transform.makeRotationZ(step * i));
  blades.name = "Graphite leaves";
  group.add(blades);

  let last = 0;
  function setStop(f: number) {
    const stop = T.MathUtils.clamp(f, 1.4, 16);
    if (last === stop) return;
    last = stop;
    const opening = (0.53 * 1.4) / stop;
    const h = curvature - opening;
    // The edge is a circular arc. Keep its centre a fixed distance from
    // the carrier pin so every visible edge swings about its real pivot.
    blades.rotation.z = -Math.acos((pivotToCenter ** 2 - pivot ** 2 - h ** 2) / (2 * pivot * h));
    const start = Math.asin((h / curvature) * Math.sin(step / 2)) - step / 2;
    const end = Math.acos((curvature ** 2 + h ** 2 - leafLimit ** 2) / (2 * curvature * h));
    const cx = -h * (1 - Math.cos(step)), cy = -h * Math.sin(step);
    for (let i = 0; i <= rows; i++) {
      const t = start + (end - start) * i / rows;
      const u = Math.cos(t), v = Math.sin(t);
      // Intersect the normal ray with the adjacent blade. Only the hidden
      // tail is trimmed to keep it inside the carrier as the iris closes.
      const along = cx * u + cy * v;
      const span = Math.max(0, Math.sqrt(along ** 2 + curvature ** 2 - cx ** 2 - cy ** 2) - along - curvature);
      const bevel = Math.min(1, span / 0.016);
      const limit = Math.max(0, h * u + Math.sqrt(leafLimit ** 2 - (h * v) ** 2) - curvature);
      for (let j = 0; j < cols; j++) {
        const sign = j < section.length ? 1 : -1;
        const [fraction, bias, height, tilt, value] = section[sign === 1 ? j : cols - j];
        const d = Math.min(fraction * span + bias * bevel, limit);
        const x = (curvature + d) * u - h, y = (curvature + d) * v;
        // Feather the steel at the tips so the leaves still clear one
        // another at the smallest aperture.
        const thickness = height * bevel * Math.min(1, 1.95 * Math.hypot(x, y));
        const z = 0.017 * y - 0.032 * d + sign * thickness;
        const gain = value * (1 - 0.73 * T.MathUtils.smoothstep(x * x + y * y, 0.295, 0.416));
        const index = i * cols + j;
        position.setXYZ(index, x, y, z);
        const slope = tilt + sign * (0.055 - fraction * 0.042);
        normal.setXYZ(index, u * slope, v * slope - 0.028 * sign, j === 0 ? 0 : sign);
        color.setXYZ(index, gain * graphite.r, gain * graphite.g, gain * graphite.b);
      }
    }
    leaf.normalizeNormals();
    position.needsUpdate = normal.needsUpdate = color.needsUpdate = true;
  }
  setStop(1.4);
  return { group, setStop };
}


// Use the same linear texture for surface tint and roughness. The isotropic
// grain of the moulded rubber differs from the fine circumferential tool
// marks left by turning a barrel on a lathe.
function finishMap(turned:boolean) {
  const side=256
  const data=new Uint8Array(side*side*4)
  let seed=64173
  const noise=()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296-.5
  }
  for(let y=0;y< side;y++){
    const groove=turned?noise()*32:0
    for(let x=0;x< side;x++){
      const grain=turned?noise()*19:noise()*48
      const value=Math.round(228+grain+groove)
      const i=4*(y*side+x)
      data[i]=data[i+1]=data[i+2]=value
      data[i+3]=255
    }
  }
  const map=new T.DataTexture(data,side,side)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.repeat.set(9,1.4)
  map.generateMipmaps=true
  map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter
  map.anisotropy=4
  map.needsUpdate=true
  return map
}


const tau=Math.PI*2
const enamel='#f1e8d7'
function plate(w:number,h:number,draw:(c:CanvasRenderingContext2D)=>void) {
  const sheet=document.createElement('canvas')
  sheet.width=w;sheet.height=h
  const ctx=sheet.getContext('2d')!
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillStyle=enamel
  // A narrow shadow on the upper edge of paint-filled recesses.
  ctx.shadowColor='rgba(2,3,4,.82)'
  ctx.shadowOffsetY=w>3000?-2:-3
  ctx.shadowBlur=w>3000?1.2:2
  draw(ctx)
  const map = new T.CanvasTexture(sheet)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  return new T.MeshStandardMaterial({color:0xd4cec3,map,metalness:.035,roughness:.78,transparent:true,alphaTest:.05,depthWrite:false})
}
function bezel() {
  const ring=new T.RingGeometry(.801,1.042,224)
  const mat=plate(2048,2048,c=>{
    c.translate(1024,1024)
    // The two lower inscriptions read left to right from inside the ring.
    // Reversing the angular advance keeps each glyph upright on its arc.
    const arc=(str:string,y:number,spacing:number,angle:number,size:number)=>{
      c.save()
      c.rotate(angle)
      c.font='400 '+size+'px Arial'
      const m=Array.from(str).map(char=>(c.measureText(char).width+spacing)/-y)
      c.rotate(-m.reduce((a,b)=>a+b)*.5)
      Array.from(str).forEach((char,i)=>{
        c.rotate(m[i]*.5)
        c.fillText(char,0,y)
        c.rotate(m[i]*.5)
      })
      c.restore()
    }
    arc('APERTURE',-920,24,.145,88)
    arc('50mm',916,8,.635,98)
    arc('1:1.4',916,12,-.285,98)
  })
  return new T.Mesh(ring,mat)
}
const stripWidth=4096
const division=174
const fStops=[1.4,2,2.8,4,5.6,8,11,16]
// Keep every engraved stop aligned to the same meridian as f/2.8 at rest,
// including the slightly rounded values printed on the ring.
function dialRotation(f:number){
  const upper=fStops.findIndex(stop=>stop>=f)
  if(upper===0)return -2*division*tau/stripWidth
  if(upper<0)return (fStops.length-3)*division*tau/stripWidth
  const lower=fStops[upper-1]
  const fraction=Math.log(f/lower)/Math.log(fStops[upper]/lower)
  return (upper-3+fraction)*division*tau/stripWidth
}
function scale(r:number, z:number, h:number, type:'aperture'|'focus'|'index') {
  const w=stripWidth, height=Math.round(h*w/(tau*r))
  const mat=plate(w,height,c=>{
    c.translate(w*.25,0)
    if(type==='index'){
      // The reference scale sits below the focusing distances. It stays fixed
      // while the aperture ring turns to indicate the selected f-stop.
      c.translate(1.5*division-38,0)
      c.strokeStyle=enamel
      c.lineWidth=4
      c.lineJoin='round'
      c.font='400 43px Arial'
      for(const sign of [-1,1]){
        for(const [number,dx] of [[4,91],[8,193],[11,278],[16,373]]){
          const x=sign*dx
          c.beginPath()
          c.moveTo(x*.45,1)
          c.lineTo(x*.45,height*.27)
          c.lineTo(x,height*.52)
          c.lineTo(x,height*.62)
          c.stroke()
          c.fillText(String(number),x,height*.8)
        }
      }
      c.fillRect(-3,0,6,height*.78)
      c.beginPath(); c.moveTo(-13,height*.72);c.lineTo(13,height*.72);c.lineTo(0,height);c.fill()
    }else if(type==='focus'){
      const marks:[number,string][]=[
        [-948,'m'],[-804,'0.4'],[-603,'0.5'],[-402,'0.7'],[-199,'1'],
        [-37,'1.5'],[105,'2'],[223,'3'],[383,'5'],[509,'8'],[648,'∞']
      ]
      marks.forEach(([x,m])=>{
        c.font='400 '+Math.min(m==='∞'?91:60,height*.73)+'px Arial'
        c.fillText(m,x,height*.49)
      })
    }else{
      c.font='400 '+Math.min(62,height*.42)+'px Arial'
      fStops.forEach((stop,i)=>{
        const x=(3.5-i)*division-38
        c.fillRect(x-2,0,4,height*.31)
        c.fillText(String(stop),x,height*.61)
      })
    }
  })
  const geo = new T.LatheGeometry([new T.Vector2(r,z),new T.Vector2(r,z+h)],224)
  geo.rotateX(Math.PI/2)
  return new T.Mesh(geo,mat)
}

function milled(r:number, z0:number, z1:number, n:number, cut:number, material:T.MeshStandardMaterial) {
  const pos:number[]=[],indices:number[]=[],uv:number[]=[],colors:number[]=[],normals:number[]=[]
  const round=Math.min(cut,(z1-z0)*.2)
  const edge=[0,.4,.82,1.22,Math.PI/2]
  const rows=[...edge,...edge.slice().reverse()]
  const stride=rows.length
  const samples=n*16
  for(let i=0;i<=samples;i++){
    const a=i*tau/samples,s=Math.sin(a),c=Math.cos(a)
    // A narrow rounded channel blends into a broad rubber crown. Use its
    // derivative for continuous normals, including the wrap at the UV seam.
    const wave=.5+.5*Math.cos(a*n)
    const channel=.15*wave+.85*wave**3.3
    const slope=cut*.5*n*Math.sin(a*n)*(.15+2.805*wave**2.3)
    rows.forEach((angle,k)=>{
      const front=k>=edge.length
      const radial=Math.sin(angle),axial=Math.cos(angle)
      const z=front?z1-round*(1-axial):z0+round*(1-axial)
      const radius=r-cut*channel-round*(1-radial)
      const index=pos.length/3
      pos.push(s*radius,-c*radius,z)
      normals.push((s-c*slope/radius)*radial,(-c-s*slope/radius)*radial,front?axial:-axial)
      uv.push(i/samples,z)
      const occlusion=(1-.34*channel)*(.65+.35*radial)
      colors.push(occlusion,occlusion,occlusion)
      if(k&&i)indices.push(index-stride-1,index-1,index,index-stride-1,index,index-stride)
    })
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices);g.normalizeNormals()
  const finish=material.clone()
  finish.vertexColors=true
  return new T.Mesh(g,finish)
}


const studioTau = Math.PI * 2
// Analytic softboxes on an equirectangular HDR map. Dark intervals between
// the light strips act as flags, keeping black anodized metal black.
function lightStudio(scene:T.Scene) {
  const w=512, h=256, data=new Uint16Array(w*h*4)
  const panels=[
    [-.50,.97,.69,.25,4.1], [1.25,.5,.20,.77,2.25], [-1.42,.14,.26,.9,3],
    [2.35,.55,.37,.77,3.1], [-2.43,.52,.58,.045,10], [.44,-.96,.76,.13,.82],
    [-.23,.22,.3,.55,.72], [2.82,-.4,.23,.3,.52]
  ]
  for(let j=0;j< h;j++)for(let i=0;i< w;i++){
    const a=(i/w-.5)*studioTau, e=(j/h-.5)*Math.PI
    const col=[.043,.046,.05]
    panels.forEach(([az,el,ww,hh,intensity],k)=>{
      const s = Math.max(Math.abs(a-az)/ww,Math.abs(e-el)/hh)
      const v = intensity/(1+Math.pow(s,18))
      col[0]+=v*(k===3?.88:1)
      col[1]+=v
      col[2]+=v*(k===3?1.16:1.025)
    })
    const o=4*(j*w+i)
    for(let c=0;c<3;c++)data[o+c]=T.DataUtils.toHalfFloat(col[c])
    data[o+3]=T.DataUtils.toHalfFloat(1)
  }
  const env = new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
  env.mapping=T.EquirectangularReflectionMapping
  env.needsUpdate=true
  scene.environment=env
  function key(color:number,power:number,x:number,y:number,z:number){
    const light=new T.DirectionalLight(color,power)
    light.position.set(x,y,z)
    scene.add(light)
  }
  key(0xfff5e8,1.70,-3,5,2.2)
  key(0xeee6f0,.53,1,3,-4)
  key(0xd7e0ff,.18,-1,-1,1)
  key(0xf5f3ff,.36,-1,2,1.2)
  return env
}

function coating(radius:number, curvature:number, front=false) {
  // Project studio lights onto the curved surface in world coordinates.
  // The apparent pupil and the secondary internal reflections have their
  // own depth so that they shift against the surface as the barrel turns.
  return new T.ShaderMaterial({
    uniforms:{
      radius:{value:radius},bend:{value:curvature},hero:{value:front?1:0},
      light:{value:0}, apart:{value:0}, lab:{value:0},fNumber:{value:2.8}
    },
    transparent:true,depthWrite:false,side:T.FrontSide,
    vertexShader: `
      varying vec3 point,incident,normalWorld,worldView;
      void main(){
        point=position;
        vec4 wp=modelMatrix*vec4(position,1.);
        worldView=cameraPosition-wp.xyz;
        incident=worldView*mat3(modelMatrix);
        normalWorld=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*wp;
      }`,
    fragmentShader: `
      varying vec3 point,incident,normalWorld,worldView;
      uniform float radius,bend,hero,light,apart,lab,fNumber;
      float g(float d,float w){return exp(-d*d/(w*w));}
      // Reflect each softbox off a different radius of curvature. The first
      // surface moves against the deeper coatings as the viewing angle changes.
      float arc(vec2 p, float radius, float decay, float edge) {
        float d=radius-length(p);
        return smoothstep(-edge,edge,d)*exp(-max(d,0.)/decay);
      }
      vec3 diaphragm(vec2 p, float opening){
        float r=length(p);
        float angle=atan(p.y,p.x)+.27+.43*opening;
        const float stepAngle=.6981317; // nine overlapping leaves
        float sector=mod(angle+.5*stepAngle,stepAngle)-.5*stepAngle;
        float pupil=1.-smoothstep(-.004,.004,r*cos(sector)-opening);
        // Each blade ends on the circular cutting edge of the next one.
        float h=1.69-opening;
        float cs=(1.69*1.69-h*h-r*r)/(2.*h*max(.001,r));
        float offset=max(.5*stepAngle,acos(clamp(cs,-1.,1.)));
        float t=fract((angle-offset)/stepAngle);
        float edge=min(t,1.-t)*stepAngle*r;
        float leaf=.79+.2*t-.56*g(edge,.005)-.17*g(edge,.033);
        float vignette=1.-smoothstep(.40,.74,r);
        vec3 steel=vec3(.026,.026,.0263)*leaf*(1.04-.46*p.y+.1*p.x);
        steel+=vec3(.002,.0019,.002)*g(edge-.007,.004)*step(.6,t);
        return mix(mix(vec3(.0046,.0049,.005),steel,vignette),vec3(.0063,.0067,.0068),pupil);
      }
      vec3 frontCoat(vec2 p, vec3 V, vec3 R){
        vec2 tilt=V.xy-vec2(.654,.141);
        vec2 pupil=(p-V.xy*vec2(.702,.27))*vec2(1.+.33*V.x*V.x,1.+.32*V.y*V.y);
        vec3 c=diaphragm(pupil,.326*pow(1.4/fNumber,.9));
        vec2 q=p+.48*tilt;
        vec2 back=p-.55*tilt;
        float rad=length(p);
        float top=smoothstep(-.018,.02,q.y-.265+.204*q.x+.42*q.x*q.x+.05*R.y);
        // Broad white card at the top left with a lavender return in the
        // second element. The flags leave the central iris in shadow.
        vec2 card=q-vec2(.26,-.064);
        float key=arc(card,.966,.149,.008)*top;
        float mask=g(q.x+.402,.41)*g(q.y-.614,.49);
        vec3 tint=mix(vec3(.42,.64,.72),vec3(.65,.48,.88),smoothstep(.43,.91,q.y));
        c+=tint*key*mask;
        c+=vec3(.123,.128,.167)*top*g(q.x+.43,.19)*g(q.y-.63,.327);
        c+=vec3(.146,.052,.094)*top*arc(back-vec2(.275,-.094),.89,.06,.004)*g(back.x+.22,.293);
        c+=vec3(.14,.165,.22)*top*arc(q-vec2(.34,-.06),.902,.063,.004)*g(q.x+.42,.226);
        c+=vec3(.048,.245,.105)*arc(q-vec2(.084,.003),.957,.095,.012)*g(q.y-.41,.31)*smoothstep(.26,.82,-q.x);
        c+=vec3(.005,.081,.066)*g(length(q-vec2(.08,0.))-.936,.013)*g(q.y-.31,.31)*smoothstep(.26,.82,-q.x);
        c+=vec3(.043,.013,.097)*arc(back-vec2(.37,.013),.673,.09,.006)*g(back.x-.021,.26)*g(back.y-.58,.217);
        c+=vec3(.035,.03,.096)*arc(back-vec2(.42,.03),.666,.062,.009)*g(back.x-.026,.258)*g(back.y-.691,.166);
        c+=vec3(.025,.009,.12)*arc(back-vec2(.362,.018),.623,.049,.008)*g(back.x+.033,.19)*g(back.y-.48,.2);
        c+=vec3(.007,.037,.047)*arc(back-vec2(.403,.0),.52,.027,.011)*g(back.x-.241,.167);
        // Coatings reflected in the lower rim. Each arc has a different
        // focus, tint and depth. The field stop clips the outer edges.
        vec2 v=p-.265*tilt;
        float lower=1.-smoothstep(-.52,-.14,v.y);
        float left=g(v.x+.25,.42);
        float right=g(v.x-.51,.355);
        c+=arc(v-vec2(.306,.163),.811,.13,.006)*vec3(.052,.064,.073)*lower*right;
        c+=arc(back-vec2(.068,.036),.828,.075,.006)*vec3(.089,.034,.097)*lower*right;
        c+=arc(back-vec2(.042,.05),.86,.049,.007)*vec3(.026,.061,.081)*lower*(.58*left+right);
        c+=arc(q-vec2(.061,.02),.914,.103,.007)*vec3(.043,.112,.04)*lower*g(q.x-.07,.225);
        // The reflected diffuser returns across the lower group with a
        // smaller radius, remaining translucent over the diaphragm.
        vec2 bounce=v+.19*tilt;
        float crescent=arc(bounce-vec2(-.32,.041),.874,.141,.01);
        c+=crescent*vec3(.088,.084,.078)*g(bounce.y+.474,.265);
        c+=vec3(.032,.026,.045)*arc(bounce-vec2(-.33,.004),.846,.121,.009)*g(bounce.y+.57,.211);
        c+=vec3(.053,.086,.075)*arc(v-vec2(-.21,-.126),.711,.18,.009)*lower*g(v.x-.14,.294);
        c+=vec3(.011,.051,.033)*arc(back-vec2(-.071,.092),.983,.022,.003)*g(back.y+.447,.41);
        c+=arc(back-vec2(.496,.194),.812,.044,.006)*vec3(.105,.119,.072)*lower*g(v.x-.692,.121);
        c+=arc(v-vec2(.164,.084),.916,.029,.007)*vec3(.058,.079,.071)*lower*right;
        c+=arc(q-vec2(.02,-.246),.499,.063,.007)*vec3(.048,.079,.074)*lower*left;
        c+=arc(back-vec2(.046,-.126),.61,.049,.01)*vec3(.043,.025,.013)*lower*g(v.x+.126,.235);
        c+=arc(v-vec2(.342,.087),.652,.053,.01)*vec3(.026,.049,.037)*lower*g(v.x-.655,.189);
        c+=arc(q-vec2(.027,.04),.97,.026,.011)*vec3(.012,.035,.027)*lower;
        c+=vec3(.021,.023,.008)*g(v.x+.47,.148)*g(v.y+.08,.34);
        c+=vec3(.008,.058,.041)*g(length((back-vec2(-.128,-.17))*vec2(.73,1.)),.023);
        c+=vec3(.005,.018,.013)*g(length(back-vec2(-.194,.026)),.03);
        c+=vec3(.016,.026,.03)*g(R.x+.56,.13)*g(R.y-.36,.41);
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        return c*(1.-.75*smoothstep(.92,1.,rad))*(1.+.14*(grain-.5));
      }
      void main(){
        vec2 p=point.xy/radius;
        vec3 V=normalize(incident), N=normalize(normalWorld);
        vec3 view=normalize(worldView);
        vec3 R=reflect(-view,N);
        float facing=clamp(dot(N,view),0.,1.);
        float fresnel=.034+.966*pow(1.-facing,5.);
        float r=length(p);
        float face=hero*(1.-smoothstep(.015,.44,apart))*smoothstep(.02,.44,V.z);
        float rim=smoothstep(.976,1.,r);
        float side=1.-abs(V.z);
        // Transparent standalone optical elements during the disassembly.
        vec3 film=.52+.48*cos(vec3(4.4,2.25,0.)+facing*6.4+bend*.73);
        vec3 c=vec3(.003,.008,.011)+film*(.008+.038*fresnel);
        c+=vec3(.026,.032,.05)*arc(p+.14*V.xy,.95,.18,.022);
        c+=vec3(.062,.098,.09)*arc(p-.49*V.xy,.88,.25,.012)*smoothstep(.23,.67,p.y);
        c+=vec3(.19,.226,.241)*g(R.x-.55,.27)*g(R.y-.62,.092);
        c+=vec3(.116,.151,.159)*g(R.z+.72,.076)*g(R.y-.03,.56);
        c+=vec3(.097,.153,.177)*g(r-.989,.007);
        c+=vec3(.06,.075,.09)*fresnel;
        if(face>0.)c=mix(c,frontCoat(p,V,R),face);
        c+=light*vec3(.36,.132,.033)*(.21+rim);
        float brightness=max(max(c.r,c.g),c.b);
        float opacity=min(.998,.185+face*.807+.32*side*side+.43*rim+brightness*2.1+.15*fresnel);
        gl_FragColor=vec4(c,opacity*(1.-lab*.7));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
}


const parts=[
  {name:'Filter ring',info:'A threaded lip holds a 72 mm filter in front of the glass.',z:1.29,travel:3.68},
  {name:'Front element',info:'A curved, coated surface gathers light and limits reflections.',z:1.05,travel:2.76},
  {name:'Focus barrel',info:'The ridged grip gives you fine control over the focus distance.',z:.48,travel:1.739},
  {name:'Correction group',info:'Two different glass elements bring colors closer to the same focal plane.',z:.16,travel:.164},
  {name:'Nine-blade iris',info:'Overlapping blades control how much light enters and how much stays in focus.',z:-.127,travel:-.643},
  {name:'Rear element',info:'This final curve bends light toward the image sensor.',z:-.36,travel:-1.46},
  {name:'Aperture ring',info:'Turning this calibrated ring sets the size of the iris opening.',z:-.79,travel:-2.63},
  {name:'Bayonet mount',info:'Three machined tabs lock the lens to the camera. Gold contacts carry lens data.',z:-1.26,travel:-3.74},
]

function makeLens(){
  const group=new T.Group()
  const units=parts.map(({name},i)=>{
    const part=new T.Group()
    part.name=name; part.userData.index=i; group.add(part)
    return part
  })
  const [rim,front,grip,corrector,diaphragm,rear,band,mount]=units
  const steel=(color:number,metalness=.7,roughness=.31)=>new T.MeshStandardMaterial({color,metalness,roughness})
  const metal=steel(0x211f20,.73,.7),edge=steel(0x5b5858,.85,.26),flat=steel(0x171719,.54,.56)
  const black=steel(0x0c0d0e,.12,.66),rubber=steel(0x343336,.048,.93)
  const faceplate=steel(0x282729,.79,.467)
  const satin=finishMap(true)
  metal.map=metal.roughnessMap=faceplate.map=faceplate.roughnessMap=satin
  rubber.map=rubber.roughnessMap=finishMap(false)
  metal.envMapIntensity=.135
  edge.envMapIntensity=.75
  rubber.envMapIntensity=.29
  faceplate.envMapIntensity=.43
  flat.envMapIntensity=.46
  const silver=steel(0xb2adae,.94,.258),gold=steel(0xd39535,.81,.24)
  const accent=steel(0xf86b12,.52,.36)
  accent.emissive.setHex(0x481700)
  function turn(unit:T.Group,material:T.Material,profile:number[][],arc=Math.PI*2,offset=0,resolution=112){
    const sections=Math.max(8,Math.round(resolution*arc/(Math.PI*2)))
    const geo=new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),sections,offset,arc)
    geo.rotateX(Math.PI/2)
    // Keep the physical size of the brushed finish constant over bevels
    // and flat faces, where the lathe's default UV spacing is uneven.
    if(material===metal||material===rubber||material===faceplate){
      const uv=geo.attributes.uv
      for(let i=0;i< uv.count;i++){
        const [r,z]=profile[i%profile.length]
        uv.setY(i,z+r)
      }
    }
    const mesh=new T.Mesh(geo,material)
    unit.add(mesh)
    return mesh
  }
  function ring(unit:T.Group,m:T.Material,r:number,inside:number,z:number,end:number,b=.007){
    b=Math.min((end-z)*.32,(r-inside)*.4,b)
    return turn(unit,m,[
      [r,z+b],[r,z+b*1.6],[r,end-b*1.6],[r,end-b],[r-b,end],[r-b*1.5,end],[inside+b*1.5,end],
      [inside+b,end],[inside,end-b],[inside,end-b*1.5],[inside,z+b*1.5],[inside,z+b],
      [inside+b,z],[inside+b*1.5,z],[r-b*1.5,z],[r-b,z],[r,z+b]
    ])
  }
  function thread(unit:T.Group,r:number,z:number,pitch:number,count:number,step=0){
    const path:number[][]=[]
    for(let i=0;i< count;i++){
      const d=z+i*pitch,u=r+step*i
      path.push([u,d],[u-.009,d+pitch*.32],[u-.009,d+pitch*.65],[u,d+pitch])
    }
    turn(unit,flat,path.reverse(),Math.PI*2,0,72)
  }
  function screws(unit:T.Group,r:number,z:number,count:number,size:number){
    const head=new T.CylinderGeometry(size,size,size*.22,24)
    head.rotateX(Math.PI/2)
    const slot=new T.BoxGeometry(size*1.36,size*.25,size*.05)
    const screws=new T.InstancedMesh(head,edge,count)
    const slots=new T.InstancedMesh(slot,black,count)
    const mx=new T.Matrix4()
    for(let i=0;i< count;i++){
      const a=(i+.5)*Math.PI*2/count
      const x=r*Math.cos(a),y=r*Math.sin(a)
      screws.setMatrixAt(i,mx.makeRotationZ(a*2.25).setPosition(x,y,z))
      slots.setMatrixAt(i,mx.setPosition(x,y,z+.118*size))
    }
    unit.add(screws,slots)
  }
  // Optical surfaces have a radial sag profile, with a polished edge and
  // a second, shallower interface on the sensor side.
  const glasses:T.ShaderMaterial[]=[]
  function glass(unit:T.Group,r:number,z:number,sag:number,curve:number,hero=false){
    const mat=coating(r,curve,hero)
    const profile:number[][]=[]
    const samples=hero?20:14
    for(let i=0;i<=samples;i++){
      const t=i/samples
      profile.push([r*t,z-.024-sag*.33*(1-t*t)])
    }
    profile.push([r+.004,z-.02],[r+.004,z-.004])
    for(let i=samples;i>=0;i--){
      const t=i/samples
      profile.push([r*t,z+sag*(1-t*t)*(1+.09*t*t)])
    }
    const lens=turn(unit,mat,profile)
    // Sort the transparent optics by their own centers, not the shared origin.
    lens.geometry.translate(0,0,-z)
    lens.position.z=z
    glasses.push(mat)
    ring(unit,steel(0x526974,.86,.125),r+.006,r-.006,z-.026,z+.002,.002)
  }

  // A continuous brushed collar and a thin polished bevel around the lettering.
  ring(rim,metal,1.071,.801,.954,1.17,.012)
  ring(rim,metal,1.075,1.034,.956,1.223,.006)
  ring(rim,flat,1.076,1.044,1.211,1.237,.006)
  ring(rim,edge,1.068,1.039,1.23,1.244,.006)
  thread(rim,1.038,1.17,.015,4)
  ring(rim,faceplate,1.041,.8,1.164,1.18,.004)
  ring(rim,edge,1.016,1.01,1.178,1.186,.002)
  ring(rim,edge,.829,.818,1.178,1.185,.003)
  ring(rim,metal,.817,.794,1.17,1.189,.004)
  const letters=bezel();letters.position.z=1.181;rim.add(letters)
  thread(rim,.765,.971,.021,10,.003)
  ring(rim,flat,.818,.785,1.153,1.166,.003)

  glass(front,.776,.872,.153,.89,true)
  ring(front,metal,.841,.765,.82,.895)
  ring(front,edge,.828,.759,.894,.908)
  thread(front,.766,.909,.01,6)
  ring(front,flat,.8,.706,.744,.822)
  glass(front,.707,.736,.081,1.51)

  // Move the complete front cell and mount apart, leaving the glass curvatures
  // and the diameter of the filter threads unchanged at every scroll position.
  const extension=.17
  for(const cell of [rim,front]) for(const obj of cell.children) obj.position.z+=extension
  ring(grip,metal,1.075,.86,1.001,1.123,.01)
  ring(grip,black,1.066,.86,.96,1.001)
  ring(grip,rubber,1.059,.863,.075,.994,.008)
  grip.add(milled(1.092,.073,.996,60,.024,rubber))
  ring(grip,metal,1.072,.867,.024,.078)
  ring(grip,accent,1.077,1.018,.03,.051,.003)
  ring(grip,metal,1.068,.941,-.217,.027)
  grip.add(scale(1.069,-.214,.235,'focus'))
  ring(grip,black,1.058,.941,-.239,-.214)
  thread(grip,.855,.081,.035,22)
  screws(grip,.929,1.122,6,.026)
  // Black baffles prevent stray light from reaching the smaller elements.
  ring(corrector,metal,.843,.675,.063,.431)
  ring(corrector,edge,.855,.704,.304,.37)
  ring(corrector,flat,.813,.663,.43,.45)
  screws(corrector,.745,.451,5,.022)
  glass(corrector,.669,.433,.13,1.36)
  thread(corrector,.669,.101,.021,13)
  glass(corrector,.656,.048,.08,1.85)
  const iris=makeIris()
  iris.group.position.z=parts[4].z
  diaphragm.add(iris.group)
  const chamber=new T.Mesh(new T.CircleGeometry(.626,96),new T.MeshBasicMaterial({color:0x0a0b0e,transparent:true}))
  chamber.position.z=-.188
  diaphragm.add(chamber)
  ring(diaphragm,edge,.921,.882,-.198,-.058)
  ring(diaphragm,metal,.937,.88,-.161,-.087)
  ring(diaphragm,gold,.922,.893,-.067,-.058,.002)
  glass(rear,.64,-.356,.141,1.12)
  ring(rear,edge,.693,.634,-.41,-.337)
  ring(rear,metal,.744,.632,-.476,-.372)
  ring(rear,flat,.709,.58,-.517,-.472)
  ring(band,metal,1.063,.894,-.525,-.232)
  band.add(scale(1.065,-.519,.282,'index'))
  ring(band,black,1.047,.875,-.554,-.523)
  ring(band,metal,1.073,.854,-.837,-.543,.012)
  const dial=scale(1.075,-.821,.269,'aperture');band.add(dial)
  ring(band,flat,1.049,.82,-.899,-.834)
  const dialEdge=milled(1.067,-.894,-.84,117,.016,flat)
  band.add(dialEdge)
  ring(band,metal,1.04,.595,-1.124,-.89,.022)
  thread(band,.817,-1.051,.029,17)
  screws(band,.977,-.231,6,.031)
  ring(mount,flat,1.01,.578,-1.017,-.952)
  ring(mount,silver,.998,.545,-1.165,-1.01,.019)
  // Recessed retention screws around the outer edge of the mount.
  const cap=new T.CylinderGeometry(.033,.035,.012,24)
  const slit=new T.BoxGeometry(.045,.003,.007)
  const caps=new T.InstancedMesh(cap,edge,5)
  const slits=new T.InstancedMesh(slit,black,5)
  const transform=new T.Matrix4()
  for(let i=0;i<5;i++){
    const angle=i*2*Math.PI/5+.71
    const radial=new T.Vector3(Math.cos(angle),Math.sin(angle),0)
    transform.makeRotationZ(angle-Math.PI/2).multiply(new T.Matrix4().makeRotationY(i*.47+.24))
    caps.setMatrixAt(i,transform.setPosition(radial.x*.998,radial.y*.998,-1.075))
    slits.setMatrixAt(i,transform.setPosition(radial.x*1.004,radial.y*1.004,-1.075))
  }
  mount.add(caps,slits)
  ring(mount,edge,.996,.979,-1.143,-1.133,.003)
  ring(mount,edge,1.005,.927,-1.179,-1.173,.002)
  ring(mount,edge,1.009,.911,-1.041,-1.03,.003)
  ring(mount,metal,.803,.5,-1.22,-1.086)
  ring(mount,flat,.651,.489,-1.23,-1.15)
  ring(mount,silver,.83,.652,-1.26,-1.195)
  for(let i=0;i<3;i++)turn(mount,silver,[[.82,-1.253],[.9,-1.253],[.91,-1.24],[.91,-1.18],[.82,-1.18]],1.33,i*2.095)
  screws(mount,.886,-1.01,6,.024)
  for(let i=0;i<10;i++)turn(mount,gold,[[.538,-1.22],[.543,-1.238],[.642,-1.238],[.645,-1.22]],.07,i*.103+2.53)
  glass(mount,.483,-1.197,.067,1.07)
  for(const obj of mount.children) obj.position.z-=extension
  // Use a separate material instance per part so highlighting never bleeds
  // onto adjacent components that happen to use the same metal.
  const proximity={value:1}
  // Reduce the studio bounce on surfaces facing the floor. When the
  // lens opens up the lower surfaces can receive light from both sides.
  function shaded(base:T.MeshStandardMaterial) {
    const m=base.clone()
    m.onBeforeCompile=shader=>{
      shader.uniforms.floorShade=proximity
      // The cut face and bevel reflect long strips of light perpendicular
      // to the circular tool marks. Work in local coordinates for the grain
      // and use the view-space tangent for the moving highlights.
      shader.uniforms.machining={value:base===faceplate?1:base===edge?.77:base===flat?.22:0}
      shader.vertexShader="varying vec3 localPoint, tangentView;
"+shader.vertexShader.replace(
        '#include <begin_vertex>',`
          #include <begin_vertex>
          localPoint=position;
          tangentView=normalMatrix*vec3(position.y,-position.x,0.);`
      )
      shader.fragmentShader="varying vec3 localPoint, tangentView; uniform float floorShade,machining;
"+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
          float h=-vViewPosition.y;
          float contact=smoothstep(-1.23,.47,h);
          float lift=1.-.91*smoothstep(.63,1.16,h);
          float shade=(.28+.72*contact)*lift;
          // Keep the filled engravings and front face readable in the falloff.
          vec3 nWorld=inverseTransformDirection(normal,viewMatrix);
          float face=smoothstep(.53,.81,nWorld.z);
          float ivory=smoothstep(.12,.44,diffuseColor.r);
          float liftFace=face*.51+ivory*.49;
          shade=mix(shade,1.,clamp(liftFace,0.,1.));
          float textureGrain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
          outgoingLight *= mix(1.,shade,floorShade)*(1.+.285*(textureGrain-.5));
          if(machining>0.) {
            float r=length(localPoint.xy);
            vec3 axis=normalize(tangentView+vec3(0.,.0001,0.));
            float sine=dot(axis,normalize(vec3(-.084,-.75,.65)));
            float stripe=sin(r*704.)*.33+sin(r*1292.)*.35+sin(r*425.)*.32;
            float broad=exp(-sine*sine*6.5);
            float fine=exp(-sine*sine*19.);
            float brushed=.18+.44*broad+.42*fine;
            float bevel=1.-smoothstep(.8,.99,machining);
            float catchLight=.022*brushed+.54*fine*bevel;
            float amount=machining*abs(normal.z)*(.65+.35*floorShade);
            float grooves=1.+.44*stripe+.36*(textureGrain-.5);
            outgoingLight+=amount*grooves*vec3(1.,.95,.9)*catchLight;
          }
          #include <opaque_fragment>`
      )
    }
    return m
  }
  const surfaces=units.map(unit=>{
    const shared=new Map< T.MeshStandardMaterial,T.MeshStandardMaterial>()
    unit.traverse(obj=>{
      if(!(obj instanceof T.Mesh))return
      const mat=obj.material
      if(mat instanceof T.MeshStandardMaterial){
        if(!shared.has(mat))shared.set(mat,shaded(mat))
        obj.material=shared.get(mat)
      }
    })
    return Array.from(shared.values()).map(mat=>({mat,base:mat.emissive.clone()}))
  })
  const glow=new T.Color(0xff550b)
  let prev=0
  function pose(progress:number, lab:number,f:number,emphasis:number[]){
    if(Math.abs(prev-f)>.0001){
      prev=f;iris.setStop(f)
      dial.rotation.z=dialRotation(f)
      dialEdge.rotation.z=dial.rotation.z
    }
    // The seam between the focus barrel and aperture collar opens first.
    // Hold the optics in their housings until the two cells are well apart.
    // All offsets are absolute so even a mid-gesture reversal retraces them.
    const split=T.MathUtils.smoothstep(progress,0,.45)
    const spread=T.MathUtils.smoothstep(progress,.46,1)
    proximity.value=1.-T.MathUtils.smoothstep(progress,0,.52)
    chamber.material.opacity=lab
    chamber.visible=lab>.005
    units.forEach((unit,i)=>{
      const frontCell=i<4
      const cellOffset=(frontCell ? 1.29 : -1.42)*split
      unit.position.z=T.MathUtils.lerp(cellOffset,parts[i].travel,spread)
      const unlock=frontCell?0:.16*split*(1-spread)
      unit.rotation.z=unlock+(i===0?-.52:i===7?.56:0)*spread+(i===4?-1.12:0)*lab
      unit.visible=lab<.97||i===4
      surfaces[i].forEach(({mat,base})=>mat.emissive.copy(glow).multiplyScalar(.083*emphasis[i]).add(base))
    })
    glasses.forEach((glass,i)=>{
      glass.uniforms.fNumber.value=f
      glass.uniforms.apart.value=spread
      glass.uniforms.lab.value=lab
      glass.uniforms.light.value=emphasis[[1,1,3,3,5,7][i]]
    })
  }
  return {group,units,pose}
}


const {lerp,smoothstep}=T.MathUtils
const inspection=1.18, depthStart=2.36
function stages(t:number){
  // The full spread is a single scroll position. Ease through it without
  // spending several wheel notches parked on the same frame.
  const u=clamp(t/inspection,0,1)
  return [lerp(u,smoothstep(u,0,1),.36),smoothstep(t,inspection,depthStart)]
}

function createScene(canvas:HTMLCanvasElement){
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true,canvas,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.02
  renderer.outputColorSpace=T.SRGBColorSpace
  const scene=new T.Scene()
  const env=lightStudio(scene)
  const camera=new T.PerspectiveCamera(23,1,.1,400)
  const lens=makeLens()
  const floor=canvas.parentElement?.querySelector< HTMLElement>('.ap-shadow')
  const rearFloor=canvas.parentElement?.querySelector< HTMLElement>('.ap-rear-shadow')
  const orbit=new T.Group()
  const departure=new T.Vector3(),inverse=new T.Quaternion()
  orbit.add(lens.group)
  scene.add(orbit)
  const ray=new T.Raycaster()
  const ndc=new T.Vector2()
  let width=0,height=0,ratio=0
  // Skip identical frames after a pin refresh or when input is idle.
  let lastP=-1,lastQ=-1,lastYaw=0,lastPitch=0,lastF=0
  const lastEmphasis=parts.map(()=>0)
  const point=new T.Vector3()
  // Project the lower edge of each housing, including when it is rotated.
  const foot=new T.Vector3()
  function bottom(z:number,r:number) {
    let x=0,y=-Infinity
    for(let i=0;i<48;i++){
      const angle=i*Math.PI/24
      foot.set(r*Math.cos(angle),r*Math.sin(angle),z)
      foot.applyMatrix4(lens.group.matrixWorld).project(camera)
      if(-foot.y>y){x=foot.x;y=-foot.y}
    }
    return [(1+x)*width*.5,(1+y)*height*.5]
  }
  function castShadow(el:HTMLElement,frontZ:number,rearZ:number,projected:number,lift:number){
    const front=bottom(frontZ,1.075),rear=bottom(rearZ,1.04)
    const dx=rear[0]-front[0],dy=rear[1]-front[1]
    const slope=clamp(dx*dy/(dx*dx+.34*projected*projected),-.24,.24)
    const x=(front[0]+rear[0])*.5
    const floorY=Math.max(front[1]+dx*slope*.5,rear[1]-dx*slope*.5)+(lift-.034)*projected
    const scale=(.79*projected+.48*Math.abs(dx))/300
    el.style.transform=`translate3d(${x}px,${floorY}px,0) skewY(${Math.atan(slope)}rad) scale(${scale}) translate(-50%,-50%)`
  }
  function render(w:number,h:number,t:number,yaw:number,pitch:number,f:number,emphasis:number[],portrait:boolean) {
    const pixelRatio=Math.min(Math.max(1.4,window.devicePixelRatio||1),2,Math.sqrt(1800000/(w*h)))
    const [p,q]=stages(t)
    if(width!==w||height!==h||pixelRatio!==ratio){
      renderer.setDrawingBufferSize(w,h,pixelRatio)
      width=w;height=h;ratio=pixelRatio
    }else if(p===lastP&&q===lastQ&&yaw===lastYaw&&pitch===lastPitch&&f===lastF&&
      emphasis.every((v,i)=>v===lastEmphasis[i]))return
    lastP=p;lastQ=q;lastYaw=yaw;lastPitch=pitch;lastF=f
    emphasis.forEach((v,i)=>{lastEmphasis[i]=v})
    // Start turning the iris while the adjacent elements are still receding.
    // The camera reaches its close-up without an edge-on pause in the middle.
    const exit=q
    const turn=smoothstep(q,.27,1)
    const aspect=w/h
    const a = lerp(lerp(-.682,-1.205,p)+yaw*(1-exit),-.08,turn)
    const b = lerp(lerp(.175,.16,p)+pitch*(1-exit),.047,turn)
    orbit.rotation.z=lerp(portrait?1.04*p:0,0,turn)
    lens.group.rotation.set(b,a,0,'YXZ')
    lens.pose(p,q,f,emphasis)
    // Keep the departing cells on the original optical axis in camera space.
    // Otherwise they swing back into view when the iris turns face-on.
    departure.set(-.93,-.16,.35).applyQuaternion(inverse.copy(lens.group.quaternion).invert())
    lens.units.forEach((unit,i)=>{
      const travel=Math.sign(4-i)*10*exit
      unit.position.x=departure.x*travel
      unit.position.y=departure.y*travel
      unit.position.z+=departure.z*travel
      unit.visible=i===4||exit<1
    })
    // Track the iris as its neighboring elements slide away.
    lens.group.position.set(0,0,-(parts[4].z+lens.units[4].position.z)*exit).applyQuaternion(lens.group.quaternion)
    const short=portrait&&h<=620
    const spread=portrait?Math.max(short?22.1:h<760?17.9:16.55,5.8/aspect):Math.max(5.8,11.77/aspect)
    const home=portrait?Math.max(6.62,3.93/aspect):Math.max(3.78,6.19/aspect)
    const close=portrait?Math.max(short?12.6:8.65,3.7/aspect):Math.max(4.9,6.12/aspect)
    const size=lerp(lerp(home,spread,p),close,exit)
    const centerShift=1-(1-p)**2.4
    const cx=portrait?lerp(.511,short?.34:.5,exit):lerp(lerp(.681,.507,centerShift),.267,exit)
    const cy=portrait?lerp(lerp(.535,short?.435:.458,p),short?.301:.269,exit):lerp(lerp(.488,.479,p),h<379?.418:.453,exit)
    camera.fov=12.6-2.6*p*(1-exit)
    camera.position.z=size/(2*Math.tan(camera.fov*Math.PI/360))
    camera.setViewOffset(w,h,(.5-cx)*w,(.5-cy)*h,w,h)
    renderer.render(scene,camera)
    if(floor&&rearFloor){
      // One contact patch becomes two as the barrel unlocks. Lift the
      // shadows away from the rims and fade them before the optics fan out.
      const separated=smoothstep(p,0,.31)
      const strength=1-smoothstep(p,0,.77)
      floor.style.opacity=String(strength)
      rearFloor.style.opacity=String(strength*separated)
      if(strength>0){
        const front=lens.units[2].position.z, back=lens.units[6].position.z
        castShadow(floor,1.39+front,lerp(-1.12,-.21+front,separated),h/size,.14*separated)
        if(separated>0)castShadow(rearFloor,-.26+back,-1.12+back,h/size,.21*separated)
      }
    }
  }
  function hit(x:number,y:number){
    ndc.set(x*2/width-1,1-y*2/height)
    ray.setFromCamera(ndc,camera)
    const hits=ray.intersectObjects(lens.units,true)
    for(const {object} of hits){
      let node:T.Object3D|null=object
      while(node&&node.userData.index===undefined)node=node.parent
      if(node?.visible)return node.userData.index as number
    }
    // A tap in the open center of a ring should still pick that ring.
    // Prefer the actual surface hit when two components overlap.
    let active=-1, distance=Math.max(23,Math.min(width,height)*.091)
    lens.units.forEach((item,i)=>{
      if(!item.visible)return
      const [cx,cy]=center(i)
      const d=Math.hypot(cx-x,cy-y)
      if(d< distance){active=i;distance=d}
    })
    return active
  }
  function center(i:number){
    const item=lens.units[i]
    point.set(0,0,parts[i].z)
    item.localToWorld(point)
    point.project(camera)
    return [(point.x+1)*width*.5,(1-point.y)*height*.5]
  }
  function dispose(){
    scene.traverse(obj=>{
      if(!(obj instanceof T.Mesh))return
      obj.geometry.dispose()
      obj.material.map?.dispose()
      obj.material.dispose()
      if(obj instanceof T.InstancedMesh)obj.dispose()
    })
    env.dispose();renderer.dispose()
  }
  return {render,hit,center,dispose}
}


gsap.registerPlugin(ScrollTrigger,ScrollToPlugin)

const stops=[1.4,2,2.8,4,5.6,8,11,16]
const clamp=(x:number,min=0,max=1)=>Math.min(max,Math.max(min,x))
const depthSpan=1.24,end=depthStart+depthSpan
const targets=[0,inspection,depthStart,end]
const last=stops.length-1

// Equal travel on the engraved scale corresponds to geometric changes in f.
function apertureAt(index:number){
  const i=Math.min(last-1,Math.floor(index))
  return stops[i]*Math.pow(stops[i+1]/stops[i],index-i)
}
function connect(root:HTMLElement,events:{
  onChapter:(chapter:number)=>void, onPart:(i:number)=>void, unavailable:()=>void,
  onStop:(i:number)=>void, onEnd:(done:boolean)=>void
}){
  const viewport=root.querySelector< HTMLElement>('.ap-scene')!
  const canvas=root.querySelector('canvas')!
  const media=window.matchMedia('(prefers-reduced-motion: reduce)')
  const scroller=root.closest< HTMLElement>('[data-ap-scroll]')??window
  let trigger:ScrollTrigger
  const scrollExtent=end
  const shadow=root.querySelector< HTMLElement>('.ap-shadow')!
  const bar=root.querySelector< HTMLElement>('.ap-progress')!
  const tick=root.querySelector< HTMLElement>('.ap-ticks b')!
  const photo=root.querySelector< HTMLElement>('.ap-frame')!
  const labPanel=root.querySelector< HTMLElement>('.ap-lab')!
  const breakdown=root.querySelector< HTMLElement>('.ap-breakdown')!
  let shownStop=2,atEnd=false,previousIndex=-1
  const abort=new AbortController()
  const {signal}=abort
  let scene:ReturnType< typeof createScene>|undefined
  try{
    if(canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'}))scene=createScene(canvas)
  }catch(e){console.warn('Switching to rendered lens views',e)}
  if(!scene)events.unavailable()
  canvas.addEventListener('webglcontextlost',()=>{
    scene?.dispose();scene=undefined
    pointer=null;events.unavailable();invalidate()
  },{signal})
  let drawing=false,progress=0,targetProgress=0,width=0,height=0,portrait=false
  let yaw=0,pitch=0,goalX=0,goalY=0
  let tween:gsap.core.Tween|null=null
  let pointer:{id:number;x:number;y:number;ax:number;ay:number;moved:boolean}|null=null
  let selected=-1,chapter=-1
  let pendingHover:PointerEvent|undefined
  let over=false
  const highlight=parts.map(()=>0)
  function invalidate(){
    // Flush once after ScrollTrigger has updated the scroll position. Scheduling
    // a second rAF from its update callback can skip every other scroll frame.
    if(!drawing){drawing=true;gsap.ticker.add(draw)}
  }
  const values=new Map< string,number>()
  function update(k:string,v:number,element=viewport){
    if(values.get(k)===v)return
    values.set(k,v)
    element.style.setProperty('--'+k,String(v))
  }
  function aperture(lab:number){
    // The iris opens during the camera move. Once the photo has settled,
    // the remaining travel closes it through all seven intervals.
    const u=clamp((progress-depthStart)/depthSpan)
    const opening=clamp(lab/.42)
    const index=progress< depthStart?2*(1-opening*opening*(3-2*opening)):last*u
    const nearest=Math.round(index)
    const f=apertureAt(index)
    if(index!==previousIndex){
      tick.style.transform='translate3d('+(index/last*100)+'%,0,0)'
      // Hold the photo at its opening blur until the entire dial is visible.
      const blur=progress<=depthStart?1.596875:1.75*(1.4/f-1.4/16)
      photo.style.setProperty('--blur',Math.max(0,blur).toFixed(6))
      previousIndex=index
    }
    if(shownStop!==nearest){shownStop=nearest;events.onStop(nearest)}
    const done=nearest===last
    if(done!==atEnd){atEnd=done;events.onEnd(done)}
    return f
  }
  function choose(i:number){
    if(i===selected)return
    selected=i
    events.onPart(i)
    invalidate()
  }
  function draw(_time:number,delta:number){
    const dt=clamp(delta/1000,.001,.06)
    let moving=false
    function approach(x:number,y:number,rate:number,tolerance=.00045){
      if(media.matches||Math.abs(y-x)< tolerance)return y
      moving=true
      return x+(y-x)*(1-Math.exp(-rate*dt))
    }
    progress=approach(progress,targetProgress,13,.00015)
    yaw=approach(yaw,goalX,pointer?27:14)
    pitch=approach(pitch,goalY,pointer?27:14)
    const [opened,lab]=stages(progress)
    const stop=aperture(lab)
    const next=lab>.43?2:opened>.62?1:0
    if(chapter!==next){
      chapter=next
      if(chapter!==1)choose(-1)
      events.onChapter(next)
    }
    // Clear the heading before the front housing travels across its right edge.
    const fadeSpan=portrait ? .31 : .15+.16*clamp((width/height-1.65)/.5)
    const home=clamp(1-opened/fadeSpan)
    const inside=clamp((opened-.66)*4)*(1-clamp(lab*4))
    const sample=clamp((lab-.4)*1.78)
    if(!scene){
      const cells=clamp((opened-.16)/.22)
      const spread=clamp((opened-.55)/.26)
      update('front-poster',1-cells)
      update('cells-poster',cells-spread)
      update('parts-poster',spread*(1-lab))
      update('iris-poster',lab)
      shadow.style.opacity=String(1-cells)
    }
    update('home',home);update('inspect',inside,breakdown);update('sample',sample,labPanel)
    bar.style.transform='scaleX('+progress/end+')'
    const interactive=inside>.5?'parts':home>.4?'home':sample>.6?'lab':'moving'
    if(viewport.dataset.view!==String(next))viewport.dataset.view=String(next)
    if(viewport.dataset.interactive!==interactive)viewport.dataset.interactive=interactive
    if(pendingHover){
      const index=hit(pendingHover)
      pendingHover=undefined
      if(index>=0||over){choose(index);over=index>=0}
    }
    for(let i=0;i< parts.length;i++)highlight[i]=approach(highlight[i],i===selected?inside:0,18)
    if(width&&height&&scene){
      scene.render(width,height,progress,yaw,pitch,stop,highlight,portrait)
      if(selected>=0){
        const [x,y]=scene.center(selected)
        update('pin-x',x);update('pin-y',y)
      }
      if(!viewport.dataset.ready)viewport.dataset.ready='true'
    }
    if(!moving&&!pendingHover){gsap.ticker.remove(draw);drawing=false}
  }
  // The browser scrollbar is the only playhead, including manual dial input.
  function scrub(self:ScrollTrigger){
    // A pin at the top of the document has a tiny negative start offset.
    // Every position has a pose, including with reduced motion. Disable
    // autoplay and momentum there, but never quantize a manual scroll.
    const t=self.progress<.00001?0:clamp(self.progress*scrollExtent,0,end)
    if(t!==targetProgress){
      if(!pointer){
        const decay=Math.exp(-Math.abs(t-targetProgress)*8)
        goalX*=decay;goalY*=decay
      }
      if(over){choose(-1);over=false}
      targetProgress=t;invalidate()
    }
  }
  function mountScroll(){
    // The same pin drives separation, iris reveal and the focus sweep.
    trigger=ScrollTrigger.create({
      scroller,trigger:root,start:'top top',
      end:()=>'+='+Math.max(1,root.offsetHeight-viewport.clientHeight),
      onUpdate:scrub,onRefresh:scrub
    })
    scrub(trigger)
  }
  function unmountScroll(){
    trigger.kill()
  }
  function measure(){
    width=viewport.clientWidth;height=viewport.clientHeight
    portrait=width<=height
    viewport.dataset.portrait=String(portrait)
    invalidate()
  }
  function reset(){
    goalX=0;goalY=0;choose(-1);invalidate()
  }
  function cancel(){
    tween?.kill();tween=null
  }
  const scrollYFor=(t:number)=>Math.max(0,trigger.start+(trigger.end-trigger.start)*t/scrollExtent)
  function setStop(i:number){
    cancel()
    const destination=scrollYFor(depthStart+depthSpan*clamp(i,0,last)/last)
    scroller.scrollTo({top:Math.round(destination),behavior:'instant'})
    trigger.update()
  }
  function go(to:number){
    cancel()
    reset()
    const destination=scrollYFor(targets[to])
    if(media.matches||trigger.scroll()< trigger.start-height||trigger.scroll()>trigger.end+height){
      scroller.scrollTo({top:destination,behavior:'instant'})
      trigger.update()
    }else{
      // Move the native scrollbar so the next wheel gesture can take over
      // anywhere, even during a jump between views.
      const distance=Math.abs(progress-targets[to])
      const lead=.16
      tween=gsap.to(scroller,{
        scrollTo:{y:destination,autoKill:true},
        duration:.79+distance*.32-lead,ease:'power1.inOut',
        onComplete:()=>{tween=null}
      })
    }
  }
  function hit(e:PointerEvent){
    if(viewport.dataset.interactive!=='parts'||!scene)return -1
    const rect=canvas.getBoundingClientRect()
    return scene.hit(e.clientX-rect.left,e.clientY-rect.top)
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!scene||!e.isPrimary||e.button!==0||chapter===2)return
    cancel()
    pendingHover=undefined
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,ax:yaw,ay:pitch,moved:false}
    canvas.setPointerCapture(e.pointerId)
  },{signal})
  canvas.addEventListener('pointermove',e=>{
    if(!pointer){
      if(e.pointerType==='mouse'&&chapter===1&&!tween){
        // High-polling mice can deliver several events per frame. Raycast
        // only once, for the latest pointer position.
        pendingHover=e
        invalidate()
      }
      return
    }
    if(e.pointerId!==pointer.id)return
    const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
    if(!pointer.moved&&Math.hypot(dx,dy)<4)return
    pointer.moved=true;over=false;choose(-1)
    const k=4.2/Math.min(width,height)
    goalX=pointer.ax+dx*k
    goalY=clamp(pointer.ay+dy*k,-1.56,1.2)
    invalidate()
  },{signal})
  canvas.addEventListener('pointerleave',()=>{
    pendingHover=undefined
    if(!pointer&&over){choose(-1);over=false}
  },{signal})
  canvas.addEventListener('pointerup',e=>{
    if(!pointer||e.pointerId!==pointer.id)return
    if(!pointer.moved&&chapter===1){
      const i=hit(e)
      choose(i===selected&&!over?-1:i)
      over=false
    }
    pointer=null
  },{signal})
  canvas.addEventListener('lostpointercapture',()=>{pointer=null},{signal})
  canvas.addEventListener('keydown',e=>{
    if(['Home','ArrowLeft','ArrowRight'].includes(e.key))cancel()
    if(e.key==='Home'){e.preventDefault();reset()}
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      const amount=e.key==='ArrowLeft'?-1:1
      if(chapter===1)choose((selected<0?(amount>0?0:parts.length-1):selected+amount+parts.length)%parts.length)
      else goalX+=amount*.27
      invalidate()
    }
  },{signal})
  const ro=new ResizeObserver(measure)
  ro.observe(viewport)
  window.addEventListener('resize',measure,{signal})
  root.addEventListener('wheel',cancel,{signal,passive:true})
  root.addEventListener('touchstart',cancel,{signal,passive:true})
  window.addEventListener('keydown',e=>{
    if(document.querySelector('dialog[open]')||root.getBoundingClientRect().bottom<=0)return
    if(e.key==='Escape')reset()
    if(['PageDown','PageUp','ArrowDown','ArrowUp','Home','End',' '].includes(e.key))cancel()
  },{signal})
  media.addEventListener('change',()=>{
    cancel()
    const y=trigger.scroll()
    unmountScroll()
    mountScroll()
    scroller.scrollTo({top:y,behavior:'instant'})
    trigger.update()
    scrub(trigger)
    invalidate()
  },{signal})
  measure()
  mountScroll()
  progress=targetProgress
  // A single short turn catches the softbox in the glass. The first input
  // hands the angle to the visitor, and no frames run while the lens is idle.
  if(scene&&!media.matches&&targetProgress===0&&root.getBoundingClientRect().top===0){
    const intro={turn:0}
    tween=gsap.to(intro,{turn:1,duration:1.65,ease:'sine.inOut',
      onUpdate:()=>{
        const arc=Math.sin(intro.turn*Math.PI)
        yaw=goalX=arc*.27
        pitch=goalY=arc*-.075
        invalidate()
      },
      onComplete:()=>{tween=null}
    })
  }
  return {
    go,cancel,setStop,reset:()=>{cancel();reset();if(chapter===2)setStop(2)},
    choose:(i:number)=>{over=false;choose(i)},
    dispose:()=>{cancel();abort.abort();ro.disconnect();unmountScroll();gsap.ticker.remove(draw);scene?.dispose()}
  }
}


const views=['Overview','Inside the lens','Depth of field']
const specs=[
  ['Focal length','50 mm'],['Format','Full frame'],['Aperture range','f/1.4 – f/16'],
  ['Diaphragm','9 curved blades'],['Optical construction','6 elements in 4 groups'],
  ['Minimum focus','0.4 m'],['Filter thread','Ø 72 mm'],['Mount','Bayonet']
]

function Logo(){
  return <svg width="32" height="32" viewBox="-20 -20 40 40" fill="currentColor" aria-hidden>
    {Array.from({length:6},(_,i)=><path key={i} transform={'rotate('+i*360/6+')'} d="M-17.41 -7.6 A19 19 0 0 1 -3.48 -18.68 L2.91 -7.6 Z"/>)}
  </svg>
}

function Dial({value,onChange}:{value:number;onChange:(i:number)=>void}){
  return <div className="ap-dial">
    <div className="ap-ticks" aria-hidden>
      {Array.from({length:43},(_,i)=><i key={i} className={i%6===0?'ap-major':i%3===0?'ap-minor':''}/>)}
      <b/>
    </div>
    <div className="ap-numbers">
      {stops.map((f,i)=><button type="button" key={f} onClick={()=>onChange(i)} aria-pressed={value===i} aria-label={'Set f/'+f}>{f}</button>)}
    </div>
    <input type="range" min="0" max="7" step="1" value={value} onChange={e=>onChange(+e.currentTarget.value)}
      aria-label="Aperture" aria-valuetext={'f/'+stops[value]}/>
  </div>
}

// Cache progressively softer versions of the same photograph. The browser
// only blends textures during a scroll, including when the focus is reversed.
const radii=[.07,.16,.32,.56,.96,1.596875]
function FocusLayers({source,foreground=false}:{source:string;foreground?:boolean}){
  const layers=useRef< HTMLDivElement>(null)
  useEffect(()=>{
    const stack=layers.current!
    const image=stack.parentElement!.querySelector('img')!
    const sky=foreground?null:new Path2D('M0 0h1000v1000H0Z '+photoPath)
    const scratch=document.createElement('canvas')
    let frame=0,cancelled=false
    // Start at the wide-open end. The softest layers need very few pixels.
    let i=radii.length-1
    function bake(){
      if(cancelled)return
      const layer=stack.children[i] as HTMLCanvasElement
      const radius=radii[i]/100*(foreground ? .89 : 1)
      const w=layer.width=scratch.width=Math.min(1152,Math.ceil(2/radius))
      const h=layer.height=scratch.height=Math.round(w*photoHeight/photoWidth)
      const input=scratch.getContext('2d',{willReadFrequently:true})
      const output=layer.getContext('2d',{willReadFrequently:true})
      if(!input||!output)return
      if(sky){
        // Exclude the yellow jacket before blurring the landscape so its
        // colour never leaks past the outline of the in-focus hiker.
        input.scale(w/1000,h/1000)
        input.clip(sky,'evenodd')
        input.resetTransform()
      }
      input.imageSmoothingQuality='high'
      input.drawImage(image,0,0,w,h)
      output.fillStyle='#252527'
      output.fillRect(0,0,w,h)
      if('filter' in output)output.filter='blur('+(w*radius)+'px)'
      else layer.style.filter='blur('+(radius*100)+'cqw)'
      output.drawImage(scratch,0,0)
      if(--i>=0)frame=requestAnimationFrame(bake)
      else scratch.width=0
    }
    image.decode().then(()=>{if(!cancelled)frame=requestAnimationFrame(bake)}).catch(()=>{})
    return ()=>{cancelled=true;cancelAnimationFrame(frame)}
  },[source,foreground])
  return <div ref={layers} className={foreground?'ap-defocus':'ap-background'} aria-hidden>
    {radii.map((r,i)=>{
      const previous=radii[i-1]??0
      return <canvas key={r} style={{opacity:`clamp(0, (var(--blur,1.596875) - ${previous}) / ${r-previous}, 1)`}}/>
    })}
  </div>
}

function Photo({value,assetBase,far,onFocusChange}:{
  value:number;assetBase:string;far:boolean;onFocusChange:(far:boolean)=>void
}){
  const id='hiker-'+useId().replace(/[^a-z0-9]/gi,'')
  const [failed,setFailed]=useState(false)
  const [attempt,retry]=useState(0)
  const source=asset(assetBase,'focus.jpg',attempt)
  const label=far?'Lake':'Hiker'
  return <figure className="ap-photo">
    <div className="ap-frame" data-far={far} style={{aspectRatio:photoWidth+'/'+photoHeight}}>
      {failed?<button className="ap-retry" type="button" onClick={()=>{retry(attempt+1);setFailed(false)}}>Reload photo <RotateCcw size={16}/></button>:<>
      <svg width="0" height="0" aria-hidden>
        <defs><clipPath id={id} clipPathUnits="objectBoundingBox">
          <path transform="scale(.001)" d={photoPath}/>
        </clipPath></defs>
      </svg>
      <img src={source} alt={photoAlt} onError={()=>setFailed(true)}/>
      <FocusLayers source={source}/>
      <img src={source} alt="" className="ap-ground"/>
      <img src={source} alt="" style={{clipPath:'url(#'+id+')'}}/>
      {/* On a distant focus pull the blur must extend past the subject's silhouette. */}
      <div className="ap-distant">
        <img src={source} alt=""/>
        <FocusLayers source={source} foreground/>
      </div>
      <button className="ap-refocus" type="button" aria-label={far?'Focus on the hiker':'Focus on the lake'}
        onClick={()=>onFocusChange(!far)}>
        <span className="ap-sight" aria-hidden><i/><i/><i/><i/></span>
        <span className="ap-focus-caption"><span/>Focus on {far?'hiker':'lake'}</span>
      </button>
      </>}
    </div>
    <figcaption>
      <span>f/{stops[value]} &nbsp; · &nbsp; {label}</span>
      <a href={photoUrl} target="_blank" rel="noreferrer">{photoCredit} <ArrowUpRight size={12}/></a>
    </figcaption>
  </figure>
}

type LensHandle={go:(view:number)=>void}
type Destination='gallery'|'specs'
export function Aperture({assetBase="",ref,visit,accentColor="#ff632c",showSpecifications=true}:{
  accentColor?:string; showSpecifications?:boolean;
  assetBase?:string;ref?:React.Ref< LensHandle>;visit?:(to:Destination)=>void
}){
  const track=useRef< HTMLElement>(null)
  const specsPanel=useRef< HTMLDialogElement>(null)
  const controls=useRef< ReturnType< typeof connect>|null>(null)
  const [chapter,show]=useState(0)
  const [index,pick]=useState(-1)
  const [value,setValue]=useState(2)
  const [atEnd,finish]=useState(false)
  const [far,focusFar]=useState(false)
  const [still,setStill]=useState(false)
  const [full,setFull]=useState(false)
  const [canExpand,setCanExpand]=useState(false)
  useEffect(()=>{
    const engine=connect(track.current!,{onChapter:show,onPart:pick,onStop:setValue,onEnd:finish,unavailable:()=>setStill(true)})
    controls.current=engine
    const onFull=()=>setFull(Boolean(document.fullscreenElement))
    setCanExpand(document.fullscreenEnabled)
    document.addEventListener('fullscreenchange',onFull)
    return ()=>{engine.dispose();document.removeEventListener('fullscreenchange',onFull)}
  },[])
  const go=(i:number)=>controls.current?.go(i)
  useImperativeHandle(ref,()=>({go(i){
    controls.current?.go(i)
    track.current?.querySelectorAll< HTMLButtonElement>('nav button')[i]?.focus({preventScroll:true})
  }}),[])
  function leave(section:Destination){
    controls.current?.cancel()
    visit?.(section)
  }
  const stop=(i:number)=>controls.current?.setStop(i)
  function cycle(dir:number){
    const i=index<0?(dir>0?0:parts.length-1):(index+dir+parts.length)%parts.length
    controls.current?.choose(i)
  }
  const current=parts[index]
  async function fullscreen(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    }catch{setCanExpand(false)}
  }
  return <section className="ap-track" ref={track} style={{"--orange":accentColor} as React.CSSProperties} aria-label="Aperture interactive lens" data-site={Boolean(visit)}>
    <div className="ap-scene" data-still={still}>
      <style>{apertureStyles}</style>
      <div className="ap-studio" aria-hidden><div className="ap-grain"/></div>
      <div className="ap-shadow" aria-hidden/>
      <div className="ap-shadow ap-rear-shadow" aria-hidden/>
      <img className="ap-poster" src={asset(assetBase,'lens.webp')} alt="" fetchPriority="high"/>
      {still&&<>
        <img className="ap-cells" src={asset(assetBase,'cells.webp')} alt="Front and rear sections of the lens"/>
        <img className="ap-assembly" src={asset(assetBase,'assembly.webp')} alt="Exploded view of the eight lens sections"/>
        <img className="ap-iris" src={asset(assetBase,'iris-'+value+'.webp')} alt="The nine-blade iris"/>
      </>}
      <canvas tabIndex={chapter===2||still?-1:0} role="img" aria-label={chapter===0?'50mm prime lens. Drag to rotate or use the left and right arrow keys.':chapter===1?'Exploded lens. Hover over a part or use the arrow keys to inspect.':'Nine-blade iris, f/'+stops[value]}/>
      <header>
        <button type="button" className="ap-brand" onClick={()=>go(0)} aria-label="Aperture overview"><Logo/>Aperture</button>
        <nav aria-label="Lens views">
          {views.map((label,i)=><button key={label} type="button" onClick={()=>go(i)} aria-current={i===chapter?'step':undefined}>{label}</button>)}
          {visit&&<button type="button" onClick={()=>leave('gallery')}>Gallery</button>}
        </nav>
        {showSpecifications&&<button className="ap-spec" type="button" aria-label="Specifications" aria-haspopup={visit?undefined:'dialog'} onClick={()=>visit?leave('specs'):specsPanel.current?.showModal()}>
          Specifications <ArrowUpRight size={16}/>
        </button>}
      </header>
      <div className="ap-copy" inert={chapter!==0}>
        <div className="ap-overline">Full-frame prime</div>
        <h1>50mm<br/><span>F1.4</span></h1>
        <button className="ap-action" type="button" onClick={()=>go(1)}><Layers size={18} strokeWidth={1.7}/>Exploded view</button>
      </div>
      <div className="ap-breakdown" inert={chapter!==1}>
        <div className="ap-examine">
          <button type="button" className="ap-round" onClick={()=>cycle(-1)} aria-label="Previous lens part"><ChevronLeft/></button>
          <div aria-live="polite" aria-atomic="true">
            <h2>{current?.name??'Inside the lens'}</h2>
            <p>{current?.info??(still?'Use the arrows to inspect each part.':'Hover or tap a part to see how it works.')}</p>
          </div>
          <button type="button" className="ap-round" onClick={()=>cycle(1)} aria-label="Next lens part"><ChevronRight/></button>
        </div>
        {current&&!still&&<i className="ap-dot" aria-hidden/>}
      </div>
      <div className="ap-lab" inert={chapter!==2}>
        <div className="ap-setting">
          <div className="ap-overline">Aperture</div>
          <output aria-live="polite">f/{stops[value]}</output>
          <Dial value={value} onChange={stop}/>
          <p>Scroll or drag the dial to change the depth of field.</p>
        </div>
        <Photo value={value} assetBase={assetBase} far={far} onFocusChange={focusFar}/>
      </div>
      <footer>
        <button type="button" className="ap-scroll" onClick={()=>atEnd&&visit?leave('gallery'):go(atEnd?0:chapter+1)}>
          <span>{atEnd&&!visit?<ArrowUp size={16}/>:<ArrowDown size={16}/>}</span>
          {chapter===0?'Scroll to explore':chapter===1?'Test aperture':!atEnd?'Scroll for more depth':visit?'Field gallery':'Back to top'}
        </button>
        {chapter===0&&!still&&<span className="ap-drag"><Rotate3d size={20} strokeWidth={1.45}/>Drag to rotate</span>}
        <div className="ap-tools">
          {(!still||chapter===2)&&<button type="button" className="ap-round" title="Reset view" aria-label="Reset view" onClick={()=>{controls.current?.reset();focusFar(false)}}><RotateCcw/></button>}
          {canExpand&&<button type="button" className="ap-round" title={full?'Exit fullscreen':'Fullscreen'} aria-label={full?'Exit fullscreen':'Fullscreen'} onClick={fullscreen}>{full?<Minimize/>:<Expand/>}</button>}
        </div>
      </footer>
      <div className="ap-progress" aria-hidden/>
      {!visit&&<dialog ref={specsPanel} aria-label="Lens specifications" onClick={e=>{if(e.target===specsPanel.current)specsPanel.current.close()}}>
        <div>
          <div className="ap-overline">Specifications</div>
          <h2>50mm F1.4</h2>
          <button className="ap-round" type="button" aria-label="Close specifications" onClick={()=>specsPanel.current?.close()}><X/></button>
          <dl>{specs.map(([name,v])=><div key={name}><dt>{name}</dt><dd>{v}</dd></div>)}</dl>
        </div>
      </dialog>}
    </div>
  </section>
}

const apertureStyles=`.ap-track {
  --orange:#ff632c; --paper:#f7f6f2; --secondary:#b2b2b4; --edge:#ffffff30;
  position:relative; height:520vh; height:520svh;
  color:var(--paper); background:#101011; color-scheme:dark;
  font:500 14px/1.4 'Manrope Variable',Arial,sans-serif;
  -webkit-font-smoothing:antialiased; letter-spacing:-.018em;
}
.ap-track * {box-sizing:border-box}
.ap-track[data-site=true]{height:566vh;height:566svh}
.ap-track :where(h1,h2,p,figure,dl,dd){margin:0}
.ap-track button{color:inherit; font:inherit; letter-spacing:inherit; background:none; padding:0; border:0; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:10px; transition:background .2s,color .2s,border-color .2s}
.ap-track :focus-visible{outline:2px solid var(--orange);outline-offset:5px}
.ap-track ::selection{color:#101010;background:var(--orange)}
.ap-scene {
  --home:1;--inspect:0;--sample:0;
  --gutter:clamp(30px,4.7vw,96px);--space:clamp(20px,4.8svh,60px);
  --mono:'SFMono-Regular',Consolas,'Liberation Mono',monospace;
  isolation:isolate; position:relative; width:100%; height:100vh; height:100svh; overflow:hidden;
  background:#0c0c0e; user-select:none; -webkit-tap-highlight-color:transparent;
}
.ap-studio,.ap-grain,.ap-scene>canvas,.ap-breakdown,.ap-lab {
  position:absolute; inset:0; width:100%; height:100%; pointer-events:none;
}
.ap-studio {
  isolation:isolate;
  background:
    linear-gradient(94deg,#0f0e11ab 0%,#16151866 27%,transparent 50%),
    radial-gradient(ellipse 60% 65% at 60% 58%,#625d603a,transparent 96%),
    linear-gradient(179deg,#1b1a1d 0%,#262528 31%,#363336 67%,#29272a 100%);
}
.ap-shadow {
  position:absolute;pointer-events:none;left:66.7%;top:calc(50.2% + min(17.6vw,28.8svh));
  width:min(74.4vw,121svh);aspect-ratio:4.65;
  transform:translate(-50%,-50%) skewY(-10deg);will-change:transform,opacity;
  background:
    radial-gradient(ellipse 32.26% 22.5%,#000f,#020202d9 50%,transparent 100%),
    radial-gradient(ellipse 38.39% 36% at 52.5% 45%,#000e,#01010294 47%,transparent 100%),
    radial-gradient(ellipse 48.71% 48%,#0303039c,transparent);
}
.ap-scene[data-ready=true][data-still=false] .ap-shadow{width:930px;left:0;top:0;transform-origin:0 0}
.ap-rear-shadow{opacity:0}
.ap-scene[data-still=true] .ap-rear-shadow{display:none}
.ap-grain {
  opacity:.158; mix-blend-mode:soft-light;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='150' height='150'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.84' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Cpath fill='white' filter='url(%23a)' d='M0 0h150v150H0z'/%3E%3C/svg%3E");
}
.ap-poster,.ap-cells,.ap-assembly,.ap-iris{position:absolute;pointer-events:none;transform:translate(-50%,-50%)}
.ap-cells{width:min(116vw,160svh);left:47%;top:49%;opacity:var(--cells-poster,0)}
.ap-poster{width:min(58.6vw,95.95svh);left:66.7%;top:50.2%;opacity:var(--front-poster,1)}
.ap-scene[data-ready=true]:not([data-still=true]) .ap-poster{display:none}
.ap-assembly{width:min(95.9vw,194.6svh);left:50%;top:48%;opacity:var(--parts-poster,0)}
.ap-iris{width:min(31vw,40svh);left:26.7%;top:45.3%;opacity:var(--iris-poster,0)}
.ap-scene>canvas{pointer-events:auto;cursor:grab;touch-action:pan-y pinch-zoom}
.ap-scene>canvas:focus-visible{outline-offset:-3px}
.ap-scene>canvas:active{cursor:grabbing}
:is(.ap-scene[data-view="2"],.ap-scene[data-still="true"])>canvas{pointer-events:none;cursor:auto}
.ap-scene[data-still=true]>canvas {visibility:hidden}
.ap-scene header,.ap-scene footer {
  position:absolute; left:var(--gutter); right:var(--gutter);
  display:flex; align-items:center; justify-content:space-between;
}
.ap-scene header{top:var(--space); z-index:2}
.ap-scene .ap-brand {font-size:clamp(21px,1.8vw,32px);font-weight:730;letter-spacing:-.055em;gap:10px}
.ap-brand svg {color:var(--orange);width:1.4em;height:1.4em;transition:transform .48s cubic-bezier(.26,.65,.35,1)}
.ap-brand:hover svg{transform:rotate(60deg)}
.ap-scene nav{position:absolute;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:clamp(24px,3.2vw,58px);white-space:nowrap}
.ap-scene nav button{height:44px;position:relative;font-size:clamp(13px,1vw,16px);font-weight:560;color:var(--secondary)}
.ap-scene nav button::before{content:'';width:6px;height:6px;border-radius:50%;background:var(--orange);position:absolute;left:-13px;opacity:0}
.ap-scene nav button[aria-current]::before{opacity:1}
.ap-scene nav :is(button[aria-current],button:hover){color:var(--paper)}
.ap-scene .ap-spec,.ap-scene .ap-round {border:1px solid var(--edge);border-radius:50px;background:#0d0e100f}
.ap-scene .ap-spec{height:43px; padding:0 19px; font-size:13px; font-weight:600}
.ap-scene .ap-round{width:42px;height:42px;flex-shrink:0}
.ap-round svg{width:17px;height:17px;stroke-width:1.6}
.ap-scene :is(.ap-round,.ap-spec):hover{background:#ffffff14; border-color:#ffffff65}
.ap-copy {
  position:absolute;top:49.5%;left:7.55%;pointer-events:none;opacity:var(--home);
  will-change:transform,opacity;
  transform:translate(calc(-8% + 8%*var(--home)),-50%);
}
.ap-overline {display:flex;align-items:center;gap:13px;font:500 clamp(11px,.92vw,14px)/1.2 var(--mono);
  color:#d5d5d5;text-transform:uppercase;letter-spacing:.145em}
.ap-overline::before{content:'';width:29px; height:2px;background:var(--orange)}
.ap-copy h1 {
  font-size:clamp(70px,min(10.3vw,17.1svh),222px);font-weight:520;line-height:.99;
  letter-spacing:-.088em; margin:.17em 0 .36em -.046em;
}
.ap-copy h1 span{color:#a5a5a8;font-weight:375;letter-spacing:-.049em}
.ap-copy .ap-action {
  font-weight:675; font-size:clamp(14px,1.08vw,18px); color:#151515;
  height:clamp(49px,4.13vw,66px);padding:0 1.64em; gap:.85em; border-radius:80px;
  background:var(--paper);
}
.ap-scene[data-interactive="home"] .ap-action{pointer-events:auto}
.ap-action:hover{background:var(--orange)}
.ap-action svg{transition:transform .25s}
.ap-action:hover svg{transform:translateY(3px)}
.ap-scene footer{bottom:var(--space);pointer-events:none}
.ap-scene footer button{pointer-events:auto}
.ap-tools{display:flex;gap:10px;margin-left:auto}
.ap-scene .ap-scroll,.ap-drag{display:inline-flex; align-items:center;gap:10px;font-size:13px;font-weight:550;color:#ccccce}
.ap-scene .ap-scroll{height:44px}
.ap-scroll span{border:1px solid #ffffff54;width:22px;height:33px;border-radius:16px;display:grid;place-items:center}
.ap-scroll svg{color:var(--orange)}
.ap-scroll:hover{color:#fff}
.ap-drag{position:absolute;left:50%;transform:translateX(-50%);opacity:var(--home)}
.ap-progress{position:absolute;height:2px;bottom:0;left:0;width:100%;background:var(--orange);transform-origin:left;transform:scaleX(0);will-change:transform}
/* A sub-pixel alpha keeps Chrome from deferring all texture uploads until
   the first visible frame. Hidden controls stay inert and ignore pointers. */
.ap-breakdown {opacity:max(.001,var(--inspect));will-change:opacity}
.ap-examine {
  position:absolute;bottom:calc(var(--space) + .35svh);left:50%;transform:translateX(-50%);
  width:min(570px,59%);display:flex;gap:14px;align-items:center;text-align:center;
}
.ap-examine div{flex:1;min-height:84px}
.ap-scene[data-interactive=parts] .ap-examine button{pointer-events:auto}
.ap-examine h2{font-weight:550;font-size:clamp(23px,2vw,34px);letter-spacing:-.045em}
.ap-examine p,.ap-setting p{color:#c2c2c5;font-size:clamp(13px,1.01vw,16px);line-height:1.55;margin-top:6px}
.ap-dot{position:absolute;top:calc(var(--pin-y)*1px);left:calc(var(--pin-x)*1px);width:10px;height:10px;border:2px solid white;background:var(--orange);border-radius:100%;box-shadow:0 0 0 6px #ff562833;transform:translate(-50%,-50%)}
.ap-lab{opacity:max(.001,var(--sample));transform:translateY(calc(12px - 12px * var(--sample)));will-change:opacity,transform}
.ap-setting{position:absolute;left:26.7%;top:67%;transform:translateX(-50%);width:min(32vw,478px);text-align:center}
.ap-setting .ap-overline{justify-content:center;display:none}
.ap-setting output{display:block;font-variant-numeric:tabular-nums;font-weight:520;font-size:clamp(32px,3.4vw,58px);line-height:1.05;letter-spacing:-.06em}
.ap-dial{position:relative;width:100%;margin:17px 0 7px}
.ap-ticks,.ap-numbers{display:flex;align-items:end;justify-content:space-between;position:relative}
.ap-ticks{height:24px}
.ap-ticks i{background:#ffffff67;width:1px;height:7px}
.ap-ticks .ap-minor{height:11px}
.ap-ticks .ap-major{height:18px;background:#ccc}
.ap-ticks b{position:absolute;bottom:0;left:0;width:100%;height:25px;transform:translateX(28.57%);pointer-events:none}
.ap-ticks b:before{content:"";position:absolute;left:-1.5px;width:3px;height:100%;background:var(--orange);border-radius:1px}
.ap-numbers{margin:0 -20px}
.ap-numbers button{width:40px;height:36px; font:14px var(--mono); color:#cfd0d2}
.ap-numbers button[aria-pressed=true]{color:var(--orange)}
.ap-dial input {appearance:none;display:block;position:absolute;width:calc(100% + 28px);height:38px;left:-14px;top:-10px;margin:0;cursor:ew-resize;background:none;touch-action:pan-y}
.ap-dial input::-webkit-slider-thumb{appearance:none;width:28px;height:34px;background:none}
.ap-dial input::-moz-range-thumb{width:28px;height:34px;opacity:0}
.ap-scene[data-interactive=lab] :is(.ap-dial,.ap-photo a){pointer-events:auto}
.ap-photo{position:absolute;top:50%;left:71%;width:min(47vw,95svh);transform:translate(-50%,-47%)}
.ap-frame{position:relative;container-type:inline-size;overflow:hidden;border-radius:17px;box-shadow:0 22px 60px #0005;background:#252527}
.ap-frame img,.ap-frame canvas,.ap-background,.ap-defocus,.ap-distant{position:absolute;inset:0;width:100%;height:100%;user-select:none;pointer-events:none}
.ap-frame canvas{will-change:opacity}
.ap-distant{opacity:0;transition:opacity .32s}
.ap-frame[data-far=true] .ap-distant{opacity:1}
.ap-defocus{mask-image:radial-gradient(ellipse 16% 49% at 50% 61%,black 71%,transparent 100%),linear-gradient(transparent 64%,black 83%)}
.ap-frame .ap-ground{mask-image:linear-gradient(transparent 67%,black 82%)}
.ap-scene[data-interactive=lab] .ap-frame button{pointer-events:auto}
.ap-frame .ap-refocus,.ap-frame .ap-retry{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair;outline-offset:-4px}
.ap-frame .ap-retry{cursor:pointer}
.ap-sight{position:absolute;top:43%;left:50%;width:21%;height:37%;transform:translate(-50%,-50%);display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;filter:drop-shadow(0 1px 2px #0006);transition:top .32s,left .32s,width .32s,height .32s}
.ap-frame[data-far=true] .ap-sight{left:27%;top:41%;width:23%;height:28%}
.ap-sight i{border:solid #ffffffe3;border-width:1.5px 0 0 1.5px;width:clamp(10px,2.2cqw,18px);aspect-ratio:1}
.ap-sight i:nth-child(even){justify-self:end;scale:-1 1}
.ap-sight i:nth-child(n+3){align-self:end;transform:scaleY(-1)}
.ap-focus-caption{position:absolute;bottom:5%;left:4%;display:flex;gap:7px;align-items:center;background:#101114d9;padding:8px 13px;border-radius:50px;color:white;font-size:clamp(11px,2.1cqw,14px);line-height:1.2;font-weight:610;border:1px solid #ffffff4d}
.ap-focus-caption span{width:8px;height:8px;border-radius:50%;background:var(--orange)}
.ap-refocus:hover .ap-focus-caption{background:#101114f0}
.ap-photo figcaption{display:flex;align-items:center;justify-content:space-between;margin-top:15px;font:12px var(--mono);color:#ddd}
.ap-photo a{color:var(--secondary);font:500 12px 'Manrope Variable',sans-serif;text-decoration:none}
.ap-photo a:hover{text-decoration:underline}
.ap-photo a svg{vertical-align:middle}
.ap-scene dialog{background:#1b1b1c;color:var(--paper);border:1px solid var(--edge);border-radius:25px;width:min(92vw,480px);margin:auto;padding:0}
.ap-scene dialog::backdrop{background:#070709a6;backdrop-filter:blur(12px)}
.ap-scene dialog>div{padding:clamp(23px,4vw,41px)}
.ap-scene dialog .ap-round{position:absolute;top:18px;right:18px}
.ap-scene dialog h2{font-weight:510;font-size:42px;letter-spacing:-.06em;margin:17px 0 28px}
.ap-scene dl>div{border-top:1px solid var(--edge);display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 0}
.ap-scene dt{color:var(--secondary)}
.ap-scene dd{text-align:right}

@media(max-width:980px){
  .ap-scene{--gutter:3.85vw}
  .ap-copy{left:5.7%}
  .ap-scene .ap-spec{font-size:12px;padding:0 13px;gap:6px}
  .ap-scene .ap-brand{font-size:20px}
  .ap-scene nav{gap:23px}
  .ap-scene nav button{font-size:12px}
  .ap-examine{width:55%;gap:6px}
  .ap-setting{width:34vw;top:64%}
  .ap-tools{gap:6px}
}
@media(max-width:750px),(max-aspect-ratio: 97/100){
  .ap-scene{--space:clamp(14px,2.9svh,28px);--gutter:5vw}
  .ap-scene nav{top:calc(100% + 7px);gap:clamp(24px,7vw,44px)}
  .ap-scene .ap-spec{height:37px}
  .ap-scene .ap-brand{font-size:21px}
  .ap-scene .ap-round{width:38px;height:38px}
}
.ap-scene[data-portrait=true] .ap-studio{background:radial-gradient(ellipse 105% 38% at 50% 66%,#403c3e,#232124 75%,#151416)}
.ap-scene[data-portrait=true]:not([data-ready=true]) .ap-shadow{left:50%;top:calc(54.4% + min(27.66vw,16.44svh));width:min(118vw,70svh)}
.ap-scene[data-portrait=true] .ap-poster{top:54.4%;left:49.7%;width:min(92.2vw,54.8svh)}
.ap-scene[data-portrait=true] .ap-cells{width:min(140vw,97svh);left:46%;transform:translate(-50%,-50%) rotate(-35deg)}
.ap-scene[data-portrait=true] .ap-assembly{width:min(146vw,65svh);transform:translate(-50%,-50%) rotate(-59deg)}
.ap-scene[data-portrait=true] .ap-copy{left:0;right:0;top:24.5%;text-align:center;transform:translateY(-50%)}
.ap-scene[data-portrait=true] .ap-overline{font-size:10px;justify-content:center;gap:8px}
.ap-scene[data-portrait=true] .ap-overline::before{width:20px}
.ap-scene[data-portrait=true] .ap-copy h1{font-size:min(14.6vw,9svh);margin:.22em 0 0;line-height:1.1}
.ap-scene[data-portrait=true] .ap-copy h1 br{display:none}
.ap-scene[data-portrait=true] .ap-copy h1 span{margin-left:.25em}
.ap-scene[data-portrait=true] .ap-action{position:absolute;left:50%;transform:translateX(-50%);top:calc(50% + 60svh);height:44px;white-space:nowrap}
.ap-scene[data-portrait=true] .ap-drag{top:calc(0px - 16svh);white-space:nowrap;font-size:12px}
.ap-scene[data-portrait=true] .ap-examine{bottom:9svh;width:min(92%,500px)}
.ap-scene[data-portrait=true] .ap-examine div{min-height:91px}
.ap-scene[data-portrait=true] .ap-examine h2{font-size:21px}
.ap-scene[data-portrait=true] .ap-examine p{font-size:12px}
.ap-scene[data-portrait=true] .ap-setting{top:40%;left:50%;width:min(74vw,400px)}
.ap-scene[data-portrait=true] .ap-dial{margin-top:9px}
.ap-scene[data-portrait=true] .ap-setting p{display:none}
.ap-scene[data-portrait=true] .ap-iris{top:26.9%;left:50%;width:22svh}
.ap-scene[data-portrait=true] .ap-photo{left:50%;width:min(89vw,49svh);top:70%;transform:translate(-50%,-50%)}
.ap-scene[data-portrait=true] .ap-photo figcaption{margin-top:9px}
@media(max-height:760px){
  .ap-scene[data-portrait=true] .ap-copy{top:25.5%}
  .ap-scene[data-portrait=true] .ap-action{top:calc(50% + 56svh)}
  .ap-scene[data-portrait=true] .ap-drag{display:none}
  .ap-scene[data-portrait=true] .ap-setting{top:39.5%}
  .ap-scene[data-portrait=true] .ap-setting output{font-size:27px}
  .ap-scene[data-portrait=true] .ap-setting .ap-dial{margin-top:4px}
  .ap-scene[data-portrait=true] .ap-photo{top:71%;width:min(89vw,45svh)}
}
@media(max-height:620px) and (orientation:landscape) {
  .ap-scene{--space:12px;--gutter:3.5vw}
  .ap-scene .ap-brand{font-size:16px;gap:5px}
  .ap-scene .ap-spec{font-size:11px;height:32px}
  .ap-scene nav{top:50%;transform:translate(-50%,-50%);gap:19px}
  .ap-scene nav button{font-size:11px}
  .ap-scene nav button[aria-current]::before{left:-10px;width:4px;height:4px}
  .ap-scene .ap-round{width:33px;height:33px}
  .ap-copy h1{font-size:15.4svh}
  .ap-scene .ap-action{font-size:12px;height:39px}
  .ap-drag{display:none}
  .ap-examine div{min-height:0}
  .ap-examine h2{font-size:18px}
  .ap-examine p,.ap-scroll{font-size:11px}
  .ap-examine p{margin:0}
  .ap-setting{top:66%}
  .ap-setting output{font-size:23px}
  .ap-setting p{display:none}
  .ap-dial{margin:4px 0}
  .ap-photo{width:min(45vw,77svh)}
  .ap-photo figcaption{margin-top:6px}
}
@media(max-width:570px) and (orientation:landscape){
  .ap-scene .ap-spec{font-size:0;gap:0;padding:8px}
  .ap-scene nav{left:57%}
  .ap-scroll span{display:none}
}
@media(max-height:620px) and (orientation:portrait){
  .ap-scene[data-portrait=true] .ap-overline,.ap-scene[data-portrait=true] .ap-action{display:none}
  .ap-scene[data-portrait=true] .ap-examine{bottom:10.5svh}
  .ap-scene[data-portrait=true] .ap-examine div{min-height:71px}
  .ap-scene[data-portrait=true] .ap-examine h2{font-size:17px}
  .ap-scene[data-portrait=true] .ap-examine p{font-size:11px;margin-top:3px;line-height:1.3}
  .ap-scene[data-portrait=true] .ap-iris{width:15svh;top:30%;left:34%}
  .ap-scene[data-portrait=true] .ap-setting{top:30%;height:0}
  .ap-scene[data-portrait=true] .ap-setting output{font-size:26px;position:absolute;left:60%;transform:translateY(-50%)}
  .ap-scene[data-portrait=true] .ap-setting .ap-dial{margin:0;top:39svh}
  .ap-scene[data-portrait=true] .ap-numbers button{height:28px;font-size:12px}
  .ap-scene[data-portrait=true] .ap-photo{top:52.5%;width:43svh;transform:translate(-50%,-50%)}
  .ap-scene[data-portrait=true] .ap-photo figcaption{display:none}
  .ap-scene[data-portrait=true] .ap-tools button,.ap-scene[data-portrait=true] .ap-scroll{height:32px}
  .ap-scene[data-portrait=true] .ap-tools button{width:32px}
  .ap-scene nav{top:calc(100% - 3px);gap:20px}
}
@media(prefers-reduced-motion:reduce){
  .ap-track *{transition:none!important}
}
@media(max-width:870px) and (min-width:751px){
  .ap-track[data-site=true] nav{gap:17px}
  .ap-track[data-site=true] nav button::before{left:-9px;width:4px;height:4px}
}
@media(max-width:750px),(max-aspect-ratio:97/100){
  .ap-track[data-site=true] nav{gap:clamp(15px,5vw,36px)}
  .ap-track[data-site=true] nav button::before{left:-9px;width:4px;height:4px}
}
@media(max-width:680px) and (orientation:landscape){
  .ap-track[data-site=true] nav{gap:14px;left:57%}
  .ap-track[data-site=true] .ap-spec{font-size:0;gap:0;padding:8px}
}
@media(max-width:374px),(max-width:500px) and (orientation:landscape){
  .ap-track[data-site=true] nav{gap:15px}
  .ap-track[data-site=true] nav button{font-size:11px}
  .ap-photo figcaption,.ap-photo figcaption a{font-size:10px}
}
@media(max-height:510px){
  .ap-focus-caption{padding:5px 8px;font-size:10px;gap:5px}
}
@media(max-height:620px) and (orientation:landscape){
  .ap-scene .ap-scroll{font-size:11px;gap:7px;height:34px}
  .ap-scene .ap-scroll span{height:28px;width:19px}
  .ap-scene .ap-setting{top:65%}
  .ap-scene .ap-numbers button{font-size:12px;height:27px}
  .ap-scene .ap-photo figcaption,.ap-scene .ap-photo a{font-size:10px;white-space:nowrap}
}
@media(max-height:378px) and (orientation:landscape){
  .ap-scene .ap-setting{top:63%}
  .ap-dial .ap-ticks{height:18px}
  .ap-dial .ap-ticks .ap-major{height:15px}
  .ap-dial .ap-ticks b{height:20px}
  .ap-dial input{height:28px}
  .ap-scene .ap-numbers button{height:24px}
  .ap-scene .ap-setting output{font-size:21px}
  .ap-scene .ap-scroll span{display:none}
}
@media(max-width:585px) and (orientation:landscape){
  .ap-scene .ap-photo figcaption span{display:none}
  .ap-scene .ap-photo figcaption{justify-content:end}
  .ap-scene .ap-examine{width:52%}
  .ap-scene .ap-scroll span{display:none}
}
@media(max-width:506px) and (orientation:landscape){
  .ap-track[data-site=true] nav{left:50%;gap:11px}
  .ap-scene .ap-brand{font-size:0}
  .ap-scene .ap-brand svg{width:26px;height:26px}
}
@media(max-height:620px) and (orientation:portrait){
  .ap-scene[data-portrait=true] .ap-photo{width:41.5svh;top:53.5%}
  .ap-scene[data-portrait=true] .ap-setting .ap-dial{top:40svh}
}
@media(min-height:480px) and (max-height:620px) and (orientation:portrait){
  .ap-scene[data-portrait=true] .ap-action{display:inline-flex;top:calc(50% + 52svh);font-size:12px;height:38px}
}

.ap-scene{position:sticky;top:0}
.ap-scene button svg{flex-shrink:0}
.ap-scene a svg{display:inline}
.ap-scene .ap-photo img{max-width:none}
.ap-scene header,.ap-scene footer{background:none;border:0;padding:0}
.ap-track .ap-scene h1,.ap-track .ap-scene h2{color:inherit}
.ap-track .ap-scene button{text-transform:none}
.ap-track .ap-scene .ap-dial input{opacity:0}
.ap-track .ap-scene .ap-dial:focus-within{outline-offset:4px}
.ap-track .ap-scene .ap-dial:has(input:focus-visible){outline:2px solid var(--orange)}
:root:not(.dark,[data-theme="dark"]) .ap-track:not(.dark *){
  color-scheme:light;--paper:#171719;--secondary:#4e4e55;--edge:#191a2338;
  --light-surface:linear-gradient(170deg,#fbfaf9,#e0e0e3 66%,#c4c5c9);
  --light-text:#3f3f46;--light-button:#fafafa;--light-dialog:#f9f9fa;
  --light-subtle:#26272c70;--light-shadow:.40;--light-mid:#65656a;
}
.ap-track .ap-scene .ap-studio{background-image:var(--light-surface,linear-gradient(94deg,#0f0e11ab 0%,#16151866 27%,transparent 50%),radial-gradient(ellipse 60% 65% at 60% 58%,#625d603a,transparent 96%),linear-gradient(179deg,#1b1a1d 0%,#262528 31%,#363336 67%,#29272a 100%))}
.ap-track .ap-shadow{filter:opacity(var(--light-shadow,1))}
.ap-track .ap-scene :is(.ap-drag,.ap-scroll,.ap-overline,.ap-setting p,.ap-examine p,.ap-photo figcaption){color:var(--light-text,#ccc)}
.ap-track .ap-copy h1 span{color:var(--light-mid,#a5a5a8)}
.ap-track .ap-copy .ap-action{color:var(--light-button,#151515)}
.ap-track .ap-scene dialog{background:var(--light-dialog,#1b1b1c)}
.ap-track .ap-scroll span{border-color:var(--light-subtle,#ffffff54)}
.ap-track .ap-numbers button:not([aria-pressed=true]){color:var(--light-text,#cfd0d2)}
.ap-track .ap-ticks i{background:var(--light-subtle,#ffffff67)}
.ap-track .ap-ticks .ap-major{background:var(--light-text,#ccc)}
.ap-track .ap-scene .ap-round:hover,.ap-track .ap-scene .ap-spec:hover{background:var(--edge)}
@media(max-width:340px){.ap-track .ap-scene .ap-brand{font-size:16px;gap:4px}.ap-track .ap-scene .ap-spec{padding:0 10px;font-size:11px}}
`


demo.tsx
"use client"

import { Aperture } from "@/components/ui/aperture-scroll-driven-3d-lens"

const settings = {
  accentColor: "#ff632c",
  showSpecifications: true,
}

export default function Demo(props: Partial< typeof settings>) {
  const controls = { ...settings, ...props }
  return (
    <div data-ap-scroll="" style={{position:"fixed", inset:0, width:"100%", height:"100svh",
      overflowY:"auto", overflowX:"hidden", scrollbarWidth:"none", overscrollBehaviorY:"contain"}}>
      <Aperture {...controls} />
    </div>
  )
}

```

Install NPM dependencies:
```bash
gsap, three, lucide-react, @fontsource-variable/manrope
```

Implementation Guidelines
 1. Analyze the component structure and identify all required dependencies
 2. Review the component's argumens and state
 3. Identify any required context providers or hooks and install them
 4. Questions to Ask
 - What data/props will be passed to this component?
 - Are there any specific state management requirements?
 - Are there any required assets (images, icons, etc.)?
 - What is the expected responsive behavior?
 - What is the best place to use this component in the app?

Steps to integrate
 0. Copy paste all the code above in the correct directories
 1. Install external dependencies
 2. Fill image assets with Unsplash stock images you know exist
 3. Use lucide-react icons for svgs or logos if component requires them
