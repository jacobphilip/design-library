// A2-09 / A3-13 / A4-10 / A4-24 drawbored mortise & tenon: rail through a stile, a bought dowel as the peg. mm. 2026-10-20.
// Frame (web/model.js): stile along y on x 0..STOCK; rail along -x, its full-width tenon through the stile; peg along -z.
// Load: the rail's shoulders bear +x on the stile's x=0 face; the tenon cheeks take shear; the dowel, bent through the
// tenon bore OFFSET toward the shoulder, bears on that bore's far (+x) wall and holds the shoulder shut.
// UNDRIVEN: a rigid dowel can't pass the offset, so it rests with its whittled tip just in the tenon bore (page), and
// POSE only withdraws it. The rail sits CLR off the shoulder, so the offset seen at rest is OFFSET + CLR.
// From web/model.js: stock 20, members 70, tenon 6.5 through, dowel 6 in 6.4 bores, offset 1.5, tip 0.4/4, proud 4.
// STOCK scales the timber; the dowel (bought 6 mm) and OFFSET (a shop rule in mm) do not, and CLR never scales.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. No library: cube/cylinder only.
// CNC "2". Stile: (1) x=0 face up, the through mortise, 4 dogbones; (2) top up, the 6.4 bore, drilled. Rail: (1) top
// up, top cheek and offset bore; (2) flipped, bottom cheek. 1/8 in bit (20 mm reach): a 1/4 in bit's dogbones would
// remove the mortise's end walls in its 6.9 height. The full-width tenon has no inside corner and is not changed.
// Print (PETG): rail on its side (+y), the tenon's roads along its length; stile on its shoulder face (+x), the
// mortise standing. Each bore then prints as a 6.4 horizontal hole: check its roof for droop before you drive.
// The printed fit is the test; the peg is always a hardwood dowel: a printed peg would snap, not bend.
STOCK = 20;          // mm square section of rail and stile (page 20; the grade prints it at the drawing's size)
LEN = 3.5*STOCK;     // mm length of each member (page 70)
TENON_T = 0.325*STOCK; // mm tenon thickness, z (page 6.5)
TENON_L = STOCK;     // mm tenon length, x; = STOCK is a through tenon (page 20)
PEG_D = 6;           // mm bought hardwood dowel diameter (grade: 6 mm; does not scale)
OFFSET = 1.5;        // mm tenon bore toward the shoulder from the stile bore (page; 1-2 mm in this stock)
TIP_R = 0.4;         // mm radius at the dowel's whittled tip (page)
TIP_L = 4;           // mm length of the taper (page)
TIP_ENTRY = 0.25;    // mm the tip sits inside the tenon bore at rest (page)
PROUD = 4;           // mm dowel left proud of each stile face when driven (page); cut length STOCK + 2*PROUD
CLR = 0.20;          // mm per face: mortise, shoulder and both bores, UNVERIFIED
WITHDRAW = STOCK;    // mm dowel lift at POSE 1 (my choice: tip clears the stile)
BIT_D = 3.175;       // mm router bit (1/8 in; see the header)
DOGBONE = true;      // true: dogbone the mortise's four corners; false: square, hand-cut
PART = "all";        // rail | stile | dowel | all | none
POSE = 0;            // 0 = assembled, dowel undriven at the tenon bore's mouth; 1 = dowel withdrawn WITHDRAW
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module drawbored_tenon(stock=STOCK, len=LEN, tenon_t=TENON_T, tenon_l=TENON_L, peg_d=PEG_D, offset=OFFSET,
        tip_r=TIP_R, tip_l=TIP_L, tip_entry=TIP_ENTRY, proud=PROUD, clr=CLR, withdraw=WITHDRAW,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;
    rail_body = len - tenon_l;              // rail behind the shoulder
    mort_h = tenon_t + 2*clr;               // mortise, z
    z_lo = (s - mort_h)/2;  z_hi = z_lo + mort_h;
    tenon_z = (s - tenon_t)/2;  tenon_top = tenon_z + tenon_t;
    y0 = (len - s)/2;  y1 = y0 + s;         // rail and tenon width, y
    ym0 = y0 - clr;  ym1 = y1 + clr;        // mortise ends, y
    sx = -clr;                              // rail shoulder plane, x (CLR off the stile face)
    peg_x = s/2;  peg_y = (y0 + y1)/2;      // stile bore axis
    hole_r = peg_d/2 + clr;
    bore_x = sx + s/2 - offset;             // tenon bore axis: drilled s/2 - offset from the shoulder
    seen = peg_x - bore_x;                  // offset at rest = offset + clr
    peg_h = s + 2*proud;
    peg_z = tenon_top - tip_entry + withdraw*POSE;
    max_entry = (hole_r - seen - tip_r - 0.05)*tip_l/(peg_d/2 - tip_r);
    cheek = z_lo;  horn = ym0;
    r = bit_d/2;  c = (r - 0.05)/sqrt(2);   // dogbone centre: on the bisector, in the mortise, edge 0.05 past the corner
    tenon_wood = bore_x - hole_r - sx;      // tenon between its bore and the shoulder
    relish = sx + tenon_l - (bore_x + hole_r); // tenon between its bore and its end
    assert(POSE >= 0 && POSE <= 1);
    assert(tenon_l <= s, "TENON_L past the stile: this file draws a through tenon flush at most");
    assert(min(cheek - (dogbone ? r - c : 0), horn) >= 2, "a stile wall is under 2 mm");
    assert(min(tenon_wood, relish) >= 2, "the tenon bore leaves under 2 mm of tenon");
    assert(hole_r < s/2 - 1.2, "the bore leaves under three lines beside it");
    assert(tip_entry > 0 && tip_entry <= max_entry, "the dowel tip would touch the tenon at rest");
    assert(withdraw >= s - tenon_top + tip_entry, "WITHDRAW leaves the dowel tip in the stile");

    module rail() difference() {
        union() {
            translate([sx - rail_body, y0, 0]) cube([rail_body, s, s]);
            translate([sx - EPS, y0, tenon_z]) cube([tenon_l + EPS, s, tenon_t]);
        }
        translate([bore_x, peg_y, tenon_z - EPS]) cylinder(r=hole_r, h=tenon_t + 2*EPS);
    }
    module stile() difference() {
        cube([s, len, s]);
        translate([-EPS, ym0, z_lo]) cube([s + 2*EPS, ym1 - ym0, mort_h]);
        if (dogbone) for (yy = [[ym0, 1], [ym1, -1]], zz = [[z_lo, 1], [z_hi, -1]])
            translate([-EPS, yy[0] + yy[1]*c, zz[0] + zz[1]*c]) rotate([0, 90, 0]) cylinder(r=r, h=s + 2*EPS);
        translate([peg_x, peg_y, -EPS]) cylinder(r=hole_r, h=s + 2*EPS);
    }
    // Bought envelope: 6 mm hardwood dowel, cut to peg_h, tip whittled to a taper (page). Not printed.
    module dowel() translate([peg_x, peg_y, peg_z]) {
        cylinder(r1=tip_r, r2=peg_d/2, h=tip_l + EPS);
        translate([0, 0, tip_l]) cylinder(r=peg_d/2, h=peg_h - tip_l);
    }
    if (PART == "rail" || PART == "all") rail();
    if (PART == "stile" || PART == "all") stile();
    if (PART == "dowel" || PART == "all") dowel();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rail\",\"stile\",\"dowel\"],",
        "\"bear\":[[\"rail\",\"stile\"],[\"dowel\",\"stile\"]],\"moves\":[\"dowel\"],\"stays\":[\"rail\",\"stile\"],",
        "\"print\":{\"rail\":\"+y\",\"stile\":\"+x\"},\"bought\":[\"dowel\"],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " len=", len, " tenon=", tenon_t, "x", s, "x", tenon_l,
        " mortise=", mort_h, "x", ym1 - ym0, " cheek=", cheek, " horn=", horn, " bore=", 2*hole_r,
        " dowel=", peg_d, "x", peg_h, " offset_drilled=", offset, " offset_at_rest=", seen,
        " tenon_wood_to_shoulder=", tenon_wood, " relish=", relish, " tip_entry=", tip_entry, " of ", max_entry,
        " withdraw=", withdraw*POSE, " of ", withdraw, " dogbone_corners=", dogbone ? 4 : 0,
        " dogbone_bite=", dogbone ? r - c : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
drawbored_tenon(EMIT=true);
