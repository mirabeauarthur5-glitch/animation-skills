# Animation Skills (+ boîte à outils)

Une collection organisée de **185 skills** pour agents de code (Claude Code, Codex, Cursor…). Le cœur : les meilleurs skills d'animation et de motion design de GitHub. Autour : les skills officiels d'Anthropic, des outils pour voir les vidéos et lire le web, Caveman et OmniRoute.

Chaque skill est copié tel quel depuis son dépôt d'origine, sous sa licence (MIT ou Apache-2.0). Tout le mérite revient aux auteurs : voir la colonne *Source* et le dossier [`licenses/`](licenses/). Les skills sans licence libre ne sont pas copiés, seulement liés en bas de page. Exception : `pub-app-mobile` a été écrit ici, à partir d'une vraie production.

## Installation

Installer une catégorie, ou tout, dans un projet :

```bash
./install.sh animation/web-ui /chemin/vers/mon-projet
```

```bash
./install.sh animation /chemin/vers/mon-projet
```

```bash
./install.sh all /chemin/vers/mon-projet
```

Les skills sont copiés dans `.claude/skills/` du projet. Trois skills très lourds sont des sous-modules : récupère-les d'abord avec `git submodule update --init`.

Certains skills demandent un outil installé à part : `ffmpeg` et `yt-dlp` pour `watch`, la CLI `agent-reach` pour `agent-reach`, la CLI `hyperframes` pour les skills HyperFrames, un serveur OmniRoute pour les skills `ai-gateway/omniroute`. Chaque `SKILL.md` l'explique.

## Catégories

- [`animation/principles`](#animationprinciples) (1) : Principes du motion design (timing, easing, chorégraphie), indépendants de l'outil
- [`animation/motion-design`](#animationmotion-design) (9) : Direction artistique, couleur, cadrage, montage au rythme, logos, After Effects
- [`animation/web-ui`](#animationweb-ui) (40) : Animations d'interfaces web et produit : micro-interactions, GSAP, scroll, transitions
- [`animation/3d-webgl`](#animation3d-webgl) (3) : 3D temps réel : Three.js, shaders GLSL, particules
- [`animation/video-motion-graphics`](#animationvideo-motion-graphics) (37) : Vidéos et motion graphics générés par code (HyperFrames, Remotion, HTML → MP4)
- [`animation/art-illustration`](#animationart-illustration) (1) : Illustration et art animé en code
- [`animation/math-education`](#animationmath-education) (3) : Animations mathématiques et pédagogiques (Manim)
- [`design`](#design) (7) : Design visuel et artefacts (skills officiels Anthropic)
- [`documents`](#documents) (6) : Word, PDF, PowerPoint, Excel et rédaction de documents (skills officiels Anthropic)
- [`dev-tools`](#dev-tools) (8) : Outils de développement : API Claude, MCP, création de skills, tests, configuration
- [`eyes-and-web`](#eyes-and-web) (2) : Donner des yeux à l'agent : regarder des vidéos, lire le web et les réseaux
- [`productivity/caveman`](#productivitycaveman) (22) : Réponses compressées et workflows de code économes en tokens (Caveman)
- [`ai-gateway/omniroute`](#ai-gatewayomniroute) (46) : Piloter un serveur OmniRoute (passerelle IA multi-fournisseurs)

## animation/principles

Principes du motion design (timing, easing, chorégraphie), indépendants de l'outil

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`motion-design`](skills/animation/principles/motion-design) | > | [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill/tree/d77a9fc) | 4 015 | MIT |

## animation/motion-design

Direction artistique, couleur, cadrage, montage au rythme, logos, After Effects

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`after-effects`](skills/animation/motion-design/after-effects) | This skill should be used when the user asks anything about Adobe After Effects — to "write an After Effects expression", "make a… | [iart-ai/motion-design-skills](https://github.com/iart-ai/motion-design-skills/tree/b85e50c) | 289 | MIT |
| [`animation-principles`](skills/animation/motion-design/animation-principles) | This skill should be used when the user asks to "make this animation feel natural", "fix motion that feels stiff/floaty/cheap", "… | [iart-ai/motion-design-skills](https://github.com/iart-ai/motion-design-skills/tree/b85e50c) | 289 | MIT |
| [`beat-sync-editing`](skills/animation/motion-design/beat-sync-editing) | This skill should be used when the user asks to "cut to the beat", "fix the pacing", "edit this sequence", "sync cuts to music/BP… | [iart-ai/motion-design-skills](https://github.com/iart-ai/motion-design-skills/tree/b85e50c) | 289 | MIT |
| [`color-motion`](skills/animation/motion-design/color-motion) | This skill should be used when the user asks to "build a color palette for a motion piece", "make a gradient background", "animat… | [iart-ai/motion-design-skills](https://github.com/iart-ai/motion-design-skills/tree/b85e50c) | 289 | MIT |
| [`logo-animation`](skills/animation/motion-design/logo-animation) | This skill should be used when the user asks to "animate our logo", "make a logo intro/stinger", "build a brand reveal", "create … | [iart-ai/motion-design-skills](https://github.com/iart-ai/motion-design-skills/tree/b85e50c) | 289 | MIT |
| [`motion-art-direction`](skills/animation/motion-design/motion-art-direction) | This skill should be used when the user asks to "direct a motion graphics video", "do creative/art direction for a video", "defin… | [iart-ai/motion-design-skills](https://github.com/iart-ai/motion-design-skills/tree/b85e50c) | 289 | MIT |
| [`motion-background`](skills/animation/motion-design/motion-background) | This skill should be used when the user asks to "add an animated background", "build a mesh/gradient background", "make an aurora… | [iart-ai/motion-design-skills](https://github.com/iart-ai/motion-design-skills/tree/b85e50c) | 289 | MIT |
| [`remotion-video`](skills/animation/motion-design/remotion-video) | This skill should be used when the user asks to "make a video with Remotion", "create a programmatic/data-driven video in React",… | [iart-ai/motion-design-skills](https://github.com/iart-ai/motion-design-skills/tree/b85e50c) | 289 | MIT |
| [`shot-composition`](skills/animation/motion-design/shot-composition) | This skill should be used when the user asks to "compose a frame", "set up a grid", "plan shot composition", "place the focal poi… | [iart-ai/motion-design-skills](https://github.com/iart-ai/motion-design-skills/tree/b85e50c) | 289 | MIT |

## animation/web-ui

Animations d'interfaces web et produit : micro-interactions, GSAP, scroll, transitions

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`animate`](skills/animation/web-ui/animate) | Build an animation from scratch, making the decisions in the order that determines whether it feels right — should it animate at … | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`animate-expo`](skills/animation/web-ui/animate-expo) | Build animations in React Native and Expo, making the decisions in the order that determines whether they feel right — should it … | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`animation-performance`](skills/animation/web-ui/animation-performance) | Keep web animations inside the frame budget — animate composite-only properties, keep motion off the main thread when the page is… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`animation-vocabulary`](skills/animation/web-ui/animation-vocabulary) | Reverse-lookup glossary that turns a vague description of a web animation or motion effect into its exact term ("the bouncy thing… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`apple-design`](skills/animation/web-ui/apple-design) | Apple's approach to interface design and fluid, physical motion, translated for the web. Use when building or reviewing gesture-d… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`ask-emil`](skills/animation/web-ui/ask-emil) | Ask which skill or flow fits your situation. A router over the skills in this repo. | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`ask-sonner`](skills/animation/web-ui/ask-sonner) | Guide to Sonner, the React toast library — install and wire up the Toaster, pick the right toast() call, promise and loading toas… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`break-ui`](skills/animation/web-ui/break-ui) | Try to break a piece of UI by feeding it worst-case data — long names, unbreakable emails, one-letter names, missing fields, huge… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`choreograph`](skills/animation/web-ui/choreograph) | Coordinate several elements that animate together — decide what moves, in what order, how much they overlap, and what stays still… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`emil-design-eng`](skills/animation/web-ui/emil-design-eng) | Emil Kowalski's design-engineering philosophy for UI polish, component design, animation decisions, and the invisible details tha… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`find-animation-opportunities`](skills/animation/web-ui/find-animation-opportunities) | Search a codebase or UI for places that don't animate but should, and reject everything that shouldn't. Read-only; it proposes mo… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`gestures`](skills/animation/web-ui/gestures) | Build drag, swipe, and sheet interactions that track the finger 1:1 and stay interruptible. Use when building or fixing anything … | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`improve-animations`](skills/animation/web-ui/improve-animations) | Survey a codebase's animation and motion code as a senior motion advisor, then produce a prioritized audit and self-contained imp… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`learn-taste`](skills/animation/web-ui/learn-taste) | Turn a session's design corrections into rules, with their why, in DESIGN.md, a project skill, or a lint check. | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`mobile-native`](skills/animation/web-ui/mobile-native) | Make a web app feel native on a phone — the small CSS and meta-tag fixes that separate "a website in a browser" from something th… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`pick-ui-library`](skills/animation/web-ui/pick-ui-library) | Pick the library for a frontend task from a curated list — primitives, toasts, drawers, command menus, OTP, numbers, charts, virt… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`prototype`](skills/animation/web-ui/prototype) | Build multiple genuinely different versions of a UI piece you describe, rendered behind a visual picker so you can flip through t… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`remove-animations`](skills/animation/web-ui/remove-animations) | Find the animations an interface doesn't need and remove them — motion on keyboard actions, high-frequency surfaces, functional d… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`review-animations`](skills/animation/web-ui/review-animations) | Reviews animation and motion code against a high craft bar derived from Emil Kowalski's design engineering philosophy. Default to… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`write-swift`](skills/animation/web-ui/write-swift) | How to write modern Swift well — modeling with value types, Swift 6 data-race safety and approachable concurrency (@concurrent, m… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`gsap-core`](skills/animation/web-ui/gsap-core) | Official GSAP skill for the core API — gsap.to(), from(), fromTo(), easing, duration, stagger, defaults, gsap.matchMedia() (respo… | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-frameworks`](skills/animation/web-ui/gsap-frameworks) | Official GSAP skill for Vue, Svelte, and other non-React frameworks — lifecycle, scoping selectors, cleanup on unmount. Use when … | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-performance`](skills/animation/web-ui/gsap-performance) | Official GSAP skill for performance — prefer transforms, avoid layout thrashing, will-change, batching. Use when optimizing GSAP … | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-plugins`](skills/animation/web-ui/gsap-plugins) | Official GSAP skill for GSAP plugins — registration, ScrollToPlugin, ScrollSmoother, Flip, Draggable, Inertia, Observer, SplitTex… | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-react`](skills/animation/web-ui/gsap-react) | Official GSAP skill for React — useGSAP hook, refs, gsap.context(), cleanup. Use when the user wants animation in React or Next.j… | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-scrolltrigger`](skills/animation/web-ui/gsap-scrolltrigger) | Official GSAP skill for ScrollTrigger — scroll-linked animations, pinning, scrub, triggers. Use when building or recommending scr… | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-timeline`](skills/animation/web-ui/gsap-timeline) | Official GSAP skill for timelines — gsap.timeline(), position parameter, nesting, playback. Use when sequencing animations, chore… | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-utils`](skills/animation/web-ui/gsap-utils) | Official GSAP skill for gsap.utils — clamp, mapRange, normalize, interpolate, random, snap, toArray, wrap, pipe. Use when the use… | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`oil-motion`](skills/animation/web-ui/oil-motion) | 把 AI 生成或已有的视频、序列帧变成随滚动、指针、拖动、触摸、设备方向、音频、数据或状态变化的网页动画：设计动作方向，生成关键帧与视频，整理成图集或视频，编译时间轴并接入运行时。用户需要角色转向、产品拆解、镜头穿越、一镜到底转场，或要清理、抠色、补帧、压缩… | [oil-oil/oil-motion](https://github.com/oil-oil/oil-motion/tree/ac8e5a9) | 3 147 | MIT |
| [`reanimate`](skills/animation/web-ui/reanimate) | Clone a section, widget, page or animation from any reference (a live website URL, a screen recording, an mp4/mov/webm, a gif, a … | [NiazMorshed2007/reanimate](https://github.com/NiazMorshed2007/reanimate/tree/3f7a55a) | 3 040 | MIT |
| [`60fps-animation`](skills/animation/web-ui/60fps-animation) | This skill should be used when the user asks to "fix janky CSS animation", "make animation 60fps", "stop layout thrashing", "anim… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`accessible-animation`](skills/animation/web-ui/accessible-animation) | This skill should be used when the user asks to "respect prefers-reduced-motion", "honor reduced motion", "make my animations acc… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`ascii-animation`](skills/animation/web-ui/ascii-animation) | This skill should be used when the user asks to "make an ASCII animation", "build a terminal/CLI intro or loader", "convert an im… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`glassmorphism`](skills/animation/web-ui/glassmorphism) | This skill should be used when the user asks to "add a glassmorphism effect", "frosted glass UI", "Apple liquid glass style", "fr… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`gsap-web`](skills/animation/web-ui/gsap-web) | This skill should be used when the user asks to "build a scroll animation", "add ScrollTrigger", "pin a section while scrolling",… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`lottie-animation`](skills/animation/web-ui/lottie-animation) | This skill should be used when the user asks to "add a Lottie animation", "play a .lottie or .json animation", "integrate a Bodym… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`micro-interaction`](skills/animation/web-ui/micro-interaction) | This skill should be used when the user asks to "add a hover/press effect", "animate a toggle or switch", "build an animated like… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`page-transition-animation`](skills/animation/web-ui/page-transition-animation) | This skill should be used when the user asks to "animate page or route transitions", "add a page transition or crossfade between … | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`svg-animation`](skills/animation/web-ui/svg-animation) | This skill should be used when the user asks to "animate an SVG", "make a line draw itself on", "do a stroke draw-on / signature … | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`impeccable`](skills/animation/web-ui/impeccable) | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a fr… | [pbakaus/impeccable](https://github.com/pbakaus/impeccable/tree/e07e9f2) | — | Apache-2.0 |

## animation/3d-webgl

3D temps réel : Three.js, shaders GLSL, particules

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`particle-system`](skills/animation/3d-webgl/particle-system) | This skill should be used when the user asks to "build a particle system", "make confetti/snow/smoke/sparks", "create a connected… | [iart-ai/webgl-animation-skills](https://github.com/iart-ai/webgl-animation-skills/tree/0041933) | 75 | MIT |
| [`shader-glsl`](skills/animation/3d-webgl/shader-glsl) | This skill should be used when the user asks to "write a fragment shader", "make a GLSL gradient/noise/plasma background", "creat… | [iart-ai/webgl-animation-skills](https://github.com/iart-ai/webgl-animation-skills/tree/0041933) | 75 | MIT |
| [`threejs-animation`](skills/animation/3d-webgl/threejs-animation) | This skill should be used when the user asks to "build a 3D hero section or WebGL background", "animate a Three.js scene", "play … | [iart-ai/webgl-animation-skills](https://github.com/iart-ai/webgl-animation-skills/tree/0041933) | 75 | MIT |

## animation/video-motion-graphics

Vidéos et motion graphics générés par code (HyperFrames, Remotion, HTML → MP4)

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`pub-app-mobile`](skills/animation/video-motion-graphics/pub-app-mobile) | Pub verticale d'agence pour une app mobile : vrais écrans et vraies interactions reproduits avec des données fictives, téléphone 3D, voix off… | Créé dans ce dépôt | – | MIT (code) |
| [`figma`](skills/animation/video-motion-graphics/figma) | Bring Figma into a HyperFrames video - rendered assets, brand tokens, components, storyboard frames as reconstructed motion (fram… | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes/tree/840af88) | 94 056 | Apache-2.0 |
| [`hyperframes`](skills/animation/video-motion-graphics/hyperframes) | Read first to make, edit, animate or render any video with HyperFrames (HTML rendered to video), including launch films, explaine… | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes/tree/840af88) | 94 056 | Apache-2.0 |
| [`hyperframes-cli`](skills/animation/video-motion-graphics/hyperframes-cli) | HyperFrames CLI - scaffold, check frames, edit timelines, preview, render, share and project history; read JSON and recover from … | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes/tree/840af88) | 94 056 | Apache-2.0 |
| [`hyperframes-registry`](skills/animation/video-motion-graphics/hyperframes-registry) | About 450 ready-made HyperFrames blocks and components installed as editable source - transitions, overlays, titles, kinetic type… | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes/tree/840af88) | 94 056 | Apache-2.0 |
| [`media-use`](skills/animation/video-motion-graphics/media-use) | Get or make any media for a HyperFrames video - music, sound effects, images, icons, logos, voiceover, avatar and generated video… | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes/tree/840af88) | 94 056 | Apache-2.0 |
| [`remotion-to-hyperframes`](skills/animation/video-motion-graphics/remotion-to-hyperframes) | Bring existing video code or footage into HyperFrames and verify it frame by frame against the original - Remotion first, also Mo… | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes/tree/840af88) | 94 056 | Apache-2.0 |
| [`reverse-any-video`](skills/animation/video-motion-graphics/reverse-any-video) | Rebuild any video file as an editable HyperFrames project - motion graphics, talking heads, live action or AI-generated footage -… | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes/tree/840af88) | 94 056 | Apache-2.0 |
| [`slideshow`](skills/animation/video-motion-graphics/slideshow) | Build a HyperFrames slideshow to present live - slides, fragment reveals, branching hotspots and presenter mode with speaker note… | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes/tree/840af88) | 94 056 | Apache-2.0 |
| [`style-sampling`](skills/animation/video-motion-graphics/style-sampling) | Make a new episode in a proven video style - Collage Explainer, Finance Explainer, Animated Science Explainer, 3D Brand Explainer… | [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes/tree/840af88) | 94 056 | Apache-2.0 |
| [`directing-stickman-videos`](vendor/kaomei__stickman-video-director/skills/directing-stickman-videos) *(sous-module)* | Turn topics, requirements, articles or scripts into stickman (stick figure) animated videos: explainers, short stories and facele… | [kaomei/stickman-video-director](https://github.com/kaomei/stickman-video-director/tree/9a9d8c4) | 9 474 | MIT |
| [`huashu-art-motion`](vendor/alchaincyf__huashu-art-motion) *(sous-module)* | 艺术与视频动画：拆解复刻动画；36种既有实做风格＋16种可迁移研究配方；9种解说动画语法，8种可按口播参数渲片段；含口播整片参考代码及框景检查；人用AI生帧；可选已有录音、系统声音与语音复刻，按需配置。 | [alchaincyf/huashu-art-motion](https://github.com/alchaincyf/huashu-art-motion/tree/9febcec) | 8 077 | MIT |
| [`huashu-motion`](skills/animation/video-motion-graphics/huashu-motion) | Motion graphics, launch videos and explainers as editable code. A director picks the motion language for your product; you point … | [alchaincyf/huashu-motion](https://github.com/alchaincyf/huashu-motion/tree/f4f38bf) | 3 382 | MIT |
| [`motionmaxxing`](skills/animation/video-motion-graphics/motionmaxxing) | Direct and build professional motion-graphics films (launch videos, product promos, feature reveals, brand stings, kinetic-type p… | [Tejashmakwana/motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing/tree/8c8ec0f) | 1 948 | Apache-2.0 |
| [`explainer-default`](skills/animation/video-motion-graphics/explainer-default) | Make a clean 45–90 second product demo video for any software product, rendered from code to MP4 with music. Airy light canvas, s… | [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics/tree/3d83d98) | 1 635 | MIT |
| [`explainer-engaging`](skills/animation/video-motion-graphics/explainer-engaging) | Make a 10–30 second continuous-shot explainer for any product, rendered from code to MP4 with sound. One hero element (a ball, a … | [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics/tree/3d83d98) | 1 635 | MIT |
| [`explainer-high-energy`](skills/animation/video-motion-graphics/explainer-high-energy) | Make a 12–20 second high-energy motion-graphics promo for any product, rendered from code to MP4 with synthesised music. Fast bea… | [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics/tree/3d83d98) | 1 635 | MIT |
| [`motion-broll`](skills/animation/video-motion-graphics/motion-broll) | Turn a talking-head video and its transcript into motion-graphic B-roll timed to the speaker's words, in a continuous one-shape s… | [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics/tree/3d83d98) | 1 635 | MIT |
| [`object-separation`](skills/animation/video-motion-graphics/object-separation) | Separate a person, product or hand from the background in a video, on the user's own computer with SAM 2. Scans the machine first… | [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics/tree/3d83d98) | 1 635 | MIT |
| [`sound-effects`](skills/animation/video-motion-graphics/sound-effects) | Add a measured sound pass to a motion-graphics video made with Claude Code (HyperFrames, Remotion, GSAP, Claude Motion or the mot… | [Barty-Bart/motion-graphics](https://github.com/Barty-Bart/motion-graphics/tree/3d83d98) | 1 635 | MIT |
| [`animated-chart`](skills/animation/video-motion-graphics/animated-chart) | Make a looping animated chart for LinkedIn or a newsletter in code with Claude Code. Bars that become a line, a number that count… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`apple-launch-film`](skills/animation/video-motion-graphics/apple-launch-film) | Rebuild an Apple-style Mac launch film entirely in code with Claude Code. A thin menu bar, the black notch growing into widgets o… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`brand-intake`](skills/animation/video-motion-graphics/brand-intake) | The setup step every other skill in this pack reads. A short interview plus 3 to 5 reference frames becomes two files in your pro… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`launch-video`](skills/animation/video-motion-graphics/launch-video) | Make a 30-45 second product launch video in code with Claude Code, the kind SaaS companies post on launch day. One sentence split… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`loop-cover`](skills/animation/video-motion-graphics/loop-cover) | Turn a newsletter or blog cover into a seamless looping GIF at 896 x 640, 180 frames at 20fps. Only the one element you name move… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`milestone-reveal`](skills/animation/video-motion-graphics/milestone-reveal) | Make a 12-second looping milestone clip in code with Claude Code. Thousands of tiny points drift like a night sky, pull together … | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`model-showdown`](skills/animation/video-motion-graphics/model-showdown) | Give the same motion brief to three AI models, keep each first try, render all three the same way and stack them into one compari… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`motion-brief-writer`](skills/animation/video-motion-graphics/motion-brief-writer) | Turns a rough idea for an animated graphic into a precise build brief for Claude Code, in your own brand. Asks for anything essen… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`motion-effects`](skills/animation/video-motion-graphics/motion-effects) | Build any of 16 premium motion effects from scratch in your own brand, as one 8-second looping HTML file with window.seek(seconds… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`motion-prompt-writer`](skills/animation/video-motion-graphics/motion-prompt-writer) | Write a complete 8-part Claude Motion prompt (The bar, Format, The one rule, Look, Motion, Never, Before you finish, The scene) f… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`newsletter-promo`](skills/animation/video-motion-graphics/newsletter-promo) | Turn a newsletter edition into a 12-20 second promo clip for LinkedIn, Instagram or X that drives people to read and subscribe. H… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`reel-export`](skills/animation/video-motion-graphics/reel-export) | Turn any horizontal or square motion video into a 1080 x 1920 Instagram Reel or TikTok that uploads cleanly. Headline and logos i… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`reference-to-motion`](skills/animation/video-motion-graphics/reference-to-motion) | Turn references you admire into a scene-by-scene Claude Motion prompt for your own topic and brand. Takes a video for the moves (… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`title-sequence-3d`](skills/animation/video-motion-graphics/title-sequence-3d) | Make a cinematic 3D title sequence (8-15 seconds) in code with Claude Code and Three.js. A camera moves through a lit scene, such… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`vox-explainer`](skills/animation/video-motion-graphics/vox-explainer) | Make a short Vox-style documentary explainer (30-60 seconds) entirely in code with Claude Code. Torn paper, halftone texture, bol… | [charlie947/motion-graphics-skills](https://github.com/charlie947/motion-graphics-skills/tree/229022e) | 882 | MIT |
| [`claude-motion`](vendor/Hype-yolo__claude-motion-skill/skills/claude-motion) *(sous-module)* | 根据题目路由 Claude 相关开源动画案例，保留实际造型、材质与运动实现，改编为可编辑的新短片并导出 MP4。用于 Claude 感动画、素材库对标创作和代码动效；不用于实拍剪辑。 | [Hype-yolo/claude-motion-skill](https://github.com/Hype-yolo/claude-motion-skill/tree/607fe98) | 183 | MIT |
| [`product-launch-motion`](skills/animation/video-motion-graphics/product-launch-motion) | Make a product or feature launch video for any brand, fully generated in code (HTML + GSAP rendered to MP4 with HyperFrames). No … | [ouerf-man/product-launch-motion-skill](https://github.com/ouerf-man/product-launch-motion-skill/tree/ea38b2d) | 44 | MIT |

## animation/art-illustration

Illustration et art animé en code

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`anidoodle`](skills/animation/art-illustration/anidoodle) | Code-drawn stills, films, 3D motion graphics, explainers and web animations in 32 styles, with scores, narration and subtitles. U… | [alexgreensh/anidoodle](https://github.com/alexgreensh/anidoodle/tree/4ae27d2) | 2 557 | Apache-2.0 |

## animation/math-education

Animations mathématiques et pédagogiques (Manim)

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`manim-composer`](skills/animation/math-education/manim-composer) | / | [adithya-s-k/manim_skill](https://github.com/adithya-s-k/manim_skill/tree/cef0450) | 1 391 | MIT |
| [`manimce-best-practices`](skills/animation/math-education/manimce-best-practices) | / | [adithya-s-k/manim_skill](https://github.com/adithya-s-k/manim_skill/tree/cef0450) | 1 391 | MIT |
| [`manimgl-best-practices`](skills/animation/math-education/manimgl-best-practices) | / | [adithya-s-k/manim_skill](https://github.com/adithya-s-k/manim_skill/tree/cef0450) | 1 391 | MIT |

## design

Design visuel et artefacts (skills officiels Anthropic)

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`algorithmic-art`](skills/design/algorithmic-art) | Creating algorithmic art using p5.js with seeded randomness and interactive parameter exploration. Use this when users request cr… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`brand-guidelines`](skills/design/brand-guidelines) | Applies Anthropic's official brand colors and typography to any sort of artifact that may benefit from having Anthropic's look-an… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`canvas-design`](skills/design/canvas-design) | Create beautiful visual art in .png and .pdf documents using design philosophy. You should use this skill when the user asks to c… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`frontend-design`](skills/design/frontend-design) | Guidance for distinctive, intentional visual design when building new UI or reshaping an existing one. Helps with aesthetic direc… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`slack-gif-creator`](skills/design/slack-gif-creator) | Knowledge and utilities for creating animated GIFs optimized for Slack. Provides constraints, validation tools, and animation con… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`theme-factory`](skills/design/theme-factory) | Toolkit for styling artifacts with a theme. These artifacts can be slides, docs, reportings, HTML landing pages, etc. There are 1… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`web-artifacts-builder`](skills/design/web-artifacts-builder) | Suite of tools for creating elaborate, multi-component claude.ai HTML artifacts using modern frontend web technologies (React, Ta… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |

## documents

Word, PDF, PowerPoint, Excel et rédaction de documents (skills officiels Anthropic)

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`doc-coauthoring`](skills/documents/doc-coauthoring) | Guide users through a structured workflow for co-authoring documentation. Use when user wants to write documentation, proposals, … | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`docx`](skills/documents/docx) | Use this skill whenever the user wants to create, read, edit, or manipulate Word documents (.docx files) or Word templates (.dotx… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`internal-comms`](skills/documents/internal-comms) | A set of resources to help me write all kinds of internal communications, using the formats that my company likes to use. Claude … | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`pdf`](skills/documents/pdf) | Use this skill whenever the user wants to do anything with PDF files. This includes reading or extracting text/tables from PDFs, … | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`pptx`](skills/documents/pptx) | Use this skill any time a .pptx or .potx file is involved in any way — as input, output, or both. This includes: creating slide d… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`xlsx`](skills/documents/xlsx) | Use this skill any time a spreadsheet file is the primary input or output. This means any task where the user wants to: open, rea… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |

## dev-tools

Outils de développement : API Claude, MCP, création de skills, tests, configuration

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`claude-automation-recommender`](skills/dev-tools/claude-automation-recommender) | Analyze a codebase and recommend Claude Code automations (hooks, subagents, skills, plugins, MCP servers). Use when user asks for… | [anthropics/claude-plugins-official](https://github.com/anthropics/claude-plugins-official/tree/HEAD) | — | Apache-2.0 |
| [`academy-guide`](skills/dev-tools/academy-guide) | Stop and check this skill before finishing any reply to a question about how to use Claude or a Claude product — it recommends ma… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`claude-api`](skills/dev-tools/claude-api) | Reference for the Claude API / Anthropic SDK — model ids, pricing, params, streaming, tool use, MCP, agents, caching, token count… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`discernment-nudge`](skills/dev-tools/discernment-nudge) | After you give a substantive answer or draft that the user may act on — advice or recommendations, drafted artifacts such as goal… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`mcp-builder`](skills/dev-tools/mcp-builder) | Guide for creating high-quality MCP (Model Context Protocol) servers that enable LLMs to interact with external services through … | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`skill-creator`](skills/dev-tools/skill-creator) | Create new skills, modify and improve existing skills, and measure skill performance. Use when users want to create a skill from … | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`webapp-testing`](skills/dev-tools/webapp-testing) | Toolkit for interacting with and testing local web applications using Playwright. Supports verifying frontend functionality, debu… | [anthropics/skills](https://github.com/anthropics/skills/tree/e4bb5d9) | — | Apache-2.0 |
| [`find-skills`](skills/dev-tools/find-skills) | Helps users discover and install agent skills when they ask questions like "how do I do X", "find a skill for X", "is there a ski… | [vercel-labs/skills](https://github.com/vercel-labs/skills/tree/6de9f49) | — | MIT |

## eyes-and-web

Donner des yeux à l'agent : regarder des vidéos, lire le web et les réseaux

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`agent-reach`](skills/eyes-and-web/agent-reach) | 只读读取各平台内容：搜索、读帖、看评论、取字幕、查行情和职位。 Use when 用户提到或贴出链接：小红书/xiaohongshu、B站/bilibili、Twitter/X、Reddit、 YouTube（字幕、转录）、GitHub、V2EX、雪球/股票… | [Panniantong/Agent-Reach](https://github.com/Panniantong/Agent-Reach/tree/HEAD) | 116 456 | MIT |
| [`watch`](skills/eyes-and-web/watch) | Watch a video (URL or local path). Downloads with yt-dlp, extracts auto-scaled frames with ffmpeg, pulls the transcript from capt… | [bradautomates/claude-video](https://github.com/bradautomates/claude-video/tree/03ceb42) | 22 372 | MIT |

## productivity/caveman

Réponses compressées et workflows de code économes en tokens (Caveman)

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`cavecrew`](skills/productivity/caveman/cavecrew) | When to delegate to `cavecrew-investigator` (locate code), `cavecrew-builder` (1-2 file edit) or `cavecrew-reviewer` (diff review… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`caveman`](skills/productivity/caveman/caveman) | Terse caveman voice: answer first, fluff gone, every technical fact kept. Use for /caveman, "caveman mode", "talk like caveman", … | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`caveman-commit`](skills/productivity/caveman/caveman-commit) | Write a Conventional Commits message compressed to intent only. Use for "write a commit", "commit message", /commit or /caveman-c… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`caveman-compress`](skills/productivity/caveman/caveman-compress) | Compress a memory file such as CLAUDE.md or a todo list into caveman format to save input tokens, keeping a readable backup. Send… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`caveman-discover`](skills/productivity/caveman/caveman-discover) | Find and label every LLM workflow in the repository so Caveman Cloud groups spend by workflow instead of one bucket. Use for "dis… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`caveman-evidence-review`](skills/productivity/caveman/caveman-evidence-review) | Read-only review of Caveman Cloud evidence: cost, Cave Score, workflows, traces, latency, errors, routing, savings. Use when aske… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`caveman-explore`](skills/productivity/caveman/caveman-explore) | Read-only repository explorer for cold-start orientation, broad cross-file localization, or when a direct search failed. Skip it … | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`caveman-help`](skills/productivity/caveman/caveman-help) | Quick-reference card for the three caveman skills and their commands. Trigger: /caveman-help or "caveman help". | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`caveman-learn`](skills/productivity/caveman/caveman-learn) | Act on a Caveman learn report - review the ranked token sinks, apply cost-lowering fixes with per-edit consent, and report what t… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`caveman-manage`](skills/productivity/caveman/caveman-manage) | Inspect Caveman Cloud's experiment lifecycle and block unsafe execution. Use when asked to start, approve, cancel, promote or rol… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`caveman-optimize`](skills/productivity/caveman/caveman-optimize) | Turn a Caveman optimization observation into an operator-chosen candidate with a paired baseline evaluation. Use when asked to in… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`caveman-review`](skills/productivity/caveman/caveman-review) | Compressed code review - one line per finding with location, problem and fix. Use for /caveman-review, "review this PR", or "revi… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`caveman-setup`](skills/productivity/caveman/caveman-setup) | Wire a repository through the Caveman Cloud gateway so every LLM request is measured, with no behavior change. Use for "set up ca… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`caveman-stats`](skills/productivity/caveman/caveman-stats) | Show recorded output and cache-read token usage and mode attribution for the current Claude Code session, or locate the host's na… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`investigate-first`](skills/productivity/caveman/investigate-first) | Diagnose ambiguous failures before editing. Use for unknown causes, intermittent behavior, performance regressions, or investigat… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`lean-build`](skills/productivity/caveman/lean-build) | Build feature work with high overbuilding risk. Use for new behavior, product slices, or integrations where repository reuse, str… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`megacave`](skills/productivity/caveman/megacave) | Caveman in Classical Chinese: 文言文 register, far fewer characters, technical terms verbatim. Invoke only with /megacave or /cavema… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`migration`](skills/productivity/caveman/migration) | Implement reversible compatibility-safe transitions. Use for schema, data, API, protocol, configuration, or dependency migrations… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`safe-refactor`](skills/productivity/caveman/safe-refactor) | Restructure code while preserving behavior. Use for extraction, consolidation, ownership moves, or cleanup where verification mus… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`surgical-patch`](skills/productivity/caveman/surgical-patch) | Fix bugs and small behavior changes at the narrowest responsible layer. Use when regression proof, preserved surrounding behavior… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`ultracave`](skills/productivity/caveman/ultracave) | Caveman at maximum compression: fragments, one word when one word is enough, each fact once. Invoke only with /ultracave or /cave… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |
| [`verify-and-stop`](skills/productivity/caveman/verify-and-stop) | Prove existing work meets acceptance conditions without expanding scope. Use for validation-only tasks, completion checks, focuse… | [juliusbrussee/caveman](https://github.com/juliusbrussee/caveman/tree/41d4d9a) | — | Apache-2.0 |

## ai-gateway/omniroute

Piloter un serveur OmniRoute (passerelle IA multi-fournisseurs)

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`cli-a2a`](skills/ai-gateway/omniroute/cli-a2a) | Interact with the OmniRoute A2A server from the CLI. Send tasks, inspect skill execution history, and test the JSON-RPC 2.0 agent… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-backup-sync`](skills/ai-gateway/omniroute/cli-backup-sync) | Backup and restore OmniRoute data from the CLI. Trigger incremental snapshots, sync to cloud storage, manage backup schedules, an… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-batches`](skills/ai-gateway/omniroute/cli-batches) | Submit and monitor batch inference jobs from the CLI. Upload and manage files for batch processing, retrieve results, and integra… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-chat`](skills/ai-gateway/omniroute/cli-chat) | Send chat completions, stream responses, and start an interactive REPL session from the CLI. Supports all OmniRoute providers, co… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-compression`](skills/ai-gateway/omniroute/cli-compression) | Configure and test prompt compression from the CLI. Manage RTK filters, Caveman rules, stacked compression modes, and preview com… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-contexts`](skills/ai-gateway/omniroute/cli-contexts) | Manage context engineering configurations, RTK filter sets, and conversation sessions from the CLI. Apply context-relay settings … | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-cost-usage`](skills/ai-gateway/omniroute/cli-cost-usage) | View cost breakdowns, token usage, and call logs from the CLI. Filter by provider, model, or date range. Export usage reports and… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-eval`](skills/ai-gateway/omniroute/cli-eval) | Create and run evaluation suites, watch live benchmark progress, view scorecards, compare model performance, and integrate eval r… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-health`](skills/ai-gateway/omniroute/cli-health) | Check server health, component status, and live metrics from the CLI. Run `health`, `health components`, and `health watch` for a… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-keys`](skills/ai-gateway/omniroute/cli-keys) | Create, list, rotate, and revoke OmniRoute API keys from the CLI. Manage OAuth flows for provider authentication and inspect key … | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-mcp`](skills/ai-gateway/omniroute/cli-mcp) | Inspect the MCP server status, list registered tools and scopes, run tool invocations, and manage MCP audit logs from the CLI. | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-models`](skills/ai-gateway/omniroute/cli-models) | Query available AI models, list model aliases, and browse the full model catalog from the CLI. Filter by provider, search by capa… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-plugins-skills`](skills/ai-gateway/omniroute/cli-plugins-skills) | Manage Omni Skills (list, install, test, remove), plugins (create, configure), and persistent memory (search, add, clear) from th… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-policy-audit`](skills/ai-gateway/omniroute/cli-policy-audit) | Inspect audit logs, manage access policies, view telemetry data, and review request history from the CLI. Filter by event type, u… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-providers`](skills/ai-gateway/omniroute/cli-providers) | Manage provider connections from the CLI: list available/configured providers, add, test, test-all, validate, rotate API keys, an… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-resilience`](skills/ai-gateway/omniroute/cli-resilience) | Inspect and manage circuit-breaker states, connection cooldowns, quota limits, and backoff levels from the CLI. Reset stuck provi… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-routing`](skills/ai-gateway/omniroute/cli-routing) | Create, list, update, and delete routing combos from the CLI. Test routing strategies, inspect combo metrics, and configure fallb… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-serve`](skills/ai-gateway/omniroute/cli-serve) | Start, stop, and restart the OmniRoute server from the CLI. Manage daemon mode, port configuration, auto-recovery, system tray in… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-setup`](skills/ai-gateway/omniroute/cli-setup) | Run initial setup, configure global CLI settings, manage environment variables, check for updates, and configure autostart via th… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-skill-collector`](skills/ai-gateway/omniroute/cli-skill-collector) | Detect installed CLI coding tools (Claude Code, Codex, Cursor, Copilot, Cline and more), search GitHub for matching agent skills,… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`cli-tunnel`](skills/ai-gateway/omniroute/cli-tunnel) | Start and stop tunnel connections (ngrok, Cloudflare, custom) from the CLI. Inspect active tunnel URLs, configure authentication,… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`config-codex-cli`](skills/ai-gateway/omniroute/config-codex-cli) | Step-by-step agent workflow to configure the OpenAI Codex CLI on any machine (Linux, macOS, Windows) to use OmniRoute as an OpenA… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-agents-a2a`](skills/ai-gateway/omniroute/omni-agents-a2a) | Interact with OmniRoute via JSON-RPC 2.0 agent-to-agent protocol. 6 built-in A2A skills: smart-routing, quota-management, provide… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-api-keys`](skills/ai-gateway/omniroute/omni-api-keys) | Create, list, rotate, and revoke OmniRoute API keys. Control per-key scopes, spending limits, and expiration. Keys gate access to… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-auth`](skills/ai-gateway/omniroute/omni-auth) | Manage API key authentication and session tokens. Start here to authenticate requests via Bearer token, obtain session cookies, a… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-budget`](skills/ai-gateway/omniroute/omni-budget) | Configure spending limits, token quotas, and rate-limit policies per API key or globally. Inspect current consumption and enforce… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-cache`](skills/ai-gateway/omniroute/omni-cache) | Manage the LLM response cache. View cache statistics, list and clear entries, and inspect or clear the reasoning replay cache. | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-cli-tools`](skills/ai-gateway/omniroute/omni-cli-tools) | Manage CLI tool integrations exposed via the API. List, configure, and invoke CLI tool plugins that extend OmniRoute's automation… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-combos-routing`](skills/ai-gateway/omniroute/omni-combos-routing) | Create and manage routing combos with every strategy (priority, weighted, round-robin, Auto-combo, and more). Configure fallback … | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-compression`](skills/ai-gateway/omniroute/omni-compression) | Configure RTK (command output), Caveman (prose), and stacked compression modes. Manage language packs, custom rules, and test pro… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-context-rtk`](skills/ai-gateway/omniroute/omni-context-rtk) | Configure RTK filters, context engineering rules, and context relay settings. Test compression with real prompt samples and manag… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-db-backups`](skills/ai-gateway/omniroute/omni-db-backups) | List and export database backups. Also covers the system version, metrics and environment-repair routes. | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-github-skills`](skills/ai-gateway/omniroute/omni-github-skills) | Search, score, scan, and import agent skills from GitHub repositories that contain SKILL.md, CLAUDE.md, .cursorrules, and similar… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-inference`](skills/ai-gateway/omniroute/omni-inference) | The core OpenAI-compatible inference endpoints: chat completions, embeddings, images, audio (TTS/STT), moderations, rerank, and t… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-mcp`](skills/ai-gateway/omniroute/omni-mcp) | Connect to the OmniRoute MCP server (3 transports: SSE/stdio/HTTP). Covers routing, cache, compression, memory, skills, providers… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-models`](skills/ai-gateway/omniroute/omni-models) | Query available AI models across all configured providers. List models, resolve model aliases, and browse the full model catalog … | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-providers`](skills/ai-gateway/omniroute/omni-providers) | Manage provider connections, API keys, OAuth flows, and connection tests via the REST API. List, add, update, remove, and test AI… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-proxies`](skills/ai-gateway/omniroute/omni-proxies) | Configure HTTP/HTTPS/SOCKS proxies for upstream provider requests. Set per-provider or global proxy rules, test connectivity, and… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-resilience`](skills/ai-gateway/omniroute/omni-resilience) | Monitor provider health, circuit-breaker states, p50/p95/p99 latency metrics, and budget guard alerts. Inspect connection cooldow… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-settings`](skills/ai-gateway/omniroute/omni-settings) | Read and update global application settings: system prompts, thinking budget, IP filters, payload rules, combo defaults, and requ… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-sync-cloud`](skills/ai-gateway/omniroute/omni-sync-cloud) | Synchronise OmniRoute configuration, provider connections, and settings to/from cloud storage. Manage cloud worker authentication… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-tunnels`](skills/ai-gateway/omniroute/omni-tunnels) | Create and manage secure tunnels (ngrok, Cloudflare Tunnel, custom) to expose OmniRoute to the internet or share access with remo… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-usage-logs`](skills/ai-gateway/omniroute/omni-usage-logs) | Access detailed call logs and usage analytics. Filter by provider, model, time range, status, and cost. Export logs and aggregate… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-version-manager`](skills/ai-gateway/omniroute/omni-version-manager) | Install, start, stop, restart, and update embedded services (9Router, CLIProxyAPI). Monitor service status, retrieve logs, and co… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`omni-webhooks`](skills/ai-gateway/omniroute/omni-webhooks) | Register, list, test, and remove webhook endpoints. Configure event subscriptions (request.completed, request.failed, quota.excee… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |
| [`ponytail`](skills/ai-gateway/omniroute/ponytail) | External agent skill (MIT, github.com/DietrichGebert/ponytail). Forces the laziest solution that actually works: question whether… | [cheaper-inference/OmniRoute](https://github.com/cheaper-inference/OmniRoute/tree/cc595e5) | 91 661 | MIT |

## Liés seulement (pas de licence libre)

Ces dépôts n'ont pas de fichier de licence : on ne peut pas les redistribuer. Installe-les depuis la source.

| Skill | Description | Source |
|---|---|---|
| `anti-ai-slop-writing` | Produces human-sounding text that avoids detectable AI writing patterns. Activates on any writing task — tweets, emails, articles… | [jalaalrd/anti-ai-slop-writing](https://github.com/jalaalrd/anti-ai-slop-writing) |
| `add-component` | Add a ready-made animated component or section from Motion's library: carousel, accordion, tabs, marquee, ticker, pricing, hero, … | [motiondivision/ai-kit](https://github.com/motiondivision/ai-kit) |
| `css-spring` | Generate a CSS spring or bounce easing as a linear() function. Use when the user asks for a spring, a bounce, a bouncier or sprin… | [motiondivision/ai-kit](https://github.com/motiondivision/ai-kit) |
| `docs` | Look up Motion's API, options and working examples, and find example or Motion UI source to build from. Use when the user asks ho… | [motiondivision/ai-kit](https://github.com/motiondivision/ai-kit) |
| `motion-animate` | Add, change or fix an animation in JS, React or Vue, with CSS or Motion (motion, motion/react, motion-v, framer-motion): hover an… | [motiondivision/ai-kit](https://github.com/motiondivision/ai-kit) |
| `performance-audit` | Audit the animation performance of a component, page or URL, grade it with MotionScore (Performance Doctor) and fix what it finds… | [motiondivision/ai-kit](https://github.com/motiondivision/ai-kit) |
| `transition-preview` | Show or tune how a transition feels: preview an easing curve or a spring and adjust it with sliders. Use when the user wants to s… | [motiondivision/ai-kit](https://github.com/motiondivision/ai-kit) |
| `upgrade` | Upgrade Motion or migrate to it: framer-motion to motion, one Motion version to the next, or GSAP to Motion. Use when the user as… | [motiondivision/ai-kit](https://github.com/motiondivision/ai-kit) |

```bash
npx skills add https://github.com/motiondivision/ai-kit
```

```bash
npx skills add https://github.com/jalaalrd/anti-ai-slop-writing --skill anti-ai-slop-writing
```

## Aussi à voir (non inclus)

- [remotion-dev/remotion](https://github.com/remotion-dev/remotion) : skills Remotion officiels, via `npx remotion skills add` (licence Remotion)
- [nexu-io/openmotion](https://github.com/nexu-io/openmotion), [nexu-io/html-video](https://github.com/nexu-io/html-video) : outils de vidéo programmatique
- [zhuyansen/awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills) : liste de skills vidéo
- [BowTiedSwan/rive-skills](https://github.com/BowTiedSwan/rive-skills), [ali-abassi/framer-motion-skill](https://github.com/ali-abassi/framer-motion-skill) : pas de licence déclarée

## Mise à jour

`sources.json` donne le dépôt et le commit d'origine de chaque skill. Étoiles relevées le 1er décembre 2026.
