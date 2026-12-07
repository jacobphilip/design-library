// A5-26 zip-tie saddle. mm. 2026-10-19.
// Load −z: the 8 mm cable on the two 45° V faces. Uplift +z: the tie's overhead strap. Tie tension
// bears on the base underside. Slot walls locate the tie in x; rear bridges close the slots at −y.
// No library: cube(), polygon() and polyhedron(). Proportions are web/model.js derive() and pieces(), 2026-09-17.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (slot, underside, V normal, overhead strap).
// Bought tie: the page's preformed nylon loop (strap 6×2, head 6×4, tail 8). The page names no
// catalogue type and draws no ratchet teeth, so none are added. POSE 0 seats that loop; POSE 1
// slides it +y by BASE_Y+TIE_W, the page's open max. The cable is the page's Ø8 stand-in.
// Strap corners the page only butts are overlapped by EPS so the tie is one solid; those lips are the only added material.
// Print PETG, saddle base-down (+z). Watch elephant foot in both slot mouths. Tie and cable are not printed.
BASE_X = 40;       // mm base length along x
BASE_Y = 28;       // mm base length along y
BASE_T = 6;        // mm base thickness
BRIDGE = 4;        // mm rear bridge along y, closing each slot at −y
CRADLE = 8;        // mm V run and rise (45°)
CRADLE_Y = 16;     // mm cradle length along y, centred
CABLE_D = 8;       // mm cable diameter
CABLE_L = 60;      // mm cable stand-in length along y
SLOT_X = 10;       // mm slot centre from the midplane
TIE_T = 2;         // mm strap thickness
TIE_W = 6;         // mm strap width along y
HEAD_W = 6;        // mm tie head along x, outside the strap
HEAD_H = 4;        // mm tie head height
TAIL = 8;          // mm tail above the overhead strap's underside
CLR = 0.20;        // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;   // mm bought seated-face inset; not applied — the page's fit is CLR, not a coincident seat
EPS = 0.01;        // mm overlap where the page butts two solids into one
FN = 48;           // cable facets, the page's 48-gon
PART = "all";      // saddle | tie | cable | all | none
POSE = 0;          // 0 seated and working; 1 tie slid +y out of the open mouths

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module zip_tie_saddle(base_x=BASE_X, base_y=BASE_Y, base_t=BASE_T, bridge=BRIDGE, cradle=CRADLE,
        cradle_y=CRADLE_Y, cable_d=CABLE_D, cable_l=CABLE_L, slot_x=SLOT_X, tie_t=TIE_T, tie_w=TIE_W,
        head_w=HEAD_W, head_h=HEAD_H, tail=TAIL, clr=CLR, draw_clr=DRAW_CLR, eps=EPS, fn=FN,
        PART=PART, POSE=POSE, EMIT=false) {
    r = cable_d/2;
    zc = base_t + (r + clr)*sqrt(2);                 // cable axis: 45° tangency, CLR off each V face
    top = zc + r + clr;                              // underside of the overhead strap
    half = tie_t/2 + clr;                            // half the slot
    inner = slot_x - half;
    outer = slot_x + half;
    side = base_x/2 - outer;                         // ligament outside each slot
    bottom = -clr - tie_t;                           // underside of the strap, under the base
    x0 = -slot_x - tie_t/2;                          // outer face of the −x strap
    x1 = slot_x - tie_t/2;                           // inner face of the +x strap
    travel = base_y + tie_w;                         // page open max, and its explode along +y
    slide = travel*POSE;
    normal = (zc - base_t)/sqrt(2) - r;
    assert(POSE >= 0 && POSE <= 1);
    assert(side >= 2, "base side ligament under 2 mm");
    assert(bridge >= 2, "rear bridge under 2 mm");
    assert(inner >= cradle, "V wider than the land between the slots");
    assert(cradle >= 2, "cradle shorter than the V's tie into the base");
    assert(slot_x - tie_t/2 > r + clr, "strap crosses the cable");
    assert(cable_l > cradle_y, "cable shorter than the cradle");
    assert(abs(normal - clr) < 1e-6, "V normal gap is not CLR");

    module saddle() {
        difference() {
            translate([-base_x/2, -base_y/2, 0]) cube([base_x, base_y, base_t]);
            for (s = [-1, 1])
                translate([s*slot_x - half, -base_y/2 + bridge, -eps])
                    cube([2*half, base_y - bridge + eps, base_t + 2*eps]);
        }
        for (s = [-1, 1]) {
            translate([0, cradle_y/2, 0]) rotate([90, 0, 0]) linear_extrude(cradle_y) {
                if (s < 0) polygon([[-cradle, base_t], [0, base_t], [-cradle, base_t + cradle]]);
                else polygon([[0, base_t], [cradle, base_t], [cradle, base_t + cradle]]);
            }
            // Inside both the prism and the base, so the union is one solid and the 45° face stays put.
            translate([s < 0 ? -cradle : cradle - 1, -cradle_y/2, base_t - eps])
                cube([1, cradle_y, 0.5 + eps]);
        }
    }
    module tie() translate([0, slide, 0]) union() {
        translate([x0, -tie_w/2, bottom]) cube([2*slot_x + tie_t, tie_w, tie_t]);
        translate([x0, -tie_w/2, -clr - eps]) cube([tie_t, tie_w, top + clr + 2*eps]);
        translate([x1, -tie_w/2, -clr - eps]) cube([tie_t, tie_w, top + tail + clr + eps]);
        translate([x0 + tie_t - eps, -tie_w/2, top]) cube([2*slot_x - tie_t + 2*eps, tie_w, tie_t]);
        translate([slot_x + tie_t/2 - eps, -(tie_w + tie_t)/2, top - head_h/2])
            cube([head_w + eps, tie_w + tie_t, head_h]);
    }
    // The page's 48-gon. Extra rings lie on that same prism so a vertex sits on each 45° normal
    // and on the crown, inside the cradle's length — a two-ring cylinder's samples miss the V.
    module cable() {
        n = fn;
        ys = [-cable_l/2, -cradle_y/2, 0, cradle_y/2, cable_l/2];
        pts = [for (yi = [0:len(ys) - 1], i = [0:n - 1])
            [r*cos(i*360/n), ys[yi], zc + r*sin(i*360/n)]];
        sides = [for (yi = [0:len(ys) - 2], i = [0:n - 1])
            let (a = yi*n + i, b = yi*n + (i + 1)%n, c = (yi + 1)*n + (i + 1)%n, d = (yi + 1)*n + i)
            each [[a, b, c], [a, c, d]]];
        cap0 = [for (i = [0:n - 1]) n - 1 - i];
        cap1 = [for (i = [0:n - 1]) (len(ys) - 1)*n + i];
        polyhedron(points=pts, faces=concat(sides, [cap0, cap1]), convexity=4);
    }
    if (PART == "saddle" || PART == "all") saddle();
    if (PART == "tie" || PART == "all") tie();
    if (PART == "cable" || PART == "all") cable();

    v_saddle = base_x*base_y*base_t - 2*(tie_t + 2*clr)*(base_y - bridge)*base_t + cradle*cradle*cradle_y;
    // Page's five boxes, plus the EPS lips that join them: the top-left corner and the head's side ears.
    v_tie = (2*slot_x + tie_t)*tie_w*tie_t + tie_t*tie_w*(top + clr) + tie_t*tie_w*(top + clr + tail)
        + (2*slot_x - tie_t)*tie_w*tie_t + head_w*(tie_w + tie_t)*head_h
        + tie_w*eps*(2*tie_t - eps) + eps*tie_t*head_h;
    v_cable = cable_l*(fn/2)*r*r*sin(360/fn);
    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"saddle\",\"tie\",\"cable\"],",
        "\"bear\":[[\"cable\",\"saddle\"],[\"tie\",\"cable\"],[\"tie\",\"saddle\"]],",
        "\"moves\":[\"tie\"],\"stays\":[\"saddle\",\"cable\"],",
        "\"print\":{\"saddle\":\"+z\"},\"bought\":[\"tie\",\"cable\"],\"clr\":", clr,
        ",\"analytic\":{\"saddle\":", v_saddle, ",\"tie\":", v_tie, ",\"cable\":", v_cable, "}}"));
    if (EMIT) echo("DERIVED", str("slot_w=", 2*half, " strap=", tie_t, " fit_per_face=", clr,
        " normal=", normal, " overhead=", top - (zc + r), " underside=", -bottom - tie_t,
        " side=", side, " bridge=", bridge, " cradle_wall=", inner - cradle,
        " zc=", zc, " top=", top, " bottom=", bottom, " travel=", travel, " slide=", slide,
        " draw_clr=", draw_clr, " draw_clr_applied=0 fit_verified=0"));
}
zip_tie_saddle(EMIT=true);
