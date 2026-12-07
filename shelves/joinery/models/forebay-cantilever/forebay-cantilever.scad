// A6-31 Forebay cantilever: two floor beams run out past a stone wall and carry the forebay sill, dapped over their
// ends, with a wall post on a stub tenon in the sill. mm. 2026-10-20. Proportions are web/model.js's (STOCK 20).
// Frame: x along the beams (+x out over the forebay, wall's outer face x=0), y along the wall and sill, z up.
// Load -z: post shoulders on the sill top, the dap seats on the beam tops, the beams on the wall top; the wall's
// outer edge (x=0) is the fulcrum. Inboard the floor load holds the beams down; here only their own weight does
// (DERIVED tip_ratio: restoring over overturning moment about x=0 at equal density; under 1 the coupon tips).
// No library: cube(), cylinder() and difference() only. MEASURED: nothing; the dap and stub tenon are the page's
// reading, not a drawing. CLR 0.20 per face is UNVERIFIED; every seat and cheek sits CLR apart at POSE 0, the
// tenon end 2*CLR off the mortise floor so the shoulders bear. Floor planks and the post-foot peg are not drawn.
// CNC "2": wall and beams are square blanks. Sill setup 1, bottom face up: the two daps, through-slots along x (no
// inside vertical corner). Sill setup 2, top face up: the post mortise, a blind pocket, four BIT_D dogbones.
// Post setup 3, foot end held upright: the stub tenon's shoulders (outside corners only).
// CHOSEN: BIT_D stays 6.35 mm at every STOCK; under STOCK 20 the mortise is narrower than the bit (DERIVED bit_fits).
// Print (PETG): wall and beams flat (+z); sill upside down (-z, top on the bed, daps open upward; the mortise floor
// is a short closed bridge, watch it); post upside down (-z, tenon up, so its shoulders are not a ledge).
STOCK = 20;          // mm beam width; every default is a proportion of it (full-size beam not recorded; -D STOCK=203.2 is 8 in)
WALL_W = 1.5*STOCK;  // mm wall-top thickness along x, inside x=0
WALL_H = 1.2*STOCK;  // mm wall-top block height
WALL_L = 2*STOCK;    // mm wall half-length along y
BEAM_H = 1.2*STOCK;  // mm beam depth
INBOARD = 3*STOCK;   // mm beam inside the wall line
CANT = 1.5*STOCK;    // mm beam overhang past the wall line
SPACING = 2*STOCK;   // mm beam centre to centre
SILL_W = STOCK;      // mm sill width along x, flush with the beam ends
SILL_H = 0.8*STOCK;  // mm sill depth
SILL_L = 2.2*STOCK;  // mm sill half-length along y
DAP = 0.2*STOCK;     // mm sill hang-down below the beam tops
POST_W = 0.8*STOCK;  // mm post square section
POST_H = 1.5*STOCK;  // mm post stub above the sill
TENON_X = 0.3*STOCK; // mm tenon along x
TENON_Y = 0.5*STOCK; // mm tenon along y
TENON_D = 0.4*STOCK; // mm tenon length below the shoulder
CLR = 0.20;          // mm per face, UNVERIFIED; does not scale
BIT_D = 6.35;        // mm router bit (1/4 in); does not scale
DOGBONE = true;      // true: dogbone the mortise corners; false: square hand-cut mortise
PART = "all";        // wall | beam_a | beam_b | sill | post | all | none
POSE = 0;            // 0 = assembled; 1 = exploded +z: beams STOCK, sill 2*STOCK, post 3*STOCK
EPS = 0.01;          // mm cut overshoot

// Area of a rectangle [x0,x1]x[y0,y1] united with circles [[cx,cy],...] of radius r, by grid sampling (mm^2).
function fc_cut_area(x0, x1, y0, y1, cs, r, h=0.04) = let(
    bx0 = x0 - r, by0 = y0 - r, nx = ceil((x1 - x0 + 2*r)/h), ny = ceil((y1 - y0 + 2*r)/h),
    n = [for (i = [0:nx - 1]) for (j = [0:ny - 1]) let(x = bx0 + (i + 0.5)*h, y = by0 + (j + 0.5)*h)
        if ((x >= x0 && x <= x1 && y >= y0 && y <= y1)
            || len([for (c = cs) if ((x - c[0])^2 + (y - c[1])^2 <= r*r) 1]) > 0) 1])
    len(n)*h*h;

// Composition API: explicit arguments; every derived value is local.
module forebay_cantilever(stock=STOCK, wall_w=WALL_W, wall_h=WALL_H, wall_l=WALL_L, beam_h=BEAM_H, inboard=INBOARD,
        cant=CANT, spacing=SPACING, sill_w=SILL_W, sill_h=SILL_H, sill_l=SILL_L, dap=DAP, post_w=POST_W,
        post_h=POST_H, tenon_x=TENON_X, tenon_y=TENON_Y, tenon_d=TENON_D, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  s = stock;  bw = stock;  up = s*POSE;
    yA = -spacing/2;  yB = spacing/2;
    zb0 = wall_h + c;  zb = zb0 + beam_h;                  // beam underside and top
    zsb = zb - dap;  zst = zsb + sill_h;  zh = zb + c;     // sill underside, top, dap seat
    x0 = cant - sill_w;  x1 = cant;  xc = cant - sill_w/2;
    mx0 = xc - tenon_x/2 - c;  mx1 = xc + tenon_x/2 + c;  my0 = -tenon_y/2 - c;  my1 = tenon_y/2 + c;
    mz = zst - tenon_d - c;                                 // mortise floor
    zp = zst + c;                                           // post shoulder
    r = bit_d/2;  d = (r - 0.05)/sqrt(2);                   // bone centre in the cut-away, edge 0.05 past the corner
    bones = [[mx0 + d, my0 + d], [mx1 - d, my0 + d], [mx0 + d, my1 - d], [mx1 - d, my1 - d]];
    floor_t = mz - zsb;  over = zst - zb;  gap_post = (yB - bw/2) - post_w/2;
    assert(POSE >= 0 && POSE <= 1);
    assert(dap > 0 && dap < beam_h, "dap must be inside the beam depth");
    assert(over >= 2, "sill under 2 mm above the beam tops");
    assert(floor_t >= 2, "mortise floor under 2 mm");
    assert(gap_post >= 1, "post within 1 mm of a beam");
    assert(x0 > 0, "sill reaches back over the wall");
    assert(min(post_w - tenon_x, post_w - tenon_y)/2 >= 2, "post shoulders under 2 mm");
    assert(spacing/2 - bw/2 - c - my1 >= 1.2, "sill between dap and mortise under three lines");
    assert(sill_l - spacing/2 - bw/2 - c >= 1.2, "sill end outside a dap under three lines");
    assert(inboard + cant <= 256 && 2*sill_l <= 256, "a part is longer than the plate");

    module wall() translate([-wall_w, -wall_l, 0]) cube([wall_w, 2*wall_l, wall_h]);
    module beam(y) translate([-inboard, y - bw/2, zb0]) cube([inboard + cant, bw, beam_h]);
    module sill() difference() {
        translate([x0, -sill_l, zsb]) cube([sill_w, 2*sill_l, sill_h]);
        for (y = [yA, yB]) translate([x0 - EPS, y - bw/2 - c, zsb - EPS]) cube([sill_w + 2*EPS, bw + 2*c, zh - zsb + EPS]);
        translate([mx0, my0, mz]) cube([mx1 - mx0, my1 - my0, zst - mz + EPS]);
        if (dogbone) for (b = bones) translate([b[0], b[1], mz]) cylinder(r=r, h=zst - mz + EPS, $fn=48);
    }
    module post() union() {
        translate([xc - post_w/2, -post_w/2, zp]) cube([post_w, post_w, post_h]);
        translate([xc - tenon_x/2, -tenon_y/2, zp - tenon_d]) cube([tenon_x, tenon_y, tenon_d + EPS]);
    }

    if (PART == "wall" || PART == "all") wall();
    if (PART == "beam_a" || PART == "all") translate([0, 0, up]) beam(yA);
    if (PART == "beam_b" || PART == "all") translate([0, 0, up]) beam(yB);
    if (PART == "sill" || PART == "all") translate([0, 0, 2*up]) sill();
    if (PART == "post" || PART == "all") translate([0, 0, 3*up]) post();

    m_area = dogbone ? fc_cut_area(mx0, mx1, my0, my1, bones, r) : (mx1 - mx0)*(my1 - my0);
    v_wall = wall_w*2*wall_l*wall_h;
    v_beam = (inboard + cant)*bw*beam_h;
    v_sill = sill_w*2*sill_l*sill_h - 2*sill_w*(bw + 2*c)*(zh - zsb) - m_area*(zst - mz);
    v_post = post_w*post_w*post_h + tenon_x*tenon_y*tenon_d;
    tip = 2*v_beam*(inboard - cant)/2 / ((v_sill + v_post)*(cant - sill_w/2));
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"wall\",\"beam_a\",\"beam_b\",\"sill\",\"post\"],",
        "\"bear\":[[\"beam_a\",\"wall\"],[\"beam_b\",\"wall\"],[\"sill\",\"beam_a\"],[\"sill\",\"beam_b\"],[\"post\",\"sill\"]],",
        "\"moves\":[\"beam_a\",\"beam_b\",\"sill\",\"post\"],\"stays\":[\"wall\"],",
        "\"print\":{\"wall\":\"+z\",\"beam_a\":\"+z\",\"beam_b\":\"+z\",\"sill\":\"-z\",\"post\":\"-z\"},",
        "\"bought\":[],\"clr\":", c, ",",
        "\"analytic\":{\"wall\":", v_wall, ",\"beam_a\":", v_beam, ",\"beam_b\":", v_beam, ",\"sill\":", v_sill,
        ",\"post\":", v_post, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " overhang=", cant, " inboard=", inboard, " lever=", cant/inboard,
        " tip_ratio=", tip, " dap=", dap, " dap_housing=", bw + 2*c, "x", zh - zsb, " sill_over_beam=", over,
        " tenon=", tenon_x, "x", tenon_y, "x", tenon_d, " mortise=", mx1 - mx0, "x", my1 - my0, "x", zst - mz,
        " mortise_floor=", floor_t, " tenon_end_gap=", 2*c, " post_clear_beam=", gap_post,
        " bit_fits=", min(mx1 - mx0, my1 - my0) >= bit_d ? 1 : 0, " dogbone=", dogbone ? 1 : 0,
        " height=", zp + post_h, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 3, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
forebay_cantilever(EMIT=true);
