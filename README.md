<div align="center">

# RKL Spell System

**Magic for your FiveM server.** 103 spells with their own effects and animations, a spell book with skill trees,
mana and a hotbar, and an in-game editor, so you can change everything **without coding**.

### [Open the step-by-step guide (with pictures)](https://rklgaming.github.io/spellsystem/)

[Install](https://rklgaming.github.io/spellsystem/#install) ·
[How to play](https://rklgaming.github.io/spellsystem/#players) ·
[How to ... (no coding)](https://rklgaming.github.io/spellsystem/#howto) ·
[All spells](https://rklgaming.github.io/spellsystem/#spells) ·
[Problems & fixes](https://rklgaming.github.io/spellsystem/#faq)

<img src="docs/img/loadout.webp" alt="The grimoire: put spells on your hotbar" width="900">

</div>

---

## What you get

| | |
|---|---|
| **103 spells** | Blasts, balls, breaths, snakes, circles, summons, vampire and werewolf powers, fly, portals, prisons, walls, heals ... |
| **Spells that look like scenes** | Casting circles, exploding domes, real snakes, storm clouds, blood moons. |
| **A spell book (the grimoire)** | Skill trees, levels, mana, a hotbar, potions and spell tomes. Press **J**. |
| **An editor in game (the Architect)** | Change any spell, skill tree, shop or setting live. No files, no restart. |
| **Three looks** | Fantasy, book or medieval; every player can pick their own. |
| **Fair and safe** | The server checks every hit. Cheaters cannot raise damage or range. |
| **Other spell scripts welcome** | Put spells you bought elsewhere into the grimoire too, without editing them. |
| **Easy on your server** | No dynamic lights, one shared particle pack, each spell only loads its own files. |

<p align="center">
  <img src="docs/img/tree.webp" alt="Skill tree" width="440">
  <img src="docs/img/arch_spells.webp" alt="The Architect editor" width="440"><br>
  <sub>Left: a skill tree. Right: changing a spell in the Architect editor.</sub>
</p>

## Install in 5 steps

> The [guide](https://rklgaming.github.io/spellsystem/#install) has the same steps with pictures, a checklist that
> remembers your progress, and writes your `server.cfg` lines for you.

1. **Check you have [oxmysql](https://github.com/overextended/oxmysql/releases)** (almost every server has it). ESX,
   QBCore, Qbox or no framework: all work. ox_inventory is optional (tomes and potions).
2. **Copy** `rklspellcore` and the `[spells]` folder into your server's `resources` folder.
3. **Open `server.cfg`** (txAdmin: CFG Editor) and add, in this order:

   ```cfg
   ensure oxmysql
   ensure rklspellcore
   ensure [spells]

   add_ace group.admin arcana.admin allow
   ```

4. **Restart the server.** The console shows `[rklspellcore] ready: framework esx, catalog v1`. The database tables
   are made automatically.
5. **Try it:** in game type `/spelltest` (admin test menu) or `/arcana_give me fire_blast`, press **J**, open
   **Loadout**, drag the spell to slot 1, hold **right mouse** and press **1**.

<details>
<summary><b>ox_inventory items</b> (optional, for tomes and potions)</summary>

Paste into `ox_inventory/data/items.lua`:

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

## How to play

<p align="center"><img src="docs/img/hud.webp" alt="The hotbar with health and mana" width="600"></p>

| Key | |
|---|---|
| <kbd>J</kbd> | Open your spell book |
| hold <kbd>Right mouse</kbd> + <kbd>1</kbd>-<kbd>9</kbd> | Cast the spell in that slot (mouse wheel = next page) |
| <kbd>E</kbd> | Cast where the circle is |
| <kbd>Backspace</kbd> | Cancel (you get your mana back) |

Fly: <kbd>W</kbd> forward, <kbd>S</kbd> brake, <kbd>A</kbd> <kbd>D</kbd> turn, <kbd>Shift</kbd> up, <kbd>Ctrl</kbd>
down, <kbd>E</kbd> land.

## Change things without coding

Step-by-step recipes in the guide:

* [Give a player a spell](https://rklgaming.github.io/spellsystem/#how-give) ·
  [Give skill points or XP](https://rklgaming.github.io/spellsystem/#how-points)
* [Make a spell stronger, cheaper or faster](https://rklgaming.github.io/spellsystem/#how-stronger) ·
  [Turn a spell off](https://rklgaming.github.io/spellsystem/#how-off)
* [Put a spell into a skill tree](https://rklgaming.github.io/spellsystem/#how-tree) ·
  [Change mana, health, XP or PvP damage](https://rklgaming.github.io/spellsystem/#how-settings)
* [Stop spells hurting players](https://rklgaming.github.io/spellsystem/#how-pvp) ·
  [Change the grimoire key](https://rklgaming.github.io/spellsystem/#how-key) ·
  [Change the look](https://rklgaming.github.io/spellsystem/#how-look)
* [Undo a mistake](https://rklgaming.github.io/spellsystem/#how-undo) ·
  [Add a spell from another script](https://rklgaming.github.io/spellsystem/#external)

## The spells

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

Search them, see their numbers and copy their start lines in the
**[spell browser](https://rklgaming.github.io/spellsystem/#spells)**.

## Admin commands

Type them in the server console (txAdmin: Live Console) without a slash, or in game with a slash if you are an admin.

| Command | What it does |
|---|---|
| `/arcana` | open the Architect editor (in game) |
| `/spelltest` | admin test menu: try any spell |
| `arcana_give <id> <spell>` | teach a player a spell (`arcana_take` removes it) |
| `arcana_points <id> <amount>` / `arcana_xp <id> <amount>` | give skill points / XP |
| `arcana_tome <id> <spell>` | give a spell tome item |
| `arcana_player <id>` | show a player's level and spells |
| `arcana_respec <id>` | give a player all their tree points back |
| `arcana_export` | back up all spells and trees to a file |

`<id>` = the player's server id (txAdmin's player list), or `me` in game. All commands:
[the guide](https://rklgaming.github.io/spellsystem/#commands).

## More

* **[The step-by-step guide](https://rklgaming.github.io/spellsystem/)**: pictures with explanations, every
  spell, how-to recipes, settings, problems & fixes, and every word explained.
* **[Spells from other scripts](docs/external-spells.md)**: add any spell script to the grimoire without editing it.
* **[Make your own spell](docs/making-spells.md)** (advanced): the spell format and every setting.
* For script developers: exports and events are in
  [the guide's developer section](https://rklgaming.github.io/spellsystem/#api).
