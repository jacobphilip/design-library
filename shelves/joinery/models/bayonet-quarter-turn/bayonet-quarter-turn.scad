// A5-09 bayonet / quarter-turn. Two mouldings: cap (crown, skirt, two lugs) and body (floor, bore, two ramp
// blocks with a flat home land, a stop and a detent bump each). mm. 2026-10-20. No library.
// Load: tension on the cap; each lug's top face bears up on its land's underside. The stops take the
// locking torque; under tension each bump sits bump-CLR ahead of the lug and cams it down to back off.
// Dimensions, prisms and angles are web/model.js's derive() and pieces(), 2026-09-16. CHOSEN here, not on
// the page: the cap's axial play (crown and skirt gaps BUMP+CLR, page 0.20) so a rigid cap clears the bump
// when pressed: release is press BUMP, turn 90 deg CW from above, lift; lock is the reverse. A 50 deg gusset
// on each lug top (GUSSET) and the matching revolved relief in the ramp blocks; a 50 deg floor chamfer.
// POSE 0 is locked and loaded (lugs CLR under the lands); 0-P_PRESS press, -P_TURN turn, -1 lift LIFT.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; so is the click: with no load the cap rests on the
// skirt and turns freely, so the bump is a detent only under tension. Tune BUMP and CLR together.
// Print (PETG): body rim down (-z): lands, bump and ramps face up; the floor is a 24.4 mm closed bridge.
// Cap crown down (-z): each lug top is a 1.8 mm ledge off its gusset. Watch lug roots (layer lines run
// across them) and elephant foot on the body rim, which is the ramp blocks' top face.
RADIUS = 12;         // mm cap skirt outer radius
WALL = 3;            // mm shell wall (skirt, body wall, stop width)
HEIGHT = 16;         // mm body height, floor underside to rim
BASE = 3;            // mm body floor
LID = 3;             // mm cap crown
LUG = 3;             // mm lug projection past the skirt
LUG_W = 4;           // mm lug width
LUG_H = 2;           // mm lug height
LUG_Z = 8;           // mm lug underside above the floor underside, locked and loaded
ROOT = 1;            // mm lug root buried in the skirt
RAMP_LEN = 8;        // mm ramp run from the lug's centre line
RISE = 2;            // mm ramp rise above the land at its mouth
BUMP = 0.5;          // mm detent bump depth below the land
BUMP_W = 2;          // mm detent bump base
CLR = 0.20;          // mm clearance per face, UNVERIFIED
GUSSET = 1.2;        // mm lug-top gusset run, chosen: keeps the lug-top ledge under 2 mm (gate 7)
GUSSET_A = 50;       // deg gusset and floor chamfer slope from horizontal, chosen: steeper than 45
LIFT = 14;           // mm lift after the turn, chosen: skirt clears the rim
P_PRESS = 0.15;      // POSE where the press ends
P_TURN = 0.6;        // POSE where the quarter-turn ends
FACETS = 96;         // facets on a full circle
PART = "all";        // cap | body | all | none
POSE = 0;            // 0 locked and loaded, P_PRESS pressed, P_TURN unlocked, 1 lifted LIFT

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module bayonet_quarter_turn(radius=RADIUS, wall=WALL, height=HEIGHT, base=BASE, lid=LID, lug=LUG,
        lug_w=LUG_W, lug_h=LUG_H, lug_z=LUG_Z, root=ROOT, ramp_len=RAMP_LEN, rise=RISE, bump=BUMP,
        bump_w=BUMP_W, clr=CLR, gusset=GUSSET, gusset_a=GUSSET_A, lift=LIFT, p_press=P_PRESS,
        p_turn=P_TURN, FACETS=FACETS, PART=PART, POSE=POSE, EMIT=false) {
    $fn = FACETS;
    ri = sqrt(pow(radius + lug, 2) + pow(lug_w / 2, 2)) + clr;   // bore, the lug envelope plus CLR
    ro = sqrt(ri * ri + ramp_len * ramp_len) + wall;            // body and crown outer radius
    x = radius + clr;                                           // ramp blocks' inner plane
    t = ri - x + wall / 2;                                      // ramp blocks' radial run, into the wall
    end = lug_w / 2 + clr;                                      // land half-width, stop face
    roof = lug_z + lug_h + clr;                                 // land underside
    gap = bump + clr;                                           // crown-to-rim and skirt-to-floor, loaded
    top = height + gap;                                         // crown underside
    lug_top = lug_z + lug_h;
    ta = tan(gusset_a);
    r_g = radius + gusset;                                      // gusset foot on the lug top
    rise_c = clr / cos(gusset_a);                               // relief line's lift for CLR normal
    // The gusset's side corners sweep wider than its centre line: by x - sqrt(x^2 - (lug_w/2)^2) at most
    // where the blocks start, so the relief line moves out by that much.
    r_s = r_g + x - sqrt(x * x - lug_w * lug_w / 4);
    z_c = function(r) lug_top + rise_c + (r_s - r) * ta;        // relief line, loaded
    zb = roof - bump - clr;                                     // relief bottom, under the bump's tip
    r_x = r_s + (lug_top + rise_c - zb) / ta;                   // relief foot
    r_bear = r_s + (lug_top + rise_c - roof) / ta;              // where the land starts to bear
    ch_w = ri - x;                                              // floor chamfer run
    ch_h = ch_w * ta;
    clamp = function(v) max(0, min(1, v));
    s1 = clamp(POSE / p_press);
    s2 = clamp((POSE - p_press) / (p_turn - p_press));
    s3 = clamp((POSE - p_turn) / (1 - p_turn));
    dz = -bump * s1 + lift * s3;
    ang = -90 * s2;
    assert(POSE >= 0 && POSE <= 1 && p_press > 0 && p_press < p_turn && p_turn < 1);
    assert(r_x < ri - 0.5, "lug relief cuts into the bore wall");
    assert(base + ch_h < lug_z - bump - clr, "floor chamfer reaches the pressed lug");
    assert(r_bear < radius + lug - 1, "under 1 mm of land bears on the lug");
    assert(lift > height - base - gap + bump, "lift leaves the skirt in the bore");

    // (u, v, w) -> (x0 + w, u, v): an XZ-ish section in (tangential, height), run radially, as the page does.
    module radial(x0, th) multmatrix([[0, 0, 1, x0], [1, 0, 0, 0], [0, 1, 0, 0]]) linear_extrude(th) children();
    module block() {
        radial(x, t) polygon([[-ramp_len, roof + rise], [-end, roof], [end + wall / 2, roof],
            [end + wall / 2, height], [-ramp_len, height]]);
        translate([x, end, lug_z]) cube([t, wall, height - lug_z]);                     // stop
        radial(x, t) polygon([[-end - bump_w, roof + rise], [-end, roof], [-end - bump_w / 2, roof - bump]]);
    }
    module body() union() {
        rotate_extrude() polygon([[0, 0], [ro, 0], [ro, height], [ri, height], [ri, base + ch_h],
            [x, base], [0, base]]);
        difference() {
            for (a = [0, 180]) rotate(a) block();
            rotate_extrude() polygon([[radius - 1, zb], [r_x, zb], [radius - 1, z_c(radius - 1)]]);
        }
    }
    module lug() {
        translate([radius - root, -lug_w / 2, lug_z]) cube([lug + root, lug_w, lug_h]);
        translate([0, lug_w / 2, 0]) rotate([90, 0, 0]) linear_extrude(lug_w) polygon([
            [radius - root, lug_z + lug_h / 2], [r_g, lug_z + lug_h / 2], [r_g, lug_top],
            [radius - root, lug_top + (r_g - radius + root) * ta]]);
    }
    module cap() translate([0, 0, dz]) rotate(ang) union() {
        translate([0, 0, top]) cylinder(r=ro, h=lid);
        translate([0, 0, base + gap]) difference() {
            cylinder(r=radius, h=top + lid / 2 - base - gap);
            translate([0, 0, -1]) cylinder(r=radius - wall, h=top - base - gap + 1);
        }
        for (a = [0, 180]) rotate(a) lug();
    }
    if (PART == "body" || PART == "all") body();
    if (PART == "cap" || PART == "all") cap();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"cap\",\"body\"],\"bear\":[[\"cap\",\"body\"]],",
        "\"moves\":[\"cap\"],\"stays\":[\"body\"],\"clr\":", clr,
        ",\"print\":{\"cap\":\"-z\",\"body\":\"-z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", clr, " bore_d=", 2 * ri, " lug_envelope_d=", 2 * (ri - clr),
        " body_od=", 2 * ro, " roof=", roof, " capture=", lug - clr, " land_bearing=", radius + lug - r_bear,
        " detent_catch=", bump - clr, " press=", bump, " axial_play=", gap, " pressed_bump_clear=", clr,
        " turn_deg=90 lift=", lift, " lug_ledge=", lug - gusset, " floor_bridge_d=", 2 * x,
        " wall_left=", min(wall, lid, base, height - roof - rise), " pose_dz=", dz, " pose_deg=", ang,
        " fit_verified=0 click_force_modelled=0"));
}
bayonet_quarter_turn(EMIT=true);
