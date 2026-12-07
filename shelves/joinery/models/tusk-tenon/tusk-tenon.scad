// A1-13 / A2-21 / A5-12 tusk tenon: a through tenon proud of the post, locked by a 1:8 tusk. mm. 2026-10-20.
// Frame: rail along +x into the post, post face x=0..STOCK, Y across, Z up. Load: the rail pulls -x; the slot's
// outer wall bears on the tusk's taper, the tusk's flat inner face bears on the post's outer face (x=STOCK), and the
// rail's shoulders bear on the post's inner face (x=0). The tenon in the mortise takes the shear. No library.
// Proportions are web/model.js (M31) as multiples of STOCK; CLR does not scale. CHOSEN, not on the page: the slot's
// outer wall sits where the taper seats with TUSK_PROUD of tusk above and below the tenon (the page's slot of
// head + 2*CLR lets the whole tusk fall through and never draws), and STOCK=30 by default, because a 6.35 bit's
// dogbones bite 4.49 mm along each slot wall and the page's 8 mm slot at STOCK 20 would have no bearing face left.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. POSE 0 = tusk seated; 1 = knocked out +z, clear by CLR.
// CNC "1", one setup per part, from one face: post broad face up, the mortise pocketed through (4 dogbones); rail
// face up, the tenon profiled (2 shoulder T-bones) and the slot pocketed through (4); tusk profiled from TUSK_Y board.
// The shoulder T-bones run into the shoulder (BIT_D/2 deep, 0.05 into the tenon side), so tenon and tusk are unchanged.
// DOGBONE=false is hand-cut. Print (PETG): post on its inner face (+x), mortise vertical: on its foot (the page)
// the mortise roof is an open-ended bridge. Rail flat (+z), layers along the tenon. Tusk on its inner face (+x), the
// taper a sloped top, not a stack. A printed tusk creeps under load: this is a fit coupon, not the oak wedge.
STOCK = 30;               // mm post depth and rail thickness; all below follow it (page 20; -D STOCK=88.9 is a 4x4, CHOSEN)
WIDTH = 2.0*STOCK;        // mm post and rail width, y (page 40)
LEN = 3.5*STOCK;          // mm post height and rail length incl. tenon (page 70)
TENON_Y = 0.8*STOCK;      // mm tenon width, y; its z is the full STOCK (page 16)
PROUD = 0.8*STOCK;        // mm tenon past the post's outer face (page 16)
SLOT_Y = 0.4*STOCK;       // mm tusk slot across the tenon, y (page tenon - 8 = 8)
TUSK_HEAD = 0.35*STOCK;   // mm tusk thickness at its head, x (page 7)
TUSK_PROUD = 0.3*STOCK;   // mm tusk above and below the tenon when seated (page 6)
TUSK_SLOPE = 8;           // the taper is 1 in TUSK_SLOPE along the tusk's length (page 1:8)
CLR = 0.20;               // mm per face: mortise, shoulder, slot, tusk faces, UNVERIFIED
BIT_D = 6.35;             // mm router bit (1/4 in flat end mill)
DOGBONE = true;           // true: every inside vertical corner dogboned for the bit; false: square, hand-cut
PART = "all";             // post | rail | tusk | all | none
POSE = 0;                 // 0 = tusk seated, every fitted face CLR apart; 1 = tusk knocked out +z
EPS = 0.01;               // mm cut overshoot
$fn = 48;

// A dogbone for the inside corner at [cx, cy] of a 2D cut whose cut-away lies toward [sx, sy] (each +-1): a bit
// circle centred in the cut-away on the bisector, its edge 0.05 mm past the corner into the wood.
module tusk_tenon_dogbone(cx, cy, sx, sy, bit_d=BIT_D) {
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);
    translate([cx + sx*k, cy + sy*k]) circle(r=r);
}
// A T-bone for the inside corner at [cx, cy] whose wall along x is kept: the bit circle centred on the corner's x,
// r - 0.05 into the cut-away along y (toward sy), so it relieves the other wall by r and bites this one 0.05.
module tusk_tenon_tbone(cx, cy, sy, bit_d=BIT_D) {
    r = bit_d/2;
    translate([cx, cy + sy*(r - 0.05)]) circle(r=r);
}
// A rectangular through cut [x0,x1] x [y0,y1] in 2D, dogboned in all four corners.
module tusk_tenon_pocket(x0, x1, y0, y1, bit_d=BIT_D, dogbone=DOGBONE) {
    translate([x0, y0]) square([x1 - x0, y1 - y0]);
    if (dogbone) for (i = [0, 1], j = [0, 1])
        tusk_tenon_dogbone(i ? x1 : x0, j ? y1 : y0, i ? -1 : 1, j ? -1 : 1, bit_d);
}

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module tusk_tenon(stock=STOCK, width=WIDTH, len=LEN, tenon_y=TENON_Y, proud=PROUD, slot_y=SLOT_Y,
        tusk_head=TUSK_HEAD, tusk_proud=TUSK_PROUD, tusk_slope=TUSK_SLOPE, clr=CLR, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    S = stock;  T = stock;  c = clr;
    ten_l = S + proud;  body = len - ten_l;  zr = (len - T)/2;     // rail underside height
    th = T + 2*tusk_proud;  taper = th/tusk_slope;  tip = tusk_head - taper;
    tusk_y = slot_y - 2*c;
    xi = S + c;                                                     // tusk inner face, world
    z0 = zr - tusk_proud;  z1 = zr + T + tusk_proud;                // tusk ends when seated
    x_seat = xi + tip + taper*(T + tusk_proud)/th;                  // taper at the tenon's top edge
    x_out = x_seat + c;                                             // slot outer wall, world
    slot_x = x_out - (S - c);                                       // slot inner wall is S - c in the world
    m_y = tenon_y + 2*c;  m_z = T + 2*c;
    lift = T + tusk_proud + c;  up = lift*POSE;
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);  bite = k + sqrt(r*r - k*k);  // dogbone reach along each wall
    flat_out = slot_y - (dogbone ? 2*bite : 0);                     // flat left on the slot's bearing wall
    flat_side = slot_x - (dogbone ? 2*bite : 0);
    wall_y = (tenon_y - slot_y)/2;  stub = ten_l - c - x_out;  cheek = (width - m_y)/2;
    shoulder_flat = (width - tenon_y)/2 - (dogbone ? 2*r - 0.05 : 0);   // shoulder face left beside each T-bone
    assert(POSE >= 0 && POSE <= 1);
    assert(body >= S && tip >= 1.2 && tusk_y > 0, "rail body short, or the tusk tip under three lines");
    assert(min(wall_y, stub, cheek, zr - c) >= 3, "a slot wall, the stub, a cheek or a horn is under 3 mm");
    assert(!dogbone || min(slot_x, slot_y) >= bit_d, "the bit does not fit the slot");
    assert(flat_out >= 2, "the dogbones leave under 2 mm of bearing flat on the slot's outer wall");
    assert(z1 <= len, "the tusk head stands above the post");
    assert(shoulder_flat >= 2, "the T-bones leave under 2 mm of shoulder");

    module post() multmatrix([[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0]])  // 2D (y, z), extruded along +x
        linear_extrude(S) difference() {
            translate([-width/2, 0]) square([width, len]);
            tusk_tenon_pocket(-m_y/2, m_y/2, zr - c, zr + T + c, bit_d, dogbone);
        }
    module rail() translate([-c, 0, zr]) linear_extrude(T) difference() {
        union() {
            translate([-body, -width/2]) square([body, width]);
            translate([-1, -tenon_y/2]) square([ten_l + 1, tenon_y]);
        }
        tusk_tenon_pocket(S, S + slot_x, -slot_y/2, slot_y/2, bit_d, dogbone);
        if (dogbone) for (sy = [-1, 1]) tusk_tenon_tbone(0, sy*tenon_y/2, sy, bit_d);
    }
    module tusk() translate([0, tusk_y/2, up]) rotate([90, 0, 0]) linear_extrude(tusk_y)
        polygon([[xi, z0], [xi + tip, z0], [xi + tusk_head, z1], [xi, z1]]);

    if (PART == "post" || PART == "all") post();
    if (PART == "rail" || PART == "all") rail();
    if (PART == "tusk" || PART == "all") tusk();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"rail\",\"tusk\"],",
        "\"bear\":[[\"post\",\"rail\"],[\"tusk\",\"post\"],[\"tusk\",\"rail\"]],",
        "\"moves\":[\"tusk\"],\"stays\":[\"post\",\"rail\"],",
        "\"print\":{\"post\":\"+x\",\"rail\":\"+z\",\"tusk\":\"+x\"},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("stock=", S, " tenon=", tenon_y, "x", T, " mortise=", m_y, "x", m_z,
        " proud=", proud, " tenon_past_post=", ten_l - c - S, " slot=", slot_x, "x", slot_y, " tusk=", tusk_head,
        "->", tip, "x", tusk_y, "x", th, " taper=", taper, " slope=1:", tusk_slope,
        " draw_per_mm_drop=", taper/th, " seat_gaps=", c, " stub=", stub, " slot_walls=", wall_y,
        " cheeks=", cheek, " horn=", zr - c, " bearing_flat_outer=", flat_out, " slot_side_flat=", flat_side, " shoulder_flat=", shoulder_flat,
        " dogbone=", dogbone ? 1 : 0, " dogbone_bite=", dogbone ? bite : 0, " lift=", up, " lift_full=", lift,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", S, "}"));
}
tusk_tenon(EMIT=true);
