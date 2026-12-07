// A6-17 sill corner, half-lap with tenon: two square sills halved at a right-angle corner, a stub tongue left
// standing on the lower lap, a blind mortise in the upper lap over it, one peg across both. mm. 2026-10-20.
// Frame: lower sill along +x, upper sill along +y, corner at the origin, sill bottoms on z=0, peg driven +x.
// Load: gravity -z on the sill bottoms (the foundation, not drawn) and the upper lap on the lower lap floor.
// Horizontal shear meets the lap shoulders (x=STOCK+CLR, y=STOCK+CLR) and the tongue cheeks in the mortise; the
// peg, through both mortise cheeks and the tongue, stops the upper sill lifting off. No library: cube/cylinder.
// From web/model.js (2.5 mm/in, 7x7 sills): length 38/7, tongue 3/7 square, 2/7 tall, peg 0.75/7, proud 1.5/7
// of the section, lap at half depth, one CLR on lap, shoulders, tongue cheeks, mortise roof and peg bore.
// CHOSEN, not from the page: the peg is ROUND in a drilled bore (the page's square bore can't be routed or
// drilled), the dogbones, $fn, and the lift distance. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "1", one setup per sill from its lap face: lower sill top up, lap pocket around the tongue (no inside
// vertical corner); upper sill underside up, lap rebate and blind mortise, 4 corners dogboned. 1/8 in bit: a 1/4 in
// bit's bones would remove the 7.9 mortise's walls at coupon size. Peg bore: drilled from x=0, stopped at x=STOCK.
// Print (PETG): lower sill bottom down (+z), tongue up; upper sill top face down (-z), mortise opening up; peg
// standing on its head (+x), thin, so slow it down or add a brim. The tongue root and the 1.2 mm of cheek under
// the bore cross the layers: a fit coupon, not a strength test.
STOCK = 17.5;        // mm square sill section; every default below is a proportion of it (-D STOCK=177.8 is a 7x7)
LEN = 38/7*STOCK;    // mm length of each sill from the outer corner (page 38 in at 7 in)
LAP = STOCK/2;       // mm lower lap floor height = upper lap depth (page: half)
TONGUE = 3/7*STOCK;  // mm tongue side, square in plan, centred on the lap (page 3 in)
TONGUE_H = 2/7*STOCK; // mm tongue standing above the lap floor (page 2 in)
PEG = 0.75/7*STOCK;  // mm peg diameter (page 0.75 in square peg; round here, see header)
PROUD = 1.5/7*STOCK; // mm peg left proud of the outer face (page 1.5 in)
CLR = 0.20;          // mm per face, UNVERIFIED; never scales
PULL = STOCK + PROUD; // mm peg withdrawal (page travel)
LIFT = 2*STOCK;      // mm upper sill lift once the peg is out (page explode)
BIT_D = 3.175;       // mm router bit (1/8 in; see header)
DOGBONE = true;      // true: dogbone the mortise's four inside corners; false: square, hand-cut
PART = "all";        // lower | upper | peg | all | none
POSE = 0;            // 0 = assembled and pegged; 0..0.5 the peg withdraws -x; 0.5..1 the upper sill lifts +z
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module sill_corner_lap(stock=STOCK, len=LEN, lap=LAP, tongue=TONGUE, tongue_h=TONGUE_H, peg=PEG, proud=PROUD,
        clr=CLR, pull=PULL, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    w = stock;  h = lap;  t = tongue;  d = tongue_h;  c = clr;
    a = (w - t)/2;  b = (w + t)/2;     // tongue faces, x and y
    zp = h + d/2;                      // peg axis height, y = w/2
    bore = peg + 2*c;                  // drilled bore diameter
    roof = h + d + c;                  // mortise roof
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);  // dogbone centre: in the mortise, on the bisector, edge 0.05 past the corner
    bite = r - k;                      // how far a dogbone reaches into a mortise wall
    wall = a - c;                      // mortise wall, each side
    cheek_under = zp - bore/2 - (h + c);   // upper sill under the bore
    relish = h + d - (zp + bore/2);    // tongue above the bore
    peg_x = -pull*min(1, 2*POSE);
    up = lift*max(0, 2*POSE - 1);
    assert(POSE >= 0 && POSE <= 1);
    assert(h > 0 && h + d + c < w && t > 0 && t < w, "lap and tongue must leave wood");
    assert(min(h, w - roof, wall - (dogbone ? bite : 0)) >= 1.2, "a wall is under three 0.4 mm lines");
    assert(min(cheek_under, relish) >= 0.8, "under two 0.4 mm lines around the peg bore");
    assert(!dogbone || t + 2*c > bit_d, "the bit does not fit the mortise");
    assert(lift > d + c && pull > w + proud - EPS, "the exploded pose does not clear");

    module lower() difference() {
        cube([len, w, w]);
        difference() {                 // the lap pocket, leaving the tongue
            translate([-EPS, -EPS, h]) cube([w + c + EPS, w + 2*EPS, w - h + EPS]);
            translate([a, a, h - 1]) cube([t, t, d + 1]);
        }
        translate([a - 1, w/2, zp]) rotate([0, 90, 0]) cylinder(d=bore, h=t + 2, $fn=24);
    }
    module upper() translate([0, 0, up]) difference() {
        cube([w, len, w]);
        translate([-EPS, -EPS, -EPS]) cube([w + 2*EPS, w + c + EPS, h + c + EPS]);
        translate([a - c, a - c, h]) cube([t + 2*c, t + 2*c, roof - h]);
        if (dogbone) for (i = [0, 1], j = [0, 1])
            translate([i ? b + c - k : a - c + k, j ? b + c - k : a - c + k, h]) cylinder(r=r, h=roof - h);
        translate([-EPS, w/2, zp]) rotate([0, 90, 0]) cylinder(d=bore, h=w + 2*EPS, $fn=24);
    }
    module pegp() translate([peg_x - proud, w/2, zp]) rotate([0, 90, 0]) cylinder(d=peg, h=w + proud, $fn=24);

    if (PART == "lower" || PART == "all") lower();
    if (PART == "upper" || PART == "all") upper();
    if (PART == "peg" || PART == "all") pegp();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"lower\",\"upper\",\"peg\"],",
        "\"bear\":[[\"upper\",\"lower\"],[\"peg\",\"upper\"],[\"peg\",\"lower\"]],",
        "\"moves\":[\"upper\",\"peg\"],\"stays\":[\"lower\"],",
        "\"print\":{\"lower\":\"+z\",\"upper\":\"-z\",\"peg\":\"+x\"},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("stock=", w, " len=", len, " lap=", h, " tongue=", t, "x", t, "x", d,
        " mortise=", t + 2*c, "x", t + 2*c, "x", d + c, " mortise_wall=", wall, " roof=", w - roof,
        " peg=", peg, " bore=", bore, " peg_z=", zp, " peg_len=", w + proud, " cheek_under_bore=", cheek_under,
        " tongue_over_bore=", relish, " pull=", -peg_x, " of ", pull, " lift=", up, " of ", lift,
        " dogbone_corners=", dogbone ? 4 : 0, " dogbone_bite=", dogbone ? bite : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", w, "}"));
}
sill_corner_lap(EMIT=true);
