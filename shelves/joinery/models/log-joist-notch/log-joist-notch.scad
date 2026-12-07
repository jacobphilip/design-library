// A6-29 log joist on a girder: two round joists hewn flat on top, notched over a squared girder. mm. 2026-10-19.
// Frame (web/model.js): girder along y on z=0, joists along x, girder centred on x=0, z up.
// Load: floor load -z through each joist's flat notch SEAT onto the girder's top face; sliding along x is
// stopped by the notch SHOULDERS either side of the girder. Nothing holds a joist down but its weight.
// The notch is cut from the TOP line T, not from the belly: B is smaller, so its notch is shallower, tops level.
// From web/model.js: stock 20, girder 20x20x60, joist A dia 20, B 17, hew 0.2 dia, 10 above the girder,
// tail 10, span to x=50, centres 30 apart. Every length is that ratio of STOCK, so it scales; CLR does not.
// MEASURED: nothing. CLR 0.20 per face (seat and both shoulders) is UNVERIFIED. Chosen here: LIFT, $fn 48.
// CNC "1": each joist lies on its hewn flat; one setup, zero on the bed (= the top line), a through housing
// cut up to height T-(girder+CLR) across the belly. It is open at both sides, so it has no inside vertical
// corner: DOGBONE has nothing to relieve. The round belly is the tree; the girder is squared stock, uncut.
// No library: cube, cylinder, intersection, difference.
// Print (PETG): girder on any face (+z); each joist on its flat top (-z, upside down), the only flat face
// it has; the belly rises above it at 37 deg off vertical and steeper, no support. Watch B's thin shoulder.
// A printed coupon tests the fit and the level line, not a floor load.
STOCK = 20;          // mm girder square section; every default is a ratio of it (-D STOCK=203 is an 8x8 girder)
GIRD_L = 3*STOCK;    // mm girder length along y (page 60)
DIA_A = STOCK;       // mm joist A diameter (page 1.0 x stock)
DIA_B = 0.85*STOCK;  // mm joist B diameter (page 0.85 x stock)
HEW = 0.2;           // fraction of each diameter hewn off the top (page)
RISE = 0.5*STOCK;    // mm joist depth left over the girder top, top line T = STOCK + RISE (page)
TAIL = 0.5*STOCK;    // mm joist end past the far shoulder (page)
SPAN = 2.5*STOCK;    // mm joist runs from the girder centre to x = SPAN (page)
SP = 1.5*STOCK;      // mm joist centre to centre along y (page)
CLR = 0.20;          // mm clearance per face, seat (z) and both shoulders (x), UNVERIFIED
LIFT = 0.5*STOCK;    // mm the joists rise +z at POSE 1, clear of the girder (chosen)
BIT_D = 6.35;        // mm router bit, 1/4 in
DOGBONE = true;      // no effect: the through housing has no inside vertical corner (see header)
PART = "all";        // girder | joist_a | joist_b | all | none
POSE = 0;            // 0 = seated, faces CLR apart; 1 = both joists lifted LIFT (dropped on from above, reversed)

FN = 48;             // facets on the round belly (page: 48-gon)

// area of a circle of radius r below a chord h in from its edge
function lj_seg(r, h) = h <= 0 ? 0 : h >= 2*r ? PI*r*r
    : r*r*acos((r - h)/r)*PI/180 - (r - h)*sqrt(2*r*h - h*h);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module log_joist_notch(stock=STOCK, gird_l=GIRD_L, dia_a=DIA_A, dia_b=DIA_B, hew=HEW, rise=RISE, tail=TAIL,
        span=SPAN, sp=SP, clr=CLR, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    gw = stock;  gh = stock;  T = gh + rise;  zs = gh + clr;        // top line; notch seat CLR over the girder
    x0 = -gw/2 - clr - tail;  xs = gw/2 + clr;                     // joist end; shoulders at -xs and +xs
    up = lift*POSE;
    // per joist: [r, centre z, belly z, notch depth from belly, seat width, flat width, depth left over seat]
    function lg(d) = let(r = d/2, zc = T - r + hew*d, zb = zc - r)
        [r, zc, zb, zs - zb, 2*sqrt(max(0, r*r - (zs - zc)^2)), 2*sqrt(r*r - (r - hew*d)^2), T - zs];
    A = lg(dia_a);  B = lg(dia_b);
    assert(POSE >= 0 && POSE <= 1);
    assert(dogbone == true || dogbone == false);
    for (J = [A, B]) {
        assert(J[3] >= 1.2, "notch shoulder under three 0.4 mm lines (or no notch: the log misses the girder)");
        assert(J[6] >= 3 && J[4] >= 3, "under 3 mm left over the seat, or the seat under 3 mm wide");
    }
    assert(sp/2 + dia_a/2 <= gird_l/2 && sp/2 + dia_b/2 <= gird_l/2 && sp/2 >= max(dia_a, dia_b)/2 + 1,
        "joists overhang the girder ends or touch each other");
    assert(gw + 2*clr >= bit_d, "bit wider than the notch");

    module joist(J, y) translate([0, y, up]) difference() {
        intersection() {
            translate([x0, 0, J[1]]) rotate([0, 90, 0]) cylinder(r=J[0], h=span - x0, $fn=FN);
            translate([x0 - 1, -J[0] - 1, J[2] - 1]) cube([span - x0 + 2, 2*J[0] + 2, T - J[2] + 1]);
        }
        translate([-xs, -J[0] - 1, J[2] - 1]) cube([2*xs, 2*J[0] + 2, zs - J[2] + 1]);
    }
    if (PART == "girder" || PART == "all") translate([-gw/2, -gird_l/2, 0]) cube([gw, gird_l, gh]);
    if (PART == "joist_a" || PART == "all") joist(A, -sp/2);
    if (PART == "joist_b" || PART == "all") joist(B, sp/2);

    // section below T, less the notch, by hand (true circle; the 48-gon is 0.3 % under)
    function vol(J) = let(r = J[0], d = 2*r, sec = PI*r*r - lj_seg(r, hew*d))
        sec*(span - x0) - lj_seg(r, J[3])*2*xs;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"girder\",\"joist_a\",\"joist_b\"],",
        "\"bear\":[[\"joist_a\",\"girder\"],[\"joist_b\",\"girder\"]],",
        "\"moves\":[\"joist_a\",\"joist_b\"],\"stays\":[\"girder\"],",
        "\"print\":{\"girder\":\"+z\",\"joist_a\":\"-z\",\"joist_b\":\"-z\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"girder\":", gw*gh*gird_l, ",\"joist_a\":", vol(A), ",\"joist_b\":", vol(B), "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " girder=", gw, "x", gh, "x", gird_l, " top_line=", T,
        " seat_z=", zs, " cut_height_from_top=", T - zs, " dia_a=", dia_a, " dia_b=", dia_b,
        " notch_a=", A[3], " notch_b=", B[3], " seat_w_a=", A[4], " seat_w_b=", B[4],
        " flat_w_a=", A[5], " flat_w_b=", B[5], " seat_len=", 2*xs, " shoulder_gap=", clr, " seat_gap=", clr,
        " tops_level=1 tail=", tail, " span=", span, " lift=", up, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
log_joist_notch(EMIT=true);
