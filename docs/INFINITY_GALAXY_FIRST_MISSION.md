# Math Adventure · Infinity Galaxy

## Playing the Windows game

Extract the Windows game ZIP and open **InfinityGalaxy.exe**. The Windows x64 game includes its artwork, story and rules. It uses .NET Framework 4.8 and the Microsoft Edge WebView2 Evergreen Runtime on the PC. Pick the comet, moon or sun to give each player an independent save slot. The title screen opens in Greek and also offers English and German.

**Start the story** takes you from the sleeping observatory to a stranded ferry. Pilot the rescue ship, light three navigation beacons, collect two engine cells and tow the ferry through the guiding buoys into harbour. Its homecoming opens the four-world chart. **Explore the four worlds** takes a new slot directly to that chart.

Visit the four destinations in any order. Each solved puzzle lights a beacon on the chart. Lighting all four opens the Infinity Gate and unlocks the next chart. Three chart arrangements are available at each difficulty. Explorer uses short counts and directly visible targets. Navigator introduces descending sequences and larger constructions. Captain adds alternating intervals, factory dimensions hidden in an order and bridge gears that turn their neighbours. A player chooses the difficulty without an age or time gate.

| Destination | Adventure |
| --- | --- |
| Planet Numeria | Find the missing numbered buoy on each leg of the ferry route. |
| Crystal Caverns | Transfer crystals between two lifts until both satisfy their delivery target. |
| Robot Factory | Build rows and columns of robots to fill the order. |
| Geometry Islands | Turn bridge pieces until their paths connect both shores. In Captain, the next gear turns too. |
| The Infinity Galaxy | Carry a spark from the moon to the harbour, build a lantern and light the observatory to reveal a comet. |

The Windows app saves each move on this Windows account. Close the game and choose the same slot and **Continue** to return. You can leave a world for another and come back to its unfinished puzzle. Flight codes and files offer a manual backup. **Esc** pauses play. Sound effects are opt-in. Mouse and keyboard controls and an on-screen motion switch are available.

## Beyond the Infinity Gate

When the four beacons are lit, fly through the Infinity Gate and choose **Follow the signal**. If your ship was already at the gate in an earlier build, choose that ship and **Continue flight**. You can also explore another four-world chart from the gate.

Mara, the keeper of Tideglass Lighthouse, is tapping on the brass rail. Her lantern boats are waiting in fog, and her lamp points at her boots. Sail to her jetty using either of the two distances on your controls. You can return to the start of the channel to try another route. At the tower, load the counterweight basket and aim the lens. Work the shutter to send the harbour signal. The length of a flash is a button choice, so you can pause between flashes.

After the last boat ties up, open the blue biscuit tin its sailor brings ashore. Read Mara's sister's clue. Count rows down from the top and columns across from the left, then select the square where they meet. An empty square lets you try again. Find all three keepsakes by unfolding the next chart after each discovery. Explorer uses a 3 × 3 chart, Navigator a 3 × 4 chart and Captain a 4 × 4 chart. The search is for this visit only. Your ship still resumes at the lighthouse homecoming.

To try the ending from a clean browser flight, open **Flight code** and enter `IG3-T-0-0-3-5-3-3`. This opens Explorer's first chart with the boats already home. To start that lighthouse crossing instead, enter `IG3-T-0-0-0-0-0-0`. Developers can build the standalone browser game with `node scripts/build-infinity-galaxy.mjs` after the pinned dependency install. The game opens directly from `.cache/galaxy-delivery/Infinity-Galaxy.html`.

In the Windows game, importing a different flight file or code previews the replacement for your selected ship. Cancel to keep sailing from your current position. Early harbour and ferry codes (`IG1`) carry the position only. If you move one to another ship, that ship's difficulty applies when you reach the four worlds.

In the browser edition, choose **Save game** to keep a playable HTML copy at your current position. The Windows edition uses its usual three ship slots. To build the Windows ZIP from source, run `.\desktop\build.ps1` from the repository root with the pinned Node installation, the .NET Framework reference assemblies, .NET SDK 10.0.401 and the WebView2 SDK files specified in the script. It writes `.cache/windows-game/Math-Adventure-Windows.zip`.

### Tideglass verification on 10 December 2026

The delivered Windows ZIP has SHA-256 `433aedc8eb703f4a7fdd7a7a11b2c01d7afbf26ac6056e198bfe8e892c0f56c2`. A separate frozen install reproduced the same package. The actual executable opened a synthetic Explorer flight at the old gate, reached Mara, and resumed with one counterweight loaded after closing. The player corrected an unsuccessful aim and flash, brought the boats home and opened the tin. A second restart restored the completed gate and the option to revisit Mara.

The Greek chapter starter has SHA-256 `8f7af5c17e1c90bb13784e5108254d4bd4ae54be4659b98d3aae16f28c70178a`. Chrome 158 opened it offline and played its first move. The browser playthrough also covered a fresh four-world chart, the complete chapter by keyboard, the other difficulties and each stage in all three draft languages at 320 CSS pixels with doubled root text. The test saved and reopened the document produced by **Save game**. The browser sandbox denied the Chrome download's final disk write, so the harness wrote those same bytes.

Independent rules checks solved all nine charts and examined 34,748 bounded checkpoint combinations. A deliberate weight change failed the expected assertion. All 47 focused tests passed. The isolated repository run passed formatting, lint, typechecking, the governance fixtures and 1,497 tests. Its 34 failures were confined to the two loopback server and proxy suites, where the environment denied local connections. Both production builds passed separately. The shared checkout formatter also traversed an unrelated nested worktree. The registry was unreachable for a current dependency audit.

## Playing the first flight

In the Windows game choose **Start the story**. In the browser prototype choose a badge, open **Explore** and enter **Infinity Galaxy**. The two entries share the React/TypeScript scenes and domain rules under [ADR-0001](adr/ADR-0001.md). A painted harbour and moon, a separate movable ship and the comet reveal give the flight its visual character. The art was generated for this game.

1. Star Harbour has nine loose sparks. Fly to Spark Moon and pick up the missing spark.
2. Return to Star Harbour. Combine the nine sparks and the carried spark into one lantern. The rack empties as the lantern moves onto the ship.
3. At the observatory, add the lantern to the nine already there. Ten lanterns with ten sparks apiece light the telescope. A comet appears.
4. Open the onboard Star Atlas whenever you like. Zoom out to see ten groups the size of the previous view, or zoom in to examine one group. The atlas ranges from one star through **10¹⁸ = 1,000,000,000,000,000,000**.

Landmarks can be selected in the painting or with labelled buttons. With the flight scene focused, arrow keys move the ship between landmarks and Enter or Space interacts. The mission text follows the instruction language and the controls follow the UI language. Greek, British English and German wording is draft.

A visit out of sequence leaves the inventory intact, and the atlas is accessible before the first collection. The domain model supplies the counts. Changing the atlas zoom is an exploratory action. Saved game positions contain the state of the adventure. The separate synthetic play surface can also launch the mission.

### Reading the star map

The first four views draw 1, 10, 100 and 1,000 individual stars. At 1,000, each of ten panels contains ten rows of ten. Zoom out once more and the lens shows ten miniatures of that thousand-star field, for a total of 10,000.

On wider views a symbol beside the lens shows how many stars it represents. A spiral represents a million stars. At the widest view, 1,000 constellation symbols each represent 1,000,000,000,000,000 stars. Zooming in retraces the same maps in reverse order.

### Motion during flight

The harbour lamp sweeps the sky as the scout hovers. Choose a destination to fire the engine or change course while the ship is moving. **Look around** sends a scan across the selected landmark. Picking up the spark and building the lantern move the cargo aboard. Lighting the telescope sends the comet across the painting. In the Star Atlas, zooming moves the stars inside the lens while the count and controls stay in place.

The **Scene motion** switch in the header turns movement off for the visit. The mission follows the device's reduced-motion setting, including changes made during play. Every action can be taken immediately, even during a flight.

## Windows game and expedition verification

The desktop renderer completed the observatory, all three rescue sectors, four world puzzles and the gate. Separate ships completed Explorer, Navigator and Captain. Closing and relaunching the renderer preserved the exact rescue position, unfinished worlds and the ending. An independent native Windows run used the actual executable, transferred cargo to a 4/2 split, closed the game, played a second ship and resumed the first ship at 4/2. All positions used for these checks were synthetic.

Independent rules tests solved all three chart variants at each difficulty and checked the 4,096 reachable Captain bridge configurations. Save tests covered independent slots, protection of damaged and newer data, stale writers and retry after a failed write. A complete repository check in this environment remains limited by the two loopback test suites. Age-range engagement, language review and assistive-technology use on other devices require further observation.

## Earlier observatory and atlas verification

The domain tests cover all twelve combinations of mission stage and destination, conservation of the hundred sparks and every power of ten from exponent zero through eighteen. A deliberately duplicated spark and an excluded final atlas value each failed their respective assertions before restoration.

Installed Chrome 158.0.8127.108 exercised the ordinary and synthetic entries in three mixed-language configurations using locally supplied production assets. The synthetic record and revision were identical before and after the flight. A separate double-clickable HTML build passed a Chrome file-open test with networking disabled. At a 320 CSS pixel viewport and doubled root text, the focused flight controls left the artwork and keyboard instructions visible. The lantern showed ten individual sparks and the 100-star lens contained ten groups of ten. Both WebP images appear in the synthetic build's offline inventory with matching byte lengths and hashes.

The environment blocked native loopback navigation from Chrome and Edge exited before loading the scene. The standalone offline check and asset inventory therefore establish narrower evidence than a current PWA service-worker lifecycle or an Edge playthrough. Draft wording, assistive-technology delivery and owner playtesting remain open.

On the working checkout base `f5f3866`, a clean source snapshot with the installed pinned tools passed formatting, lint, all four TypeScript projects, fixture validation and both production builds. Its unit/property run passed 1,442 tests. The 34 failures were confined to the browser-proof server and proxy suites in this restricted environment. The full repository gate remains open.

The animated standalone candidate has SHA-256 `2b2a17eeda9080d14a487560b9c82971f42f13b4bb5139c5a6d006057cc09c17`. In offline Chrome 158, redirecting from either end of the harbour while still in flight turned the scout toward the moon from its actual position. Rendered motion checks covered the mission pickups, comet crossing, atlas zoom, keyboard play and interruption with the scene switch and device preference. The access and device limits above still apply.

Owner feedback on the previous atlas revealed that the map itself was visually identical from 1,000 stars upward. The corrected illustrations use the exact domain total to determine the number of marks at each scale. The browser regression compares the pictures independently of the printed total, checks the number and weight of the marks against each power of ten, and revisits a scale to check that the picture is reversible.

The corrected offline HTML has SHA-256 `198b64c8c007457d626af7c876f00ecb4872674182b958a85845f0116d932d07`. Chrome 158 produced 19 distinct settled map images with their labels excluded from the comparison. All 18 reverse steps restored the earlier image exactly. The ordinary and synthetic entries also passed the full sequence. At 320 CSS pixels and doubled text, the large numbers wrapped between complete three-digit groups. Above 1,000, the enlarged key gives the value of the small map symbols.
