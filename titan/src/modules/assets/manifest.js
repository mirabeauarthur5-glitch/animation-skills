// Manifeste des ressources tierces de TITAN : uniquement des sources officielles
// et des licences libres vérifiées le 2026-12-10. Chaque entrée garde sa licence.
// Les empreintes SHA-256 sont figées dans assets/lock.json au premier téléchargement.

const GF = 'https://raw.githubusercontent.com/google/fonts/main';
const OFL = { license: 'OFL-1.1', licenseUrl: 'https://openfontlicense.org' };

/** [famille, dossier google/fonts, fichiers] */
const FONT_LIST = [
  // Grotesques et sans pour l'UI et le motion
  ['Inter', 'ofl/inter', ['Inter[opsz,wght].ttf', 'Inter-Italic[opsz,wght].ttf']],
  ['Inter Tight', 'ofl/intertight', ['InterTight[wght].ttf']],
  ['Roboto', 'ofl/roboto', ['Roboto[wdth,wght].ttf']],
  ['Montserrat', 'ofl/montserrat', ['Montserrat[wght].ttf']],
  ['Poppins', 'ofl/poppins', ['Poppins-Regular.ttf', 'Poppins-Medium.ttf', 'Poppins-SemiBold.ttf', 'Poppins-Bold.ttf', 'Poppins-ExtraBold.ttf', 'Poppins-Black.ttf']],
  ['Space Grotesk', 'ofl/spacegrotesk', ['SpaceGrotesk[wght].ttf']],
  ['DM Sans', 'ofl/dmsans', ['DMSans[opsz,wght].ttf']],
  ['Manrope', 'ofl/manrope', ['Manrope[wght].ttf']],
  ['Plus Jakarta Sans', 'ofl/plusjakartasans', ['PlusJakartaSans[wght].ttf']],
  ['Sora', 'ofl/sora', ['Sora[wght].ttf']],
  ['Outfit', 'ofl/outfit', ['Outfit[wght].ttf']],
  ['Lexend', 'ofl/lexend', ['Lexend[wght].ttf']],
  ['Noto Sans', 'ofl/notosans', ['NotoSans[wdth,wght].ttf']],
  // Display, condensées, affiches
  ['Bebas Neue', 'ofl/bebasneue', ['BebasNeue-Regular.ttf']],
  ['Anton', 'ofl/anton', ['Anton-Regular.ttf']],
  ['Oswald', 'ofl/oswald', ['Oswald[wght].ttf']],
  ['Archivo', 'ofl/archivo', ['Archivo[wdth,wght].ttf']],
  ['Archivo Black', 'ofl/archivoblack', ['ArchivoBlack-Regular.ttf']],
  ['Big Shoulders Display', 'ofl/bigshouldersdisplay', ['BigShouldersDisplay[wght].ttf']],
  ['Barlow Condensed', 'ofl/barlowcondensed', ['BarlowCondensed-Bold.ttf', 'BarlowCondensed-Black.ttf']],
  ['Teko', 'ofl/teko', ['Teko[wght].ttf']],
  ['Kanit', 'ofl/kanit', ['Kanit-Bold.ttf']],
  ['Unbounded', 'ofl/unbounded', ['Unbounded[wght].ttf']],
  ['Syne', 'ofl/syne', ['Syne[wght].ttf']],
  ['Bricolage Grotesque', 'ofl/bricolagegrotesque', ['BricolageGrotesque[opsz,wdth,wght].ttf']],
  ['Rubik Mono One', 'ofl/rubikmonoone', ['RubikMonoOne-Regular.ttf']],
  // Serifs éditoriales et luxe
  ['Playfair Display', 'ofl/playfairdisplay', ['PlayfairDisplay[wght].ttf', 'PlayfairDisplay-Italic[wght].ttf']],
  ['DM Serif Display', 'ofl/dmserifdisplay', ['DMSerifDisplay-Regular.ttf']],
  ['Fraunces', 'ofl/fraunces', ['Fraunces[SOFT,WONK,opsz,wght].ttf']],
  ['Instrument Serif', 'ofl/instrumentserif', ['InstrumentSerif-Regular.ttf', 'InstrumentSerif-Italic.ttf']],
  ['Cormorant Garamond', 'ofl/cormorantgaramond', ['CormorantGaramond[wght].ttf']],
  ['Bodoni Moda', 'ofl/bodonimoda', ['BodoniModa[opsz,wght].ttf']],
  ['Abril Fatface', 'ofl/abrilfatface', ['AbrilFatface-Regular.ttf']],
  // Mono, rétro, manuscrites
  ['JetBrains Mono', 'ofl/jetbrainsmono', ['JetBrainsMono[wght].ttf']],
  ['Roboto Mono', 'ofl/robotomono', ['RobotoMono[wght].ttf']],
  ['Space Mono', 'ofl/spacemono', ['SpaceMono-Regular.ttf', 'SpaceMono-Bold.ttf']],
  ['Righteous', 'ofl/righteous', ['Righteous-Regular.ttf']],
  ['Monoton', 'ofl/monoton', ['Monoton-Regular.ttf']],
  ['Press Start 2P', 'ofl/pressstart2p', ['PressStart2P-Regular.ttf']],
  ['Caveat', 'ofl/caveat', ['Caveat[wght].ttf']],
  ['Permanent Marker', 'apache/permanentmarker', ['PermanentMarker-Regular.ttf'], { license: 'Apache-2.0', licenseUrl: 'https://www.apache.org/licenses/LICENSE-2.0', licenseFile: 'LICENSE.txt' }],
];

const enc = (s) => s.replace(/\[/g, '%5B').replace(/\]/g, '%5D');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function fonts() {
  const out = [];
  for (const [family, dir, files, lic = OFL] of FONT_LIST) {
    const folder = slug(family);
    for (const f of files) {
      out.push({
        id: `font:${folder}/${f}`, group: 'fonts', kind: 'file', family,
        url: `${GF}/${enc(dir)}/${enc(f)}`, dest: `fonts/${folder}/${f}`,
        source: `google/fonts (${dir})`, author: 'voir le fichier de licence', ...lic,
      });
    }
    const licFile = lic.licenseFile || 'OFL.txt';
    out.push({
      id: `font:${folder}/${licFile}`, group: 'fonts', kind: 'file', family,
      url: `${GF}/${dir}/${licFile}`, dest: `fonts/${folder}/${licFile}`,
      source: `google/fonts (${dir})`, ...lic,
    });
  }
  return out;
}

const NPM = 'https://registry.npmjs.org';

function icons() {
  return [
    { id: 'icons:lucide', group: 'icons', kind: 'npm-extract', url: `${NPM}/lucide-static/-/lucide-static-1.89.0.tgz`, version: '1.89.0', include: ['package/icons/*.svg'], strip: 2, dest: 'icons/lucide', license: 'ISC', licenseUrl: 'https://lucide.dev/license', source: 'npm lucide-static' },
    { id: 'icons:phosphor', group: 'icons', kind: 'npm-extract', url: `${NPM}/@phosphor-icons/core/-/core-2.1.1.tgz`, version: '2.1.1', include: ['package/assets/regular/*.svg', 'package/assets/bold/*.svg', 'package/assets/fill/*.svg', 'package/assets/duotone/*.svg'], strip: 2, dest: 'icons/phosphor', license: 'MIT', licenseUrl: 'https://github.com/phosphor-icons/core/blob/main/LICENSE', source: 'npm @phosphor-icons/core' },
    { id: 'icons:tabler', group: 'icons', kind: 'npm-extract', url: `${NPM}/@tabler/icons/-/icons-3.56.0.tgz`, version: '3.56.0', include: ['package/icons/outline/*.svg', 'package/icons/filled/*.svg'], strip: 2, dest: 'icons/tabler', license: 'MIT', licenseUrl: 'https://github.com/tabler/tabler-icons/blob/main/LICENSE', source: 'npm @tabler/icons' },
    { id: 'icons:material-symbols', group: 'icons', kind: 'npm-extract', url: `${NPM}/@material-symbols/svg-400/-/svg-400-0.50.0.tgz`, version: '0.50.0', include: ['package/rounded/*.svg'], strip: 1, dest: 'icons/material-symbols', license: 'Apache-2.0', licenseUrl: 'https://www.apache.org/licenses/LICENSE-2.0', source: 'npm @material-symbols/svg-400 (style Rounded)' },
  ];
}

function emojis() {
  return [
    { id: 'emojis:twemoji-svg', group: 'emojis', kind: 'npm-extract', url: `${NPM}/@twemoji/svg/-/svg-15.0.0.tgz`, version: '15.0.0', include: ['package/*.svg'], strip: 1, dest: 'emojis/twemoji-svg', license: 'CC-BY-4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', author: 'Twitter, Inc et contributeurs (jdecked/twemoji)', attribution: 'Twemoji © Twitter, Inc and other contributors, CC-BY 4.0', source: 'npm @twemoji/svg' },
    { id: 'emojis:twemoji-license', group: 'emojis', kind: 'file', url: 'https://raw.githubusercontent.com/jdecked/twemoji/main/LICENSE-GRAPHICS', dest: 'emojis/twemoji-svg/LICENSE-GRAPHICS.txt', license: 'CC-BY-4.0', source: 'jdecked/twemoji' },
    // Emojis animés Google Noto (Lottie) : les plus populaires, liste officielle.
    { id: 'emojis:noto-animated', group: 'emojis', kind: 'noto-animated', top: 200, api: 'https://googlefonts.github.io/noto-emoji-animation/data/api.json', dest: 'emojis/noto-animated', license: 'CC-BY-4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/', author: 'Google', attribution: 'Noto Animated Emoji © Google, CC BY 4.0', source: 'googlefonts/noto-emoji-animation' },
  ];
}

const PH_TEXTURES = ['beige_wall_001', 'blue_plaster_wall', 'brown_leather', 'bi_stretch', 'anti_slip_concrete', 'asphalt_02', 'brick_4', 'terrazzo_tiles', 'american_walnut_veneer', 'corrugated_iron', 'floor_tiles_06', 'aerial_beach_01', 'aerial_rocks_02', 'book_pattern', 'container_side', 'old_mosaic_floor'];
const PH_HDRIS = ['brown_photostudio_02', 'studio_small_09', 'studio_small_08', 'the_sky_is_on_fire', 'spruit_sunrise', 'moonless_golf', 'kloofendal_48d_partly_cloudy_puresky', 'dikhololo_night', 'lilienstein'];

function polyhaven() {
  const base = { license: 'CC0-1.0', licenseUrl: 'https://polyhaven.com/license', source: 'Poly Haven (api.polyhaven.com)', author: 'Poly Haven' };
  return [
    ...PH_TEXTURES.map((id) => ({ id: `textures:${id}`, group: 'textures', kind: 'polyhaven', asset: id, maps: ['Diffuse', 'nor_gl', 'Rough'], resolution: '1k', format: 'jpg', dest: `textures/polyhaven/${id}`, ...base })),
    ...PH_HDRIS.map((id) => ({ id: `hdri:${id}`, group: 'hdri', kind: 'polyhaven', asset: id, maps: ['hdri'], resolution: '1k', format: 'hdr', dest: `textures/hdri/${id}`, ...base })),
  ];
}

function motion() {
  return [
    // Registre complet HyperFrames : 448 blocs et composants (titres, transitions, captions, shaders, 3D…).
    { id: 'motion:hyperframes-registry', group: 'motion', kind: 'git-sparse', repo: 'https://github.com/heygen-com/hyperframes.git', commit: '98aa74e74c775cf0e57eaad28a1304b8f5351f5d', path: 'registry', dest: 'templates/hyperframes', license: 'Apache-2.0 (certains éléments : MIT, OFL-1.1, voir registry-item.json)', licenseUrl: 'https://github.com/heygen-com/hyperframes/blob/main/LICENSE', author: 'HeyGen et contributeurs', source: 'github heygen-com/hyperframes/registry' },
    { id: 'motion:hyperframes-license', group: 'motion', kind: 'file', url: 'https://raw.githubusercontent.com/heygen-com/hyperframes/98aa74e74c775cf0e57eaad28a1304b8f5351f5d/LICENSE', dest: 'templates/hyperframes/LICENSE', license: 'Apache-2.0', source: 'heygen-com/hyperframes' },
    // Bibliothèques navigateur copiées en local : les compositions marchent hors ligne.
    { id: 'lib:gsap', group: 'motion', kind: 'npm-extract', url: `${NPM}/gsap/-/gsap-3.15.1.tgz`, version: '3.15.1', include: ['package/dist/*.min.js', 'package/README.md'], strip: 2, dest: 'presets/lib/gsap', license: 'GSAP Standard No-Charge License', licenseUrl: 'https://gsap.com/standard-license', note: 'Gratuit, y compris les plugins (SplitText, MorphSVG, DrawSVG…). Interdit seulement dans un outil concurrent de Webflow vendu à des tiers.', source: 'npm gsap' },
    { id: 'lib:lottie-web', group: 'motion', kind: 'npm-extract', url: `${NPM}/lottie-web/-/lottie-web-5.13.0.tgz`, version: '5.13.0', include: ['package/build/player/lottie.min.js', 'package/build/player/lottie_light.min.js'], strip: 3, dest: 'presets/lib/lottie', license: 'MIT', source: 'npm lottie-web' },
    { id: 'lib:three', group: 'motion', kind: 'npm-extract', url: `${NPM}/three/-/three-0.187.0.tgz`, version: '0.187.0', include: ['package/build/three.module.js', 'package/build/three.core.js', 'package/build/three.webgpu.js'], strip: 2, dest: 'presets/lib/three', license: 'MIT', source: 'npm three' },
  ];
}

function design() {
  return [
    { id: 'gradients:uigradients', group: 'design', kind: 'file', url: 'https://raw.githubusercontent.com/ghosh/uiGradients/master/gradients.json', dest: 'backgrounds/gradients/uigradients.json', license: 'MIT', licenseUrl: 'https://github.com/ghosh/uiGradients/blob/master/LICENSE.md', source: 'ghosh/uiGradients' },
    { id: 'gradients:uigradients-license', group: 'design', kind: 'file', url: 'https://raw.githubusercontent.com/ghosh/uiGradients/master/LICENSE.md', dest: 'backgrounds/gradients/uigradients-LICENSE.md', license: 'MIT', source: 'ghosh/uiGradients' },
  ];
}

export function manifest() {
  return [...fonts(), ...icons(), ...emojis(), ...polyhaven(), ...motion(), ...design()];
}

export const GROUPS = ['fonts', 'icons', 'emojis', 'textures', 'hdri', 'motion', 'design'];
export { FONT_LIST, slug };
