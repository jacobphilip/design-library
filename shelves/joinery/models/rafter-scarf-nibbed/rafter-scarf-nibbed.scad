// A6-46 halved and nibbed rafter scarf, two pins: two rafter lengths halved over a lap, a nib on each half hooked in
// a notch in the other, two pins down through the lap. Drawn level along x (in the roof it lies at the pitch). mm.
// Load: bending crosses the lap on the halves' faces (z = HALF, one CLR apart); pull along x bears on the nibs' hook
// faces (x = NIB_L + CLR on the upper, x = LAP - NIB_L on the lower, each one CLR off its notch wall) and the pins.
// From web/model.js: rafter 12 x 24, lap 64, nibs 5 long x 3 high, pins 4 square at a third and two thirds of the
// lap, 3 proud each face, one CLR at every face. All follow STOCK; CLR does not. No library: cube/cylinder only.
// CHOSEN, not from the page: TAIL (each length runs 24 past the lap, so a part is 88 long); the bores are DRILLED
// round, clearing the square pin's corners by CLR (the sheet draws round pins; a square bore can't be routed).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "1": each length one setup on its narrow face: the lower top up, the upper soffit up; the lap's steps are
// pockets open on both sides, then the two bores are drilled. No vertical inside corner, so nothing to dogbone.
// 1/8 in bit: the nib notch, NIB_L + 2 CLR = 5.4 wide at STOCK 12, is narrower than a 1/4 in bit.
// Print (PETG): lower as drawn (+z), soffit down; upper upside down (-z), top face down: the bores stand round and
// vertical (on a side, their crowns hang ~10 mm ledges). The nib roots lie across the layers, so this is a fit
// coupon, not a load test. Pins lying flat (+x). Assemble: lower, upper dropped onto it, pins down.
STOCK = 12;               // mm rafter thickness, y (page 12; -D STOCK=50.8 is a 2 in rafter, 4 in deep)
DEPTH = 2*STOCK;          // mm rafter depth, z (page 24)
LAP = 64/12*STOCK;        // mm lap length along x (page 64)
NIB_L = 5/12*STOCK;       // mm nib length along x (page 5)
NIB_H = 3/12*STOCK;       // mm nib height above or below the lap plane (page 3)
PIN = 4/12*STOCK;         // mm square pin side (page 4)
PROUD = 3/12*STOCK;       // mm pin standing past each face (page 3)
TAIL = 2*STOCK;           // mm each length's full section past the lap (CHOSEN, page draws 90)
CLR = 0.20;               // mm per face: lap, nibs, ends and bore to pin corner, UNVERIFIED
BIT_D = 3.175;            // mm router bit (1/8 in; see the header)
DOGBONE = true;           // no vertical inside corner in this joint: nothing to relieve either way
PART = "all";             // lower | upper | pin_a | pin_b | all | none
POSE = 0;                 // 0 = assembled; to 0.5 the pins lift out, to 1 the upper lifts off (page explode)
EPS = 0.01;               // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module rafter_scarf_nibbed(stock=STOCK, depth=DEPTH, lap=LAP, nib_l=NIB_L, nib_h=NIB_H, pin=PIN, proud=PROUD,
        tail=TAIL, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  h = depth/2;  L = lap;  nb = nib_l;  nd = nib_h;  y0 = -stock/2;
    xp = [L/3, 2*L/3];                        // pin centres (page)
    bore_r = pin/sqrt(2) + c;                 // drilled bore: the pin's half diagonal plus CLR
    pin_len = depth + 2*proud;
    notch = nb + 2*c;                         // each notch's width along x
    up_lift = 1.8*depth;  pin_lift = 3.4*depth; // page explode distances
    pz = pin_lift*min(1, 2*POSE);  uz = up_lift*max(0, 2*POSE - 1);
    assert(POSE >= 0 && POSE <= 1);
    assert(nd < h - 4 && 3*nb < L, "nib too high or too long for the lap (page check)");
    assert(h - nd - c >= 1.2 && depth - (h + nd + c) >= 1.2, "wood under a notch is under three 0.4 mm lines");
    assert(xp[0] - bore_r - notch >= 1.2 && L - nb - c - (xp[1] + bore_r) >= 1.2, "a bore breaks into a nib step");
    assert(stock - 2*bore_r >= 2.4, "bore leaves under three lines each side");
    assert(up_lift > 2*nd + c && pin_lift > up_lift + depth + proud, "explode does not clear");

    module bores() for (x = xp) translate([x, 0, -EPS]) cylinder(r=bore_r, h=depth + 2*EPS);
    module lower() difference() {
        union() {
            translate([-tail, y0, 0]) cube([tail, stock, depth]);
            translate([0, y0, 0]) cube([notch, stock, h - nd - c]);          // notch floor under the upper's nib
            translate([notch, y0, 0]) cube([L - nb - notch, stock, h - c/2]); // the lower half
            translate([L - nb, y0, 0]) cube([nb, stock, h + nd]);             // the lower's nib
        }
        bores();
    }
    module upper() translate([0, 0, uz]) difference() {
        union() {
            translate([c, y0, h - nd]) cube([nb, stock, depth - (h - nd)]);              // the upper's nib
            translate([nb + c, y0, h + c/2]) cube([L - 2*nb - 2*c, stock, depth - (h + c/2)]); // the upper half
            translate([L - nb - c, y0, h + nd + c]) cube([notch, stock, depth - (h + nd + c)]); // over the lower's nib
            translate([L + c, y0, 0]) cube([tail, stock, depth]);
        }
        bores();
    }
    module pinp(k) translate([xp[k] - pin/2, -pin/2, -proud + pz]) cube([pin, pin, pin_len]);

    if (PART == "lower" || PART == "all") lower();
    if (PART == "upper" || PART == "all") upper();
    if (PART == "pin_a" || PART == "all") pinp(0);
    if (PART == "pin_b" || PART == "all") pinp(1);

    // Analytic volumes: side profile x stock, less two faceted bores ($fn-gon area) through each half.
    n = $fn;  a_bore = n/2*bore_r*bore_r*sin(360/n);
    v_lower = stock*(tail*depth + notch*(h - nd - c) + (L - nb - notch)*(h - c/2) + nb*(h + nd)) - 2*a_bore*(h - c/2);
    v_upper = stock*(nb*(depth - h + nd) + (L - 2*nb - 2*c)*(depth - h - c/2) + notch*(depth - h - nd - c)
        + tail*depth) - 2*a_bore*(depth - h - c/2);
    v_pin = pin*pin*pin_len;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"lower\",\"upper\",\"pin_a\",\"pin_b\"],",
        "\"bear\":[[\"upper\",\"lower\"],[\"pin_a\",\"lower\"],[\"pin_a\",\"upper\"],[\"pin_b\",\"lower\"],[\"pin_b\",\"upper\"]],",
        "\"moves\":[\"upper\",\"pin_a\",\"pin_b\"],\"stays\":[\"lower\"],",
        "\"print\":{\"lower\":\"+z\",\"upper\":\"-z\",\"pin_a\":\"+x\",\"pin_b\":\"+x\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"lower\":", v_lower, ",\"upper\":", v_upper, ",\"pin_a\":", v_pin, ",\"pin_b\":", v_pin, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " depth=", depth, " lap=", L, " nib=", nb, "x", nd,
        " notch=", notch, "x", nd + c, " hook_engagement=", nd - c/2, " lap_gap=", c, " pins_at=", xp,
        " pin=", pin, "x", pin_len, " bore_d=", 2*bore_r, " part_len=", L + tail, " assembled_len=", 2*tail + L + c,
        " pin_lift=", pz, " of ", pin_lift, " upper_lift=", uz, " of ", up_lift,
        " notch_routes_with_bit=", notch >= bit_d, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
rafter_scarf_nibbed(EMIT=true);
