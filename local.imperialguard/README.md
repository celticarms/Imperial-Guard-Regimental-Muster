# Imperial Guard | Regimental Muster 0.7.2

An unofficial standalone Imperial Guard mod for Dropnauts. Your six starting soldiers keep their human health, skills, names and roles. Your Dropnauts, militia, armour and air wing share your regiment's colours.

This edition includes 180 new Blender portraits covering six crew roles across all 30 regiments. New Campaign, recruitment, crew cards, personnel files and loadout thumbnails use the selected regiment. Each role has a fixed portrait, like the game's six original role pictures. The portraits depict typical equipment. Check Loadout for each soldier's actual gear and protection.

The artwork uses separate cloth, armour and trim masks for custom colours. Confirm a regiment to update the crew. A restored campaign uses its saved regiment. The mod leaves civilian and enemy portraits alone. The portrait canvases and the game's role image overlay depend on the Windows UI layout and may change in a later build. No Blender installation is required to play.

## Choose your regiment

1. Extract the archive into **Mods → Open mods folder**. Check for `mods/local.imperialguard/mod.json`. Skip this step if the mod is already listed.
2. For a Guard campaign, leave **Astartes | Twin Drop** off. For a joint campaign, enable a compatible version of Twin Drop (0.26.2 or later) with Guard first in the mod list. Allow **Run code** for both.
3. Enable **Imperial Guard | Regimental Muster**, allow **Run code** for this mod, then choose **Reload mods**.
4. Open **New Campaign** and click **Cadian Shock Troops** above your crew. Search the list, turn the preview with the arrows, and choose a uniform. Optionally give the regiment a name and change its cloth, armour and trim. **Reset** restores the selected uniform's defaults. **Cancel** discards the open preview.
5. Choose **Confirm selection** and launch. The campaign saves the regiment. Start a new campaign to play another one.

Without code permission, the data files supply a common Cadian flak uniform, Guard equipment names, all infantry weapon replacements and the three original Guard issue weapons. The portraits, chooser, per-soldier armour, fleet, aircraft and vehicle refits, saved palette and automatic starting issue require code. Dropnauts may ask for permission again after an update.

## Joint campaigns with Twin Drop

In a mixed campaign each Guardsman now gets the regiment’s base uniform through the game’s crew system. This also applies when you load a previous campaign. If a game update disables the detailed armour renderer, the base uniform still distinguishes your Guardsmen from Marines on builds with the crew API. Existing weapons, armour tiers and faction assignments stay intact. If the game prompts you after updating, allow **Run code** for both trusted mods and choose **Reload mods**.

Choose both a regiment and a chapter on New Campaign. The six crew members shown are Guardsmen. Four Marines join them at launch. Both forces use the game's normal party selection, teams, movement and loadout controls. Look for **GUARD** and **ASTARTES** beside names on the roster, team list and Loadout screen.

Choose **Guard** or **Astartes** on the hub recruitment screen before hiring. The choice stays in effect for the campaign until changed. Normal supply, civilian and bunk limits apply. If your ten starting soldiers fill eight bunks, build a Barracks before hiring more troops. The role's standard weapon becomes the faction's issue weapon. Other purchases keep the weapon you selected. Volunteers outside hub recruitment join the Guard. Changing weapons or armour never changes a soldier's faction.

Twin Drop supplies the shared vehicle slots, aircraft and refits. The 148 additional Guard vehicles keep their own IDs and regimental paint. Your Guard-only campaign still has its full vehicle and aircraft conversion.

Back up an existing campaign before enabling both mods. A saved Guard squad stays Guard, and an existing Twin Drop squad stays Astartes. An imported campaign receives no bonus troops. Recruit the other faction at the hub. Keep both mods enabled for a joint save. All co-op players share the hub recruitment choice. Live multiplayer remains unverified.

## Regimental armour

Use **Preview armour** and **Preview plates** in the regiment picker to inspect the combinations before you launch. The picker saves the regiment and colours. To issue gear, open **Loadout** and choose a soldier, or select armour when recruiting a new soldier. Existing Guard saves use the regiment and equipment already on file.

| Original slot | Guard issue | Supply | Unlock |
| --- | --- | ---: | --- |
| Fatigues | Guard Fatigues | 0 | Starting equipment |
| Flak vest | Guard Flak Armour | 8 | Starting equipment |
| Plate carrier | Carapace Armour | 18 | Armoury |
| Hardshell | Heavy Carapace | 32 | Armoury and Workshop |

**Plates** are issued separately for a drop. Guard Plate Inserts research unlocks Flak Inserts and Carapace Inserts. Storm Plating unlocks Storm Plates. Choose a personal preference or follow the squad setting. The preview shows the requested combination. In the field you see what the game issued. It skips inserts that add no protection and can fall back to a lower unlocked kit.

All 30 regiments keep their own headgear, packs, cloth, armour colour and trim. Your leader and gunner normally start with carapace and the other four soldiers with flak. The armour slots retain their original protection by body zone, speed, fatigue and detection effects. Vehicle armour, enemy uniforms and civilian clothes are unchanged. An occasional hard-coded loot message may use the original armour name.

## Regimental armoury

Version 0.3.0 replaces all 34 standard primary weapon slots and the automatic backup pistol. See the [armoury list](ARMOURY.md) for the complete conversion. Build an armoury and choose a soldier's primary weapon in the loadout screen. The squad's fallback weapon is a Laspistol. It appears automatically when primary ammunition runs out.

- Original slot IDs, roles, costs, research gates, fire modes and magazine sizes stay in place. A stored rifle becomes an M36 Lasgun, for example. The three original mod weapons remain available. You can load a previous Guard campaign without starting over.
- Each replacement has its own model, weapon card and tuning. The eleven specialist weapons retain native firing rules, including indirect fire, missile locks, backblast, flame, arc chaining, beam penetration and heat. Specialist data loads on campaign entry.
- The replacement follows the weapon slot. Militia and other units drawing on a shared slot also receive that pattern. Dropnauts can copy changed fields to derived enemy guns. Private enemy weapons, civilian pistols, unarmed attacks, grenades carried as gear and ship-to-ship weapons are outside the squad armoury.
- Patterns, colours and balance are original interpretations for Dropnauts. The hand weapons have fixed finishes. Regiment selection controls uniforms and vehicle paint.

## Vehicles

The Vehicle Deck now shows the Guard models in both the berth cards and the selected vehicle panel. The starting ship is a Valkyrie with a pintle heavy bolter. The fighter is a Thunderbolt and the first garage vehicle is a Tauros. Loading an existing campaign keeps its equipment, pilots, berth assignments and purchased upgrades. A saved squad keeps its weapons. Automatic starting issue only runs on new campaigns.

Vehicle refits use the heavy stubber, Guard autocannon and missile rack. Existing weapon purchases retain their IDs and prices. Conventional turrets change on deployment. Special elevating artillery mounts retain their carriage. Garage previews show the factory pattern.

Your starting buggy becomes a Tauros. Open the ship garage or a built Motor Pool to field more vehicles. Stage 2 unlocks lighter patterns and Stage 3 opens the heavy line. The [vehicle list](VEHICLES.md) covers every replacement and the costs and crew of all 162 Motor Pool patterns.

- All 14 standard player ground slots keep their IDs, including the utility vehicles. Another 148 patterns use mod IDs. Some variants share chassis, guns or both. Refit equipment can affect effective stats. The regiment sets the paint automatically.
- The 10 base aircraft slots and their numbered flights use Guard airframes. The aircraft retain their flight roles, upgrade slots and carrying capacities. The new equipment includes door bolters, rocket pods and an Avenger bolt cannon. Attack runs use revised gun profiles. Door fire, missiles, bombs and defensive guns retain the native targeting and effects.
- The convoy supply truck, colony technical and militia walker use Guard models and keep their original tasks. Enemy-only vehicles, civilian traffic and designs you create in the vehicle editor are outside the replacement roster.
- These are original Dropnauts interpretations. The game supports up to two active vehicle weapons. Other visible guns are decorative. The Basilisk, Minotaur and Earthwrecker use native howitzer support, and the Hydra uses native flak. Other artillery uses direct fire. Exotic weapons use the game's available shot and area effects. Boats use amphibious movement. Recovery, bridge and drill vehicles use existing transport or engineering actions. There is no new towing, bridge construction, tunnelling or naval simulation.
- Vehicle names and families draw on the [Guard vehicle index](https://wh40k.lexicanum.com/wiki/Imperial_Guard_Vehicles_%28List%29) and [Imperial Navy aircraft list](https://wh40k.lexicanum.com/mediawiki/index.php?title=Imperial_Navy_Vessels_%28List%29). Static emplacements and individual equipment upgrades are outside this list.

## Starting issue

The New Campaign crew preview shows the weapons issued at launch. Loadout identifies the automatic backup weapon as a Laspistol. These corrections leave existing equipment and combat stats unchanged.

| Role | Weapon | Rounds | Fire modes |
| --- | --- | ---: | --- |
| Leader, rifleman, medic, engineer | Muster Lasgun | 45 | Single, burst, auto |
| Recon | Long-las | 12 | Single |
| Gunner | Heavy Stubber | 80 | Burst, auto |

The starting issue happens once when you launch from the picker. A campaign that predates this mod uses Cadian uniforms and keeps existing loadouts. Use a built armoury to change weapons or equip recruits. All roles can use the lasgun. Riflemen can also take a long-las.

## Scope and compatibility

- All selections use the same combat rules. The helmets, masks, packs and coats are visual. Rough Riders fight on foot. The rotating preview shows the mod parts on a simplified mannequin. Actual faces, poses and proportions come from Dropnauts.
- Your 0.1.0 regiment carries over through its existing campaign field. Old stock garage IDs resolve to the new patterns. User names, health and fuel are retained where the game permits. Keep a separate save before updating. Keep the mod and its code active for these saves, as removing it can invalidate new vehicle IDs and equipment. The mod does not alter map generation or consume campaign randomness to choose colours.
- For co-op, match the mod files, versions, order and code permission on every machine. The host chooses the regiment at campaign creation. Live multiplayer has not been verified.
- Version 0.7.2 targets Steam build 27749666 on Windows. It restores Guard armour, vehicle rendering and starting weapons after the patch. It keeps the previous campaign fields, equipment IDs and adapters for older builds. The New Campaign menu, per-soldier armour renderer, Loadout and recruitment previews, automatic weapon issue, animated legs, artillery joints, aircraft labels, vehicle previews and paint overrides depend on build-specific interfaces or extra table fields. Updates may change those features. If individual armour rendering is unavailable, the regimental uniform remains. If starting issue is unavailable, use the armoury. Vehicle prices and combat balance are provisional.
- The roster draws on [the three featured Guard regiments](https://www.warhammer-community.com/en-gb/articles/e3vcso57/field-dedicated-command-infantry-and-heavy-weapons-squads-for-the-three-biggest-astra-militarum-regiments/) and [Lexicanum's notable regiments](https://wh40k.lexicanum.com/wiki/Imperial_Guard_Regiments#Notable_Militarum_Regimentos), plus Tempestus Scions, Ventrillian Nobles and Necromundan Spiders. The uniforms, palettes, weapon models, las sounds and balance are original interpretations for this mod.
