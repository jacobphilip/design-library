// L5-09 magnet + steel keeper, cabinet magnetic catch. mm. 2026-10-20. Nothing hooks: the field is the hold.
// Two printed parts: housing (floor, back, two sides, screw ears; roof off, front open) seats a bought magnet;
// door seats a bought steel keeper in a pocket open toward the magnet. Load: the door pulls +Y; the keeper's -Y
// face bears on the magnet's +Y pole face, the magnet on its glue line to the pocket floor, back and sides, the
// housing on two screws through its ears. No library: cube() and cylinder() only.
// Defaults are web/model.js's (2026-10-20). Departures, chosen here: the pocket is sized from the magnet plus CLR
// (page: 16 x 12 envelope) so its back wall sets the 0.8 proud; the keeper is glued in a door pocket, proud KP,
// not screwed (the grade buys no screw); the door gets two mounting holes above the keeper (page draws none).
// Holes are the page's drawn countersink, Ø2.4 through, Ø4.4 x 1 deep; the screw is not chosen and not drawn.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Magnet 14.8 x 10.8 x 5.6 is the page's size, not a stock
// part; it must be magnetised along y (pole on the 14.8 x 5.6 face). Holding force unknown: buy and weigh.
// Both bought parts are glued (CA or epoxy) after printing; that glue line is the magnet's only retention.
// Print (PETG): housing floor-down (+z), ears on the bed, all walls vertical. Door on its back face (-y), keeper
// pocket and countersinks open upward; nothing bridges. Watch elephant foot at the pocket floors' edges.
// POSE 0 is closed (0.05 mm display gap), POSE 1 is the door pulled TRAVEL off; the hold dies with the gap.
CLR = 0.20;          // mm clearance per face, magnet and keeper pockets, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats face on face
T = 2.5;             // mm housing wall and floor thickness
PH = 8;              // mm housing wall height above the floor
EAR = 8;             // mm square mounting ear, each side
MAG_W = 14.8;        // mm magnet width (x)
MAG_D = 10.8;        // mm magnet depth (y), the magnetising direction
MAG_H = 5.6;         // mm magnet height (z)
PROUD = 0.8;         // mm magnet pole face proud of the housing wall ends
KEEP_W = 16;         // mm steel keeper width (x)
KEEP_T = 2.4;        // mm steel keeper thickness (y)
KEEP_H = 12;         // mm steel keeper height (z)
KP = 0.8;            // mm keeper face proud of the door face, chosen (mirrors PROUD)
DOOR_T = 3.2;        // mm door behind the keeper pocket
DOOR_W = 30;         // mm door width (x)
DOOR_H = 24;         // mm door height (z)
HOLE_D = 2.4;        // mm mounting hole, through
CSK_D = 4.4;         // mm countersink diameter at the face
CSK_H = 1;           // mm countersink depth
GAP0 = 0.05;         // mm display air gap, keeper to magnet, closed
TRAVEL = 16;         // mm door pull at POSE 1
PART = "all";        // housing | door | magnet | keeper | all | none
POSE = 0;            // 0 closed, keeper on the magnet; 1 door pulled TRAVEL in +Y

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module magnet_keeper_catch(clr=CLR, draw_clr=DRAW_CLR, t=T, ph=PH, ear=EAR, mag_w=MAG_W, mag_d=MAG_D,
        mag_h=MAG_H, proud=PROUD, keep_w=KEEP_W, keep_t=KEEP_T, keep_h=KEEP_H, kp=KP, door_t=DOOR_T,
        door_w=DOOR_W, door_h=DOOR_H, hole_d=HOLE_D, csk_d=CSK_D, csk_h=CSK_H, gap0=GAP0, travel=TRAVEL,
        PART=PART, POSE=POSE, EMIT=false, FACETS=32) {
    $fn = FACETS;
    c = max(0.05, clr);
    pw = mag_w + 2 * c;                  // magnet pocket width (x)
    pd = mag_d - proud + c;              // magnet pocket depth (y), back wall to the wall ends at y=0
    W = pw + 2 * t;  D = pd + t;
    zm = t + c;                          // magnet and keeper underside
    gap = gap0 + POSE * travel;          // air gap, magnet pole to keeper
    yk = proud + gap0;                   // keeper's magnet face, closed
    kpw = keep_w + 2 * c;  kph = keep_h + 2 * c;
    kpd = keep_t - kp + c;               // keeper pocket depth into the door face
    y_df = yk + kp;                      // door face (-y)
    y_db = yk + keep_t + c + door_t;     // door back (+y)
    z_dh = (zm + keep_h + c + door_h) / 2;   // door mounting holes, between the keeper pocket and the door top
    x_dh = door_w / 4;
    assert(POSE >= 0 && POSE <= 1);
    assert(proud > 0 && pd > t, "magnet not proud of the walls, or pocket shallower than a wall");
    assert(kp > 0 && kpd > 1, "keeper not proud of the door, or its pocket under 1 mm deep");
    assert(mag_h + c < ph, "magnet taller than the pocket walls");
    assert(z_dh - csk_d / 2 - (zm + keep_h + c) >= 1.2 && door_h - z_dh - csk_d / 2 >= 1.2,
        "door holes crowd the keeper pocket or the door top");
    assert(kpw <= door_w - 2.4 && zm - c >= 1.2, "keeper pocket walls under three 0.4 mm lines");
    assert(ear / 2 - csk_d / 2 >= 1.2, "ear rim under three 0.4 mm lines");

    module csk_hole(len) union() {       // along +z from 0, countersunk at z = len
        translate([0, 0, -0.01]) cylinder(d=hole_d, h=len + 0.02);
        translate([0, 0, len - csk_h]) cylinder(d1=hole_d, d2=csk_d + 0.02, h=csk_h + 0.01);
    }
    module housing() difference() {
        union() {
            translate([-W / 2, -D, 0]) cube([W, D, t]);                              // floor
            translate([-W / 2 - ear, -D / 2 - ear / 2, 0]) cube([W + 2 * ear, ear, t]);  // ears
            translate([-W / 2, -D, 0]) cube([W, t, t + ph]);                         // back
            for (x = [-W / 2, W / 2 - t]) translate([x, -D, 0]) cube([t, D, t + ph]); // sides
        }
        for (s = [-1, 1]) translate([s * (W + ear) / 2, -D / 2, 0]) csk_hole(t);
    }
    module door() translate([0, POSE * travel, 0]) difference() {
        translate([-door_w / 2, y_df, 0]) cube([door_w, y_db - y_df, door_h]);
        translate([-kpw / 2, y_df - 0.01, zm - c]) cube([kpw, kpd + 0.01, kph]);   // keeper pocket
        for (s = [-1, 1]) translate([s * x_dh, y_db, z_dh]) rotate([90, 0, 0]) csk_hole(y_db - y_df);
    }
    // Bought envelopes, DRAW_CLR under nominal, centred on their fitted positions.
    module magnet() translate([-mag_w / 2 + draw_clr / 2, proud - mag_d + draw_clr / 2, zm + draw_clr / 2])
        cube([mag_w - draw_clr, mag_d - draw_clr, mag_h - draw_clr]);
    module keeper() translate([0, POSE * travel, 0])
        translate([-keep_w / 2 + draw_clr / 2, yk + draw_clr / 2, zm + draw_clr / 2])
            cube([keep_w - draw_clr, keep_t - draw_clr, keep_h - draw_clr]);
    if (PART == "housing" || PART == "all") housing();
    if (PART == "door" || PART == "all") door();
    if (PART == "magnet" || PART == "all") magnet();
    if (PART == "keeper" || PART == "all") keeper();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"door\",\"magnet\",\"keeper\"],",
        "\"bear\":[[\"housing\",\"magnet\"],[\"door\",\"keeper\"],[\"magnet\",\"keeper\"]],",
        "\"moves\":[\"door\",\"keeper\"],\"stays\":[\"housing\",\"magnet\"],",
        "\"print\":{\"housing\":\"+z\",\"door\":\"-y\"},\"bought\":[\"magnet\",\"keeper\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("air_gap=", gap, " magnet_proud=", proud, " keeper_proud=", kp,
        " magnet_pocket=", pw, "x", pd, "x", ph, " keeper_pocket=", kpw, "x", kpd, "x", kph,
        " housing=", W, "x", D, "x", t + ph, " span_with_ears=", W + 2 * ear,
        " door=", door_w, "x", y_db - y_df, "x", door_h, " travel=", travel,
        " engagement=0 overlap_at=none click_at=0 fit_per_face=", c, " fit_verified=0 force_modelled=0"));
}
magnet_keeper_catch(EMIT=true);
