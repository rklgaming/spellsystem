<div align="center">

# RKL Spell System

**Magic for your FiveM server.** 109 spells in 15 spell packs, each with its own effects and animations, a spell book with skill trees,
mana, a hotbar or a spell wheel, and an in-game editor, so you can change everything **without coding**.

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
| **109 spells in 15 packs** | Blasts, balls, breaths, snakes, circles, summons, vampire and werewolf powers, fly, dash, portals, prisons, walls, heals, shields, resurrect ... One pack per kind: start only the packs you want. Spells of packs you do not have are hidden by themselves. |
| **Class packs (add-ons)** | 20 classes: Alchemist, Archer, Assassin, Chronomancer, Demon, Dragonkin, Elf, Fairy, Gods, Kitsune, Knight, Merfolk, Necromancer, Oni, Priest, Samurai, Shaman, Vampire, Werewolf, Witch. Plain spells any player may learn. All 216 class spells, with their passives and keystones, are in the guide's [spell browser](https://rklgaming.github.io/spellsystem/#spells) (Class spells tab). |
| **Spells that look like scenes** | Casting circles, exploding domes, real snakes, storm clouds, blood moons, blasts of real fire, smoke and broken rock. |
| **Super Portal** | Save up to three places, then open a great stone gate to one of them and walk through. `/portal` opens a window to manage your places. |
| **Spell clash** | Fire back at someone who fires at you: the two spells lock in mid-air and a bar decides who wins. |
| **A spell book (the grimoire)** | Skill trees, levels, mana, potions and spell tomes. Press **J**. Cast from the hotbar or the **spell wheel** (hold **X**). |
| **An editor in game (the Architect)** | Change any spell, skill tree, shop or setting live. No files, no restart. |
| **Classes (an option)** | A new server starts without classes: every player learns every tree. Switch them on in the Architect to decide which trees a player learns. Give them with `/setclass` or let players choose. One class or several (multi-class). Players keep their job. |
| **Class paths** | Werewolf (Gloamfang), vampire (Crimsonveil), demon (Cinderhorn), elf (Starbough) and witch (Hollowhex): classes with their own skill tree of spells from every school. Add them with `arcana_classes paths`. |
| **Stats & talents** | Power, Intellect, Vitality, Agility and Focus on a Stats tab, and a Talents tree of 20 passives (crits, spell resistance, life steal ...). |
| **Tome altars** | Five animated altars of our own: a floating book turns its pages above a pedestal of fire, sea, roots, storm or shadow. Each altar shows the one that fits the spell it teaches. An altar can teach any spell, a class spell or a passive. |
| **Start from a clean slate** | One command empties the school trees, so you build your own trees from the spells. |
| **Requirements** | Any skill-tree node can need a level, points spent, or items (used up or only carried; read from the inventory, no setup). |
| **Patron trees & spells** | Skill trees, or single spells, only chosen players can use: donators, VIPs, event winners. Others do not see them, or see a locked teaser. |
| **Five looks + HUD looks** | Ironthorn, fantasy, book, medieval or arcane crystal for the grimoire. For the HUD: **Realm** (portrait, hunger and thirst, XP bar), gold **Gilded** globes, dark gothic **Abyss** globes or academy crests. Every player places each part, even each skill slot, wherever they like. |
| **Where spells work** | Only in zones, PvP areas or dimensions, or everywhere but safe zones. The server checks every cast. |
| **Fair and safe** | The server checks every hit. Cheaters cannot raise damage or range. |
| **Other spell scripts welcome** | Put spells you bought elsewhere into the grimoire too, without editing them. |
| **Easy on your server** | No dynamic lights, one shared particle pack, each pack only loads its own files. |

<p align="center">
  <img src="docs/img/tree.webp" alt="Skill tree" width="440">
  <img src="docs/img/arch_spells.webp" alt="The Architect editor" width="440"><br>
  <sub>Left: a skill tree. Right: changing a spell in the Architect editor.</sub>
</p>

<p align="center">
  <img src="docs/img/classes_pick.webp" alt="Choosing a class" width="440">
  <img src="docs/img/arch_patron.webp" alt="A patron tree and its player list in the Architect" width="440"><br>
  <sub>Left: a player choosing a class. Right: a patron (donator) tree and who may use it.</sub>
</p>

<p align="center">
  <img src="docs/img/tomes.webp" alt="The five tome altars: ember, tide, verdant, storm and umbral" width="900"><br>
  <sub>The five tome altars (ember, tide, verdant, storm, umbral). Walk up, press <kbd>E</kbd>, pass the rune trial, learn the spell.</sub>
</p>

## Install in 5 steps

> The [guide](https://rklgaming.github.io/spellsystem/#install) has the same steps with pictures, a checklist that
> remembers your progress, and writes your `server.cfg` lines for you.

1. **Check you have [oxmysql](https://github.com/overextended/oxmysql/releases)** (almost every server has it). ESX,
   QBCore, Qbox or no framework: all work. ox_inventory is optional (tomes and potions).
2. **Copy** `rklspellcore` and the `[spells]` folder (the spell packs) into your server's `resources` folder. Had the
   old single spell folders (`rklfireball` ...)? Delete them: each pack's `readme.md` lists them.
3. **Open `server.cfg`** (txAdmin: CFG Editor) and add, in this order:

   ```cfg
   ensure oxmysql
   ensure rklspellcore
   ensure [spells]

   add_ace group.admin arcana.admin allow
   ```

4. **Restart the server.** The console shows `[rklspellcore] ready: framework esx, catalog v1`. The database tables
   are made automatically.
5. **Try it:** in game turn the test menu on (`/arcana` > Settings > SPELL TEST) and type `/spelltest`, or type
   `/arcana_give me fire_blast`, press **J**, open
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

<p align="center"><img src="docs/img/hud_realm.webp" alt="The Realm HUD: portrait, health, mana, hunger, thirst and the action bar" width="900"></p>

| Key | |
|---|---|
| <kbd>J</kbd> | Open your spell book |
| hold <kbd>Right mouse</kbd> + <kbd>1</kbd>-<kbd>9</kbd> | Cast the spell in that slot (mouse wheel = next page) |
| hold <kbd>X</kbd> | Spell wheel (if you picked it in the Loadout tab): point at a spell, let go |
| <kbd>E</kbd> | Cast where the circle is |
| <kbd>Backspace</kbd> | Cancel (you get your mana back) |

Fly: <kbd>W</kbd> forward, <kbd>S</kbd> brake, <kbd>A</kbd> <kbd>D</kbd> turn, <kbd>Shift</kbd> up, <kbd>Ctrl</kbd>
down, <kbd>E</kbd> land.

Super Portal: type `/portal`, save the place where you stand, go somewhere else, cast it and walk through the gate.

<p align="center"><img src="docs/img/portal_window.webp" alt="The Super Portal window: your places and the look of your gates" width="760"></p>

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
* [Set up classes](https://rklgaming.github.io/spellsystem/#how-classes) ·
  [Give a player a class](https://rklgaming.github.io/spellsystem/#how-setclass) ·
  [More than one class](https://rklgaming.github.io/spellsystem/#how-multiclass)
* [Make a node need a level](https://rklgaming.github.io/spellsystem/#how-level) ·
  [Make a node need an item](https://rklgaming.github.io/spellsystem/#how-items) ·
  [A skill tree only for donators](https://rklgaming.github.io/spellsystem/#how-patron) ·
  [One spell only for donators](https://rklgaming.github.io/spellsystem/#how-patronspell)
* [Add the class paths](https://rklgaming.github.io/spellsystem/#how-paths) ·
  [Give a player every spell, or one school](https://rklgaming.github.io/spellsystem/#how-giveall) ·
  [Stats and talents](https://rklgaming.github.io/spellsystem/#how-stats)
* [Put an altar in the world](https://rklgaming.github.io/spellsystem/#how-altar) ·
  [Move the health, mana and skill bar](https://rklgaming.github.io/spellsystem/#how-hud) ·
  [Use the spell wheel](https://rklgaming.github.io/spellsystem/#how-wheel)
* [Spells only in some places](https://rklgaming.github.io/spellsystem/#how-area) ·
  [One spell for every class](https://rklgaming.github.io/spellsystem/#how-anyclass) ·
  [Refill health and mana](https://rklgaming.github.io/spellsystem/#how-heals) ·
  [Mock battles](https://rklgaming.github.io/spellsystem/#how-mockbattle)
* [Undo a mistake](https://rklgaming.github.io/spellsystem/#how-undo) ·
  [Add a spell from another script](https://rklgaming.github.io/spellsystem/#external)
* [Start only some spell packs](https://rklgaming.github.io/spellsystem/#how-some) ·
  [Add a pack you bought later](https://rklgaming.github.io/spellsystem/#how-newspell) ·
  [Empty the trees (clean slate)](https://rklgaming.github.io/spellsystem/#how-cleanslate) ·
  [Turn the spell test on](https://rklgaming.github.io/spellsystem/#how-spelltest) ·
  [Set up Super Portal](https://rklgaming.github.io/spellsystem/#how-superportal)

## The spells

| Pack | Spells |
|---|---|
| **Blast**<br>`rklblastspells` | <img src="docs/img/spells/rklbloodblast.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Blood Blast &nbsp; <img src="docs/img/spells/rkldarkblast.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Dark Blast &nbsp; <img src="docs/img/spells/rklearthblast.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Earth Blast &nbsp; <img src="docs/img/spells/rklelectricblast.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Electric Blast &nbsp; <img src="docs/img/spells/rklfireblast.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Fire Blast &nbsp; <img src="docs/img/spells/rkliceblast.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Ice Blast &nbsp; <img src="docs/img/spells/rkllightblast.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Light Blast &nbsp; <img src="docs/img/spells/rklwaterblast.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Water Blast |
| **Ball**<br>`rklballspells` | <img src="docs/img/spells/rklbloodball.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Blood Ball &nbsp; <img src="docs/img/spells/rklearthball.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Earth Ball &nbsp; <img src="docs/img/spells/rklfireball.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Fireball &nbsp; <img src="docs/img/spells/rkliceball.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Frost Ball &nbsp; <img src="docs/img/spells/rkllightball.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Light Ball &nbsp; <img src="docs/img/spells/rklelectricball.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Lightning Ball &nbsp; <img src="docs/img/spells/rkldarkball.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Shadow Ball &nbsp; <img src="docs/img/spells/rklwaterball.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Water Ball |
| **Shoot**<br>`rklshootspells` | <img src="docs/img/spells/rklshootblood.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Shoot Blood &nbsp; <img src="docs/img/spells/rklshootdark.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Shoot Dark &nbsp; <img src="docs/img/spells/rklshootrock.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Shoot Earth &nbsp; <img src="docs/img/spells/rklshootelectric.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Shoot Electric &nbsp; <img src="docs/img/spells/rklshootfire.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Shoot Fire &nbsp; <img src="docs/img/spells/rklshootice.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Shoot Ice &nbsp; <img src="docs/img/spells/rklshootlight.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Shoot Light &nbsp; <img src="docs/img/spells/rklshootwater.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Shoot Water |
| **Breath**<br>`rklbreathspells` | <img src="docs/img/spells/rklbloodbreath.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Blood Breath &nbsp; <img src="docs/img/spells/rkldarkbreath.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Dark Breath &nbsp; <img src="docs/img/spells/rklfirebreath.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Fire Breath &nbsp; <img src="docs/img/spells/rklholybreath.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Holy Breath &nbsp; <img src="docs/img/spells/rklicebreath.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Ice Breath &nbsp; <img src="docs/img/spells/rkllightningbreath.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Lightning Breath &nbsp; <img src="docs/img/spells/rklsandbreath.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Sand Breath &nbsp; <img src="docs/img/spells/rklsirenbreath.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Siren Breath &nbsp; <img src="docs/img/spells/rklstormbreath.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Storm Breath &nbsp; <img src="docs/img/spells/rklwaterbreath.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Water Breath |
| **Circle**<br>`rklcirclespells` | <img src="docs/img/spells/rklcircleofblood.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Circle of Blood &nbsp; <img src="docs/img/spells/rklcircleofdark.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Circle of Dark &nbsp; <img src="docs/img/spells/rklcircleofearth.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Circle of Earth &nbsp; <img src="docs/img/spells/rklcircleofelectric.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Circle of Electric &nbsp; <img src="docs/img/spells/rklcircleoffire.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Circle of Fire &nbsp; <img src="docs/img/spells/rklcircleofice.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Circle of Ice &nbsp; <img src="docs/img/spells/rklcircleoflight.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Circle of Light &nbsp; <img src="docs/img/spells/rklcircleofwater.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Circle of Water |
| **Snake**<br>`rklsnakesspells` | <img src="docs/img/spells/rklbloodsnake.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Blood Snake &nbsp; <img src="docs/img/spells/rkldarksnake.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Dark Snake &nbsp; <img src="docs/img/spells/rklrocksnake.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Earth Snake &nbsp; <img src="docs/img/spells/rklelectricsnake.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Electric Snake &nbsp; <img src="docs/img/spells/rklfiresnake.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Fire Snake &nbsp; <img src="docs/img/spells/rklicesnake.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Frost Snake &nbsp; <img src="docs/img/spells/rkllightsnake.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Light Snake &nbsp; <img src="docs/img/spells/rklwatersnake.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Water Snake |
| **Summon**<br>`rklsummonelementspells` | <img src="docs/img/spells/rklsummonblood.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Summon Blood Element &nbsp; <img src="docs/img/spells/rklsummondark.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Summon Dark Element &nbsp; <img src="docs/img/spells/rklsummonearth.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Summon Earth Element &nbsp; <img src="docs/img/spells/rklsummonelectric.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Summon Electric Element &nbsp; <img src="docs/img/spells/rklsummonfire.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Summon Fire Element &nbsp; <img src="docs/img/spells/rklsummonice.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Summon Ice Element &nbsp; <img src="docs/img/spells/rklsummonlight.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Summon Light Element &nbsp; <img src="docs/img/spells/rklsummonwater.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Summon Water Element |
| **Game-Inspired**<br>`rklgamespiredspells` | <img src="docs/img/spells/rklarcanebolt.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Arcane Bolt &nbsp; <img src="docs/img/spells/rklblazefall.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Blaze Fall &nbsp; <img src="docs/img/spells/rklfiretornado.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Fire Tornado &nbsp; <img src="docs/img/spells/rklflamecast.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Flame Cast &nbsp; <img src="docs/img/spells/rkllightning.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Lightning Strike &nbsp; <img src="docs/img/spells/rkloblivionray.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Oblivion Ray &nbsp; <img src="docs/img/spells/rklvoidslice.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Void Slice |
| **Vampire**<br>`rklvampspells` | <img src="docs/img/spells/rklbloodpull.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Blood Pull &nbsp; <img src="docs/img/spells/rklbloodrush.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Blood Rush &nbsp; <img src="docs/img/spells/rklcrimsoneruption.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Crimson Eruption &nbsp; <img src="docs/img/spells/rklsuckblood.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Suck Blood &nbsp; <img src="docs/img/spells/rklsummonbats.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Summon Bats &nbsp; <img src="docs/img/spells/rklswordcircle.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Sword Circle &nbsp; <img src="docs/img/spells/rklsworddance.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Sword Dance |
| **Wolf**<br>`rklwolfspells` | <img src="docs/img/spells/rklwolfdashstrike.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Dash Strike &nbsp; <img src="docs/img/spells/rklwolfhowl.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Howl &nbsp; <img src="docs/img/spells/rkljumpattack.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Jump Attack &nbsp; <img src="docs/img/spells/rklwolfjumpspin.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Jump Spin &nbsp; <img src="docs/img/spells/rklrushattack.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Rush Attack &nbsp; <img src="docs/img/spells/rklscratch.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Scratch &nbsp; <img src="docs/img/spells/rklwolfslash.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Slash &nbsp; <img src="docs/img/spells/rklwolfspecial.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Special Combo &nbsp; <img src="docs/img/spells/rklwolfstomp.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Stomp &nbsp; <img src="docs/img/spells/rklwolfsummon.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Summon Wolf &nbsp; <img src="docs/img/spells/rklteleportstrike.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Teleport Strike &nbsp; <img src="docs/img/spells/rklwolftransform.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Transform &nbsp; <img src="docs/img/spells/rkltransformfourleg.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Transform Four Leg |
| **Conjure**<br>`rklconjurespells` | <img src="docs/img/spells/rklhammer.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Hammer of God &nbsp; <img src="docs/img/spells/rklrockthrow.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Rock Throw &nbsp; <img src="docs/img/spells/rklshieldthrow.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Shield Throw &nbsp; <img src="docs/img/spells/rklsummonsword.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Summon Sword |
| **Control**<br>`rklcontrolspells` | <img src="docs/img/spells/rklprisonhand.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Prison Hand &nbsp; <img src="docs/img/spells/rklprisontree.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Prison Tree &nbsp; <img src="docs/img/spells/rklstonewall.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Stone Wall |
| **Mobility**<br>`rklmobilityspells` | <img src="docs/img/spells/rkldash.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Dash &nbsp; <img src="docs/img/spells/rklfly.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Fly &nbsp; <img src="docs/img/spells/rklportal.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Portal &nbsp; <img src="docs/img/spells/rklsuperjump.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Super Jump &nbsp; <img src="docs/img/spells/rklspellsuperportal.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Super Portal &nbsp; <img src="docs/img/spells/rklsuperspeed.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Super Speed &nbsp; <img src="docs/img/spells/rklteleport.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Teleport |
| **Stealth**<br>`rklstealthspells` | <img src="docs/img/spells/rklinvisibility.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Invisibility &nbsp; <img src="docs/img/spells/rklsmokescreen.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Smoke Screen &nbsp; <img src="docs/img/spells/rklsmoketransform.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Smoke Transform |
| **Support**<br>`rklsupportspells` | <img src="docs/img/spells/rklflashtarget.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Flash Target &nbsp; <img src="docs/img/spells/rklheal.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Heal &nbsp; <img src="docs/img/spells/rklhealaoe.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Heal AoE &nbsp; <img src="docs/img/spells/rklhealtime.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Heal over Time &nbsp; <img src="docs/img/spells/rklprotego.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Protego &nbsp; <img src="docs/img/spells/rklresurrect.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Resurrect &nbsp; <img src="docs/img/spells/rklslowtarget.webp" width="28" height="28" alt="" align="absmiddle">&nbsp;Slow Target |

Search them, see their numbers and copy their start lines in the
**[spell browser](https://rklgaming.github.io/spellsystem/#spells)**.

## Admin commands

Type them in the server console (txAdmin: Live Console) without a slash, or in game with a slash if you are an admin.

| Command | What it does |
|---|---|
| `/arcana` | open the Architect editor (in game) |
| `/portal` | a player's saved places for Super Portal (players who know the spell) |
| `/spelltest` | admin test menu: try any spell (switch it on first: Architect > Settings > SPELL TEST) |
| `/heals <id>` | full health and mana (and hunger and thirst with esx_status) |
| `/arcana_area` | where spells work where you stand; prints a ready zone line |
| `/mockbattle 4` | NPC teams fight with spells (switch it on in Settings first; `/mockbattle stop`) |
| `arcana_give <id> <spell>` | teach a player a spell (`arcana_take` removes it) |
| `arcana_giveall <id>` / `arcana_giveschool <id> <school>` | teach every spell, or every spell of one school (`arcana_takeschool`, `arcana_takeall <id> confirm` take them) |
| `arcana_points <id> <amount>` / `arcana_xp <id> <amount>` | give skill points / XP |
| `arcana_tome <id> <spell>` | give a spell tome item |
| `arcana_player <id>` | show a player's level and spells |
| `arcana_respec <id>` | give a player all their tree points back |
| `setclass <id> <class>` | give a player a class (`setclass 12 pyromancer,cryomancer` for two, `none` for no class) |
| `addclass` / `removeclass <id> <class>` | add or remove one class; `checkclass <id>` shows them |
| `treeaccess add <tree> <id>` | give a player a patron (donator) tree (`remove`, `list <tree>`) |
| `spellaccess add <spell> <id>` | give a player a patron (donator) spell (`remove`, `list <spell>`) |
| `arcana_classes` | the class system: `on`, `off`, `max <n>`, `pick on/off`, `setup` (one class per school), `paths` (add the class paths) |
| `arcana_export` | back up all spells and trees to a file |
| `arcana_cleanslate confirm` | empty the school trees to build your own (spells stay known; classes go; a backup is written first) |

`<id>` = the player's server id (txAdmin's player list), or `me` in game. All commands:
[the guide](https://rklgaming.github.io/spellsystem/#commands).

## More

* **[The step-by-step guide](https://rklgaming.github.io/spellsystem/)**: pictures with explanations, every
  spell, how-to recipes, settings, problems & fixes, and every word explained.
* **[Spells from other scripts](docs/external-spells.md)**: add any spell script to the grimoire without editing it.
* **[Make your own spell](docs/making-spells.md)** (advanced): the spell format and every setting.
* For script developers: exports and events are in
  [the guide's developer section](https://rklgaming.github.io/spellsystem/#api).
