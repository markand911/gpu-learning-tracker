# GPU / CUDA Engineer — Learning Pathway
**Target role:** GPU kernel optimization (CUDA, Nsight), advanced C++ HPC, GLSL + WebGPU
**Starting point:** Senior full-stack engineer — C#, TypeScript, REST APIs, spec-driven development
**Budget:** 5–7 hrs/week · **Goal:** land this specific role · **Duration:** ~32 weeks (~190 hrs)
**Created:** 2026-12-14

---

## 1. Hardware & tooling assessment (your machine)

| Component | Detected | Verdict |
|---|---|---|
| GPU | **NVIDIA GeForce RTX 3050, 6 GB**, driver 610.88, CUDA UMD 13.3 | ✅ Compute capability **8.6 (Ampere)** — fully supported by modern CUDA. Tensor cores, `cp.async`, async barriers all available. |
| iGPU | AMD Radeon (Ryzen 7 9700X) | Ignore for CUDA. Useful later as a "does my WebGPU code run on a non-NVIDIA adapter" test. |
| CPU | Ryzen 7 9700X — 8C/16T | ✅ Plenty for CPU reference implementations and compile speed. |
| RAM | 61.6 GB | ✅ |
| OS | Windows 11 Pro, build 26300 | ✅ |
| Disk free | 623 GB | ✅ (CUDA Toolkit + VS C++ workload ≈ 25–35 GB) |
| VS | Visual Studio Community **2026** (18.13) | ⚠️ Installed, but **no C++ workload** — add "Desktop development with C++" |
| CUDA Toolkit | ❌ Not installed (`nvcc` missing) | Install in Phase 0 |
| Nsight | ❌ Not installed | Install in Phase 0 (Nsight Compute + Nsight Systems) |
| CMake | ❌ Not installed | Install in Phase 0 |
| Python | 3.15.2 | ✅ |
| Node / Git | Node 26.15, Git 2.56 | ✅ (WebGPU tooling, portfolio) |
| Browsers | Chrome + Edge | ✅ WebGPU ships enabled in both |

**Bottom line: you are in the best-case scenario.** CUDA runs natively, Nsight profiles natively. No cloud GPU needed — you can iterate in seconds instead of minutes, which is worth more than a bigger GPU.

**Two constraints to design around**
1. **6 GB VRAM.** Fine for learning kernels (matmul, reduction, stencils, graphics). Not enough for large-model inference or high-res path tracing. Keep problem sizes honest: benchmark at 512–2048 matrix dims, not 8192.
2. **Windows + WDDM.** Kernel launches carry WDDM overhead and your GPU also drives the display. Sub-50 µs kernels will look artificially slow, and Nsight Systems timelines can show serialization that isn't your code. **Rule: if a number looks impossible, blame WDDM before you blame your kernel.** Benchmark with kernels long enough to dominate the overhead (~1 ms+), and close Chrome while profiling.

---

## 2. Honest gap analysis

| JD requirement | Your distance | Difficulty |
|---|---|---|
| **CUDA programming + kernel optimization** | Zero → deep | 🔴 **Hard.** This is the core and the differentiator. ~40% of your total hours. |
| **Advanced C++ (HPC)** | C#/TS mental model, no C++ | 🟠 **Medium-hard.** Bigger jump than it looks — but your OOP, async, and API-design instincts transfer. |
| **GPU profiling (Nsight)** | Zero | 🟡 **Medium.** Tool fluency, not theory. Learnable in ~6 weeks once you have kernels to profile. |
| **GLSL** | Zero | 🟢 **Easy-ish.** C-like syntax; TypeScript habits carry over. The *hard* part is the graphics math + pipeline mental model, not the language. |
| **WebGPU** | Zero, **but you know TypeScript** | 🟢 **Your unfair advantage.** Async device/queue design will feel familiar. This is where you can look genuinely strong fastest. |
| **Spec-driven development** | ✅ Already have it | 🟢 **Asset.** Kernel teams genuinely work this way: define a CPU oracle + a performance budget + a verification harness *before* optimizing. Use it out loud in interviews. |

**The strategic read:** the JD is two jobs bolted together — **compute** (CUDA/Nsight/C++) and **graphics** (GLSL/WebGPU). Most candidates are strong in one and weak in the other. You can be the rare candidate who does both, *and* who brings browser delivery skills the graphics people usually lack. Lead with compute (it's scarcer and where the money is), differentiate with WebGPU.

**Ask in the interview:** *"What's the split between compute and graphics work? What ships — a desktop app, a web app, or both?"* This combination usually means browser-delivered simulation/CAD/medical-imaging/scientific-viz. Knowing the split tells you where to spend Phase 5–6.

---

## 3. Platform verdicts (you named three)

### 🥇 YouTube — your primary spine (~70% of learning)
Not a fallback here, it's genuinely the best material. Specifically:
- **GPU MODE** (`youtube.com/@GPUMODE`, `github.com/gpu-mode/lectures`) — 200+ lectures from working kernel engineers. Formerly CUDA MODE. Slides + notebooks in the repo. **This is the single highest-value resource for the role.** Lectures follow the PMPP textbook; start around lectures 1–12.
- **C++ Weekly (Jason Turner)** — short, modern C++ drills. Perfect for 15-min sessions.
- **CppCon "Back to Basics" track** — the C++ mental model you're missing, from first principles.
- **NVIDIA GTC / NVIDIA Developer** — Nsight Compute deep dives, roofline talks.
- **LearnOpenGL / shader channels + Shadertoy walkthroughs** — GLSL.

### 🥈 Microsoft Learn — narrow but real (~15%)
Covers exactly one corner of the JD and covers it well:
- **Direct3D 12 programming guide** — the Windows graphics pipeline, explained properly.
- **HLSL docs** — HLSL is your bridge: once you know GLSL *and* HLSL, WGSL is trivial.
- **PIX docs** (incl. Shader Explorer) — Microsoft's graphics debugger.
- Windows/VS/CMake tooling setup.

⚠️ **Microsoft Learn does not cover CUDA, GLSL, or WebGPU.** Don't expect it to. Use it for graphics fundamentals + PIX, and note that D3D12/HLSL is *adjacent* to this JD, not required — pursue it only if the employer turns out to be Windows/game-adjacent.

### 🥉 LinkedIn Learning — weakest fit (~10%, supplementary only)
I checked the catalogue: it's strong on **AI infrastructure cert prep** (NVIDIA NCA-AIIO), PyTorch, and basic three.js — but there is **no substantive CUDA kernel-optimization or WebGPU course**. The closest things are a WebGPU section inside *React: Web Workers* and older three.js courses. 
**Use it for:** C++ syntax refreshers, three.js/WebGL orientation, and presentation/communication courses. 
**Don't use it for:** your CUDA/C++ spine. It will not get you there.

### ➕ Add these (all free, and they matter)
- **NVIDIA DLI self-paced** ("Fundamentals of Accelerated Computing with CUDA C/C++") — official, has a free tier, structured exercises you can run on your own GPU.
- **PMPP, 4th ed.** — *Programming Massively Parallel Processors* (Hwu, Kirk, El Hajj). The canonical textbook. Buy it; GPU MODE follows it chapter by chapter.
- **CUDA C++ Programming Guide + Best Practices Guide** (docs.nvidia.com) — reference, not cover-to-cover.
- **learnopengl.com** — the best free practical GLSL/OpenGL path.
- **thebookofshaders.com** + **Shadertoy** — fragment-shader intuition.
- **webgpufundamentals.org** + **Tour of WGSL** (`google.github.io/tour-of-wgsl`) — your WebGPU spine.

---

## 4. The pathway

**Weekly rhythm (5–7 hrs, 3 sessions — protect this shape):**
- **1 × 2.5 hr deep block** (weekend): new material + write code
- **2 × 1.5–2 hr short blocks** (weeknights): drills, reading, profiling, refactoring

Consistency beats volume. A skipped week is fine; two consecutive skipped weeks breaks the C++ muscle.

---

### Phase 0 — Environment (Week 0, ~4 hrs, one-time)
- Install **CUDA Toolkit 13.x** (custom install; skip the bundled display driver).
- VS 2026 → add **"Desktop development with C++"** workload (MSVC + Windows SDK + CMake tools).
- Run the CUDA installer's **Nsight Compute** and **Nsight Systems**.
- Install **CMake** standalone.
- Build & run `deviceQuery` and `bandwidthTest` from the CUDA samples.

**Deliverable:** `deviceQuery` output saved in your repo — note your SM count, CC 8.6, and measured bandwidth vs theoretical. First real lesson: the gap between those two numbers is the whole job.

---

### Phase 1 — C++ for a C#/TS engineer (Weeks 1–4, ~25 hrs)
**Don't take a 40-hour C++ course.** Learn by porting something you already understand.

**Targets:** value vs reference semantics · pointers & `nullptr` · stack vs heap · **RAII** · move semantics · `const` correctness · `std::vector`/`std::span`/`std::array` · templates (basics) · header/source split & the compilation model · linking · **undefined behavior** · CMake · debugging with the VS native debugger.

**The mindset shift that will bite you:** C# and TypeScript protect you. C++ does not. No GC, no bounds checking, no exceptions from null deref — just silent corruption. **Install the safety net on day one:** enable `/fsanitize=address`, turn on `/W4`, and use `-D_GLIBCXX_ASSERTIONS`-style debug builds. Make "run under ASan" as automatic as `dotnet test`.

**Deliverable:** a CMake-built C++ CLI tool — matrix multiply + a benchmark harness that reports GFLOPS. Clean under ASan, no warnings at `/W4`. This becomes your CPU baseline oracle for every CUDA kernel in Phase 2–3.

---

### Phase 2 — CUDA fundamentals: correct first (Weeks 5–10, ~40 hrs)
- **NVIDIA DLI: Fundamentals of Accelerated Computing with CUDA C/C++**
- **PMPP ch. 1–8**, alongside **GPU MODE lectures 1–12**
- Concepts: thread/block/grid & index math · warps · global/shared/constant memory · `__syncthreads()` · reductions · tiling · atomics · streams (intro) · error checking on every call

**Kernels to write, in this order:** vector add → SAXPY → naive matmul → tiled matmul → parallel reduction → 2D stencil/convolution.

**HPC-C++ layer to absorb as you go:** `__restrict__`, `const __restrict__`, `__ldg`, alignment (`__align__`), AoS vs **SoA** layout, `float4`/vectorized loads, `__half`, "no exceptions, no RTTI, no virtual in kernels."

**Deliverable:** all six kernels correct, each with a CPU reference check and a correctness test. **Resist optimizing yet** — correctness discipline first, or you'll spend weeks debugging garbage.

---

### Phase 3 — Performance engineering + Nsight (Weeks 11–16, ~40 hrs)
**This is the role's core. Spend your best hours here.**

- **Theory:** roofline model, arithmetic intensity, memory-bound vs compute-bound, coalescing, occupancy math (registers/smem/warps per SM), warp divergence, bank conflicts, register pressure, `#pragma unroll`, launch configuration.
- **Nsight Compute:** Speed of Light, Memory Workload Analysis, Occupancy, Source page (per-line stalls), roofline chart.
- **Nsight Systems:** timeline, kernel duration, launch gaps, stream overlap.
- **GPU MODE lecture 12+** — the "CUDA performance checklist" lecture is essential.

**The optimization ladder (do this on matmul, in order, measuring at every rung):**
1. Naive global-memory matmul → record GFLOPS
2. + shared-memory tiling (16×16, then 32×32) → measure
3. + vectorized `float4` loads → measure
4. + register blocking (each thread computes 4×4) → measure
5. + `cp.async` double-buffering → measure
6. Compare against **cuBLAS** on the same size — know exactly what % of a hand-tuned library you reach

**Deliverable: a profiled optimization log** — one table per kernel with GFLOPS, % of memory/compute peak, occupancy, and *which bottleneck the profiler named*. Write a paragraph per rung on why the number moved. **This single artifact will carry your interviews more than anything else you build**, because it shows the exact skill the JD asks for: read profiler → form hypothesis → change one thing → verify.

---

### Phase 4 — Graphics pipeline + GLSL (Weeks 17–22, ~35 hrs)
- **learnopengl.com** through lighting + framebuffers, in C++ (GLFW/GLAD). Understanding the real pipeline in C++ makes WebGPU's abstractions feel obvious later.
- **Math:** transforms, matrices, view/projection, normals. (3Blue1Brown's linear algebra, if rusty.)
- **GLSL specifics:** attributes vs uniforms, `in`/`out`, vertex vs fragment stages, samplers, `texture()`, precision qualifiers.
- **Shadertoy + The Book of Shaders** for fragment-shader instinct — 20-minute sessions, huge payoff.

**Deliverable:** a lit 3D scene with a camera, plus a **post-processing chain** (e.g. bloom or edge detection) and 3 Shadertoy-style studies you actually wrote.

---

### Phase 5 — WebGPU + WGSL (Weeks 23–28, ~35 hrs)
**Your differentiator. As a TypeScript engineer you should move fast here.**
- **WebGPU Fundamentals** (webgpufundamentals.org) → adapter/device, buffers, bind groups, pipelines, render passes.
- **Tour of WGSL** → the shader language (note how close it sits to both GLSL and TS).
- **Compute shaders in WebGPU** → storage buffers, `@workgroup_size`, dispatch dimensions, workgroup memory.

**The bridge artifact (do this, it's rare and impressive):** take one CUDA kernel from Phase 3 and **port it to a WGSL compute shader**. Then write up: what mapped cleanly, what didn't (no shared-memory control, no warp primitives, workgroup limits), and measured performance on the same GPU. Almost nobody has this on their CV.

**Deliverable:** a browser app running a real GPU compute pipeline (e.g. particle simulation or image-processing chain), plus the CUDA↔WGSL port writeup.

---

### Phase 6 — Capstone + interview prep (Weeks 29–32, ~25 hrs)
- **Capstone:** one integrated piece proving both halves. Strong options:
  - *Preferred:* a fluid/particle simulation that exists **twice** — CUDA reference implementation + WebGPU shipping version — with a profiling section on each.
  - A WebGPU renderer with a compute-driven post-process, plus a CUDA offline reference for image quality.
- **Write 3 short posts** (not tutorials — case studies): the optimization ladder, the CUDA→WGSL port, "what Nsight told me that I'd never have guessed."
- **Interview prep:** rehearse out loud —
  - "Walk me through the memory hierarchy and why it dictates kernel design."
  - "My kernel is slow. Talk me through your process." (→ profiler first, roofline second, hypothesis third)
  - "What's occupancy and when is *higher* occupancy the wrong goal?"
  - "Explain the graphics pipeline end to end."
  - "When would you use shared memory vs rely on L1?"
  - "How do you verify a kernel is correct, not just fast?"

**Ready signal:** you can open Nsight Compute on an unfamiliar kernel, name the bottleneck in 10 minutes, and predict whether a fix will help — *before* running it.

---

## 5. Milestone timeline

| Week | Milestone | Proof artifact |
|---|---|---|
| 0 | Environment working | `deviceQuery` output |
| 4 | C++ baseline tool | CMake matmul + benchmark, ASan-clean |
| 10 | 6 CUDA kernels correct | Test suite + CPU oracles |
| 16 | Optimization ladder done | **Profiling log with GFLOPS/% peak per rung** |
| 22 | GLSL pipeline | Lit scene + post-processing |
| 28 | WebGPU compute app | Browser app + CUDA↔WGSL writeup |
| 32 | Capstone + posts | Portfolio repo + 3 case studies |

---

## 6. Biggest risks (and the mitigation)

1. **C++ is a bigger jump than you think.** Not syntax — *the absence of a safety net*. C# intuition ("the runtime will catch it") will produce silent memory corruption. **Mitigation:** sanitizers + assertions from day one; keep problem sizes small while learning.
2. **"I'll optimize after it works" turns into never.** **Mitigation:** Phase 3 is time-boxed and artifact-driven — every rung must produce a measured number.
3. **Graphics is a tempting rabbit hole.** You could spend 200 hours on rendering and never touch a kernel. **Mitigation:** hard-cap Phase 4 at 6 weeks. The JD's emphasis is compute.
4. **6 GB VRAM will fail at some point.** **Mitigation:** keep benchmark sizes modest; if you need bigger, use Colab's free T4/A100 for a one-off comparison — but do the *learning* locally.
5. **5–7 hrs/week against ~190 hrs means ~7–8 months, not 6.** If the role closes sooner, Phase 3 alone (profiling log + strong C++) makes you credible for a *junior GPU* or *graphics-leaning* version of it. Don't panic-compress Phase 3 — it's the part they'll actually test.

---

## 7. What to deliberately skip
- **OpenCL** — dying for new work; CUDA + WebGPU covers you.
- **DirectX 12 / HLSL** — only if the employer is Windows/game-adjacent. Adjacent, not required.
- **Triton / PyTorch kernel work** — this JD is CUDA C++, not Python ML kernels. Revisit only if you pivot toward AI infrastructure.
- **Deep PTX / SASS reverse-engineering** — a Phase-7 topic. Impressive, not needed to get hired.
- **A second graphics API** (Vulkan) — WebGPU is the ask. Vulkan can wait.
