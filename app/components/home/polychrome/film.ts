import type { PolychromeFrame } from "~/types"

const scanlines = 128

// The worker supplies a smooth light field. Sample the logo and all etched details at device resolution.
const vertexSource = `#version 300 es
out vec2 uv;

void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = vec2(corner.x, 1.0 - corner.y);
  gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0);
}`

const fragmentSource = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 colour;
uniform sampler2D artwork;
uniform sampler2D lightMap;
uniform vec2 pointer;
uniform float time;
uniform float intensity;

float grain(vec2 cell) {
  vec3 p = fract(vec3(cell.xyx) * vec3(0.1031, 0.11369, 0.13787));
  p += dot(p, p.yzx + 19.19);
  return fract((p.x + p.y) * p.z);
}

float luminance(vec3 rgb) {
  return dot(rgb, vec3(0.2126, 0.7152, 0.0722));
}

// Each stamped star stays in the same place. Its facets catch the light at different tilts.
float star(vec2 coord, vec2 tilt) {
  vec2 cell = floor(coord);
  float seed = grain(cell);
  vec2 local = abs(fract(coord) - 0.5 + 0.47 * (vec2(seed, grain(cell.yx + 3.7)) - 0.5));
  float rays = 0.019 / (0.09 + max(local.x, local.y) * 3.0);
  float shape = (1.0 - smoothstep(rays * 0.38, rays, min(local.x, local.y)))
    * (1.0 - smoothstep(0.02, 0.24, max(local.x, local.y)));
  float spark = max(0.0, cos(seed * 71.0 + time + dot(tilt, vec2(5.0, 3.75))));
  return shape * (0.02 + 0.8 * pow(spark, 13.0));
}

vec3 foil(vec3 ink, vec4 spectrum) {
  vec2 tilt = pointer - 0.5;
  vec2 offset = uv - pointer;
  float specular = exp(-dot(offset, offset) * 23.0);
  float emboss = dot(uv, vec2(84.0, 112.0));
  float groove = 0.5 + 0.5 * sin(6.283 * (emboss + 0.45 * sin(uv.y * 9.0)));
  float etched = smoothstep(0.72, 0.98, groove);
  float facet = grain(floor(uv * 225.0));
  float sparkle = pow(max(0.0, cos(29.0 * facet + dot(tilt, vec2(13.0, 9.0)) + time * 0.6)), 42.0);
  float flecks = sparkle * (0.04 + specular * 0.16);
  float stars = star(uv * 9.0, tilt) * (0.67 + 0.33 * specular);
  float glint = flecks + stars + specular * 0.25;
  float relief = spectrum.a * (0.86 + etched * 0.35 + facet * 0.14);
  vec3 reflection = spectrum.rgb * relief + vec3(0.94, 0.97, 1.0) * glint;
  return ink + (1.0 - ink) * reflection;
}

// The logo is opaque. Use its bright lettering as the emission mask for the hologram.
float emission(vec2 pos) {
  return smoothstep(0.34, 0.94, luminance(texture(artwork, pos).rgb));
}

vec3 hologram(vec4 spectrum) {
  float row = floor(uv.y * 170.0);
  float phase = time * 1.18 + pointer.x * 2.8;
  float noise = grain(vec2(floor(row * 0.5), floor(time * 10.0)));
  float sweep = abs(fract(uv.y * 0.72 - phase * 0.23) - 0.5);
  float tear = (1.0 - smoothstep(0.0, 0.06, sweep)) * (noise - 0.5);
  float displacement = 0.022 * tear + 0.0012 * sin(uv.y * 32.0 + phase * 2.0);
  vec2 pos = uv + vec2(displacement, 0.0);
  vec3 ink = texture(artwork, pos).rgb;
  vec3 tint = spectrum.rgb;
  float lightness = (max(ink.r, max(ink.g, ink.b)) + min(ink.r, min(ink.g, ink.b))) * 0.5;
  vec3 printColour = 2.0 * (tint - 0.5) * min(lightness, 1.0 - lightness) + lightness;
  vec3 reflected = mix(ink, printColour, 0.84) + tint * (0.105 + 0.11 * intensity);
  vec2 ghost = vec2(0.008 + 0.004 * sin(phase) + displacement * 1.7, 0.001);
  float mask = emission(pos);
  float rim = max(0.0, emission(pos - ghost) - mask);
  float fringe = max(0.0, emission(pos + ghost) - mask);
  float bloom = 0.0;
  for (int i = 0; i < 8; ++i) {
    float a = float(i) * 0.785398;
    vec2 stepUV = vec2(cos(a), sin(a));
    bloom += emission(pos + stepUV * 0.006) + emission(pos + stepUV * 0.018) * 0.6;
  }
  float glow = (0.038 * bloom + rim * 0.53) * (0.8 + 0.14 * sin(phase * 2.5) + abs(tear));
  float scan = 0.94 + 0.065 * sin(uv.y * 6.283185 * ${scanlines}.0);
  return (reflected + vec3(0.09, 1.0, 0.86) * glow + vec3(0.8, 0.21, 0.62) * fringe * 0.48) * scan;
}

void main() {
  vec4 spectrum = texture(lightMap, uv);
  #ifdef HOLOGRAM
    colour = vec4(hologram(spectrum), 1.0);
  #else
    colour = vec4(foil(texture(artwork, uv).rgb, spectrum), 1.0);
  #endif
}`

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)

  if (!shader) {
    throw new Error("Cannot allocate shader")
  }

  gl.shaderSource(shader, source)
  gl.compileShader(shader)

  return shader
}

function createFilm(gl: WebGL2RenderingContext, image: HTMLImageElement, alternate: boolean, size: number) {
  const program = gl.createProgram()

  if (!program) {
    throw new Error("Cannot allocate program")
  }

  const fragment = alternate
    ? fragmentSource.replace("precision highp float;", "#define HOLOGRAM\nprecision highp float;")
    : fragmentSource
  const shaders = [
    compile(gl, gl.VERTEX_SHADER, vertexSource),
    compile(gl, gl.FRAGMENT_SHADER, fragment),
  ]

  for (const shader of shaders) {
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }

  gl.linkProgram(program)

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || "Cannot link shaders")
  }

  gl.useProgram(program)

  function bindTexture(name: string, index: number) {
    const texture = gl.createTexture()

    gl.activeTexture(gl.TEXTURE0 + index)
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.uniform1i(gl.getUniformLocation(program, name), index)

    return texture
  }

  const artwork = bindTexture("artwork", 0)

  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
  const light = bindTexture("lightMap", 1)

  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, size, size)
  const pointer = gl.getUniformLocation(program, "pointer")
  const time = gl.getUniformLocation(program, "time")
  const intensity = gl.getUniformLocation(program, "intensity")

  function draw(data: PolychromeFrame) {
    const {
      pixels, seconds, intensity: amount, pointerX: x, pointerY: y,
    } = data

    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight)
    gl.uniform1f(time, seconds)
    gl.uniform1f(intensity, amount)
    gl.uniform2f(pointer, x, y)
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, size, size, gl.RGBA, gl.UNSIGNED_BYTE, pixels)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }

  function dispose() {
    gl.deleteTexture(light)
    gl.deleteTexture(artwork)
    gl.deleteProgram(program)
    gl.getExtension("WEBGL_lose_context")
      ?.loseContext()
  }

  return {
    draw, dispose,
  }
}

// On devices without WebGL, composite at native resolution with a smaller, smoothly interpolated colour map
function createComposite(canvas: HTMLCanvasElement, image: HTMLImageElement, alternate: boolean) {
  const lowRes = document.createElement("canvas")
  const composite = canvas.getContext("2d", { alpha: false })
  const field = lowRes.getContext("2d")

  if (!composite || !field) {
    throw new Error("Cannot initialise the foil canvas")
  }

  const context = composite
  const map = field
  const lines = alternate
    ? new Path2D()
    : undefined

  if (lines) {
    for (let row = 0; row < scanlines; row++) {
      const y = (row + 0.75) / scanlines

      lines.moveTo(0, y)
      lines.lineTo(1, y)
    }
  }

  function draw(frame: PolychromeFrame) {
    const {
      size, pixels, seconds, intensity: amount, pointerX: x, pointerY: y,
    } = frame
    const {
      width, height,
    } = canvas

    if (lowRes.width !== size) {
      lowRes.width = size
      lowRes.height = size
    }

    map.putImageData(new ImageData(pixels, size, size), 0, 0)
    context.drawImage(image, 0, 0, width, height)
    context.save()
    context.globalCompositeOperation = "screen"
    context.globalAlpha = alternate
      ? 0.62
      : 1
    context.drawImage(lowRes, 0, 0, width, height)

    if (alternate) {
      const row = Math.floor(((seconds * 0.2) % 1) * height)
      const band = Math.max(1, Math.floor(height * 0.018))

      context.globalAlpha = 0.55
      context.drawImage(canvas, 0, row, width, band, width * 0.018, row, width, band)
    }

    const shine = context.createRadialGradient(width * x, height * y, 0, width * x, height * y, width * 0.35)

    shine.addColorStop(0, `rgba(202,249,255,${0.1 + (0.25 * amount)})`)
    shine.addColorStop(1, "transparent")
    context.fillStyle = shine
    context.fillRect(0, 0, width, height)

    if (lines) {
      context.globalCompositeOperation = "source-over"
      context.globalAlpha = 0.12
      context.strokeStyle = "black"
      context.lineWidth = 0.5 / scanlines
      context.scale(width, height)
      context.stroke(lines)
    }

    context.restore()
  }

  return {
    draw,
    dispose() {
      context.clearRect(0, 0, canvas.width, canvas.height)
    },
  }
}

export function createSurface(canvas: HTMLCanvasElement, image: HTMLImageElement, alternate: boolean, size: number, software: boolean) {
  const gl = !software && canvas.getContext("webgl2", {
    antialias: false,
    alpha: false,
    depth: false,
    powerPreference: "low-power",
  })

  return gl
    ? createFilm(gl, image, alternate, size)
    : createComposite(canvas, image, alternate)
}
