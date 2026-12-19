/* RKL Spell System guide: spell browser, install checklist, config explorer, external spell builder, search. */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem('rklguide.' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('rklguide.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };

  // ------------------------------------------------------------------ reference data
  const ELEMENTS = {
    fire: ['Fire', '#ff7a33'], water: ['Water', '#3f9dff'], ice: ['Ice', '#7fd3f7'], earth: ['Earth', '#b88a4f'],
    rock: ['Rock', '#9c8f7b'], electric: ['Electric', '#e8cf3a'], light: ['Light', '#f0c95a'], dark: ['Dark', '#9b7fd4'],
    blood: ['Blood', '#d8433a'], storm: ['Storm', '#6f9fe8'], siren: ['Siren', '#3fc9b8'], void: ['Void', '#4fc46e'],
    arcane: ['Arcane', '#c99a3a'], beast: ['Beast', '#9aa7b4'],
  };
  const GROUPS = {
    blast: 'Blast', ball: 'Ball', shoot: 'Shoot', breath: 'Breath', circle: 'Circle', snakes: 'Snake',
    'summon element': 'Summon', 'game spired': 'Game-Inspired', vamp: 'Vampire', wolf: 'Wolf', conjure: 'Conjure',
    control: 'Control', mobility: 'Mobility', stealth: 'Stealth', support: 'Support',
  };
  const ARCH = {
    projectile: 'Models or orbs fly to the point and burst there (counts, arcs, serpents, growing balls, salvos).',
    blast: 'A staged detonation at the marker: a circle, imploding rings, then a dome, spire and crown of props.',
    cone: 'A breath pouring from the mouth; the caster is rooted and the breath follows the camera.',
    nova: 'A ring bursting out around the caster or the point.',
    column: 'A standing column, tornado or pillar that hurts while it lasts.',
    strike: 'A storm cloud gathers over the mark and bolts rain down.',
    beam: 'A ray from the hand to the point.',
    pull: 'Grabs a body and drags it to the caster.',
    drain: 'Hurts at the point and heals the caster from the hits.',
    eruption: 'A long build-up, then a big dome bursts.',
    swarm: 'A flock (bats) attacks the point.',
    blades: 'Conjured swords orbit the caster or fly at the target.',
    buff: 'A timed effect on the caster: speed, invisibility, a big jump, no fall damage.',
    dash: 'Dash or teleport to the point and strike there.',
    combo: 'A melee chain with lunges, slash marks and ground-cracking finishers.',
    summon: 'Creatures appear in a staged circle, follow the caster and attack on command.',
    transform: 'Turn into another model for a while (with a cinematic change and a revert effect).',
    trap: 'Holds the victim in place; the server owns how long. A shield (Protego) frees them.',
    wall: 'Raises a stone wall with real collision.',
    flight: 'Free flight like a winged mount: W A S D, SHIFT up, CTRL down, E lands.',
    portal: 'Opens a portal pair and moves the caster through it.',
    superportal: 'Two stone gates: one in front of the caster, one at a place the player saved. Code of its own in the Mobility pack, not for your own spells.',
    heal: 'Heals the caster; the server applies the amount.',
  };
  const STATUS = [
    ['burn', '4 s', 'Damage over time (3 every second). No flames on the body.'],
    ['bleed', '5 s', 'Damage over time (2 every second).'],
    ['chill', '3 s', 'Moves at 60 % speed.'],
    ['freeze', '1.5 s', 'Rooted in place.'],
    ['soak', '3 s', 'Moves at 80 % speed.'],
    ['shock', '0.9 s', 'Short stun (ragdoll).'],
    ['stagger', '0.7 s', 'Knocked off balance (ragdoll).'],
    ['blind', '2.5 s', 'Screen effect on the victim.'],
    ['daze', '3 s', 'Moves at 70 % speed plus a screen effect.'],
  ];

  // [key, default, description, group]
  // ------------------------------------------------------------------ class spells (the 20 class packs, assets/classspells.json)
  let CLASSES = [];
  let CSPELLS = [];
  const cfilt = { q: '', cls: 'all', cat: 'all' };
  function initClassSpells(data) {
    CLASSES = data.classes || [];
    CSPELLS = CLASSES.flatMap((k) => k.spells.map((s) => Object.assign({ cls: k }, s)));
    const chips = $('#classChips'); if (!chips) return;
    chips.innerHTML = '<button class="chip on" data-c="all">All</button>' + CLASSES.map((k) => '<button class="chip" data-c="' + esc(k.pack) + '">' +
      esc(k.label) + ' <span class="count">' + k.spells.length + '</span></button>').join('');
    chips.addEventListener('click', (e) => {
      const b = e.target.closest('.chip'); if (!b) return;
      cfilt.cls = b.dataset.c;
      $$('.chip', chips).forEach((c) => c.classList.toggle('on', c === b));
      drawClassSpells();
    });
    const cats = Array.from(new Set(CSPELLS.map((s) => s.category))).sort();
    $('#clsCat').innerHTML = '<option value="all">Every kind</option>' + cats.map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('');
    $('#clsCat').addEventListener('change', (e) => { cfilt.cat = e.target.value; drawClassSpells(); });
    $('#clsSearch').addEventListener('input', (e) => { cfilt.q = e.target.value.trim().toLowerCase(); drawClassSpells(); });
    $('#clsGrid').addEventListener('click', (e) => { const b = e.target.closest('.spell'); if (b) openClassSpell(b.dataset.key); });
    const n = $('#tabClsN'); if (n) n.textContent = CSPELLS.length;
    drawClassSpells();
  }
  function cmatch(s) {
    if (cfilt.cls !== 'all' && s.cls.pack !== cfilt.cls) return false;
    if (cfilt.cat !== 'all' && s.category !== cfilt.cat) return false;
    if (cfilt.q) {
      const hay = [s.label, s.id, s.description, s.element, s.category, s.type, s.cls.label, s.cls.pack].join(' ').toLowerCase();
      return cfilt.q.split(/\s+/).every((w) => hay.includes(w));
    }
    return true;
  }
  function drawClassSpells() {
    const list = CSPELLS.filter(cmatch);
    $('#clsCount').textContent = list.length + ' of ' + CSPELLS.length + ' class spells';
    $('#clsGrid').innerHTML = list.map((s) => {
      const el = ELEMENTS[s.element] || [s.element, '#999'];
      return '<button class="spell" style="--el:' + el[1] + '" data-key="' + esc(s.cls.pack + ':' + s.id) + '">' +
        (s.icon ? '<img class="sico" src="' + esc(s.icon) + '" alt="" width="48" height="48" loading="lazy">' : '<span class="sico"></span>') +
        '<span class="sbody"><b>' + esc(s.label) + '</b><span class="meta">' + esc(s.cls.label) + ' class</span>' +
        '<span class="tags"><span class="tag el">' + esc(el[0]) + '</span><span class="tag">' + esc(s.category) + '</span></span></span></button>';
    }).join('') || '<p class="count">No class spell matches. Clear the search or pick "All".</p>';
    const k = CLASSES.find((x) => x.pack === cfilt.cls);
    $('#clsPassives').innerHTML = k ? '<h4>' + esc(k.label) + ': passives and keystone</h4><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Kind</th><th>Ranks</th><th>What it gives</th></tr></thead><tbody>' +
      k.passives.map((p) => '<tr><td><b>' + esc(p.label) + '</b></td><td>' + (p.kind === 'keystone' ? 'Keystone' : 'Passive') + '</td><td>' + esc(p.ranks) +
        '</td><td>' + esc(p.description) + '</td></tr>').join('') + '</tbody></table></div>' : '';
  }
  function openClassSpell(key) {
    const s = CSPELLS.find((x) => x.cls.pack + ':' + x.id === key); if (!s) return;
    const el = ELEMENTS[s.element] || [s.element, '#999'];
    const d = $('#spellDlg');
    $('#dlgTitle').innerHTML = (s.icon ? '<img class="dico" src="' + esc(s.icon) + '" alt="" width="56" height="56" style="--el:' + el[1] + '">' :
      '<span style="color:' + el[1] + '">&#9670;</span> ') + esc(s.label);
    $('#dlgSub').textContent = s.cls.label + ' class · pack ' + s.cls.pack + ' · ' + el[0] + ' · ' + s.category;
    $('#dlgBody').innerHTML =
      '<p>' + esc(s.description) + '</p>' +
      '<div class="kv">' +
      '<div><small>Damage</small>' + num(s.damage) + '</div>' +
      '<div><small>Radius</small>' + num(s.radius, ' m') + '</div>' +
      '<div><small>Range</small>' + num(s.range, ' m') + '</div>' +
      '<div><small>Mana</small>' + num(s.mana) + '</div>' +
      '<div><small>Cooldown</small>' + num(s.cooldown, ' s') + '</div>' +
      '<div><small>Ranks</small>' + num(s.ranks) + '</div>' +
      '</div>' +
      '<p class="count">Mana, cooldown and ranks are the grimoire defaults; change them in the Architect.</p>' +
      '<h4>How players get it</h4><ul>' +
      '<li>In the grimoire: the <b>' + esc(s.cls.label) + '</b> skill tree, with skill points. Any player may learn it unless you lock that tree to a class.</li>' +
      '<li>At an altar: <b>Teaches</b> &gt; <b>Class spells</b> &gt; ' + esc(s.cls.label) + '. Add <b>altar</b> to its node\'s <b>Learned by</b> first.</li>' +
      '<li>From an admin: <code>arcana_give me ' + esc(s.id) + '</code></li></ul>' +
      '<h4>server.cfg</h4><pre><code>ensure rklspellcore\nensure ' + esc(s.cls.pack) + '   # or ensure [spells]</code></pre>' +
      '<p class="count">Spell id <code>' + esc(s.id) + '</code> &middot; pack <code>' + esc(s.cls.pack) + '</code> &middot; try it in <code>/spelltest</code> &gt; CLASS SPELLS</p>';
    copyAll(d);
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  }
  function showClassTab() { const b = $('#tabCls'); if (b && !b.classList.contains('on')) b.click(); }

  const CONFIG = [
    // engine: rklspellcore/config.lua
    ['Config.Debug', 'false', 'Console prints for casts, hits and refusals.', 'Engine: general'],
    ['Config.SyncRange', '120.0', 'Every player within this many metres of the caster sees and hears the spell.', 'Engine: general'],
    ['Config.Cast.Lock', 'true', 'One spell at a time per player.', 'Engine: casting'],
    ['Config.Cast.MinInterval', '350', 'Milliseconds the server waits between two casts of the same player (anti-spam; real cooldowns live in the grimoire).', 'Engine: casting'],
    ['Config.Cast.AssetTimeout', '3000', 'Milliseconds to wait for an animation, particle or model before going on without it.', 'Engine: casting'],
    ['Config.Cast.FaceTarget', 'true', 'The caster turns to face the aim point when the spell is released.', 'Engine: casting'],
    ['Config.Cast.Bar.Enabled', 'true', 'The cancellable cast bar shown while a spell charges.', 'Engine: casting'],
    ['Config.Cast.Bar.CancelKey', '194', 'Control that breaks the cast (194 = BACKSPACE). A broken cast costs nothing.', 'Engine: casting'],
    ['Config.Cast.Bar.CancelOnRagdoll', 'true', 'Ragdolling breaks the cast.', 'Engine: casting'],
    ['Config.Cast.Bar.CancelOnHit', '{ Enabled = true, minDamage = 3, graceMs = 150 }', 'Taking a hit of at least minDamage breaks the cast.', 'Engine: casting'],
    ['Config.Aim.Enabled', 'true', 'The aim marker for targeted spells.', 'Engine: aim marker'],
    ['Config.Aim.Confirm', '38', 'Control that casts at the marker (38 = E).', 'Engine: aim marker'],
    ['Config.Aim.Cancel', '194', 'Control that cancels the marker (194 = BACKSPACE).', 'Engine: aim marker'],
    ['Config.Aim.AimButton', '25', 'Pressing the aim button (right mouse) again after letting go also cancels.', 'Engine: aim marker'],
    ['Config.Aim.MaxMs', '15000', 'The marker gives up after this many milliseconds (nothing is cast, nothing is paid).', 'Engine: aim marker'],
    ['Config.Aim.HandGlow', 'true', "The caster's hands glow while aiming (local only).", 'Engine: aim marker'],
    ['Config.Aim.Free.Mode', "'auto'", "'auto' = free aim (walls, bodies, the air) for projectile / beam / cone / blades and a ground marker for the rest; 'free' or 'ground' forces one for every spell.", 'Engine: aim marker'],
    ['Config.Aim.Marker.maxRadius', '14.0', 'Largest marker ring drawn.', 'Engine: aim marker'],
    ['Config.Aim.Marker.path', '{ ... }', 'The dashed flight path ribbon from the hand to the point (free aim).', 'Engine: aim marker'],
    ['Config.Aim.Marker.targets', '{ Enabled = true, max = 3 }', 'Small rings under up to 3 bodies inside the marker.', 'Engine: aim marker'],
    ['Config.Ticket.Required', 'false', 'true = refuse every cast that has no grimoire ticket (then /spelltest and outside callers need one too).', 'Engine: tickets'],
    ['Config.Damage.Players', 'true', 'Spells hurt other players.', 'Engine: damage'],
    ['Config.Damage.Npcs', 'true', 'Spells hurt NPCs and monsters.', 'Engine: damage'],
    ['Config.Damage.Self', 'false', 'The caster can be hit by their own spell.', 'Engine: damage'],
    ['Config.Damage.MaxPerHit', '500', 'Hard cap on one hit, whatever a client asks for.', 'Engine: damage'],
    ['Config.Damage.Tolerance', '4.0', 'Extra metres the server accepts on every distance check (lag).', 'Engine: damage'],
    ['Config.Damage.ArmorFirst', 'false', 'Damage goes to armour first.', 'Engine: damage'],
    ['Config.Damage.Indicator', 'true', 'Floating damage numbers for the caster.', 'Engine: damage'],
    ['Config.Status.Enabled', 'true', 'Built-in status effects (burn, bleed, chill, freeze, soak, shock, stagger, blind, daze). Each can be tuned here.', 'Engine: status effects'],
    ['Config.Fx.Particles', 'true', 'false = no particles at all (models and sounds only).', 'Engine: effects'],
    ['Config.Fx.Models', 'true', 'false = no 3D spell props (particles only).', 'Engine: effects'],
    ['Config.Fx.MaxModels', '96', 'Most spell props alive at once on one client.', 'Engine: effects'],
    ['Config.Fx.Scale', '1.0', 'Every particle size is multiplied by this.', 'Engine: effects'],
    ['Config.Fx.ScreenFx', 'true', 'Camera shake and screen effects near impacts.', 'Engine: effects'],
    ['Config.Fx.Light', 'false', 'Keep false: spells never cast dynamic lights.', 'Engine: effects'],
    ['Config.Sound.Enabled', 'true', 'Spell sounds.', 'Engine: sounds'],
    ['Config.Sound.Volume', '0.55', 'Master volume 0 to 1.', 'Engine: sounds'],
    ['Config.Sound.MaxDistance', '45.0', 'Metres at which a spell sound fades out.', 'Engine: sounds'],
    ['Config.Bridges.Protego', "'rklprotego'", 'A shield resource that can block hits (used only while it is started; false = never).', 'Engine: bridges'],
    ['Config.Bridges.StatusEffect', 'false', "A status resource to send statuses to instead of the built-in ones.", 'Engine: bridges'],
    ['Config.Bridges.SpawnMonster', "'rklspawnmonster'", 'Monster kills and loot are reported to this resource (only while it is started).', 'Engine: bridges'],
    ['Config.TestCommand', "'spelltest'", 'Admin test command: /spelltest opens the test menu, /spelltest <pack>:<spell> casts at once (e.g. rklblastspells:fire_blast), /spelltest list prints every spell. Only while Architect > Settings > SPELL TEST is on (off on a new server).', 'Engine: test menu'],
    ['Config.TestMenu.Order', "{ 'Blast', 'Ball', ... }", 'Tab order in the test menu.', 'Engine: test menu'],
    ['Config.TestMenu.AutoNext', 'false', 'After a cast the selection moves to the next spell.', 'Engine: test menu'],
    ['Config.Clash.Enabled', 'true', 'Spell clash: a ball, shot, snake, thrown weapon or beam fired back at a caster locks with that caster\'s spell and the two hammer a bar. false = no clashes.', 'Engine: spell clash'],
    ['Config.Clash.Keys', '{ 24, 38 }', 'What a clasher hammers (24 = left mouse, 38 = E). KeyLabel is the text on the bar.', 'Engine: spell clash'],
    ['Config.Clash.Ms', '7000', 'Milliseconds a clash lasts at most; then the one ahead wins (dead even = both spells burst, nobody is hurt).', 'Engine: spell clash'],
    ['Config.Clash.Window', '1200', 'The second caster must fire within this many milliseconds of the first.', 'Engine: spell clash'],
    ['Config.Clash.MinDistance / MaxDistance', '5.0 / 45.0', 'Metres between the two casters for a clash.', 'Engine: spell clash'],
    ['Config.Clash.MaxPresses', '12', 'Presses a second that count (more are dropped, so a macro gains nothing).', 'Engine: spell clash'],
    ['Config.Clash.PowerShare', '0.35', 'How much the stronger spell\'s damage weighs on each press (0 = presses only).', 'Engine: spell clash'],
    ['Config.Clash.WinDamage', '1.5', 'The loser takes this many times the winner\'s spell damage (never past Config.Damage.MaxPerHit), and is thrown back (Knockback, Ragdoll).', 'Engine: spell clash'],
    ['Config.Clash.Cooldown', '8000', 'Milliseconds before the same caster can clash again.', 'Engine: spell clash'],
    ['Config.Clash.Npc', '{ Enabled = true, Chance = 0.5, ... }', 'NPC fighters (mock battles) clash too: how often a pair clashes and how fast they press.', 'Engine: spell clash'],
    // grimoire: rklspellcore/arcana/config.lua
    ['AConfig.Framework', "'auto'", "'auto', 'esx', 'qb', 'qbx' or 'standalone'.", 'Grimoire: general'],
    ['AConfig.Locale', "'en'", "Language of the grimoire: 'en' or 'tl'.", 'Grimoire: general'],
    ['AConfig.AdminAce', "'arcana.admin'", 'Ace for the admin console commands.', 'Grimoire: general'],
    ['AConfig.Grimoire.Key', "'J'", 'Default key that opens the grimoire (players can rebind it in the GTA key settings).', 'Grimoire: window'],
    ['AConfig.Grimoire.Command', "'grimoire'", 'Chat command that opens the grimoire.', 'Grimoire: window'],
    ['AConfig.Cast.Stance', 'true', 'Hold right mouse to arm the spell keys, so nobody casts by accident in town.', 'Grimoire: casting'],
    ['AConfig.Cast.Keys', '9', 'Hotbar slot keys 1 to 9 (rebindable: "Arcana: cast slot N").', 'Grimoire: casting'],
    ['AConfig.Cast.PauseOxHotkeys', 'true', "ox_inventory's 1-5 item keys pause while the stance is held.", 'Grimoire: casting'],
    ['AConfig.Cast.WheelPages', 'true', 'The mouse wheel changes the hotbar page while the stance is held.', 'Grimoire: casting'],
    ['AConfig.Cast.StopWeaponKeys', 'true', "GTA's own weapon keys and the weapon wheel are off while the stance is held.", 'Grimoire: casting'],
    ['AConfig.Wheel.Enabled', 'true', 'The spell wheel (false = no wheel, no key, no wheel board in the grimoire).', 'Grimoire: spell wheel'],
    ['AConfig.Wheel.Mode', "'choice'", "'choice' = each player picks HOTBAR or SPELL WHEEL in the Loadout tab; 'hotbar' or 'wheel' = everyone casts that way; 'both' = the bar and the wheel together.", 'Grimoire: spell wheel'],
    ['AConfig.Wheel.Default', "'hotbar'", "With 'choice': what a player has before picking ('hotbar' or 'wheel').", 'Grimoire: spell wheel'],
    ['AConfig.Wheel.Key', "'X'", 'Hold to open the wheel (players rebind it: "Arcana: spell wheel").', 'Grimoire: spell wheel'],
    ['AConfig.Wheel.Slots', '8', 'Sockets on each player\'s own wheel (3 to 12).', 'Grimoire: spell wheel'],
    ['AConfig.Wheel.Hold', 'true', 'true = hold the key and let go to cast; false = press to open, press again (or click) to cast.', 'Grimoire: spell wheel'],
    ['AConfig.World.SpawnDistance', '60.0', 'Altars and merchants only exist near the player.', 'Grimoire: world'],
    ['AConfig.Altar.DefaultModel', "'auto'", "Default altar model: 'auto' = the tome that fits the taught spell's element (each altar can set its own in the Architect).", 'Grimoire: world'],
    ['AConfig.Altar.ByElement', '{ fire = ember, water = tide, earth = verdant, electric = storm, dark = umbral, ... }', "Which tome 'auto' picks for each element.", 'Grimoire: world'],
    ['AConfig.Shop.DefaultPed', "'ig_omega'", 'Default merchant ped of the arcane shop.', 'Grimoire: world'],
    ['AConfig.Tome.Item', "'arcana_tome'", 'ox_inventory item that teaches the spell in its metadata.', 'Grimoire: items'],
    ['AConfig.Vitals.ManageHealth', 'true', "The grimoire sets the player's max health and regen from its settings and passives.", 'Grimoire: vitals'],
    ['AConfig.Vitals.DisableGtaRegen', 'true', "GTA's own health regen is off while ManageHealth is on.", 'Grimoire: vitals'],
    ['AConfig.Vitals.Potions', "{ health = 'arcana_health_potion', mana = 'arcana_mana_potion' }", 'ox_inventory potion items.', 'Grimoire: items'],
    ['AConfig.Hud.Show', "'always'", "Hotbar HUD: 'always', 'stance' (only while right mouse is held) or 'never'.", 'Grimoire: HUD'],
    ['AConfig.Hud.Vitals', "'bars'", "Starting health and mana layout: 'bars', 'orbs' or 'off' (players can move every part: EDIT HUD).", 'Grimoire: HUD'],
    ['AConfig.Hud.Look', "'realm'", "Starting HUD look: 'realm' (portrait, bars, hunger and thirst, XP bar), 'gilded' (gold globes), 'abyss' (dark gothic globes), 'academy' or 'theme' (like the grimoire).", 'Grimoire: HUD'],
    ['AConfig.Hud.Needs', "'auto'", "Hunger and thirst on the HUD: 'auto' = shown once a needs script sends them (esx_status, qb-core, or SetHudNeeds); false = never.", 'Grimoire: HUD'],
    ['AConfig.Hud.Portrait', 'true', "The Realm portrait: true = the player's own face, false = a crest.", 'Grimoire: HUD'],
    ['AConfig.Heals.Command', "'heals'", '/heals [id|me] for admins: full health and mana (and hunger and thirst with esx_status). Enabled = false turns it off.', 'Grimoire: HUD'],
    ['AConfig.Heals.Needs', 'true', '/heals also fills hunger and thirst (esx_status).', 'Grimoire: HUD'],
    ['AConfig.Area.Enabled', 'false', 'Where spells work. false = everywhere (as before). true = the server only allows spells as Mode, Zones and Buckets say.', 'Grimoire: where spells work'],
    ['AConfig.Area.Mode', "'only'", "'only' = spells ONLY inside the zones / dimensions; 'except' = everywhere BUT there (safe zones).", 'Grimoire: where spells work'],
    ['AConfig.Area.Zones', '{ }', 'Circles { name, coords, radius, height?, bucket? } or shapes { name, points = { vector2 ... }, minZ, maxZ }. /arcana_area prints a ready line where you stand.', 'Grimoire: where spells work'],
    ['AConfig.Area.Buckets', '{ }', 'Whole dimensions (routing buckets) that count as inside, e.g. { 5, 6 }.', 'Grimoire: where spells work'],
    ['AConfig.Area.Block', '{ Cast = true, Hud = true, Grimoire = true }', 'What stops outside: casting (always refused by the server), the spell HUD, the grimoire window.', 'Grimoire: where spells work'],
    ['AConfig.Area.AdminGrimoire', 'true', 'Admins still open the grimoire anywhere.', 'Grimoire: where spells work'],
    ['AConfig.Area.Message', 'true', 'A line on screen when a player walks into or out of a spell area.', 'Grimoire: where spells work'],
    ['AConfig.Area.Check', 'nil', 'Your own rule, server side: function(src) return exports.my_pvp:IsInPvp(src) end (nil = the zones decide).', 'Grimoire: where spells work'],
    ['AConfig.Editor.Command', "'arcana'", 'Opens the Architect editor (needs an editor role).', 'Grimoire: Architect'],
    ['AConfig.Editor.Roles', '{ admin, designer, builder, teacher, viewer }', 'Ace per editor role; the first one a player has wins.', 'Grimoire: Architect'],
    ['AConfig.JobLocks', 'false', 'false = spells never check the job (classes decide instead). true = the old job lists in the Architect apply.', 'Grimoire: classes'],
    ['AConfig.Classes.AutoSetup', 'false', 'true = when no tree has a class yet, one class per school is made and players keep the spells they know. false (since 2.37) = a new server makes no class: classes are an option.', 'Grimoire: classes'],
    ['AConfig.Classes.Paths', 'false', 'true = add the five class paths (werewolf, vampire, demon, elf, witch) once at start. false = add them yourself (arcana_classes paths).', 'Grimoire: classes'],
    ['AConfig.Classes.PlayerPaths', 'false', 'true = once at start, players pick ONE class from the five class paths only. false = leave the class settings as they are.', 'Grimoire: classes'],
    ['AConfig.Categories.Folders', "{ ['[ball]'] = 'Ball', ... }", 'The category a NEW spell gets from the [folder] it sits in (a spell or tree can also set its own in the Architect).', 'Grimoire: classes'],
    ['AConfig.Classes.Commands', "{ Set = 'setclass', Add = 'addclass', Remove = 'removeclass', Check = 'checkclass', TreeAccess = 'treeaccess', SpellAccess = 'spellaccess' }", 'Names of the class, patron-tree and patron-spell commands (false = that command is off). Classes themselves are set in game: Architect > Classes, a tree\'s panel, Settings > Classes.', 'Grimoire: classes'],
    ['AConfig.Save.DebounceMs', '5000', 'Player saves are batched: a change is written at most this long after it happened (always on disconnect).', 'Grimoire: storage'],
    ['AConfig.Rpc', '{ PerSecond = 6, Burst = 12 }', 'Rate limit for player requests (learn, respec, ...).', 'Grimoire: storage'],
    ['AConfig.Catalog.CacheOnClient', 'true', 'The catalog is cached on each client by version, so a rejoin downloads nothing when nothing changed.', 'Grimoire: storage'],
    ['AConfig.Catalog.HideMissing', 'true', 'A spell whose pack is not on the server at all is hidden: trees, Codex, spellbook, shops, altars. Tree lines step over it; nothing is deleted. A pack that is there but not started still shows, greyed. false = show every spell.', 'Grimoire: storage'],
    ['AConfig.Catalog.SelfInstall', 'true', 'A spell pack hands the grimoire its spells when it starts (only what is not there yet, only once, no tree spot). false = an admin adds new spells in the Architect.', 'Grimoire: storage'],
    ['AConfig.Seed.UpgradeUntouched', 'true', 'A newer seed file replaces a catalog nobody edited in game (a backup is written first).', 'Grimoire: storage'],
    ['AConfig.Legacy.ImportOnFirstStart', 'false', 'true = copy old rklgrimoire tables (player_spells / player_grimoire) on the first start. Old tables are only read. Only for servers that ran rklgrimoire before.', 'Grimoire: storage'],
    ['AConfig.Backups.Keep', '50', 'Catalog snapshots kept in arcana/data/backups.', 'Grimoire: storage'],
    ['AConfig.Monsters.Enabled', 'true', 'With rklspawnmonster running: every player who fought a killed monster gets grimoire XP and mana by its tier. Does nothing without rklspawnmonster.', 'Grimoire: monsters'],
    ['AConfig.Monsters.Xp', '{ minion = 10, ... worldboss = 600 }', 'XP per monster tier (XpMult scales them all). AConfig.Monsters.Mana is the same for mana.', 'Grimoire: monsters'],
    ['AConfig.UI.Theme', "'ironthorn'", "Default look: 'ironthorn' (forged iron and bronze, the tree on a magic circle), 'fantasy' (walnut and gold), 'book' (leather and parchment), 'medieval' (iron, banners, vellum) or 'crystal' (floating glass panels).", 'Grimoire: look'],
    ['AConfig.UI.PlayerTheme', 'true', 'Players may pick another theme and arrange the layout (saved per PC).', 'Grimoire: look'],
    ['AConfig.UI.Themes', 'nil', "nil offers every theme, or a list like { 'fantasy', 'book' }.", 'Grimoire: look'],
    ['AConfig.UI.Scale', '1.0', 'Multiplies every size of the grimoire window.', 'Grimoire: look'],
  ];

  // [command, who, description]
  const COMMANDS = [
    ['/grimoire  (key J)', 'Players', 'Open or close the grimoire: skill trees, codex, spellbook, loadout.'],
    ['Hold right mouse + 1 to 9', 'Players', 'Cast the spell in that hotbar slot. Mouse wheel changes the page.'],
    ['Hold X', 'Players', 'The spell wheel (for players who chose it in the Loadout tab): point at a spell and let go to cast it.'],
    ['/portal', 'Players who know Super Portal', 'Open the window with your saved places: save, rename, move or clear a place, pick where your portal leads and the look of your gates.'],
    ['/portal save|use|clear <1-3>', 'Players who know Super Portal', 'The same without the window: save where you stand, set the destination, or clear a place.'],
    ['/portal list  |  /portal style <look>', 'Players who know Super Portal', 'List your places; change the look of your gates: arcane, web, gold or steel.'],
    ['/arcana', 'Editor roles', 'Open the Architect editor (spells, schools, trees, altars, shops, players, history).'],
    ['/heals [id|me]', 'Console / arcana.admin', 'Full health and mana, and full hunger and thirst with esx_status. A downed player is not revived.'],
    ['/arcana_area', 'arcana.admin', 'Where you stand: position, dimension, zone, spells on or off. Draws the zones for 30 seconds and prints a ready zone line in F8.'],
    ['/mockbattle [1-8] | stop', 'arcana.admin / rklmockbattle.use', 'NPC teams fight each other with real spells, near you. Only while Architect > Settings > MOCK BATTLE is on (off by default).'],
    ['/spelltest', 'Admins (command.spelltest)', 'Open the test menu: one tab per category, arrows to pick, ENTER to cast. Only while Architect > Settings > SPELL TEST is on (off on a new server).'],
    ['/spelltest <pack>:<spell>', 'Admins (command.spelltest)', 'Cast that spell at once, e.g. /spelltest rklblastspells:fire_blast (click a spell in the Spells list to see its line).'],
    ['/spelltest list', 'Admins (command.spelltest)', 'Print every spell in chat.'],
    ['arcana_status', 'Console / arcana.admin', 'Catalog and players summary.'],
    ['arcana_player <id|me>', 'Console / arcana.admin', "One player's level, points and spells."],
    ['arcana_xp <id|me> <amount>', 'Console / arcana.admin', 'Give XP (levels and points follow the curve).'],
    ['arcana_points <id|me> <amount>', 'Console / arcana.admin', 'Give (or take, with a negative number) skill points.'],
    ['arcana_give <id|me> <spell> [rank]', 'Console / arcana.admin', 'Teach a spell.'],
    ['arcana_take <id|me> <spell>', 'Console / arcana.admin', 'Make a player forget a spell.'],
    ['arcana_giveall <id|me> [rank]', 'Console / arcana.admin', 'Teach every spell at once (given by an admin: works whatever the class).'],
    ['arcana_giveschool <id|me> <school> [rank]', 'Console / arcana.admin', 'Teach every spell of one school (fire, water, earth, storm, light, dark, blood, wolf, arcane).'],
    ['arcana_takeschool <id|me> <school>', 'Console / arcana.admin', "Make a player forget one school's spells."],
    ['arcana_takeall <id|me> confirm', 'Console / arcana.admin', 'Make a player forget every spell.'],
    ['arcana_learn <id|me> <node>', 'Console / arcana.admin', 'Buy a skill-tree node for the player with their own points (same checks as the window).'],
    ['arcana_respec <id|me>', 'Console / arcana.admin', 'Give back every tree point.'],
    ['setclass <id|me> <class[,class2]|none>', 'Console / arcana.admin / arcana.teacher', "Set a player's class, or several (setclass 12 pyromancer,cryomancer). none = no class. Never changes the job."],
    ['addclass <id|me> <class>', 'Console / arcana.admin / arcana.teacher', 'Add one class (multi-class: counts against Classes per player).'],
    ['removeclass <id|me> <class>', 'Console / arcana.admin / arcana.teacher', 'Remove one class.'],
    ['checkclass <id|me>', 'Console / arcana.admin / arcana.teacher', "A player's classes, patron trees and patron spells."],
    ['treeaccess add|remove <tree> <id|identifier>', 'Console / arcana.admin', 'Give or take a patron (donator) tree. An identifier works for offline players.'],
    ['treeaccess list <tree>', 'Console / arcana.admin', 'Who has a patron tree.'],
    ['spellaccess add|remove <spell> <id|identifier>', 'Console / arcana.admin', 'Give or take a patron (donator) spell. An identifier works for offline players.'],
    ['spellaccess list <spell>', 'Console / arcana.admin', 'Who has a patron spell.'],
    ['arcana_classes [status]', 'Console / arcana.admin', 'The class system: on, off, max <n> (classes per player), pick on|off (players choose), setup (one class per school), paths (add the class paths).'],
    ['arcana_tome <id|me> <spell>', 'Console / arcana.admin', 'Give a spell tome item (ox_inventory).'],
    ['arcana_export', 'Console / arcana.admin', 'Write the catalog to arcana/data/backups.'],
    ['arcana_import legacy', 'Console / arcana.admin', 'Copy the old rklgrimoire tables again (existing rows are never overwritten).'],
    ['arcana_cleanslate confirm', 'Console / arcana.admin', 'Empty the school trees to build your own: every spell node leaves them (the spells stay in the catalog and stay learned), the class path trees, every class and class lock go, and altars that taught a removed node switch off. Passives, Talents and class-pack trees stay. A catalog backup and the characters\' classes are saved first. Points come back with arcana_respec.'],
    ['arcana_reseed confirm', 'Console / arcana.admin', 'Replace the catalog with the seed file (a backup is written first; player progress stays). In-game catalog edits are replaced.'],
  ];

  // [name, side, signature, description]
  const EXPORTS = [
    ['Cast', 'client', "exports.rklspellcore:Cast(resource, damage?, aoe?, radius?, range?, rank?)", 'Cast an RKL spell by its name: a pack spell is pack:spell, e.g. \'rklblastspells:fire_blast\' (the numbers are optional; the spell config fills the gaps).'],
    ['CancelCast', 'client', 'exports.rklspellcore:CancelCast()', 'Break the current cast (nothing is paid).'],
    ['IsCasting', 'client', 'exports.rklspellcore:IsCasting()', 'true while the player is casting.'],
    ['IsAiming', 'client', 'exports.rklspellcore:IsAiming()', 'true while the aim marker is open.'],
    ['CancelAim', 'client', 'exports.rklspellcore:CancelAim()', 'Close the aim marker.'],
    ['GetSpell', 'client', 'exports.rklspellcore:GetSpell(resource)', "A started spell's definition."],
    ['GetSpells', 'both', 'exports.rklspellcore:GetSpells()', 'Every started spell.'],
    ['GetVersion', 'both', 'exports.rklspellcore:GetVersion()', "The engine's version (spells check it on start)."],
    ['OpenGrimoire / CloseGrimoire', 'client', 'exports.rklspellcore:OpenGrimoire()', 'Open or close the grimoire window.'],
    ['IsGrimoireOpen', 'client', 'exports.rklspellcore:IsGrimoireOpen()', 'true while the grimoire is open.'],
    ['SetDisableSkills', 'client', 'exports.rklspellcore:SetDisableSkills(true)', 'Lock casting on this client (cutscenes, jail, menus).'],
    ['SetDisableSkills', 'server', 'exports.rklspellcore:SetDisableSkills(src, true)', 'Lock casting for a player from the server.'],
    ['IsSkillsDisabled', 'both', 'exports.rklspellcore:IsSkillsDisabled(src?)', 'Whether casting is locked.'],
    ['SetUIHidden / IsUIHidden', 'client', 'exports.rklspellcore:SetUIHidden(true)', 'Hide the hotbar HUD (photo mode, cutscenes).'],
    ['GetHotbarPage', 'client', 'exports.rklspellcore:GetHotbarPage()', 'The hotbar page shown.'],
    ['GetVitals', 'both', 'exports.rklspellcore:GetVitals(src?)', 'Health and mana numbers.'],
    ['useTome / usePotion', 'client', "client = { export = 'rklspellcore.useTome' }", 'ox_inventory item callbacks.'],
    ['IsReady', 'server', 'exports.rklspellcore:IsReady()', 'true once the catalog is loaded.'],
    ['GetCatalogVersion', 'server', 'exports.rklspellcore:GetCatalogVersion()', 'The catalog version number.'],
    ['GetCatalog', 'server', "exports.rklspellcore:GetCatalog('spell')", "A copy of the catalog ('spell', 'school', 'tree', 'node', ... or nil for everything)."],
    ['GetProgress', 'server', 'exports.rklspellcore:GetProgress(src)', "A player's level, XP, points and spells."],
    ['GetPlayerSpells', 'server', 'exports.rklspellcore:GetPlayerSpells(src)', '{ [spellId] = { rank, source } }'],
    ['HasSpell', 'server', "exports.rklspellcore:HasSpell(src, 'fireball', 2)", 'Whether the player knows the spell (optionally at a minimum rank).'],
    ['GrantSpell', 'server', "exports.rklspellcore:GrantSpell(src, 'fireball', 'quest', 1)", 'Teach a spell (quests, rewards).'],
    ['RemoveSpell', 'server', "exports.rklspellcore:RemoveSpell(src, 'fireball')", 'Forget a spell.'],
    ['AddXP', 'server', "exports.rklspellcore:AddXP(src, 50, 'monster')", 'Give XP.'],
    ['AddPoints', 'server', 'exports.rklspellcore:AddPoints(src, 1)', 'Give skill points.'],
    ['UnlockNode', 'server', "exports.rklspellcore:UnlockNode(src, nodeId, 'quest')", 'Unlock a skill-tree node for free.'],
    ['GetClasses', 'server', 'exports.rklspellcore:GetClasses(src)', "The player's classes, e.g. { 'pyromancer' }."],
    ['HasClass', 'server', "exports.rklspellcore:HasClass(src, 'pyromancer')", 'Whether the player has that class.'],
    ['SetClass', 'server', "exports.rklspellcore:SetClass(src, { 'pyromancer', 'cryomancer' })", "Set the player's classes: one id, a list, or 'none'. Not held back by Classes per player."],
    ['AddClass / RemoveClass', 'server', "exports.rklspellcore:AddClass(src, 'stormcaller', force?)", 'Add or remove one class (force = true goes past Classes per player).'],
    ['GiveTreeAccess / RemoveTreeAccess', 'server', "exports.rklspellcore:GiveTreeAccess(srcOrIdentifier, 'fire_patron')", 'Give or take a patron tree, e.g. from your donator or Tebex script. An identifier works for offline players.'],
    ['HasTreeAccess', 'server', "exports.rklspellcore:HasTreeAccess(src, 'fire_patron')", 'Whether the player may use that tree.'],
    ['GiveSpellAccess / RemoveSpellAccess', 'server', "exports.rklspellcore:GiveSpellAccess(srcOrIdentifier, 'phoenix_flame')", 'Give or take a patron spell, e.g. from your donator or Tebex script. An identifier works for offline players.'],
    ['HasSpellAccess', 'server', "exports.rklspellcore:HasSpellAccess(src, 'phoenix_flame')", 'Whether the player may use that spell (true for spells that are not patron spells).'],
    ['GiveTome', 'server', "exports.rklspellcore:GiveTome(src, 'fireball', 1)", 'Give spell tome items (ox_inventory).'],
    ['GetSpellStats', 'server', "exports.rklspellcore:GetSpellStats(src, 'fireball')", 'Final numbers of a known spell: damage, mana, cooldown, wait, range, radius, rank.'],
    ['Heal', 'server', 'exports.rklspellcore:Heal(src, 25)', 'Heal a player.'],
    ['AddMana', 'server', 'exports.rklspellcore:AddMana(src, 20)', 'Give mana.'],
    ['ConsumeCast / RefundCast', 'server', "exports.rklspellcore:ConsumeCast(src, spellId)", 'Cast tickets, for outside casting gates.'],
    ['SetHudNeeds', 'client', 'exports.rklspellcore:SetHudNeeds(hunger, thirst)', 'Show hunger and thirst (0 to 100 each) on the HUD from your own needs script. esx_status and qb-core need nothing.'],
    ['SetArcanaArea', 'server', 'exports.rklspellcore:SetArcanaArea(src, true)', 'Spells on (true) or off (false) for one player, e.g. from your PvP zone or arena. nil = the zones decide again.'],
    ['GetClassList', 'server', 'exports.rklspellcore:GetClassList()', 'Every grimoire class: { [id] = { id, label, color, icon, enabled, pick } }.'],
    ['GetPlayerClass', 'server', 'exports.rklspellcore:GetPlayerClass(src)', "The player's first class id, and the list of all of them."],
    ['SetPlayerClass', 'server', "exports.rklspellcore:SetPlayerClass(src, 'vampire', quiet?)", 'Give the player ONE class (replaces the others); false = no class. quiet = no message to the player.'],
    ['InstallSpell', 'server', 'exports.rklspellcore:InstallSpell(entry)', 'For spell packs: hand the grimoire a spell when the pack starts (the RKL packs do it themselves).'],
    ['IsArcanaAllowed', 'both', 'exports.rklspellcore:IsArcanaAllowed(src?)', 'Whether the player may use spells where they stand now.'],
  ];

  // [event, side, arguments, description]
  const EVENTS = [
    ['rklspellcore:casted', 'server', 'src, spellId, resource, castId, out, ticket', 'A cast was accepted by the server (out = the final numbers).'],
    ['rklspellcore:hitConfirmed', 'server', "src, spellId, kind ('player' | 'ped'), victim, damage", 'The server applied a hit.'],
    ['rklspellcore:castCancelled', 'server', 'src, spellId, ticket, why', 'A cast was broken before it went off (mana and cooldown are refunded).'],
    ['rklspellcore:hitBlocked', 'server', 'victimSrc, castId', 'A shield blocked a hit.'],
    ['rklarcana:classChanged', 'server', 'src, classes, before', "A player's classes changed (both are lists of class ids)."],
    ['rklarcana:treeAccess', 'server', 'identifier, treeId, granted', 'A patron tree was given (true) or taken away (false).'],
    ['rklarcana:spellAccess', 'server', 'identifier, spellId, granted', 'A patron spell was given (true) or taken away (false).'],
    ['rklspellcore:externalCast', 'client', 'spellId, data', 'A spell with "Cast through: Hook" was approved (runs on the caster). data = numbers, target, ticket ...'],
    ['rklspellcore:externalCastServer', 'server', 'src, spellId, data', 'The same hook cast on the server.'],
    ['rklarcana:areaChanged', 'client', 'allowed', 'The player walked into (true) or out of (false) a place where spells work.'],
    ['rklarcana:needs', 'client', 'hunger, thirst', 'Trigger it (0 to 100 each) to show hunger and thirst on the HUD.'],
    ['<resource>:start', 'client', 'damage?, aoe?, radius?, range?, rank?, ticket?',"Every RKL spell's own start event (e.g. rklfireball:start)."],
  ];

  const FAQ = [
    ['Where did Arcane Bolt and Void Slice go?', 'They are in the Game-Inspired pack now (<code>rklgamespiredspells</code>); Arcane Bolt was in the Shoot pack and Void Slice in the Conjure pack. Update <code>rklspellcore</code> and the packs together. The grimoire moves both spells by itself and players keep what they learned.'],
    ['Super Portal is not in any skill tree', 'It has no tree spot of its own. Put it in a tree (<a href="#how-tree">how</a>), an altar or a shop, or give it with <code>arcana_give 12 super_portal</code>. Full steps: <a href="#how-superportal">Set up Super Portal</a>.'],
    ['Super Portal does not open', 'Read the message on the screen. Most common: the saved place is too close (it must be at least 30 m away), there is no open ground in front of you, you sit in a vehicle, or spells are not allowed at one of the two spots. With no place saved yet, the first cast saves where you stand and gives your mana back.'],
    ['A spell (or a whole group) is missing from the grimoire', 'Its pack is not on the server: spells whose pack folder is not in resources are hidden from the trees, the Codex, shops and altars (nothing is deleted). Put the pack folder in <code>[spells]</code> and restart. To show every spell anyway: <code>AConfig.Catalog.HideMissing = false</code> in <code>rklspellcore/arcana/config.lua</code>. A pack that is there but not started still shows its spells, greyed.'],
    ['/spelltest says "Spell test is OFF"', 'Turn it on: <code>/arcana</code> &gt; <b>Settings</b> &gt; <b>SPELL TEST (ADMINS)</b> &gt; <b>Spell test on</b>, then <b>SAVE · LIVE</b>. It is off on a new server, so nobody gets free test casts by accident. Turning it off again closes every open test menu.'],
    ['I had the single spell folders (rklfireball ...): what now?', 'Delete the single spell folders of every pack you put in (each pack\'s <code>readme.md</code> lists them): a spell must not run twice. Players keep what they learned: each pack takes over its spells in the grimoire on its first start.'],
    ['Two spells froze in the air and a bar showed up', 'That is a <a href="#clash">spell clash</a>: hammer left mouse or <kbd>E</kbd> to win it. To turn clashes off: <code>Config.Clash.Enabled = false</code> in <code>rklspellcore/config.lua</code>.'],
    ['After the clean slate players have no class', 'The clean slate removes every class and class lock (classes are an option since 2.37). Each character\'s classes were saved first, in <code>arcana/data/backups/classes_..._before_cleanslate.json</code>. To use classes again: Settings &gt; CLASSES &gt; <b>Class system on</b>, make the classes, then <code>setclass</code>.'],
    ['An altar says it taught something that is not in a tree any more', 'Its spell left the trees (for example after a clean slate), so the altar was switched off. <code>/arcana</code> &gt; <b>Altars</b> &gt; the altar &gt; <b>Teaches</b> &gt; CHANGE: pick a new one (a spell can be taught without a tree), switch the altar on and SAVE.'],
    ['Spells stopped working in some places', 'Spell areas are on: <code>AConfig.Area.Enabled = true</code> in <code>rklspellcore/arcana/config.lua</code>. Stand there and type <code>/arcana_area</code>: it shows the zone, the dimension and whether spells are on. <code>Enabled = false</code> lets spells work everywhere again.'],
    ['Hunger and thirst do not show on the HUD', 'They show once a needs script sends them: esx_status and qb-core work by themselves, other scripts call <code>exports.rklspellcore:SetHudNeeds(hunger, thirst)</code>. Check <code>AConfig.Hud.Needs</code> is <code>\'auto\'</code> and that the player did not hide them in EDIT HUD.'],
    ['After an update the HUD sits in an odd place', 'Each player\'s layout is saved on their PC. Grimoire (J) &gt; quill &gt; <b>EDIT HUD</b>, then pick the look again or press <b>Reset</b>: the look\'s own layout comes back.'],
    ['One spell of a class tree should be for everyone', 'Architect &gt; <b>Trees</b> &gt; the node &gt; <b>Classes</b> &gt; <b>ANY CLASS</b>. Only that node opens to every class; its level, items and earlier nodes still count (<a href="#how-anyclass">how</a>).'],
    ['A player cannot learn a tree ("Only the ... class can use this")', 'That tree belongs to a class. Give the player the class (<code>setclass 12 pyromancer</code>) or let players choose their own (<a href="#how-classes">Set up classes</a>). To open a tree to everyone, untick all its classes in the tree\'s panel.'],
    ['Do I have to set up the required items somewhere?', 'No. Type the item name in the node (Architect &gt; Trees &gt; the node &gt; Required items) and that is all. The grimoire reads the player\'s inventory each time it opens, and the server checks again when they press Learn. Works with ox_inventory, ESX and QBCore.'],
    ['A donator cannot cast the patron spell', 'Check the list: <code>spellaccess list phoenix_flame</code>, and add them with <code>spellaccess add phoenix_flame 12</code>. A spell they learned stays in their book after the access is taken away, but it cannot be cast until they are on the list again.'],
    ['An altar shows a campfire instead of a tome', 'The campfire is the fallback when the altar\'s model is missing. Check that the <code>rklspellcore/stream/tomes</code> folder is there (copy the whole resource again when you update) and restart. The model must be <b>auto</b> or one of <code>sr_tome_ember</code>, <code>sr_tome_tide</code>, <code>sr_tome_verdant</code>, <code>sr_tome_storm</code>, <code>sr_tome_umbral</code>.'],
    ['Does a class change the player\'s job?', 'No. Classes are for magic only and the spell system saves them itself. Players keep any job they have.'],
    ['A donator cannot see the patron tree', 'Check the list: <code>treeaccess list fire_patron</code>. Add them with <code>treeaccess add fire_patron 12</code>. Using an ace instead? The player needs it in server.cfg (e.g. <code>add_ace group.donator arcana.donator allow</code>) and must rejoin after a group change.'],
    ['I typed /arcana and nothing happened (or "no permission")', 'You need the editor permission. Add <code>add_ace group.admin arcana.admin allow</code> to server.cfg and make sure you are in the admin group, then restart. See <a href="#how-admin">Give myself the editor</a>.'],
    ['Where do I type commands like arcana_give?', 'In the <b>server console</b>: in txAdmin open <b>Live Console</b> and type the command there (no slash). In game you can type them in chat with a slash only if you have the admin permission.'],
    ['I changed config.lua but nothing changed', 'Save the file, then restart the server (or the resource). Check you edited the file on the SERVER, not a copy on your desktop. A typo (a missing comma or quote) stops the file from loading: the server console shows the line.'],
    ['Players cannot see the hotbar', 'The hotbar only shows once a player knows a spell (or only while right mouse is held if <code>AConfig.Hud.Show = \'stance\'</code>). Give a spell with <code>arcana_give</code> and check again.'],
    ['A spell does nothing when I cast it', 'Check that the spell\'s pack is started (e.g. <code>ensure rklballspells</code>, or <code>ensure [spells]</code>) and that <code>rklspellcore</code> starts BEFORE <code>[spells]</code>. The console says when a spell runs on an older engine than it needs. F8 shows client errors.'],
    ['"Pool full" / PtFxAssetStore crash after adding other particle scripts', 'GTA has a limit of about 400 particle files. The whole spell system uses only its shared particle files in rklspellcore, never one per spell. If your server is near the limit, remove unused particle packs from other resources.'],
    ['Players are not hurt by spells', 'Check <code>Config.Damage.Players</code> / <code>Npcs</code>. Hits are checked on the server: the victim must be inside the spell radius at the target point (plus <code>Config.Damage.Tolerance</code>). A shield resource (Protego bridge) can block hits.'],
    ['New spells do not appear in the grimoire', 'The grimoire catalog lives in the database. A newer seed only replaces a catalog nobody edited in game. If you edited it in the Architect, add the spell there (Spells > New spell) or run <code>arcana_reseed confirm</code> (a backup is written first; player progress stays, catalog edits are replaced).'],
    ['The grimoire key does nothing', 'Default is <b>J</b>; players can rebind it in GTA Settings > Key Bindings > FiveM. K, F2 and TAB belong to ox_inventory by default.'],
    ['I press 1-9 and nothing is cast', 'Hold <b>right mouse</b> first (the stance), then press the slot key. The spell must be on the hotbar (grimoire > Loadout). Turn the stance off with <code>AConfig.Cast.Stance = false</code>.'],
    ['The cast was cancelled and my mana came back', 'BACKSPACE, death, ragdoll or a hit of 3+ damage breaks a cast. A broken cast costs nothing by design.'],
    ['How do I give a spell to a player?', 'Architect > Players > Give, the console <code>arcana_give &lt;id&gt; &lt;spell&gt;</code>, a tome item, or from a script <code>exports.rklspellcore:GrantSpell(src, spellId, "quest")</code>.'],
    ['Can I use only some spells?', 'Yes. The spells come in packs, one per kind: start only the packs you have (or want) after rklspellcore (<a href="#how-some">how</a>). To switch off a single spell of a pack: <a href="#how-off">Turn a spell off</a>.'],
    ['Do spells use dynamic lights?', 'No. No spell casts a dynamic light, and no particle effect on a body looks like burning.'],
    ['Can I add a spell from another script?', 'Yes, without editing that script. See "Spells from other scripts" below and use the builder.'],
  ];

  // ------------------------------------------------------------------ copy buttons
  function addCopy(pre) {
    if (pre.querySelector('.copy')) return;
    const b = document.createElement('button');
    b.className = 'copy'; b.type = 'button'; b.textContent = 'Copy';
    b.addEventListener('click', () => {
      const text = pre.querySelector('code') ? pre.querySelector('code').innerText : pre.innerText;
      const done = () => { b.textContent = 'Copied'; b.classList.add('done'); setTimeout(() => { b.textContent = 'Copy'; b.classList.remove('done'); }, 1400); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => fallback(text, done)); else fallback(text, done);
    });
    pre.appendChild(b);
  }
  function fallback(text, done) {
    const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
    t.remove();
  }
  const copyAll = (root = document) => $$('pre', root).forEach(addCopy);

  // ------------------------------------------------------------------ theme + nav
  function initTheme() {
    const saved = store.get('theme', null);
    if (saved) document.documentElement.dataset.theme = saved;
    $('#themeBtn').addEventListener('click', () => {
      const cur = document.documentElement.dataset.theme
        || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      store.set('theme', next);
    });
  }
  function initNav() {
    const side = $('.side');
    $('#menuBtn').addEventListener('click', () => side.classList.toggle('open'));
    $$('.side a').forEach((a) => a.addEventListener('click', () => side.classList.remove('open')));
    const links = new Map($$('.side a[href^="#"]').map((a) => [a.getAttribute('href').slice(1), a]));
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          links.forEach((a) => a.classList.remove('on'));
          const a = links.get(e.target.id);
          if (a) a.classList.add('on');
        }
      });
    }, { rootMargin: '-30% 0px -65% 0px' });
    $$('main section[id]').forEach((s) => obs.observe(s));
  }
  function initTabs() {
    $$('.tabs').forEach((tabs) => {
      const group = tabs.dataset.group;
      $$('button', tabs).forEach((b) => b.addEventListener('click', () => {
        $$('button', tabs).forEach((x) => x.classList.toggle('on', x === b));
        $$('.tabpane[data-group="' + group + '"]').forEach((p) => p.classList.toggle('on', p.dataset.tab === b.dataset.tab));
      }));
    });
  }

  // ------------------------------------------------------------------ install checklist
  let SPELLS = [];
  function initInstall() {
    const steps = $$('#installSteps > li');
    const done = store.get('install', {});
    const bar = $('#installBar div');
    const label = $('#installCount');
    const update = () => {
      const n = steps.filter((li) => li.classList.contains('done')).length;
      bar.style.width = (100 * n / steps.length) + '%';
      label.textContent = n + ' of ' + steps.length + ' done';
    };
    steps.forEach((li, i) => {
      const box = $('input[type=checkbox]', li);
      if (!box) return;
      box.checked = !!done[i];
      li.classList.toggle('done', box.checked);
      box.addEventListener('change', () => {
        done[i] = box.checked; store.set('install', done);
        li.classList.toggle('done', box.checked); update();
      });
    });
    $('#installReset').addEventListener('click', () => {
      store.set('install', {});
      steps.forEach((li) => { li.classList.remove('done'); const b = $('input[type=checkbox]', li); if (b) b.checked = false; });
      update();
    });
    update();
    ['optOx', 'optAll', 'optFramework'].forEach((id) => $('#' + id).addEventListener('change', renderCfg));
    renderCfg();
  }
  function renderCfg() {
    const ox = $('#optOx').checked;
    const all = $('#optAll').checked;
    const fw = $('#optFramework').value;
    const mine = store.get('mine', []);
    const lines = ['# RKL Spell System', 'ensure oxmysql'];
    if (ox) lines.push('ensure ox_inventory    # optional: tomes and potions (start it before the spell system)');
    lines.push('ensure rklspellcore    # the engine + the grimoire');
    if (all || !mine.length) {
      lines.push('ensure [spells]        # every spell pack');
    } else {
      // 2.37: the spells come in packs (one per kind): start the pack of each ticked spell
      const byRes = new Map(SPELLS.map((s) => [s.res, s]));
      const packs = Array.from(new Set(mine.map((r) => (byRes.get(r) || {}).pack).filter(Boolean))).sort();
      packs.forEach((p) => lines.push('ensure ' + p));
    }
    lines.push('', '# who may use the Architect editor and the admin commands', 'add_ace group.admin arcana.admin allow',
      '# /spelltest (already covered by "add_ace group.admin command allow" in the default server.cfg)',
      'add_ace group.admin command.spelltest allow', '# then switch it on in game: /arcana > Settings > SPELL TEST');
    $('#cfgOut').textContent = lines.join('\n');
    $('#mineNote').innerHTML = all ? 'Starts every spell pack.' :
      (mine.length ? 'Starts the pack(s) of the <b>' + mine.length + '</b> spell(s) you ticked in the Spells section.' :
        'Tick spells in the <a href="#spells">Spells</a> section to list only those.');
    $('#fwOut').textContent = "AConfig.Framework = '" + fw + "'   -- rklspellcore/arcana/config.lua";
    $('#oxItems').style.display = ox ? '' : 'none';
  }

  // ------------------------------------------------------------------ spells
  const filt = { q: '', group: 'all', el: 'all', type: 'all' };
  function initSpells(data) {
    SPELLS = data.spells;
    const stat = (id, v) => { const el = $('#' + id); if (el) el.textContent = v; };
    stat('statSpells', SPELLS.length);
    stat('statGroups', new Set(SPELLS.map((s) => s.group)).size);
    const wall = $('#iconWall');
    if (wall) {
      wall.innerHTML = SPELLS.filter((s) => s.icon).map((s) => '<button type="button" data-res="' + esc(s.res) + '" title="' + esc(s.label) +
        '" style="--el:' + (ELEMENTS[s.element] || ['', '#999'])[1] + '"><img src="' + esc(s.icon) + '" alt="' + esc(s.label) + '" width="40" height="40" loading="lazy"></button>').join('');
      wall.addEventListener('click', (e) => { const b = e.target.closest('button[data-res]'); if (b) openSpell(b.dataset.res); });
    }
    const groups = Array.from(new Set(SPELLS.map((s) => s.group)));
    const chips = $('#groupChips');
    chips.innerHTML = '<button class="chip on" data-g="all">All</button>' +
      groups.map((g) => '<button class="chip" data-g="' + esc(g) + '">' + esc(GROUPS[g] || g) + ' <span class="count">' +
        SPELLS.filter((s) => s.group === g).length + '</span></button>').join('');
    chips.addEventListener('click', (e) => {
      const b = e.target.closest('.chip'); if (!b) return;
      filt.group = b.dataset.g;
      $$('.chip', chips).forEach((c) => c.classList.toggle('on', c === b));
      drawSpells();
    });
    const els = Array.from(new Set(SPELLS.map((s) => s.element))).sort();
    $('#elFilter').innerHTML = '<option value="all">Every element</option>' + els.map((e) => '<option value="' + e + '">' + esc((ELEMENTS[e] || [e])[0]) + '</option>').join('');
    const types = Array.from(new Set(SPELLS.map((s) => s.type))).sort();
    $('#typeFilter').innerHTML = '<option value="all">Every kind</option>' + types.map((t) => '<option value="' + t + '">' + t + '</option>').join('');
    $('#spellSearch').addEventListener('input', (e) => { filt.q = e.target.value.trim().toLowerCase(); drawSpells(); });
    $('#elFilter').addEventListener('change', (e) => { filt.el = e.target.value; drawSpells(); });
    $('#typeFilter').addEventListener('change', (e) => { filt.type = e.target.value; drawSpells(); });
    $('#spellGrid').addEventListener('click', (e) => {
      const b = e.target.closest('.spell'); if (b) openSpell(b.dataset.res);
    });
    $('#archTable').innerHTML = Object.keys(ARCH).map((k) => {
      const ex = SPELLS.filter((s) => s.type === k).slice(0, 4).map((s) => s.label);
      return '<tr><td><code>' + k + '</code></td><td>' + esc(ARCH[k]) + '</td><td>' + esc(ex.join(', ')) + '</td></tr>';
    }).join('');
    $('#elTable').innerHTML = Object.keys(ELEMENTS).map((k) => {
      const n = SPELLS.filter((s) => s.element === k).length;
      return '<span class="tag el" style="--el:' + ELEMENTS[k][1] + '">' + esc(ELEMENTS[k][0]) + ' &middot; ' + n + '</span>';
    }).join(' ');
    drawSpells();
  }
  function match(s) {
    if (filt.group !== 'all' && s.group !== filt.group) return false;
    if (filt.el !== 'all' && s.element !== filt.el) return false;
    if (filt.type !== 'all' && s.type !== filt.type) return false;
    if (filt.q) {
      const hay = [s.label, s.res, s.id, s.pack, s.description, s.element, s.type, GROUPS[s.group], s.status].join(' ').toLowerCase();
      return filt.q.split(/\s+/).every((w) => hay.includes(w));
    }
    return true;
  }
  function drawSpells() {
    const list = SPELLS.filter(match);
    const mine = new Set(store.get('mine', []));
    $('#spellCount').textContent = list.length + ' of ' + SPELLS.length + ' spells';
    $('#spellGrid').innerHTML = list.map((s) => {
      const el = ELEMENTS[s.element] || [s.element, '#999'];
      return '<button class="spell" style="--el:' + el[1] + '" data-res="' + esc(s.res) + '">' +
        (s.icon ? '<img class="sico" src="' + esc(s.icon) + '" alt="" width="48" height="48" loading="lazy">' : '<span class="sico"></span>') +
        '<span class="sbody"><b>' + esc(s.label) + (mine.has(s.res) ? ' <span title="On my server">&#10003;</span>' : '') + '</b>' +
        '<span class="meta">' + esc(s.pack || s.res) + '</span>' +
        '<span class="tags"><span class="tag el">' + esc(el[0]) + '</span><span class="tag">' + esc(GROUPS[s.group] || s.group) +
        '</span>' + (s.aim === 'self' ? '<span class="tag">on you</span>' : s.aim === 'melee' ? '<span class="tag">close range</span>' : '') + '</span></span></button>';
    }).join('') || '<p class="count">No spell matches. Clear the search or pick "All".</p>';
  }
  function num(v, unit) { return v == null || v === '' ? '&ndash;' : esc(v) + (unit || ''); }
  function openSpell(res) {
    const s = SPELLS.find((x) => x.res === res); if (!s) return;
    const el = ELEMENTS[s.element] || [s.element, '#999'];
    const mine = new Set(store.get('mine', []));
    const d = $('#spellDlg');
    $('#dlgTitle').innerHTML = (s.icon ? '<img class="dico" src="' + esc(s.icon) + '" alt="" width="56" height="56" style="--el:' + el[1] + '">' :
      '<span style="color:' + el[1] + '">&#9670;</span> ') + esc(s.label);
    $('#dlgSub').textContent = (GROUPS[s.group] || s.group) + ' · pack ' + (s.pack || s.res) + ' · ' + el[0] + ' · archetype ' + s.type;
    const aim = { marker: 'Aim marker (E casts, BACKSPACE cancels)', self: 'On the caster (no marker)', camera: 'Camera aim',
      melee: 'Close range: strikes in front of you right away (no marker)' }[s.aim];
    $('#dlgBody').innerHTML =
      '<p>' + esc(s.description) + '</p>' +
      '<div class="kv">' +
      '<div><small>Damage</small>' + num(s.damage) + (s.hits > 1 ? ' &times; ' + s.hits : '') + '</div>' +
      '<div><small>Radius</small>' + num(s.radius, ' m') + '</div>' +
      '<div><small>Range</small>' + num(s.range, ' m') + '</div>' +
      '<div><small>Mana</small>' + num(s.mana) + '</div>' +
      '<div><small>Cooldown</small>' + num(s.cooldown, ' s') + '</div>' +
      '<div><small>Status</small>' + (s.status ? esc(s.status) : '&ndash;') + '</div>' +
      '</div>' +
      '<p class="count">' + esc(aim) + '. Max ' + num(s.max) + ' damage per hit (server cap). ' + (s.ranks ? s.ranks + ' ranks.' : '') +
      ' Mana, cooldown and ranks are the grimoire defaults; change them in the Architect.</p>' +
      (s.requires && s.requires.length ? '<div class="note warn">Needs <b>' + s.requires.map(esc).join(', ') + '</b> started too (it streams a model this spell uses).</div>' : '') +
      '<h4>server.cfg</h4><pre><code>ensure rklspellcore\n' + (s.requires || []).map((r) => 'ensure ' + esc(r) + '\n').join('') + 'ensure ' + esc(s.pack || s.res) + '   # the ' + esc(GROUPS[s.group] || s.group) + ' pack (or ensure [spells])</code></pre>' +
      '<h4>Cast it</h4><pre><code>-- test in game (admins, with Settings > SPELL TEST on)\n/spelltest ' + esc(s.pack ? s.pack + ':' + s.id : s.res) + '\n\n-- from any client script (numbers optional)\nTriggerEvent(\'' + esc(s.event) + '\')\n\n-- from the grimoire / console\narcana_give me ' + esc(s.id) + '</code></pre>' +
      '<p class="count">Spell id <code>' + esc(s.id) + '</code> &middot; pack <code>' + esc(s.pack || s.res) + '</code> &middot; start event <code>' + esc(s.event) + '</code> &middot; school <code>' + esc(s.school || '-') + '</code></p>' +
      '<label class="tick" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="dlgMine"' + (mine.has(s.res) ? ' checked' : '') +
      '> On my server (adds its pack to the server.cfg in the install guide)</label>';
    copyAll(d);
    $('#dlgMine').addEventListener('change', (e) => {
      const m = new Set(store.get('mine', []));
      if (e.target.checked) m.add(s.res); else m.delete(s.res);
      store.set('mine', Array.from(m)); drawSpells(); renderCfg();
    });
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
  }

  // ------------------------------------------------------------------ config + commands + api tables
  function tableFilter(input, rows, draw) {
    const go = () => draw(rows.filter((r) => r.join(' ').toLowerCase().includes(input.value.trim().toLowerCase())));
    input.addEventListener('input', go); go();
  }
  function initTables() {
    const POPULAR = new Set(['Config.Damage.Players', 'Config.Damage.Npcs', 'Config.Sound.Volume', 'Config.Aim.Confirm', 'Config.Cast.Bar.CancelKey',
      'AConfig.Framework', 'AConfig.Locale', 'AConfig.Grimoire.Key', 'AConfig.Cast.Stance', 'AConfig.Hud.Show', 'AConfig.Hud.Vitals', 'AConfig.Hud.Look', 'AConfig.Wheel.Mode', 'AConfig.Area.Enabled',
      'AConfig.UI.Theme', 'AConfig.UI.PlayerTheme', 'AConfig.Vitals.ManageHealth']);
    const cfgDraw = (rows) => {
      const only = $('#cfgPopular').checked;
      let last = '';
      $('#cfgTable').innerHTML = rows.filter((r) => !only || POPULAR.has(r[0])).map((r) => {
        const head = r[3] !== last ? '<tr><th colspan="3" style="color:var(--gold);padding-top:14px">' + esc(r[3]) + '</th></tr>' : '';
        last = r[3];
        return head + '<tr><td><code>' + esc(r[0]) + '</code>' + (POPULAR.has(r[0]) ? '<span class="popular">often changed</span>' : '') +
          '</td><td><code>' + esc(r[1]) + '</code></td><td>' + esc(r[2]) + '</td></tr>';
      }).join('') || '<tr><td colspan="3">Nothing matches.</td></tr>';
    };
    tableFilter($('#cfgSearch'), CONFIG, cfgDraw);
    $('#cfgPopular').addEventListener('change', () => $('#cfgSearch').dispatchEvent(new Event('input')));
    tableFilter($('#cmdSearch'), COMMANDS, (rows) => {
      $('#cmdTable').innerHTML = rows.map((r) => '<tr><td><code>' + esc(r[0]) + '</code></td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>').join('');
    });
    tableFilter($('#apiSearch'), EXPORTS, (rows) => {
      $('#apiTable').innerHTML = rows.map((r) => '<tr><td><b>' + esc(r[0]) + '</b><br><span class="tag">' + esc(r[1]) + '</span></td><td><code>' + esc(r[2]) + '</code><br>' + esc(r[3]) + '</td></tr>').join('');
    });
    $('#evtTable').innerHTML = EVENTS.map((r) => '<tr><td><code>' + esc(r[0]) + '</code><br><span class="tag">' + esc(r[1]) + '</span></td><td><code>' + esc(r[2]) + '</code><br>' + esc(r[3]) + '</td></tr>').join('');
    $('#statusTable').innerHTML = STATUS.map((r) => '<tr><td><code>' + r[0] + '</code></td><td>' + r[1] + '</td><td>' + esc(r[2]) + '</td></tr>').join('');
    $('#faqList').innerHTML = FAQ.map((f) => '<details class="faq"><summary>' + esc(f[0]) + '</summary><div>' + f[1] + '</div></details>').join('');
    $('#faqSearch').addEventListener('input', (e) => {
      const q = e.target.value.trim().toLowerCase();
      $$('#faqList details').forEach((d) => {
        const hit = !q || d.textContent.toLowerCase().includes(q);
        d.style.display = hit ? '' : 'none';
        if (q && hit) d.open = true;
      });
    });
  }

  // ------------------------------------------------------------------ external spell builder
  const PRESETS = {
    none: [], skill: ['damage', true, 'radius', 'range', 'rank'], rkl: ['damage', true, 'radius', 'range', 'rank', 'ticket'],
    coords: ['target'], table: ['all'],
  };
  const SAMPLE = { damage: 55, radius: 3.5, range: 60, rank: 2, ticket: 1042, target: 'vector3(215.3, -810.1, 30.7)', all: '{...}' };
  function initBuilder(data) {
    const f = $('#xb');
    $('#xbSchool').innerHTML = data.schools.map((s) => '<option value="' + esc(s.id) + '">' + esc(s.label) + '</option>').join('');
    $('#xbElement').innerHTML = Object.keys(ELEMENTS).map((k) => '<option value="' + k + '">' + ELEMENTS[k][0] + '</option>').join('');
    f.addEventListener('input', buildEntry);
    f.addEventListener('change', (e) => { if (e.target.id === 'xbVia') fitName(); buildEntry(); });
    $('#xbExample').addEventListener('change', (e) => { loadExample(e.target.value); lastVia = v('xbVia'); buildEntry(); });
    buildEntry();
  }
  function v(id) { const el = $('#' + id); return el.type === 'checkbox' ? el.checked : el.value.trim(); }
  function n(id, d) { const x = parseFloat(v(id)); return isNaN(x) ? d : x; }
  function loadExample(k) {
    const set = (id, val) => { const el = $('#' + id); if (el.type === 'checkbox') el.checked = val; else el.value = val; };
    const ex = {
      event: { xbId: 'ext_firebolt', xbLabel: 'Firebolt', xbSchool: 'fire', xbElement: 'fire', xbDesc: 'A quick bolt of fire.', xbRes: 'xs_firebolt', xbVia: 'event', xbSide: 'client', xbName: 'xs_firebolt:cast', xbArgs: 'skill', xbAim: 'camera', xbHits: 'script', xbChannel: 0, xbDamage: 40, xbMana: 8, xbCd: 2.5, xbWait: 1, xbRange: 50, xbRadius: 3 },
      server: { xbId: 'ext_meteor', xbLabel: 'Meteor', xbSchool: 'fire', xbElement: 'fire', xbDesc: 'A meteor falls on the marked ground.', xbRes: 'sky_meteor', xbVia: 'event', xbSide: 'server', xbName: 'sky_meteor:fall', xbArgs: 'coords', xbAim: 'marker', xbHits: 'script', xbChannel: 1.5, xbDamage: 0, xbMana: 30, xbCd: 20, xbWait: 2, xbRange: 60, xbRadius: 6 },
      command: { xbId: 'ext_icewall', xbLabel: 'Ice Wall', xbSchool: 'water', xbElement: 'ice', xbDesc: 'Raises a wall of ice.', xbRes: 'cool_icewall', xbVia: 'command', xbSide: 'client', xbName: 'icewall', xbArgs: 'none', xbAim: 'camera', xbHits: 'script', xbChannel: 0, xbDamage: 0, xbMana: 20, xbCd: 12, xbWait: 1, xbRange: 25, xbRadius: 4 },
      ours: { xbId: 'ext_thunderclap', xbLabel: 'Thunderclap', xbSchool: 'storm', xbElement: 'electric', xbDesc: 'A bolt from the sky; our server deals the damage.', xbRes: 'fx_lightning', xbVia: 'event', xbSide: 'client', xbName: 'fx_lightning:draw', xbArgs: 'coords', xbAim: 'marker', xbHits: 'ours', xbChannel: 1, xbDelay: 400, xbCount: 1, xbStatus: 'shock', xbKnock: 4, xbDamage: 70, xbMana: 25, xbCd: 9, xbWait: 1.5, xbRange: 45, xbRadius: 4 },
      hook: { xbId: 'ext_lumos', xbLabel: 'Lumos', xbSchool: 'light', xbElement: 'light', xbDesc: 'Lights the wand tip.', xbRes: 'wizard_pack', xbVia: 'hook', xbSide: 'client', xbName: '', xbArgs: 'none', xbAim: 'self', xbHits: 'script', xbChannel: 0, xbDamage: 0, xbMana: 5, xbCd: 3, xbWait: 1, xbRange: 0, xbRadius: 2 },
    }[k];
    if (!ex) return;
    Object.keys(ex).forEach((id) => set(id, ex[id]));
    buildEntry();                 // the side list follows the new "Cast through" ...
    set('xbSide', ex.xbSide);     // ... then the example's side can be picked
  }
  // a new "Cast through" gets a name that fits it (an event name is no export name)
  let lastVia = 'event';
  function fitName() {
    const via = v('xbVia');
    if (via === lastVia) return;
    const res = v('xbRes') || 'other_script';
    const name = $('#xbName');
    if (via === 'export') name.value = 'CastSpell';
    else if (via === 'event') name.value = res + ':cast';
    else if (via === 'command') name.value = res.replace(/^[^_]*_/, '');
    lastVia = via;
  }
  function luaStr(s) { return "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'"; }
  function buildEntry() {
    const via = v('xbVia');
    const sideSel = $('#xbSide');
    const sides = via === 'event' ? [['client', 'Client event (TriggerEvent on the caster)'], ['server', 'Server event sent by the caster (TriggerServerEvent)'], ['server_local', 'Server event sent by our server (admin)']]
      : via === 'export' ? [['client', 'Client export (on the caster)'], ['server', 'Server export (on our server, admin)']] : [];
    const cur = sideSel.value;
    sideSel.innerHTML = sides.map((s) => '<option value="' + s[0] + '">' + esc(s[1]) + '</option>').join('');
    if (sides.some((s) => s[0] === cur)) sideSel.value = cur;
    sideSel.disabled = !sides.length;
    $('#xbNameLabel').firstChild.textContent = via === 'export' ? 'Export name' : via === 'command' ? 'Command (no slash)' : 'Event name';
    $('#xbName').disabled = via === 'hook';
    $('#xbArgs').disabled = via === 'hook';
    $$('.xb-ours').forEach((el) => { el.style.display = v('xbHits') === 'ours' ? '' : 'none'; });

    const id = (v('xbId') || 'ext_my_spell').toLowerCase().replace(/[^a-z0-9_]/g, '_');
    const side = sideSel.disabled ? null : sideSel.value;
    const name = v('xbName');
    const args = v('xbArgs');
    const aim = v('xbAim');
    const channel = n('xbChannel', 0);
    const warn = [];
    const cast = ['resource = ' + luaStr(v('xbRes') || 'other_script'), "via = '" + via + "'"];
    if (side) cast.push("side = '" + side + "'");
    if (via === 'event') cast.push('event = ' + luaStr(name || 'other_script:cast'));
    if (via === 'export') cast.push('export = ' + luaStr(name || 'CastSpell'));
    if (via === 'command') {
      cast.push('command = ' + luaStr((name || 'mycommand').replace(/^\//, '')));
      if (name.startsWith('+')) cast.push('holdMs = 100');
    }
    if (via !== 'hook') cast.push("args = '" + args + "'");
    cast.push("aim = '" + aim + "'");
    if (channel > 0) cast.push('channel = ' + channel);
    if (v('xbHits') === 'ours') {
      cast.push("hits = 'ours'");
      const hit = ['delay = ' + n('xbDelay', 400), "at = '" + (aim === 'self' ? 'caster' : 'target') + "'", 'count = ' + n('xbCount', 1)];
      if (v('xbStatus')) hit.push("status = '" + v('xbStatus') + "'");
      if (n('xbKnock', 0) > 0) hit.push('knockback = ' + n('xbKnock', 0));
      cast.push('hit = { ' + hit.join(', ') + ' }');
      warn.push("Switch the other script's own damage off, or players get hurt twice.");
    }
    const base = ['damage = ' + n('xbDamage', 0), 'mana = ' + n('xbMana', 10), 'cooldown = ' + n('xbCd', 5), 'wait = ' + Math.max(n('xbWait', 1), channel),
      'range = ' + n('xbRange', 40), 'radius = ' + n('xbRadius', 3)];
    const lines = [
      '{',
      '    id = ' + luaStr(id) + ', label = ' + luaStr(v('xbLabel') || 'My Spell') + ", school = '" + v('xbSchool') + "', element = '" + v('xbElement') + "',",
      v('xbDesc') ? '    description = ' + luaStr(v('xbDesc')) + ',' : null,
      '    cast = { ' + cast.join(', ') + ' },',
      '    base = { ' + base.join(', ') + ' },',
      v('xbRanks') ? '    ranks = { { damage = 5 }, { damage = 5 }, { damage = 5, cooldown = -0.5 } },' : null,
      '},',
    ].filter(Boolean);
    $('#xbOut').textContent = lines.join('\n');

    // the call preview, the way the Architect shows it
    const vals = (PRESETS[args] || []).map((a) => {
      if (a === true) return 'true';
      if (a === 'damage') return String(n('xbDamage', 0) + (v('xbRanks') ? 5 : 0));   // rank 2 = base + the first rank row
      if (a === 'radius') return String(n('xbRadius', 3));
      if (a === 'range') return String(n('xbRange', 40));
      return String(SAMPLE[a]);
    });
    let call;
    if (via === 'event') call = (side === 'server' ? 'TriggerServerEvent' : 'TriggerEvent') + "('" + (name || 'other_script:cast') + "'" + (vals.length ? ', ' + vals.join(', ') : '') + ')';
    else if (via === 'export') call = 'exports.' + (v('xbRes') || 'other_script') + ':' + (name || 'CastSpell') + '(' + vals.join(', ') + ')';
    else if (via === 'command') call = "ExecuteCommand('" + (name || 'mycommand').replace(/^\//, '') + (vals.length ? ' ' + vals.filter((x) => !x.startsWith('vector3') && x !== '{...}').join(' ') : '') + "')";
    else call = "TriggerEvent('rklspellcore:externalCast', '" + id + "', data)  -- your bridge handles it";
    $('#xbCall').textContent = call;
    if (side === 'server_local' || (via === 'export' && side === 'server')) {
      warn.push('Server calls need the admin role and the resource in ExternalSpells.ServerResources = { ' + luaStr(v('xbRes') || 'other_script') + ' }.');
    }
    if (via === 'command' && args === 'table') warn.push('A command line cannot carry a table: pick none, skill or custom tokens.');
    if (via === 'command' && args === 'coords') warn.push('A command line cannot carry a vector3: use target_x / target_y / target_z tokens (Architect, custom).');
    if (aim === 'marker' && channel > 0 && channel * 1000 + 15000 > 20000) warn.push('Marker + cast bar can outlast the cast ticket: raise Settings > Ticket life to 20000 ms or more.');
    if (!/^[a-z0-9_]+$/.test(v('xbId') || 'x')) warn.push('The id may only hold a-z, 0-9 and _ (fixed in the output).');
    warn.push('Turn off the other script\'s own key / command / item, or players can cast it without mana.');
    $('#xbWarn').innerHTML = warn.map((w) => '<li>' + esc(w) + '</li>').join('');
  }

  // ------------------------------------------------------------------ global search
  function initSearch() {
    const input = $('#q');
    const box = $('#results');
    let sel = -1;
    const sections = $$('main section[id]').map((s) => ({ id: s.id, title: (($('h2', s) || $('h1', s) || {}).textContent || s.id).replace(/advanced|skip this if you don't code/i, '').trim(), text: s.textContent.toLowerCase() }));
    const run = () => {
      const q = input.value.trim().toLowerCase();
      sel = -1;
      if (q.length < 2) { box.classList.remove('open'); return; }
      const out = [];
      (window.GUIDE_EXTRA || []).filter((x) => (x.title + ' ' + x.sub + ' ' + (x.text || '')).toLowerCase().includes(q)).slice(0, 6)
        .forEach((x) => out.push({ href: x.href, title: x.title, sub: x.sub }));
      SPELLS.filter((s) => (s.label + ' ' + s.res + ' ' + s.id).toLowerCase().includes(q)).slice(0, 6)
        .forEach((s) => out.push({ href: '#spells', res: s.res, title: s.label, sub: 'Spell · ' + s.res, icon: s.icon }));
      CSPELLS.filter((s) => (s.label + ' ' + s.id + ' ' + s.cls.label).toLowerCase().includes(q)).slice(0, 4)
        .forEach((s) => out.push({ href: '#spells', cls: s.cls.pack + ':' + s.id, title: s.label, sub: 'Class spell · ' + s.cls.label, icon: s.icon }));
      CONFIG.filter((r) => (r[0] + ' ' + r[2]).toLowerCase().includes(q)).slice(0, 4)
        .forEach((r) => out.push({ href: '#config', title: r[0], sub: 'Setting · ' + r[2] }));
      COMMANDS.filter((r) => (r[0] + ' ' + r[2]).toLowerCase().includes(q)).slice(0, 4)
        .forEach((r) => out.push({ href: '#commands', title: r[0], sub: 'Command · ' + r[2] }));
      EXPORTS.filter((r) => (r[0] + ' ' + r[3]).toLowerCase().includes(q)).slice(0, 4)
        .forEach((r) => out.push({ href: '#api', title: r[0], sub: 'Export (' + r[1] + ') · ' + r[3] }));
      sections.filter((s) => s.text.includes(q)).slice(0, 5)
        .forEach((s) => out.push({ href: '#' + s.id, title: s.title, sub: 'Section' }));
      box.innerHTML = out.map((o, i) => '<a href="' + o.href + '" data-i="' + i + '"' + (o.res ? ' data-res="' + esc(o.res) + '"' : '') + (o.cls ? ' data-cls="' + esc(o.cls) + '"' : '') + (o.icon ? ' class="hasico"' : '') + '>' +
        (o.icon ? '<img src="' + esc(o.icon) + '" alt="" width="32" height="32">' : '') + esc(o.title) + '<small>' + esc(o.sub) + '</small></a>').join('') ||
        '<a href="#faq">Nothing found<small>Try the Troubleshooting section</small></a>';
      box.classList.add('open');
    };
    input.addEventListener('input', run);
    input.addEventListener('focus', run);
    input.addEventListener('keydown', (e) => {
      const items = $$('a', box);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items.forEach((a, i) => a.classList.toggle('sel', i === sel));
      } else if (e.key === 'Enter' && items.length) {
        (items[sel] || items[0]).click();
      } else if (e.key === 'Escape') { box.classList.remove('open'); input.blur(); }
    });
    box.addEventListener('click', (e) => {
      const a = e.target.closest('a'); if (!a) return;
      box.classList.remove('open');
      if (a.dataset.res) setTimeout(() => openSpell(a.dataset.res), 350);
      if (a.dataset.cls) setTimeout(() => { showClassTab(); openClassSpell(a.dataset.cls); }, 350);
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.search')) box.classList.remove('open'); });
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') { e.preventDefault(); input.focus(); }
    });
  }

  // ------------------------------------------------------------------ boot
  document.addEventListener('DOMContentLoaded', () => {
    initTheme(); initNav(); initTabs(); initTables(); copyAll();
    $('#dlgClose').addEventListener('click', () => $('#spellDlg').close());
    $('#spellDlg').addEventListener('click', (e) => { if (e.target.id === 'spellDlg') e.target.close(); });
    fetch('assets/classspells.json?v=1').then((r) => r.json()).then(initClassSpells).catch(() => {
      const g = $('#clsGrid'); if (g) g.innerHTML = '<p class="note warn">The class spell list could not load.</p>';
    });
    fetch('assets/spells.json?v=7').then((r) => r.json()).then((data) => {
      initSpells(data); initInstall(); initBuilder(data); initSearch();
    }).catch(() => {
      $('#spellGrid').innerHTML = '<p class="note warn">The spell list could not load (open this page through GitHub Pages or a local web server, not as a file).</p>';
      initInstall(); initBuilder({ schools: [{ id: 'fire', label: 'Fire' }] }); initSearch();
    });
  });
})();
