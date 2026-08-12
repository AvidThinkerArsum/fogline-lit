# Parts

Every clickable part in every scene, with its box in the scene picture's own pixels (x, y, width, height on a 1536 × 1024 picture). Useful when a picture is replaced and the parts need moving.

## Scene 1 · The lighthouse

- **Lamp lever**: 1172, 262, 96 × 104
- **The lens**: 1108, 160, 180 × 100
- **Bell**: 1292, 160, 70 × 92
- **Foghorn**: 1322, 242, 112 × 146
- **Weathervane**: 1118, 6, 146 × 96
- **The Keeper**: 962, 206, 106 × 186
- **Clock**: 1198, 406, 100 × 112
- **Logbook**: 1186, 532, 116 × 82
- **Mooring rope**: 1298, 482, 80 × 142
- **Door**: 1038, 482, 104 × 210
- **Window**: 966, 462, 62 × 92
- **Porch lamp**: 1058, 398, 76 × 74
- **Rowboat**: 598, 786, 320 × 122
- **The town**: 436, 470, 418 × 172

## Scene 2 · Main Street

- **Grey shop 1**: 20, 330, 195 × 480
- **Grey shop 2**: 220, 330, 190 × 480
- **Grey shop 3**: 418, 330, 187 × 480
- **Grey shop 4**: 935, 330, 195 × 480
- **Grey shop 5**: 1135, 330, 195 × 480
- **Grey shop 6**: 1335, 330, 190 × 480
- **Your shop's shutter**: 650, 626, 152 × 176
- **Your sign**: 700, 552, 145 × 66
- **Door**: 818, 626, 76 × 178
- **The Keeper**: 722, 168, 92 × 154

## Scene 3 · The cabinet

- **Ondine dome, Watchmaker**: shaped to its glass dome (see `cabinet.js`)
- **Vauclère dome, Automaker**: shaped to its glass dome (see `cabinet.js`)
- **Vesper dome, Cascades retreat**: shaped to its glass dome (see `cabinet.js`)
- **Longlight dome, Wedding barn**: shaped to its glass dome (see `cabinet.js`)
- **Thornfield dome, Wedding venue**: shaped to its glass dome (see `cabinet.js`)
- **Halden dome, Landscaper**: shaped to its glass dome (see `cabinet.js`)
- **Fernwright dome, Remodeler**: shaped to its glass dome (see `cabinet.js`)
- **The empty dome**: shaped to its glass dome (see `cabinet.js`)
- **Cabinet lamp**: 940, 282, 170 × 78
- **The Keeper**: 722, 26, 132 × 196
- **Cabinet door**: 1438, 546, 48 × 128
- **Window**: 965, 0, 370 × 205

## Scene 5 · The workbench

- **Ruler**: 1318, 652, 218 × 110
- **Brushes**: 500, 268, 164 × 180
- **Set square**: 446, 752, 208 × 106
- **The Keeper**: 1140, 340, 165 × 280
- **Lamp**: 694, 0, 284 × 306
- **Round window**: 905, 20, 440 × 440
- **Tea**: 322, 552, 230 × 166
- **Pencil**: 168, 768, 284 × 96
- **Rust paint**: 674, 760, 66 × 76
- **Blue paint**: 744, 760, 66 × 76
- **Green paint**: 814, 760, 66 × 76

The moving tools are cut along outlines kept in `bench.js` (`TOOL`), in the same picture pixels: the cup with a hole for its handle, the pencil, the bulb (glass and base), each paint jar, the tray, and each scissor blade turning on the pivot at 1184, 812. The paper on the easel (for the blank sheet and the flying drawing) runs from 651–1028 across the top at 365 to 630–1046 at the bottom, behind the wooden rest from 708.
- **Bulb**: 922, 766, 122 × 86
- **Scissors**: 1058, 766, 400 × 96

## Scene 6 · The stage

- **Tassel**: 1128, 262, 80 × 380
- **Lamp**: 850, 0, 200 × 150
- **Left post** (the edge the drawing slides behind): x 645
- **The envelope**: 770, 330, 280 × 300
- **The lanterns**: 700, 736, 420 × 150 (one note for all five; they light themselves)
- **The Keeper**: 1205, 495, 245 × 420
- **The set** (not clickable): 700, 258, 421 × 442, the theatre's opening, behind the drapes

## Scene 6 · The ticket machine

- **Dial**: 878, 484, 188 × 188
- **Crank**: 1192, 500, 290 × 240
- **Coin slot**: 1116, 382, 74 × 62
- **Stamp**: 1118, 262, 80 × 124
- **Card slot**: 926, 398, 162 × 34
- **Bulb**: 820, 280, 92 × 136
- **The Keeper**: 955, 80, 165 × 300
- **Lamp**: 1215, 0, 321 × 190
- **Bell**: 495, 700, 118 × 130

The crank turns on a pivot at 1240, 572; the handle's tip rests at 1281, 668. The arm and the handle are cut out of the picture as two polygons (`THROW` and `HANDLE` in ticket.js); the turn is drawn in the slanted plane of the machine's side (x squashed to 0.45, sheared 0.43), and the arm shortens as it swings toward you. The coin falls into a window at 72.27%, 32.23%, 3.91 × 10.74% of the picture.

## Scene 7 · The logbook

- **Tab 1, AI?**: 956, 342, 84 × 56
- **Tab 2, Time**: 982, 406, 84 × 56
- **Tab 3, You**: 1008, 470, 84 × 56
- **Tab 4, Unsure**: 1034, 534, 84 × 56
- **Tab 5, Own**: 1062, 598, 84 × 56
- **Tab 6, Care**: 1088, 670, 84 × 56
- **Quill**: 1120, 196, 236 × 380
- **The Keeper**: 1252, 322, 214 × 352
- **Lamp**: 96, 20, 470 × 340
- **Window**: 1100, 0, 436 × 200
- **Old logbooks**: 0, 96, 200 × 226

## Scene 8 · Opening night

- **Grey shop 1**: 20, 330, 190 × 480
- **Grey shop 2**: 215, 330, 195 × 480
- **Grey shop 3**: 415, 330, 190 × 480
- **Grey shop 4**: 935, 330, 195 × 480
- **Grey shop 5**: 1135, 330, 190 × 480
- **Grey shop 6**: 1330, 330, 190 × 480
- **The sign**: 690, 548, 168 × 84
- **Upstairs window**: 684, 392, 158 × 134
- **Lamppost**: 474, 506, 80 × 360
- **The Keeper**: 930, 684, 96 × 152
- **The lighthouse**: 1250, 80, 90 × 90
- **Your door**: 826, 626, 74 × 178

## Scene 9 · Goodnight

- **The Keeper, asleep**: 466, 110, 440 × 420
- **Blanket**: 470, 500, 430 × 290
- **Lantern**: 1028, 306, 130 × 290
