// L3-12 Speakon (Neutrik NL2/NL4 vocabulary), a printed coupon ~1.3x a real NL4, contacts left out. mm. 2026-10-21.
// Three prints: plug shell with two lugs, latch slider (finger + thumb tab), chassis socket; one bought spring.
// Load +Z (cable pull): each lug's TOP face bears on its L-run's UPPER face (zHi), into the socket wall and
// flange. The finger carries no pull: its side faces bear on the notch walls and stop the plug turning back.
// From web/model.js P and derive(), 2026-10. No library. CHOSEN here, not on the page: the flange is flush with
// the rim (page: 2 mm below) so the socket prints on it; run, entry and notch get pointed (45 deg) roofs on the
// faces that bear nothing; the pocket keeps the slider with lips over a foot (window above for assembly), the
// pocket floor is the slider's forward stop (BAR_Z - CLR), bar 10 long (page 12), pocket 3.2 deep (page 3),
// tab flush with the finger; lug underside flat 1.5 then 45 deg. Panel holes not drawn (not on the page).
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED. Spring rate, latch and pull-out forces unknown.
// Spring (chosen): compression, EN 10270-1 wire 0.3, OD 2.4 x free 12 x solid 5.7; solid stops an overpull.
// Assembly: slider in through the window with its foot above the lips, slide down; spring on the pin and up
// into the ceiling seat; plug in at +TURN, push (finger rides the rim), turn back: finger drops in the notch.
// POSE 0 locked; 0-.3 tab back, finger out; .3-.7 turn +TURN; .7-1 pull out PULL, finger springs forward.
// Print (PETG): plug nose down (+z); slider on its outer face (-x: finger, tab and neck flat on the bed);
// socket rim and flange down (-z), the run's bearing face grows up. Watch elephant foot on the rim (notch).
RB = 11;             // mm socket bore radius
WALL = 2.5;          // mm socket wall
H = 24.5;            // mm socket height, underside to rim
FLOOR = 2.5;         // mm socket floor
FLANGE = 30;         // mm square chassis flange
FLT = 2.5;           // mm flange thickness
FLANGE_R = 3;        // mm flange corner radius
RP = 10.8;           // mm plug shell outside radius
BORE = 6;            // mm plug bore radius (contact insert, not drawn)
CABLE_R = 3;         // mm cable hole and boot inside radius
PLUG_Z0 = 6;         // mm plug nose, above the socket underside, locked
PLUG_Z1 = 48;        // mm plug shell top
BOOT = 8;            // mm boot length
PK_DEPTH = 3.2;      // mm latch pocket radial depth (page 3)
PK_Z1 = 46;          // mm latch pocket ceiling
PK_HW = 1.95;        // mm latch pocket half-width, chosen (keeps the ceiling's ledge at 2 mm)
LIP = 1.2;           // mm lip depth over the slider foot, from RP inward, chosen
LUG_A = 50;          // deg first lug angle, locked
LUG_Z = 12;          // mm lug centre height, plug frame = world when locked
LUG_W = 3;           // mm lug width
LUG_H = 3;           // mm lug height
LUG_FLAT = 1.5;      // mm flat lug underside past RP before its 45 deg chamfer, chosen
TURN = 30;           // deg lock turn
ND = 4;              // mm notch depth
FW = 5;              // mm finger width
FINGER_T = 2.3;      // mm finger thickness (outer face at RP + FINGER_T + 0.2)
BAR_L = 10;          // mm slider bar length (page 12)
BAR_Z = 26;          // mm slider bar bottom, locked
BRIDGE = 3;          // mm finger-to-bar bridge height
TAB_L = 3;           // mm thumb tab height
NECK = 1.8;          // mm slider neck width through the lips, chosen
FOOT = 2.5;          // mm slider foot height, chosen
FOOT_HW = 1.75;      // mm slider foot half-width, chosen
WIN_MARGIN = 1.2;    // mm lips run past the foot's highest working position (past the spring-solid stop)
XS_OVER = 0.3;       // mm finger lift past the notch depth at full pull-back (page)
PULL = 14;           // mm plug withdrawal at POSE 1
SPRING_OD = 2.4;     // mm bought compression spring outside diameter, chosen
SPRING_WIRE = 0.3;   // mm spring wire, chosen
SPRING_FREE = 12;    // mm spring free length, chosen
SPRING_SOLID = 5.7;  // mm spring solid length, chosen: the slider's hard stop past full pull
PIN = 1.2;           // mm square spring pin on the bar top
PIN_L = 1.5;         // mm spring pin length
SEAT_D = 1;          // mm spring seat depth above the pocket ceiling
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats
SIDES = 96;          // facets per circle
PART = "all";        // plug | slider | socket | spring | all | none
POSE = 0;            // 0 locked, .3 finger out, .7 turned to the entries, 1 pulled out

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module speakon_connector(rb=RB, wall=WALL, h=H, floor_t=FLOOR, flange=FLANGE, flt=FLT, flange_r=FLANGE_R,
        rp=RP, bore=BORE, cable_r=CABLE_R, plug_z0=PLUG_Z0, plug_z1=PLUG_Z1, boot=BOOT, pk_depth=PK_DEPTH,
        pk_z1=PK_Z1, pk_hw=PK_HW, lip=LIP, lug_a=LUG_A, lug_z=LUG_Z, lug_w=LUG_W, lug_h=LUG_H,
        lug_flat=LUG_FLAT, turn=TURN, nd=ND, fw=FW, finger_t=FINGER_T, bar_l=BAR_L, bar_z=BAR_Z,
        bridge=BRIDGE, tab_l=TAB_L, neck=NECK, foot=FOOT, foot_hw=FOOT_HW, win_margin=WIN_MARGIN,
        xs_over=XS_OVER, pull=PULL, spring_od=SPRING_OD, spring_wire=SPRING_WIRE, spring_free=SPRING_FREE,
        spring_solid=SPRING_SOLID,
        pin=PIN, pin_l=PIN_L, seat_d=SEAT_D, clr=CLR, draw_clr=DRAW_CLR, sides=SIDES,
        PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    ro = rb + wall;                                                  // socket outside radius
    pk_r = rp - pk_depth;                                            // pocket inner face
    pk_z0 = bar_z - c;                                               // pocket floor: the slider's forward stop
    lip_x = rp - lip;                                                // lips' inner face
    out_r = rp + finger_t + 0.2;                                     // finger, tab and lug outer face
    z_lo = lug_z - lug_h / 2 - c;                                    // run floor
    z_hi = lug_z + lug_h / 2 + c;                                    // run ceiling: the bearing face
    hl = asin((lug_w / 2 + c) / (rb * cos(180 / sides)));            // deg, run half-width about a lug
    e_past = 0.1 / rb * 180 / PI;                                    // deg, entry 0.1 mm past the run's end
    r1 = rb - 1;                                                     // cutters start inside the bore
    r2 = ro + 0.5;                                                   // and end past the wall
    k = r2 * PI / 180;                                               // mm per deg: 45 deg roof at r2
    v_depth = k * (turn + 2 * hl) / 2;                               // run roof depth under z_lo
    nw = fw / 2 + c;                                                 // notch half-width
    xs_max = nd + xs_over;
    clamp = function(x) max(0, min(1, x));
    u1 = clamp(POSE / 0.3); u2 = clamp((POSE - 0.3) / 0.4); u3 = clamp((POSE - 0.7) / 0.3);
    xs = POSE < 0.7 ? xs_max * u1 : xs_max * (1 - u3);               // slider pulled back, plug frame
    rot = turn * u2;                                                 // deg, plug turned
    lift = pull * u3;                                                // mm, plug withdrawn
    f_bot = h - nd + c;                                              // finger bottom, locked
    b_top = bar_z + bar_l;                                           // bar top, locked
    zw0 = bar_z + foot + xs_max + win_margin;                        // window bottom = lips' top
    sx = pk_r + draw_clr + spring_od / 2;                            // spring axis, x
    seat_top = pk_z1 + seat_d;
    spring_len = seat_top - draw_clr - (b_top + xs + draw_clr);
    spring_rest = seat_top - b_top - 2 * draw_clr;
    spring_min = spring_rest - xs_max;
    fingerZ = f_bot + xs + lift;
    assert(POSE >= 0 && POSE <= 1);
    assert(z_lo - v_depth > floor_t + 1, "run roof runs into the floor");
    assert(pk_z1 + seat_d < plug_z1 - 0.8, "spring seat breaks the plug top");
    assert(pk_r - bore >= 1.2, "pocket wall under three lines");
    assert(foot_hw - (neck / 2 + c) >= 0.5, "foot barely under the lips");
    assert(foot_hw + c <= pk_hw, "foot wider than the pocket");
    assert(norm([lip_x - sx, neck / 2 + c]) >= spring_od / 2 + draw_clr, "spring hits a lip corner");
    assert(spring_od > neck + 2 * c, "spring can slip out between the lips");
    assert(spring_od - 2 * spring_wire > pin * sqrt(2) + 2 * draw_clr, "pin too big for the spring");
    assert(zw0 + c + bar_l + pin_l <= pk_z1 - c, "window too low to fit the slider in");
    assert(spring_free > spring_rest, "spring not preloaded at rest");
    assert(spring_min - spring_solid >= 0.5, "full pull runs the spring nearly solid");
    assert(spring_min - spring_solid <= win_margin - c, "foot reaches the window before the spring is solid");
    assert(f_bot + xs_max > h + 0.2, "finger does not clear the rim");
    assert(h - z_hi >= 2, "under 2 mm of wall above the run");

    // An annular sector cutter, slices [angle, z_bottom, z_top]; faces clockwise seen from outside.
    module arc_cut(sl) {
        n = len(sl) - 1;
        pts = [for (s = sl) each [[r1 * cos(s[0]), r1 * sin(s[0]), s[1]], [r2 * cos(s[0]), r2 * sin(s[0]), s[1]],
            [r2 * cos(s[0]), r2 * sin(s[0]), s[2]], [r1 * cos(s[0]), r1 * sin(s[0]), s[2]]]];
        polyhedron(pts, concat([[0, 3, 2, 1], [4 * n + 1, 4 * n + 2, 4 * n + 3, 4 * n]],
            [for (i = [0:n - 1]) let(a = 4 * i) each [[a, a + 1, a + 5], [a, a + 5, a + 4],
                [a + 3, a + 7, a + 6, a + 2], [a + 1, a + 2, a + 6, a + 5], [a + 4, a + 7, a + 3, a]]]));
    }
    module wedge(a0, a1) polygon(concat([for (i = [0:8]) let(a = a0 + (a1 - a0) * i / 8) r1 * [cos(a), sin(a)]],
        [for (i = [8:-1:0]) let(a = a0 + (a1 - a0) * i / 8) r2 * [cos(a), sin(a)]]));
    module xz(width) translate([0, width / 2, 0]) rotate([90, 0, 0]) linear_extrude(width) children();
    module yz(len) rotate([90, 0, 90]) linear_extrude(len) children();

    module socket() difference() {
        union() {
            rotate_extrude($fn=sides) polygon([[0, 0], [ro, 0], [ro, h], [rb, h], [rb, floor_t], [0, floor_t]]);
            translate([0, 0, h - flt]) linear_extrude(flt) difference() {           // overlaps the wall 0.5
                offset(r=flange_r, $fn=24) square(flange - 2 * flange_r, center=true);
                circle(r=ro - 0.5, $fn=sides);
            }
        }
        for (base = [lug_a, lug_a + 180]) {
            a0 = base - hl; a1 = base + turn + hl; n = 24;
            arc_cut([for (i = [0:n]) let(a = a0 + (a1 - a0) * i / n)
                [a, z_lo - k * min(a - a0, a1 - a), z_hi]]);                         // run, pointed roof below
            translate([0, 0, z_hi - 1]) linear_extrude(h + 1 - (z_hi - 1)) wedge(base + turn - hl, a1 + e_past);   // entry
        }
        translate([r1, 0, 0]) yz(r2 - r1)                                             // notch, pointed roof below
            polygon([[-nw, h + 1], [-nw, h - nd], [0, h - nd - nw], [nw, h - nd], [nw, h + 1]]);
    }
    module plug() difference() {
        union() {
            rotate_extrude($fn=sides) polygon([[bore, plug_z0], [rp, plug_z0], [rp, plug_z1], [bore, plug_z1],
                [bore, plug_z1 + boot], [cable_r, plug_z1 + boot], [cable_r, plug_z1 - 1],
                [bore, plug_z1 - 1 - (bore - cable_r)]]);                            // 45 deg bore roof
            for (a = [lug_a, lug_a + 180]) rotate([0, 0, a]) xz(lug_w) polygon([
                [rp - 0.5, lug_z - lug_h / 2], [rp + lug_flat, lug_z - lug_h / 2],
                [out_r, lug_z - lug_h / 2 + out_r - rp - lug_flat], [out_r, lug_z + lug_h / 2],
                [rp - 0.5, lug_z + lug_h / 2]]);
        }
        translate([pk_r, -pk_hw, pk_z0]) cube([lip_x - pk_r, 2 * pk_hw, pk_z1 - pk_z0]);         // pocket
        translate([lip_x - 0.01, -(neck / 2 + c), pk_z0]) cube([rp + 1 - lip_x, neck + 2 * c, pk_z1 - pk_z0]);  // slot
        translate([lip_x - 0.01, -pk_hw, zw0]) cube([rp + 1 - lip_x, 2 * pk_hw, pk_z1 - zw0]);    // window
        translate([sx, 0, pk_z1 - 0.01]) cylinder(r=spring_od / 2 + c, h=seat_d + 0.01, $fn=32);  // spring seat
    }
    module slider() translate([0, 0, xs]) union() {
        translate([pk_r + c, -foot_hw, bar_z]) cube([lip_x - c - (pk_r + c), 2 * foot_hw, foot]);  // foot
        translate([pk_r + c, -neck / 2, bar_z]) cube([out_r - (pk_r + c), neck, bar_l]);           // neck
        translate([rp + c, -fw / 2, f_bot]) cube([out_r - rp - c, fw, bar_z + bridge - f_bot]);    // finger
        translate([rp + c, -fw / 2, b_top - tab_l]) cube([out_r - rp - c, fw, tab_l]);             // thumb tab
        translate([sx - pin / 2, -pin / 2, b_top - 0.01]) cube([pin, pin, pin_l + 0.01]);          // spring pin
    }
    module spring() translate([sx, 0, b_top + xs + draw_clr]) difference() {   // envelope, chosen size
        cylinder(d=spring_od, h=spring_len, $fn=32);
        translate([0, 0, -0.01]) cylinder(d=spring_od - 2 * spring_wire, h=spring_len + 0.02, $fn=32);
    }
    module moving() translate([0, 0, lift]) rotate([0, 0, rot]) children();
    if (PART == "socket" || PART == "all") socket();
    if (PART == "plug" || PART == "all") moving() plug();
    if (PART == "slider" || PART == "all") moving() slider();
    if (PART == "spring" || PART == "all") moving() spring();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plug\",\"slider\",\"socket\",\"spring\"],",
        "\"bear\":[[\"plug\",\"socket\"],[\"slider\",\"socket\"],[\"slider\",\"plug\"],[\"spring\",\"slider\"],",
        "[\"spring\",\"plug\"]],\"moves\":[\"plug\",\"slider\",\"spring\"],\"stays\":[\"socket\",\"plug\"],",
        "\"motion_windows\":{\"plug_moves\":[0.3,1],\"plug_stays\":[[0,0.3]]},",
        "\"print\":{\"plug\":\"+z\",\"slider\":\"-x\",\"socket\":\"-z\"},\"bought\":[\"spring\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " click_at=0.3 overlap_at=0.7 notch_engagement=", nd - c,
        " finger_rim_clear=", f_bot + xs_max - h, " lug_land_radial=", out_r - rb, " lug_land_width=", lug_w,
        " wall_above_run=", h - z_hi, " run_half_deg=", hl, " run_roof_depth=", v_depth,
        " run_roof_tip_z=", z_lo - v_depth, " foot_under_lip=", foot_hw - neck / 2 - c,
        " lips_top=", zw0, " foot_top_max=", bar_z + foot + xs_max, " slider_travel=", xs_max,
        " spring_rest=", spring_rest, " spring_min=", spring_min, " spring_free=", spring_free,
        " spring_solid=", spring_solid, " overpull_to_solid=", spring_min - spring_solid,
        " foot_under_lips_at_solid=", win_margin - (spring_min - spring_solid), " spring_len=", spring_len, " xs=", xs, " rot_deg=", rot, " lift=", lift, " finger_z=", fingerZ,
        " socket_od=", 2 * ro, " plug_od=", 2 * rp, " fit_verified=0 force_modelled=0"));
}
speakon_connector(EMIT=true);
