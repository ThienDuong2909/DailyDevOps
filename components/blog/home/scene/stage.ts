/**
 * Lớp vẽ three.js của trang chủ. File này chỉ được nạp bằng import() động.
 *
 * Mọi khung hình dùng chung một WebGLRenderer (một WebGL context) rồi chép sang
 * canvas 2D của từng khung. Không có vòng lặp thường trực: requestAnimationFrame
 * chỉ chạy khi có chuyển động và tự dừng khi hình đứng yên.
 */
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  ColorManagement,
  LinearSRGBColorSpace,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Scene,
  ShapeUtils,
  Vector2,
  WebGLRenderer,
} from "three";
import models from "../brush/models.json";
import {
  AZIMUTH,
  ELEVATION,
  PIPELINE,
  PIPELINE_FRAME,
  TOOL_FRAME,
  type Frame,
  type Tool,
} from "./models";

/** Vòng ngoài rồi tới các lỗ; mỗi vòng là hiệu số toạ độ, đơn vị 1/100. */
type Shape = number[][];

/** Một nét cọ được đùn dày. */
interface Part {
  tone: keyof typeof models.colors;
  front: number;
  depth: number;
  /** Chi tiết nổi trên mặt trước, đục xuyên để mặt sau cũng có. */
  decal?: boolean;
  /** Mọc lên từ đáy khi trạm chạy. */
  grow?: boolean;
  shapes: Shape[];
}

const TOOLS = models.tools as Record<Tool, Part[]>;
const DROP = models.drop as Part[];
const POOLS = models.pools as Record<string, Shape[]>;

// Độ sáng từng mặt, phải khớp với SHADE trong scripts/brush-art.py
const SIDE = 0.66;
const TOP = 0.84;
const WHITE_EDGE = 0.9;
/** Biểu tượng quay gần về phía người xem và đứng cách sàn một chút. */
const ICON_YAW = 0.38;
const ICON_LIFT = 0.12;
/** Màu của trạm chưa chạy. */
const IDLE = "#a3a49e";
const MAX_DPR = 2;

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const easeOut = (v: number) => 1 - (1 - clamp(v)) ** 3;
const easeInOut = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

let renderer: WebGLRenderer | null = null;
let users = 0;
let bufferW = 0;
let bufferH = 0;

function acquire(): WebGLRenderer {
  if (!renderer) {
    // Dùng thẳng giá trị sRGB để màu trùng với bản SVG
    ColorManagement.enabled = false;
    renderer = new WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    renderer.outputColorSpace = LinearSRGBColorSpace;
    renderer.setScissorTest(true);
  }
  users += 1;
  return renderer;
}

function release() {
  users -= 1;
  if (users > 0 || !renderer) return;
  renderer.dispose();
  renderer.forceContextLoss();
  renderer = null;
  bufferW = 0;
  bufferH = 0;
}

const decode = (ring: number[]): Vector2[] => {
  let u = 0;
  let v = 0;
  const points: Vector2[] = [];
  for (let i = 0; i < ring.length; i += 2) {
    u += ring[i];
    v += ring[i + 1];
    points.push(new Vector2(u / 100, v / 100));
  }
  return points;
};

const buffer = (values: number[]) =>
  new BufferAttribute(new Float32Array(values), 3);

/** Đùn nét cọ thành khối, độ sáng từng mặt ghi thẳng vào màu đỉnh. */
function extrude({ shapes, front, depth, decal, tone }: Part, base: number) {
  const back = decal ? -front : front - depth;
  const hair = tone.endsWith("Hair");
  const position: number[] = [];
  const color: number[] = [];
  const push = ({ x, y }: Vector2, w: number, shade: number) => {
    position.push(x, y - base, w);
    color.push(shade, shade, shade);
  };

  for (const shape of shapes) {
    const [contour, ...holes] = shape.map(decode);
    const points = [contour, ...holes].flat();
    for (const [a, b, c] of ShapeUtils.triangulateShape(contour, holes)) {
      for (const i of [a, b, c]) push(points[i], front, 1);
      for (const i of [c, b, a]) push(points[i], back, 1);
    }
    // Vân bút quá mỏng để thấy cạnh bên
    if (hair) continue;
    for (const ring of [contour, ...holes]) {
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length];
        const up = (a.x - b.x) / a.distanceTo(b) > 0.62;
        const shade = tone === "white" ? WHITE_EDGE : up ? TOP : SIDE;
        push(a, front, shade);
        push(a, back, shade);
        push(b, back, shade);
        push(a, front, shade);
        push(b, back, shade);
        push(b, front, shade);
      });
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", buffer(position));
  geometry.setAttribute("color", buffer(color));
  return geometry;
}

/** Vệt sơn nằm trên sàn, trong suốt nên hợp cả nền sáng lẫn tối. */
function floorMesh(
  shapes: Shape[],
  tone: "floor" | "accent",
  opacity: number,
): Mesh<BufferGeometry, MeshBasicMaterial> {
  const position: number[] = [];
  for (const shape of shapes) {
    const [contour, ...holes] = shape.map(decode);
    const points = [contour, ...holes].flat();
    for (const triangle of ShapeUtils.triangulateShape(contour, holes)) {
      for (const i of triangle) position.push(points[i].x, 0, -points[i].y);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", buffer(position));
  return new Mesh(
    geometry,
    new MeshBasicMaterial({
      color: new Color(models.colors[tone]),
      transparent: true,
      opacity,
      depthWrite: false,
    }),
  );
}

const pool = (name: string) => floorMesh(POOLS[name], "floor", 0.3);

/** Góc quanh tâm sàn, tăng dần từ trạm đầu tới trạm cuối. */
const sweepAngle = (x: number, z: number) =>
  (Math.atan2(z, -x) + Math.PI * 2) % (Math.PI * 2);

/** Đường nối các trạm; `sweep` là góc mà nét cọ đã quét tới. */
function routeMesh(sweep: { value: number }) {
  const mesh = floorMesh(models.route, "accent", 0.34);
  mesh.material.onBeforeCompile = (shader) => {
    shader.uniforms.sweep = sweep;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vFloor;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvFloor = position.xz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec2 vFloor;\nuniform float sweep;",
      )
      .replace(
        "#include <clipping_planes_fragment>",
        "#include <clipping_planes_fragment>\nif (mod(atan(vFloor.y, -vFloor.x) + 6.2831853, 6.2831853) > sweep) discard;",
      );
  };
  return mesh;
}

interface Piece {
  readonly mesh: Mesh<BufferGeometry, MeshBasicMaterial>;
  readonly color: Color;
  readonly tone: Part["tone"];
  /** Trạm trong pipeline. */
  readonly stage: number;
  /** Vị trí nghỉ theo trục đứng, tại đáy của khối để khối mọc lên từ đó. */
  readonly rest: number;
  readonly growable: boolean;
  /** Trạng thái chuyển động, do bên gọi cập nhật. */
  heat: number;
  lift: number;
  grow: number;
}

class BrushView {
  readonly pieces: Piece[] = [];
  azimuth = AZIMUTH;
  elevation = ELEVATION;

  private readonly gl = acquire();
  private readonly scene = new Scene();
  private readonly camera: OrthographicCamera;
  private readonly idle = new Color(IDLE);
  private readonly floors: Mesh<BufferGeometry, MeshBasicMaterial>[] = [];

  constructor(
    private readonly canvas: HTMLCanvasElement,
    { w, h, cy }: Frame,
  ) {
    this.camera = new OrthographicCamera(
      -w / 2,
      w / 2,
      h / 2 + cy,
      -h / 2 + cy,
      0.1,
      80,
    );
  }

  addFloor(mesh: Mesh<BufferGeometry, MeshBasicMaterial>, x = 0, z = 0) {
    mesh.position.set(x, 0, z);
    this.floors.push(mesh);
    this.scene.add(mesh);
  }

  addIcon(parts: Part[], x: number, z: number, stage: number): Piece[] {
    const added = parts.map((part): Piece => {
      let base = Infinity;
      for (const [contour] of part.shapes) {
        for (const { y } of decode(contour)) base = Math.min(base, y);
      }
      const mesh = new Mesh(
        extrude(part, base),
        new MeshBasicMaterial({ vertexColors: true }),
      );
      mesh.position.set(x, 0, z);
      mesh.rotation.y = ICON_YAW;
      this.scene.add(mesh);
      return {
        mesh,
        color: new Color(models.colors[part.tone]),
        tone: part.tone,
        stage,
        rest: ICON_LIFT + base,
        growable: Boolean(part.grow),
        heat: 1,
        lift: 0,
        grow: 1,
      };
    });
    this.pieces.push(...added);
    return added;
  }

  draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const w = Math.round(this.canvas.clientWidth * dpr);
    const h = Math.round(this.canvas.clientHeight * dpr);
    const target = this.canvas.getContext("2d");
    if (!w || !h || !target) return;
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
    }

    for (const { mesh, color, tone, rest, heat, lift, grow } of this.pieces) {
      mesh.position.y = rest + lift;
      mesh.scale.y = Math.max(0.001, grow);
      mesh.material.color.copy(color);
      // Trạm chưa chạy: thân xám, chi tiết trắng giữ nguyên để vẫn nhận ra hình
      if (tone !== "white") mesh.material.color.lerp(this.idle, 1 - heat);
    }

    const flat = Math.cos(this.elevation) * 30;
    this.camera.position.set(
      Math.sin(this.azimuth) * flat,
      Math.sin(this.elevation) * 30,
      Math.cos(this.azimuth) * flat,
    );
    this.camera.lookAt(0, 0, 0);

    if (w > bufferW || h > bufferH) {
      bufferW = Math.max(bufferW, w);
      bufferH = Math.max(bufferH, h);
      this.gl.setSize(bufferW, bufferH, false);
    }
    this.gl.setViewport(0, 0, w, h);
    this.gl.setScissor(0, 0, w, h);
    this.gl.clear();
    this.gl.render(this.scene, this.camera);
    target.clearRect(0, 0, w, h);
    target.drawImage(this.gl.domElement, 0, bufferH - h, w, h, 0, 0, w, h);
  }

  dispose() {
    for (const mesh of [...this.floors, ...this.pieces.map((p) => p.mesh)]) {
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    release();
  }
}

/** Chạy tick mỗi khung hình tới khi tick trả về false. */
function createLoop(tick: (now: number) => boolean) {
  let id = 0;
  const frame = (now: number) => {
    id = tick(now) ? requestAnimationFrame(frame) : 0;
  };
  return {
    start() {
      if (!id) id = requestAnimationFrame(frame);
    },
    stop() {
      cancelAnimationFrame(id);
      id = 0;
    },
  };
}

const RESET = 0.35;
const STEP = 0.7;
const PULSE = 0.5;
// Tổng dưới 5 giây để không cần nút tạm dừng (WCAG 2.2.2)
const RUN_SECONDS = RESET + STEP * PIPELINE.length + 0.35;

export interface PipelineStage {
  run(): void;
  focus(stage: number): void;
  tilt(x: number, y: number): void;
  dispose(): void;
}

export function createPipeline(
  canvas: HTMLCanvasElement,
  onStage: (stage: number) => void,
): PipelineStage {
  const view = new BrushView(canvas, PIPELINE_FRAME);
  const sweep = { value: Math.PI * 2 };
  view.addFloor(routeMesh(sweep));
  PIPELINE.forEach(({ tool, at: [x, z] }, stage) => {
    view.addFloor(pool(tool), x, z);
    view.addIcon(TOOLS[tool], x, z, stage);
  });
  // Giọt mực mang bản release đi giữa các trạm
  const [drop] = view.addIcon(DROP, 0, 0, -1);
  const hover = PIPELINE.map(() => 0);
  let startedAt = -1;
  let current = -1;
  let focused = -1;
  let tiltX = 0;
  let tiltY = 0;
  let targetX = 0;
  let targetY = 0;

  drop.mesh.visible = false;

  const setStage = (stage: number) => {
    if (stage === current) return;
    current = stage;
    onStage(stage);
  };

  const loop = createLoop((now) => {
    if (startedAt === 0) startedAt = now;
    const t = startedAt < 0 ? RUN_SECONDS : (now - startedAt) / 1000;
    const running = t < RUN_SECONDS;
    const cooling = 1 - easeOut(t / RESET);
    let moving = running;

    const stations = PIPELINE.map((_, stage) => {
      const goal = stage === focused ? 0.35 : 0;
      hover[stage] += (goal - hover[stage]) * 0.2;
      if (Math.abs(goal - hover[stage]) > 0.004) moving = true;
      else hover[stage] = goal;

      const local = t - RESET - stage * STEP;
      const pulse = local / PULSE;
      const bounce =
        running && pulse > 0 && pulse < 1 ? Math.sin(Math.PI * pulse) : 0;
      return {
        heat: running ? Math.max(cooling, easeOut(local / 0.3)) : 1,
        lift: hover[stage] + bounce * 0.5,
      };
    });
    for (const piece of view.pieces) {
      const station = stations[piece.stage];
      if (!station) continue;
      piece.heat = station.heat;
      piece.lift = station.lift;
      piece.grow = piece.growable ? 0.2 + 0.8 * station.heat : 1;
    }

    // Giọt mực chạy giữa hai trạm, nét cọ trên sàn được quét theo nó
    const leg = Math.floor((t - RESET) / STEP);
    const legT = ((t - RESET) / STEP - leg - 0.5) / 0.5;
    drop.mesh.visible =
      running && leg >= 0 && leg < PIPELINE.length - 1 && legT > 0;
    if (!running || leg >= PIPELINE.length - 1) {
      sweep.value = Math.PI * 2;
    } else if (leg < 0) {
      sweep.value = Math.PI * 2 * (1 - easeOut(t / RESET));
    } else {
      const from = PIPELINE[leg].at;
      const to = PIPELINE[leg + 1].at;
      const k = easeInOut(legT);
      const x = from[0] + (to[0] - from[0]) * k;
      const z = from[1] + (to[1] - from[1]) * k;
      sweep.value = sweepAngle(x, z);
      // Đoạn bên phải của đường nối phình ra ngoài
      const bulge = from[0] === to[0] ? Math.sin(Math.PI * k) * 1.2 : 0;
      drop.mesh.position.x = x + bulge;
      drop.mesh.position.z = z;
      drop.lift = Math.sin(Math.PI * clamp(legT)) * 0.35;
    }

    tiltX += (targetX - tiltX) * 0.12;
    tiltY += (targetY - tiltY) * 0.12;
    if (Math.abs(targetX - tiltX) + Math.abs(targetY - tiltY) > 0.002) {
      moving = true;
    } else {
      tiltX = targetX;
      tiltY = targetY;
    }
    view.azimuth = AZIMUTH - tiltX * 0.2;
    view.elevation = ELEVATION + tiltY * 0.1;

    view.draw();
    if (running) {
      setStage(t < RESET ? 0 : Math.min(PIPELINE.length - 1, Math.max(0, leg)));
    } else {
      startedAt = -1;
      setStage(-1);
    }
    return moving;
  });

  view.draw();

  return {
    run() {
      startedAt = 0;
      loop.start();
    },
    focus(stage) {
      focused = stage;
      loop.start();
    },
    tilt(x, y) {
      targetX = x;
      targetY = y;
      loop.start();
    },
    dispose() {
      loop.stop();
      setStage(-1);
      view.dispose();
    },
  };
}

const SPIN_SECONDS = 1.1;

export interface ToolStage {
  spin(): void;
  dispose(): void;
}

export function createTool(canvas: HTMLCanvasElement, tool: Tool): ToolStage {
  const view = new BrushView(canvas, TOOL_FRAME);
  view.addFloor(pool(`tile-${tool}`));
  view.addIcon(TOOLS[tool], 0, 0, 0);
  let startedAt = -1;

  const loop = createLoop((now) => {
    if (startedAt === 0) startedAt = now;
    const t = startedAt < 0 ? 1 : (now - startedAt) / 1000 / SPIN_SECONDS;
    const running = t < 1;
    view.azimuth = AZIMUTH + (running ? easeInOut(t) * Math.PI * 2 : 0);
    for (const piece of view.pieces) {
      piece.lift = running ? Math.sin(Math.PI * clamp(t / 0.8)) * 0.3 : 0;
      piece.grow = running && piece.growable ? 0.2 + 0.8 * easeOut(t / 0.8) : 1;
    }
    view.draw();
    if (!running) startedAt = -1;
    return running;
  });

  view.draw();

  return {
    spin() {
      if (startedAt >= 0) return;
      startedAt = 0;
      loop.start();
    },
    dispose() {
      loop.stop();
      view.dispose();
    },
  };
}
