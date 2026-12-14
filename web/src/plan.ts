import type { Phase } from "./types";

/**
 * The curriculum. This lives in the frontend on purpose: the database stores
 * only *progress facts* (which ids are ticked, notes, sessions). That way the
 * plan can be edited without a migration, and a stale browser tab can't write
 * curriculum into the DB.
 *
 * Add new tasks at the END of a phase — ids are positional.
 */
type Seed = string | { t: string; art: true };

const seed: Array<{
  id: string;
  tag: string;
  name: string;
  weeks: string;
  budgetHours: number;
  tasks: Seed[];
}> = [
  {
    id: "p0",
    tag: "P0",
    name: "Environment",
    weeks: "Week 0",
    budgetHours: 4,
    tasks: [
      "Install CUDA Toolkit 13.x (custom — skip the bundled display driver)",
      'Add "Desktop development with C++" workload to Visual Studio 2026',
      "Install Nsight Compute and Nsight Systems",
      "Install CMake standalone",
      "Build and run deviceQuery + bandwidthTest from the CUDA samples",
      {
        t: "Save deviceQuery output to repo — note SM count, CC 8.6, measured vs theoretical bandwidth",
        art: true,
      },
    ],
  },
  {
    id: "p1",
    tag: "P1",
    name: "C++ for a C#/TS engineer",
    weeks: "Weeks 1–4",
    budgetHours: 25,
    tasks: [
      "Value vs reference semantics, pointers, nullptr",
      "Stack vs heap, RAII, move semantics",
      "const correctness, std::vector / span / array",
      "Templates — basics only, enough to read std",
      "Header/source split, compilation model, linking",
      "Undefined behavior — enable /fsanitize=address and /W4 from day one",
      "CMake: build a multi-target project",
      "Debug native code in the VS debugger (breakpoints, call stack, memory view)",
      {
        t: "CMake-built matmul CLI + benchmark harness reporting GFLOPS; clean under ASan at /W4",
        art: true,
      },
    ],
  },
  {
    id: "p2",
    tag: "P2",
    name: "CUDA fundamentals — correct first",
    weeks: "Weeks 5–10",
    budgetHours: 40,
    tasks: [
      "NVIDIA DLI: Fundamentals of Accelerated Computing with CUDA C/C++",
      "PMPP chapters 1–8",
      "GPU MODE lectures 1–12",
      "thread / block / grid and index math",
      "Warps — how the 32 threads actually execute",
      "Global memory and coalesced access",
      "Shared memory + __syncthreads()",
      "Reductions",
      "Tiling",
      "Atomics",
      "Streams (intro)",
      "Error checking on every CUDA call (CUDA_CHECK macro)",
      "HPC C++ layer: __restrict__, __ldg, SoA vs AoS, float4, __half",
      "Kernels: vector add, SAXPY, naive matmul",
      "Kernels: tiled matmul, parallel reduction, 2D stencil/convolution",
      {
        t: "All 6 kernels correct — each with a CPU reference check and a passing test",
        art: true,
      },
    ],
  },
  {
    id: "p3",
    tag: "P3",
    name: "Performance engineering + Nsight",
    weeks: "Weeks 11–16",
    budgetHours: 40,
    tasks: [
      "Roofline model and arithmetic intensity",
      "Memory-bound vs compute-bound reasoning",
      "Coalescing — measure it, don't assume it",
      "Occupancy math: registers / smem / warps per SM",
      "Warp divergence",
      "Shared-memory bank conflicts",
      "Register pressure, #pragma unroll, launch configuration",
      "Nsight Compute: Speed of Light",
      "Nsight Compute: Memory Workload Analysis",
      "Nsight Compute: Occupancy + Source page (per-line stalls)",
      "Nsight Systems: timeline, kernel duration, launch gaps",
      "GPU MODE performance-checklist lecture",
      "Ladder rung 1 — naive matmul → record GFLOPS",
      "Ladder rung 2 — shared-memory tiling (16×16, then 32×32)",
      "Ladder rung 3 — vectorized float4 loads",
      "Ladder rung 4 — register blocking (4×4 per thread)",
      "Ladder rung 5 — cp.async double-buffering",
      "Ladder rung 6 — compare against cuBLAS on the same size",
      {
        t: "Profiling log: GFLOPS, % of peak, occupancy and bottleneck per rung, with a paragraph on why each number moved",
        art: true,
      },
    ],
  },
  {
    id: "p4",
    tag: "P4",
    name: "Graphics pipeline + GLSL",
    weeks: "Weeks 17–22",
    budgetHours: 35,
    tasks: [
      "learnopengl.com through lighting and framebuffers (C++, GLFW/GLAD)",
      "Math: transforms, matrices, view/projection, normals",
      "GLSL: attributes vs uniforms, in/out, vertex vs fragment stages",
      "GLSL: samplers and texture()",
      "The Book of Shaders — fragment-shader instinct",
      "Shadertoy studies",
      { t: "Lit 3D scene with a working camera", art: true },
      {
        t: "Post-processing chain (bloom or edge detection) you wrote yourself",
        art: true,
      },
      { t: "3 Shadertoy-style studies", art: true },
    ],
  },
  {
    id: "p5",
    tag: "P5",
    name: "WebGPU + WGSL",
    weeks: "Weeks 23–28",
    budgetHours: 35,
    tasks: [
      "WebGPU Fundamentals: adapter, device, buffers",
      "WebGPU Fundamentals: bind groups, pipelines, render passes",
      "Tour of WGSL",
      "Compute shaders: storage buffers, @workgroup_size, dispatch dimensions",
      "Workgroup memory in WGSL (and what you lose vs CUDA)",
      "Bridge: port one Phase 3 CUDA kernel to a WGSL compute shader",
      {
        t: "Writeup: what mapped cleanly, what didn't, measured perf on the same GPU",
        art: true,
      },
      { t: "Browser app running a real GPU compute pipeline", art: true },
    ],
  },
  {
    id: "p6",
    tag: "P6",
    name: "Capstone + interview prep",
    weeks: "Weeks 29–32",
    budgetHours: 25,
    tasks: [
      "Build capstone: CUDA reference implementation + WebGPU shipping version",
      "Capstone profiling section on both implementations",
      "Post 1 — the optimization ladder",
      "Post 2 — the CUDA → WGSL port",
      "Post 3 — what Nsight told me that I'd never have guessed",
      'Drill: walk through the memory hierarchy and why it dictates kernel design',
      'Drill: "my kernel is slow" — profiler → roofline → hypothesis process',
      "Drill: occupancy, and when higher occupancy is the wrong goal",
      "Drill: explain the graphics pipeline end to end",
      "Drill: shared memory vs relying on L1",
      "Drill: how you verify a kernel is correct, not just fast",
      "Ready signal: open Nsight on an unfamiliar kernel, name the bottleneck in 10 min, predict whether a fix helps before running it",
    ],
  },
];

export const PHASES: Phase[] = seed.map((p) => ({
  id: p.id,
  tag: p.tag,
  name: p.name,
  weeks: p.weeks,
  budgetHours: p.budgetHours,
  tasks: p.tasks.map((t, i) => {
    const id = `${p.id}-${i}`;
    return typeof t === "string"
      ? { id, label: t, artifact: false }
      : { id, label: t.t, artifact: true };
  }),
}));

export const ALL_TASKS = PHASES.flatMap((p) => p.tasks);
export const TOTAL_TASKS = ALL_TASKS.length;
export const TOTAL_WEEKS = 32;
export const WEEKLY_TARGET_HOURS = 6;
