# Make your own spell

> **Advanced.** You do not need this page to run the spell system. To change an existing spell's numbers (damage,
> mana, cooldown ...) use the in-game editor instead: [how](https://rklgaming.github.io/spellsystem/#how-stronger).
> This page is for making a brand-new spell.

Every RKL spell is a small resource with the same files. Only `shared/config.lua` is different. The engine
(`rklspellcore`) draws the spell on every nearby player, plays the animation and sounds, and checks every hit on the
server. Your config picks an **archetype** (how the spell behaves) and an **element** (its particles, props, colours,
sounds and status effect).

[Back to the guide](https://rklgaming.github.io/spellsystem/#making) ·
[Spells from other scripts](external-spells.md)

## Contents

- [What a spell resource is](#what-a-spell-resource-is)
- [The quick way: copy a spell](#the-quick-way-copy-a-spell)
- [Config.Spell reference](#configspell-reference)
- [Beats: your own timeline on top of any archetype](#beats-your-own-timeline-on-top-of-any-archetype)
- [Archetype options](#archetype-options)
- [House rules](#house-rules)

## What a spell resource is

```
[spells]/[ball]/rklfireball/
    fxmanifest.lua        name, version, dependencies { 'rklspellcore' }
    shared/config.lua     THE SPELL: Config.Spell = { ... }
    client/client.lua     the same in every spell (do not edit)
    server/server.lua     the same in every spell (do not edit)
    html/fireball.png     its icon
    readme.md
    stream/models/*.ydr   the props this spell uses: its element's stage props + every model named in its config
    stream/anims/*.ycd    the animations its config names
    data/                 only spells with data files (a transform's peds.meta)
```

Every spell streams its OWN props and animations. `rklspellcore` only holds what all spells share: the prop
definitions (`stream/kit/sr_sp.ytyp`), the particles and the grimoire. Never put models or animations into
`rklspellcore/stream`: they belong in the spell's own `stream/` folder.

## The quick way: copy a spell

1. Pick the existing spell closest to what you want, best with the SAME element and archetype (its `stream/` already
   holds the right props and animation), and copy its folder into a new group, e.g. `[spells]/[ball]/rkliceball` to
   `[spells]/[custom]/rklfrostball`. Resource names: lower case, no spaces.
2. `fxmanifest.lua`: change `name 'rklfrostball'` and the `description`.
3. `shared/config.lua`, at least:

   ```lua
   Config.Spell = {
       id = 'frost_ball',                  -- UNIQUE spell id (the grimoire uses exactly this id)
       label = 'Frost Ball',
       description = 'A ball of frost that grows as it flies and bursts into ice.',
       element = 'ice',                    -- see the element list below
       type = 'projectile',                -- the archetype, see below
       category = 'Ball',                  -- tab in the /spelltest menu
       events = { 'rklfrostball:start' },  -- '<resource>:start'
       command = false,
       oxItem = false,
       damage = { base = 50, max = 200, radius = 3.5, range = 60.0, status = 'chill', knockback = 4.0, ragdoll = 0.2, life = 8000 },
       cast = { ... },                     -- keep the copied block, tune later
       projectile = { ... },               -- the archetype's own block (keep the copied one, tune later)
   }
   ```

4. Replace the icon in `html/` with your own PNG.
5. Leave `client/client.lua` and `server/server.lua` exactly as they are. If you changed the element, the archetype, a
   model or an animation, the spell's `stream/models` and `stream/anims` must hold every `.ydr` / `.ycd` the new
   config uses. Copy the missing files from a spell that has them (for `element = 'ice'`, from any ice spell's
   `stream/models`; for an animation, from a spell whose `cast.anim` uses it) and delete the ones the spell no longer
   uses. A prop or clip that is not streamed is simply not shown. Your own new models and animations go in the same
   folders.
6. In the server console: `refresh`, then `ensure rklfrostball` (an `ensure [spells]` line starts it on the next
   restart too).
7. In game (admin): `/spelltest rklfrostball` casts it at once; `/spelltest` alone opens the test menu.
8. Add it to the grimoire: `/arcana` > Spells > New spell > Spell resource **rklfrostball** (Cast through: **RKL
   spell**); the start event fills in as `rklfrostball:start`. The grimoire's spell id MUST equal `Config.Spell.id`
   (the server matches the cast by it). The Architect takes that id by itself when no other spell has it yet; if one
   does, the new spell gets an id made from its name and a toast warns that the ids differ (rename or remove the other
   spell, or add yours by file: `via = 'rkl'` in `external_spells.lua`). Set mana, cooldown, cast lock, damage, range,
   radius and ranks, save, then make it learnable (skill tree, tome, shop, altar or `arcana_give`).

`damage.max` (and `maxRadius`, `maxRange`) are hard caps on the server: whatever a client sends, a hit never goes over
them. Keep them a bit above your highest rank's numbers.

## Config.Spell reference

**Elements:** `fire`, `water`, `ice`, `earth`, `rock`, `electric`, `light`, `dark`, `blood`, `storm`, `siren`, `void`,
`arcane`, `beast`.

**Archetypes** (`type`): `projectile`, `blast`, `cone`, `nova`, `column`, `strike`, `beam`, `pull`, `drain`,
`eruption`, `swarm`, `blades`, `buff`, `dash`, `combo`, `summon`, `transform`, `trap`, `wall`, `flight`, `portal`,
`heal`. Each one's options are listed [below](#archetype-options).

### `damage`

| field | meaning |
|---|---|
| `base` | damage when the caller sends none |
| `max` | hard cap per hit (server) |
| `radius`, `range` | metres; `maxRadius`, `maxRange` = server caps |
| `hits` | times one victim can be hit by one cast |
| `tick` | ms between those hits |
| `life` | ms the cast may report hits |
| `status` | `burn` `bleed` `chill` `freeze` `soak` `shock` `stagger` `blind` `daze` |
| `knockback` | push strength |
| `ragdoll` | 0..1 chance to ragdoll |
| `pull` | drag toward the point |
| `heal` | `{ perVictim, max }`: the caster heals from the hits (drain spells) |
| `tagScale` | `{ [tag] = share }`: some archetypes hit with tags (`bolt`, `bite`, `build`, `slam` ...); scale their damage |
| `reach` | extra metres around the caster that hits are accepted from (summons that bite far from the cast point) |

### `cast`

| field | meaning |
|---|---|
| `anim` | `{ dict, clip, throwAt, startAt, fallback = { dict, clip } }`: the caster's clip; `throwAt` (s) = the release moment inside the clip, `startAt` (s) = where the clip starts |
| `release` | ms of the cast bar when the clip has no `throwAt` |
| `after` | ms the clip keeps playing after the release |
| `canMove` | the caster may walk while charging |
| `from` | where the spell leaves: `right_hand`, `left_hand`, `hands`, `chest`, `head`, `mouth`, `feet`, `wand` |
| `aim` | `'self'` = no marker, centred on the caster |
| `aimMode` | `'free'` or `'ground'` for this spell (overrides `Config.Aim.Free.Mode`) |
| `marker` | `false` = camera aim instead of the marker, or `{ radius, chevrons, color, path = false }` |
| `hands` / `charge` | `false` = no hand glow / no charge glow |
| `faceCamera` | the caster keeps turning to the camera while casting (breaths) |
| `circle` | a casting circle under the caster while charging |
| `hold` | the projectile prop grows in the palm while charging |
| `gate` | a standing spell circle in front of the caster (`cast.from = 'gate'`) |
| `wand` | the caster holds a wand; `tip` = the charge at its tip |

## Beats: your own timeline on top of any archetype

`Config.Spell.beats` lays props and particles on top of the archetype, on a timeline every nearby player sees. The
cast stays alive until the last beat is done.

```lua
Config.Spell.beats = {
    { at = 0,    kind = 'circle', r = 3.0 },
    { at = 300,  kind = 'climb', every = 400, till = 2000, r0 = 1.4, r1 = 0.6, height = 2.2 },
    { at = 2400, kind = 'dome', radius = 4.0 },
    { at = 2400, kind = 'shake', name = 'LARGE_EXPLOSION_SHAKE', amount = 0.6 },
}
```

Every beat takes `at` (ms from the start; the release of a charged spell, the start of a combo / dash / transform),
optional `every` + `till` (repeat it), `anchor` (`feet`, `body`, `chest`, `head`, `mouth`, `front`, `target`),
`ahead` (m in front of the anchor) and `lift` (m up). Kinds:

| kind | fields | what it draws |
|---|---|---|
| `fx` | role, scale | a one-shot particle (`'boom'`, `'blood.burst'` ...) |
| `loop` | role, ms, scale | a looped particle for ms |
| `circle` | model, r, growMs, holdMs, fadeMs, spin, accel, flare | a sigil on the floor that grows, spins faster, then flares out |
| `sigil` | r0, r1, ms, model, turn | a quick sigil flash |
| `ring` | r0, r1, ms, normal (`up` / `forward`), model, spin, ease, delay | one ring |
| `rings` | count, gap, every, r0, r1, ms, model | standing shock rings racing out along the aim |
| `implode` | radius, ms, n | rings closing in on the anchor |
| `climb` | r0, r1, height, ms, model, spin | a ring climbing round the body while it tightens |
| `gather` | from, to, ms, every, points, role, scale, turns | particles spiralling in |
| `pillar` | height, width, ms, model, riseMs, sinkMs | a column of light |
| `dome` | radius, model, growMs, holdMs, fadeMs | an energy dome |
| `crown` | radius, count, height, width, spike, lean, ms, stagger | spikes breaking out in a ring |
| `shards` | radius, count, model, scale, ms, height | rocks thrown out |
| `moon` | model, scale, back, z, growMs, holdMs, fadeMs, spin | a prop hanging behind / over the caster |
| `runners` | model, count, length, ms, spread, scale, hop, stagger, land | spirit beasts leaping out along the aim |
| `shake` | name, amount, amountTo, radius | camera shake |
| `sound` | key, volume | a sound of the spell or its element |
| `hit` | radius, tag | hits round the anchor (inside the spell's hit budget) |

## Archetype options

The block named after the archetype (`Config.Spell.projectile = { ... }`, `Config.Spell.blast = { ... }` ...) tunes it.
Everything is optional: the values shown are the defaults. A "role" is one of the element's particle roles (`boom`,
`burst`, `ring`, `spark`, `trail`, `orb`, `aura`, `stream` ...); `'element.role'` borrows another element's.

### `beam`

A ray races from the hand to the point, built segment by segment, stops on the first body or wall; the impact bursts and spears of light shoot out. Example: Oblivion Ray.

```lua
Config.Spell.beam = {
  speed = 90.0,          metres per second of the beam's front
  segLength = 1.4,       metres between two segments (= the segment model's length: they tile end to end)
  segModel = false,      model of one segment, +Y along the beam (false = particles only); segScale = 1.0
  segFx = 'spark',       one-shot role on every segment
  front = 'orb',         looped role riding the front
  width = 1.0,           hit radius around the front
  hold = 500,            ms the finished beam stays before it fades
  impact = { 'boom' }, impactScale = 1.0,
  spears = 12, spearLength = 6.0, spearFx = 'spark',   rays of particles racing out along the ground at the impact
  shake = 'MEDIUM_EXPLOSION_SHAKE', shakeAmount = 0.4
  rings = false,         { every = 2.5, from = 0.25, to = 1.1, ms = 420, spin = 220 } the element's ring opens
                         round the ray every `every` metres as it is built (metres)
  frontModel = false, frontScale = 1.0,   a prop riding the front of the ray
  stage = false,         the impact staged from props: { dome = {...}, sigil = {...}, crown = {...}, wave = {...} }
}
```

### `blades`

Conjured swords. `mode = 'orbit'` circles the caster and cuts what the blades pass; `mode = 'volley'` fans them out behind the caster and fires them one after another. Examples: Sword Circle, Sword Dance.

```lua
Config.Spell.blades = {
  mode = 'orbit',
  model = 'vampire_sword', modelScale = 1.0,     the sword model; fallback = sr_sp_light_sword
  fallback = 'sr_sp_light_sword', fallbackScale = 0.35,
  axis = 'z', fallbackAxis = 'y',   the blade axis of each model (vampire_sword: +Z from the hilt, 1.05 m;
                                    sr_sp_light_sword: +Y toward the tip at its origin, 3.0 m)
  fx = 'trail',              looped role on every blade
  count = 5,
  -- orbit
  radius = 2.2, height = 1.2, ms = 3000, turnSpeed = 5.0 (rad/s), cut = 1.8 (hit radius around a blade), cutEvery = 120,
  -- volley
  fanRadius = 1.5, fanDeg = 170.0, behind = 0.85, fanHeight = 0.95, spawnEvery = 70, hold = 800,
  fireEvery = 140, windup = 120, pullBack = 0.4, speed = 45.0, spin = 900.0, spread = 0.35, stick = 1200,
  impact = 'burst',
}
```

### `blast`

A staged detonation at the marker, nothing flies: the sigil swells and rings close in (the gathering), then a dome, spire, crown of spikes, rings and shards burst out, then a second wave. Damage lands once, at the detonation. Examples: the [blast] group.

```lua
Config.Spell.blast = {
  delay = 400,                 ms after the cast lands before the detonation (the gathering)
  gather = 'gather', gatherCount = 10, gatherScale = 1.0,   sparks racing into the point during the delay
  gatherMode = nil,            'rise' = the sparks are thrown UP off the swelling sigil's rim instead (no funnel)
  implode = 3,                 rings closing in on the point during the delay (0 = none)
  sigil = true, sigilScale = 0.9, sigilFlash = 1.3, sigilFade = 520,   the sigil under the point: grows during the
                               gathering (to sigilScale x radius), flares to sigilFlash x radius, fades over sigilFade ms
  dome = { share = 1.0, growMs = 200, holdMs = 300, fadeMs = 220 },    the energy dome (false = none)
  ring = true, ringShare = 1.5, ringMs = 280,   the ring racing out flat to ringShare x radius
  ring2 = true,                a second ring standing at the point, its face toward the caster
  core = { 'blast' }, coreScale = 1.0, coreUp = 1.6,   one-shot roles at the point; coreUp = a second, smaller burst
                               this high (x rs) over the first a moment later (0 = none)
  shock = 'shock', shockScale = 1.0,       the flat ground shockwave role (false = none)
  debris = 'debris', debrisCount = 12, debrisScale = 1.0,   bursts around the rim (0.35 .. 0.95 x radius)
  pillar = { ms = 850, scale = 1.4, height = 6.5, width = 1.4, model = <spire> },   the pillar effect (scale) + the
                               element's spire model shooting up (height / width in metres; model = false: effect only)
  crown = { count = 8, height = 2.6, width = 0.8, share = 0.72, lean = 20, ms = 1100 },   the spikes round the rim
  shards = { model =, count = 6, scale = 0.4, tumble = true, ms = 800 },   models thrown out in arcs
  wave = { delay = 380, share = 1.3, bursts = 8, role = 'burst', scale = 1.2 },   the second wave (false = none)
  zone = false,                { role = 'ground', ms = 3000, tick = 700, scale = 1.0 } a patch that keeps hurting
  up = 0.35,                   detonation height above the ground
  shake = 'LARGE_EXPLOSION_SHAKE', shakeAmount = 1.0, shakeRadius = 16.0, flash = 'ExplosionJosh3',
}
```

### `buff`

The caster is empowered for a while (speed, after-images, invisibility, invincibility, super jump, no fall damage). No damage by itself (except a jump slam). Examples: Blood Rush, Super Speed, Invisibility, Smoke Transform, Super Jump.

```lua
Config.Spell.buff = {
  ms = 6000,                 how long it lasts (the server owns this number, not the caller)
  move = 1.9,                move rate (SetPedMoveRateOverride) while it lasts (1.0 = normal)
  sprint = 1.49,             sprint multiplier (GTA caps it at 1.49; 1.0 = normal)
  trail = 'burst', trailEvery = 90, trailScale = 0.7,       puffs at the feet while moving (false = none)
  ghosts = true, ghostEvery = 130, ghostLife = 380, ghostAlpha = 130, maxGhosts = 10,
  ghostAnim = false,         { dict, clip } frozen pose for the after-images (false = the copy keeps its idle pose)
  screen = 'RaceTurbo', screenMs = 900,                   screen effect for the caster (false = none)
  timecycle = 'rply_motionblur',                          caster timecycle while it lasts (false = none)
  burst = { 'boom' },        roles at the start and the end
  stage = false,             true = a sigil flashes under the caster and two rings burst out at the start
  -- options (all off by default):
  invisible = false,         { alpha = 0, self = 90, breakOnAttack = true }: the caster (and the weapon in his hand)
                             fades to `alpha` for everyone else and to `self` for himself; with breakOnAttack a
                             shot, a punch, aiming or another spell ends it early for everyone (stop relay)
  invincible = false,        true = the caster takes no damage while it lasts
  noAttack = false,          true = the caster cannot shoot, punch or cast another spell while it lasts
  cloak = false,             a looped role on the caster's body while it lasts: 'role' or 'element.role' of any
                             element ('dark.aura' = black smoke); cloakScale = 1.0
  jump = false,              { slam = { height = 6.0, radius = 4.0 } or false }: GTA super jump while it lasts; a
                             landing from slam.height metres or more hits everything in slam.radius (tag 'slam':
                             give damage.hits / tick room for a few landings)
  noFall = false,            true = no fall damage while it lasts and landMs after (jump turns it on)
  landMs = 3000,
}
```

### `column`

A standing column at the caster or the point: a turning sigil, a climbing spiral, an optional pillar model or tornado, an optional strike from the sky; it keeps hurting what stands inside. Examples: the Summon element group, Fire Tornado, Flame Cast.

```lua
Config.Spell.column = {
  at = 'self',           'self' | 'target'
  ms = 1800,             how long it stands
  sigil = true,          the element's flat sigil under it (or a model name / false)
  sigilScale = 1.0,      x the cast radius
  pillar = 'pillar',     looped role standing in the middle (false = none); pillarScale = 1.0
  pillarModel = false,   a model rising out of the ground (true = the element's pillar model, or a name)
  pillarSize = { 1.0, 1.0, 4.0 },  model scale x, y, z at full height
  pillarRadius = false,  true = pillarSize x / y are multiplied by the cast radius (rings of fire around the spot)
  pillarSpin = 80.0,     degrees per second the pillar model turns (a tornado spins fast)
  spiral = 'spark',      one-shot role on the spiral (false = none)
  rings = 36, ringMs = 50, points = 10, r0 = 1.0, r1 = 1.6 (x radius), height = 12.0,
  strike = false,        one-shot role from the sky at the start ('strike' for lightning), strikeModel = false
  burst = { 'boom' },    one-shot roles at the start
  ground = false,        looped ground role under it while it stands
  shake = false, shakeAmount = 0.3
  stage = false,         props: { gather = 0 (ms: the sigil swells + implode rings close in
                         before the column rises), implode = 3, crown = { ... } (at the base when it rises),
                         halos = { count = 4, r0 = 0.5, r1 = 1.2, spin = 160 } (element rings stacked up the column,
                         x radius, turning both ways), orbit = { model, count = 6, r0 = 0.5, r1 = 1.3, period = 900,
                         scale = 0.6 } (props spiralling up it), endDome = { share = 0.9 } (the burst when it ends) }
}
```

### `combo`

A melee chain: the caster plays each step's clip and every client draws the slash marks on the same timeline. Steps can lunge and end in a heavy, ground-cracking hit. Examples: the wolf attacks.

```lua
Config.Spell.combo = {
  requireForm = false,       'wolf' = only while transformed , false = always
  freeze = false,            hold the caster in place for the whole combo
  start = { 'ring' },        one-shot roles at the caster when it starts
  steps = {                  played in order
    { anim = { dict, clip, flag }, ms = 600, face = true,         how long the step lasts, re-aim at its start
      hits = { 300, ... },                                         ms inside the step when a hit lands
      slash = 'claws' | 'slash' | false, fx = { 'burst' }, ahead = 1.2,
      big = 1.0,                                                   size of the slash mark
      lunge = { at = 0, ms = 300, speed = 8.0, hop = 0.0 },        the caster surges forward (a leap with hop);
                                                                   stops on a body in front; never while frozen
      heavy = false,                                               the step's LAST hit is heavy: the ground
      crack = 2.5, shards = 0, shake = 'MEDIUM_EXPLOSION_SHAKE',   cracks (a ring racing out to crack m), rocks fly
                                                                   (shards = how many), the camera shakes
    },
  },
  finish = { 'boom' },       one-shot roles at the end (with a last hit when finishHit = true)
  finishHit = false,
}
```

### `cone`

A breath pouring from the mouth along the aim: a cone prop, rings racing down it, shards flying through it. With `cast.faceCamera` the caster is rooted and the breath follows the camera. Examples: the [breath] group, Wolf Howl.

```lua
Config.Spell.cone = {
  length = 14.0,       metres (never more than the cast range)
  angle = 16.0,        half angle in degrees
  ms = 1600,           how long it pours
  follow = true,       the cone turns with the caster's heading while it pours
  body = true,         the cone prop (needs E.models.cone); bodyShare = 0.92 (of the cone's end radius),
  bodyGrowMs = 220, bodyFadeMs = 300, bodySpin = 70.0 (deg/s about the axis)
  rings = false,       { every = 150, speed = 22.0, share = 1.0, model = <ring> }
  shards = false,      { every = 110, speed = 26.0, scale = 0.3, tumble = false, max = 10, model = <shard> }
  endFx = false,       a one-shot role at the far end every endEvery = 240 ms, endScale = 1.0
  stream = 'stream',   looped jet along +Y at the mouth (element role; false = none), streamScale = 1.0
  puff = 'spark',      one-shot role drawn along moving waves of the breath (false = none)
  puffEvery = 45, puffScale = 0.6, puffGrow = 2.2,
  carrier = 'trail',   looped role riding small anchors that race down the cone (false = none), carriers = 3
  speed = 28.0,        m/s of the puff waves and carriers
  steer = true,        with cast.faceCamera: the breath follows the CAMERA RAY : the caster aims it where the crosshair hits (pitch
                       kept between -minPitch and +maxPitch degrees) and sends it 10 times a second; the others ease
                       toward it. minPitch = 55, maxPitch = 40
}
```

### `dash`

The caster closes in on the point and strikes. `mode = 'dash'` runs there on its own body (walls stop it); `mode = 'teleport'` vanishes and reappears at the point. Examples: Dash Strike, Teleport Strike, Teleport.

```lua
Config.Spell.dash = {
  mode = 'dash',
  requireForm = false,       'wolf' = only while transformed
  windup = { anim = {...}, ms = 600 },   launch = { anim = {...} },   strike = { anim = {...}, ms = 900 }
  speed = 40.0, maxMs = 1200, stopShort = 1.5, bodyRadius = 1.8,     dash
  hideMs = 350,                                                      teleport
  stage = false, vanish = 'boom',   teleport: props where he vanishes / lands, the role at both ends
  hop = 0.0,                 dash: upward speed at the launch (a pounce leaves the ground; 0 = a run)
  impactDelay = 0,           ms from the strike clip's start to its hit frame: the impact / hit waits for it

  slash = false,             'claws' | 'slash' = the combo's slash mark at the impact (slashBig = its size)
  crack = false, shards = 0, the ground cracks at the impact (a ring racing out to crack m), shards = rocks
  trail = 'trail',           looped role on the caster while it moves
  start = { 'burst' }, impact = { 'boom', 'ring' },
  shake = 'MEDIUM_EXPLOSION_SHAKE', shakeAmount = 0.4,
}
```

### `drain`

Bursts at the point, hurts every body there and pulls streams back into the caster, who heals by `damage.heal` (worked out on the server). Example: Suck Blood.

```lua
Config.Spell.drain = {
  burst = { 'burst', 'ring' },   roles at the aim point
  sigil = true,              the element's sigil flashing under the aim point
  stream = 'trail',          looped role riding each stream back to the caster
  speed = 12.0,              m/s of the streams
  maxStreams = 6,
  arrive = 'spark',          one-shot role on the caster when a stream arrives
}
```

### `eruption`

A long build-up around the caster (a spiral, pillars, everyone close is dragged in), then a dome erupts outward and hits hard. Example: Crimson Eruption.

```lua
Config.Spell.eruption = {
  build = 1600,              ms of build-up
  arms = 3, spiralRadius = 12.0, turns = 2.5, spiralFx = 'spark',
  pillars = 6, pillarRadius = 6.0, pillarRise = 3.5, pillarFx = 'burst',
  pull = 3.2, pullRadius = 14.0,    m/s everyone near is dragged toward the centre during the build-up
  buildTick = 400,           ms between two build-up hits (tag 'build', scale it down with damage.tagScale.build)
  dome = 16.0, domeStep = 1.6, domeMs = 24, domeHeight = 6.0, domeFx = 'burst',
  boom = { 'boom', 'ring' },
  sigil = true,              the element's sigil under the caster during the build-up
  timecycle = 'REDMIST_blend', timecycleMs = 1800,   red haze for the players caught in the dome
}
```

### `flight`

Free flight like a winged mount: W forward, S brake, A / D turn, SHIFT climb, CTRL descend, E lands. Let go and the caster hovers. The server owns the duration; no wings unless `wings = true`. Example: Fly.

```lua
Config.Spell.flight = {
  ms = 20000,                how long (the server's timer; the client's failsafe is ms + 4000)
  forward = 28.0, back = 4.5, up = 11.0, down = 10.5, maxSpeed = 28.0,   m/s
  smoothing = 0.12, drag = 0.022,            how fast the speed builds up / glides out (per 60 fps frame)
  turnRate = 70.0, turnEase = 0.12,          A / D: deg/s and how soon a turn builds up / fades
  floor = 1.8,                               m above the ground he is kept while steering (not descending)
  hoverAfter = 40, hoverSpeed = 1.5,         60fps-frames without keys + slower than this (m/s) = he holds still
  keys = { forward = 32, back = 33, left = 34, right = 35, up = 21, down = 36, land = 38 },
  takeoff = { below = 3.0, wait = 1500, lift = 860, rise = 6.0 },       cast this close to the ground = a take-off
  land = { at = 2.6, wait = 1400, touch = 730, assist = 6.0, high = 16.0, settle = 4, speed = 5.0, takeoffAt = 3.0 },
  rules = { hoverSpeed = 2.0, glideAfter = 200, vertical = 1.5, back = 1.0, hold = 250, brakeSpeed = 5.0,
            blend = 3.0, cooldown = 600 },
  clips = { dict = 'rklspellflyer_v1', hover = 'wing_hover', cruise = 'wing_cruise', fast = 'wing_fast',
            glide = 'wing_glide', up = 'wing_up', down = 'wing_down', back = 'wing_back', takeoff = 'wing_takeoff',
            brake = 'wing_brake', land = 'wing_land', brakeMs = 850 },
  fallback = { dict = 'skydive@base', clip = 'free_idle' },              if the clips cannot load
  camera = { recenterAfter = 2.5, recenter = 0.03, restPitch = -6.0 },
  wings = false, wingsModel = nil, wingScale = 1.0, wingBack = 0.12, wingUp = 0.05, flap = 2.2,
  trail = 'trail', trailScale = 1.0, landMs = 3000, burst = { 'boom' }, stage = true,
}
```

### `heal`

A column of light comes down on the caster. This only draws it; the heal itself is done by the server (`amount`, capped by `max`, optionally other players within `radius`). Example: Heal.

```lua
Config.Spell.heal = {
  amount = 40, max = 120, delay = 700, players = false, radius = 4.0,    (used by the server)
  ms = 1800,                 how long the light stands
  pillar = { height = 8.0, width = 1.3, ms = 1500 },     the element's pillar model descending on him (false = none)
  dome = { share = 1.0, growMs = 220, holdMs = 400, fadeMs = 320 },   radius = 1.4 m x share (false = none)
  sigil = true, rings = 3,   the sigil under him, rings rising up his body (at one radius: never shrinking)
  aura = 'aura', auraScale = 1.2,                         looped role on his body while it lasts
  burst = { 'burst' },       roles at his chest when the heal lands
}
```

### `nova`

A ring bursts out around the caster (or the point); everything inside is hit and pushed away. Examples: the [circle] group, Wolf Stomp.

```lua
Config.Spell.nova = {
  at = 'self',          'self' (around the caster) | 'target' (the aim point)
  ringModel = <element ring>, ringTime = 450,   our flat ring model sweeping out to the radius in ms (false = none)
  sigil = false,        a flat circle model under the caster while it bursts (element sigil when true)
  spiral = 'spark',     one-shot role on the climbing spiral (false = none)
  steps = 48, turns = 1.0, low = -0.8, high = 2.2, stepMs = 12, points = 3,
  burst = { 'ring', 'boom' }, burstScale = 1.0,
  pulses = 1, pulseMs = 600,       more waves (each one hits again if damage.hits allows)
  shake = 'SMALL_EXPLOSION_SHAKE', shakeAmount = 0.35
}
```

### `portal`

A pair of linked gates, one in front of the caster and one at the marker. Whoever walks into one comes out of the other while they stay open. Example: Portal. (Super Portal is not an archetype: it has code of its own in the Mobility pack.)

```lua
Config.Spell.portal = {
  ms = 10000,                how long the pair stays open
  ahead = 2.5,               metres in front of the caster for gate A (gate B = the marker point)
  radius = 1.2, height = 1.3,   gate radius / its centre above the ground (m)
  enter = 1.0,               metres from a gate's centre that send you through
  cool = 1500,               ms before the same player can go through again
  who = 'all',               'all' = anyone near (players), 'caster' = only the caster
  membrane = 'sr_sp_whirlpool', membraneSpin = 120.0,     the swirl inside the ring (false = none)
  membraneR = 1.3, membraneDepth = 0.35,  its radius at scale 1 (m) and how much of its depth is kept (a flat disc: 1.0)
  ring = <element ring>, ringSpin = 40.0, sigil = true,
  rim = 'spark', rimEvery = 140,                          sparks round the rim
  open = 320, close = 320,   ms the gates take to open / close
  burst = { 'boom' }, pass = { 'burst', 'ring' },          roles when they open / when someone goes through
}
```

### `projectile`

One or more props or orbs fly to the point and burst. Paths: straight, arc, serpent (a real segmented snake), fall from the sky. Balls can swell (`grow`), shots can come in salvos. Examples: the [ball], [shoot] and [snakes] groups, Blaze Fall.

```lua
Config.Spell.projectile = {
  speed = 40.0,            metres per second
  path = 'straight',       'straight' | 'arc' (bends up + to one side) | 'serpent' (weaves like a snake) | 'fall' (drops from the sky)
  arcUp = 2.0, arcSide = 2.5,   arc bend in metres (path 'arc'); side sign comes from the cast seed
  weave = 3.0, waves = 5,       serpent sway in metres and number of S bends
  fallHeight = 16.0,            path 'fall': start this high above the target
  count = 1,               projectiles per cast, all leaving at once (count 2 + arc = mirrored twins)
  model = <element orb>,   our spell model (false = particles only); modelScale = 1.0 (or { x, y, z })
  spin = 0.0,              degrees per second the model rolls around its flight direction
  segments = 0,            serpent body: this many smaller copies of the model follow the head
  orb = 'orb', trail = 'trail', orbScale = 1.0, trailScale = 1.0,     particle roles on the head
  grow = false,            { from = 0.3, to = 1.8 }: the head (model + particles) swells from..to over the flight
  salvo = false,           { count = 3, gap = 110, spread = 0.4, side = 0.22 }: SHOTS leave one after another (gap ms),
                           from alternating sides of the hand (side m), each landing spread m off the point (seeded)
  muzzle = 'muzzle', muzzleScale = 1.0,   one-shot role at the hand when a bolt leaves (false = none)
  hitRadius = 1.2,         a body this close to the head stops it (the explosion uses the cast radius)
  impact = { 'boom', 'ring' }, impactScale = 1.0,                      one-shot roles at the impact
  impactRing = false, impactRingScale = 1.6, impactRingMs = 260, impactRingRadius = 0,   the element's ring MODEL
                           races out flat at the impact (radius = the cast radius unless impactRingRadius > 0)
  launchRing = false,      { from = 0.3, to = 1.6, ms = 240 }: the element's ring flashes round the bolt as it leaves,
                           facing its flight (metres)
  flightRings = false,     { gap = 7.0, from = 0.45, to = 1.3, ms = 300 }: a ring left behind every gap metres,
                           opening from..to metres x the head's growth
  snake = false,           a REAL serpent: model = its head, and { jaw =, body =, tail = <models>, segments = 16,
                           spacing = 0.45, neck = 0.30, overlap = 1.35, tailLength = 1.0 (all x the model scale),
                           jawRest = 7, jawMax = 42 (degrees), jawFrom = 0.6 (share of the flight the mouth starts
                           to open) }: the body segments follow the exact path the head took, thinner toward the
                           tail, pour out of the start point and, when the head strikes, into the mark
  stage = false,           the IMPACT staged from props (sizes from the cast radius):
                           { dome = { share, growMs, holdMs, fadeMs }, sigil = { share, ms }, crown = { ... },
                             pillar = { ... }, shards = { ... }, wave = { delay, share, bursts },
                             each = true (every bolt of a salvo, not only the first) }
  rays = 0, rayLength = 8.0,     serpent finish: this many particle lines race out along the ground
  zone = false,            { role = 'ground', ms = 3000, tick = 600 } a burning / frozen patch that keeps hurting
  shake = 'MEDIUM_EXPLOSION_SHAKE', shakeAmount = 0.5, flash = 'ExplosionJosh3'
}
```

### `pull`

Grabs the body under the crosshair (or the nearest one to the point), drags it in front of the caster along a tether, holds it, then bursts it. Example: Blood Pull.

```lua
Config.Spell.pull = {
  pickRadius = 3.5,       metres around the aim point to find a body when the crosshair is not on one
  pullMs = 900,           drag time
  holdMs = 2000,          hold time in front of the caster
  holdDist = 2.5,         metres in front of the caster
  tether = 'spark',       one-shot role drawn along the tether every tetherEvery ms; tetherEvery = 40
  victimAnim = { dict, clip },   played on the pulled body
  explode = { 'boom' },   roles at the burst
}
```

### `strike`

A storm over the mark: a cloud gathers, bolts fall one after another inside the area (the same for every viewer), then a finale of crossed bolts and a staged impact. Example: Lightning Strike.

```lua
Config.Spell.strike = {
  gather = 1400,                 ms from the cast to the first bolt (the cloud gathers meanwhile)
  area = 8.0,                    metres: the danger circle the bolts fall in (the ring on the ground)
  bolts = 7, interval = 380, minSpacing = 2.5,   bolts before the finale, ms between them, metres apart (seeded)
  boltRadius = 2.6,              metres each bolt hurts round its point (tag 'bolt'; scale it with damage.tagScale.bolt)
  leaderMs = 140,                the ground crackles this long before each strike
  bolt = { model = 'gd_bolt', small = 'gd_bolt_small', height = 48.84, topInCloud = 2.0, showMs = 60, hideMs = 40, show2Ms = 100 },
  cloud = { model = 'sr_sp_stormcloud', height = 18.0, radius = 6.5, thick = 1.6, gatherFrom = 2.2, scaleFrom = 0.45,
            swirl = 24.0, crackle = 'spark', crackleEvery = 120, crackleScale = 1.8 },
  areaRing = true, groundStatic = 'spark', staticEvery = 140,
  boltFx = { 'strike', 'burst' }, boltFxScale = 1.0, boltRing = true,
  finale = { delay = 380, bolts = 2, telegraph = 900, dome = {...}, crown = {...}, shards = {...}, wave = {...} },
  residue = 'spark', residueMs = 1500,
  skyFlash = true, skyFlashRange = 120.0,  ForceLightningFlash (the game's own sky flash) for whoever is near
  flash = 'ExplosionJosh3', shake = 'SMALL_EXPLOSION_SHAKE', shakeAmount = 0.15,
}
```

### `summon`

Creatures appear around the caster, follow them and attack the body the caster points at (E). They vanish after `life` ms, when the caster dies or leaves; the server deletes leftovers. Example: Summon Wolf.

```lua
Config.Spell.summon = {
  models = { 'ww_frostblaze', 'a_c_husky' },  first model that exists in the game files
  count = 3, ring = 2.0,                     how many and how far around the caster
  life = 15000,
  attackKey = 38,                            control id (38 = E): send them at the crosshair target
  searchRadius = 3.0, attackRange = 25.0,    body near the crosshair / max distance
  follow = 15.0,                             they come back when further than this from the caster
  health = 300,                              their health
  biteAnims = { [model] = { dict, clip } },  the bite clip per model (default: the deer bite)
  biteRange = 2.0, biteEvery = 900, biteRadius = 1.8, chaseMs = 8000, runSpeed = 3.0, biteFx = 'burst',
  arrive = { 'boom' }, leave = { 'burst' },
  arriveStage = false,                       each wolf comes through a sigil flaring on the floor, a ring
                                             racing out and a short column of light (our props)
}
```

### `swarm`

A flock of small props (bats) gathers around the caster, charges the point and swirls around it biting. Example: Summon Bats.

```lua
Config.Spell.swarm = {
  count = 16,
  model = 'vampire_bat', modelScale = 1.0,     the bat model; fallback = sr_sp_bat at fallbackScale
  fallback = 'sr_sp_bat', fallbackScale = 2.5,
  spawnRadius = 12.0, stagger = 45,            they arrive from a ring around the caster, one every stagger ms
  gatherMs = 1000, orbitRadius = 3.5, orbitSpeed = 3.0,   circle the caster first
  speed = 26.0, swirl = 2.6,                   charge (m/s) with a sideways swirl (m)
  circleRadius = 1.5, circleMs = 1600,         then circle the target
  flutter = 1.0,                               up and down flapping (m)
  fx = 'spark', fxEvery = 120,                 one-shot role on a few bats while they fly
  biteFrom = 1500, biteEvery = 500, bites = 4, biteRadius = 2.5,
}
```

### `transform`

The caster turns into another model for a while (stamina, speed, high jumps, a landing slam). Cast again, the timer or death turns them back. The look is saved and restored (illenium-appearance, fivem-appearance, skinchanger, or plain components). Examples: Transform, Transform Four Leg.

```lua
Config.Spell.transform = {
  form = 'wolf',
  models = { 'Crinos', 'a_c_husky' },   first model that exists in the game files
  duration = 30000,            ms (the server owns this number)
  swapMs = 2500,               ms of the transform animation before the model changes
  anim = { dict = 'anim@mp_fm_event@intro', clip = 'beast_transform' },
  screen = 'DeathFailOut',     screen effect while transforming (false = none)
  move = 1.49, superJump = true, stamina = true,
  slam = { height = 10.0, radius = 4.0 },   landing from this high hits everything in radius (false = none)
  fx = { 'burst' }, fxEvery = 500,           roles around the body while transforming
  boom = { 'boom', 'ring' },                 roles at the swap
  afterAnim = false, afterMs = 800,          played on the NEW model right after the swap (the werewolf's roar);
                                             false = none (a four-legged model cannot play a human clip)
  revertAnim = <anim>, revertMs = 1200,      played on the form before it turns back (false = none)
  attackAnim = false,                        while in this form every combo / dash strike / cast plays THIS clip
                                             instead of its human one (the four-legged wolf's bite)
  camera = false,                            the caster's cinematic camera while changing: { dist = 3.4,
                                             distTo = 5.2, side = 35, turn = 40, height = 0.1, heightTo = 0.6,
                                             look = 0.35, fov = 55, ms = 3600, easeIn = 500, easeOut = 800 }
                                             (starts in front of him, circles slowly and pulls out; false = none)
  revertBeats = { ... },                     a beats list  every player near sees when the
                                             form turns back, from the start of the revert clip
}
```

### `trap`

A prison that really holds: whoever the cast catches is held by the SERVER (how long, and when it lets go). `style = 'fist'` closes a stone hand over them, `style = 'roots'` grows thorny roots and a crown. A shield (Protego) frees them. Examples: Prison Hand, Prison Tree.

```lua
Config.Spell.trap = {
  style = 'fist',            'fist' | 'roots'
  holdMs = 3500, immuneMs = 2000, tick = 0, tickDamage = 0,     the server's numbers
  delay = 350,               ms the sigil swells at the marker before it erupts
  sigil = true, sigilScale = 0.9,     the element's sigil under the marker: grows, holds, sinks into the floor
  rim = 'spark', rimEvery = 70, rimScale = 0.8,     bursts thrown UP off the sigil's rim while it swells
  erupt = { 'boom' }, eruptScale = 1.0, shake = 'SMALL_EXPLOSION_SHAKE', shakeAmount = 0.3,   when it erupts
  anim = { dict =, clip = }, the victim's struggle loop (its own clip)
  grab = { 'burst' },        roles when the prison closes on the body
  held = false, heldEvery = 900,      roles while it holds (dust falling off the fist, leaves)
  burst = { 'boom' },        roles when it lets go
  missMs = 650,              how long the empty grab stands when nobody was caught
  fist:  palm / finger / thumb = models, fingerR = 0.85, thumbR = 0.75, riseMs = 260, closeMs = 320,
         openLean = 58, closeLean = -4, squeeze = 6, squeezeEvery = 1000, sinkMs = 380
  roots: coil / crown = models, coils = 3, growMs = 750, crownAt = 2.05, crownMs = 380, sinkMs = 420
}
```

### `wall`

A stone wall tears up out of the ground at the marker, facing the caster, with real collision; bodies where it rises are moved out and hit once. Example: Stone Wall.

```lua
Config.Spell.wall = {
  ms = 8000,                 how long it stands
  model = 'sr_sp_stone_wall', width = 6.0, height = 3.0,   the prop and its size (m; width / height for the fx)
  thick = 1.06,              its thickness (m): the band cleared of bodies before the collision comes on
  depth = 3.4,               metres under the ground it starts from
  riseMs = 420, sinkMs = 600,
  collision = true,
  sigil = true,              the element's sigil flashing under it as it rises
  dust = 'burst', dustCount = 7,    bursts along its foot when it rises and sinks
  crown = false,             { ... } spikes of the element erupting round it as it rises
  shake = 'MEDIUM_EXPLOSION_SHAKE', shakeAmount = 0.4,
}
```

## House rules

- **No dynamic lights** from spells (`Config.Fx.Light` stays `false`).
- **No new particle files (.ypt).** GTA can only hold about 400 particle files; the whole spell system uses the
  shared files in rklspellcore. Use the elements' existing effects (they can be tinted per element).
- **No flames on bodies**: a burn status hurts over time without fire on the victim.
- **Props and clips per spell**: custom models and animations go into the spell's own `stream/` folder, never into
  rklspellcore. A prop needs its archetype definition in rklspellcore's `stream/kit/sr_sp.ytyp` (or your own `.ytyp` in
  the spell with a `data_file 'DLC_ITYP_REQUEST'` line).
