import type { Register, ThemeSetArgs } from 'claude-code'

import { BEACON_BAT } from './beacon-bat.js'
import { makeColors } from './make-colors.js'
import { SWINGING_BATMAN } from './swinging-batman.js'

// Noir night city: ink-black surfaces, a signal-yellow accent, steel-blue literals.
const { theme, problems } = makeColors({
  label: 'Gotham Night',
  only: 'dark',
  roles: { accent: '#f2c230', danger: '#c8343a', success: '#5f9e5a', warning: '#e08a2c', pro: '#7088b8' },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0a0c0f',
        'surface-1': '#111419',
        'surface-2': '#171b21',
        'surface-3': '#1c2128',
        'text-primary': '#ece8dc',
        'text-secondary': '#bab5a7',
        'text-muted': '#918c80',
      },
    },
  },
})

// Each load rolls its own timings, so flocks and swings arrive at odd, unrepeating
// moments. Long cycles with only a short visible stretch read as "every so often".
const rand = (min: number, max: number) => min + Math.random() * (max - min)
const r1 = (n: number) => Math.round(n * 10) / 10

// One bat, wings flapping, centered on 0,0, about 34 units across.
const WING = 'M0 0C-4-5-10-8-17-6C-14-4-14-1-13 2C-11 0-8 0-7 3C-5 1-3 1 0 2Z'
const bat = (x: number, y: number, size: number, flap: number) =>
  `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(size)})">` +
  `<g class="flap" style="animation-duration:${flap}s">` +
  `<path d="${WING}"/><path d="${WING}" transform="scale(-1 1)"/></g>` +
  `<ellipse rx="2.2" ry="4" cy="1"/></g>`

// Flocks of one to five bats cross the sky high up, in either direction.
function flocks(count: number) {
  let css = ''
  let svg = ''

  for (let i = 0; i < count; i++) {
    const cycle = r1(rand(28, 95))
    const cross = rand(8, 14)
    const end = r1((cross / cycle) * 100)
    const leftToRight = Math.random() < 0.5
    const [x0, x1] = leftToRight ? [-120, 1720] : [1720, -120]
    const y = rand(70, 380)
    const wave = rand(15, 45)
    const steps = [0, 0.25, 0.5, 0.75, 1]
      .map((t, k) => {
        const dy = k % 2 === 0 ? 0 : k === 1 ? -wave : wave
        return `${r1(end * t)}%{transform:translate(${r1(x0 + (x1 - x0) * t)}px,${r1(y + dy)}px);opacity:1}`
      })
      .join('')

    css += `@keyframes fly${i}{${steps}${r1(end + 0.1)}%,100%{transform:translate(${x1}px,${r1(y)}px);opacity:0}}`
    css += `.f${i}{animation:fly${i} ${cycle}s linear ${r1(-rand(0, cycle))}s infinite}`

    const size = rand(1.1, 1.8)
    const bats = Array.from({ length: 1 + Math.floor(rand(0, 5)) }, () =>
      bat(rand(-50, 50), rand(-25, 25), size * rand(0.8, 1.1), r1(rand(0.38, 0.5))),
    ).join('')

    svg += `<g class="f${i}" opacity="0"><g transform="scale(${leftToRight ? 1 : -1} 1)">${bats}</g></g>`
  }

  return { css, svg }
}

// The figure grips a grapple launcher at the lower end of a braided steel
// cable: a dark sheath, a steel core, a faint twist and one lit edge.
const L = 600
const C = L - 15
const CABLE =
  `<line x1="0" y1="0" x2="0" y2="${C}" stroke="#050608" stroke-width="4"/>` +
  `<line x1="0" y1="0" x2="0" y2="${C}" stroke="#4d555f" stroke-width="2.4"/>` +
  `<line x1="0" y1="0" x2="0" y2="${C}" stroke="#9aa2ad" stroke-width="2.4" stroke-dasharray="1.2 2" opacity=".3"/>` +
  `<line x1="-.7" y1="0" x2="-.7" y2="${C}" stroke="#d8dee5" stroke-width=".6" opacity=".6"/>`
const LAUNCHER =
  `<rect x="-2.6" y="-15.5" width="5.2" height="2.4" rx=".6" fill="#2a3038"/>` +
  `<rect x="-2.1" y="-13.4" width="4.2" height="10" rx="1" fill="#14171c" stroke="#3d444e" stroke-width=".5"/>` +
  `<line x1="-1.2" y1="-12.6" x2="-1.2" y2="-4.4" stroke="#6c7480" stroke-width=".5"/>` +
  `<path d="M-1.8 -3.6 h3.6 l.8 4.6 h-3.4 z" fill="#0b0d10"/>`
const FIGURE =
  CABLE +
  `<g transform="translate(0 ${L})" fill="#030405">${SWINGING_BATMAN}${LAUNCHER}</g>`

// Two rigs, one each side, swinging in from off screen and letting go mid-arc.
function swings() {
  let css = ''
  let svg = ''
  const rigs = [
    { anchor: [1420, -90], from: -58, to: 42 },
    { anchor: [180, -90], from: 58, to: -42 },
  ] as const

  // Both sides share one cycle and take turns, half a cycle apart. A swing lasts
  // 4.5 seconds and half a cycle is at least 5, so the two never overlap: one
  // comes by every 5 to 6.5 seconds, alternating sides.
  const cycle = r1(rand(10, 13))
  const swing = 4.5
  const end = r1((swing / cycle) * 100)
  const start = rand(0, cycle)

  rigs.forEach((rig, i) => {
    const delay = r1(-((start + (i * cycle) / 2) % cycle))

    css +=
      `@keyframes swing${i}{0%{transform:rotate(${rig.from}deg);opacity:1}` +
      `${end}%{transform:rotate(${rig.to}deg);opacity:1}${r1(end + 0.4)}%,100%{transform:rotate(${rig.to}deg);opacity:0}}` +
      `.s${i}{transform-box:view-box;transform-origin:${rig.anchor[0]}px ${rig.anchor[1]}px;` +
      `animation:swing${i} ${cycle}s cubic-bezier(.45,0,.4,1) ${delay}s infinite}`

    const facing = rig.to < rig.from ? 1 : -1
    svg +=
      `<g class="${i === 0 ? 'right' : 'left'}"><g class="s${i}" opacity="0"><g transform="translate(${rig.anchor[0]} ${rig.anchor[1]}) scale(${facing} 1)">` +
      `${FIGURE}</g></g></g>`
  })

  return { css, svg }
}

const BATS = flocks(5)
const SWINGS = swings()

// Searchlights sweep a low cloud deck over a dark skyline. The beams meet the
// clouds in the top right, away from the words; the skyline stays dim at the foot.
const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>
.flap { animation: flap 0.45s ease-in-out infinite alternate; }
@keyframes flap { from { transform: scaleY(1); } to { transform: scaleY(-0.35); } }
${BATS.css}
${SWINGS.css}
.beam { transform-box: view-box; animation: sweep 26s ease-in-out infinite alternate; }
.beam2 { animation-duration: 34s; animation-delay: -12s; }
.drift { animation: drift 90s linear infinite alternate; }
.drift2 { animation: drift 120s linear infinite alternate-reverse; }
.glow { animation: breathe 9s ease-in-out infinite alternate; }
.win { animation: blink 14s ease-in-out infinite alternate; }
.w2 { animation-delay: -4s; animation-duration: 19s; }
.w3 { animation-delay: -9s; animation-duration: 23s; }
@keyframes sweep { from { transform: rotate(-9deg); } to { transform: rotate(7deg); } }
@keyframes drift { from { transform: translateX(-60px); } to { transform: translateX(60px); } }
@keyframes breathe { from { opacity: 0.55; } to { opacity: 0.85; } }
@keyframes blink { 0% { opacity: 0.9; } 45% { opacity: 0.9; } 55% { opacity: 0.15; } 100% { opacity: 0.15; } }
.right, .left { transform-box: view-box; }
.beacon { transform-origin: 1240px 190px; }
@media (max-aspect-ratio: 7/5) { .right { transform: translateX(-50px); } .left { transform: translateX(-40px); } .beacon { transform: translateX(-150px); } }
@media (max-aspect-ratio: 6/5) { .right { transform: translateX(-150px); } .left { transform: translateX(60px); } .beacon { transform: translateX(-250px) scale(0.9); } }
@media (max-aspect-ratio: 1/1) { .right { transform: translateX(-250px); } .left { transform: translateX(160px); } .beacon { transform: translateX(-350px) scale(0.8); } }
@media (max-aspect-ratio: 4/5) { .right { transform: translateX(-350px); } .left { transform: translateX(260px); } .beacon { transform: translateX(-450px) scale(0.7); } }
@media (max-aspect-ratio: 3/5) { .right { transform: translateX(-450px); } .left { transform: translateX(360px); } .beacon { transform: translateX(-550px) scale(0.6); } }
</style>
<defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#121821"/>
<stop offset="0.55" stop-color="#0b0e13"/>
<stop offset="1" stop-color="#07080a"/>
</linearGradient>
<linearGradient id="ray" x1="0" y1="1" x2="0" y2="0">
<stop offset="0" stop-color="#f7e3a0" stop-opacity="0.22"/>
<stop offset="0.7" stop-color="#f2d27a" stop-opacity="0.07"/>
<stop offset="1" stop-color="#f2d27a" stop-opacity="0"/>
</linearGradient>
<radialGradient id="spot" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="#f6dc8a" stop-opacity="0.32"/>
<stop offset="0.45" stop-color="#e9c868" stop-opacity="0.12"/>
<stop offset="1" stop-color="#e9c868" stop-opacity="0"/>
</radialGradient>
<radialGradient id="cloud" cx="0.5" cy="0.5" r="0.5">
<stop offset="0" stop-color="#2a313c" stop-opacity="0.55"/>
<stop offset="1" stop-color="#2a313c" stop-opacity="0"/>
</radialGradient>
<radialGradient id="haze" cx="0.5" cy="1" r="0.7">
<stop offset="0" stop-color="#3a2f1a" stop-opacity="0.35"/>
<stop offset="1" stop-color="#3a2f1a" stop-opacity="0"/>
</radialGradient>
</defs>
<!-- sky -->
<rect width="1600" height="1000" fill="url(#sky)"/>
<rect y="500" width="1600" height="500" fill="url(#haze)"/>
<!-- cloud deck -->
<g class="drift">
<ellipse cx="300" cy="140" rx="420" ry="90" fill="url(#cloud)"/>
<ellipse cx="1000" cy="110" rx="520" ry="100" fill="url(#cloud)"/>
<ellipse cx="1500" cy="200" rx="380" ry="80" fill="url(#cloud)"/>
</g>
<g class="drift2">
<ellipse cx="650" cy="250" rx="460" ry="70" fill="url(#cloud)"/>
<ellipse cx="1300" cy="290" rx="420" ry="75" fill="url(#cloud)"/>
</g>
<!-- where the light meets the clouds -->
<g class="right beacon">
<ellipse class="glow" cx="1240" cy="190" rx="230" ry="120" fill="url(#spot)" opacity="0.7"/>
<ellipse cx="1240" cy="190" rx="118" ry="78" fill="#f3d98a" opacity="0.14"/>
${BEACON_BAT}
</g>
<!-- bats -->
<g fill="#040506">${BATS.svg}</g>
<!-- searchlights -->
<g class="right"><g class="beam" style="transform-origin: 1180px 860px">
<polygon points="1172,860 1188,860 1360,80 1100,80" fill="url(#ray)"/>
</g></g>
<g class="left"><g class="beam beam2" style="transform-origin: 340px 880px" opacity="0.6">
<polygon points="333,880 347,880 470,120 260,120" fill="url(#ray)"/>
</g></g>
<!-- the swinging figure -->
${SWINGS.svg}
<!-- skyline -->
<path fill="#050607" d="M0 1000V860h60v-40h50v60h40V800h30v-30h20v30h30v120h50V830h70v-60h20v-40h10v40h20v60h40v130h40V870h60v-90h30v-50h40v50h30v150h50V840h50v-30h80v60h40V760h20v-50h10v50h20v250h40V850h70v40h40V800h50v-70h30v-30h30v30h20v100h60v80h40V870h50v-40h60v100h40V780h30v-60h10v-40h10v40h10v60h30v200h40V860h70v-40h40v180h40V840h60v160z"/>
<!-- lit windows -->
<g fill="#e8c76a">
<rect class="win" x="196" y="820" width="4" height="6" opacity="0.9"/>
<rect class="win w2" x="210" y="850" width="4" height="6" opacity="0.15"/>
<rect class="win w3" x="430" y="800" width="4" height="6" opacity="0.9"/>
<rect class="win" x="700" y="790" width="4" height="6" opacity="0.15"/>
<rect class="win w2" x="712" y="830" width="4" height="6" opacity="0.9"/>
<rect class="win w3" x="1010" y="760" width="4" height="6" opacity="0.9"/>
<rect class="win" x="1022" y="800" width="4" height="6" opacity="0.15"/>
<rect class="win w2" x="1290" y="740" width="4" height="6" opacity="0.9"/>
<rect class="win w3" x="1302" y="790" width="4" height="6" opacity="0.15"/>
<rect class="win" x="1480" y="880" width="4" height="6" opacity="0.9"/>
</g>
</svg>`

const ROW = { radius: 4, paddingX: 14, paddingY: 10 } as const

const LOOK: ThemeSetArgs = {
  colors: theme,
  overrideColorScheme: 'dark',
  backdrop: { scene: 'night-city', glass: { blur: 18, tint: '#0a0c0f', opacity: 0.72 } },
  style: {
    Heading: { color: '#f2c230', fontWeight: 'semibold', letterSpacing: 0.5 },
    UserMessage: { ...ROW, backgroundColor: '#1a1e24', color: '#ece8dc', borderColor: '#f2c23066', borderWidth: 1 },
    AssistantMessage: { ...ROW, backgroundColor: '#0f1216', color: '#ece8dc' },
    ToolUse: { color: '#bab5a7', backgroundColor: '#14171c', radius: 4, paddingX: 8 },
  },
  sound: {
    // Distant rain over a low city hum.
    ambience: {
      layers: [
        { wave: 'pink', drone: true, gain: 0.14, filter: { type: 'lowpass', hz: 1800 } },
        { wave: 'crackle', scatter: 3, gain: 0.05, release: 0.2 },
        { wave: 'sine', notes: ['A1'], drone: true, gain: 0.05 },
      ],
      reverb: 0.3,
    },
    cues: {
      done: { layers: [{ wave: 'sine', notes: ['E4', 'B4'], step: 0.12, gain: 0.25, release: 1 }] },
    },
  },
}

// Your own music, looped under the session: the file the "Music file" setting
// names. $.fs.read answers at most 4 MiB, so the track is read in pieces whose
// length is a multiple of 3, which keeps the base64 pieces joinable.
const MIME: Record<string, string> = {
  mp3: 'audio/mpeg',
  m4a: 'audio/mp4',
  aac: 'audio/aac',
  wav: 'audio/wav',
  aiff: 'audio/aiff',
  flac: 'audio/flac',
}
const GAIN: Record<string, number> = { quiet: 0.3, normal: 0.6, loud: 1 }
const PIECE = 3 * 1024 * 1024

// Every open session runs this mod, but only one should play the music. They
// share a lock file naming the player and when it last checked in; a session
// plays once the lock has named it for a whole beat, and takes over when the
// player closes or stops checking in.
const BEAT = 4000
const STALE = 3 * BEAT
const me = Math.random().toString(36).slice(2)

let music: { cancel: () => void; release: () => Promise<void> } | undefined

export const register: Register = (on, options) => {
  const track = typeof options.music === 'string' ? options.music.trim() : ''
  const gain = GAIN[String(options.musicVolume)] ?? GAIN.normal

  on('session.start', async ($, e, next) => {
    music?.cancel()
    music = undefined

    if (track !== '') {
      const home = (await $.env.get('HOME')) ?? ''
      const path = track.startsWith('~/') ? home + track.slice(1) : track
      const lock = `${home}/.claude/gotham-night/music.lock`
      const mime = MIME[path.split('.').pop()?.toLowerCase() ?? '']
      let playing: AbortController | undefined

      const play = async (signal: AbortSignal) => {
        if (mime === undefined) {
          throw new Error(`can't play ${path}: use an ${Object.keys(MIME).join(', ')} file`)
        }

        const { size } = await $.fs.stat(path)
        let base64 = ''

        for (let offset = 0; offset < size && !signal.aborted; offset += PIECE) {
          base64 += (await $.fs.read(path, { as: 'bytes', offset, length: PIECE })).base64
        }

        if (!signal.aborted) {
          await $.audio.play({ base64, mime }, { shouldLoop: true, gain, signal })
        }
      }

      const beat = async () => {
        const [owner = '', at = '0'] = (await $.fs.read(lock).catch(() => '')).split(' ')

        if (owner === me || owner === '' || Date.now() - Number(at) > STALE) {
          await $.fs.write(lock, `${me} ${Date.now()}`)

          if (owner === me && playing === undefined) {
            const stop = new AbortController()
            playing = stop
            play(stop.signal).catch(error => {
              $.ui.log(`gotham-night: music: ${String(error)}`)
              timer.cancel()
            })
          }
        } else {
          playing?.abort()
          playing = undefined
        }
      }

      const timer = $.clock.every(BEAT, beat)
      void beat()

      music = {
        cancel: () => {
          timer.cancel()
          playing?.abort()
          playing = undefined
        },
        release: async () => {
          const [owner] = (await $.fs.read(lock).catch(() => '')).split(' ')

          if (owner === me) {
            await $.fs.write(lock, '')
          }
        },
      }
    }

    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }

    let set

    try {
      set = await $.theme.set(LOOK)
    } catch (error) {
      // An older build may refuse `sound` or `style`: fall back to colors and scene.
      $.ui.log(String(error))
      const { sound: _sound, style: _style, ...plain } = LOOK
      set = await $.theme.set(plain)
    }

    if (!set.isDrawn) {
      $.ui.log(`gotham-night: theme waiting for a client (${set.reason})`)
    }

    return next(e)
  })

  on('session.end', async ($, e, next) => {
    const ending = music
    music = undefined
    ending?.cancel()
    await ending?.release().catch(() => undefined)
    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const { Svg } = $.ui.resolve(e)

    return <Svg source={SCENE} alt="Batman swings over a dark city skyline under the Bat-Signal" />
  })
}
