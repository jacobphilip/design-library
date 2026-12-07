// A6-14 splined rafter meeting at the ridge: loose tongue in two stopped slots, side pin. mm. 2026-10-20.
// Frame (web/model.js): plumb cuts at x = ±CLR/2, set rafter -x, meeting rafter +x, ridge along y, z up.
// Load: thrust along each rafter bears ±x on the PLUMB CUTS; slip along the ridge (±y) and up the cut (±z)
// bears on the spline's faces against the slot walls. The pin bears only on the spline's bore: withdrawal.
// Not a ridge beam and not a ridge load path. From web/model.js: 20 x 40 section, 60 long, 8:12, tongue
// 6 x 14 reaching 12 into each head, pin 4, 3 proud each side. Every length is that ratio of STOCK; CLR not.
// CHOSEN, not from the page: the pin and its bore are round (drilled, the page draws them square), dogbones.
// MEASURED: nothing. CLR 0.20 per face (plumb gap, slot walls, slot floors, pin bore) is UNVERIFIED.
// CNC "2": setup 1, board face down: both rafter profiles (plumb cuts at pitch), the pin bore drilled through
// the set rafter, the spline profile and its bore from 0.3*STOCK stock. Setup 2, each rafter held in a fixture
// at the pitch so its plumb cut faces the spindle: the stopped slot, plunged along x, a dogbone at each of its four
// corners; the floors' corners stay square (flat end mill). 1/8 in bit: a 1/4 in bit's dogbones would remove the
// 6.4 mm slot's top and bottom faces, where the spline bears in z. No library: polygon, cube, cylinder only.
// Print (PETG): each rafter on its tail cut, its slotted plumb face up (set "+x", meeting "-x"), so the slot is
// an open pocket and the sloped faces lean 34 deg off vertical; spline on a broad face (+y); pin on end (+y).
// Watch: the wood above the slot's inner end (DERIVED above_slot). A coupon tests the fit, not a roof load.
STOCK = 20;          // mm rafter thickness along y (-D STOCK=38.1 is a 2x's thickness)
DEPTH = 2*STOCK;     // mm rafter depth, square to its length (page 40; a real 2x4 is -D DEPTH=88.9)
LEN = 3*STOCK;       // mm rafter length along its slope (page 60)
RISE = 8;            // pitch, rise per 12 of run (page 8:12)
TONGUE = 0.3*STOCK;  // mm spline thickness along y (page 6)
TONGUE_H = 0.7*STOCK; // mm spline height along z (page 14)
ENGAGE = 0.6*STOCK;  // mm spline reach into each head from its plumb cut (page 12)
PEG = 0.2*STOCK;     // mm pin diameter (page 4, drawn square there)
PROUD = 0.15*STOCK;  // mm pin left proud of each side face (page 3)
CLR = 0.20;          // mm clearance per face, UNVERIFIED; never scaled
BIT_D = 3.175;       // mm router bit, 1/8 in (see the header)
DOGBONE = true;      // false: square slot corners, the hand-chopped version
PART = "all";        // set_rafter | meeting_rafter | spline | pin | all | none
POSE = 0;            // 0 = assembled and pinned; the raising reversed: pin out -y (0..1/3), meeting rafter
                     // off +x (1/3..2/3), spline out +x (2/3..1), each straight along its own axis

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module splined_ridge(stock=STOCK, depth=DEPTH, len=LEN, rise=RISE, tongue=TONGUE, tongue_h=TONGUE_H,
        engage=ENGAGE, peg=PEG, proud=PROUD, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    ang = atan2(rise, 12);  cs = cos(ang);  m = rise/12;  H = depth/cs;     // H: plumb height of a cut
    xL = -clr/2;  xR = clr/2;  zmid = H/2;
    sw = tongue + 2*clr;  zlo = zmid - tongue_h/2 - clr;  zhi = zmid + tongue_h/2 + clr;   // slot section
    sd = engage + clr;                                           // slot depth from its plumb cut
    xpin = xL - engage/2;  bore = peg + 2*clr;  pin_len = stock + 2*proud;
    r = bit_d/2;  dfn = 32;  pfn = 32;
    off = (r - 0.05)/sqrt(2);                                    // dogbone centre from its corner, along y and z
    above = zmid - tongue_h/2 - clr - m*sd;                      // wood over the slot's inner end
    below = zmid - tongue_h/2 - clr;
    cheek = (stock - sw)/2;
    pull = engage + 14;  apart = engage + pull + 16;  pin_out = stock + proud + 8;   // the page's explode
    s = 3*POSE;
    t_pin = min(max(s, 0), 1);  t_meet = min(max(s - 1, 0), 1);  t_spl = min(max(s - 2, 0), 1);
    assert(POSE >= 0 && POSE <= 1);
    assert(dogbone == true || dogbone == false);
    assert(above >= 2, "under 2 mm of wood above the slot's inner end");
    assert(cheek >= 1.2, "a cheek beside the slot is under three 0.4 mm lines");
    assert(xpin - bore/2 > xL - engage && xpin + bore/2 < xL, "pin bore must pass through the spline");
    assert(bore < tongue_h - 2, "pin bore leaves under 1 mm of spline each side");

    // One rafter head: sgn -1 the set rafter (plumb cut at xL), +1 the meeting rafter (at xR).
    module head(sgn) {
        xp = sgn < 0 ? xL : xR;  xt = xp + sgn*len*cs;  xf = xp + sgn*sd;     // xf: slot floor
        prof = [[xp, H], [xt, H - m*sgn*(xt - xp)], [xt, -m*sgn*(xt - xp)], [xp, 0]];
        x0 = min(xf, xp - sgn);  x1 = max(xf, xp - sgn);                   // slot, 1 mm out past the cut
        difference() {
            rotate([90, 0, 0]) linear_extrude(stock, center=true) polygon(sgn < 0 ? prof : [for (i = [3:-1:0]) prof[i]]);
            translate([x0, -sw/2, zlo]) cube([x1 - x0, sw, zhi - zlo]);
            if (dogbone) for (cy = [-1, 1], cz = [0, 1])
                translate([x0, cy*(sw/2 - off), cz == 0 ? zlo + off : zhi - off])
                    rotate([0, 90, 0]) cylinder(r=r, h=x1 - x0, $fn=dfn);
            if (sgn < 0) translate([xpin, 0, zmid]) rotate([90, 0, 0])
                cylinder(d=bore, h=stock + 2, center=true, $fn=pfn);
        }
    }
    module spline() difference() {
        translate([xL - engage, -tongue/2, zmid - tongue_h/2]) cube([2*engage + clr, tongue, tongue_h]);
        translate([xpin, 0, zmid]) rotate([90, 0, 0]) cylinder(d=bore, h=tongue + 2, center=true, $fn=pfn);
    }
    module pin() translate([xpin, 0, zmid]) rotate([90, 0, 0]) cylinder(d=peg, h=pin_len, center=true, $fn=pfn);

    if (PART == "set_rafter" || PART == "all") head(-1);
    if (PART == "meeting_rafter" || PART == "all") translate([apart*t_meet, 0, 0]) head(1);
    if (PART == "spline" || PART == "all") translate([pull*t_spl, 0, 0]) spline();
    if (PART == "pin" || PART == "all") translate([0, -pin_out*t_pin, 0]) pin();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"set_rafter\",\"meeting_rafter\",\"spline\",\"pin\"],",
        "\"bear\":[[\"set_rafter\",\"meeting_rafter\"],[\"spline\",\"set_rafter\"],[\"spline\",\"meeting_rafter\"],",
        "[\"pin\",\"set_rafter\"],[\"pin\",\"spline\"]],",
        "\"moves\":[\"pin\",\"meeting_rafter\",\"spline\"],\"stays\":[\"set_rafter\"],",
        "\"print\":{\"set_rafter\":\"+x\",\"meeting_rafter\":\"-x\",\"spline\":\"+y\",\"pin\":\"+y\"},",
        "\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " depth=", depth, " len=", len, " pitch=", rise,
        ":12 angle_deg=", ang, " plumb_height=", H, " tongue=", tongue, "x", tongue_h, "x", 2*engage + clr,
        " slot=", sw, "x", zhi - zlo, "x", sd, " engage=", engage, " end_gap=", clr, " plumb_gap=", clr,
        " cheek=", cheek, " above_slot=", above, " below_slot=", below, " pin_d=", peg, " bore_d=", bore,
        " pin_len=", pin_len, " pin_x_from_cut=", engage/2, " dogbone_corners=", dogbone ? 8 : 0,
        " dogbone_bite=", dogbone ? r*sqrt(2) : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
splined_ridge(EMIT=true);
