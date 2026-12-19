/* RKL Spell System guide: annotated screenshots, plain-word recipes, glossary pop-ups, the "help me choose" questions. */
(function () {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // ------------------------------------------------------------------ annotated screenshots
  // spots: [x %, y %, title, text]
  const SHOTS = {
    hud: {
      img: 'img/hud.webp', w: 800, h: 200, alt: 'The hotbar at the bottom of the screen with the health and mana orbs',
      caption: 'The hotbar at the bottom of the screen.',
      spots: [
        [13.4, 60, 'Health', 'Your health (HP). It refills slowly after you stop taking damage, or with a health potion.'],
        [21.6, 66, 'Page', 'Which hotbar page you are on (page 1 of 5). Hold right mouse and roll the mouse wheel to change pages.'],
        [32.5, 64, 'A spell slot', 'Hold right mouse, then press this number key to cast. The big number on the icon counts down the cooldown in seconds.'],
        [51, 64, 'Empty slots', 'Put spells here from the grimoire: press J, open Loadout, drag a spell onto a slot.'],
        [86.5, 60, 'Mana', 'Your mana (MP). Every spell costs mana; it refills by itself over time, or with a mana potion.'],
      ],
    },
    engine: {
      img: 'img/engine.webp', w: 1140, h: 560, alt: 'The aim hint, the cast bar and the admin test menu',
      caption: 'While you aim and cast (left) and the admin test menu (right).',
      spots: [
        [59.8, 31.5, 'Aim hint', 'Shows while you aim a spell: press E to cast where the marker is, BACKSPACE to cancel.'],
        [3.8, 87, 'Cast bar', 'The spell is charging. Press BACKSPACE to stop it; a stopped spell costs no mana.'],
        [75.8, 19, 'Test menu tabs', 'Admins only: type /spelltest. One tab per spell group. Arrow keys left / right change the tab.'],
        [75.8, 40.7, 'Pick a spell', 'Arrow keys up / down pick a spell, ENTER casts it right away (no mana, no cooldown). Good for trying spells.'],
        [75.8, 68.2, 'Keys', 'LEFT ALT shows the mouse so you can click instead; BACKSPACE closes the menu.'],
      ],
    },
    loadout: {
      img: 'img/loadout.webp', w: 1440, h: 810, alt: 'The grimoire on the Loadout page',
      caption: 'The grimoire (press J), Loadout page: this is where you put spells on your hotbar.',
      spots: [
        [24.5, 9.9, 'Pages', 'Skill Tree (learn spells), Codex (read about every spell), Spellbook (your spells), Loadout (your hotbar). Admins also see Architect.'],
        [72, 9.9, 'Level', 'Your magic level and how much XP you need for the next one. Each level gives skill points.'],
        [85.4, 9.9, 'Points', 'Skill points you can spend in the skill trees.'],
        [91.9, 9.9, 'Appearance', 'The quill: change the look (fantasy, book, medieval) and move things around. A- / A+ next to it make the window smaller or bigger.'],
        [9.5, 41.7, 'Schools', 'Magic is sorted into schools. Click one to see only its spells.'],
        [22.8, 26, 'Known spells', 'The spells you have learned. Drag one to the right.'],
        [47.9, 27.8, 'Hotbar pages', 'Drop a spell on a slot. Drag between slots to swap; right-click a slot to empty it. Page 1 is what you see first.'],
        [88, 30.5, 'Spell details', 'Numbers of the selected spell at your rank, and how to learn it.'],
        [88.2, 89.5, 'Show in the tree', 'Jumps to this spell in its skill tree.'],
      ],
    },
    portal: {
      img: 'img/portal_window.webp', w: 1440, h: 810, alt: 'The Super Portal window with three places and four gate looks',
      caption: 'The Super Portal window (type /portal).',
      spots: [
        [16.4, 74.2, 'Where it leads', 'The place your portal opens to when you cast Super Portal.'],
        [13, 82.6, 'Gate looks', 'Four looks for your own gates: Arcane, Web, Gold and Steel. Click one.'],
        [50.6, 32.1, 'A saved place', 'Its name and how far away it is. DESTINATION marks the one your portal leads to.'],
        [91.9, 46.6, 'Set destination', 'Makes your portal lead to this place.'],
        [81.7, 26.8, 'Rename', 'The pencil: give the place your own name.'],
        [85.3, 26.8, 'Move it here', 'The pin: moves this place to where you stand now.'],
        [89, 26.8, 'Clear', 'The bin: empties the place.'],
        [79.2, 67.6, 'Save here', 'Stand where you want to arrive, face the way you want to walk out, and press it.'],
      ],
    },
    tree: {
      img: 'img/tree.webp', w: 1440, h: 810, alt: 'The grimoire on the Skill Tree page',
      caption: 'Skill Tree page: spend points to learn spells and passives.',
      spots: [
        [9.4, 40, 'Pick a school', 'Each school has its own tree.'],
        [37.1, 38.2, 'A learned spell', 'Glowing = you know it. "2/5" means rank 2 of 5: spend more points to make it stronger.'],
        [47.3, 38.2, 'Not learned yet', 'Dark = not learned. The lines show what you need first.'],
        [27.5, 37.8, 'A passive', 'Diamonds are passive bonuses (more damage, more mana ...). They work on their own.'],
        [73, 17, 'Search', 'Type a spell name to find it in the tree.'],
        [88, 22, 'Details', 'What the selected spell does, its numbers now and at the next rank, and what it needs.'],
        [88, 87.5, 'Learn', 'Spends your points on the selected spell or passive.'],
        [68, 88.4, 'Respec', 'Take back all points of this tree to spend them again (the first time is free).'],
        [74.6, 84.4, 'Mini map', 'Click to jump around a big tree. Zoom with the mouse wheel.'],
      ],
    },
    arch_spells: {
      img: 'img/arch_spells.webp', w: 1440, h: 810, alt: 'The Architect editor on the Spells page',
      caption: 'Architect (type /arcana), Spells page: change any spell without touching a file.',
      spots: [
        [9.6, 17.8, 'Architect pages', 'Trees, Spells, Schools, Altars, Shops, Runes, Players, Settings, History.'],
        [9.6, 31.1, 'New spell', 'Add a spell (for example one from another script).'],
        [9.6, 55.5, 'Spell list', 'Click a spell to edit it. Search above the list.'],
        [27.5, 24.4, 'Name, school, icon', 'What players see. The school decides the colour and the tree it belongs to.'],
        [55.4, 24.4, 'Switched on', 'ON / OFF. Turn a spell OFF to hide it from everyone without deleting it.'],
        [31, 42, 'Casting', 'Which spell resource runs it. Leave this alone for our own spells.'],
        [37.5, 55.5, 'Numbers', 'Damage, mana, cooldown, cast time, range, radius at rank I. Use the - / + buttons or type.'],
        [43.7, 70, 'Ranks', 'What each next rank adds (a minus number makes it cheaper or faster).'],
        [28.7, 85.5, 'Requirements', 'Optional: a weapon in hand, a job, a minimum level.'],
        [88, 28.4, 'Preview', 'See the final numbers at any rank before saving.'],
        [88, 83, 'Save · Live / Test cast', 'SAVE · LIVE updates the spell for every player at once (no restart). TEST CAST below it casts the spell right now with these numbers so you can try it. DELETE SPELL removes it for good (switching it OFF is safer).'],
      ],
    },
    arch_trees: {
      img: 'img/arch_trees.webp', w: 1440, h: 810, alt: 'The Architect editor on the Trees page',
      caption: 'Architect, Trees page: build the skill trees by dragging.',
      spots: [
        [9.6, 42, 'Trees', 'One tree per school. Pick one to edit it, or make a new one.'],
        [9.6, 70, 'Add to this tree', 'Drag a Spell node, a Passive, a Keystone or a Gate onto the tree.'],
        [37, 35.5, 'A node', 'Drag it to move it (hold Shift to line it up). Click it to choose its spell and max rank on the right.'],
        [33.7, 24.4, 'Lines', 'What must be learned first. Drag the red knob under a node onto another node to link them; drag a line\'s gold handle to bend it.'],
        [17, 86, 'Zoom', 'Zoom in, out, or fit the whole tree.'],
        [47.5, 88.4, 'Toolbar', 'Undo, Snap (line up), Check tree (finds mistakes), Discard (throw away changes).'],
        [88, 24.4, 'Tree settings', 'Name, school and order of the tree.'],
        [88, 87.5, 'Save · Live for all', 'Saves the tree for every player at once.'],
      ],
    },
    arch_settings: {
      img: 'img/arch_settings.webp', w: 1440, h: 810, alt: 'The Architect editor on the Settings page',
      caption: 'Architect, Settings page: the game numbers for everyone.',
      spots: [
        [22.5, 18.2, 'Levels & XP', 'How much XP a level needs, the max level, points per level, XP per spell hit.'],
        [20, 30.7, 'Health', 'Max health, health per level, how fast it refills. Turn the health system off to keep GTA\'s own.'],
        [20, 37.8, 'Mana', 'Max mana, mana per level, how fast it refills.'],
        [48, 57.3, 'Casting', 'Global cooldown between spells, the longest cast lock, ticket life, and whether spells work in cars.'],
        [20, 61, 'Hotbar', 'How many hotbar pages and slots each player gets.'],
        [20, 68, 'Respec', 'Whether players can take their points back, and the price.'],
        [22.5, 80.4, 'Combat', 'PvP damage (0.75 = players take 75 % of spell damage from other players), critical hit chance and size.'],
        [88, 23, 'XP curve', 'Shows how much XP each level needs with your numbers.'],
        [88, 89.5, 'Save · Live', 'Saves for everyone at once.'],
      ],
    },
    arch_ext_event: {
      img: 'img/arch_ext_event.webp', w: 1440, h: 810, alt: 'The Architect spell form for a spell from another script',
      caption: 'Architect, a spell from another script: the form asks how to start it.',
      spots: [
        [22.5, 20, 'Cast through', 'How the other script is started: Event, Export, Command or Hook.'],
        [33, 20, 'Spell resource', 'The other script\'s folder name. The list shows every script on your server.'],
        [35.6, 27, 'Side', 'Who sends it: the player\'s game (client) or the server.'],
        [22.5, 31.3, 'Event name', 'The name from the other script\'s readme (the form suggests names it finds).'],
        [25.6, 37, 'Arguments', 'What numbers the other script wants. Pick a preset; the preview shows the result.'],
        [37.5, 47.8, 'Call preview', 'Exactly what will be called when a player casts it. Compare it with the script\'s readme.'],
        [26, 53, 'Aim', 'Where the camera looks, a ground marker, or around the caster.'],
        [22, 57, 'Cast bar', 'Seconds of charging before it goes off (0 = none).'],
        [38.7, 70.7, 'Hits', 'Who deals the damage: the other script, or our server (safer, checked).'],
        [23, 87.8, 'Server caps', 'The most damage, radius and range our server will ever allow for it.'],
        [88, 85.3, 'Save, then Test cast', 'Save · Live, then Test cast to try it right away.'],
      ],
    },
    classes_pick: {
      img: 'img/classes_pick.webp', w: 1440, h: 810, alt: 'The grimoire asking the player to choose a class',
      caption: 'Choosing a class in the grimoire (when players may pick their own).',
      spots: [
        [9.5, 17.6, 'Your class', 'Your class and how many you may have (Classes: 0 of 2). CHOOSE A CLASS opens this window.'],
        [50, 36.7, 'Choose your calling', 'A class decides which skill trees you can learn. It never changes your job.'],
        [34.5, 56.1, 'Choose', 'Takes the class. With multi-class on, you can come back and take another one.'],
        [47.8, 20.2, 'Class only', 'A tree of another class shows a lock: you can look, but not learn.'],
        [88.2, 90.7, 'Why not', 'The grimoire always tells you what is missing.'],
      ],
    },
    tree_items: {
      img: 'img/tree_items.webp', w: 1440, h: 810, alt: 'A patron skill tree with a node that needs a level and items',
      caption: 'A patron tree: the selected node needs level 10 and two items.',
      spots: [
        [28.9, 16.8, 'Patron tree', 'Only players on this tree\'s list (or with its ace) see it. Made for donators.'],
        [38.6, 16.9, 'Tree tabs', 'A school can have more than one tree. Click to switch.'],
        [84.4, 42.3, 'Requirements', 'Green = done, red = missing: level, the nodes before it, class and items. "you have 1" counts what is in your inventory.'],
        [88.2, 87.6, 'Learn', 'Works once everything is green. The line under it says what is still missing.'],
      ],
    },
    arch_classes: {
      img: 'img/arch_classes.webp', w: 1440, h: 810, alt: 'The Architect editor on the Classes page',
      caption: 'Architect, Classes page: make and change classes.',
      spots: [
        [9.5, 37, 'Classes', 'Every class. + NEW CLASS makes one.'],
        [9.5, 49.4, 'One class per school', 'Quick start: makes a class for every school and links it to that school\'s tree.'],
        [22.6, 22.7, 'Name, symbol, colour', 'What players see in the class window and on their grimoire.'],
        [17.7, 32, 'Players can choose it', 'OFF = only admins give it (setclass). Good for special or staff classes.'],
        [88.2, 26.9, 'Trees of this class', 'The trees this class learns. You set them on each tree: Trees > the tree > Classes that learn it.'],
        [88.2, 85.5, 'Save · Live', 'Saves for everyone at once.'],
      ],
    },
    arch_patron: {
      img: 'img/arch_patron.webp', w: 1440, h: 810, alt: 'The Architect tree panel of a patron tree with its player list',
      caption: 'Architect, a tree\'s panel: classes, and who may see the tree.',
      spots: [
        [87.5, 38.1, 'Classes that learn it', 'Tick the classes that may learn this tree. None ticked = every player.'],
        [88, 47.1, 'Who sees it', 'Everyone, or Chosen players (patron): only the players on the list below, or with the ace.'],
        [88.2, 51.6, 'Ace', 'Optional: everyone with this ace gets the tree, e.g. a donator group in server.cfg.'],
        [88.2, 62, 'Players with access', 'The list. The red x takes a player off.'],
        [88.2, 69.5, 'Add a player', 'Pick an online player, or type the identifier of someone offline, then GIVE. Saved at once.'],
      ],
    },
    arch_patron_spell: {
      img: 'img/arch_patron_spell.webp', w: 1440, h: 810, alt: 'The Architect spell page with WHO CAN USE IT set to chosen players',
      caption: 'Architect, a spell\'s WHO CAN USE IT: a patron spell and its player list.',
      spots: [
        [23.4, 57.7, 'Players', 'Everyone, or Chosen players (patron): only the players on the list below, or with the ace.'],
        [36.7, 57.7, 'Other players', 'Do not see it, or see it locked: a teaser with a crown, so they know donators get it.'],
        [47.8, 58.1, 'Ace', 'Optional: everyone with this ace gets the spell, e.g. a donator group in server.cfg.'],
        [30, 68.5, 'Players with access', 'The list. The red x takes a player off.'],
        [47.8, 73.4, 'Add a player', 'Pick an online player, or type the identifier of someone offline, then GIVE. Saved at once.'],
        [88.2, 81.3, 'Save · Live', 'Saves the switch and the ace for everyone. The player list saves by itself.'],
      ],
    },
    tree_patron_spell: {
      img: 'img/tree_patron_spell.webp', w: 1440, h: 810, alt: 'A skill tree with a locked patron spell shown as a teaser',
      caption: 'A patron spell in a normal tree, seen by a player who is not on its list.',
      spots: [
        [55.8, 35.5, 'Crown', 'A patron spell. Players on its list learn it like any other node.'],
        [92.7, 15.5, 'Patron spell', 'The tag shows wherever the spell does: tree, codex, spellbook.'],
        [86.2, 40.6, 'Chosen players only', 'Red until the player is on the spell\'s list (or has its ace).'],
        [88.2, 90.7, 'Why not', 'The grimoire says why it cannot be learned.'],
      ],
    },
    arch_node_items: {
      img: 'img/arch_node_items.webp', w: 1440, h: 810, alt: 'The Architect node panel with player level and required items',
      caption: 'Architect, a node\'s panel: the level and items it needs.',
      spots: [
        [47.3, 45.7, 'A node', 'Click a node to set what it needs on the right.'],
        [88.2, 60.2, 'Player level', 'The level a player needs before they can learn this node (0 = none).'],
        [84.5, 65, 'Required items', 'The item name (the list suggests your inventory items) and how many.'],
        [92.2, 65, 'Used up / Kept', 'USED UP = taken when learned. KEPT = they only need to carry it. Click to switch.'],
        [84.9, 74.1, 'Items needed for', 'Rank 1 only, or every rank-up.'],
      ],
    },
  };

  function renderShot(fig) {
    const key = fig.dataset.shot;
    const S = SHOTS[key];
    if (!S) return;
    const dots = S.spots.map((p, i) => '<button type="button" class="dot" data-i="' + i + '" style="left:' + p[0] + '%;top:' + p[1] + '%" aria-label="' + (i + 1) + ': ' + esc(p[2]) + '">' + (i + 1) + '</button>').join('');
    fig.innerHTML =
      '<div class="shot-img" style="aspect-ratio:' + S.w + ' / ' + S.h + '"><img src="' + S.img + '" alt="' + esc(S.alt) + '" loading="lazy" width="' + S.w + '" height="' + S.h + '">' + dots +
      '<div class="bubble" hidden></div><button type="button" class="zoom-btn" aria-label="Show bigger" title="Show bigger">&#10530;</button></div>' +
      '<div class="shot-bar"><button type="button" class="btn tour-prev" aria-label="Previous">&#8249;</button><span class="tour-pos">Click a number, or</span><button type="button" class="btn primary tour-next">Start the tour &#8250;</button></div>' +
      '<ol class="legend">' + S.spots.map((p, i) => '<li data-i="' + i + '"><b>' + esc(p[2]) + '</b> ' + esc(p[3]) + '</li>').join('') + '</ol>' +
      (S.caption ? '<figcaption>' + esc(S.caption) + '</figcaption>' : '');
    let cur = -1;
    const bubble = $('.bubble', fig);
    const set = (i, scroll) => {
      cur = i;
      $$('.dot', fig).forEach((d, j) => d.classList.toggle('on', j === i));
      $$('.legend li', fig).forEach((li, j) => li.classList.toggle('on', j === i));
      const pos = $('.tour-pos', fig);
      if (i < 0) { bubble.hidden = true; pos.textContent = 'Click a number, or'; $('.tour-next', fig).innerHTML = 'Start the tour &#8250;'; return; }
      const p = S.spots[i];
      bubble.innerHTML = '<b>' + (i + 1) + '. ' + esc(p[2]) + '</b>' + esc(p[3]);
      bubble.hidden = false;
      bubble.style.left = p[0] + '%';
      bubble.style.top = p[1] + '%';
      bubble.classList.toggle('left', p[0] > 60);
      bubble.classList.toggle('up', p[1] > 62);
      pos.textContent = (i + 1) + ' of ' + S.spots.length;
      $('.tour-next', fig).innerHTML = i === S.spots.length - 1 ? 'Done' : 'Next &#8250;';
      if (scroll) { const im = $('.shot-img', fig); if (im && im.scrollIntoView) im.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    };
    fig.addEventListener('click', (e) => {
      const d = e.target.closest('.dot');
      if (d) { const i = +d.dataset.i; set(cur === i ? -1 : i); return; }
      const li = e.target.closest('.legend li');
      if (li) { set(+li.dataset.i); return; }
      if (e.target.closest('.tour-next')) { set(cur + 1 >= S.spots.length ? -1 : cur + 1, true); return; }
      if (e.target.closest('.tour-prev')) { set(cur <= 0 ? -1 : cur - 1, true); return; }
      if (e.target.closest('.zoom-btn') || e.target.tagName === 'IMG') openZoom(key, cur);
    });
  }

  // a bigger view of a screenshot (its numbers come along)
  function openZoom(key, cur) {
    const S = SHOTS[key];
    let dlg = $('#zoomDlg');
    if (!dlg) {
      dlg = document.createElement('dialog');
      dlg.id = 'zoomDlg';
      dlg.className = 'zoom';
      document.body.appendChild(dlg);
      dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('.zx')) dlg.close(); });
    }
    dlg.innerHTML = '<button type="button" class="iconbtn zx" aria-label="Close">&times;</button><figure class="shot big" data-shot="' + key + '"></figure>';
    renderShot($('figure', dlg));
    if (cur >= 0) $$('.dot', dlg)[cur].click();
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
  }

  // ------------------------------------------------------------------ themes switcher
  function initThemes() {
    $$('.theme-pick').forEach((box) => {
      const img = $('img', box);
      $$('button[data-theme]', box).forEach((b) => b.addEventListener('click', () => {
        $$('button[data-theme]', box).forEach((x) => x.classList.toggle('on', x === b));
        img.src = 'img/theme_' + b.dataset.theme + '.webp';
        img.alt = 'The grimoire in the ' + b.textContent.trim() + ' theme';
      }));
    });
  }

  // ------------------------------------------------------------------ glossary + pop-ups
  const GLOSSARY = [
    ['Resource', 'A folder of files your FiveM server runs, like a plug-in. rklspellcore is one resource; every spell pack is one too.'],
    ['server.cfg', 'The text file that tells your server which resources to start, and in which order. txAdmin has a "CFG Editor" for it.'],
    ['ensure', 'The word in server.cfg that starts a resource: "ensure rklspellcore". The order of the lines is the order they start.'],
    ['txAdmin', 'The web panel most FiveM servers are run from. It has the Live Console, the CFG Editor and the player list.'],
    ['Server console', 'Where you type server commands (no slash). In txAdmin: Live Console. Admin commands like arcana_give work there.'],
    ['F8 console', 'The console inside the game (press F8). Shows errors from your own game; useful when something does not work.'],
    ['Ace', 'A permission on a FiveM server. "add_ace group.admin arcana.admin allow" lets every admin use the spell editor.'],
    ['Identifier', 'A player\'s ID on the server (license:..., fivem:...). Used to give one person a permission.'],
    ['oxmysql', 'The resource that connects scripts to your database. The grimoire saves players and spells through it.'],
    ['Database', 'Where the server keeps saved data. The grimoire creates its own tables (arcana_...) by itself.'],
    ['Framework', 'The base script your server runs on: ESX, QBCore or Qbox. The spell system finds it by itself (or works without one).'],
    ['ox_inventory', 'An inventory script. Only needed for spell tomes and potions as items.'],
    ['Grimoire', 'The players\' spell book window (press J): skill trees, codex, spellbook, loadout.'],
    ['Architect', 'The in-game editor for admins (type /arcana): change spells, trees, settings without touching files.'],
    ['Hotbar', 'The row of 9 spell slots at the bottom of the screen.'],
    ['Stance', 'Holding right mouse. Spell keys only work during the stance, so nobody casts by accident.'],
    ['Marker', 'The circle on the ground that shows where a spell will land. E casts, BACKSPACE cancels.'],
    ['Cast bar', 'The bar that fills while a spell charges. BACKSPACE stops it for free.'],
    ['Cooldown', 'Seconds you must wait before using the same spell again.'],
    ['Mana', 'The blue orb. Every spell costs some; it refills over time.'],
    ['Rank', 'How strong a spell is (I to V). Spend skill points to rank it up.'],
    ['Skill point', 'What you spend in the skill trees. You get points from levels (XP).'],
    ['Passive', 'A bonus in a skill tree that works on its own (more damage, more mana ...).'],
    ['Class', 'A player\'s calling for magic (Pyromancer, Cryomancer ...). It decides which skill trees they can learn. It is not their job: players keep any job.'],
    ['Multi-class', 'A player with more than one class, so they can learn more trees. Settings > Classes > Classes per player: 2 or more.'],
    ['Patron tree', 'A skill tree only chosen players can see and learn, e.g. donators. Also called a private tree.'],
    ['Patron spell', 'One spell only chosen players can learn and cast, e.g. donators. Others do not see it, or see it locked.'],
    ['Required item', 'An item a player must carry to learn a skill-tree node. "Used up" items are taken when it is learned; "kept" items are not.'],
    ['School', 'A group of magic with its own tree and colour: Fire, Water & Ice, Earth, Storm, Light, Dark, Blood, Wolf, Arcane.'],
    ['Element', 'What a spell is made of (fire, ice, blood ...). It decides the colours, particles, sounds and the status effect.'],
    ['Archetype', 'How a spell behaves: a flying ball, a blast, a breath, a wall, a summon ... Only matters if you make new spells.'],
    ['Status effect', 'An extra effect on a hit: burn, bleed, chill, freeze, soak, shock, stagger, blind, daze.'],
    ['Catalog', 'All spells, trees and settings of the grimoire, stored in the database. The Architect edits it.'],
    ['Seed', 'The catalog that comes with the system. It fills an empty database on the first start.'],
    ['Reseed', 'Loading the seed again (arcana_reseed confirm). A backup is made first; player progress stays; your Architect changes are replaced.'],
    ['Spell id', 'A spell\'s short name the system uses, like fire_blast. Shown in the spell list.'],
    ['Config file', 'A settings file (config.lua). Open it with Notepad or VS Code, change a value, save, restart the server.'],
    ['Escrow', 'Locked (encrypted) script files from Tebex. You can still change the config files.'],
    ['Lua', 'The language FiveM scripts are written in. You do not need it to use the spell system.'],
  ];
  const GLOSS = new Map(GLOSSARY.map((g) => [g[0].toLowerCase(), g]));

  function initGlossary() {
    const list = $('#glossList');
    if (list) {
      const draw = (q) => {
        list.innerHTML = GLOSSARY.filter((g) => !q || (g[0] + ' ' + g[1]).toLowerCase().includes(q))
          .map((g) => '<div class="gl" id="g-' + g[0].toLowerCase().replace(/[^a-z0-9]+/g, '-') + '"><dt>' + esc(g[0]) + '</dt><dd>' + esc(g[1]) + '</dd></div>').join('') || '<p class="count">No word matches.</p>';
      };
      draw('');
      $('#glossSearch').addEventListener('input', (e) => draw(e.target.value.trim().toLowerCase()));
    }
    // pop-ups on <span class="term">
    const tip = document.createElement('div');
    tip.className = 'termtip'; tip.hidden = true; tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);
    let pinned = null;
    const show = (el) => {
      const g = GLOSS.get((el.dataset.t || el.textContent).toLowerCase());
      if (!g) return;
      tip.innerHTML = '<b>' + esc(g[0]) + '</b>' + esc(g[1]);
      tip.hidden = false;
      const r = el.getBoundingClientRect();
      const w = Math.min(300, window.innerWidth - 24);
      tip.style.width = w + 'px';
      tip.style.left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 12)) + 'px';
      const below = r.bottom + 8 + tip.offsetHeight < window.innerHeight;
      tip.style.top = (below ? r.bottom + 8 : r.top - tip.offsetHeight - 8) + window.scrollY + 'px';
    };
    const hide = () => { if (!pinned) tip.hidden = true; };
    $$('.term').forEach((el) => {
      el.tabIndex = 0;
      el.addEventListener('mouseenter', () => show(el));
      el.addEventListener('mouseleave', hide);
      el.addEventListener('focus', () => show(el));
      el.addEventListener('blur', () => { pinned = null; hide(); });
      el.addEventListener('click', (e) => { e.stopPropagation(); pinned = pinned === el ? null : el; if (pinned) show(el); else tip.hidden = true; });
    });
    document.addEventListener('click', () => { pinned = null; tip.hidden = true; });
    window.addEventListener('scroll', () => { if (!pinned) tip.hidden = true; }, { passive: true });
  }

  // ------------------------------------------------------------------ recipes (no coding)
  const W = { game: 'In game', file: 'Edit a file', console: 'Type a command' };
  const RECIPES = [
    ['admin', 'Give myself (or my staff) the editor', ['file'],
      ['Open <b>server.cfg</b> (txAdmin: <b>CFG Editor</b>).',
        'Add this line: <code>add_ace group.admin arcana.admin allow</code>. Everyone in your admin group can now use <code>/arcana</code> and the admin commands.',
        'Not in the admin group yet? Add yourself: <code>add_principal identifier.license:YOUR_LICENSE group.admin</code>. Your license is in txAdmin: <b>Players</b>, click your name, look at the IDs.',
        'Save and restart the server.'], null],
    ['give', 'Give a player a spell', ['game', 'console'],
      ['<b>In game:</b> type <code>/arcana</code>, open <b>Players</b>, pick the player, give the spell.',
        '<b>Or in the server console:</b> <code>arcana_give 12 fire_blast</code> (12 = the player\'s server id from txAdmin\'s player list). In game chat an admin can type <code>/arcana_give me fire_blast</code>. Add a rank at the end: <code>arcana_give 12 fire_blast 3</code>.',
        'The spell id is in the <a href="#spells">Spells</a> list (click a spell).'], null],
    ['points', 'Give a player skill points or XP', ['console'],
      ['Skill points: <code>arcana_points 12 5</code> (give 5). A minus number takes points away.',
        'XP: <code>arcana_xp 12 500</code>. Levels and points follow by themselves.',
        'Check a player: <code>arcana_player 12</code>.'], null],
    ['stronger', 'Make a spell stronger, cheaper or faster', ['game'],
      ['Type <code>/arcana</code> and open <b>Spells</b>.',
        'Click the spell in the list.',
        'Under <b>NUMBERS</b> change Damage, Mana, Cooldown, Cast time, Range or Radius (the - / + buttons or type a number).',
        'Use <b>Preview</b> on the right to see the numbers at each rank.',
        'Press <b>SAVE · LIVE</b>. Everyone has the new numbers at once; no restart.'], 'arch_spells'],
    ['ranks', 'Change what each rank adds', ['game'],
      ['<code>/arcana</code> &gt; <b>Spells</b> &gt; pick the spell.',
        'In <b>RANKS (ADDED PER RANK)</b>, each row is one rank (II, III, IV, V). Write what it adds: <code>5</code> damage, <code>-0.5</code> cooldown (a minus makes it faster).',
        '<b>+ RANK</b> / <b>- LAST RANK</b> add or remove ranks.',
        'Press <b>SAVE · LIVE</b>.'], 'arch_spells'],
    ['off', 'Turn a spell off for everyone', ['game'],
      ['<code>/arcana</code> &gt; <b>Spells</b> &gt; pick the spell.',
        'Click <b>Switched on</b> so it says <b>OFF</b>.',
        'Press <b>SAVE · LIVE</b>. Nobody can learn or cast it now; switch it ON again any time. Nothing is deleted.',
        'To remove it from the server completely, also delete its <code>ensure</code> line (or folder) and restart.'], 'arch_spells'],
    ['tree', 'Put a spell into a skill tree', ['game'],
      ['<code>/arcana</code> &gt; <b>Trees</b> &gt; pick the tree.',
        'From <b>ADD TO THIS TREE</b>, drag <b>Spell node</b> onto the tree.',
        'With the new node selected, choose its spell and max rank on the right.',
        'Link it: drag the <b>red knob</b> under the node it should need onto it. Hold <b>Shift</b> to line things up.',
        'Press <b>CHECK TREE</b>, then <b>SAVE · LIVE FOR ALL</b>.'], 'arch_trees'],
    ['classes', 'Set up classes (Pyromancer, Cryomancer ...)', ['game'],
      ['Classes are off on a new server (since 2.37): <code>/arcana</code> &gt; <b>Settings</b> &gt; <b>CLASSES</b> &gt; <b>Class system on</b>, then <b>SAVE · LIVE</b>.',
        '<code>/arcana</code> &gt; <b>Classes</b>. Click <b>ONE CLASS PER SCHOOL</b> for a quick start, or <b>+ NEW CLASS</b> to make your own (name, symbol, colour, description).',
        'Choose the trees of each class: <b>Trees</b> &gt; pick the tree &gt; <b>Classes that learn it</b> (tick one or more). A tree with nothing ticked stays open to everyone.',
        '<b>Settings</b> &gt; <b>CLASSES</b>: <b>Classes per player</b> (1 = one class, 2 or more = multi-class) and <b>Players choose their own class</b> (OFF = only admins give classes).',
        'Press <b>SAVE · LIVE</b>. A class never touches the player\'s job: they keep any job they have.'], 'arch_classes'],
    ['setclass', 'Give a player a class', ['console', 'game'],
      ['<b>Console:</b> <code>setclass 12 pyromancer</code> (12 = the player\'s server id). Two at once: <code>setclass 12 pyromancer,cryomancer</code>. No class: <code>setclass 12 none</code>.',
        'Add or remove one: <code>addclass 12 stormcaller</code> / <code>removeclass 12 stormcaller</code>. Check a player: <code>checkclass 12</code>.',
        '<b>In game:</b> <code>/arcana</code> &gt; <b>Players</b> &gt; pick the player &gt; <b>CLASSES</b>: add one from the list, click a class to remove it.',
        'With <b>Players choose their own class</b> ON, players pick it themselves: grimoire (J) &gt; <b>CHOOSE A CLASS</b> (top left).'], 'classes_pick'],
    ['paths', 'Add the class paths (werewolf, vampire, demon, elf, witch)', ['game', 'console'],
      ['They are not added by themselves (classes are an option since 2.37). Add them: <code>/arcana</code> &gt; <b>Classes</b> &gt; <b>ADD CLASS PATHS</b>, or type <code>arcana_classes paths</code> in the console. Then switch the class system on: <b>Settings</b> &gt; <b>CLASSES</b> &gt; <b>Class system on</b>.',
        'Give one like any class: <code>setclass 12 vampire</code> (classes: werewolf, vampire, demon, elf, witch). Two at once: <code>setclass 12 vampire,witch</code>.',
        'Players find their tree in the grimoire under <b>CLASS PATHS</b>.',
        'Make your own tree a class path: <b>Trees</b> &gt; the tree &gt; <b>Shown in the grimoire</b> &gt; <b>As a class path</b>, then <b>SAVE · LIVE FOR ALL</b>.'], 'arch_classes'],
    ['giveall', 'Give a player every spell, or every spell of one school', ['console', 'game'],
      ['Every spell: <code>arcana_giveall 12</code>. Add a rank: <code>arcana_giveall 12 3</code>.',
        'One school: <code>arcana_giveschool 12 fire</code> (fire, water, earth, storm, light, dark, blood, wolf, arcane).',
        'Take them back: <code>arcana_takeschool 12 fire</code>, or everything: <code>arcana_takeall 12 confirm</code>.',
        '<b>In game:</b> <code>/arcana</code> &gt; <b>Players</b> &gt; the player &gt; <b>GIVE MANY AT ONCE</b>.',
        'Spells given by an admin work whatever classes the player has.'], null],
    ['multiclass', 'Let players have more than one class', ['game'],
      ['<code>/arcana</code> &gt; <b>Settings</b> &gt; <b>CLASSES</b> &gt; <b>Classes per player</b>: 2 (or more).',
        'Press <b>SAVE · LIVE</b>. A player with two classes learns the trees and casts the spells of both.',
        'Give the second class with <code>addclass 12 cryomancer</code>, or let players choose (<b>Players choose their own class</b> ON).'], 'arch_settings'],
    ['level', 'Make a skill-tree node need a level', ['game'],
      ['<code>/arcana</code> &gt; <b>Trees</b> &gt; pick the tree &gt; click the node.',
        'On the right, <b>Player level</b>: the level needed (0 = none). <b>Points spent in tree</b> works the same way with points.',
        'A spell can also need a level wherever it is learned: <b>Spells</b> &gt; the spell &gt; <b>Min level</b>.',
        'Press <b>SAVE · LIVE FOR ALL</b>.'], 'arch_node_items'],
    ['items', 'Make a skill-tree node need an item', ['game'],
      ['<code>/arcana</code> &gt; <b>Trees</b> &gt; pick the tree &gt; click the node.',
        'Under <b>Required items</b> press <b>+ ITEM</b>, then type the item name (the list suggests your inventory items) and how many.',
        '<b>USED UP</b> = the items are taken when the node is learned. Click it to make it <b>KEPT</b> (they only need to carry them).',
        'A node with more ranks: <b>Items needed for</b> &gt; <b>Rank 1 only</b> or <b>Every rank</b>.',
        'Press <b>SAVE · LIVE FOR ALL</b>. Works with ox_inventory, ESX and QBCore inventories.'], 'arch_node_items'],
    ['patron', 'Make a skill tree only for donators (patron tree)', ['game', 'console'],
      ['<code>/arcana</code> &gt; <b>Trees</b> &gt; <b>+ NEW TREE</b> (or pick a tree) and put nodes in it.',
        'In the tree\'s panel on the right, <b>Who sees it</b>: <b>Chosen players (patron)</b>. Press <b>SAVE · LIVE FOR ALL</b>.',
        'Add players under <b>PLAYERS WITH ACCESS</b>: pick an online player or type an identifier (license:..., char1:...), then <b>GIVE</b>. Saved at once.',
        '<b>Or in the console:</b> <code>treeaccess add fire_patron 12</code> (tree id, then a server id or an identifier). <code>treeaccess remove fire_patron 12</code> takes it away; <code>treeaccess list fire_patron</code> shows the list.',
        'A whole donator group: write an ace in <b>Or players with this ace</b> (e.g. <code>arcana.donator</code>) and add <code>add_ace group.donator arcana.donator allow</code> to server.cfg.',
        'Players without access do not see the tree at all.'], 'arch_patron'],
    ['patronspell', 'Make one spell only for donators (patron spell)', ['game', 'console'],
      ['<code>/arcana</code> &gt; <b>Spells</b> &gt; pick the spell.',
        'Under <b>WHO CAN USE IT</b>, <b>Players</b>: <b>Chosen players (patron)</b>. <b>Other players</b>: <b>Do not see it</b> or <b>See it locked (a teaser)</b>. Press <b>SAVE · LIVE</b>.',
        'Add players under <b>PLAYERS WITH ACCESS</b>: pick an online player or type an identifier, then <b>GIVE</b>. Saved at once. Or <code>/arcana</code> &gt; <b>Players</b> &gt; the player &gt; <b>PATRON SPELLS</b>: click the spell.',
        '<b>Or in the console:</b> <code>spellaccess add phoenix_flame 12</code>. <code>spellaccess remove phoenix_flame 12</code> takes it away; <code>spellaccess list phoenix_flame</code> shows the list.',
        'Giving the spell itself (<code>arcana_give 12 phoenix_flame</code>, or Architect &gt; Players &gt; Give) also puts the player on the list.',
        'A whole donator group: write an ace in <b>Or players with this ace</b> and add <code>add_ace group.donator arcana.donator allow</code> to server.cfg.'], 'arch_patron_spell'],
    ['stats', 'Set up stats and talents', ['game'],
      ['Players spend attribute points on the grimoire\'s <b>Stats</b> tab: Power, Intellect, Vitality, Agility, Focus.',
        'What one point gives, and how many points players get: <code>/arcana</code> &gt; <b>Settings</b> &gt; <b>Stats (attributes)</b>. Turn the stat system off there too.',
        'Give a class its own bonus: <b>Classes</b> &gt; the class &gt; <b>Attribute bonuses</b>.',
        'The <b>Talents</b> tree (20 passives) is open to everyone; edit it in <b>Trees</b> like any tree.',
        'Press <b>SAVE · LIVE</b>.'], 'arch_settings'],
    ['settings', 'Change mana, health, XP or PvP damage for everyone', ['game'],
      ['<code>/arcana</code> &gt; <b>Settings</b>.',
        'Mana: <b>MANA</b> (max, per level, refill speed). Health: <b>HEALTH</b>. Levels: <b>LEVELS &amp; XP</b>.',
        'Players hurting players: <b>COMBAT</b> &gt; <b>PvP damage ×</b> (1 = full damage, 0.5 = half).',
        'Press <b>SAVE · LIVE</b>.'], 'arch_settings'],
    ['vehicle', 'Allow (or stop) casting in cars', ['game'],
      ['<code>/arcana</code> &gt; <b>Settings</b> &gt; <b>CASTING</b> &gt; <b>Cast in vehicles</b> ON or OFF.', 'Press <b>SAVE · LIVE</b>.'], 'arch_settings'],
    ['pvp', 'Stop spells from hurting players (PvE only)', ['file'],
      ['Open <code>rklspellcore/config.lua</code> with Notepad or VS Code.',
        'Find <code>Config.Damage</code> and change <code>Players = true</code> to <code>Players = false</code>. Monsters and NPCs still take damage.',
        'Save and restart the server.', 'Want less damage instead of none? Use Settings &gt; Combat &gt; PvP damage × in the Architect.'], null],
    ['key', 'Change the key that opens the grimoire', ['file'],
      ['Players can change it themselves: GTA <b>Settings &gt; Key Bindings &gt; FiveM</b>, look for the grimoire.',
        'To change the default for everyone: open <code>rklspellcore/arcana/config.lua</code>, find <code>AConfig.Grimoire</code> and change <code>Key = \'J\'</code> (avoid K, F2 and TAB if you use ox_inventory).',
        'Save and restart. Players who already picked their own key keep it.'], null],
    ['accident', 'Stop players casting by accident', ['file'],
      ['By default the spell keys only work while right mouse is held. Keep <code>AConfig.Cast.Stance = true</code> in <code>rklspellcore/arcana/config.lua</code>.',
        'Show the hotbar only while right mouse is held: <code>AConfig.Hud.Show = \'stance\'</code>.',
        'Save and restart.'], null],
    ['look', 'Change how the grimoire looks', ['game', 'file'],
      ['<b>Each player:</b> open the grimoire (J), click the <b>quill</b> at the top right, pick Ironthorn, Fantasy, Book, Fantasy medieval or Arcane Crystal, and arrange the layout. The <b>Full screen</b> button next to the quill fills the screen.',
        '<b>Default for everyone:</b> <code>rklspellcore/arcana/config.lua</code> &gt; <code>AConfig.UI.Theme = \'ironthorn\'</code> (or <code>\'fantasy\'</code>, <code>\'book\'</code>, <code>\'medieval\'</code>, <code>\'crystal\'</code>). <code>PlayerTheme = false</code> keeps everyone on it.',
        'Save and restart.'], 'appearance'],
    ['hud', 'Move the health, mana and skill bar', ['game', 'file'],
      ['<b>Each player:</b> grimoire (J) &gt; <b>quill</b> &gt; <b>EDIT HUD</b>. Drag a part (Health, Mana, Skill bar, Buffs, Cast bar, hunger and thirst, portrait) to move it; the mouse wheel changes its size; hold Shift for no snapping.',
        '<b>Slots one by one:</b> click the skill bar, set <b>Slots</b> to <b>One by one</b> and drag any slot on its own (mouse wheel on a slot = its size). <b>Together</b> makes one bar again.',
        '<b>HUD look</b> in the same window: Realm, Gilded orbs, Abyss globes, Academy or Grimoire theme. A look brings its own layout; <b>Reset</b> puts it back.',
        '<b>Default for everyone:</b> <code>rklspellcore/arcana/config.lua</code> &gt; <code>AConfig.Hud.Look = \'realm\'</code> (or <code>\'gilded\'</code>, <code>\'abyss\'</code>, <code>\'academy\'</code>, <code>\'theme\'</code>) and <code>AConfig.Hud.Vitals = \'bars\'</code> (or <code>\'orbs\'</code>, <code>\'off\'</code>). Save and restart.'], 'appearance'],
    ['wheel', 'Cast with the spell wheel instead of the hotbar', ['game', 'file'],
      ['<b>Each player:</b> grimoire (J) &gt; <b>Loadout</b> tab &gt; at the top pick <b>SPELL WHEEL</b> (or <b>HOTBAR</b>). Drag spells onto the wheel in the same tab.',
        'In game: hold <kbd>X</kbd>, move the mouse toward a spell and let go. Middle mouse, right mouse or Escape casts nothing. A quick tap leaves the wheel open: click a spell.',
        '<b>For everyone:</b> <code>rklspellcore/arcana/config.lua</code> &gt; <code>AConfig.Wheel.Mode = \'choice\'</code> (each player picks), <code>\'hotbar\'</code>, <code>\'wheel\'</code> or <code>\'both\'</code>; <code>Key = \'X\'</code>. Save and restart.'], null],
    ['area', 'Allow spells only in some places (zones, PvP areas, dimensions)', ['file', 'console'],
      ['Stand where spells should work and type <code>/arcana_area</code>. Press F8: it printed a ready zone line for where you stand.',
        'Open <code>rklspellcore/arcana/config.lua</code>, find <code>AConfig.Area</code>, set <code>Enabled = true</code> and paste the line into <code>Zones</code>. A whole dimension: <code>Buckets = { 5 }</code>.',
        '<code>Mode = \'only\'</code> = spells only there (arenas, PvP areas). <code>Mode = \'except\'</code> = everywhere but there (safe zones, hospitals).',
        'Save and restart. The server refuses any cast outside; the HUD and the grimoire hide there too (<code>Block</code>). Your own PvP script can switch players on or off: <code>exports.rklspellcore:SetArcanaArea(src, true)</code>.'], null],
    ['heals', 'Refill a player\'s health and mana', ['console'],
      ['Type <code>heals 12</code> in the server console, or <code>/heals me</code> in game (admins).',
        'Health and mana go full, and hunger and thirst too when esx_status runs. A downed player is not revived: that is your ambulance script\'s job.'], null],
    ['anyclass', 'Open one spell of a class tree to every class', ['game'],
      ['<code>/arcana</code> &gt; <b>Trees</b> &gt; the tree &gt; click the node.',
        'Under <b>Classes</b> pick <b>ANY CLASS</b> (instead of TREE\'S CLASSES). Only this node opens; the rest of the tree stays for its classes.',
        'Its level, items and earlier nodes still count, so an altar or a shop can teach it to anyone who meets them. Press <b>SAVE · LIVE</b>. In the grimoire the node gets a key mark.'], null],
    ['mockbattle', 'Watch NPCs fight with spells (mock battle)', ['game'],
      ['Needs the <code>rklmockbattle</code> resource started (in <code>[spells]/[admin]</code>).',
        '<code>/arcana</code> &gt; <b>Settings</b> &gt; <b>MOCK BATTLE (ADMINS)</b> &gt; <b>Mock battle on</b>, then <b>SAVE · LIVE</b>.',
        'Type <code>/mockbattle 4</code> (4 fighters per team, up to 8) near you; <code>/mockbattle stop</code> ends it. The NPCs cast real spells, never hurt players and cost nobody mana. They heal their own team, raise Protego and can <a href="#clash">clash</a> spells.'], 'arch_settings'],
    ['cleanslate', 'Empty the skill trees and build your own (clean slate)', ['console', 'game'],
      ['Type <code>arcana_cleanslate confirm</code> in the server console. Tip: <b>EXPORT CATALOG</b> first (<a href="#how-undo">how</a>).',
        'A catalog backup is written first (<code>arcana/data/backups</code>), and every character\'s classes are saved there too.',
        'Every spell node leaves the nine school trees; the spells stay in the catalog and players keep the spells they know. The class path trees, every class and every class lock go. Passives, the Talents tree and the class-pack trees stay. Altars that taught a removed node are switched off.',
        'Players get the points they spent back with a respec: <code>arcana_respec 12</code>.',
        'Then build your trees: <a href="#how-tree">put a spell into a skill tree</a>, and point the altars at new spells (<a href="#how-altar">how</a>). Changed your mind? Architect &gt; <b>History</b> &gt; <b>BACKUPS</b> &gt; <b>RESTORE</b>.'], 'arch_trees'],
    ['spelltest', 'Turn the spell test menu on or off', ['game'],
      ['<code>/arcana</code> &gt; <b>Settings</b> &gt; <b>SPELL TEST (ADMINS)</b> &gt; <b>Spell test on</b>, then <b>SAVE · LIVE</b>.',
        'Now admins can type <code>/spelltest</code> (the menu) or <code>/spelltest rklblastspells:fire_blast</code> (one spell at once). Test casts learn nothing and cost no mana.',
        'Switch it OFF again when you are done: every open test menu closes and <code>/spelltest</code> is refused. It is off on a new server.',
        'Only admins can ever use it (ace <code>command.spelltest</code>).'], 'arch_settings'],
    ['language', 'Change the grimoire language', ['file'],
      ['<code>rklspellcore/arcana/config.lua</code> &gt; <code>AConfig.Locale = \'en\'</code> (English) or <code>\'tl\'</code> (Tagalog).', 'Save and restart.'], null],
    ['tome', 'Hand out spells as items or sell them', ['console', 'game'],
      ['Needs ox_inventory and the items from the <a href="#install">install guide</a>.',
        'Give a tome: <code>arcana_tome 12 fire_blast</code>. The player uses it and learns the spell.',
        'Sell them: <code>/arcana</code> &gt; <b>Shops</b> (a merchant in the world), or teach at an altar: <b>Altars</b>.'], null],
    ['altar', 'Put an altar (tome) in the world', ['game'],
      ['Stand where it should be. <code>/arcana</code> &gt; <b>Altars</b> &gt; <b>+ NEW ALTAR</b> &gt; <b>PLACE HERE</b>.',
        '<b>Teaches</b>: click <b>CHANGE</b> and pick a picture from the tabs <b>Spells</b>, <b>Class spells</b> or <b>Passives &amp; talents</b>. A spell in no skill tree is taught as it is; a spell or passive in a tree follows its node, which needs <b>altar</b> in its <b>Learned by</b> (a <b>!</b> on the picture means it does not have it yet). <b>Trial rune</b>: the rune the player traces.',
        '<b>Model</b>: <b>Tome that fits its spell (auto)</b> shows the tome of the spell\'s element by itself, or pick Ember, Tide, Verdant, Storm or Umbral.',
        'Press <b>SAVE · LIVE</b>. Players walk up, press <kbd>E</kbd> and pass the trial.'], null],
    ['quiet', 'Make spells quieter', ['file'],
      ['<code>rklspellcore/config.lua</code> &gt; <code>Config.Sound</code> &gt; <code>Volume = 0.55</code>. Lower = quieter (0 to 1).', 'Save and restart.'], null],
    ['undo', 'Undo a mistake in the Architect', ['game'],
      ['Before you save: <b>Ctrl+Z</b> undoes the last change in a form or tree, <b>Ctrl+Y</b> (or Ctrl+Shift+Z) redoes it. The <b>UNDO</b> / <b>REDO</b> chips do the same.',
        '<code>/arcana</code> &gt; <b>History</b> lists every change with who made it.',
        'Under <b>BACKUPS</b>: <b>EXPORT CATALOG</b> saves everything now; <b>RESTORE</b> next to a backup brings that version back.',
        'Tip: press EXPORT CATALOG before big changes.'], null],
    ['superportal', 'Set up Super Portal', ['game', 'file'],
      ['It comes with the Mobility pack (<code>rklmobilityspells</code>) but sits in no skill tree yet. Put it in one (<a href="#how-tree">how</a>), teach it at an altar or a shop, or give it: <code>arcana_give 12 super_portal</code>.',
        'Players type <code>/portal</code>, stand where they want to arrive and press <b>SAVE HERE</b> (up to 3 places). Then they cast Super Portal somewhere else and walk through the gate.',
        'Mana and cooldown: <code>/arcana</code> &gt; <b>Spells</b> &gt; Super Portal (25 mana and 45 seconds at rank I), then <b>SAVE · LIVE</b>.',
        'More settings are in <code>rklmobilityspells/spells/super_portal.lua</code>, under <code>superportal = {</code>: <code>ms</code> (how long the gates stay open, 30000 = 30 seconds), <code>marks</code> (places per player), <code>who</code> (<code>\'all\'</code> or <code>\'caster\'</code>), <code>maxTravel</code> (metres, 0 = any distance), <code>playerStyle</code> (players pick their own look) and <code>command</code>.',
        'No portals near a jail or a safe zone: <code>blocked = { { coords = { x = 1690.0, y = 2560.0 }, radius = 250.0 } }</code>. No gate opens and no place can be saved there. Save the file and restart.'], 'portal'],
    ['some', 'Start only some spell packs', ['file'],
      ['The spells come in 15 packs, one per kind: <code>[blast]/rklblastspells</code>, <code>[ball]/rklballspells</code> ... Keep only the pack folders you want in <code>[spells]</code>; <code>ensure [spells]</code> starts what is there.',
        'Or start them one by one: in the <a href="#spells">Spells</a> section tick <b>On my server</b> on the spells you want, then untick <b>I want every spell</b> in the <a href="#install">install guide</a>: it writes one <code>ensure</code> line per pack. Paste them into server.cfg instead of <code>ensure [spells]</code>.',
        'Save and restart. Spells of the packs you left out are hidden from the grimoire by themselves. A pack folder that is there but not started shows its spells greyed: take the folder out to hide them.'], null],
    ['newspell', 'Add a spell pack you bought later', ['file', 'game'],
      ['Copy the pack folder into your <code>[spells]</code> folder, e.g. <code>[blast]/rklblastspells</code>. Had the same spells as single folders (rklfireblast ...)? Delete those: a spell must not run twice.',
        'If you start packs one by one, add <code>ensure</code> plus its name to server.cfg (with <code>ensure [spells]</code> nothing to add).',
        'Restart the server (or type <code>refresh</code> then <code>ensure</code> plus its name in the console).',
        'On its first start the pack hands the grimoire its spells. Spells the grimoire already had keep their tree spot; new ones get none: put them in a tree (<a href="#how-tree">how</a>), an altar or a shop.'], 'arch_spells'],
    ['other', 'Add a spell from another script', ['game'],
      ['See <a href="#external">Spells from other scripts</a>: answer three questions and the guide fills in the form for you.'], 'arch_ext_event'],
  ];

  function initRecipes() {
    const box = $('#recipes');
    if (!box) return;
    let where = 'all';
    let q = '';
    const draw = () => {
      const list = RECIPES.filter((r) => (where === 'all' || r[2].includes(where)) &&
        (!q || (r[1] + ' ' + r[3].join(' ')).toLowerCase().includes(q)));
      box.innerHTML = list.map((r) => '<details class="recipe" id="how-' + r[0] + '"><summary><span>' + esc(r[1]) + '</span><span class="wheres">' +
        r[2].map((w) => '<span class="where ' + w + '">' + W[w] + '</span>').join('') + '</span></summary><div><ol>' +
        r[3].map((s) => '<li>' + s + '</li>').join('') + '</ol>' +
        (r[4] ? '<button type="button" class="btn see-shot" data-shot="' + r[4] + '">See the screen</button>' : '') + '</div></details>').join('') ||
        '<p class="count">Nothing matches. Try other words, or ask in <a href="#faq">Troubleshooting</a>.</p>';
    };
    $('#recipeWhere').addEventListener('click', (e) => {
      const b = e.target.closest('.chip'); if (!b) return;
      where = b.dataset.w;
      $$('.chip', $('#recipeWhere')).forEach((c) => c.classList.toggle('on', c === b));
      draw();
    });
    $('#recipeSearch').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); draw(); });
    box.addEventListener('click', (e) => { const b = e.target.closest('.see-shot'); if (b) openZoom(b.dataset.shot, -1); });
    draw();
    // open a recipe from a #how-... link
    const fromHash = () => {
      const h = location.hash;
      if (h.startsWith('#how-')) { const d = $(h); if (d) { d.open = true; setTimeout(() => d.scrollIntoView({ block: 'start' }), 50); } }
    };
    window.addEventListener('hashchange', fromHash);
    fromHash();
  }

  // ------------------------------------------------------------------ "help me choose" (spells from other scripts)
  const ANSWERS = {
    command: { via: 'command', side: 'client', args: 'none', say: 'Cast through <b>Command</b>. Type the command <b>without the slash</b> (for /fireball type <code>fireball</code>).' },
    key: { via: 'command', side: 'client', args: 'none', say: 'A key is a command that starts with <b>+</b>. Search the script for <code>RegisterKeyMapping</code>; the command next to it (like <code>+fireball</code>) is what you type.' },
    event: { via: 'event', side: 'client', args: 'skill', say: 'Cast through <b>Event</b>, side <b>Client</b>. Copy the name inside <code>TriggerEvent(\'...\')</code> from the readme.' },
    sevent: { via: 'event', side: 'server', args: 'coords', say: 'Cast through <b>Event</b>, side <b>Server event sent by the caster</b>. Copy the name inside <code>TriggerServerEvent(\'...\')</code>.' },
    export: { via: 'export', side: 'client', args: 'skill', say: 'Cast through <b>Export</b>, side <b>Client</b>. In <code>exports.magic_pack:CastSpell(...)</code> the resource is <code>magic_pack</code> and the export is <code>CastSpell</code>.' },
    item: { via: 'export', side: 'client', args: 'none', say: 'An item usually calls an export: in ox_inventory\'s items it looks like <code>client = { export = \'magic_pack.CastSpell\' }</code>. Resource = before the dot, export = after it. Then remove the item so it is not free.' },
    unknown: { say: 'Open the script\'s readme first. No readme? Open its Lua files in Notepad and search for <code>RegisterCommand(</code>, <code>RegisterNetEvent(</code> or <code>exports(</code>, then use the table below the builder. Or ask the script\'s seller: "how do I start a spell from another script?"' },
  };
  function initHelper() {
    const box = $('#xbHelp');
    if (!box) return;
    const set = (id, val) => { const el = $('#' + id); if (!el || val == null) return; if (el.type === 'checkbox') el.checked = val; else el.value = val; el.dispatchEvent(new Event('change', { bubbles: true })); };
    const flash = (ids) => ids.forEach((id) => { const el = $('#' + id); if (!el) return; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); });
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-q]'); if (!b) return;
      $$('button[data-q="' + b.dataset.q + '"]', box).forEach((x) => x.classList.toggle('on', x === b));
      const v = b.dataset.v;
      if (b.dataset.q === 'how') {
        const A = ANSWERS[v];
        if (A.via) { set('xbVia', A.via); set('xbSide', A.side); set('xbArgs', A.args); flash(['xbVia', 'xbSide', 'xbName', 'xbArgs']); }
        if (v === 'key') { const n = $('#xbName'); if (!n.value.startsWith('+')) n.value = '+' + n.value.replace(/^\+/, ''); n.dispatchEvent(new Event('input', { bubbles: true })); }
        $('#xbHelpSay').innerHTML = A.say;
      } else if (b.dataset.q === 'hits') {
        set('xbHits', v); flash(['xbHits']);
      } else if (b.dataset.q === 'aim') {
        set('xbAim', v); flash(['xbAim']);
      }
    });
  }

  // ------------------------------------------------------------------ search hooks for guide.js
  window.GUIDE_EXTRA = []
    .concat(RECIPES.map((r) => ({ href: '#how-' + r[0], title: r[1], sub: 'How to · ' + r[2].map((w) => W[w]).join(', '),
      text: r[3].join(' ').replace(/<[^>]+>/g, ' ') + (r[0] === 'pvp' ? ' pvp pve' : '') })))
    .concat(GLOSSARY.map((g) => ({ href: '#glossary', title: g[0], sub: 'Word · ' + g[1] })));

  document.addEventListener('DOMContentLoaded', () => {
    $$('figure.shot[data-shot]').forEach(renderShot);
    initThemes(); initGlossary(); initRecipes(); initHelper();
  });
})();
