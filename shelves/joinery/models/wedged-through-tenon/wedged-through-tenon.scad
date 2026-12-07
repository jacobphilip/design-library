// A1-03 / A2-08 wedged through mortise and tenon: rail tenon through an open mortise, two wedges in kerfs. mm. 2026-10-20.
// Load: the rail pushed +x bears on its four shoulders (x=-CLR) against the mortise face (x=0); a sideways load is
// shear on the tenon's cheeks and edges in the mortise. Pulled -x, only the wedges resist: in wood they spread the
// tenon against the mortise ends; printed wedges are a loose fit and spread nothing (the page says so). No library.
// From web/model.js: 20x40 rail, 60 mm members, tenon 0.4 x 0.7 of the section, 2 mm proud, 12 mm kerfs at 14 mm
// pitch, wedges 2 -> 3 mm, kerfs offset CLR along the flank normal. All follow STOCK; no full size is on the page or
// the INDEX row (the coupon is already a furniture rail), so any -D STOCK is CHOSEN. The page's mortise member is
// 20x20 in section, as drawn, not 20x40. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; CLR does not scale.
// CNC "2", 1/8 in flat end mill (a 1/4 in bit's dogbones would remove the 8.4 mm mortise ends the wedges spread
// against). Rail, setup 1 (face A up): cheek A pocketed, tenon edges profiled through with two root dogbones; setup 2
// (flipped): cheek B. Mortise piece (x face up): the through mortise, four dogbones. Kerfs (2.4-3.4 mm taper): SAWN.
// POSE 0 = assembled, wedges home; POSE 1 = the rail drawn -x OPEN and the wedges +x OPEN, the mortise stays.
// Print (PETG): rail standing on its end (+x), so the tenon grows straight up from upward shoulders and the kerfs
// are open slots; layers cross the tenon root, a fit coupon, not a strength test. The root dogbone arcs reach just
// past 45 deg over a ~0.05 mm strip. Mortise piece on its x face (+x): a vertical hole, no open-ended bridge.
// Wedges flat on their trapezoid (+z), 2 mm walls. The page's "broad face down" would put a 2.5 deg flank on the bed.
STOCK = 20;                // mm rail thickness z, and the mortise member's x and z; every default follows it
WIDTH = 2.0*STOCK;         // mm rail breadth y (page 40)
MEMBER = 3.0*STOCK;        // mm rail length incl. tenon, and the mortise member's length y (page 60)
TENON_T = 0.4*STOCK;       // mm tenon thickness z (page 40 % of stock)
TENON_W = 0.7*WIDTH;       // mm tenon breadth y (page 70 % of breadth)
PROUD = 0.1*STOCK;         // mm tenon past the mortise's far face (page 2)
KERF_D = 0.6*STOCK;        // mm kerf depth from the tenon end (page 12)
WEDGE_TIP = 0.1*STOCK;     // mm wedge thickness y at its tip (page 2)
WEDGE_HEAD = 0.15*STOCK;   // mm wedge thickness y at its head (page 3)
WEDGE_PITCH = 0.7*STOCK;   // mm kerf centre to centre, y (page 14)
CLR = 0.20;                // mm per face: mortise walls, shoulders, kerf flanks (normal) and wedge ends, UNVERIFIED
OPEN = 2.0*STOCK;          // mm rail and wedge travel at POSE 1, each (page slider max 40)
BIT_D = 3.175;             // mm router bit (1/8 in flat end mill, see header)
DOGBONE = true;            // true: dogboned inside corners for the router; false: square, hand-cut
PART = "all";              // tenon | mortise | wedge_a | wedge_b | all | none
POSE = 0;                  // 0 = assembled, fitted faces CLR apart; 1 = rail and wedges drawn apart OPEN each
EPS = 0.01;                // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
// Frame: mortise member's near face at x=0, the tenon running +x through it, rail section centred on y=0, z=0..stock.
// The mortise piece: 20-thick member with a through mortise, four dogbones in the void.
module a1_03_mortise(stock=STOCK, member=MEMBER, tenon_t=TENON_T, tenon_w=TENON_W, clr=CLR, bit_d=BIT_D,
                     dogbone=DOGBONE) {
    my = tenon_w/2 + clr;  mz = tenon_t/2 + clr;  r = bit_d/2;  o = (r - 0.05)/sqrt(2);
    difference() {
        translate([0, -member/2, 0]) cube([stock, member, stock]);
        translate([-EPS, -my, stock/2 - mz]) cube([stock + 2*EPS, 2*my, 2*mz]);
        if (dogbone) for (sy = [-1, 1], sz = [-1, 1])
            translate([-EPS, sy*(my - o), stock/2 + sz*(mz - o)]) rotate([0, 90, 0])
                cylinder(r=r, h=stock + 2*EPS);
    }
}
// The rail with its tenon and two tapered kerfs; shoulders at x=-clr.
module a1_03_tenon(stock=STOCK, width=WIDTH, member=MEMBER, tenon_t=TENON_T, tenon_w=TENON_W, proud=PROUD,
                   kerf_d=KERF_D, tip=WEDGE_TIP, head=WEDGE_HEAD, pitch=WEDGE_PITCH, clr=CLR, bit_d=BIT_D,
                   dogbone=DOGBONE) {
    len = stock + proud;  x0 = len - kerf_d + clr;  x1 = len - clr;  k = (head - tip)/(2*(x1 - x0));
    off = clr*sqrt(1 + k*k);  h = function(x) tip/2 + k*(x - x0);
    xa = x0 - clr;  xb = len + EPS;  z0 = (stock - tenon_t)/2;
    r = bit_d/2;  o = (r - 0.05)/sqrt(2);
    difference() {
        union() {
            translate([len - member, -width/2, 0]) cube([member - len - clr, width, stock]);
            translate([-clr - 1, -tenon_w/2, z0]) cube([len + clr + 1, tenon_w, tenon_t]);
        }
        for (yc = [-pitch/2, pitch/2]) translate([0, 0, z0 - EPS]) linear_extrude(tenon_t + 2*EPS)
            polygon([[xa, yc - h(xa) - off], [xb, yc - h(xb) - off], [xb, yc + h(xb) + off], [xa, yc + h(xa) + off]]);
        if (dogbone) for (sy = [-1, 1])
            translate([-clr + o, sy*(tenon_w/2 + o), -EPS]) cylinder(r=r, h=stock + 2*EPS);
    }
}
// One wedge, tip at x0 and head at x1, centred on y=yc.
module a1_03_wedge(stock=STOCK, tenon_t=TENON_T, proud=PROUD, kerf_d=KERF_D, tip=WEDGE_TIP, head=WEDGE_HEAD,
                   yc=0, clr=CLR) {
    len = stock + proud;  x0 = len - kerf_d + clr;  x1 = len - clr;
    translate([0, 0, (stock - tenon_t)/2 + clr]) linear_extrude(tenon_t - 2*clr)
        polygon([[x0, yc - tip/2], [x1, yc - head/2], [x1, yc + head/2], [x0, yc + tip/2]]);
}

module wedged_through_tenon(stock=STOCK, width=WIDTH, member=MEMBER, tenon_t=TENON_T, tenon_w=TENON_W,
        proud=PROUD, kerf_d=KERF_D, tip=WEDGE_TIP, head=WEDGE_HEAD, pitch=WEDGE_PITCH, clr=CLR, open=OPEN,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    len = stock + proud;  x0 = len - kerf_d + clr;  x1 = len - clr;  k = (head - tip)/(2*(x1 - x0));
    off = clr*sqrt(1 + k*k);  xa = x0 - clr;  r = bit_d/2;  o = (r - 0.05)/sqrt(2);
    kerf_tip = tip + 2*k*(xa - x0) + 2*off;  kerf_end = tip + 2*k*(len - x0) + 2*off;
    cheek_z = (stock - tenon_t)/2 - clr;  end_y = member/2 - tenon_w/2 - clr;
    edge_wall = tenon_w/2 - pitch/2 - kerf_end/2;  mid_wall = pitch - kerf_end;
    shoulder_t = (stock - tenon_t)/2;  shoulder_w = (width - tenon_w)/2;
    d = open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(tenon_t < stock && tenon_w < width && tenon_w + 2*clr < member, "the tenon must be inside its stock");
    assert(min(cheek_z, end_y, shoulder_t, shoulder_w) >= 2, "a mortise cheek or shoulder is under 2 mm");
    assert(min(edge_wall, mid_wall) >= 2, "under 2 mm of tenon beside a kerf");
    assert(x0 - clr > 0 && kerf_d > 2*clr && head >= tip, "kerf must start inside the mortise and taper outward");
    assert(!dogbone || bit_d <= tenon_t + 2*clr, "the bit does not fit the mortise width");
    assert(!dogbone || tenon_w/2 + o + r < width/2, "the root dogbone runs out of the rail");
    assert(open > len + clr, "POSE 1 must draw the tenon clear of the mortise");

    if (PART == "mortise" || PART == "all") a1_03_mortise(stock, member, tenon_t, tenon_w, clr, bit_d, dogbone);
    if (PART == "tenon" || PART == "all") translate([-d, 0, 0])
        a1_03_tenon(stock, width, member, tenon_t, tenon_w, proud, kerf_d, tip, head, pitch, clr, bit_d, dogbone);
    if (PART == "wedge_a" || PART == "all") translate([d, 0, 0])
        a1_03_wedge(stock, tenon_t, proud, kerf_d, tip, head, -pitch/2, clr);
    if (PART == "wedge_b" || PART == "all") translate([d, 0, 0])
        a1_03_wedge(stock, tenon_t, proud, kerf_d, tip, head, pitch/2, clr);

    // Analytic volumes. A dogbone removes 2*seg past the two walls it bites (r^2(pi/2-1) when centred at r/sqrt2);
    // the sliver past the corner itself (< 0.01 mm^2) is left out.
    seg = r*r*acos(o/r)*PI/180 - o*sqrt(r*r - o*o);
    v_mortise = stock*member*stock - stock*(tenon_w + 2*clr)*(tenon_t + 2*clr) - (dogbone ? 4*stock*2*seg : 0);
    v_tenon = width*stock*(member - len - clr) + tenon_w*tenon_t*(len + clr)
        - 2*tenon_t*(len - xa)*(kerf_tip + kerf_end)/2 - (dogbone ? 2*seg*(stock + tenon_t) : 0);
    v_wedge = (tip + head)/2*(x1 - x0)*(tenon_t - 2*clr);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tenon\",\"mortise\",\"wedge_a\",\"wedge_b\"],",
        "\"bear\":[[\"tenon\",\"mortise\"],[\"wedge_a\",\"tenon\"],[\"wedge_b\",\"tenon\"]],",
        "\"moves\":[\"tenon\",\"wedge_a\",\"wedge_b\"],\"stays\":[\"mortise\"],",
        "\"print\":{\"tenon\":\"+x\",\"mortise\":\"+x\",\"wedge_a\":\"+z\",\"wedge_b\":\"+z\"},\"bought\":[],",
        "\"clr\":", clr, ",\"analytic\":{\"tenon\":", v_tenon, ",\"mortise\":", v_mortise,
        ",\"wedge_a\":", v_wedge, ",\"wedge_b\":", v_wedge, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, "x", width, " member=", member, " tenon=", tenon_t, "x", tenon_w,
        "x", len, " mortise=", tenon_t + 2*clr, "x", tenon_w + 2*clr, "x", stock, " engagement=", stock,
        " proud=", proud, " kerf=", kerf_tip, "->", kerf_end, "x", len - xa, " wedge=", tip, "->", head, "x",
        x1 - x0, "x", tenon_t - 2*clr, " wedge_end_gap=", clr, " kerf_normal_offset=", off,
        " cheek_z=", cheek_z, " mortise_end=", end_y, " shoulder_t=", shoulder_t, " shoulder_w=", shoulder_w,
        " kerf_edge_wall=", edge_wall, " kerf_mid_wall=", mid_wall, " travel=", d,
        " dogbone=", dogbone ? 1 : 0, " dogbone_bulge=", dogbone ? r - o : 0, " spread_modelled=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
wedged_through_tenon(EMIT=true);
