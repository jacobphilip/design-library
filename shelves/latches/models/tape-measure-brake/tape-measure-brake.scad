// L1-05 tape-measure brake (Stanley PowerLock / FatMax), a working coupon, not a teardown. mm. 2026-10-20.
// Four prints: sectioned case (near +Y wall left off), thumb slider, friction pad, dummy blade strip.
// Load: the blade pulls -X (mainspring retract, force unknown); the pad's underside on the blade top
// carries it by friction. The wedge loop is floor > blade > pad > slider ramp > roof underside. No click.
// Defaults are web/model.js P and derive(), 2026-10-18. CHOSEN here, not on the page: the slider's top runs
// flat under the roof (the page's floats, so its wedge had nothing to react on); a T-tongue on the pad's
// ramp in a T-groove in the slider, so the ramp LIFTS the pad as well as drops it; the pad runs full depth
// back to the page's guide walls, which fix it in X; the thumb is THUMB_Y wide so the roof keeps the body.
// No library: polygon() and cube() only. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (blade mouth,
// guides, roof, ramp, groove). Pad on blade is contact at POSE 0, as the page says; the ramp and roof run
// at CLR, so the thumb seats the wedge `seat` mm past POSE 0 (DERIVED), inside OVERTRAVEL (pad wear).
// Self-locking at 20 deg depends on PETG friction (unmeasured). Near side open: lay it on its back wall.
// Print (PETG): case back wall down (+y), every wall grows from the bed; slider, pad and blade near face
// down (-y), each a flat XZ section. A printed pad polishes with use: a demo, not a tape.
W = 54;              // mm case length (x)
D = 20;              // mm case depth (y)
H = 26;              // mm case height (z)
WALL = 2.4;          // mm case walls, roof and pad guides
FLOOR = 2.4;         // mm case floor
BLADE_W = 12;        // mm dummy blade width (y)
BLADE_T = 2.4;       // mm dummy blade thickness (z)
HOOK = 6;            // mm end hook on the blade
PAD_L = 12;          // mm pad length (x)
PAD_W = 10;          // mm pad width under the slider (y); the pad runs on back to the guides
PAD_H = 4;           // mm pad height at its low (-X) end
PAD_X = 18;          // mm pad's -X face
TRAVEL = 8;          // mm thumb stroke (-X)
ANG = 20;            // deg ramp angle
THUMB_L = 12;        // mm thumb length (x)
THUMB_H = 4;         // mm thumb proud of the case top
THUMB_Y = 6;         // mm thumb width (y), CHOSEN: the roof behind it bears on the slider body
TONGUE_A = 5.5;      // mm tongue start along the ramp from the pad's -X end, CHOSEN
TONGUE_L = 5;        // mm tongue head length along the ramp, CHOSEN
TONGUE_E = 1;        // mm head overhang past the neck, each end, CHOSEN
NECK_H = 1.6;        // mm tongue neck height above the ramp, CHOSEN
HEAD_H = 1.6;        // mm tongue head height, CHOSEN
END_M = 0.5;         // mm groove run-out past the tongue at each end of the stroke, CHOSEN
OVERTRAVEL = 2;      // mm thumb room past POSE 0 (+X) to seat the wedge and take up pad wear, CHOSEN
CLR = 0.20;          // mm clearance per face, UNVERIFIED
PART = "all";        // case | slider | pad | blade | all | none
POSE = 0;            // 0 braked (pad on blade), 1 thumb back TRAVEL, pad lifted TRAVEL*tan(ANG)

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module tape_measure_brake(w=W, d=D, h=H, wall=WALL, floor_t=FLOOR, blade_w=BLADE_W, blade_t=BLADE_T, hook=HOOK,
        pad_l=PAD_L, pad_w=PAD_W, pad_h=PAD_H, pad_x=PAD_X, travel=TRAVEL, ang=ANG, thumb_l=THUMB_L,
        thumb_h=THUMB_H, thumb_y=THUMB_Y, tongue_a=TONGUE_A, tongue_l=TONGUE_L, tongue_e=TONGUE_E,
        neck_h=NECK_H, head_h=HEAD_H, end_m=END_M, overtravel=OVERTRAVEL, clr=CLR, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    t = tan(ang);
    lift = travel * t;                         // pad rise at full stroke
    rise = pad_l * t;                          // ramp rise across the pad
    tu = travel / cos(ang);                    // tongue run along the groove
    ls = pad_l + travel;                       // slider ramp length (x)
    zb = floor_t + c + blade_t;                // blade top = pad underside
    z_left = zb + pad_h;                       // ramp at the pad's -X end
    roof_z = h - wall;                         // roof underside
    s_top = roof_z - c;                        // slider top
    y_f = -d + wall;                           // back wall's inner face
    y_p = -pad_w;                              // slider's back face
    slide = POSE * travel;
    pad_z = POSE * lift;
    wx0 = pad_x - travel - c;                  // roof window, the stroke stops
    wx1 = pad_x + thumb_l + c + overtravel;
    seat = (c + c * cos(ang)) / sin(ang);      // thumb travel (+X) that closes the ramp and roof gaps
    back_m = end_m + overtravel / cos(ang);    // groove run-out on the -u end, past the overtravel
    // Ramp frame: u along the ramp, v normal to it, origin on the ramp at the pad's -X end (POSE 0).
    function uv(p) = [pad_x + p[0] * cos(ang) - p[1] * sin(ang), z_left + p[0] * sin(ang) + p[1] * cos(ang)];
    function rect_uv(u0, u1, v0, v1) = [uv([u0, v0]), uv([u1, v0]), uv([u1, v1]), uv([u0, v1])];
    ta = tongue_a; tb = tongue_a + tongue_l;
    over_head = s_top - uv([tb + tu + end_m + c, neck_h + head_h + c])[1];   // slider left over the groove end
    slot_x0 = uv([ta - c - back_m, neck_h + head_h + c])[0];                  // groove's -X corner
    assert(POSE >= 0 && POSE <= 1);
    assert(neck_h - c >= 1.2, "groove lip is under three 0.4 mm lines");
    assert(tongue_l - 2 * tongue_e >= 2, "tongue neck under 2 mm");
    assert(tb + tu + end_m + c <= ls / cos(ang) - 1.2, "groove runs out of the slider's ramp");
    assert(over_head >= 1.2, "slider too thin over the groove");
    assert(pad_w + c <= d - wall - c && blade_w + c <= d - wall, "pad or blade deeper than the case");
    assert(thumb_y + c < pad_w, "thumb as wide as the slider: the roof has nothing to bear on");
    assert(pad_x - travel - c > wall, "stroke runs into the end wall");
    assert(slot_x0 - pad_x >= 1.2, "groove breaks out of the slider's -X end");
    assert(overtravel >= seat + 0.5, "the window stops the thumb before the wedge seats");

    // Every moving solid is an XZ section extruded in y over [y0, y1].
    module xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
    module case() difference() {
        union() {
            translate([0, -d, 0]) cube([w, d, floor_t]);                               // floor
            translate([0, -d, 0]) cube([w, wall, h]);                                  // back wall
            for (x = [0, w - wall]) translate([x, -d, 0]) cube([wall, d, h]);          // end walls
            translate([0, -d, roof_z]) cube([w, d, wall]);                             // roof
            for (x = [pad_x - wall, pad_x + pad_l + c])                               // pad guides
                translate([x, -d, zb + c]) cube([wall - c, d - pad_w - c, h - zb - c]);
        }
        for (x = [-1, w - wall - 1]) translate([x, -blade_w - c, floor_t])              // blade mouths
            cube([wall + 2, blade_w + c + 1, blade_t + 2 * c]);
        translate([wx0, -thumb_y - c, roof_z - 1]) cube([wx1 - wx0, thumb_y + c + 1, wall + 2]);   // window
    }
    module slider() translate([-slide, 0, 0]) union() {
        xz(y_p, 0) difference() {
            polygon([uv([0, c]), uv([ls / cos(ang), c]), [uv([ls / cos(ang), c])[0], s_top], [uv([0, c])[0], s_top]]);
            polygon(rect_uv(ta + tongue_e - c - back_m, tb - tongue_e + c + tu + end_m, -1, neck_h));
            polygon(rect_uv(ta - c - back_m, tb + c + tu + end_m, neck_h - c, neck_h + head_h + c));
        }
        translate([pad_x, -thumb_y, s_top - 1]) cube([thumb_l, thumb_y, h + thumb_h - s_top + 1]);
    }
    module pad() translate([0, 0, pad_z]) xz(y_f + c, 0) union() {
        polygon([[pad_x, zb], [pad_x + pad_l, zb], [pad_x + pad_l, z_left + rise], [pad_x, z_left]]);
        polygon([uv([ta + tongue_e, -0.5]), uv([tb - tongue_e, -0.5]), uv([tb - tongue_e, neck_h]),
            uv([tb, neck_h]), uv([tb, neck_h + head_h]), uv([ta, neck_h + head_h]), uv([ta, neck_h]),
            uv([ta + tongue_e, neck_h])]);
    }
    module blade() xz(-blade_w, 0) polygon([[-8, zb - blade_t], [w + 12, zb - blade_t],
        [w + 12, zb - blade_t - hook], [w + 12 + hook, zb - blade_t - hook], [w + 12 + hook, zb], [-8, zb]]);
    if (PART == "case" || PART == "all") case();
    if (PART == "slider" || PART == "all") slider();
    if (PART == "pad" || PART == "all") pad();
    if (PART == "blade" || PART == "all") blade();

    v_blade = blade_w * ((w + 20) * blade_t + hook * (hook + blade_t));
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"case\",\"slider\",\"pad\",\"blade\"],",
        "\"bear\":[[\"case\",\"blade\"],[\"blade\",\"pad\"],[\"pad\",\"slider\"],[\"slider\",\"case\"],[\"pad\",\"case\"]],",
        "\"moves\":[\"slider\",\"pad\"],\"stays\":[\"case\",\"blade\"],",
        "\"print\":{\"case\":\"+y\",\"slider\":\"-y\",\"pad\":\"-y\",\"blade\":\"-y\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"blade\":", v_blade, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " pad_on_blade_gap=0 ramp_gap=", c, " roof_gap=", c,
        " seat=", seat, " overtravel=", overtravel,
        " travel=", travel, " ramp_deg=", ang, " lift_full=", lift, " gap_now=", pad_z, " slide_now=", slide,
        " overlap_at=0 click_at=none tongue_run=", tu, " groove_end_margin=", end_m + c,
        " slider_over_groove=", over_head, " pad_top_max=", z_left + rise + lift, " roof_underside=", roof_z,
        " window_x=", wx0, "..", wx1, " force_modelled=0 friction_measured=0 fit_verified=0"));
}
tape_measure_brake(EMIT=true);
