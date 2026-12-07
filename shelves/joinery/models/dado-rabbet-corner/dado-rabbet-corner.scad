// A1-10 rabbet/dado/housing, A2-03 through dado: a carcase corner, side + shelf + 8 mm back. mm. 2026-10-20.
// Frame: side's outer face on x=0, inner face +x; front edge y=SIDE_W, rear edge y=0; z up. Proportions are the
// teaching page's (web/model.js), each a fraction of STOCK: side 20x40x70, shelf 20 x 50 out, dado and rabbet 6 deep.
// Load: the shelf's weight bears -z on the dado's lower cheek (z=z0) and some in-plane shear on its upper cheek;
// the rabbet only locates the back (shoulder y=yR, floor x=xR). Neither takes withdrawal: glue or screws do.
// No library: cube() and difference() only. MEASURED: nothing. CLR 0.2 per face is the page's, UNVERIFIED.
// CNC "1", one setup: the side is clamped outer face down and both cuts are routed from its inner face; the
// shelf and back are plain profiles from sheet. Both cuts run through (the dado front to back, the rabbet top to
// bottom), so the pocket outline has no inside vertical corner: DOGBONE has nothing to relieve and changes nothing.
// The floor-to-wall corners are horizontal and a flat-end bit cuts them square.
// Full size: -D STOCK=19.05 is 3/4 in; 23/32 ACX is 18.26, and the loft sizes the dado at 3/4 so it has slack.
// POSE 0 = assembled; 1 = shelf slid +y out the front of the dado, back slid -y out of the rabbet.
// Printing (PETG): side on its outer 40x70 face (+x), so the dado and rabbet are open pockets from above, no
// bridge. Shelf flat (+z). Back on its broad face (+y). Watch elephant's foot on the side's bed face: it is not
// a fitted face, but the shelf and back ends that touch the bed are not fitted either.
STOCK = 20;              // mm side and shelf thickness; every default below is a proportion of it (-D STOCK=19.05 is 3/4 in)
SIDE_W = 2*STOCK;        // mm side depth, front to back (y)
SIDE_H = 3.5*STOCK;      // mm side height (z)
SHELF_T = STOCK;         // mm shelf thickness
SHELF_L = 2.5*STOCK;     // mm shelf length out of the side (x)
SHELF_Z = 1.25*STOCK;    // mm shelf underside above the side's bottom edge
DADO_D = 0.3*STOCK;      // mm dado depth into the side
BACK_T = 0.4*STOCK;      // mm back thickness (8 mm at the default)
BACK_W = 2.4*STOCK;      // mm back width along x
RABB_D = 0.3*STOCK;      // mm rabbet depth into the side
BIT_D = 6.35;            // mm router bit diameter
DOGBONE = true;          // flag; no inside vertical corner exists here (header), so it changes nothing
CLR = 0.20;              // mm clearance per face, UNVERIFIED (the page's 0.20); never scaled with STOCK
TRAVEL = SIDE_W;         // mm shelf and back travel at POSE=1, enough to clear both cuts
PART = "all";            // side | shelf | back | all | none
POSE = 0;                // 0 = assembled, 1 = shelf out the front, back out the rear
EPS = 0.01;              // mm cut overshoot

module dado_rabbet_corner(stock=STOCK, side_w=SIDE_W, side_h=SIDE_H, shelf_t=SHELF_T, shelf_l=SHELF_L,
        shelf_z=SHELF_Z, dado_d=DADO_D, back_t=BACK_T, back_w=BACK_W, rabb_d=RABB_D, bit_d=BIT_D,
        dogbone=DOGBONE, clr=CLR, travel=TRAVEL, PART=PART, POSE=POSE, EMIT=false) {
    T = stock;  W = side_w;  H = side_h;
    dadoH = shelf_t + 2*clr;  yR = back_t + 2*clr;               // the two fitted openings
    z0 = shelf_z - clr;  z1 = shelf_z + shelf_t + clr;           // dado cheeks
    xD = T - dado_d;  xR = T - rabb_d;                           // dado and rabbet floors
    behind = min(xD, xR);  lip = W - yR;  cheek_lo = z0;  cheek_hi = H - z1;
    assert(POSE >= 0 && POSE <= 1);
    assert(behind >= 2 && cheek_lo >= 2 && cheek_hi >= 2 && lip >= 2, "a wall of the side is under 2 mm");
    assert(z1 < H && z0 > 0 && yR < W, "the dado or rabbet leaves the side");
    assert(travel >= W - yR && travel >= yR, "TRAVEL does not clear the cuts");

    module side() difference() {
        cube([T, W, H]);
        translate([xD, -EPS, z0]) cube([dado_d + EPS, W + 2*EPS, dadoH]);
        translate([xR, -EPS, -EPS]) cube([rabb_d + EPS, yR + EPS, H + 2*EPS]);
    }
    module shelf() translate([xD + clr, yR, shelf_z]) cube([shelf_l, W - yR, shelf_t]);
    module back() translate([xR + clr, clr, 0]) cube([back_w, back_t, H]);

    if (PART == "side" || PART == "all") side();
    if (PART == "shelf" || PART == "all") translate([0, travel*POSE, 0]) shelf();
    if (PART == "back" || PART == "all") translate([0, -travel*POSE, 0]) back();

    // Analytic volumes: stock less its cuts, the dado-rabbet crossing counted once.
    v_side = T*W*H - dado_d*W*dadoH - rabb_d*yR*H + min(dado_d, rabb_d)*yR*dadoH;
    v_shelf = shelf_l*(W - yR)*shelf_t;
    v_back = back_w*back_t*H;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"side\",\"shelf\",\"back\"],",
        "\"bear\":[[\"shelf\",\"side\"],[\"back\",\"side\"]],\"moves\":[\"shelf\",\"back\"],\"stays\":[\"side\"],",
        "\"clr\":", clr, ",\"print\":{\"side\":\"+x\",\"shelf\":\"+z\",\"back\":\"+y\"},\"bought\":[],",
        "\"analytic\":{\"side\":", v_side, ",\"shelf\":", v_shelf, ",\"back\":", v_back, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", T, " dado=", dadoH, " for shelf ", shelf_t, " rabbet=", yR, " for back ",
        back_t, " sit_dado=", dado_d - clr, " sit_rabbet=", rabb_d - clr, " behind=", behind,
        " cheeks=", cheek_lo, "/", cheek_hi, " lip=", lip, " shelf_depth=", W - yR, " travel=", travel,
        " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", T, "}"));
}

dado_rabbet_corner(EMIT=true);
