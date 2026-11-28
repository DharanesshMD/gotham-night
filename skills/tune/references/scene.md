# gotham-night scene reference

## Contents

- Coordinates
- Layers, back to front
- Swings
- Bats
- Narrow windows
- Colors
- Checking a change visually

## Coordinates

The backdrop is one SVG with `viewBox="0 0 1600 1000"` and
`preserveAspectRatio="xMidYMid slice"`. It always fills the window and crops whatever
doesn't fit.

For a window with aspect ratio `a` (width ÷ height):

- When `a` ≥ 1.6, the full width shows and some height is cropped.
- When `a` < 1.6, the full height shows, and x is visible from `800 − 500a` to
  `800 + 500a`. At half width (a ≈ 0.9) that is about x 350 to 1250.

Anything placed near x 0–300 or 1300–1600 disappears in narrow windows unless the
narrow-window rules move it.

Timings are random each time the mod loads, through `rand` and `r1`. That's why two
sessions never swing in sync.

## Layers, back to front

1. Sky gradient, and the warm haze at the bottom.
2. The cloud deck: two drifting groups, `.drift` and `.drift2`.
3. The beacon: `<g class="right beacon">`, centered at 1240,190. It holds the glow
   ellipses and `BEACON_BAT`.
4. Bat flocks: `BATS.svg`.
5. Searchlight beams: the right beam pivots at 1180,860 and the left at 340,880.
   They rotate between −9° and 7°.
6. The swinging figures: `SWINGS.svg`.
7. The skyline path, and the blinking windows (`.win`, `.w2`, `.w3`).

## Swings

- Each rig is a group rotated about its `anchor`, which sits above the top edge
  (y = −90), so the cable comes in from off screen. `FIGURE` is the cable running
  from 0,0 down to 0,`L`, then the figure plus `LAUNCHER`, translated to 0,`L`. The
  fist is at the cable's lower end.
- Both rigs share one `cycle`. Their delays are half a cycle apart. A swing lasts
  `swing` seconds and is then hidden for the rest of its cycle.
- **No overlap rule:** `swing` must stay below `cycle / 2`, using the smallest value
  `rand` can give `cycle`. Today that's 4.5 < 10 / 2. If you make swings more
  frequent, lower `cycle`'s range and `swing` together.
- `facing` mirrors the figure so it faces the direction it swings.
- The keyframes ease with `cubic-bezier(.45,0,.4,1)`: slow at both ends, fast at the
  bottom of the arc.

## Bats

`flocks(n)` makes `n` independent flocks. Each flock gets:

- its own `cycle` of 28–95 s;
- a crossing time (`cross`) of 8–14 s;
- a direction and a height `y` of 70–380;
- one to five bats.

Each bat flaps its wings with the `.flap` animation. More flocks means more frequent
bats. A smaller `cycle` range does the same.

## Narrow windows

Three wrapper classes move whole parts of the scene as the window narrows:

- `.right` moves the right beam and the right rig;
- `.left` moves the left beam and the left rig;
- `.beacon` moves the beacon, and also scales it down.

There are five `@media (max-aspect-ratio …)` bands: 7/5, 6/5, 1/1, 4/5 and 3/5. They
work out the scene's own box, not the screen's. For each band, step `S` grows by 100:

| Wrapper | Shift |
| --- | --- |
| `.right` | `translateX(100 − S)` |
| `.left` | `translateX(S − 190)` |
| `.beacon` | `translateX(−S)`, scaled down 0.1 per band, from 1 to 0.6 |

The `.right, .left` rule sets `transform-box: view-box`, so the pixel values are
scene units. A new element that belongs to one side goes inside that side's
wrapper.

## Colors

- `makeColors` builds the full app palette from the `roles` and the dark gray
  `anchors`. It returns `problems`. A problem that starts with "Desktop won't paint"
  means the desktop app would reject the colors. It shows up as a toast, so fix it
  rather than ship it.
- The accent (`#f2c230`, signal yellow) also colors buttons, links and the
  usage-limit bars. Those bars can't be recolored separately. The only way to change
  them is to change or drop the accent.
- Keep text-to-surface contrast readable. `text-muted` on `surface-0` is the tightest
  pair.

## Checking a change visually

To see a change without reloading the app:

1. Build the scene from a scratch copy of `register.tsx` with `const SCENE` changed to
   `export const SCENE`. Use `scripts/check.sh` as the model.
2. Write it to an `.svg` file.
3. Render it with `qlmanage -t -s 1000 -o <dir> <file>.svg` on macOS, or open it in a
   browser.

To check one part closely, such as the cable, put the piece on a small canvas with
its own viewBox around it. Check it at real size as well as zoomed in. A detail that
looks right zoomed in can vanish at 1:1.
