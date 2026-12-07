// A10-60 spaced plank pair spliced, the butts staggered, a splice block across each butt. mm. 2026-10-20.
// Frame (as web/model.js): post axis +z, planks' thickness along x, width along y. Near plank +x of the space,
// butted at z=0; far plank -x, butted at z=STAG. Load: the post's thrust (-z) crosses each butt in bearing on
// the square butt faces and in the unbroken plank beside it; the pins, in double shear through plank, block
// and plank, tie the broken plank to the block and the pair across each butt. No library.
// From web/model.js: 2x8 full-sawn planks, 2 in space, block 2x8 filling the space, 4 spikes a butt at y .3w/.7w,
// z +-.3/.55 of the half block, the near butt's driven from +x, the far butt's from -x; M3 rod as the coupon spike.
// CHOSEN (the grade's "cut short"): block 4 in either way of the butt (page 12, barn 24), stagger 10 in (page 30,
// barn 120), 2 in tail past each block. Block is the space less CLR a face; the butt gap is CLR.
// Bought: 8 pins, Ø3 steel rod (or ISO 2338 3 m6 dowel pins) cut to the pair's thickness, drawn flush, nominal.
// MEASURED: nothing. CLR 0.20 is UNVERIFIED (butt gap, block faces, pin bores). POSE 0 spliced; POSE 1 exploded:
// pins out +-x, near plank's lengths off +x, far plank's off -x, blocks stay.
// CNC "1": every piece a rectangle profile with drilled bores, from one broad face. No inside corner: DOGBONE
// cuts nothing. Print (PETG): all six flat on a broad face (+x), bores vertical, no bridge or overhang. Butts
// cut square: they bear. Layers lie in the plank's face, as the grain does.
STOCK = 12.7;         // mm plank thickness, 2 in full-sawn at 1:4; every size follows it (-D STOCK=50.8 is full size)
INCH = STOCK/2;       // mm per inch at this scale
W = 8*INCH;           // mm plank and block width, y (2x8)
SP = 2*INCH;          // mm space between the planks, x
HALF = 4*INCH;        // mm block either way of its butt (CHOSEN, cut short; 24 in in the barn)
STAG = 10*INCH;       // mm butt to butt (CHOSEN, cut short; 120 in in the barn)
TAIL = 2*INCH;        // mm plank past each block's far end (CHOSEN)
CLR = 0.20;           // mm per face: butt gap, block faces, pin bores, UNVERIFIED
PIN = 3;              // mm pin diameter (page: M3 rod in a printed coupon); bought, does not scale
PULL = 2*STOCK;       // mm plank travel at POSE 1
OUT = 4*STOCK + SP;   // mm pin travel at POSE 1
BIT_D = 6.35;         // mm router bit; outside profiles only
DOGBONE = true;       // no pocket, mortise, slot or notch, so this changes no cut
PART = "all";         // near_foot | near_head | far_foot | far_head | block_lo | block_up | pin1..pin8 | all | none
POSE = 0;             // 0 = spliced and pinned, 1 = exploded
$fn = 32;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module plank_post_splice(stock=STOCK, w=W, sp=SP, half=HALF, stag=STAG, tail=TAIL, clr=CLR, pin=PIN,
        pull=PULL, out=OUT, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    t = stock;  xo = sp/2;  xe = sp/2 + t;          // plank inner and outer faces
    z0 = -half - tail;  z1 = stag + half + tail;    // the coupon's ends
    bore = pin + 2*clr;
    sp4 = function(zb, s) [[0.3*w, zb - 0.55*half, s], [0.7*w, zb - 0.3*half, s],
                           [0.3*w, zb + 0.3*half, s], [0.7*w, zb + 0.55*half, s]];
    pins = concat(sp4(0, 1), sp4(stag, -1));        // [y, z, driven side]
    bt = sp - 2*clr;                                // block thickness
    gap = stag - 2*half;                            // between the blocks
    edge = 0.3*half - bore/2;                       // wood from a bore to its butt
    endd = half - 0.55*half - bore/2;               // wood from a bore to the block's end
    rim = 0.3*w - bore/2;                           // wood from a bore to the plank edge
    assert(POSE >= 0 && POSE <= 1);
    assert(gap >= 2*clr, "the blocks overlap: STAG under two HALFs");
    assert(min(edge, endd, rim) >= 1.2, "a bore leaves under three 0.4 mm lines");
    assert(bt >= 1.2 && tail >= 0);
    assert(bit_d > 0 && (dogbone == true || dogbone == false));
    e = pull*POSE;  po = out*POSE;

    module bores(a, b) for (p = pins) if (p[1] > a && p[1] < b)
        translate([-xe - 1, p[0], p[1]]) rotate([0, 90, 0]) cylinder(d=bore, h=2*xe + 2);
    module piece(x0, x1, za, zb) difference() {
        translate([x0, 0, za]) cube([x1 - x0, w, zb - za]);
        bores(za, zb);
    }
    module near_foot() translate([e, 0, 0]) piece(xo, xe, z0, -clr/2);
    module near_head() translate([e, 0, 0]) piece(xo, xe, clr/2, z1);
    module far_foot() translate([-e, 0, 0]) piece(-xe, -xo, z0, stag - clr/2);
    module far_head() translate([-e, 0, 0]) piece(-xe, -xo, stag + clr/2, z1);
    module block(zb) piece(-xo + clr, xo - clr, zb - half, zb + half);
    module pinp(i) let(p = pins[i]) translate([p[2]*po - xe, p[0], p[1]]) rotate([0, 90, 0]) cylinder(d=pin, h=2*xe);

    if (PART == "near_foot" || PART == "all") near_foot();
    if (PART == "near_head" || PART == "all") near_head();
    if (PART == "far_foot" || PART == "all") far_foot();
    if (PART == "far_head" || PART == "all") far_head();
    if (PART == "block_lo" || PART == "all") block(0);
    if (PART == "block_up" || PART == "all") block(stag);
    for (i = [0:7]) if (PART == str("pin", i + 1) || PART == "all") pinp(i);

    // Analytic volumes: stock less its bores (prism bores, $fn sides).
    ab = 0.5*$fn*(bore/2)^2*sin(360/$fn);
    v = function(th, len, n) th*w*len - n*ab*th;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"near_foot\",\"near_head\",\"far_foot\",\"far_head\",\"block_lo\",\"block_up\",",
        "\"pin1\",\"pin2\",\"pin3\",\"pin4\",\"pin5\",\"pin6\",\"pin7\",\"pin8\"],",
        "\"bear\":[[\"near_foot\",\"near_head\"],[\"far_foot\",\"far_head\"],[\"block_lo\",\"near_foot\"],[\"block_lo\",\"near_head\"],",
        "[\"block_lo\",\"far_foot\"],[\"block_up\",\"far_foot\"],[\"block_up\",\"far_head\"],[\"block_up\",\"near_head\"],",
        "[\"pin1\",\"block_lo\"],[\"pin5\",\"block_up\"]],",
        "\"moves\":[\"near_foot\",\"near_head\",\"far_foot\",\"far_head\",\"pin1\",\"pin2\",\"pin3\",\"pin4\",\"pin5\",\"pin6\",\"pin7\",\"pin8\"],",
        "\"stays\":[\"block_lo\",\"block_up\"],",
        "\"print\":{\"near_foot\":\"+x\",\"near_head\":\"+x\",\"far_foot\":\"+x\",\"far_head\":\"+x\",\"block_lo\":\"+x\",\"block_up\":\"+x\"},",
        "\"bought\":[\"pin1\",\"pin2\",\"pin3\",\"pin4\",\"pin5\",\"pin6\",\"pin7\",\"pin8\"],\"clr\":", clr,
        ",\"analytic\":{\"near_foot\":", v(t, -clr/2 - z0, 2), ",\"near_head\":", v(t, z1 - clr/2, 6),
        ",\"far_foot\":", v(t, stag - clr/2 - z0, 6), ",\"far_head\":", v(t, z1 - stag - clr/2, 2),
        ",\"block_lo\":", v(bt, 2*half, 4), ",\"block_up\":", v(bt, 2*half, 4), "}}"));
    if (EMIT) echo("DERIVED", str("stock=", t, " inch=", stock/2, " w=", w, " space=", sp, " block=", bt, "x", w, "x", 2*half,
        " stagger=", stag, " block_gap=", gap, " length=", z1 - z0, " foot_short=", -z0, " head_long=", z1,
        " butt_gap=", clr, " pin=", pin, " bore=", bore, " pin_len=", 2*xe, " bore_to_butt=", edge,
        " bore_to_block_end=", endd, " bore_to_edge=", rim, " shear_planes_per_butt=", 8, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
plank_post_splice(EMIT=true);
