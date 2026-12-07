// A3-08 目違継 mechigai-tsugi: a blind stub tenon splice with a pin (栓 sen) through both along y. mm. 2026-10-20.
// Beam along x, shoulder plane x=0; the stub half lies at -x, its stub runs +x into the mortise half's blind mortise.
// Load: none of the beam's. It is a LOCATOR (INDEX, JAANUS): the stub's cheeks stop the ends shifting in y and z;
// the pin, on the -x side of the stub's hole and the +x side of the cheeks' holes, stops them walking apart in x.
// From web/model.js: section 20, half 70, stub 6 x 12 x 10, pin 4 through y, CLR on stub faces and holes.
// CHOSEN here: the shoulders sit CLR apart (page: touching) and the stub is the full 10 (page 9.8), so floor and
// shoulder each read one CLR; PIN_L 28 (ISO 8734 length nearest the page's 26); pin and slide travels.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. No library: cube/cylinder/polygon only.
// CNC "2": setup 1, stub half's end held upright: clear the four shoulders round the stub (outside corners, square).
// Setup 2, mortise half's end held upright: plunge the blind mortise, its four inside corners along x dogboned.
// 1/8 in bit: a 1/4 in bit fills the 6.4 mortise, and its dogbones would remove the mortise's z faces at coupon size.
// The pin hole is drilled through the closed joint (page), not routed; the print has it made already.
// Print (PETG): stub half on its far end (+x), stub up; mortise half on its far end (-x), mortise open upward.
// Both pin holes are teardrops pointing up the build; the pin bears on their round sides. Pin: bought, not printed.
// POSE runs the page's explode: 0..0.5 pin out +y, 0.5..1 stub half out -x. 0 = assembled.
STOCK = 20;          // mm square section of both halves (page 20; -D STOCK=88.9 is a 4x4)
LEN = 3.5*STOCK;     // mm length of each half (page 70)
STUB_W = 0.3*STOCK;  // mm stub thickness, y (page 6)
STUB_H = 0.6*STOCK;  // mm stub height, z (page 12)
STUB_L = 0.5*STOCK;  // mm stub length and mortise depth, x (page 10)
PIN = 0.2*STOCK;     // mm pin diameter (page 4: ISO 8734 4 mm dowel; at other STOCK choose a stock size)
PIN_L = 1.4*STOCK;   // mm pin length (CHOSEN: ISO 8734 4 x 28)
CLR = 0.20;          // mm per face: stub cheeks, floor, shoulders, pin holes (radial), UNVERIFIED
PIN_OUT = 1.4*STOCK; // mm pin withdrawal +y at POSE 0.5 (CHOSEN)
OPEN = 2*STUB_L;     // mm stub half withdrawal -x at POSE 1 (CHOSEN)
BIT_D = 3.175;       // mm router bit (1/8 in; see header)
DOGBONE = true;      // true: dogbone the mortise's four inside corners; false: square, hand-cut
PART = "all";        // stub_half | mortise_half | pin | all | none
POSE = 0;            // 0 = assembled and pinned; 0.5 = pin out; 1 = stub half withdrawn
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Teardrop in the xz plane, tip toward +x (dir=1) or -x (dir=-1), extruded through y.
module mt_teardrop_y(r, cx, cz, dir, y0, y1) {
    translate([cx, y1, cz]) rotate([90, 0, 0]) linear_extrude(y1 - y0) scale([dir, 1]) {
        circle(r=r);
        polygon([[0, 0], [r/sqrt(2), r/sqrt(2)], [r*sqrt(2), 0], [r/sqrt(2), -r/sqrt(2)]]);
    }
}

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module mechigai_tsugi(stock=STOCK, len=LEN, stub_w=STUB_W, stub_h=STUB_H, stub_l=STUB_L, pin=PIN, pin_l=PIN_L,
        clr=CLR, pin_out=PIN_OUT, open=OPEN, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  w = s;  h = s;
    m_w = stub_w + 2*clr;  m_h = stub_h + 2*clr;     // mortise section
    y_m = m_w/2;  z0 = (h - m_h)/2;  z1 = z0 + m_h;   // mortise walls
    tz = (h - stub_h)/2;                             // stub underside
    xs = -clr;                                       // stub half's shoulder
    xe = xs + stub_l;                                // stub end; floor at stub_l
    hr = pin/2 + clr;  px = stub_l/2;  pz = h/2;     // pin holes, both halves
    tip = hr*sqrt(2);
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);            // dogbone centre, per axis, inside the cut-away
    cheek = w/2 - y_m;  floor_ = z0;
    t_pin = pin_out*min(POSE, 0.5)/0.5;
    t_a = open*max(POSE - 0.5, 0)/0.5;
    assert(POSE >= 0 && POSE <= 1);
    assert(min(cheek, floor_) >= 3, "a mortise wall is under 3 mm");
    assert(px + tip <= xe - 1.2 && px - hr >= xs + 1.2, "stub hole leaves under three 0.4 mm lines");
    assert(px - tip >= 1.2, "mortise hole tip leaves under three 0.4 mm lines at the end face");
    assert(pz - hr >= tz + 1.2 && pz + hr <= tz + stub_h - 1.2, "pin hole leaves the stub");
    assert(pin_l > w, "pin shorter than the section");
    assert(pin_out > pin_l/2 + stub_w/2, "PIN_OUT does not clear the stub");
    assert(open > stub_l, "OPEN does not clear the mortise");
    assert(!dogbone || floor_ - (r - (r - 0.05)/sqrt(2)) >= 1.2, "dogbones leave the mortise floor thin");

    module stub_half() translate([-t_a, 0, 0]) difference() {
        union() {
            translate([xs - (len - stub_l), -w/2, 0]) cube([len - stub_l, w, h]);
            translate([xs - EPS, -stub_w/2, tz]) cube([stub_l + EPS, stub_w, stub_h]);
        }
        mt_teardrop_y(hr, px, pz, 1, -w/2, w/2);
    }
    module mortise_half() difference() {
        translate([0, -w/2, 0]) cube([len, w, h]);
        translate([-EPS, -y_m, z0]) cube([stub_l + EPS, m_w, m_h]);
        if (dogbone) for (sy = [-1, 1], zc = [[z0, 1], [z1, -1]])
            translate([-EPS, sy*(y_m - k), zc[0] + zc[1]*k]) rotate([0, 90, 0]) cylinder(r=r, h=stub_l + EPS);
        mt_teardrop_y(hr, px, pz, -1, -w/2 - EPS, w/2 + EPS);
    }
    // ISO 8734 4 mm dowel pin envelope, nominal: it sits in clearance holes, not face on face.
    module pin_() translate([px, -pin_l/2 + t_pin, pz]) rotate([-90, 0, 0]) cylinder(d=pin, h=pin_l);

    if (PART == "stub_half" || PART == "all") stub_half();
    if (PART == "mortise_half" || PART == "all") mortise_half();
    if (PART == "pin" || PART == "all") pin_();

    // Analytic volume of the stub half (the mortise half's overlapping dogbones are left to the mesh).
    a_tear = PI*hr*hr*3/4 + hr*hr;
    v_stub = (len - stub_l)*w*h + stub_l*stub_w*stub_h - a_tear*stub_w;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"stub_half\",\"mortise_half\",\"pin\"],",
        "\"bear\":[[\"stub_half\",\"mortise_half\"],[\"pin\",\"stub_half\"],[\"pin\",\"mortise_half\"]],",
        "\"moves\":[\"stub_half\",\"pin\"],\"stays\":[\"mortise_half\"],",
        "\"print\":{\"stub_half\":\"+x\",\"mortise_half\":\"-x\"},\"bought\":[\"pin\"],\"clr\":", clr,
        ",\"analytic\":{\"stub_half\":", v_stub, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " len=", len, " stub=", stub_w, "x", stub_h, "x", stub_l,
        " mortise=", m_w, "x", m_h, "x", stub_l, " engagement=", stub_l - clr, " floor_gap=", clr,
        " shoulder_gap=", clr, " cheek=", cheek, " floor=", floor_, " pin=", pin, "x", pin_l, " hole=", 2*hr,
        " pin_proud=", (pin_l - w)/2, " stub_wood_past_hole=", xe - px - tip, " pin_out=", t_pin, " of ", pin_out,
        " open=", t_a, " of ", open, " dogbone_corners=", dogbone ? 4 : 0,
        " dogbone_bite=", dogbone ? r - k : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
mechigai_tsugi(EMIT=true);
