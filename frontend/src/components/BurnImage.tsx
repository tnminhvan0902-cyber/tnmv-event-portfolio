import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";

export interface BurnImageHandle {
  render: (index: number, progress: number, nextIndex?: number) => void;
}

interface BurnImageProps {
  images: readonly { image: string; alt: string }[];
  activeIndex: number;
  enabled: boolean;
}

const vertexSource = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position * .5 + .5;
  gl_Position = vec4(position, 0., 1.);
}`;

const fragmentSource = `
precision highp float;
varying vec2 uv;
uniform sampler2D beforeImage;
uniform sampler2D afterImage;
uniform vec2 frameSize;
uniform vec2 beforeSize;
uniform vec2 afterSize;
uniform float progress;
uniform float seed;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), u.x),
             mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), u.x), u.y);
}
float fbm(vec2 p) {
  float value = 0.;
  float weight = .5;
  for (int i = 0; i < 5; i++) {
    value += weight * noise(p);
    p = p * 2.03 + vec2(19.1, 7.7);
    weight *= .5;
  }
  return value;
}
vec4 cover(sampler2D image, vec2 size) {
  float imageAspect = size.x / size.y;
  float frameAspect = frameSize.x / frameSize.y;
  vec2 crop = vec2(min(1., frameAspect / imageAspect), min(1., imageAspect / frameAspect));
  return texture2D(image, (uv - .5) * crop + .5);
}
void main() {
  vec4 before = cover(beforeImage, beforeSize);
  vec4 after = cover(afterImage, afterSize);
  if (progress <= .001) { gl_FragColor = before; return; }
  if (progress >= .999) { gl_FragColor = after; return; }
  float aspect = frameSize.x / frameSize.y;
  vec2 p = (uv - vec2(.53, .59)) * vec2(aspect, 1.);
  float irregularity = fbm(p * 7.5 + seed * 5.1) - .5;
  float fine = noise(p * 67. + seed) - .5;
  float radius = mix(-.16, length(vec2(aspect * .65, .72)) + .16, progress);
  float edge = length(p) + irregularity * .19 + fine * .012 - radius;
  float reveal = 1. - smoothstep(-.003, .003, edge);
  vec3 color = mix(before.rgb, after.rgb, reveal);
  float ash = (1. - smoothstep(.006, .055, edge)) * step(0., edge);
  color *= 1. - ash * .84;
  float ember = exp(-abs(edge) * 105.);
  float heat = exp(-abs(edge) * 340.);
  float flicker = .78 + .22 * noise(p * 53. + progress * 8.);
  color += vec3(1., .32, .025) * ember * 1.3 * flicker;
  color = mix(color, vec3(1., .94, .73), heat * .95);
  gl_FragColor = vec4(color, 1.);
}`;

/** Draw only during a slide transition, image readiness or dimension changes. */
export const BurnImage = forwardRef<BurnImageHandle, BurnImageProps>(
  function BurnImage({ images, activeIndex, enabled }, ref) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const draw = useRef<() => void>(() => undefined);
    const position = useRef({ index: activeIndex, progress: 0, nextIndex: activeIndex });
    const [ready, setReady] = useState(false);

    useImperativeHandle(
      ref,
      () => ({
        render(index, progress, nextIndex = index + 1) {
          position.current = { index, progress, nextIndex };
          draw.current();
        },
      }),
      [],
    );

    useEffect(() => {
      const element = canvas.current;
      if (!enabled || !element) return;
      const gl = element.getContext("webgl", {
        alpha: false,
        antialias: false,
        powerPreference: "low-power",
        preserveDrawingBuffer: true,
      });
      if (!gl) return;
      let disposed = false;
      let contextLost = false;
      const shaders: WebGLShader[] = [];
      const textures: WebGLTexture[] = [];
      const sources: HTMLImageElement[] = [];
      let program: WebGLProgram | null = null;
      let buffer: WebGLBuffer | null = null;
      let resize: ResizeObserver | undefined;
      const compile = (type: number, source: string) => {
        const shader = gl.createShader(type);
        if (!shader) throw new Error("Shader unavailable");
        shaders.push(shader);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
          throw new Error("Image transition shader unavailable");
        return shader;
      };
      const lost = (event: Event) => {
        event.preventDefault();
        contextLost = true;
        setReady(false);
      };
      element.addEventListener("webglcontextlost", lost);
      try {
        program = gl.createProgram();
        if (!program) throw new Error("Image transition program unavailable");
        gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
        gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS))
          throw new Error("Image transition link failed");
        gl.useProgram(program);
        buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW,
        );
        const attribute = gl.getAttribLocation(program, "position");
        gl.enableVertexAttribArray(attribute);
        gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
        const uniforms = Object.fromEntries(
          [
            "beforeImage",
            "afterImage",
            "beforeSize",
            "afterSize",
            "frameSize",
            "progress",
            "seed",
          ].map((name) => [name, gl.getUniformLocation(program!, name)]),
        );
        let loaded = 0;
        draw.current = () => {
          if (disposed || contextLost || loaded !== images.length || !program)
            return;
          const { index, progress, nextIndex } = position.current;
          const before = Math.min(index, images.length - 1);
          const after = Math.min(nextIndex, images.length - 1);
          gl.useProgram(program);
          const rect = element.getBoundingClientRect();
          const scale = Math.min(
            devicePixelRatio || 1,
            1.5,
            1400 / Math.max(1, rect.width),
          );
          const width = Math.max(1, Math.round(rect.width * scale));
          const height = Math.max(1, Math.round(rect.height * scale));
          if (element.width !== width || element.height !== height) {
            element.width = width;
            element.height = height;
          }
          gl.viewport(0, 0, width, height);
          gl.uniform2f(uniforms.frameSize, width, height);
          gl.uniform2f(
            uniforms.beforeSize,
            sources[before].naturalWidth,
            sources[before].naturalHeight,
          );
          gl.uniform2f(
            uniforms.afterSize,
            sources[after].naturalWidth,
            sources[after].naturalHeight,
          );
          gl.uniform1f(uniforms.progress, progress);
          gl.uniform1f(uniforms.seed, before + 1);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, textures[before]);
          gl.uniform1i(uniforms.beforeImage, 0);
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, textures[after]);
          gl.uniform1i(uniforms.afterImage, 1);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
        };
        images.forEach((image, index) => {
          const texture = gl.createTexture();
          if (!texture) throw new Error("Image transition texture unavailable");
          textures[index] = texture;
          const source = new Image();
          sources[index] = source;
          source.onload = () => {
            if (disposed || contextLost) return;
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texParameteri(
              gl.TEXTURE_2D,
              gl.TEXTURE_WRAP_S,
              gl.CLAMP_TO_EDGE,
            );
            gl.texParameteri(
              gl.TEXTURE_2D,
              gl.TEXTURE_WRAP_T,
              gl.CLAMP_TO_EDGE,
            );
            gl.texImage2D(
              gl.TEXTURE_2D,
              0,
              gl.RGBA,
              gl.RGBA,
              gl.UNSIGNED_BYTE,
              source,
            );
            loaded += 1;
            if (loaded === images.length) {
              draw.current();
              setReady(true);
            }
          };
          source.src = image.image;
        });
        resize = new ResizeObserver(() => draw.current());
        resize.observe(element);
      } catch {
        setReady(false);
        draw.current = () => undefined;
      }
      return () => {
        disposed = true;
        draw.current = () => undefined;
        resize?.disconnect();
        element.removeEventListener("webglcontextlost", lost);
        sources.forEach((source) => {
          source.onload = null;
        });
        textures.forEach((texture) => gl.deleteTexture(texture));
        shaders.forEach((shader) => gl.deleteShader(shader));
        if (program) gl.deleteProgram(program);
        if (buffer) gl.deleteBuffer(buffer);
        setReady(false);
      };
    }, [enabled, images]);

    return (
      <div className="event-burn-image">
        <img
          src={images[activeIndex].image}
          alt={images[activeIndex].alt}
          width={1600}
          height={1100}
          decoding="async"
        />
        {enabled && (
          <canvas ref={canvas} aria-hidden="true" data-ready={ready} />
        )}
      </div>
    );
  },
);
