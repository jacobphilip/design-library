// A4-25 Andreaskreuz / andreaskors: one-piece square frame and two half-lapped braces.
// Load: in-plane racking both ways; brace ends bear on frame inner faces in compression.
// Crossing load passes between A's lap floor and B's lap ceiling; no tension or Z lock.
// Source: web/model.js: 80 mm outer, 8 mm members/braces, 12 mm thick, square-ended braces.
// MEASURED: nothing. Assumed: PETG fit; chosen CLR at ends and lap floor as well as cheeks.
// Chosen STOCK=12 scales all source proportions; STOCK=18 gives a 120 mm frame (18 mm ply).
// CLR and router bit never scale. No library: plain extrusions, boxes and circular reliefs.
// CNC: one face setup per piece, outline/through opening and top-facing half-lap pocket;
// turn brace B over for machining (its pocket faces -Z in the assembled model).
// Frame opening dogbones: centred in the cut-away on each bisector, 0.05 mm past the corner.
// Brace laps are open both sides (no inside vertical corner), so they are plain square dados.
// POSE 0 assembled with clearance; 1 unstacks A downward and B upward, frame stays whole.
// Print PETG: frame +Z, A +Z, B -Z (flip B); broad flat face down, notch up, no supports.
// Watch elephant foot at fits and short-grain/layer weakness beside the lap; fit/strength UNVERIFIED.
STOCK = 12;          // mm thickness; source coupon 12, 18 mm ply gives 120 mm outer
CLR = 0.20;          // mm clearance per face, UNVERIFIED; absolute at every scale
BIT_D = 6.35;        // mm router cutter diameter, unscaled
DOGBONE = true;      // boolean; false for square-cornered hand-cut version
PART = "all";        // frame | brace_a | brace_b | all | none
POSE = 0;            // fraction 0..1, assembled to braces separated along Z

module andreaskreuz(stock=STOCK, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
                   PART=PART, POSE=POSE, EMIT=false) {
    outer = stock*80/12;
    mw = stock*8/12;
    bw = mw;
    ih = outer/2-mw;
    // Square-ended rotated rectangle: furthest XY vertex sits CLR from frame inner face.
    a = ih-clr-bw/(2*sqrt(2));
    len = 2*a*sqrt(2);
    notch = bw+2*clr;
    remain = (stock-clr)/2;
    r = bit_d/2;
    inset = (r-0.05)/sqrt(2);
    travel = stock*2;
    eps = 0.01;
    assert(stock > clr && clr >= 0 && POSE >= 0 && POSE <= 1);
    assert(bit_d > 0.1 && 2*ih > 2*bit_d, "cutter relief does not fit the frame opening");
    assert(remain >= 3 && len/2-notch/2 > bit_d,
           "insufficient lap cheek or brace horn");
    assert(!dogbone || mw > r-inset, "frame relief breaks through the outer frame");
    assert(PART == "all" || PART == "none" || PART == "frame" ||
           PART == "brace_a" || PART == "brace_b");

    // Full rectangular cut plus dogbones at four corners. Circle centres are INSIDE
    // the removed rectangle, not the stock; the circles extend only their tips past corners.
    module relieved_cut(x, y, depth) union() {
        translate([-x/2, -y/2, 0]) cube([x, y, depth]);
        if (dogbone) for (sx=[-1,1], sy=[-1,1])
            translate([sx*(x/2-inset), sy*(y/2-inset), 0])
                cylinder(r=r, h=depth, $fn=64);
    }
    module frame() difference() {
        translate([-outer/2, -outer/2, 0]) cube([outer, outer, stock]);
        translate([0,0,-eps]) relieved_cut(2*ih, 2*ih, stock+2*eps);
    }
    // Each notch is open at both sides: a dado with no inside vertical corner, so no dogbone.
    // Construct A and B independently so their mating lap faces have an absolute CLR gap.
    module brace(bottom_notch=false) difference() {
        translate([-len/2,-bw/2,0]) cube([len,bw,stock]);
        translate([-notch/2, -bw/2-eps, bottom_notch ? -eps : remain])
            cube([notch, bw+2*eps, stock-remain+eps]);
    }
    if (PART == "frame" || PART == "all") frame();
    if (PART == "brace_a" || PART == "all")
        translate([0,0,-travel*POSE]) rotate([0,0,45]) brace();
    if (PART == "brace_b" || PART == "all")
        translate([0,0,travel*POSE]) rotate([0,0,-45]) brace(true);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"frame\",\"brace_a\",\"brace_b\"],\"bear\":[[\"frame\",\"brace_a\"],[\"frame\",\"brace_b\"],[\"brace_a\",\"brace_b\"]],\"moves\":[\"brace_a\",\"brace_b\"],\"stays\":[\"frame\"],\"clr\":",clr,",\"print\":{\"frame\":\"+z\",\"brace_a\":\"+z\",\"brace_b\":\"-z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("outer=",outer," opening=",2*ih," member_width=",mw,
        " brace_width=",bw," brace_length=",len," end_centre_xy=",a," notch_length=",notch,
        " lap_remaining=",remain," pocket_depth=",stock-remain," lap_floor_gap=",clr,
        " end_face_gap=",clr," cheek_gap=",clr," crossing_area_nominal=",bw*bw,
        " separation_each=",travel*POSE," dogbone=",dogbone," fit_verified=0 strength_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
andreaskreuz(EMIT=true);
