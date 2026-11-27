<div align="center">

# RKL Spell System

**A complete magic system for FiveM**: 103 spells with their own props, particles and animations, server-checked
hits, and a grimoire with skill trees, mana, cooldowns, a hotbar and an in-game editor.

**[Open the interactive guide](https://rklgaming.github.io/spellsystem/)** ·
[Spells from other scripts](docs/external-spells.md) ·
[Make your own spell](docs/making-spells.md)

</div>

---

## What you get

| | |
|---|---|
| **One engine, small spells** | `rklspellcore` holds the engine and the grimoire. Every spell is its own small resource: start only the ones you want. |
| **Staged effects** | Spells play as scenes built from props: casting circles, imploding rings, domes, spires, real serpents, storm clouds, blood moons. |
| **Own animations** | Most spells have their own caster animation; hits land on the strike frames. |
| **Server-checked** | Damage is capped per spell, distances are measured on the server, every victim has a hit budget. |
| **Aim marker + cast bar** | A marker shows where the spell lands (or its flight path). E casts, BACKSPACE cancels; a broken cast refunds the mana. |
| **Grimoire + Architect** | Skill trees, codex, spellbook, loadout, hotbar with health and mana. Edit spells, trees, altars and shops live in game, with history. Three themes: fantasy, book, medieval. |
| **Any spell script** | Add spells from other scripts to the grimoire without editing them (events, exports, commands or a hook). |
| **Light on the server** | No dynamic lights, one shared particle pack, props and clips streamed per spell, nothing drawn beyond 120 m. |

### The spells

| Group | Spells |
|---|---|
| Blast | Fire, Earth, Electric, Ice, Rock, Water, Light, Dark, Blood Blast |
| Ball | Fireball, Frost Ball, Water Ball, Earth Ball, Rock Ball, Lightning Ball, Light Ball, Shadow Ball, Blood Ball |
| Shoot | Arcane Bolt, Shoot Fire / Ice / Electric / Rock / Water / Light / Dark / Blood |
| Breath | Fire, Ice, Water, Lightning, Storm, Siren, Holy, Sand, Dark, Blood Breath |
| Circle | Circle of Fire / Ice / Water / Earth / Electric / Light / Dark / Blood |
| Snake | Fire, Frost, Water, Earth, Electric, Light, Dark, Blood Snake |
| Summon | Summon Fire / Ice / Water / Earth / Electric / Light / Dark / Blood Element |
| Spired | Blaze Fall, Fire Tornado, Flame Cast, Lightning Strike, Oblivion Ray |
| Vampire | Blood Pull, Blood Rush, Crimson Eruption, Suck Blood, Summon Bats, Sword Circle, Sword Dance |
| Wolf | Transform, Transform Four Leg, Summon Wolf, Scratch, Slash, Jump Attack, Jump Spin, Rush Attack, Special Combo, Dash Strike, Teleport Strike, Stomp, Howl |
| Conjure | Hammer of God, Rock Throw, Shield Throw, Summon Sword, Void Slice |
| Control | Prison Hand, Prison Tree, Stone Wall |
| Mobility | Fly, Portal, Super Jump, Super Speed, Teleport |
| Stealth | Invisibility, Smoke Screen, Smoke Transform |
| Support | Heal |

Every spell with its numbers, filters and copy-paste snippets: **[the interactive guide](https://rklgaming.github.io/spellsystem/#spells)**.

## Install

**Requirements:** a current FXServer artifact with OneSync, [oxmysql](https://github.com/overextended/oxmysql).
Optional: ox_inventory (spell tomes and potions); ESX, QBCore or Qbox (standalone works too).

1. Copy `rklspellcore` and the `[spells]` folder (or the spells you have) into your `resources` folder.
2. Add to `server.cfg`, in this order:

   ```cfg
   ensure oxmysql
   ensure rklspellcore
   ensure [spells]

   add_ace group.admin arcana.admin allow
   ```

3. Start the server. The grimoire creates its `arcana_*` tables and fills its catalog on the first start. The console
   shows `[rklspellcore] ready: framework esx, catalog v1`.
4. In game, as an admin: `/spelltest` opens the test menu. `arcana_give me fireball` teaches a spell; open the
   grimoire with **J**, drag the spell onto the hotbar (Loadout), hold **right mouse** and press its slot key.

<details>
<summary><b>ox_inventory items</b> (optional)</summary>

```lua
['arcana_tome'] = {
    label = 'Spell Tome', weight = 400, stack = false, close = true,
    description = 'Read it to learn the spell written inside.',
    client = { export = 'rklspellcore.useTome' },
},
['arcana_health_potion'] = {
    label = 'Health Potion', weight = 250, stack = true, close = true,
    description = 'A crimson draught that closes wounds.',
    client = { export = 'rklspellcore.usePotion' },
},
['arcana_mana_potion'] = {
    label = 'Mana Potion', weight = 250, stack = true, close = true,
    description = 'A sapphire draught that refills your mana.',
    client = { export = 'rklspellcore.usePotion' },
},
```

</details>

## Controls

| Key | |
|---|---|
| <kbd>J</kbd> | Open the grimoire |
| hold <kbd>Right mouse</kbd> + <kbd>1</kbd>-<kbd>9</kbd> | Cast the spell in that hotbar slot (mouse wheel = next page) |
| <kbd>E</kbd> | Cast at the marker |
| <kbd>Backspace</kbd> | Cancel the marker or the cast bar (the mana comes back) |

Fly: <kbd>W</kbd> forward, <kbd>S</kbd> brake, <kbd>A</kbd> <kbd>D</kbd> turn, <kbd>Shift</kbd> climb, <kbd>Ctrl</kbd>
descend, <kbd>E</kbd> land.

## Commands

| Command | Who | |
|---|---|---|
| `/grimoire` | players | open the grimoire (key **J**) |
| `/arcana` | editor roles | the Architect editor |
| `/spelltest [resource \| list]` | admins | test menu / cast a spell / list spells |
| `arcana_give <id\|me> <spell> [rank]` | console, `arcana.admin` | teach a spell (`arcana_take` forgets it) |
| `arcana_xp`, `arcana_points` | console, `arcana.admin` | give XP / skill points |
| `arcana_tome <id\|me> <spell>` | console, `arcana.admin` | give a spell tome |
| `arcana_status`, `arcana_player <id>` | console, `arcana.admin` | summaries |
| `arcana_respec <id>` | console, `arcana.admin` | give back every tree point |
| `arcana_export` | console, `arcana.admin` | write the catalog to a backup file |
| `arcana_reseed confirm` | console, `arcana.admin` | load the seed catalog again (backup first; player progress stays) |

Editor roles (aces): `arcana.admin`, `arcana.designer`, `arcana.builder`, `arcana.teacher`, `arcana.viewer`.

## Configuration

* `rklspellcore/config.lua`: the engine (`Config`): aim marker keys, cast bar, damage rules, status effects, effects,
  sounds, test menu.
* `rklspellcore/arcana/config.lua`: the grimoire's start-up settings (`AConfig`): framework, language, keys, HUD,
  editor roles, theme.
* Game numbers (mana, cooldowns, XP curve, ranks, PvP) are edited in game in the Architect.
* Each spell's own numbers are in its `shared/config.lua`.

Every setting with its default and meaning: **[the interactive guide](https://rklgaming.github.io/spellsystem/#config)**.

## For developers

```lua
-- server
exports.rklspellcore:GrantSpell(src, 'fireball', 'quest')
exports.rklspellcore:AddXP(src, 150, 'quest')
exports.rklspellcore:HasSpell(src, 'fireball', 2)

AddEventHandler('rklspellcore:hitConfirmed', function(src, spellId, kind, victim, damage) end)

-- client
exports.rklspellcore:SetDisableSkills(true)   -- no casting (cutscenes, jail, safe zones)
exports.rklspellcore:Cast('rklfireball')
```

The full list of exports and events: **[the interactive guide](https://rklgaming.github.io/spellsystem/#api)**.

## Documentation

* **[Interactive guide](https://rklgaming.github.io/spellsystem/)**: install checklist, spell browser, config
  explorer, external-spell builder, API, troubleshooting.
* **[Spells from other scripts](docs/external-spells.md)**: add any spell script to the grimoire without editing it.
* **[Make your own spell](docs/making-spells.md)**: the spell format, every config field and every archetype's options.
