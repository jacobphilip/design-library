// A10-55 stays clasping the roof support and sub-support (Shawver 1904, p. 8, Fig. 6). mm. 2026-10-20.
// Load: the stay ties the sub-support (the arch) to the roof support, tension or compression as the roof
// loads; at each end it goes plank -> pins in shear -> both stay planks. The clasp faces (CLR apart) only hold
// the single plank square between the pair. No library: cube/cylinder/polygon only.
// From web/model.js: planks 2 in thick, roof support 2x8, sub-support 2x6, stays two 2x4s with the 2 in space
// between, stay square to the roof, arch 43.5 deg against a 3.8/12 roof, head CLR under the roof support's top,
// foot cut to the sub-support's lower edge. Frame: the roof's, roof support along +x, top at y=0; rotate by
// atan(3.8/12) for the bent. CHOSEN: DEPTH 16 in (the page's slider minimum, default 24) and both stubs
// 16 in long, to keep the coupon on the plate; two pins per end, PIN_PITCH apart on the stay's centreline.
// Bought: Ø2 mm steel pins (cut wire, or wire brads with the heads nipped), standing in for the spikes; drawn
// DRAW_CLR under, as they press into the single planks' PIN_D holes and slip through the stays' PIN_D+2*CLR.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. POSE 0 pinned; 1 = stays off ±z, pins out +z.
// CNC "1": every part profiled from 2 in plank, one setup from its broad face, pin holes drilled. All
// profiles are convex: no inside corner, so DOGBONE cuts nothing.
// Print (PETG): all four flat on a broad face (+z), holes vertical, no bridge or overhang. Layers lie in the
// bent's plane, as the grain does; the pins load the hole walls across the layers.
SCALE = 25.4/4;       // mm per inch: 1:4 coupon (-D SCALE=25.4 is full size)
T = 2*SCALE;          // mm plank thickness, every member (page 2 in)
SW = 4*SCALE;         // mm stay plank width (page 2x4)
RS = 8*SCALE;         // mm roof support depth (page 2x8)
SS = 6*SCALE;         // mm sub-support depth (page 2x6)
DEPTH = 16*SCALE;     // mm roof support's top to the sub-support's top, on the stay's centreline (CHOSEN, page 16-40 in)
SLOPE = 3.8/12;       // roof rise per run (page)
ARCH = 43.5;          // deg the sub-support's slope (page, by pixel on Fig. 2)
RS_L = 16*SCALE;      // mm roof support stub length, centred on the stay (CHOSEN)
SS_L = 16*SCALE;      // mm sub-support stub length, centred on the stay (CHOSEN)
PIN_PITCH = 2.5*SCALE; // mm between the two pins at each end, along the stay (CHOSEN)
PIN_D = 2;            // mm pin diameter, bought, does not scale (CHOSEN)
CLR = 0.20;           // mm per face: clasp faces, plank to plank, pin in the stays' holes, UNVERIFIED
DRAW_CLR = 0.05;      // mm a bought pin is drawn under nominal where it presses into a printed hole
OPEN = 3*T;           // mm each stay moves off ±z at POSE 1; the pins go twice that +z
BIT_D = 6.35;         // mm router bit; outside profiles only
DOGBONE = true;       // no pocket, mortise, slot or notch, so this changes no cut
PART = "all";         // roof_support | sub_support | stay_a | stay_b | pin_1 .. pin_4 | all | none
POSE = 0;             // 0 = clasped and pinned, every fitted face CLR apart; 1 = stays off, pins out
EPS = 0.01;           // mm cut overshoot
FN = 24;              // facets on pins and holes

function _area(p) = 0.5*abs(sum([for (i = [0:len(p) - 1]) p[i].x*p[(i + 1)%len(p)].y - p[(i + 1)%len(p)].x*p[i].y]));
function sum(v) = len(v) == 0 ? 0 : v[0] + sum([for (i = [1:1:len(v) - 1]) v[i]]);
function _ngon(r, n) = 0.5*n*r*r*sin(360/n);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
// Layers: roof and sub-support z in [0, t]; stay_a below at -clr, stay_b above at t+clr.
module plank_stays(scale=SCALE, t=T, sw=SW, rs=RS, ss=SS, depth=DEPTH, slope=SLOPE, arch=ARCH, rs_l=RS_L,
        ss_l=SS_L, pin_pitch=PIN_PITCH, pin_d=PIN_D, clr=CLR, draw_clr=DRAW_CLR, open=OPEN, bit_d=BIT_D,
        dogbone=DOGBONE, fn=FN, PART=PART, POSE=POSE, EMIT=false) {
    b = arch - atan(slope);                      // sub-support against the roof, deg
    ds = [cos(b), sin(b)];  dn = [sin(b), -cos(b)];
    m = [sw/2, -depth];                          // the sub-support's top edge meets the stay's centreline here
    top0 = m + dn*clr;                           // its top edge, CLR off the line (page)
    ssq = [top0 - ds*ss_l/2, top0 + ds*ss_l/2, top0 + ds*ss_l/2 + dn*ss, top0 - ds*ss_l/2 + dn*ss];
    f = m + dn*(ss + clr);                       // foot line: the sub-support's lower edge, CLR off (page)
    yf = function(x) f.y + (x - f.x)*tan(b);
    stay = [[0, -clr], [0, yf(0)], [sw, yf(sw)], [sw, -clr]];
    rsq = [[sw/2 - rs_l/2, -rs], [sw/2 + rs_l/2, -rs], [sw/2 + rs_l/2, 0], [sw/2 - rs_l/2, 0]];
    c = m + dn*(clr + ss/2);                     // sub-support centreline, then where it crosses x = sw/2
    yc = c.y + (sw/2 - c.x)*tan(b);
    pins = [[sw/2, -rs/2 + pin_pitch/2], [sw/2, -rs/2 - pin_pitch/2],
            [sw/2, yc + pin_pitch/2], [sw/2, yc - pin_pitch/2]];
    z0 = -t - clr;  z1 = 2*t + clr;  pin_len = z1 - z0;
    gap_rs_ss = -rs - ssq[1].y;                  // roof support's underside to the sub-support's highest corner
    head_edge = min(rs/2 - pin_pitch/2, sw/2);   // pin to the nearest plank edge at the head
    foot_edge = min(ss/2 - (pin_pitch/2)*cos(b), sw/2);
    sa = open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(b > 0 && b < 60, "sub-support angle against the roof out of range");
    assert(gap_rs_ss >= 2*clr, "the sub-support stub reaches the roof support");
    assert(head_edge >= 2*pin_d && foot_edge >= 2*pin_d, "a pin is under two diameters from a plank edge");
    assert(yf(0) < yf(sw), "the foot cut slopes the wrong way");

    module holes(d) for (p = pins) translate([p.x, p.y, -t - 2*clr - EPS]) cylinder(d=d, h=3*t + 4*clr + 2*EPS, $fn=fn);
    module slab(q, z) difference() {
        translate([0, 0, z]) linear_extrude(t) polygon(q);
        holes(z == 0 ? pin_d : pin_d + 2*clr);
    }
    if (PART == "roof_support" || PART == "all") slab(rsq, 0);
    if (PART == "sub_support" || PART == "all") slab(ssq, 0);
    if (PART == "stay_a" || PART == "all") translate([0, 0, -sa]) slab(stay, z0);
    if (PART == "stay_b" || PART == "all") translate([0, 0, sa]) slab(stay, t + clr);
    for (i = [0:3]) if (PART == str("pin_", i + 1) || PART == "all")
        translate([pins[i].x, pins[i].y, z0 + 2*sa]) cylinder(d=pin_d - 2*draw_clr, h=pin_len, $fn=fn);

    tight = _ngon(pin_d/2, fn);  slip = _ngon(pin_d/2 + clr, fn);
    v_rs = (_area(rsq) - 2*tight)*t;  v_ss = (_area(ssq) - 2*tight)*t;  v_st = (_area(stay) - 4*slip)*t;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"roof_support\",\"sub_support\",\"stay_a\",\"stay_b\",",
        "\"pin_1\",\"pin_2\",\"pin_3\",\"pin_4\"],",
        "\"bear\":[[\"stay_a\",\"roof_support\"],[\"stay_b\",\"roof_support\"],[\"stay_a\",\"sub_support\"],",
        "[\"stay_b\",\"sub_support\"],[\"pin_1\",\"roof_support\"],[\"pin_2\",\"roof_support\"],",
        "[\"pin_3\",\"sub_support\"],[\"pin_4\",\"sub_support\"],[\"pin_1\",\"stay_a\"],[\"pin_3\",\"stay_b\"]],",
        "\"moves\":[\"stay_a\",\"stay_b\",\"pin_1\",\"pin_2\",\"pin_3\",\"pin_4\"],",
        "\"stays\":[\"roof_support\",\"sub_support\"],",
        "\"print\":{\"roof_support\":\"+z\",\"sub_support\":\"+z\",\"stay_a\":\"+z\",\"stay_b\":\"+z\"},",
        "\"bought\":[\"pin_1\",\"pin_2\",\"pin_3\",\"pin_4\"],\"clr\":", clr,
        ",\"analytic\":{\"roof_support\":", v_rs, ",\"sub_support\":", v_ss, ",\"stay_a\":", v_st,
        ",\"stay_b\":", v_st, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", scale, " t=", t, " stay=", sw, "x", -yf(0), " (long side, mm)",
        " space=", t + 2*clr, " clasp_gap=", clr, " sub_vs_roof_deg=", b, " roof_stub=", rs_l, "x", rs,
        " sub_stub=", ss_l, "x", ss, " rs_to_ss_gap=", gap_rs_ss, " head_pin_y=", [pins[0].y, pins[1].y],
        " foot_pin_y=", [pins[2].y, pins[3].y], " head_edge=", head_edge, " foot_edge=", foot_edge,
        " pin=", pin_d, "x", pin_len, " pin_drawn=", pin_d - 2*draw_clr, " stay_hole=", pin_d + 2*clr,
        " open=", sa, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", t, "}"));
}
plank_stays(EMIT=true);
