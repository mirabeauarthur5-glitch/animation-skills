# Animation Skills

Une collection organisée des meilleurs **skills d'animation** pour agents de code (Claude Code, Codex, Cursor…), rassemblée depuis les dépôts GitHub les plus étoilés et classée par usage.

Chaque skill est copié tel quel depuis son dépôt d'origine, avec sa licence. Tout le mérite revient aux auteurs : voir la colonne *Source* et le dossier [`licenses/`](licenses/).

## Installation

Installer une catégorie (ou tout) dans un projet :

```bash
./install.sh web-ui /chemin/vers/mon-projet
```

```bash
./install.sh all /chemin/vers/mon-projet
```

Les skills sont copiés dans `.claude/skills/` du projet. Les deux skills très lourds sont des sous-modules : récupère-les avec `git submodule update --init` avant de les installer.

## Catégories

- [`principles`](#principles) — Principes du motion design (timing, easing, chorégraphie) — indépendants de l'outil (1)
- [`web-ui`](#web-ui) — Animations d'interfaces web et produit : micro-interactions, GSAP, scroll, transitions, React/Expo (40)
- [`3d-webgl`](#3d-webgl) — 3D temps réel : Three.js, shaders GLSL, particules (3)
- [`video-motion-graphics`](#video-motion-graphics) — Vidéos et motion graphics générés par code (HTML/React → MP4) (4)
- [`art-illustration`](#art-illustration) — Illustration et art animé en code (1)
- [`math-education`](#math-education) — Animations mathématiques et pédagogiques (Manim, style 3Blue1Brown) (3)

## principles

Principes du motion design (timing, easing, chorégraphie) — indépendants de l'outil

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`motion-design`](skills/principles/motion-design) | > | [LottieFiles/motion-design-skill](https://github.com/LottieFiles/motion-design-skill/tree/d77a9fc) | 4 015 | MIT |

## web-ui

Animations d'interfaces web et produit : micro-interactions, GSAP, scroll, transitions, React/Expo

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`animate`](skills/web-ui/animate) | Build an animation from scratch, making the decisions in the order that determines whether it feels right — should it animate at all, what … | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`animate-expo`](skills/web-ui/animate-expo) | Build animations in React Native and Expo, making the decisions in the order that determines whether they feel right — should it animate, w… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`animation-performance`](skills/web-ui/animation-performance) | Keep web animations inside the frame budget — animate composite-only properties, keep motion off the main thread when the page is busy, and… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`animation-vocabulary`](skills/web-ui/animation-vocabulary) | Reverse-lookup glossary that turns a vague description of a web animation or motion effect into its exact term ("the bouncy thing when a po… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`apple-design`](skills/web-ui/apple-design) | Apple's approach to interface design and fluid, physical motion, translated for the web. Use when building or reviewing gesture-driven UI, … | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`ask-emil`](skills/web-ui/ask-emil) | Ask which skill or flow fits your situation. A router over the skills in this repo. | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`ask-sonner`](skills/web-ui/ask-sonner) | Guide to Sonner, the React toast library — install and wire up the Toaster, pick the right toast() call, promise and loading toasts, updati… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`break-ui`](skills/web-ui/break-ui) | Try to break a piece of UI by feeding it worst-case data — long names, unbreakable emails, one-letter names, missing fields, huge counts, z… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`choreograph`](skills/web-ui/choreograph) | Coordinate several elements that animate together — decide what moves, in what order, how much they overlap, and what stays still — so a gr… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`emil-design-eng`](skills/web-ui/emil-design-eng) | Emil Kowalski's design-engineering philosophy for UI polish, component design, animation decisions, and the invisible details that make sof… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`find-animation-opportunities`](skills/web-ui/find-animation-opportunities) | Search a codebase or UI for places that don't animate but should, and reject everything that shouldn't. Read-only; it proposes motion with … | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`gestures`](skills/web-ui/gestures) | Build drag, swipe, and sheet interactions that track the finger 1:1 and stay interruptible. Use when building or fixing anything the user d… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`improve-animations`](skills/web-ui/improve-animations) | Survey a codebase's animation and motion code as a senior motion advisor, then produce a prioritized audit and self-contained implementatio… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`learn-taste`](skills/web-ui/learn-taste) | Turn a session's design corrections into rules, with their why, in DESIGN.md, a project skill, or a lint check. | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`mobile-native`](skills/web-ui/mobile-native) | Make a web app feel native on a phone — the small CSS and meta-tag fixes that separate "a website in a browser" from something that feels i… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`pick-ui-library`](skills/web-ui/pick-ui-library) | Pick the library for a frontend task from a curated list — primitives, toasts, drawers, command menus, OTP, numbers, charts, virtualization… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`prototype`](skills/web-ui/prototype) | Build multiple genuinely different versions of a UI piece you describe, rendered behind a visual picker so you can flip through them live a… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`remove-animations`](skills/web-ui/remove-animations) | Find the animations an interface doesn't need and remove them — motion on keyboard actions, high-frequency surfaces, functional data, and d… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`review-animations`](skills/web-ui/review-animations) | Reviews animation and motion code against a high craft bar derived from Emil Kowalski's design engineering philosophy. Default to flagging;… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`write-swift`](skills/web-ui/write-swift) | How to write modern Swift well — modeling with value types, Swift 6 data-race safety and approachable concurrency (@concurrent, main-actor-… | [emilkowalski/skills](https://github.com/emilkowalski/skills/tree/cdc447a) | 61 861 | MIT |
| [`gsap-core`](skills/web-ui/gsap-core) | Official GSAP skill for the core API — gsap.to(), from(), fromTo(), easing, duration, stagger, defaults, gsap.matchMedia() (responsive, pre… | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-frameworks`](skills/web-ui/gsap-frameworks) | Official GSAP skill for Vue, Svelte, and other non-React frameworks — lifecycle, scoping selectors, cleanup on unmount. Use when the user w… | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-performance`](skills/web-ui/gsap-performance) | Official GSAP skill for performance — prefer transforms, avoid layout thrashing, will-change, batching. Use when optimizing GSAP animations… | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-plugins`](skills/web-ui/gsap-plugins) | Official GSAP skill for GSAP plugins — registration, ScrollToPlugin, ScrollSmoother, Flip, Draggable, Inertia, Observer, SplitText, Scrambl… | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-react`](skills/web-ui/gsap-react) | Official GSAP skill for React — useGSAP hook, refs, gsap.context(), cleanup. Use when the user wants animation in React or Next.js, or asks… | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-scrolltrigger`](skills/web-ui/gsap-scrolltrigger) | Official GSAP skill for ScrollTrigger — scroll-linked animations, pinning, scrub, triggers. Use when building or recommending scroll-based … | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-timeline`](skills/web-ui/gsap-timeline) | Official GSAP skill for timelines — gsap.timeline(), position parameter, nesting, playback. Use when sequencing animations, choreographing … | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`gsap-utils`](skills/web-ui/gsap-utils) | Official GSAP skill for gsap.utils — clamp, mapRange, normalize, interpolate, random, snap, toArray, wrap, pipe. Use when the user asks abo… | [greensock/gsap-skills](https://github.com/greensock/gsap-skills/tree/aed9cfd) | 19 387 | MIT |
| [`oil-motion`](skills/web-ui/oil-motion) | 把 AI 生成或已有的视频、序列帧变成随滚动、指针、拖动、触摸、设备方向、音频、数据或状态变化的网页动画：设计动作方向，生成关键帧与视频，整理成图集或视频，编译时间轴并接入运行时。用户需要角色转向、产品拆解、镜头穿越、一镜到底转场，或要清理、抠色、补帧、压缩绿幕视频与雪碧图时使… | [oil-oil/oil-motion](https://github.com/oil-oil/oil-motion/tree/ac8e5a9) | 3 147 | MIT |
| [`reanimate`](skills/web-ui/reanimate) | Clone a section, widget, page or animation from any reference (a live website URL, a screen recording, an mp4/mov/webm, a gif, a Lottie fil… | [NiazMorshed2007/reanimate](https://github.com/NiazMorshed2007/reanimate/tree/3f7a55a) | 3 040 | MIT |
| [`60fps-animation`](skills/web-ui/60fps-animation) | This skill should be used when the user asks to "fix janky CSS animation", "make animation 60fps", "stop layout thrashing", "animate width/… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`accessible-animation`](skills/web-ui/accessible-animation) | This skill should be used when the user asks to "respect prefers-reduced-motion", "honor reduced motion", "make my animations accessible", … | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`ascii-animation`](skills/web-ui/ascii-animation) | This skill should be used when the user asks to "make an ASCII animation", "build a terminal/CLI intro or loader", "convert an image or vid… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`glassmorphism`](skills/web-ui/glassmorphism) | This skill should be used when the user asks to "add a glassmorphism effect", "frosted glass UI", "Apple liquid glass style", "frosted blur… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`gsap-web`](skills/web-ui/gsap-web) | This skill should be used when the user asks to "build a scroll animation", "add ScrollTrigger", "pin a section while scrolling", "scrub an… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`lottie-animation`](skills/web-ui/lottie-animation) | This skill should be used when the user asks to "add a Lottie animation", "play a .lottie or .json animation", "integrate a Bodymovin/After… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`micro-interaction`](skills/web-ui/micro-interaction) | This skill should be used when the user asks to "add a hover/press effect", "animate a toggle or switch", "build an animated like button", … | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`page-transition-animation`](skills/web-ui/page-transition-animation) | This skill should be used when the user asks to "animate page or route transitions", "add a page transition or crossfade between views", "a… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`svg-animation`](skills/web-ui/svg-animation) | This skill should be used when the user asks to "animate an SVG", "make a line draw itself on", "do a stroke draw-on / signature animation"… | [iart-ai/web-animation-skills](https://github.com/iart-ai/web-animation-skills/tree/ed3a045) | 125 | MIT |
| [`impeccable`](skills/web-ui/impeccable) | Use when the user wants to design, redesign, shape, critique, audit, polish, simplify, harden, animate, or otherwise improve a frontend int… | [pbakaus/impeccable](https://github.com/pbakaus/impeccable/tree/e07e9f2) | — | Apache-2.0 |

## 3d-webgl

3D temps réel : Three.js, shaders GLSL, particules

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`particle-system`](skills/3d-webgl/particle-system) | This skill should be used when the user asks to "build a particle system", "make confetti/snow/smoke/sparks", "create a connected-dot/const… | [iart-ai/webgl-animation-skills](https://github.com/iart-ai/webgl-animation-skills/tree/0041933) | 75 | MIT |
| [`shader-glsl`](skills/3d-webgl/shader-glsl) | This skill should be used when the user asks to "write a fragment shader", "make a GLSL gradient/noise/plasma background", "create an image… | [iart-ai/webgl-animation-skills](https://github.com/iart-ai/webgl-animation-skills/tree/0041933) | 75 | MIT |
| [`threejs-animation`](skills/3d-webgl/threejs-animation) | This skill should be used when the user asks to "build a 3D hero section or WebGL background", "animate a Three.js scene", "play or crossfa… | [iart-ai/webgl-animation-skills](https://github.com/iart-ai/webgl-animation-skills/tree/0041933) | 75 | MIT |

## video-motion-graphics

Vidéos et motion graphics générés par code (HTML/React → MP4)

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`directing-stickman-videos`](vendor/kaomei__stickman-video-director/skills/directing-stickman-videos) *(sous-module)* | Turn topics, requirements, articles or scripts into stickman (stick figure) animated videos: explainers, short stories and faceless YouTube… | [kaomei/stickman-video-director](https://github.com/kaomei/stickman-video-director/tree/9a9d8c4) | 9 474 | MIT |
| [`huashu-art-motion`](vendor/alchaincyf__huashu-art-motion) *(sous-module)* | 艺术与视频动画：拆解复刻动画；36种既有实做风格＋16种可迁移研究配方；9种解说动画语法，8种可按口播参数渲片段；含口播整片参考代码及框景检查；人用AI生帧；可选已有录音、系统声音与语音复刻，按需配置。 | [alchaincyf/huashu-art-motion](https://github.com/alchaincyf/huashu-art-motion/tree/9febcec) | 8 077 | MIT |
| [`huashu-motion`](skills/video-motion-graphics/huashu-motion) | Motion graphics, launch videos and explainers as editable code. A director picks the motion language for your product; you point at frames … | [alchaincyf/huashu-motion](https://github.com/alchaincyf/huashu-motion/tree/f4f38bf) | 3 382 | MIT |
| [`motionmaxxing`](skills/video-motion-graphics/motionmaxxing) | Direct and build professional motion-graphics films (launch videos, product promos, feature reveals, brand stings, kinetic-type pieces, soc… | [Tejashmakwana/motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing/tree/8c8ec0f) | 1 948 | Apache-2.0 |

## art-illustration

Illustration et art animé en code

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`anidoodle`](skills/art-illustration/anidoodle) | Code-drawn stills, films, 3D motion graphics, explainers and web animations in 32 styles, with scores, narration and subtitles. Use when as… | [alexgreensh/anidoodle](https://github.com/alexgreensh/anidoodle/tree/4ae27d2) | 2 557 | Apache-2.0 |

## math-education

Animations mathématiques et pédagogiques (Manim, style 3Blue1Brown)

| Skill | Description | Source | ★ | Licence |
|---|---|---|---|---|
| [`manim-composer`](skills/math-education/manim-composer) | / | [adithya-s-k/manim_skill](https://github.com/adithya-s-k/manim_skill/tree/cef0450) | 1 391 | MIT |
| [`manimce-best-practices`](skills/math-education/manimce-best-practices) | / | [adithya-s-k/manim_skill](https://github.com/adithya-s-k/manim_skill/tree/cef0450) | 1 391 | MIT |
| [`manimgl-best-practices`](skills/math-education/manimgl-best-practices) | / | [adithya-s-k/manim_skill](https://github.com/adithya-s-k/manim_skill/tree/cef0450) | 1 391 | MIT |

## Aussi à voir (non inclus)

Licence absente ou non libre, ou outil complet plutôt qu'un skill — liés ici sans copie :

- [remotion-dev/remotion](https://github.com/remotion-dev/remotion) — skills Remotion officiels, installés via `npx remotion skills add` (licence Remotion)
- [heygen-com/hyperframes](https://github.com/heygen-com/hyperframes) — éditeur vidéo IA open source (application complète)
- [nexu-io/openmotion](https://github.com/nexu-io/openmotion), [nexu-io/html-video](https://github.com/nexu-io/html-video) — outils de vidéo programmatique
- [zhuyansen/awesome-claude-video-skills](https://github.com/zhuyansen/awesome-claude-video-skills) — liste de skills vidéo
- [BowTiedSwan/rive-skills](https://github.com/BowTiedSwan/rive-skills), [ali-abassi/framer-motion-skill](https://github.com/ali-abassi/framer-motion-skill) — pas de licence déclarée

## Mise à jour

`sources.json` indique le commit d'origine de chaque skill. Étoiles relevées le 1er décembre 2026.
