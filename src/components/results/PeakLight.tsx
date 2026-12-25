"use client";

import { useRef } from "react";
import { MOTION_OK } from "@/components/motion/afterLoad";
import { useScrollScene } from "@/components/motion/useScrollScene";

const VERTEX = `attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}`;

const NOISE = `
float hash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}`;

/**
 * The uneven edge of the light is layered noise, far too costly to work out for
 * two million pixels on every frame (it took 10 to 20 ms on integrated
 * graphics). It never changes shape, only slides, so it is painted once into a
 * small texture: the noise in red, its slope in green and blue.
 */
const FIELD = { width: 1024, height: 566 };
const FIELD_MAP = "const vec2 fieldSize=vec2(7.6,4.2),fieldStart=vec2(.1,.9);"; // covers every q*3.2 and shift below
const FIELD_FRAGMENT = `
precision highp float;
${FIELD_MAP}${NOISE}
float fbm(vec2 q){return .55*noise(q)+.28*noise(q*2.1+7.)+.17*noise(q*4.3+19.);}
void main(){
  vec2 q=gl_FragCoord.xy/vec2(${FIELD.width}.,${FIELD.height}.)*fieldSize-fieldStart;
  float n=fbm(q);
  gl_FragColor=vec4(n,.5+2.*(fbm(q+vec2(.06,0.))-n),.5+2.*(fbm(q+vec2(0.,.06))-n),1.);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 v;
uniform sampler2D before, after, field;
uniform vec2 box, img, focal;
uniform float p, pass, from, to, flip;
uniform vec3 ground;
${FIELD_MAP}${NOISE}

void main(){
  // same crop as CSS object-fit: cover + object-position
  float rb=box.x/box.y, ri=img.x/img.y;
  vec2 s=rb<ri?vec2(rb/ri,1.):vec2(1.,ri/rb);
  vec2 uv=vec2(mix(v.x,1.-v.x,flip),v.y)*s+(1.-s)*focal;

  vec2 q=vec2(uv.x*ri,uv.y);
  vec3 f=texture2D(field,(q*3.2+vec2(p*1.6,-p*.8)+fieldStart)/fieldSize).rgb;
  // measured on the photograph, not the screen: the face spans .31 to .77 of it
  float edge=uv.x+.1*(uv.y-.5)+.12*(f.r-.5);
  float d=mix(.16,.92,pass)-edge;          // > 0 once the light has passed
  float wide=.3+.6*s.x;                    // same width on screen in the tighter phone crop
  float lit=smoothstep(0.,.14,pass)*smoothstep(1.,.86,pass);

  float band=lit*exp(-pow(d/(.085*wide),2.));               // the serum front
  float core=lit*exp(-pow((d-.012*wide)/(.02*wide),2.));    // its bright meniscus

  vec3 a=texture2D(before,uv).rgb;
  vec3 b=texture2D(after,uv).rgb;
  // hair and shadow stay still: refracting fine dark strands only makes moire
  float skin=smoothstep(.3,.55,dot(b,vec3(.3,.6,.1)));

  // the front bends the image like a bead of liquid moving over skin;
  // away from it the bend is under half a pixel, so the extra lookups are skipped
  if(band>.01){
    vec2 grad=vec2(1.,.16)+2.7*(f.gb-.5);
    vec2 bend=skin*grad*band*.02*wide*sign(d)*smoothstep(0.,.05,abs(d));
    vec2 spread=skin*grad*band*.0035*wide;
    a=vec3(texture2D(before,uv+bend+spread).r,texture2D(before,uv+bend).g,texture2D(before,uv+bend-spread).b);
    b=vec3(texture2D(after,uv+bend+spread).r,texture2D(after,uv+bend).g,texture2D(after,uv+bend-spread).b);
  }
  vec3 c=mix(a,b,mix(from,to,smoothstep(-.012,.045,d)));

  // warm light: a soft lamp ahead of the front, a lit rim on it, a wash that settles behind
  vec3 warm=vec3(1.,.90,.78);
  float light=.34*band+.16*lit*exp(-max(d,0.)*7.)*step(0.,d);
  if(core>.004)light+=.42*core*(.55+.45*noise(q*26.));
  c=1.-(1.-c)*(1.-warm*light*mix(.45,1.,skin));
  // the photograph sinks into the page over its last third, as the CSS gradient under this canvas does
  gl_FragColor=vec4(mix(c,ground,clamp(v.y*3.-2.,0.,1.)),1.);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null;
}

function createProgram(gl: WebGLRenderingContext, fragment: string) {
  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, fragment);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return null;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.bindAttribLocation(program, 0, "a");
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/** Same URL next/image would pick at full bleed, so the texture is usually already in cache. */
async function loadImage(src: string) {
  const image = new window.Image();
  image.src = `/_next/image?url=${encodeURIComponent(src)}&w=1920&q=75`;
  await image.decode(); // off the main thread, so the upload below doesn't stall a scroll
  return image;
}

/**
 * Where scroll progress p sits in the course of treatment. The rail marks
 * Before, each session, then After, evenly spaced: every gap before the last is
 * one pass of light, and the last is the skin settling in the weeks that follow.
 */
function courseAt(p: number, sessions: number) {
  const settled = 0.16; // the share of the change that arrives after the final session
  const step = (1 - settled) / sessions;
  const at = p * (sessions + 1);
  if (at >= sessions) {
    const level = 1 - settled + settled * (at - sessions);
    return { pass: 1, from: level, to: level };
  }
  const done = Math.floor(at);
  return { pass: at - done, from: done * step, to: (done + 1) * step };
}

async function createPainter(canvas: HTMLCanvasElement, beforeSrc: string, afterSrc: string, sessions: number) {
  const [before, after] = await Promise.all([loadImage(beforeSrc), loadImage(afterSrc)]);
  const gl = canvas.getContext("webgl", { antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const fieldProgram = createProgram(gl, FIELD_FRAGMENT);
  const program = createProgram(gl, FRAGMENT);
  if (!fieldProgram || !program) return null;

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const createTexture = (unit: number, image?: HTMLImageElement) => {
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    if (image) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, FIELD.width, FIELD.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    return texture;
  };
  createTexture(0, before);
  createTexture(1, after);

  const field = createTexture(2);
  gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, field, 0);
  gl.viewport(0, 0, FIELD.width, FIELD.height);
  gl.useProgram(fieldProgram);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  gl.useProgram(program);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform1i(uniform("before"), 0);
  gl.uniform1i(uniform("after"), 1);
  gl.uniform1i(uniform("field"), 2);
  gl.uniform2f(uniform("img"), before.naturalWidth, before.naturalHeight);
  const page = getComputedStyle(document.body);
  gl.uniform1f(uniform("flip"), page.direction === "rtl" ? 1 : 0);
  const [r, g, b] = (page.backgroundColor.match(/[\d.]+/g) ?? []).map((channel) => Number(channel) / 255);
  gl.uniform3f(uniform("ground"), r, g, b);
  const box = uniform("box");
  const focal = uniform("focal");
  const p = uniform("p");
  const pass = uniform("pass");
  const from = uniform("from");
  const to = uniform("to");

  return {
    resize() {
      // never more pixels than the photograph itself has: they would cost time and show nothing
      const shown = Math.max(canvas.clientHeight, (canvas.clientWidth * before.naturalHeight) / before.naturalWidth);
      const dpr = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, before.naturalHeight / shown));
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(box, canvas.width, canvas.height);
      // the canvas carries the photographs' own object-position classes
      const [x, y] = getComputedStyle(canvas).objectPosition.split(" ").map(parseFloat);
      gl.uniform2f(focal, x / 100, y / 100);
    },
    draw(progress: number) {
      const course = courseAt(progress, sessions);
      gl.uniform1f(p, progress);
      gl.uniform1f(pass, course.pass);
      gl.uniform1f(from, course.from);
      gl.uniform1f(to, course.to);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/**
 * Drives the peak. ScrollTrigger scrubs one number; it is written as --p on the
 * two CSS layers that read it (on the section, every descendant would be
 * restyled each frame) and drawn by the shader. Frames are only painted while that
 * number is changing.
 *
 * The canvas paints the whole picture, including the RTL mirroring and the fade to
 * the page. As separate CSS layers over a canvas that changes every frame, those
 * two alone took about half of the graphics time on an integrated GPU.
 *
 * data-painted on .peak-media swaps the CSS photographs for the canvas from its
 * first real frame, and back if the context is lost. The canvas is deliberately
 * not declared opaque (no alpha: false, no background colour): the browser may
 * then skip everything behind it, the likely cause of old text showing through
 * at the bottom of this scene on the owner's AMD GPU.
 */
export function PeakLight({ beforeSrc, afterSrc, sessions }: { beforeSrc: string; afterSrc: string; sessions: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useScrollScene(({ gsap, ScrollTrigger }) => {
    const canvas = ref.current;
    const section = canvas?.closest<HTMLElement>("section");
    const rail = section?.querySelector<HTMLElement>(".peak-rail");
    const photo = section?.querySelector<HTMLElement>(".peak-after");
    const media = canvas?.closest<HTMLElement>(".peak-media");
    if (!canvas || !rail || !photo || !section || !media) return;

    gsap.matchMedia().add(MOTION_OK, () => {
      const state = { p: 0 };
      let painter: Awaited<ReturnType<typeof createPainter>> = null;
      let live = true;

      const render = () => {
        const p = state.p.toFixed(4);
        rail.style.setProperty("--p", p);
        // the photograph is fully covered once the canvas paints
        if (painter) painter.draw(state.p);
        else photo.style.setProperty("--p", p);
      };
      const resize = () => {
        painter?.resize();
        render();
      };

      gsap.to(state, {
        p: 1,
        ease: "none",
        onUpdate: render,
        scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.5 },
      });

      // textures and context are only created as the section approaches
      const loader = ScrollTrigger.create({
        trigger: section,
        start: "top 250%",
        once: true,
        onEnter: () => {
          createPainter(canvas, beforeSrc, afterSrc, sessions)
            .then((created) => {
              if (!live || !created) return;
              painter = created;
              resize();
              media.dataset.painted = "";
            })
            .catch(() => {}); // the CSS layers already show the same transition
        },
      });

      const onLost = () => {
        painter = null;
        delete media.dataset.painted;
        render();
      };
      const observer = new ResizeObserver(resize);
      observer.observe(canvas);
      canvas.addEventListener("webglcontextlost", onLost);
      return () => {
        live = false;
        loader.kill();
        observer.disconnect();
        canvas.removeEventListener("webglcontextlost", onLost);
        delete media.dataset.painted;
        rail.style.removeProperty("--p");
        photo.style.removeProperty("--p");
      };
    });
  });

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="peak-canvas absolute inset-0 h-full w-full object-[46%_40%] wide:object-[0%_40%]"
    />
  );
}
