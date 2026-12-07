// A6-63 outlooker through the gable on a curved bracket, oak-keyed (HABS CA-1981 sheets 6, 7, 10). mm. 2026-10-20.
// Frame (web/model.js): x out from the gable wall's outer face (x=0, inside -x), y along the wall, z up. Sizes are the
// page's, inches times SCALE: 8x6 outlooker, bracket profile from a 6x12, 4x12 verge, 3x8 end rafter, 2x4 studs.
// Load -z: the verge on the outlooker's end; the outlooker levers over the middle stud, held down by the end rafter;
// the bracket's top takes its outer part and thrusts its foot into the middle stud's outer face. The oak key, in
// the outlooker's through slot and the bracket's tip mortise, carries the shear that would slide the tip out.
// No library. MEASURED: nothing. CLR 0.20 per face UNVERIFIED; every bearing face sits CLR apart at POSE 0.
// CHOSEN (the sheet says "complete detail to be given later"): the key runs KEY_IN into a blind mortise in the
// bracket's top, where the page sets it on the top. 1/8 in bit, a real one that does not scale: a 1/4 in bit's dogbones
// would remove the verge notch's bearing ceiling. The key slot and mortise (2.9 mm wide at SCALE 1.25) are narrower
// than even 1/8 in: drilled and chiselled square, no dogbones. CNC "2". Setup 1, on a face: outlooker's slot through,
// bracket profile (its obtuse underside bends take the bit's radius), verge profile with its notch (2 dogbones at the
// ceiling). Setup 2, bracket held top-edge up: the key mortise. DOGBONE=false is the square hand-cut joint.
// Print (PETG): outlooker, end rafter +z; studs, key and bracket on a face (+y) so the key's layers cross its shear
// plane; verge on its face (+x). The bracket mortise's +y wall: a 3.5 x 2.1 mm ceiling open at the top (1.2 mm ledge).
// POSE explodes in four stages (verge and key, end rafter, outlooker, bracket) so the key leaves before the bracket.
SCALE = 1.25;        // mm per inch; the page's coupon (-D SCALE=25.4 is full size, 2 fits the plate)
OUT_W = 6;           // in, outlooker width (y)
OUT_D = 8;           // in, outlooker depth (z)
OVER = 70;           // in, wall face to the verge's outer face (5'-10")
PAST = 12;           // in, outlooker beyond the verge
INSIDE = 30;         // in, outlooker inside the wall
VERGE_W = 4;         // in, verge thickness (x)
VERGE_D = 12;        // in, verge depth (z)
RAFTER_T = 3;        // in, end rafter thickness (x)
RAFTER_D = 8;        // in, end rafter depth (z)
STUD_T = 1.625;      // in, 2x4 thickness (y)
STUD_D = 3.625;      // in, 2x4 depth (x, across the wall)
GABLE_W = 36;        // in, length of gable wall drawn (y)
STUD_H = 30;         // in, floor of the slice to the outlooker's underside
BRACKET_L = 54;      // in, bracket reach from the wall face
KEY_W = 2;           // in, key width (y), the page's reading
KEY_L = 2.5;         // in, key length along the outlooker (x), the page's reading
KEY_UP = 1.5;        // in, key standing above the outlooker's top
KEY_IN = 1.5;        // in, key depth into the bracket's mortise (CHOSEN)
LIFT = 30;           // in, explode lift unit at POSE 1 (page explode)
CLR = 0.20;          // mm per bearing face, UNVERIFIED; does not scale
BIT_D = 3.175;       // mm router bit (1/8 in, see header); a real bit, drawn as is at every SCALE
DOGBONE = true;      // true: dogbone every corner the bit can reach; false: square hand-cut corners
PART = "all";        // stud_a | stud_b | stud_mid | outlooker | end_rafter | bracket | key | verge | all | none
POSE = 0;            // 0 = assembled; 1 = exploded (verge and key, end rafter, outlooker up; bracket out)
EPS = 0.01;          // mm cut overshoot

// Shoelace area of a closed polygon, mm^2.
function ob_area(q) = abs(0.5 * [for (i = [0:len(q) - 1]) let(a = q[i], b = q[(i + 1) % len(q)])
    a[0]*b[1] - b[0]*a[1]] * [for (i = [0:len(q) - 1]) 1]);

// A rectangular cut [x0,x1]x[y0,y1] with a dogbone at each corner: radius r, centred in the cut on the bisector,
// its edge 0.05 mm past the corner. `corners` lists which: [sx, sy] with s = -1 (low side) or 1 (high side).
module ob_cut2d(x0, x1, y0, y1, r, dogbone, corners=[[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    d = (r - 0.05)/sqrt(2);
    translate([x0, y0]) square([x1 - x0, y1 - y0]);
    if (dogbone) for (s = corners)
        translate([(s[0] < 0 ? x0 : x1) - s[0]*d, (s[1] < 0 ? y0 : y1) - s[1]*d]) circle(r=r, $fn=24);
}

// Composition API: explicit arguments; every derived value is local.
module outlooker_bracket(scale=SCALE, out_w=OUT_W, out_d=OUT_D, over=OVER, past=PAST, inside=INSIDE,
        verge_w=VERGE_W, verge_d=VERGE_D, rafter_t=RAFTER_T, rafter_d=RAFTER_D, stud_t=STUD_T, stud_d=STUD_D,
        gable_w=GABLE_W, stud_h=STUD_H, bracket_l=BRACKET_L, key_w=KEY_W, key_l=KEY_L, key_up=KEY_UP,
        key_in=KEY_IN, lift=LIFT, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    k = scale;  c = clr;
    ow = out_w*k;  od = out_d*k;  ov = over*k;  pa = past*k;  ins = inside*k;  vw = verge_w*k;  vd = verge_d*k;
    rt = rafter_t*k;  rd = rafter_d*k;  st = stud_t*k;  sd = stud_d*k;  gw = gable_w*k;  br = bracket_l*k;
    kw = key_w*k;  kl = key_l*k;  L = lift*k;
    zo = stud_h*k;  zt = zo + od;  zr = zt + c;       // outlooker bottom and top; end rafter and notch ceiling on it
    o0 = -ins;  o1 = ov + pa;  xk = br - 6*k;         // outlooker ends; key centre (page: 6 in back from the tip)
    zb = zo - c;                                      // bracket top
    zk0 = zb - key_in*k;  zk1 = zt + key_up*k;        // key bottom and top
    zm = zk0 - c;                                     // mortise floor
    vx0 = ov - vw;  vb = zr + rd - vd;                // verge inner face; verge bottom
    rb = bit_d/2;                                     // bit radius: a real bit, never scaled
    a_bone = dogbone ? rb*rb*(PI/2 - 1) : 0;          // area one dogbone takes from the wood
    slot_w = min(kw, kl) + 2*c;                       // key slot and mortise, narrower side
    slot_bone = dogbone && 2*rb < slot_w;             // the bit fits the slot: dogbone it; else chiselled square
    f = br/(54*k);
    q = [for (p = [[0, -10], [20, -3], [36, 0], [54, 0], [54, -2], [40, -5], [22, -12], [8, -20], [0, -24]])
        [c + p[0]*k*f, zb + p[1]*k]];                 // bracket profile (x,z), web/model.js
    und = function(x) let(X = (x - c)/(k*f)) zb + (-2 - 3*(54 - X)/14)*k;   // underside, profile's last segment
    under = und(xk + kl/2 + c);  under0 = und(xk - kl/2 - c);                // at the mortise's two x walls
    stage = function(i) min(1, max(0, 4*POSE - i));
    assert(POSE >= 0 && POSE <= 1);
    assert(rb > 0.05, "bit too small to draw");
    assert(!dogbone || 2*rb < ow + 2*c, "bit wider than the verge notch");
    assert(xk - kl/2 - c > c + 36*k*f && xk + kl/2 + c < c + 54*k*f, "key slot off the bracket's flat top");
    assert(zm - max(under, under0) >= kw/2, "under half a key of wood below the mortise");
    assert(vx0 > c + br + c, "verge runs into the bracket's tip");
    assert(vb > zo && vb < zt, "verge notch deeper than the outlooker or not over it");
    assert(zb - 24*k > 0, "bracket foot below the slice");

    module stud(y0, h) translate([-sd, y0, 0]) cube([sd, st, h]);
    module outlooker() translate([0, 0, zo]) linear_extrude(od) difference() {
        translate([o0, -ow/2]) square([o1 - o0, ow]);
        ob_cut2d(xk - kl/2 - c, xk + kl/2 + c, -kw/2 - c, kw/2 + c, rb, slot_bone);
    }
    module end_rafter() translate([-rt, -gw/2, zr]) cube([rt, gw, rd]);
    module bracket() difference() {
        translate([0, ow/2, 0]) rotate([90, 0, 0]) linear_extrude(ow) polygon(q);
        translate([0, 0, zm]) linear_extrude(zb - zm + 1)
            ob_cut2d(xk - kl/2 - c, xk + kl/2 + c, -kw/2 - c, kw/2 + c, rb, slot_bone);
    }
    module key() translate([xk - kl/2, -kw/2, zk0]) cube([kl, kw, zk1 - zk0]);
    // Profile (y,z), extruded along x.
    module verge() multmatrix([[0, 0, 1, vx0], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1]]) linear_extrude(vw)
        difference() {
            translate([-gw/2, vb]) square([gw, vd]);
            ob_cut2d(-ow/2 - c, ow/2 + c, vb - 1, zr, rb, dogbone, [[-1, 1], [1, 1]]);
        }

    if (PART == "stud_a" || PART == "all") stud(-gw/2, zt);
    if (PART == "stud_b" || PART == "all") stud(gw/2 - st, zt);
    if (PART == "stud_mid" || PART == "all") stud(-st/2, zo - c);
    if (PART == "outlooker" || PART == "all") translate([0, 0, 2*L*stage(2)]) outlooker();
    if (PART == "end_rafter" || PART == "all") translate([0, 0, 3*L*stage(1)]) end_rafter();
    if (PART == "bracket" || PART == "all") translate([3*L*stage(3), 0, -L*stage(3)]) bracket();
    if (PART == "key" || PART == "all") translate([0, 0, 4*L*stage(0)]) key();
    if (PART == "verge" || PART == "all") translate([0, 0, 5*L*stage(0)]) verge();

    slot = (kl + 2*c)*(kw + 2*c);
    slot_a = slot_bone ? 4*a_bone : 0;
    v_out = ((o1 - o0)*ow - slot - slot_a)*od;
    v_br = ob_area(q)*ow - (slot + slot_a)*(zb - zm);
    v_vg = (gw*vd - (ow + 2*c)*(zr - vb) - 2*a_bone)*vw;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"stud_a\",\"stud_b\",\"stud_mid\",\"outlooker\",\"end_rafter\",\"bracket\",\"key\",\"verge\"],",
        "\"bear\":[[\"stud_mid\",\"outlooker\"],[\"stud_mid\",\"bracket\"],[\"stud_a\",\"end_rafter\"],[\"stud_b\",\"end_rafter\"],",
        "[\"outlooker\",\"end_rafter\"],[\"bracket\",\"outlooker\"],[\"key\",\"outlooker\"],[\"key\",\"bracket\"],[\"verge\",\"outlooker\"]],",
        "\"moves\":[\"outlooker\",\"end_rafter\",\"bracket\",\"key\",\"verge\"],\"stays\":[\"stud_a\",\"stud_b\",\"stud_mid\"],",
        "\"print\":{\"stud_a\":\"+y\",\"stud_b\":\"+y\",\"stud_mid\":\"+y\",\"outlooker\":\"+z\",\"end_rafter\":\"+z\",",
        "\"bracket\":\"+y\",\"key\":\"+y\",\"verge\":\"+x\"},",
        "\"bought\":[],\"clr\":", c, ",",
        "\"analytic\":{\"stud_a\":", sd*st*zt, ",\"stud_b\":", sd*st*zt, ",\"stud_mid\":", sd*st*(zo - c),
        ",\"outlooker\":", v_out, ",\"end_rafter\":", rt*gw*rd, ",\"bracket\":", v_br,
        ",\"key\":", kl*kw*(zk1 - zk0), ",\"verge\":", v_vg, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", k, " outlooker_len=", o1 - o0, " overhang=", ov, " key=", kl, "x", kw, "x", zk1 - zk0,
        " slot=", kl + 2*c, "x", kw + 2*c, " key_in_bracket=", zb - zk0, " key_in_outlooker=", od, " key_proud=", zk1 - zt,
        " mortise_depth=", zb - zm, " wood_under_mortise=", zm - max(under, under0), " bracket_top_bearing=", 18*k*f,
        " foot_h=", 14*k, " verge_notch=", ow + 2*c, "x", zr - vb, " bit_drawn=", 2*rb, " dogbone=", dogbone ? 1 : 0,
        " slot_w=", slot_w, " slot_dogbone=", slot_bone ? 1 : 0, " verge_ceiling_flat=", ow + 2*c - (dogbone ?
        2*((rb - 0.05)/sqrt(2) + sqrt(rb*rb - pow((rb - 0.05)/sqrt(2), 2))) : 0),
        " lift=", L, " fits_plate=", o1 - o0 <= 256 ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", out_w*k, "}"));
}
outlooker_bracket(EMIT=true);
