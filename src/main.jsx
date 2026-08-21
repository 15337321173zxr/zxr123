import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import QRCode from 'qrcode';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './styles.css';
import certificateAdvanced from './assets/certificate-advanced.jpg';
import certificateJunior from './assets/certificate-junior.jpg';
import editorialReference from './assets/editorial-reference.jpg';

const CONTACTS = [
  { label: '电话', value: '15337321173', href: 'tel:15337321173' },
  { label: '邮箱', value: 'zxr20080211@qq.com', href: 'mailto:zxr20080211@qq.com' },
  { label: '微信', value: 'hyss26420901', href: null }
];

const PROJECTS = [
  {
    no: '01', eyebrow: 'AI / LEARNING', title: 'AI 工具学习图谱',
    summary: '持续拆解工具能力，用清晰的实验记录沉淀可复用方法。',
    role: '学习者 · 整理者', tech: '提示设计 · 工作流', mark: 'METHOD MAP', tone: 'gold'
  },
  {
    no: '02', eyebrow: 'CERTIFICATE / PRACTICE', title: '橙点训练师实践',
    summary: '从初级到高级证书，把人工智能基础知识放进真实任务中验证。',
    role: 'AI 训练师', tech: '数据标注 · 模型认知', mark: 'TRAIN / TEST', tone: 'orange'
  },
  {
    no: '03', eyebrow: 'CONTENT / ONGOING', title: '创作实验记录',
    summary: '记录从灵感到成片的过程，分享 AI 学习中的方法与复盘。',
    role: '创作者', tech: '剪辑 · 视觉叙事', mark: 'FIELD NOTES', tone: 'charcoal'
  }
];

function ScrollDissolve({ noiseScale = 34, edgeWidth = 0.08, opacity = 0.34 }) {
  const mountRef = useRef(null);
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.35));
    renderer.setClearColor(0, 0);
    mount.appendChild(renderer.domElement);
    const uniforms = {
      uTime: { value: 0 }, uProgress: { value: 0 }, uResolution: { value: new THREE.Vector2(1, 1) },
      uNoiseScale: { value: noiseScale }, uEdgeWidth: { value: edgeWidth }, uOpacity: { value: opacity }
    };
    const material = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms,
      vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position,1.);}`,
      fragmentShader: `precision highp float;varying vec2 vUv;uniform float uTime,uProgress,uNoiseScale,uEdgeWidth,uOpacity;uniform vec2 uResolution;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
        float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1)),f.x),f.y);}
        void main(){vec2 uv=vUv;float aspect=uResolution.x/uResolution.y;vec2 cells=floor(vec2(uv.x*aspect,uv.y)*uNoiseScale)/uNoiseScale;
          float n=noise(cells*7.+uTime*.035);float phase=fract(uProgress*5.0);float threshold=0.14+phase*.72;
          float edge=1.-smoothstep(threshold-uEdgeWidth,threshold+uEdgeWidth,n);float grid=(step(.91,fract(uv.x*uNoiseScale*aspect))+step(.91,fract(uv.y*uNoiseScale)))*.5;
          vec3 gold=mix(vec3(.79,.63,.40),vec3(.96,.49,.12),phase);float a=(edge*.18+grid*.12)*uOpacity;
          gl_FragColor=vec4(gold,a);}`
    });
    const geometry = new THREE.PlaneGeometry(2, 2); const scene = new THREE.Scene();
    scene.add(new THREE.Mesh(geometry, material)); const camera = new THREE.Camera(); let raf = 0;
    const resize = () => { const w = Math.max(mount.clientWidth, 1), h = Math.max(mount.clientHeight, 1); renderer.setSize(w, h, false); uniforms.uResolution.value.set(w, h); };
    const ro = new ResizeObserver(resize); ro.observe(mount); resize();
    const render = (now) => { const max = Math.max(document.documentElement.scrollHeight - innerHeight, 1); uniforms.uTime.value = now * .001; uniforms.uProgress.value += ((scrollY / max) - uniforms.uProgress.value) * .075; renderer.render(scene, camera); raf = requestAnimationFrame(render); };
    raf = requestAnimationFrame(render);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); geometry.dispose(); material.dispose(); renderer.dispose(); renderer.domElement.remove(); };
  }, [edgeWidth, noiseScale, opacity]);
  return <div className="scroll-dissolve" ref={mountRef} aria-hidden="true" />;
}

const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
const pressureValue = (d, max, min, high) => Math.max(min, high - Math.abs((high * d) / Math.max(max, 1)) + min);

function TextPressure({ text = '让经历\n更有故事感', fontFamily = "Georgia, 'Songti SC', serif", fontUrl = '', width = true, weight = true, italic = true, alpha = false, flex = false, stroke = false, scale = false, textColor = '#1d1b17', strokeColor = '#f47e20', className = '', minFontSize = 24 }) {
  const containerRef = useRef(null); const spansRef = useRef([]); const pointer = useRef({ x: 0, y: 0 }); const eased = useRef({ x: 0, y: 0 });
  useEffect(() => {
    const center = () => { const r = containerRef.current?.getBoundingClientRect(); if (r) pointer.current = eased.current = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    const move = (e) => { const p = e.touches?.[0] || e; pointer.current = { x: p.clientX, y: p.clientY }; };
    center(); addEventListener('pointermove', move, { passive: true }); addEventListener('touchmove', move, { passive: true }); addEventListener('resize', center);
    let raf = 0; const frame = (now) => { eased.current.x += (pointer.current.x - eased.current.x) / 10; eased.current.y += (pointer.current.y - eased.current.y) / 10; const title = containerRef.current?.getBoundingClientRect(); if (title) spansRef.current.forEach((span, index) => { if (!span) return; const r = span.getBoundingClientRect(); const d = distance(eased.current, { x: r.left + r.width / 2, y: r.top + r.height / 2 }); const max = title.width * .72; const proximity = Math.max(0, 1 - d / Math.max(max, 1)); const sx = width ? pressureValue(d, max, .84, .22) : 1; const sy = scale ? pressureValue(d, max, .86, .18) : 1; const skew = italic ? pressureValue(d, max, 0, -8) : 0; const w = weight ? Math.round(pressureValue(d, max, 360, 560)) : 600; const lift = proximity * Math.sin(now * .006 + index * .55) * 3.5; const twist = proximity * Math.sin(now * .004 + index * .8) * 1.4; span.style.transform = `translateY(${lift}px) rotate(${twist}deg) scale(${sx},${sy}) skewX(${skew}deg)`; span.style.fontWeight = w; if (alpha) span.style.opacity = Math.max(.55, 1 - d / max); }); raf = requestAnimationFrame(frame); }; raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('touchmove', move); removeEventListener('resize', center); };
  }, [alpha, italic, scale, weight, width]);
  const chars = [...text];
  return <div ref={containerRef} className={`text-pressure ${flex ? 'pressure-flex' : ''} ${stroke ? 'pressure-stroke' : ''} ${className}`} style={{ '--pressure-color': textColor, '--pressure-stroke': strokeColor, '--pressure-font': fontFamily, '--pressure-min': `${minFontSize}px` }}>
    {fontUrl && <link rel="stylesheet" href={fontUrl} />}
    <h1>{chars.map((char, i) => char === '\n' ? <br key={i} /> : <span key={i} ref={(el) => { spansRef.current[i] = el; }} data-char={char}>{char === ' ' ? '\u00a0' : char}</span>)}</h1>
  </div>;
}

function TransitionBand({ index, label }) {
  return <div className="transition-band" aria-hidden="true"><span>{String(index).padStart(2, '0')}</span><strong>{label}</strong><i /></div>;
}

function RippleGrid({
  enableRainbow = false, gridColor = '#C9A065', rippleIntensity = 0.05,
  gridSize = 10, gridThickness = 15, fadeDistance = 1.5,
  vignetteStrength = 2, glowIntensity = 0.1, opacity = 0.26,
  gridRotation = -7, mouseInteraction = true, mouseInteractionRadius = 0.8, className = ''
}) {
  const mountRef = useRef(null);
  const propsRef = useRef({ enableRainbow, gridColor, rippleIntensity, gridSize, gridThickness, fadeDistance, vignetteStrength, glowIntensity, opacity, gridRotation, mouseInteraction, mouseInteractionRadius });

  useEffect(() => {
    propsRef.current = { enableRainbow, gridColor, rippleIntensity, gridSize, gridThickness, fadeDistance, vignetteStrength, glowIntensity, opacity, gridRotation, mouseInteraction, mouseInteractionRadius };
  }, [enableRainbow, gridColor, rippleIntensity, gridSize, gridThickness, fadeDistance, vignetteStrength, glowIntensity, opacity, gridRotation, mouseInteraction, mouseInteractionRadius]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    const uniforms = {
      iTime: { value: 0 }, iResolution: { value: new THREE.Vector2(1, 1) },
      enableRainbow: { value: false }, gridColor: { value: new THREE.Color(gridColor) },
      rippleIntensity: { value: rippleIntensity }, gridSize: { value: gridSize },
      gridThickness: { value: gridThickness }, fadeDistance: { value: fadeDistance },
      vignetteStrength: { value: vignetteStrength }, glowIntensity: { value: glowIntensity },
      opacity: { value: opacity }, gridRotation: { value: gridRotation },
      mouseInteraction: { value: mouseInteraction }, mousePosition: { value: new THREE.Vector2(0.5, 0.5) },
      mouseInfluence: { value: 0 }, mouseInteractionRadius: { value: mouseInteractionRadius }
    };
    const vertexShader = `varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position,1.0);}`;
    const fragmentShader = `
      precision highp float; varying vec2 vUv;
      uniform float iTime; uniform vec2 iResolution; uniform bool enableRainbow;
      uniform vec3 gridColor; uniform float rippleIntensity; uniform float gridSize;
      uniform float gridThickness; uniform float fadeDistance; uniform float vignetteStrength;
      uniform float glowIntensity; uniform float opacity; uniform float gridRotation;
      uniform bool mouseInteraction; uniform vec2 mousePosition; uniform float mouseInfluence;
      uniform float mouseInteractionRadius; const float PI=3.141592;
      mat2 rotate2d(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
      void main(){
        vec2 uv=vUv*2.0-1.0; uv.x*=iResolution.x/iResolution.y;
        uv=rotate2d(gridRotation*PI/180.0)*uv;
        float dist=length(uv); float func=sin(PI*(iTime-dist));
        vec2 rippleUv=uv+uv*func*rippleIntensity;
        if(mouseInteraction&&mouseInfluence>0.0){
          vec2 m=mousePosition*2.0-1.0; m.x*=iResolution.x/iResolution.y;
          float md=length(uv-m); float influence=mouseInfluence*exp(-md*md/(mouseInteractionRadius*mouseInteractionRadius));
          float wave=sin(PI*(iTime*2.0-md*3.0))*influence;
          rippleUv+=normalize(uv-m+0.0001)*wave*rippleIntensity*0.3;
        }
        vec2 a=sin(gridSize*0.5*PI*rippleUv-PI/2.0); vec2 b=abs(a);
        vec2 sb=smoothstep(vec2(0.0),vec2(0.5),b); vec3 color=vec3(0.0);
        color+=exp(-gridThickness*sb.x*(0.8+0.5*sin(PI*iTime)));
        color+=exp(-gridThickness*sb.y);
        color+=0.5*exp(-(gridThickness/4.0)*sin(sb.x));
        color+=0.5*exp(-(gridThickness/3.0)*sb.y);
        color+=glowIntensity*exp(-gridThickness*0.5*sb.x);
        color+=glowIntensity*exp(-gridThickness*0.5*sb.y);
        float radial=exp(-2.0*clamp(pow(dist,fadeDistance),0.0,1.0));
        float vd=length(vUv-0.5); float vignette=clamp(1.0-pow(vd*2.0,vignetteStrength),0.0,1.0);
        vec3 tint=enableRainbow?vec3(uv.x*0.5+0.5*sin(iTime),uv.y*0.5+0.5*cos(iTime),pow(cos(iTime),4.0))+0.5:gridColor;
        float fade=radial*vignette; float alpha=length(color)*fade*opacity;
        gl_FragColor=vec4(color*tint*fade*opacity,alpha);
      }`;
    const geometry = new THREE.PlaneGeometry(2, 2);
    const material = new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms, transparent: true, depthWrite: false });
    const scene = new THREE.Scene();
    scene.add(new THREE.Mesh(geometry, material));
    const camera = new THREE.Camera();
    const target = new THREE.Vector2(0.5, 0.5);
    let influenceTarget = 0;
    let raf = 0;

    const resize = () => {
      const w = Math.max(mount.clientWidth, 1); const h = Math.max(mount.clientHeight, 1);
      renderer.setSize(w, h, false); uniforms.iResolution.value.set(w, h);
    };
    const move = (event) => {
      if (!propsRef.current.mouseInteraction) return;
      target.set(event.clientX / Math.max(innerWidth, 1), 1 - event.clientY / Math.max(innerHeight, 1));
    };
    const enter = () => { influenceTarget = 1; };
    const leave = () => { influenceTarget = 0; };
    const ro = new ResizeObserver(resize); ro.observe(mount);
    document.addEventListener('pointermove', move); document.addEventListener('pointerenter', enter); document.addEventListener('pointerleave', leave);
    const clock = new THREE.Clock();
    const render = () => {
      const p = propsRef.current;
      uniforms.iTime.value = clock.getElapsedTime(); uniforms.enableRainbow.value = p.enableRainbow;
      uniforms.gridColor.value.set(p.gridColor); uniforms.rippleIntensity.value = p.rippleIntensity;
      uniforms.gridSize.value = p.gridSize; uniforms.gridThickness.value = p.gridThickness;
      uniforms.fadeDistance.value = p.fadeDistance; uniforms.vignetteStrength.value = p.vignetteStrength;
      uniforms.glowIntensity.value = p.glowIntensity; uniforms.opacity.value = p.opacity;
      uniforms.gridRotation.value = p.gridRotation; uniforms.mouseInteraction.value = p.mouseInteraction;
      uniforms.mouseInteractionRadius.value = p.mouseInteractionRadius;
      uniforms.mousePosition.value.lerp(target, 0.1);
      uniforms.mouseInfluence.value += (influenceTarget - uniforms.mouseInfluence.value) * 0.05;
      renderer.render(scene, camera); raf = requestAnimationFrame(render);
    };
    resize(); render();
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerenter', enter); document.removeEventListener('pointerleave', leave);
      geometry.dispose(); material.dispose(); renderer.dispose(); renderer.domElement.remove();
    };
  }, []);
  return <div className={`ripple-grid ${className}`} ref={mountRef} aria-hidden="true" />;
}

function ClickSpark({ sparkColor = '#F4A54B', sparkSize = 10, sparkRadius = 18, sparkCount = 8, duration = 400, easing = 'ease-out', extraScale = 1, children }) {
  const canvasRef = useRef(null); const sparksRef = useRef([]);
  const ease = useCallback((t) => easing === 'linear' ? t : easing === 'ease-in' ? t * t : easing === 'ease-in-out' ? (t < .5 ? 2 * t * t : -1 + (4 - 2 * t) * t) : t * (2 - t), [easing]);
  useEffect(() => {
    const canvas = canvasRef.current; const parent = canvas.parentElement; const ctx = canvas.getContext('2d');
    const resize = () => { const r = parent.getBoundingClientRect(); const dpr = Math.min(devicePixelRatio, 2); canvas.width = r.width * dpr; canvas.height = r.height * dpr; canvas.style.width = `${r.width}px`; canvas.style.height = `${r.height}px`; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const ro = new ResizeObserver(resize); ro.observe(parent); resize(); let raf;
    const draw = (now) => { const r = canvas.getBoundingClientRect(); ctx.clearRect(0, 0, r.width, r.height); sparksRef.current = sparksRef.current.filter((s) => {
      const p = (now - s.start) / duration; if (p >= 1) return false; const e = ease(p); const d = e * sparkRadius * extraScale; const len = sparkSize * (1 - e);
      ctx.strokeStyle = sparkColor; ctx.globalAlpha = 1 - p; ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.moveTo(s.x + d * Math.cos(s.a), s.y + d * Math.sin(s.a)); ctx.lineTo(s.x + (d + len) * Math.cos(s.a), s.y + (d + len) * Math.sin(s.a)); ctx.stroke(); return true;
    }); ctx.globalAlpha = 1; raf = requestAnimationFrame(draw); };
    raf = requestAnimationFrame(draw); return () => { ro.disconnect(); cancelAnimationFrame(raf); };
  }, [duration, ease, extraScale, sparkColor, sparkRadius, sparkSize]);
  const onClick = (event) => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const rect = canvasRef.current.getBoundingClientRect(); const x = event.clientX - rect.left; const y = event.clientY - rect.top; const now = performance.now(); sparksRef.current.push(...Array.from({ length: sparkCount }, (_, i) => ({ x, y, a: Math.PI * 2 * i / sparkCount, start: now }))); };
  return <div className="spark-wrap" onClick={onClick}><canvas className="spark-canvas" ref={canvasRef} aria-hidden="true" />{children}</div>;
}

function ShapeBlur({ variation = 0, pixelRatioProp = 2, shapeSize = 1, roundness = .5, borderSize = .05, circleSize = .25, circleEdge = 1 }) {
  const mountRef = useRef(null);
  useEffect(() => {
    const mount = mountRef.current; if (!mount) return undefined;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true }); renderer.setClearColor(0, 0); mount.appendChild(renderer.domElement);
    const mouse = new THREE.Vector2(); const damp = new THREE.Vector2(); const resolution = new THREE.Vector2();
    const material = new THREE.ShaderMaterial({ transparent: true, uniforms: { u_mouse: { value: damp }, u_resolution: { value: resolution }, u_pixelRatio: { value: pixelRatioProp }, u_shapeSize: { value: shapeSize }, u_roundness: { value: roundness }, u_borderSize: { value: borderSize }, u_circleSize: { value: circleSize }, u_circleEdge: { value: circleEdge } }, vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `
      precision highp float; uniform vec2 u_mouse,u_resolution; uniform float u_pixelRatio,u_shapeSize,u_roundness,u_borderSize,u_circleSize,u_circleEdge;
      float rr(vec2 p,vec2 b,float r){vec2 d=abs(p)-b+r;return min(max(d.x,d.y),0.)+length(max(d,0.))-r;}
      void main(){vec2 p=gl_FragCoord.xy/u_resolution;vec2 m=u_mouse*u_pixelRatio/u_resolution;float aspect=u_resolution.x/u_resolution.y;p.x*=aspect;m.x*=aspect;
      vec2 center=vec2(aspect*.5,.5);float d=rr(p-center,vec2(aspect*.475*u_shapeSize,.455*u_shapeSize),u_roundness*.08);
      float aa=fwidth(d);float border=1.-smoothstep(u_borderSize*.01,u_borderSize*.01+aa,abs(d));float light=exp(-distance(p,m)*mix(4.,12.,u_circleEdge*.5))*u_circleSize*4.;
      vec3 metal=mix(vec3(.79,.63,.39),vec3(.96,.49,.13),clamp(light,0.,1.));float alpha=border*(.24+light);gl_FragColor=vec4(metal,alpha);}` });
    material.defines = { VAR: variation };
    const geometry = new THREE.PlaneGeometry(1, 1); const mesh = new THREE.Mesh(geometry, material); const scene = new THREE.Scene(); scene.add(mesh); const camera = new THREE.OrthographicCamera(); camera.position.z = 1;
    const resize = () => { const w = Math.max(mount.clientWidth, 1), h = Math.max(mount.clientHeight, 1), dpr = Math.min(devicePixelRatio, 2); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.left = -w / 2; camera.right = w / 2; camera.top = h / 2; camera.bottom = -h / 2; camera.updateProjectionMatrix(); mesh.scale.set(w, h, 1); resolution.set(w * dpr, h * dpr); material.uniforms.u_pixelRatio.value = dpr; };
    const move = (e) => { const r = mount.getBoundingClientRect(); mouse.set(e.clientX - r.left, r.height - (e.clientY - r.top)); };
    const ro = new ResizeObserver(resize); ro.observe(mount); document.addEventListener('pointermove', move); resize(); let raf, last = performance.now();
    const frame = (now) => { const dt = (now - last) / 1000; last = now; damp.x = THREE.MathUtils.damp(damp.x, mouse.x, 8, dt); damp.y = THREE.MathUtils.damp(damp.y, mouse.y, 8, dt); renderer.render(scene, camera); raf = requestAnimationFrame(frame); }; raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('pointermove', move); geometry.dispose(); material.dispose(); renderer.dispose(); renderer.domElement.remove(); };
  }, [variation, pixelRatioProp, shapeSize, roundness, borderSize, circleSize, circleEdge]);
  return <div className="shape-blur" ref={mountRef} aria-hidden="true" />;
}

function SpotlightCard({ children, className = '', spotlightColor = 'rgba(244,126,32,.24)' }) {
  const ref = useRef(null);
  const onMove = (e) => { const r = ref.current.getBoundingClientRect(); ref.current.style.setProperty('--mouse-x', `${e.clientX - r.left}px`); ref.current.style.setProperty('--mouse-y', `${e.clientY - r.top}px`); ref.current.style.setProperty('--spotlight-color', spotlightColor); };
  return <div ref={ref} onPointerMove={onMove} className={`spotlight-card ${className}`}>{children}</div>;
}

function CopyButton({ item, onCopy }) {
  const copy = async (event) => { event.preventDefault(); event.stopPropagation(); await navigator.clipboard.writeText(item.value); onCopy(`${item.label}已复制`); };
  return <button className="orbit-contact" type="button" onClick={copy} aria-label={`复制${item.label} ${item.value}`}><span>{item.label}</span><strong>{item.value}</strong></button>;
}

function RecordContact({ onCopy }) {
  const [open, setOpen] = useState(false);
  return <div className={`record-frame ${open ? 'is-open' : ''}`}>
    <div className="record-callout">触碰唱片<br /><em>联系我</em></div>
    <button className="record-trigger" type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label="显示个人联系方式">
      <span className="vinyl">
        <span className="vinyl-label"><b>ZXR</b><small>OPEN MIND<br />SIDE A · 2026</small></span>
      </span>
    </button>
    <div className="contact-orbit" aria-hidden={!open}>{CONTACTS.map((item) => <CopyButton key={item.label} item={item} onCopy={onCopy} />)}</div>
    <div className="record-caption"><span>STUDY THE NEXT</span><b>个人档案</b><small>ZXR—26</small></div>
  </div>;
}

function CertificateArchive() {
  const certificates = [
    { src: certificateJunior, label: '01 / 初级证书', title: '人工智能训练师 · 初级' },
    { src: certificateAdvanced, label: '02 / 高级证书', title: '人工智能训练师 · 高级' }
  ];
  return <section className="certificate-archive" aria-label="橙点人工智能训练师证书档案">
    <div className="certificate-archive-heading"><span>CERTIFICATE WALL / 2026</span><h3>把练习留下来。</h3><p>下滑查看两份原始证书，初级与高级并列记录一段持续发生的学习。</p></div>
    <div className="certificate-wall">
      {certificates.map((item, index) => <figure className={`certificate-tile certificate-tile-${index + 1}`} key={item.label}>
        <div className="certificate-image"><img src={item.src} alt={item.title} loading="lazy" /></div>
        <figcaption><span>{item.label}</span><strong>{item.title}</strong></figcaption>
      </figure>)}
    </div>
    <div className="certificate-reference"><span>VISUAL NOTE</span><img src={editorialReference} alt="排版练习参考" loading="lazy" /><p>每一次证书、练习与排版实验，都是下一次创作的材料。</p></div>
  </section>;
}

function TreeGrowthCanvas() {
  const ref = useRef(null);
  useEffect(() => {
    const mount = ref.current; const stage = mount.parentElement; if (!mount || !stage) return undefined;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 700 ? 1.25 : 1.65)); renderer.setClearColor(0x000000, 0); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace; mount.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); const camera = new THREE.OrthographicCamera(-8, 8, 9, -9, .1, 80); camera.position.set(0, 0, 24); camera.lookAt(0, 0, 0);
    const textureCanvas = document.createElement('canvas'); textureCanvas.width = 512; textureCanvas.height = 1024; const tctx = textureCanvas.getContext('2d');
    const barkGradient = tctx.createLinearGradient(0, 0, 512, 0); barkGradient.addColorStop(0, '#170b06'); barkGradient.addColorStop(.22, '#5f2d12'); barkGradient.addColorStop(.48, '#2c1309'); barkGradient.addColorStop(.7, '#8b5027'); barkGradient.addColorStop(1, '#1a0c06'); tctx.fillStyle = barkGradient; tctx.fillRect(0, 0, 512, 1024);
    let seed = 91827; const random = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < 420; i += 1) { const x = random() * 512, y = random() * 1024, len = 18 + random() * 110; tctx.strokeStyle = random() > .72 ? 'rgba(226,151,76,.22)' : 'rgba(8,3,1,.48)'; tctx.lineWidth = 1 + random() * 6; tctx.beginPath(); tctx.moveTo(x, y); tctx.bezierCurveTo(x + random() * 15 - 7, y + len * .3, x + random() * 12 - 6, y + len * .7, x + random() * 18 - 9, y + len); tctx.stroke(); }
    const bark = new THREE.CanvasTexture(textureCanvas); bark.colorSpace = THREE.SRGBColorSpace; bark.wrapS = bark.wrapT = THREE.RepeatWrapping; bark.repeat.set(2.2, 4.5); bark.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
    const bump = bark.clone(); bump.colorSpace = THREE.NoColorSpace; bump.needsUpdate = true;
    const material = new THREE.MeshStandardMaterial({ map: bark, bumpMap: bump, bumpScale: .16, roughness: .72, metalness: .05, color: 0xffffff });
    const root = new THREE.Group(); root.rotation.z = -.035; root.rotation.y = -.14; scene.add(root);
    const segments = [];
    const addPath = (points, radius, delay = 0, taper = .66) => {
      for (let i = 0; i < points.length - 1; i += 1) { const a = new THREE.Vector3(...points[i]), b = new THREE.Vector3(...points[i + 1]); const delta = b.clone().sub(a); const length = delta.length(); const startRadius = radius * (1 - i / Math.max(points.length - 1, 1) * (1 - taper)); const endRadius = radius * (1 - (i + 1) / Math.max(points.length - 1, 1) * (1 - taper)); const geometry = new THREE.CylinderGeometry(Math.max(.045, endRadius), Math.max(.06, startRadius), 1, innerWidth < 700 ? 8 : 12, 4, false); const mesh = new THREE.Mesh(geometry, material); mesh.castShadow = true; mesh.receiveShadow = true; mesh.position.copy(a); mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.clone().normalize()); mesh.scale.set(1, .001, 1); root.add(mesh); segments.push({ mesh, a, delta, length, start: delay + i / (points.length - 1) * (1 - delay), span: Math.max(.08, .28 / points.length * 5), phase: i * .46 + delay * 9 }); }
    };
    const trunk = [[-7.4,-8.7,0],[-6.7,-7.3,.25],[-5.7,-5.9,-.1],[-4.7,-4.55,.35],[-3.55,-3.35,.1],[-2.3,-2.25,.5],[-.95,-1.15,.05],[.45,-.05,.55],[1.85,1.05,.08],[3.15,2.25,.5],[4.35,3.55,.12],[5.35,5.05,.45],[6.1,6.7,.08],[6.55,8.25,.25]];
    addPath(trunk, 1.05, 0, .38);
    addPath([[-4.6,-4.45,.2],[-5.3,-2.9,.45],[-6.05,-1.35,.05],[-6.8,.2,.3],[-7.45,1.7,.05]], .48, .30, .28);
    addPath([[-1.0,-1.2,.15],[-.75,.55,.6],[-.1,2.2,.18],[.75,3.65,.55],[1.95,4.85,.12]], .52, .43, .25);
    addPath([[2.95,2.1,.3],[4.35,2.85,.68],[5.75,3.05,.18],[7.15,2.7,.5]], .42, .62, .22);
    addPath([[4.45,3.6,.2],[4.2,5.0,.62],[3.65,6.3,.12],[3.1,7.45,.42]], .34, .68, .2);
    addPath([[5.9,6.25,.15],[7.0,6.65,.5],[7.75,7.4,.1]], .27, .82, .16);
    const leafShape = new THREE.Shape(); leafShape.moveTo(0, -.72); leafShape.bezierCurveTo(.62, -.35, .72, .38, 0, .82); leafShape.bezierCurveTo(-.72, .38, -.62, -.35, 0, -.72);
    const leafGeometry = new THREE.ExtrudeGeometry(leafShape, { depth: .075, bevelEnabled: true, bevelSegments: 2, steps: 1, bevelSize: .045, bevelThickness: .035, curveSegments: 8 }); leafGeometry.center();
    const leafMaterials = [
      new THREE.MeshPhysicalMaterial({ color: 0x315238, roughness: .58, metalness: .04, clearcoat: .42, clearcoatRoughness: .35, side: THREE.DoubleSide }),
      new THREE.MeshPhysicalMaterial({ color: 0x6f7a3a, roughness: .62, metalness: .02, clearcoat: .3, clearcoatRoughness: .42, side: THREE.DoubleSide }),
      new THREE.MeshPhysicalMaterial({ color: 0x9b5c2b, roughness: .68, metalness: .03, clearcoat: .24, side: THREE.DoubleSide })
    ];
    const mobileTree = innerWidth < 700;
    const leaves = []; const leafCenters = mobileTree
      ? [[-1.7,.4,.25,.58],[1.55,2.65,.38,.7],[-1.45,4.5,.18,.76],[1.35,6.25,.42,.84],[0,7.55,.2,.9],[-1.65,-1.1,.3,.64]]
      : [[-7.45,1.7,.05,.55],[1.95,4.85,.12,.69],[7.15,2.7,.5,.77],[3.1,7.45,.42,.84],[7.75,7.4,.1,.91],[6.55,8.25,.25,.92],[5.35,5.05,.45,.82],[-6.8,.2,.3,.63]];
    const leavesPerCluster = mobileTree ? 6 : 9;
    leafCenters.forEach((center, clusterIndex) => { for (let i = 0; i < leavesPerCluster; i += 1) { const angle = i / leavesPerCluster * Math.PI * 2 + random() * .65; const radius = (mobileTree ? .22 : .35) + random() * (mobileTree ? .6 : 1.05); const group = new THREE.Group(); group.position.set(center[0] + Math.cos(angle) * radius, center[1] + Math.sin(angle) * radius * .66, center[2] + (random() - .5) * 1.7); group.rotation.set((random() - .5) * 1.2, (random() - .5) * 1.4, angle - Math.PI * .5 + (random() - .5) * .7); const leaf = new THREE.Mesh(leafGeometry, leafMaterials[(clusterIndex + i) % leafMaterials.length]); leaf.castShadow = true; leaf.receiveShadow = true; const finalScale = (mobileTree ? .34 : .42) + random() * (mobileTree ? .34 : .48); leaf.scale.setScalar(.001); group.add(leaf); root.add(group); leaves.push({ group, leaf, start: Math.min(.98, center[3] + i * .012), span: .12 + random() * .08, finalScale, phase: random() * Math.PI * 2, sway: .018 + random() * .035, baseZ: group.rotation.z, baseX: group.rotation.x }); } });
    const ambient = new THREE.HemisphereLight(0xffe1ad, 0x150b08, .72); scene.add(ambient); const rim = new THREE.DirectionalLight(0xffb25c, 2.1); rim.position.set(-8, 10, 12); scene.add(rim); const pointerLight = new THREE.PointLight(0xffc56f, 11, 8.5, 1.8); pointerLight.position.set(0, 0, 5); scene.add(pointerLight);
    const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(20, 22), new THREE.ShadowMaterial({ color: 0x2a1308, opacity: .16 })); shadowPlane.position.z = -2.5; shadowPlane.receiveShadow = true; scene.add(shadowPlane);
    let progress = 0, target = 0, raf = 0, pointer = { x: .55, y: .38 }, last = performance.now();
    const move = (event) => { const rect = stage.getBoundingClientRect(); pointer = { x: (event.clientX - rect.left) / rect.width, y: 1 - (event.clientY - rect.top) / rect.height }; };
    const resize = () => { const w = Math.max(stage.clientWidth, 1), h = Math.max(stage.clientHeight, 1), aspect = w / h; renderer.setSize(w, h, false); camera.left = -9 * aspect; camera.right = 9 * aspect; camera.top = 9; camera.bottom = -9; camera.updateProjectionMatrix(); };
    const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) target = 1; }, { threshold: .08 }); observer.observe(stage); const ro = new ResizeObserver(resize); ro.observe(stage); stage.addEventListener('pointermove', move); resize();
    const frame = (now) => { const dt = Math.min((now - last) / 1000, .04); last = now; progress = THREE.MathUtils.damp(progress, target, 1.22, dt); segments.forEach((segment) => { const local = THREE.MathUtils.smoothstep(progress, segment.start, Math.min(1, segment.start + segment.span)); segment.mesh.scale.y = Math.max(.001, segment.length * local); segment.mesh.position.copy(segment.a).addScaledVector(segment.delta, local * .5); }); const elapsed = now * .001; leaves.forEach((item) => { const bloom = THREE.MathUtils.smoothstep(progress, item.start, Math.min(1, item.start + item.span)); const elastic = bloom < 1 ? 1 + Math.sin(bloom * Math.PI * 3) * (1 - bloom) * .16 : 1; item.leaf.scale.setScalar(Math.max(.001, item.finalScale * bloom * elastic)); item.group.rotation.z = item.baseZ + Math.sin(elapsed * .82 + item.phase) * item.sway * bloom; item.group.rotation.x = item.baseX + Math.cos(elapsed * .67 + item.phase) * item.sway * .7 * bloom; }); root.rotation.y = -.14 + Math.sin(elapsed * .42) * .018 * progress; root.rotation.z = -.035 + Math.sin(elapsed * .31) * .006 * progress; const px = (pointer.x - .5) * 16, py = (pointer.y - .5) * 18; pointerLight.position.x = THREE.MathUtils.damp(pointerLight.position.x, px, 7, dt); pointerLight.position.y = THREE.MathUtils.damp(pointerLight.position.y, py, 7, dt); renderer.render(scene, camera); raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame); return () => { cancelAnimationFrame(raf); observer.disconnect(); ro.disconnect(); stage.removeEventListener('pointermove', move); segments.forEach(({ mesh }) => mesh.geometry.dispose()); material.dispose(); bark.dispose(); bump.dispose(); leafGeometry.dispose(); leafMaterials.forEach((item) => item.dispose()); shadowPlane.geometry.dispose(); shadowPlane.material.dispose(); renderer.dispose(); renderer.domElement.remove(); };
  }, []);
  return <div className="tree-growth tree-growth-3d" ref={ref} aria-hidden="true" />;
}

function Timeline() {
  const ref = useRef(null);
  const onMove = (event) => { const r = ref.current.getBoundingClientRect(); ref.current.style.setProperty('--sun-x', `${event.clientX - r.left}px`); ref.current.style.setProperty('--sun-y', `${event.clientY - r.top}px`); };
  const entries = [
    { time: '2025', title: '橙点人工智能训练师', copy: '初级与高级证书', note: '在高中阶段建立 AI 实践基础' },
    { time: '2026—', title: '荆楚理工学院', copy: '物流管理 · 准大一', note: '把商业和技术放进同一张地图里' },
    { time: 'NOW', title: '个人创作实验室', copy: 'AI 工具持续学习 · 自媒体创作', note: '把每次试验变成下一次出发的坐标' }
  ];
  return <section className="timeline section-pad" id="timeline" ref={ref} onPointerMove={onMove}>
    <div className="sunwash" aria-hidden="true" />
    <header className="section-heading"><span>02 / PATH</span><h2>学习轨迹</h2><p>向下生长，也向外延伸。</p></header>
    <div className="timeline-stage"><TreeGrowthCanvas />
      <div className="timeline-list">{entries.map((entry, index) => <article className={`timeline-entry entry-${index + 1}`} key={entry.time}>
        <div className="time-pin"><i /><span>{entry.time}</span></div>
        <div className="collage"><div className="tape" aria-hidden="true" /><p>{entry.copy}</p><h3>{entry.title}</h3><small>{entry.note}</small></div>
      </article>)}</div>
    </div>
  </section>;
}

function TiltDetails({ project }) {
  const ref = useRef(null); const [style, setStyle] = useState({});
  const onMove = (e) => { const r = ref.current.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width; const y = (e.clientY - r.top) / r.height; setStyle({ '--pointer-x': `${x * 100}%`, '--pointer-y': `${y * 100}%`, transform: `perspective(900px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 9}deg)` }); };
  return <div ref={ref} className="tilt-details" style={style} onPointerMove={onMove} onPointerLeave={() => setStyle({})}>
    <div className="detail-shine" /><span>PROJECT FILE / {project.no}</span><h4>{project.title}</h4><p>{project.summary}</p><dl><div><dt>角色</dt><dd>{project.role}</dd></div><div><dt>技术</dt><dd>{project.tech}</dd></div></dl>
  </div>;
}

function ProjectDetailView({ project, onClose }) {
  useEffect(() => { document.body.classList.add('detail-open'); const key = (e) => e.key === 'Escape' && onClose(); addEventListener('keydown', key); return () => { document.body.classList.remove('detail-open'); removeEventListener('keydown', key); }; }, [onClose]);
  return <div className="project-detail-view" role="dialog" aria-modal="true" aria-labelledby="detail-title">
    <RippleGrid gridColor="#F47E20" opacity={0.22} gridRotation={12} />
    <nav><span>PROJECT / {project.no}</span><button type="button" onClick={onClose} aria-label="关闭项目详情">×</button></nav>
    <main><div className={`detail-poster visual-${project.tone}`}><span>{project.mark}</span><i /></div><article><span>{project.eyebrow}</span><h2 id="detail-title">{project.title}</h2><p className="detail-lead">{project.summary}</p><div className="detail-grid"><section><small>角色</small><strong>{project.role}</strong></section><section><small>方法</small><strong>{project.tech}</strong></section><section><small>状态</small><strong>持续迭代中</strong></section></div>{project.no === '02' ? <CertificateArchive /> : <p className="detail-copy">这不是一个已经封存的项目，而是一份持续增长的工作档案。每一次工具测试、内容拆解和创作复盘，都会被整理为下一次可以直接使用的方法。</p>}<button type="button" className="detail-back" onClick={onClose}>返回项目列表 ←</button></article></main>
  </div>;
}

function ProjectCarousel({ onOpen }) {
  const [active, setActive] = useState(2); const touch = useRef(null);
  const go = (step) => { setActive((v) => (v + step + PROJECTS.length) % PROJECTS.length); };
  const onTouchStart = (e) => { touch.current = e.touches[0].clientX; };
  const onTouchEnd = (e) => { if (touch.current == null) return; const d = e.changedTouches[0].clientX - touch.current; if (Math.abs(d) > 45) go(d < 0 ? 1 : -1); touch.current = null; };
  return <section className="projects section-pad" id="projects">
    <header className="section-heading light"><span>03 / SELECTED WORK</span><h2>项目切片</h2><p>向左右滑动，翻阅正在发生的事。</p></header>
    <div className="project-deck" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      {PROJECTS.map((project, index) => { const offset = (index - active + PROJECTS.length) % PROJECTS.length; const signed = offset === PROJECTS.length - 1 ? -1 : offset; return <article className={`project-card ${index === active ? 'active' : ''}`} style={{ '--stack': signed }} key={project.no} aria-hidden={index !== active}>
        <div className="project-index">{project.no}</div>
        <SpotlightCard className={`project-visual visual-${project.tone}`}><span>{project.mark}</span><i aria-hidden="true" /></SpotlightCard>
        <div className="project-body"><span>{project.eyebrow}</span><h3>{project.title}</h3><p>{project.summary}</p><button type="button" className="text-action" onClick={() => onOpen(project)}>进入完整档案 ↗</button></div>
      </article>; })}
    </div>
    <div className="deck-controls"><button type="button" onClick={() => go(-1)} aria-label="上一个项目">←</button><span>{String(active + 1).padStart(2, '0')} / 03</span><button type="button" onClick={() => go(1)} aria-label="下一个项目">→</button></div>
  </section>;
}

function LanyardQR({ position = [0, 0, 20], gravity = [0, -40, 0], fov = 20, transparent = true, frontImage = null, backImage = null, imageFit = 'cover', lanyardImage = null, lanyardWidth = 1, qrSrc = '' }) {
  const mountRef = useRef(null);
  useEffect(() => {
    const mount = mountRef.current; if (!mount) return undefined;
    const renderer = new THREE.WebGLRenderer({ alpha: transparent, antialias: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1.35 : 1.75)); renderer.setClearColor(0, transparent ? 0 : 1); mount.appendChild(renderer.domElement);
    const scene = new THREE.Scene(); const camera = new THREE.PerspectiveCamera(fov, 1, .1, 100); camera.position.set(...position);
    scene.add(new THREE.AmbientLight(0xffe6bd, 2.8)); const light = new THREE.DirectionalLight(0xffffff, 4); light.position.set(-4, 5, 8); scene.add(light);
    const badgeCanvas = document.createElement('canvas'); badgeCanvas.width = 700; badgeCanvas.height = 900; const bctx = badgeCanvas.getContext('2d');
    const paint = (image) => { const g = bctx.createLinearGradient(0, 0, 700, 900); g.addColorStop(0, '#ead7b5'); g.addColorStop(1, '#b87332'); bctx.fillStyle = g; bctx.fillRect(0, 0, 700, 900); bctx.fillStyle = '#1c1914'; bctx.font = '700 50px Georgia'; bctx.fillText('ZXR / ACCESS', 58, 84); bctx.font = '24px sans-serif'; bctx.fillText('SCAN TO OPEN THE ARCHIVE', 58, 126); const size = 540; if (image) bctx.drawImage(image, 80, 190, size, size); bctx.fillStyle = '#1c1914'; bctx.font = '28px sans-serif'; bctx.fillText('周曦瑞 · PERSONAL FILE', 58, 810); texture.needsUpdate = true; };
    const texture = new THREE.CanvasTexture(badgeCanvas); texture.colorSpace = THREE.SRGBColorSpace; paint(); const image = new Image(); image.onload = () => paint(image); image.src = frontImage || qrSrc;
    const card = new THREE.Mesh(new THREE.BoxGeometry(3.7, 4.75, .12), new THREE.MeshPhysicalMaterial({ map: texture, roughness: .64, metalness: .34, clearcoat: 1, clearcoatRoughness: .18 })); scene.add(card);
    const clip = new THREE.Mesh(new THREE.TorusGeometry(.36, .09, 16, 36), new THREE.MeshStandardMaterial({ color: 0xc7a56e, metalness: .9, roughness: .24 })); clip.position.y = 2.46; card.add(clip);
    const points = new Float32Array(18); const ropeGeometry = new THREE.BufferGeometry(); ropeGeometry.setAttribute('position', new THREE.BufferAttribute(points, 3)); const rope = new THREE.Line(ropeGeometry, new THREE.LineBasicMaterial({ color: 0x5a3219, linewidth: lanyardWidth })); scene.add(rope);
    const anchor = new THREE.Vector3(0, 5.2, 0); const pos = new THREE.Vector3(.8, .2, 0); const vel = new THREE.Vector3(); let dragging = false; let raf = 0; let last = performance.now();
    const pointer = (e) => { const r = renderer.domElement.getBoundingClientRect(); return new THREE.Vector3(((e.clientX-r.left)/r.width-.5)*8, (-(e.clientY-r.top)/r.height+.5)*8, 0); };
    const down = (e) => { dragging = true; pos.copy(pointer(e)); renderer.domElement.setPointerCapture(e.pointerId); };
    const move = (e) => { if (dragging) pos.copy(pointer(e)); };
    const up = (e) => { dragging = false; renderer.domElement.releasePointerCapture?.(e.pointerId); };
    renderer.domElement.addEventListener('pointerdown', down); renderer.domElement.addEventListener('pointermove', move); renderer.domElement.addEventListener('pointerup', up); renderer.domElement.addEventListener('pointercancel', up);
    const resize = () => { const w=Math.max(mount.clientWidth,1),h=Math.max(mount.clientHeight,1); renderer.setSize(w,h,false); camera.aspect=w/h; camera.updateProjectionMatrix(); }; const ro=new ResizeObserver(resize);ro.observe(mount);resize();
    const frame=(now)=>{const dt=Math.min((now-last)/1000,.035);last=now;if(!dragging){const spring=new THREE.Vector3(0,.25,0).sub(pos).multiplyScalar(8);vel.addScaledVector(spring,dt);vel.y+=gravity[1]*dt*.018;vel.multiplyScalar(.965);pos.addScaledVector(vel,dt);}card.position.copy(pos);card.rotation.z=THREE.MathUtils.damp(card.rotation.z,-pos.x*.08,5,dt);card.rotation.y=THREE.MathUtils.damp(card.rotation.y,pos.x*.035,5,dt);for(let i=0;i<6;i++){const t=i/5;const sag=Math.sin(Math.PI*t)*(1.1+Math.abs(pos.x)*.06);points[i*3]=THREE.MathUtils.lerp(anchor.x,pos.x,t);points[i*3+1]=THREE.MathUtils.lerp(anchor.y,pos.y+2.45,t)-sag;points[i*3+2]=0;}ropeGeometry.attributes.position.needsUpdate=true;renderer.render(scene,camera);raf=requestAnimationFrame(frame);};raf=requestAnimationFrame(frame);
    return()=>{cancelAnimationFrame(raf);ro.disconnect();renderer.domElement.removeEventListener('pointerdown',down);renderer.domElement.removeEventListener('pointermove',move);renderer.domElement.removeEventListener('pointerup',up);renderer.domElement.removeEventListener('pointercancel',up);card.geometry.dispose();card.material.dispose();clip.geometry.dispose();clip.material.dispose();ropeGeometry.dispose();rope.material.dispose();texture.dispose();renderer.dispose();renderer.domElement.remove();};
  }, [backImage, fov, frontImage, gravity, imageFit, lanyardImage, lanyardWidth, position, qrSrc, transparent]);
  return <div className="lanyard-wrapper" ref={mountRef} aria-hidden="true" />;
}

function QRDock() {
  const [src, setSrc] = useState('');
  useEffect(() => { QRCode.toDataURL(window.location.href.split('#')[0], { width: 280, margin: 1, color: { dark: '#1a1712', light: '#f4efe4' } }).then(setSrc); }, []);
  return <div className="qr-dock" aria-label="可拖动二维码重力吊牌">
    <div className="qr-dock-copy"><span>DRAG / SCAN</span><b>拖动吊牌</b></div>
    <div className="qr-dock-card">{src && <img className="qr-dock-static" src={src} alt="当前页面访问二维码" />}{src && <LanyardQR qrSrc={src} position={[0, 0, 18]} gravity={[0, -40, 0]} />}</div>
  </div>;
}

function App() {
  const [toast, setToast] = useState(''); const [selectedProject, setSelectedProject] = useState(null);
  const showToast = useCallback((message) => { setToast(message); window.clearTimeout(showToast.timer); showToast.timer = window.setTimeout(() => setToast(''), 1800); }, []);
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger); const lenis = new Lenis({ duration: 1.18, smoothWheel: true, wheelMultiplier: .88, touchMultiplier: 1.05 });
    const update = (time) => lenis.raf(time * 1000); gsap.ticker.add(update); gsap.ticker.lagSmoothing(0); lenis.on('scroll', ScrollTrigger.update);
    gsap.utils.toArray('.transition-band').forEach((band) => gsap.fromTo(band.querySelector('i'), { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: band, start: 'top 85%', end: 'bottom 20%', scrub: 1 } }));
    gsap.utils.toArray('.section-heading,.statement>div,.contact>h2').forEach((el) => gsap.fromTo(el, { opacity: .15, y: 80 }, { opacity: 1, y: 0, scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 48%', scrub: .7 } }));
    return () => { gsap.ticker.remove(update); lenis.destroy(); ScrollTrigger.getAll().forEach((item) => item.kill()); };
  }, []);
  const downloadResume = () => { const content = `周曦瑞\n求职方向：AI 工具持续学习、自媒体创作\n\n教育背景\n荆楚理工学院 · 物流管理专业 · 准大一\n\n证书\n阿里巴巴旗下橙点人工智能训练师初级、高级证书\n\n联系方式\n电话：15337321173\n邮箱：zxr20080211@qq.com\n微信：hyss26420901`; const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type: 'text/plain;charset=utf-8' })); a.download = '周曦瑞-个人简历.txt'; a.click(); URL.revokeObjectURL(a.href); };
  return <ClickSpark><div className="site-shell"><RippleGrid /><ScrollDissolve />
    <nav className="topbar" aria-label="主导航"><a href="#top" className="brand">ZXR / 01</a><div className="topbar-actions"><a href="#timeline">轨迹</a><a href="#projects">项目</a></div></nav>
    <QRDock />
    <main id="top">
      <section className="hero section-pad"><div className="hero-copy"><p className="kicker">个人档案 / 2026</p><TextPressure text={'让经历\n更有故事感'} width weight italic alpha={false} flex={false} stroke={false} scale={false} textColor="#1d1b17" strokeColor="#F47E20" minFontSize={48} /><p className="hero-intro">我是周曦瑞，荆楚理工学院物流管理专业准大一。持续拆解 AI 工具，把新鲜想法变成可分享、可复用的内容。</p><div className="hero-actions"><button type="button" className="primary-action" onClick={downloadResume}>下载简历 <span>↓</span></button><a href="#projects" className="secondary-action">查看项目 ↘</a></div></div><RecordContact onCopy={showToast} /></section>
      <TransitionBand index={1} label="CURIOSITY INTO PRACTICE" />
      <section className="statement section-pad"><ShapeBlur /><div className="statement-no">01 / PROFILE</div><div><h2>把好奇心<br />变成生产力。</h2><p>从物流管理出发，我关注人与工具如何更高效地协作。高中阶段考取阿里巴巴旗下橙点人工智能训练师初级与高级证书，正在建立属于自己的 AI 学习与内容创作方法。</p></div><aside><span>FOCUS</span><b>AI 工具</b><b>持续学习</b><b>自媒体创作</b></aside></section>
      <TransitionBand index={2} label="TIME LEAVES A TEXTURE" /><Timeline /><TransitionBand index={3} label="SELECTED WORK IN MOTION" /><ProjectCarousel onOpen={setSelectedProject} /><TransitionBand index={4} label="LET'S MAKE SOMETHING" />
      <section className="contact section-pad" id="contact"><span>04 / CONTACT</span><h2>一起做点<br />有意思的事。</h2><div className="contact-list">{CONTACTS.map((item) => <button key={item.label} type="button" onClick={() => navigator.clipboard.writeText(item.value).then(() => showToast(`${item.label}已复制`))}><span>{item.label}</span><strong>{item.value}</strong><i>复制 ↗</i></button>)}</div></section>
    </main>
    <footer><span>周曦瑞 · PERSONAL ARCHIVE</span><span>© 2026 / JINGMEN</span></footer>
    <div className={`toast ${toast ? 'show' : ''}`} role="status">{toast}</div>{selectedProject && <ProjectDetailView project={selectedProject} onClose={() => setSelectedProject(null)} />}
  </div></ClickSpark>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
