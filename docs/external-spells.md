# Spells from other scripts

Add a spell script made by someone else (any format) to the grimoire WITHOUT editing that script. Players learn it in
a skill tree, put it on the hotbar and pay mana and cooldowns like any other spell.

[Back to the guide](https://rklgaming.github.io/spellsystem/#external) (it asks you 3 questions and fills in the
form for you) · [Make your own spell](making-spells.md)

## The short version (no coding)

1. Install the other script like any script and start it (`ensure` in server.cfg).
2. Find how players start that spell now: a chat command, a key, an item, or what its readme says.
3. Turn that old way off in its settings, so nobody casts it for free.
4. In game type `/arcana` > **Spells** > **+ NEW SPELL**, pick **Cast through** (Command, Event, Export ...), choose
   the script, set mana and cooldown, press **SAVE · LIVE**, then **TEST CAST**.
5. Make it learnable: put it in a skill tree, or give it with `arcana_give`.

<img src="img/arch_ext_event.webp" alt="The Architect form for a spell from another script" width="900">

*The Architect form for a spell from another script. The "Call preview" line shows exactly what will be called.*

The rest of this page explains each step in detail, with eight copy-paste examples.

## Contents

1. [Before you start](#1-before-you-start)
2. [How it works](#2-how-it-works)
3. [Find how the script is started](#3-find-how-the-script-is-started)
4. [Switch off the script's own way to start it](#4-switch-off-the-scripts-own-way-to-start-it)
5. [Add the spell in the Architect](#5-add-the-spell-in-the-architect)
6. [Let players learn it](#6-let-players-learn-it)
7. [Server calls (admin only)](#7-server-calls-admin-only)
8. [Icons](#8-icons)
9. [Or: add spells with a file](#9-or-add-spells-with-a-file)
10. [Examples](#10-examples)
11. [When something does not work](#11-when-something-does-not-work)
12. [Argument tokens](#12-argument-tokens)

## 1. Before you start

* The whole system is ONE resource, `rklspellcore` (the engine plus the grimoire in `rklspellcore/arcana/`), plus one
  small resource per spell. Your server.cfg starts them in this order:

  ```cfg
  ensure oxmysql
  ensure rklspellcore
  ensure [spells]
  ```

* The in-game editor is the **Architect**: type `/arcana` (or open the grimoire with **J** and pick the Architect
  tab). It needs an editor role. Give yourself the admin role in server.cfg:

  ```cfg
  add_ace group.admin arcana.admin allow
  ```

  Roles: `arcana.admin` (everything), `arcana.designer` (spells, schools, trees), `arcana.builder` (altars, shops),
  `arcana.teacher` (give spells to players), `arcana.viewer` (look only). Some steps below need **admin**.

* Try new spells on a test server or at a quiet time. Every Architect save is live for all players at once (no
  restart), and every change can be undone in Architect > History.

## 2. How it works

When a player presses a hotbar key, our server checks the spell (known, level, job, weapon, mana, cooldown) and takes
the mana. Then our system **calls the other script for you**, the same way that script is normally started: an event,
an export or a command. You tell the Architect which one, and in which order the script wants its numbers (damage,
radius, range, rank, target point). The other script then plays its own effect.

You can also let **our server deal the damage** (hits "ours") when the other script is only an effect, or when you
switch its own damage off. Then every hit is checked by our server like our own spells.

## 3. Find how the script is started

1. Install the script like any resource and `ensure` it in server.cfg. It keeps streaming its own models, particles
   and animations from its own folder: copy nothing into rklspellcore.
2. Look in this order:
   1. its readme / documentation / config file: most scripts list their command, key, event or export;
   2. its `config.lua`: look for `Command`, `Key`, `Event`;
   3. its client and server Lua files (open them with any text editor and search):

      | search for | it means | use in the Architect |
      |---|---|---|
      | `RegisterCommand('fireball'` | a chat command `/fireball` | Cast through **Command**, `fireball` |
      | `RegisterCommand('+fireball'` + `RegisterKeyMapping` | a key binding | **Command**, `+fireball` |
      | `RegisterNetEvent('xs_fire:cast'` in a **client** file | a client event | **Event**, side **Client** |
      | `RegisterNetEvent('xs_fire:cast'` in a **server** file, and the client file has `TriggerServerEvent('xs_fire:cast'` | a server event sent by the player | **Event**, side **Server (sent by the caster)** |
      | `exports('CastFire'` in a **client** file | a client export | **Export**, side **Client** |
      | `exports('CastFire'` in a **server** file | a server export | **Export**, side **Server** (admin + allow list, see 7) |

   4. Look at **what the function takes**, e.g. `function(damage, aoe, radius, range, level)` or `function(coords)`
      or `function(data)`. That is your argument list.

Tip: once you pick the **Spell resource** in the Architect, the event / export / command fields suggest the names it
finds in the script. Escrowed (encrypted) scripts show "This resource's files are locked (escrow): type the names
yourself": use their readme then.

## 4. Switch off the script's own way to start it

If the script still has its own key, command or item, players can use it **for free** (no mana, no cooldown, no skill
tree). Turn its key / command / item off in its config (options such as `Config.Command = false` or
`Config.Keybind = false`). If it has no option, it still works through the grimoire, but players who know the command
can skip the grimoire.

If you choose **hits: ours**, also turn the script's own damage off (`Damage = 0`, `EnableDamage = false` ...), or
players get hurt twice.

## 5. Add the spell in the Architect

`/arcana` > **Spells** > **New spell**. (Prefer a file? Section 9 takes exactly the same values.)

1. **Name, school, icon, description.** The school decides its colour and where it is listed. Icon: see 8.
2. **Cast through**: Event, Export, Command or Hook (your own bridge script). "RKL spell (our format)" is for our
   own spells only.
3. **Spell resource**: the other script's folder name (the list shows every resource on the server, ours marked RKL).
4. **What to call**:
   * Event: the **Side** ("Client event (TriggerEvent on the caster)", "Server event sent by the caster
     (TriggerServerEvent)" or "Server event sent by our server", see 7) and the **Event name**.
   * Export: the **Side** ("Client export (on the caster)" or "Server export (on our server)", see 7) and the
     **Export name**.
   * Command: the command **without the slash** (`fireball`, or `+fireball` for a key binding, then also **Key
     release after (ms)**). Only commands that resource registers itself are accepted.
   * Hook: the form shows the two event names your bridge listens to (example 7).
5. **Arguments**: pick a **preset** that matches what the function takes, or build the list row by row:

   | preset | sends | for scripts like |
   |---|---|---|
   | none | nothing | `RegisterCommand('fireball', function() ... end)` |
   | skill | damage, true, radius, range, rank | `function(damage, aoe, radius, range, level)` (old skill-system spells) |
   | rkl | skill + the cast ticket | our own spells |
   | coords | the target point | `function(coords)` |
   | table | one table with every number | `function(data)` using `data.damage`, `data.target` ... |
   | custom | your own rows | anything else |

   A row is a **token** (a number of this cast, see 12), a fixed **number**, **text**, **true/false**, **nothing**
   (nil), or a **table with the script's own key names** (for `function(opts)` using `opts.coords`, `opts.size` ...).
   The **CALL PREVIEW** under the list shows exactly what will be called, e.g.
   `TriggerEvent('xs_fire:cast', 55, true, 3.5, 60, 2)`.
6. **Aim**: **Where the camera looks** (default; good when the script aims by itself), **Ground marker** (the player
   places a circle, E casts, BACKSPACE cancels and gives the mana back), or **On the caster** (buffs, heals, rings
   around you). The target point is limited to the spell's range by our server.
7. **Cast bar (s)**: a cancellable bar before the spell goes off (0 = none). Leave it at 0 when the script has its own
   cast time. Optional: an **animation during the bar** (dictionary, clip, flag), **Can move**, **Hand glow**, **Cast
   sound**.
8. **Hits**:
   * **The script deals its own damage** (default): our server does not see its hits.
   * **Our server deals the damage**: the script only draws the effect; our server hits everything inside the radius
     at the target (or around the caster) after **Hit delay** ms. **Shape**: Sphere (around the point) or Line (from
     you to the point: beams, breaths). Set hits per victim, time between hits, a status, knockback, ragdoll chance.
     The **SERVER CAPS** (empty = 4x damage, 2.5x radius, 1.5x range) stop any cheated number.
9. **Numbers**: **Mana**, **Cooldown (s)**, **Cast lock (s)** (how long the player cannot cast anything else: at least
   the cast bar), **Damage**, **Range (m)**, **Radius (m)**.
10. **Ranks**: each row adds to the numbers at rank II, III ... (e.g. +5 damage, -0.5 cooldown).
11. **Requirements** (optional): weapon in hand, job, minimum level.
12. **Save**, then **Test**: the window closes and the spell goes off with the draft's numbers (no mana).

The spell list marks these spells with **EXT**.

## 6. Let players learn it

A saved spell is not learnable yet. Pick one or more:

* **Skill tree**: Architect > Skill trees > pick a tree > drag a **Spell node** from the palette, choose the spell,
  connect it to the node it needs, **Save tree**.
* **Give it**: Architect > Players > Give, or the console `arcana_give <player id> <spell id> [rank]`.
* **Tome item** (ox_inventory): `arcana_tome <player id|me> <spell id>`, or from a script
  `exports.rklspellcore:GiveTome(src, 'spell_id')`.
* **Shop / altar**: Architect > Shops (an item of kind tome / learn) or Altars ("teaches").

Players then open the grimoire (**J**) > **Loadout**, drag the spell onto a hotbar slot, hold **right mouse** and press
the slot key.

## 7. Server calls (admin only)

"Server event sent by our server" and "Export, side Server" are the SAFEST kind: only the grimoire can start the spell.
Because these calls run with server rights, two locks protect your server:

1. only the **admin** role can save them, and
2. the resource must be listed in `rklspellcore/arcana/external_spells.lua`:

   ```lua
   ExternalSpells.ServerResources = { 'holy_smite' }
   ```

   then restart the server (or `ensure rklspellcore`).

## 8. Icons

* **An icon pack (recommended)**: a tiny resource you can restart on its own.

  ```
  resources/[spells]/rkl_spell_icons/fxmanifest.lua
  resources/[spells]/rkl_spell_icons/icons/icewall.png      (square PNG, 128 or 256 px)
  ```

  ```lua
  -- rkl_spell_icons/fxmanifest.lua
  fx_version 'cerulean'
  game 'gta5'
  files { 'icons/*.png' }
  ```

  In the Architect's icon picker type `nui://rkl_spell_icons/icons/icewall.png` and press **USE**. After adding PNGs:
  `refresh` and `ensure rkl_spell_icons`. An icon the other script already ships works the same way:
  `nui://<its folder>/<path inside it>`.
* **Our icon folder**: copy the PNG to `rklspellcore/arcana/web/icons/`, add its file name to
  `rklspellcore/arcana/web/icons/index.json`, then restart the server.

A `nui://...` path is shown as it is, a plain file name comes from `rklspellcore/arcana/web/icons/`, and anything else
with `://` (web addresses) or `..` shows no image; the server refuses to save such an icon.

## 9. Or: add spells with a file

`rklspellcore/arcana/external_spells.lua` (server only). Each entry is a spell, added at server start.
`sync = 'add'` (default) adds it only when the spell does not exist yet, so later Architect edits are kept;
`sync = 'file'` makes the file win at every start. `node` (optional) puts it into a skill tree as the node
`<id>_node` (only when that node does not exist yet; every node in `requires` and the tree must exist).

```lua
ExternalSpells = {
    Enabled = true,
    ServerResources = { },          -- see 7
    Spells = {
        -- paste entries from the examples below here
    },
}
```

Fields of an entry: `id` (a-z 0-9 _, unique), `label`, `school` (an existing school id: open the school in the
Architect to see it), `element`, `icon`, `description`, `cast = {...}`, `base = { damage, mana, cooldown, wait, range,
radius }`, `ranks = { {...}, ... }`, `requirements = { minLevel, jobs, weapons }`, `node`, `sync`. A wrong entry is
skipped and the server console says why.

## 10. Examples

The script names below are made up; replace them with your script's names.

**1. Client event, old skill-system arguments.** The script's client file:

```lua
RegisterNetEvent('xs_firebolt:cast', function(damage, aoe, radius, range, level)
    -- ... draws and damages ...
end)
```

```lua
{
    id = 'ext_firebolt', label = 'Firebolt', school = 'fire', element = 'fire', icon = 'nui://rkl_spell_icons/icons/firebolt.png',
    description = 'A quick bolt of fire.',
    cast = { resource = 'xs_firebolt', via = 'event', side = 'client', event = 'xs_firebolt:cast', args = 'skill', aim = 'camera' },
    base = { damage = 40, mana = 8, cooldown = 2.5, wait = 1.0, range = 50, radius = 3 },
    ranks = { { damage = 5 }, { damage = 5 }, { damage = 5, cooldown = -0.5 } },
},
```

**2. Server event the script's client normally sends, with a target point.**

```lua
-- the script: client
TriggerServerEvent('sky_meteor:fall', coords)
-- the script: server
RegisterNetEvent('sky_meteor:fall', function(coords) local src = source --[[ ... ]] end)
```

```lua
{
    id = 'ext_meteor', label = 'Meteor', school = 'fire', element = 'fire',
    cast = { resource = 'sky_meteor', via = 'event', side = 'server', event = 'sky_meteor:fall',
             args = { { t = 'target' } }, aim = 'marker', channel = 1.5,
             anim = { dict = 'magic@motions_both_hands_lift_up', clip = 'magic@motions_both_hands_lift_up_clip' } },
    base = { damage = 0, mana = 30, cooldown = 20, wait = 2.0, range = 60, radius = 6 },
},
```

**3. Client export that takes a table with its own key names.**

```lua
-- the script
exports('CastSpell', function(name, opts) -- opts.coords, opts.size, opts.power
end)
```

```lua
{
    id = 'ext_frost_nova', label = 'Frost Nova', school = 'water', element = 'ice',
    cast = { resource = 'magic_pack', via = 'export', side = 'client', export = 'CastSpell', aim = 'self',
             args = { { v = 'frost_nova' }, { map = { coords = 'target', size = 'radius', power = 'damage' } } } },
    base = { damage = 35, mana = 15, cooldown = 10, wait = 1.0, range = 0, radius = 6 },
},
```

**4. A chat command.** The script: `RegisterCommand('icewall', function(source, args) local size = tonumber(args[1]) ...`

```lua
{
    id = 'ext_icewall', label = 'Ice Wall', school = 'water', element = 'ice',
    cast = { resource = 'cool_icewall', via = 'command', command = 'icewall', args = { { t = 'radius', int = true } }, aim = 'camera' },
    base = { damage = 0, mana = 20, cooldown = 12, wait = 1.0, range = 25, radius = 4 },
    node = { tree = 'water', x = 3, y = 3, requires = { 'n_ice_blast' }, cost = 1, max = 3 },   -- a node of the default Water tree
},
```

A key binding (`RegisterCommand('+shield', ...)` + `RegisterKeyMapping`): `via = 'command', command = '+shield',
holdMs = 100` (the key is "released" after 100 ms). The command must belong to that script: our system refuses to run
commands of other resources.

**5. Server export (admin, allow list).** The script's server file: `exports('Smite', function(src, targetId, damage) ... end)`

```lua
ExternalSpells.ServerResources = { 'holy_smite' }
-- entry:
{
    id = 'ext_smite', label = 'Smite', school = 'light', element = 'light',
    cast = { resource = 'holy_smite', via = 'export', side = 'server', export = 'Smite',
             args = { { t = 'source' }, { t = 'target_player' }, { t = 'damage' } }, aim = 'camera' },
    base = { damage = 60, mana = 25, cooldown = 15, wait = 1.0, range = 40, radius = 2 },
},
```

**6. An effect-only script, OUR server deals the damage.** The script only draws a bolt:
`TriggerEvent('fx_lightning:draw', coords)` (its own damage switched off).

```lua
{
    id = 'ext_thunderclap', label = 'Thunderclap', school = 'storm', element = 'electric',
    cast = { resource = 'fx_lightning', via = 'event', side = 'client', event = 'fx_lightning:draw', args = 'coords',
             aim = 'marker', channel = 1.0, hits = 'ours',
             hit = { delay = 400, at = 'target', count = 1, status = 'shock', knockback = 4 } },
    base = { damage = 70, mana = 25, cooldown = 9, wait = 1.5, range = 45, radius = 4 },
},
```

**7. Hook + your own small bridge** (for scripts that need several calls or a strange argument). The entry:
`cast = { resource = 'wizard_pack', via = 'hook' }`. Then make a resource `my_spell_bridge`:

```lua
-- my_spell_bridge/fxmanifest.lua
fx_version 'cerulean'
game 'gta5'
client_script 'client.lua'
server_script 'server.lua'
```

```lua
-- my_spell_bridge/client.lua: runs on the caster after our server approved the cast
AddEventHandler('rklspellcore:externalCast', function(spellId, data)
    -- data = { spell, label, damage, radius, range, rank, mana, cooldown, ticket, source, caster, heading,
    --          target, targetPlayer, targetNet }
    if spellId == 'ext_lumos' then
        exports.wizard_pack:SetWand(true)
        TriggerEvent('wizard_pack:spell', 'lumos', data.target)
    end
end)
```

```lua
-- my_spell_bridge/server.lua: runs on the server for the same cast (src = the caster)
AddEventHandler('rklspellcore:externalCastServer', function(src, spellId, data)
    if spellId == 'ext_lumos' then
        -- server-side work, e.g. a log or a server export of the script
    end
end)
```

**8. One of OUR spells added by file** (e.g. a spell you made yourself): `via = 'rkl'`, and the `id` MUST be the same
as `Config.Spell.id` in that spell's `shared/config.lua`:

```lua
{
    id = 'frost_ball', label = 'Frost Ball', school = 'water', element = 'ice', icon = 'frost_ball.png',
    cast = { resource = 'rklfrostball', via = 'rkl', event = 'rklfrostball:start' },
    base = { damage = 50, mana = 10, cooldown = 3, wait = 2, range = 60, radius = 3.5 },
},
```

## 11. When something does not work

| what you see | why / what to do |
|---|---|
| "That spell's magic is not running on the server." | the resource is stopped or misspelled: `ensure <name>`, check the Spell resource field |
| "That spell's magic is not running on your game." | it started on the server but not for that player (a client error in that script): check F8 |
| "That spell's command does not belong to its resource." | the command name is wrong, or it belongs to another resource |
| nothing happens, mana is spent | wrong event / export name or side, or the script needs other arguments: compare with section 3, use the call preview; F8 / the server console shows `[rklspellcore] external <spell>: ...` errors |
| the script ignores our damage / range | it does not read arguments, or reads them in another order: fix the argument rows; some scripts always use their own numbers (then only mana and cooldown come from us) |
| players cast it without mana | its own key / command / item is still on (section 4) |
| people get hit twice | hits "ours" while the script still deals damage: switch the script's damage off (section 4) |
| "server calls need the admin role" / "add ... to ServerResources" | section 7 |
| the marker closes and the spell fails | Settings > Ticket life is shorter than marker + cast bar: raise it to 20000 ms or more |
| Save says "spell.cast.args[2]: unknown token ..." | a typo in a token name: see the token list below |

## 12. Argument tokens

| token | value |
|---|---|
| `damage` `radius` `range` `rank` | this cast's numbers (rank + skill-tree bonuses), checked by our server |
| `mana` `cooldown` | mana paid / cooldown started |
| `aoe` | `true` (old skill-system argument) |
| `ticket` | the cast ticket id |
| `spell` `label` `element` | the spell's id / name / element |
| `source` | the caster's server id |
| `ped` | the caster's ped |
| `caster` | the caster's position (vector3) |
| `heading` | the caster's heading |
| `target` | the aim point (vector3), limited to the range |
| `target_x` `target_y` `target_z` | its parts |
| `target_table` | `{ x, y, z }` (for scripts that cannot take a vector3) |
| `target_player` | server id of the nearest other player at the point (within the radius), or nil |
| `target_ped` | (client sides only) the nearest ped at the point, or nil |
| `target_net` | network id of that ped, or nil |
| `all` | one table with all of the above |
| `nil` | nothing (nil) |

A token row may have `mul` (multiply), `add` (add) and `int = true` (round to a whole number):
`{ t = 'damage', mul = 0.5, int = true }`. Fixed values: `{ v = 12 }`, `{ v = 'fire' }`, `{ v = true }`.
A table with the script's own keys: `{ map = { coords = 'target', size = 'radius', silent = { v = true } } }`.
