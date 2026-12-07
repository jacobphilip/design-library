// L3-02 pin bayonet, BNC: a printed coupling about 2x a real BNC, no contacts. mm. 2026-10-20.
// Three prints: jack (cup, two studs), plug body (spigot, flange, neck), sleeve (two J-slots, rear lip); bought:
// one DIN 137 B M6 wave spring washer (6.4 ID, 12 OD, 0.5 s, 2.6 h free). Load +Z (cable pull): body flange ->
// washer -> lip underside -> sleeve -> the hook's FLOOR -> the stud's flat underside -> jack. Hook sides stop turn.
// Defaults: web/model.js's P and derive(), 2026-10-18. No library. Changed, my choice: no centre pin or post (no
// electrical parts); NECK_R 3 (page 4) so the M6 washer fits; sleeve length from GAP_LOCK 2.0 (seated, the washer lifts
// the sleeve CLR: gap 2.2, 0.4 mm preload on the 2.6 free); HOOK 1.4 (page 1.5) so the push out of the hook leaves the
// washer 0.6, over its 0.5 flat + 2 DRAW_CLR; studs a flat-landed 50 deg teardrop ending STUD_TIP (page 8.2) so they
// print standing; the slot is the stud's swept clearance box, its non-bearing roof sloped ROOF deg outward; lip underside
// flat 1.8 then a cone. MEASURED: nothing. CLR 0.20 UNVERIFIED; washer rate, coupling force unknown. Off the jack the
// sleeve is loose (a real BNC crimps it on). Assembly: washer down the neck onto the flange, sleeve down the neck,
// spigot into the jack, entries on the studs; push, turn the sleeve 90 deg CCW seen from +Z, let go: it snaps back HOOK.
// POSE 0 locked; 0-CLICK_AT sleeve pushed -Z out of the hook; -TURN_END twisted back 90 deg down the ramp; -1 pulled.
// Print (PETG), all standing (+z): jack on its floor; body on its spigot end (flange underside a 1.8 mm ledge);
// sleeve on its front edge, lip up. Watch the stud lands and slot roofs; the hook floor bears, keep it clean. Slot
// cutter hulled in RUN_STEPS steps; a stud between samples stays inside the hull (chords only bulge outward).
RJ = 6;              // mm jack outside radius
RJ_I = 4.4;          // mm jack bore radius
JACK_H = 14;         // mm jack height
FLOOR = 2;           // mm jack floor
STUD_Z = 9;          // mm stud centre height on the jack
STUD_R = 1.2;        // mm stud half-size (half-width and half-height of its box)
STUD_LAND = 0.5;     // mm half-width of the stud's flat bearing underside, my choice
STUD_TIP = 7.8;      // mm stud end radius, my choice (page 8.2): its underside ledge stays under 2 mm
STUD_A = -45;        // deg first stud's angle; the second is at +180
TUBE_Z = 3;          // mm body spigot's lower end
FL_T = 3;            // mm body flange thickness
NECK_R = 3;          // mm body neck radius, my choice: DIN 137 B M6 bore 6.4 with CLR
BODY_TOP = 34;       // mm body neck top
WALL_T = 2.2;        // mm sleeve wall
LIP_T = 2;           // mm sleeve rear lip
LIP_FLAT = 1.8;      // mm flat of the lip underside past the bore, my choice (< 2 mm ledge)
ZR0 = 6;             // mm run centre line at the entry, sleeve-local
RISE = 1.2;          // mm ramp rise over the quarter turn
HOOK = 1.4;          // mm hook depth: the sleeve's snap-back (page 1.5; 1.4 keeps the pushed washer off flat)
GAP_LOCK = 2.0;      // mm washer gap locked as drawn, my choice; seated GAP_LOCK + CLR, 0.4 mm preload on 2.6 free
WASHER_ID = 6.4;     // mm DIN 137 B M6 inside diameter
WASHER_OD = 12;      // mm DIN 137 B M6 outside diameter
WASHER_S = 0.5;      // mm DIN 137 B M6 material thickness (flat height)
WASHER_H = 2.6;      // mm DIN 137 B M6 free height
ROOF = 50;           // deg slot roof and lip cone slope from horizontal, my choice for printing standing
PULL = 13;           // mm plug pull-off at POSE 1
CLICK_AT = 0.15;     // POSE where the push ends and the twist starts
TURN_END = 0.75;     // POSE where the twist ends and the pull starts
RUN_STEPS = 24;      // hull steps along the quarter-turn run
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought washer drawn under nominal on each face
SIDES = 96;          // facets per circle
PART = "all";        // jack | body | sleeve | washer | all | none
POSE = 0;            // 0 locked, CLICK_AT out of the hook, TURN_END at the entry, 1 pulled off

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module pin_bayonet_bnc(rj=RJ, rj_i=RJ_I, jack_h=JACK_H, floor_t=FLOOR, stud_z=STUD_Z, stud_r=STUD_R,
        stud_land=STUD_LAND, stud_tip=STUD_TIP, stud_a=STUD_A, tube_z=TUBE_Z, fl_t=FL_T, neck_r=NECK_R,
        body_top=BODY_TOP, wall_t=WALL_T, lip_t=LIP_T, lip_flat=LIP_FLAT, zr0=ZR0, rise=RISE, hook=HOOK,
        gap_lock=GAP_LOCK, washer_id=WASHER_ID, washer_od=WASHER_OD, washer_s=WASHER_S, washer_h=WASHER_H,
        roof=ROOF, pull=PULL, click_at=CLICK_AT, turn_end=TURN_END, run_steps=RUN_STEPS, clr=CLR,
        draw_clr=DRAW_CLR, sides=SIDES, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    k = tan(roof);
    clamp = function(x) max(0, min(1, x));
    zr = function(u) zr0 + rise * u / 90;                           // run centre, sleeve-local, u deg from the entry
    s_ri = rj + c;                                                  // sleeve bore
    s_ro = s_ri + wall_t;
    w = stud_r + c;                                                 // slot half-width, every direction
    z_hook = stud_z - zr(90);                                       // sleeve bottom at the run's hook end
    z_lock = z_hook + hook;
    z_entry = stud_z - zr(0);
    z_fl = jack_h + c;                                              // flange underside, CLR over the jack rim
    fl_top = z_fl + fl_t;
    sl_l = gap_lock + fl_top - z_lock;                              // sleeve length to the lip underside
    gap_run = gap_lock - hook;
    gap_entry = gap_run + rise;
    lip_bore = neck_r + c;
    lip_r = s_ri - lip_flat;                                        // lip cone's foot
    spig_r = rj_i - c;
    // The stroke: push, twist back, pull.
    twist = 90 * clamp((POSE - click_at) / (turn_end - click_at));  // deg
    zb = pull * clamp((POSE - turn_end) / (1 - turn_end));
    z_sl = POSE < click_at ? z_lock - hook * POSE / click_at
        : POSE < turn_end ? stud_z - zr(90 - twist) : z_entry + zb;
    gap = z_sl + sl_l - fl_top - zb;
    edge_cover = stud_z - stud_r - z_lock;
    stud_free = stud_z + stud_r - z_entry;                          // pull at which the stud leaves the entry
    spig_free = z_fl - tube_z;                                      // pull at which the spigot leaves the bore
    assert(POSE >= 0 && POSE <= 1);
    assert(hook > 2 * c, "hook shallower than the clearance: no click");
    assert(gap_run >= washer_s + 2 * draw_clr - 1e-9, "washer bottoms out at the hook end of the run");
    assert(gap_lock + c < washer_h, "no washer preload when locked and seated");
    assert(washer_id / 2 >= neck_r + c && washer_od / 2 <= s_ri - c, "washer does not fit neck and bore");
    assert(stud_tip > s_ri + 0.8 && stud_tip < s_ro, "stud does not engage the sleeve wall");
    assert(edge_cover > 0.5, "sleeve front edge above the stud when locked");
    assert(lip_r > lip_bore && (lip_r - lip_bore) * k < lip_t, "lip cone runs out of the lip");
    assert(pull > max(stud_free, spig_free), "pull does not clear the jack");
    assert(rj - rj_i > 1.2, "jack wall under three lines");

    module solid_rev(pts) intersection() {
        rotate_extrude($fn=sides) polygon(pts);
        cube(1e4, center=true);
    }
    // One stud: flat land underneath, ROOF-deg flanks, vertical sides, flat top, all inside its 2*stud_r box.
    module stud(a) rotate([0, 0, a]) translate([rj - 1, 0, stud_z]) rotate([90, 0, 90])
        linear_extrude(stud_tip - rj + 1) polygon([[-stud_land, -stud_r], [stud_land, -stud_r],
            [stud_r, -stud_r + (stud_r - stud_land) * k], [stud_r, stud_r], [-stud_r, stud_r],
            [-stud_r, -stud_r + (stud_r - stud_land) * k]]);
    module jack() union() {
        solid_rev([[0, 0], [rj, 0], [rj, jack_h], [rj_i, jack_h], [rj_i, floor_t], [0, floor_t]]);
        stud(stud_a);
        stud(stud_a + 180);
    }
    module body() translate([0, 0, zb]) solid_rev([[0, tube_z], [spig_r, tube_z], [spig_r, z_fl], [rj, z_fl],
        [rj, fl_top], [neck_r, fl_top], [neck_r, body_top], [0, body_top]]);
    module washer() translate([0, 0, fl_top + zb + draw_clr]) difference() {
        cylinder(r=washer_od / 2 - draw_clr, h=gap - 2 * draw_clr, $fn=sides);
        translate([0, 0, -0.01]) cylinder(r=washer_id / 2 + draw_clr, h=gap - 2 * draw_clr + 0.02, $fn=sides);
    }
    // The stud's clearance box at sleeve-local angle a and centre height z; the roof rises outward at ROOF deg.
    x0 = s_ri - 0.5;
    x1 = s_ro + 0.5;
    module cutter(a, z) rotate([0, 0, a]) translate([0, 0, z]) rotate([90, 0, 0])
        linear_extrude(2 * w, center=true) polygon([[x0, -w], [x1, -w], [x1, w + (x1 - s_ri) * k],
            [x0, w + (x0 - s_ri) * k]]);
    module j_slot(a_hook) {
        a_entry = a_hook + 90;
        hull() { cutter(a_entry, -w - 1); cutter(a_entry, zr(0)); }                       // entry, open at the front
        for (i = [0:run_steps - 1]) let(u0 = 90 * i / run_steps, u1 = 90 * (i + 1) / run_steps)
            hull() { cutter(a_entry - u0, zr(u0)); cutter(a_entry - u1, zr(u1)); }       // the ramped run
        hull() { cutter(a_hook, zr(90)); cutter(a_hook, zr(90) - hook); }                 // the hook
    }
    module sleeve() translate([0, 0, z_sl]) rotate([0, 0, -twist]) difference() {
        rotate_extrude($fn=sides) polygon([[s_ri, 0], [s_ro, 0], [s_ro, sl_l + lip_t], [lip_bore, sl_l + lip_t],
            [lip_bore, sl_l + (lip_r - lip_bore) * k], [lip_r, sl_l], [s_ri, sl_l]]);
        j_slot(stud_a);
        j_slot(stud_a + 180);
    }
    if (PART == "jack" || PART == "all") jack();
    if (PART == "body" || PART == "all") body();
    if (PART == "sleeve" || PART == "all") sleeve();
    if (PART == "washer" || PART == "all") washer();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"jack\",\"body\",\"sleeve\",\"washer\"],",
        "\"bear\":[[\"sleeve\",\"jack\"],[\"body\",\"jack\"],[\"body\",\"sleeve\"],[\"washer\",\"body\"],",
        "[\"washer\",\"sleeve\"]],\"moves\":[\"sleeve\",\"body\",\"washer\"],\"stays\":[\"jack\",\"body\"],",
        "\"motion_windows\":{\"body_moves\":[", turn_end, ",1],\"body_stays\":[[0,", turn_end, "]]},",
        "\"print\":{\"jack\":\"+z\",\"body\":\"+z\",\"sleeve\":\"+z\"},\"bought\":[\"washer\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " sleeve_bore_r=", s_ri, " sleeve_od=", 2 * s_ro,
        " sleeve_len=", sl_l + lip_t, " slot_width=", 2 * w, " stud_engage=", stud_tip - s_ri,
        " hook=", hook, " seated_hook=", hook - c, " z_lock=", z_lock, " z_hook=", z_hook, " z_entry=", z_entry,
        " edge_cover=", edge_cover, " gap_lock=", gap_lock, " gap_run=", gap_run, " gap_entry=", gap_entry,
        " gap_seated=", gap_lock + c, " washer_preload=", washer_h - (gap_lock + c), " washer_max_defl=", washer_h - gap_run, " washer_flat_margin=", gap_run - washer_s,
        " washer=DIN137B-M6 click_at=", click_at, " overlap_at=", turn_end, " stud_free_at_pull=", stud_free,
        " spigot_free_at_pull=", spig_free, " twist_deg=", twist, " z_sleeve=", z_sl, " pull=", zb,
        " gap=", gap, " fit_verified=0 force_modelled=0"));
}
pin_bayonet_bnc(EMIT=true);
