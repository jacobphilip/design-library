// A4-21 fox-wedged trenail: ship plank to frame, a kerfed hardwood dowel spread by a wedge. mm. 2026-10-20.
// Joint frame: exterior face z=0 (plank below, frame above), trenail axis +z, kerf across x, wedge driven -z.
// Load: shear across the shank at the plank/frame seam; an outward pull (-z) is stopped by the spread point
// bearing on the frame's inner face (z=H) at the bore rim. The flush head carries nothing.
// No library: cube/cylinder/polygon only. Proportions are the teaching page's (web/model.js), scaled by STOCK.
// BOUGHT: the trenail is a hardwood dowel rod, 10 mm nominal, kerfed by saw and spread by the printed wedge;
// it is drawn as the spread state (round shank, two sheared half-tips). It does not seat face on face (the
// bore has CLR), so it is drawn at nominal, not DRAW_CLR under. A printed pin won't spread, so none is offered.
// MEASURED: nothing. CLR 0.2 per face is UNVERIFIED, and bought dowels run oversize: measure yours, set D.
// CHOSEN (not on the page): wedge as wide as the dowel (WEDGE_W = D); kerf only in the proud tip.
// CNC "1": plank and frame are flat stock, each bore drilled or interpolated from one face. A round bore has
// no inside corner, so DOGBONE changes nothing here; the bore must be at least BIT_D to interpolate.
// Printing (PETG): plank and frame broad face down (+z), bores vertical; wedge on a broad side (+y, the -y
// face on the bed). Drive the dowel, saw the kerf to depth TIP, then press the wedge in: no hammer on PETG.
// POSE 0 = assembled and wedged; 1 = wedge out +z, trenail pulled inward +z, the only way it leaves.
STOCK = 10;          // mm trenail diameter; every default follows it (-D STOCK=25.4 is a 1 in ship trenail)
D = STOCK;           // mm bought dowel diameter, nominal
PLANK_L = 7*STOCK;   // mm plank along x
PLANK_W = 3*STOCK;   // mm plank along y
PLANK_T = 0.4*STOCK; // mm plank thickness
FRAME_W = 2*STOCK;   // mm frame (rib) along x
FRAME_L = 6*STOCK;   // mm frame along y
FRAME_H = 2*STOCK;   // mm frame thickness
TIP = 0.8*STOCK;     // mm spread point proud of the frame (kerf depth)
KERF = 0.25*STOCK;   // mm kerf width at the root once opened
SPREAD = 0.2*STOCK;  // mm outward spread of each prong at the top
WEDGE_W = D;         // mm wedge width along y (chosen)
CLR = 0.20;          // mm clearance per face: bore radial, plank/frame seam, wedge faces (UNVERIFIED)
BIT_D = 6.35;        // mm router bit
DOGBONE = true;      // no inside corners in this joint: kept for the shelf's convention, changes nothing
PULL = 3.5*STOCK;    // mm trenail travel at POSE=1 (the wedge travels twice this)
PART = "all";        // plank | frame | wedge | dowel (bought, view only) | all | none
POSE = 0;            // 0 = assembled and wedged, 1 = pulled inward PULL
EPS = 0.01;          // mm cut overshoot
$fn = 64;

// Composition API: explicit arguments; every derived value is local.
module a4_21_bore(d=D, h=100, clr=CLR) translate([0, 0, -EPS]) cylinder(r=d/2 + clr, h=h + 2*EPS);
module a4_21_dowel(d=D, h=24.2, tip=TIP, kerf=KERF, spread=SPREAD) {
    // Round shank z 0..h, then two half-tips beyond the kerf, each sheared outward by spread over tip.
    r = d/2;  a = kerf/2;  s = spread/tip;
    cylinder(r=r, h=h);
    for (m = [1, -1]) multmatrix([[1, 0, m*s, -m*s*h], [0, 1, 0, 0], [0, 0, 1, 0]])
        intersection() {
            translate([0, 0, h - EPS]) cylinder(r=r, h=tip + EPS);
            translate([m > 0 ? a : -r - 1, -r - 1, h - 2*EPS]) cube([r + 1 - a, d + 2, tip + 3*EPS]);
        }
}
module a4_21_wedge(h=24.2, tip=TIP, kerf=KERF, spread=SPREAD, w=WEDGE_W, clr=CLR) {
    // Trapezoid in xz, faces parallel to the prongs' inner faces and CLR off them along the normal.
    s = spread/tip;  g = clr*sqrt(1 + s*s);  lo = kerf/2 + s*clr - g;  hi = kerf/2 + spread - g;
    rotate([90, 0, 0]) linear_extrude(w, center=true)
        polygon([[-lo, h + clr], [lo, h + clr], [hi, h + tip], [-hi, h + tip]]);
}

module trenail(d=D, plank_l=PLANK_L, plank_w=PLANK_W, plank_t=PLANK_T, frame_w=FRAME_W, frame_l=FRAME_L,
        frame_h=FRAME_H, tip=TIP, kerf=KERF, spread=SPREAD, wedge_w=WEDGE_W, clr=CLR, bit_d=BIT_D,
        stock=STOCK, pull=PULL, PART=PART, POSE=POSE, EMIT=false) {
    r = d/2;  bore = r + clr;  H = plank_t + clr + frame_h;  a = kerf/2;  s = spread/tip;
    g = clr*sqrt(1 + s*s);  lo = a + s*clr - g;  hi = a + spread - g;
    reach = sqrt(r*r - a*a);  lock = 2*(r + spread) - 2*bore;  ligament = frame_w/2 - bore;
    assert(POSE >= 0 && POSE <= 1);
    assert(lock > 0, "spread point no wider than the bore: nothing stops withdrawal");
    assert(lo > 0, "wedge tip vanishes: widen KERF or cut CLR");
    assert(ligament >= 2, "frame bore ligament under 2 mm");
    assert(2*bore >= bit_d, "bore smaller than the router bit");
    assert(reach - a >= 2, "prong wall under 2 mm");

    if (PART == "plank" || PART == "all") difference() {
        translate([-plank_l/2, -plank_w/2, 0]) cube([plank_l, plank_w, plank_t]);
        a4_21_bore(d, plank_t, clr);
    }
    if (PART == "frame" || PART == "all") translate([0, 0, plank_t + clr]) difference() {
        translate([-frame_w/2, -frame_l/2, 0]) cube([frame_w, frame_l, frame_h]);
        a4_21_bore(d, frame_h, clr);
    }
    if (PART == "dowel" || PART == "all") translate([0, 0, pull*POSE])
        color("burlywood") a4_21_dowel(d, H, tip, kerf, spread);
    if (PART == "wedge" || PART == "all") translate([0, 0, 2*pull*POSE]) a4_21_wedge(H, tip, kerf, spread, wedge_w, clr);

    // Analytic volumes (true circles; the 64-gon is 0.16 % under).
    seg = r*r*acos(a/r)*PI/180 - a*reach;
    v_plank = plank_l*plank_w*plank_t - PI*bore*bore*plank_t;
    v_frame = frame_w*frame_l*frame_h - PI*bore*bore*frame_h;
    v_wedge = (lo + hi)*(tip - clr)*wedge_w;
    v_dowel = PI*r*r*H + 2*seg*tip;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plank\",\"frame\",\"dowel\",\"wedge\"],",
        "\"bear\":[[\"plank\",\"frame\"],[\"dowel\",\"plank\"],[\"dowel\",\"frame\"],[\"wedge\",\"dowel\"]],",
        "\"moves\":[\"dowel\",\"wedge\"],\"stays\":[\"plank\",\"frame\"],",
        "\"print\":{\"plank\":\"+z\",\"frame\":\"+z\",\"wedge\":\"+y\"},\"bought\":[\"dowel\"],\"clr\":", clr, ",",
        "\"analytic\":{\"plank\":", v_plank, ",\"frame\":", v_frame, ",\"dowel\":", v_dowel, ",\"wedge\":", v_wedge, "}}"));
    if (EMIT) echo("DERIVED", str("dowel_d=", d, " bore_d=", 2*bore, " stack_H=", H, " tip=", tip,
        " spread_span=", 2*(r + spread), " lock_over_bore=", lock, " wedge_tip_w=", 2*lo, " wedge_top_w=", 2*hi,
        " wedge_gap_normal=", clr, " prong_wall=", reach - a, " frame_ligament=", ligament,
        " plank_bearing_mm2=", d*plank_t, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
trenail(EMIT=true);
