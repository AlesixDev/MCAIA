<div align="center">
  <img src="./.github/logo.svg" alt="" width="104" />
  <h1>MCAIA</h1>
  <p><b>Describe a motion and watch your Minecraft model do it.</b></p>
  <p>Drop in a Blockbench project, a glTF or an OBJ, say what it should do, and get keyframes back, ready to open in Blockbench. The AI runs on your own machine.</p>
  <p>
    <a href="https://github.com/AlesixDev/MCAIA/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/AlesixDev/MCAIA/ci.yml?branch=main&amp;label=CI&amp;logo=githubactions&amp;labelColor=161616&amp;logoColor=white" alt="CI" /></a>
    <img src="https://img.shields.io/badge/Go-1.26%2B-303030?logo=go&amp;labelColor=161616&amp;color=303030&amp;logoColor=white" alt="Go 1.26+" />
    <img src="https://img.shields.io/badge/Next.js-16-303030?logo=nextdotjs&amp;labelColor=161616&amp;color=303030&amp;logoColor=white" alt="Next.js 16" />
    <a href="https://ollama.com"><img src="https://img.shields.io/badge/Ollama-local-303030?logo=ollama&amp;labelColor=161616&amp;color=303030&amp;logoColor=white" alt="Runs locally with Ollama" /></a>
    <a href="./LICENSE"><img src="https://img.shields.io/badge/License-MIT-303030?labelColor=161616&amp;color=303030&amp;logoColor=white" alt="MIT license" /></a>
  </p>
  <img src="./docs/screenshots/chat.png" alt="A model playing its walk cycle next to the chat that animates it" />
</div>

## <img src=".github/icons/layout-grid.svg" width="20" height="20" alt="" /> Features

<img src=".github/icons/file-up.svg" width="16" height="16" alt="" /> **Import**
- Blockbench `.bbmodel` with its hierarchy, pivots, box UV and embedded textures
- glTF and GLB read for real: mesh geometry, node hierarchy and the embedded image
- Wavefront OBJ, with the `.mtl` and its texture when you upload them alongside
- Block units converted to Blockbench pixels, and rotated cubes recovered as oriented boxes rather than inflated bounding boxes

<img src=".github/icons/sparkles.svg" width="16" height="16" alt="" /> **Generation**
- The model never writes raw keyframes: it describes the motion as a list of moves, and the engine turns each one into curves
- Moves take a time window, so a dance is a sequence of beats instead of one long oscillation
- Follow-through, anticipation and overshoot added by the engine
- Every plan is repaired and validated against the rig before it becomes an animation: unknown bones are dropped, directions corrected, loops closed

<img src=".github/icons/bone.svg" width="16" height="16" alt="" /> **Rig safety**
- Translations move the whole character, never one loose cube
- Skin overlays stay welded to the limb they wrap
- Per-part limits applied to the combined result, not just to each move

<img src=".github/icons/file-down.svg" width="16" height="16" alt="" /> **Export**
- `.bbmodel` with the animations embedded and the animators bound to their bones
- Bedrock `.animation.json` and GeckoLib
- Non-animatable source formats promoted so Blockbench actually shows the Animate tab

<img src=".github/icons/message-circle.svg" width="16" height="16" alt="" /> **Interface**
- Chat beside the model: each answer is a clip you can play, inspect keyframe by keyframe and export
- The model is drawn flat from its own textures, from the front, at an angle or from the side
- Three example models, ready to animate without importing anything
- Practice mode when Ollama is not running: known moves such as walk, jump, wave or dance come from presets
- Dark and light themes, on desktop and mobile

| Home | Sign in |
|---|---|
| ![Home](./docs/screenshots/home.png) | ![Sign in](./docs/screenshots/sign-in.png) |

| Light theme | Library |
|---|---|
| ![Light theme](./docs/screenshots/light.png) | ![Library](./docs/screenshots/library.png) |

## <img src=".github/icons/download.svg" width="20" height="20" alt="" /> Getting started

Requires **Go 1.26+**, **Node 20+** and an [Ollama](https://ollama.com) instance with a model pulled.

```sh
git clone https://github.com/AlesixDev/MCAIA
cd MCAIA
ollama pull qwen3:14b
```

```sh
cd backend && make run
```

```sh
cd frontend && npm install && npm run dev
```

Without Ollama the interface still works in practice mode.

The API listens on `127.0.0.1:8787` and the interface on `localhost:3000`.

### Build

```sh
cd backend && make build      # single binary for the current platform
cd backend && make dist       # linux/amd64, linux/arm64 and windows/amd64 into dist/
cd frontend && npm run build
```

### Make targets

| Target | What it does |
|---|---|
| `build` | Build `mcaia` for the current platform |
| `run` | Run the API from source |
| `dist` | Cross-compile linux/amd64, linux/arm64 and windows/amd64 |
| `test` | Everything |
| `test-unit` | `internal/...` — fast, no database or sockets |
| `test-integration` | `test/...` — import, generate and export end to end |
| `vet` | `go vet ./...` |
| `fmt` | `go fmt ./...` |
| `clean` | Remove the binary and `dist/` |

## <img src=".github/icons/sliders-horizontal.svg" width="20" height="20" alt="" /> Configuration

Every key is an environment variable read at startup, with a working default.

| Variable | Default | Holds |
|---|---|---|
| `MCAIA_ADDR` | `127.0.0.1:8787` | Where the API listens |
| `MCAIA_ORIGIN` | `http://localhost:3000` | Allowed CORS origin |
| `MCAIA_OLLAMA_URL` | `http://127.0.0.1:11434` | Ollama instance |
| `MCAIA_OLLAMA_MODEL` | `qwen3:14b` | Model used to plan the motion |
| `MCAIA_TEMPERATURE` | `0.4` | Sampling temperature |
| `MCAIA_NUM_CTX` | `8192` | Context window |
| `MCAIA_TIMEOUT_SECONDS` | `180` | Generation timeout |
| `MCAIA_MAX_UPLOAD_MB` | `32` | Upload ceiling |
| `MCAIA_DATA_DIR` | `data` | SQLite database and avatars |

The frontend reads `NEXT_PUBLIC_API_URL`, defaulting to `http://127.0.0.1:8787`.

## <img src=".github/icons/wand-sparkles.svg" width="20" height="20" alt="" /> How a prompt becomes keyframes

The model is never asked for numbers on a timeline. It is asked for a **plan**: a list of moves, each one a target, a motion type, an axis, an amplitude, a number of cycles, and the window of the clip it occupies.

```json
{"target": "arms", "motion": "swing", "axis": "z", "amplitude": 40,
 "cycles": 2, "alternate": true, "start": 0.55, "end": 1}
```

That plan then goes through four stages before it is an animation:

| Stage | Package | What happens |
|---|---|---|
| Repair | `motion` | Aliases normalised, duplicates dropped, directions corrected against the prompt, cycles rounded so a loop closes |
| Synthesize | `motion` | Each move becomes a curve over its window, blended in and out; follow-through added to real joints |
| Validate | `animation` | Bones checked against the rig, values clamped, unknown targets reported as warnings |
| Polish | `animation` | Snapped to the frame rate, redundant keyframes removed |

Windows are what make a routine possible. Without them every move ran the whole clip, so any two dances came out as the same oscillation with different numbers.

## <img src=".github/icons/layers.svg" width="20" height="20" alt="" /> Architecture

```
.
├── backend/
│   ├── cmd/mcaia/           # Entry point: wires importers, exporters and the API
│   ├── internal/
│   │   ├── ai/              # Prompt, response schema, Ollama client
│   │   ├── animation/       # Keyframe types, validation, polish, optimisation
│   │   ├── auth/            # Accounts and sessions
│   │   ├── bbmodel/         # Blockbench project parsing
│   │   ├── config/          # Environment configuration
│   │   ├── database/        # SQLite
│   │   ├── exporter/        # bbmodel, Bedrock and GeckoLib writers
│   │   ├── httpapi/         # Routes, middleware, uploads
│   │   ├── importer/        # bbmodel, glTF and OBJ readers
│   │   ├── motion/          # The plan: roles, repair, synthesis, presets
│   │   ├── pipeline/        # Generate and export, end to end
│   │   ├── rig/             # Skeleton, bones, cubes, textures
│   │   └── store/           # Projects and animations
│   └── test/integration/    # Import, generate and export against a real database
└── frontend/
    ├── app/                 # Routes: home, project, library, login
    ├── components/          # Shell, chat, creature, home, auth, primitives
    └── lib/                 # The only layer that talks to the API
```

| Package | Responsibility |
|---|---|
| `importer` | Turning three very different file formats into one rig, with the same geometry and UVs |
| `rig` | The skeleton every other package agrees on |
| `motion` | Everything between a plan and a set of curves: roles, limits, windows, follow-through |
| `animation` | The keyframes themselves, and whether they are valid for this rig |
| `pipeline` | The only place that knows the whole sequence |
| `exporter` | Writing to formats Blockbench and GeckoLib will open |

### Routes

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/v1/health` | Whether the engine is reachable |
| `GET` | `/api/v1/formats` | Importers and exporters available |
| `POST` | `/api/v1/projects` | Upload a model, raw or multipart with its companions |
| `GET` | `/api/v1/projects` | List models |
| `GET` | `/api/v1/projects/{id}` | Project, rig and animations |
| `PATCH` | `/api/v1/projects/{id}` | Rename |
| `DELETE` | `/api/v1/projects/{id}` | Delete |
| `POST` | `/api/v1/projects/{id}/animations/generate` | Describe a motion, get an animation |
| `POST` | `/api/v1/projects/{id}/animations` | Save an animation directly |
| `DELETE` | `/api/v1/projects/{id}/animations/{name}` | Delete one |
| `POST` | `/api/v1/projects/{id}/export` | Export to a format |

Registration, login, logout, profile and avatars live under `/api/v1/auth`, `/api/v1/me` and `/api/v1/avatars`.

## <img src=".github/icons/box.svg" width="20" height="20" alt="" /> Getting a model in

**`.bbmodel` is the format that loses nothing.** Geometry, hierarchy, pivots, box UV and the texture all travel inside a single file, and the export path reuses your original document rather than rebuilding it.

**glTF and GLB are the next best thing.** A Blockbench glTF export is self-contained: the geometry is in accessors, the image is a data URI, and the node tree carries real joints. Everything is read.

**OBJ loses the most, by design.** It stores no hierarchy and no pivots, so every group arrives as a loose bone pivoted at the centre of its own geometry — which means animating it pulls the model apart. Textures need the `.mtl` and the image uploaded alongside the `.obj`. Prefer either of the other two.

## <img src=".github/icons/triangle-alert.svg" width="20" height="20" alt="" /> Limitations

**Quality is bounded by the model you run.** The engine guarantees the animation is structurally sound: nothing detaches, limits hold, loops close. Whether the choreography is any *good* comes from the model choosing amplitudes and windows, and a 14B running locally has a ceiling.

**Repeated prompts can still converge.** Windows make different shapes possible, but nothing yet tells the model what it already generated for this project, so asking twice for a dance can land somewhere similar.

**OBJ rigs animate badly and there is no way around it in the format.** Inferring hierarchy and joints from part names is possible and not implemented.

**Face UVs are taken as an axis-aligned rectangle.** Correct for box-shaped models, which is everything here; a flipped or rotated face mapping is not preserved.

## <img src=".github/icons/terminal.svg" width="20" height="20" alt="" /> Development

```sh
cd backend
make test-unit          # fast, no database or sockets
make test-integration   # import, generate and export end to end
make test               # both
make vet
```

Tests are split by what they need:

- **Unit tests live next to their package** (`internal/*/`) because they reach into unexported internals — the oriented-box fit, time windows, per-part limits, the repair pass. Go cannot test unexported identifiers from another directory, so these cannot move.
- **Integration tests live in `test/integration/`**. They open a real SQLite database, import a model, run the pipeline with a stub engine and export the result, so they only use the public API and take seconds rather than milliseconds.

Every push and pull request runs the same thing in CI: `gofmt`, `go vet`, `go build`, the unit tests and the integration tests for the backend, and a typecheck plus a production build for the frontend.

`internal/importer` covers the oriented-box recovery against known rotations, including an elongated box where picking the three shortest edges gives the wrong answer. `internal/motion` covers windows, the blend at section edges, overlay pruning, follow-through, combined limits, and that a body translation moves every root so the model stays in one piece. `test/integration` covers the whole path from a Blockbench file to a Bedrock timeline, including that generating twice does not overwrite the first animation.

## <img src=".github/icons/cpu.svg" width="20" height="20" alt="" /> Tech stack

| Layer | Technology |
|---|---|
| API | Go 1.26, `net/http` routing, SQLite |
| Model | Ollama, structured output against a JSON schema |
| Interface | Next.js 16 App Router, React 19, Tailwind v4 |
| Preview | 2D canvas, matching Blockbench's axis and sign conventions |
| Formats | Blockbench, Bedrock, GeckoLib, glTF, OBJ |

## <img src=".github/icons/info.svg" width="20" height="20" alt="" /> License

MIT — see [LICENSE](./LICENSE).

`frontend/components/reactbits` comes from [React Bits](https://reactbits.dev), under MIT with the Commons Clause.
