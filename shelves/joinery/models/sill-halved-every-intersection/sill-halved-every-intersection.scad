// A10-46 8x6 sill laid flat, halved together at every intersection: an outside corner and a tee. mm. 2026-10-20.
// Frame (web/model.js): long sill along x on y 0..W, end sill along y on x 0..W, partition sill along y at x TEE.
// Corner: the long sill keeps its upper half, the end sill its lower. Tee: the long sill is notched from above,
// the partition's sill keeps its upper half and drops in. Tops come flush at H. One CLR on lap faces and shoulders.
// Load: the platform bears -z on the sill tops; each upper half bears -z on the lower half's lap floor (z = LO).
// The shoulders stop sliding toward the joint; a lap does not resist withdrawal along its own axis: the drawing's
// spikes through the laps do that (not drawn, none bought). No library: cube() only.
// From web/model.js: 8x6 in at 3 mm/in, long 40 in, arms 26 in, tee at 22 in, lift 14 in. The grade says "about
// 1:4"; the page's 3 mm/in (1:8.5) is used so the long sill is 120 mm. MEASURED: nothing. CLR 0.20 UNVERIFIED.
// The page draws the lap and full section as two boxes with a CLR gap; here each sill is one body, its half
// running under the shoulder gap. CNC "2": end sill, top face up, the corner rebate; long sill, top face up, the
// tee dado, then flipped, the corner rebate; partition sill, underside up, its rebate. Every cut runs the full
// width of the stock, so there is no vertical inside corner and DOGBONE changes nothing (dogbone_corners=0).
// Print (PETG): end sill bottom on the bed (+z); partition sill top on the bed (-z), lap floor up; long sill on
// its outside face (+y), since it is cut from both faces and either broad face down leaves a 24 mm open ceiling.
// The coupon proves the drop-together fit and the flush tops, not a load rating.
SCALE = 3;           // mm per inch (page 3; -D SCALE=25.4 is full size)
W_IN = 8;            // in sill width, laid flat (y for the long sill)
H_IN = 6;            // in sill height (z)
LEN_IN = 40;         // in long sill length
ARM_IN = 26;         // in end and partition sill length
TEE_IN = 22;         // in from the corner's outside face to the partition sill's near face
LIFT_IN = 14;        // in explode step (page 14)
CLR = 0.20;          // mm per face at every lap and shoulder, UNVERIFIED; does not scale
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // no vertical inside corner to relieve: kept for the brief, it changes nothing
PART = "all";        // end | long | partition | all | none
POSE = 0;            // 0 = assembled, 1 = exploded: long sill up 2 LIFT, partition sill up 3 LIFT; end sill stays
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module sill_halved_every_intersection(scale=SCALE, w_in=W_IN, h_in=H_IN, len_in=LEN_IN, arm_in=ARM_IN,
        tee_in=TEE_IN, lift_in=LIFT_IN, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    k = scale;  c = clr;
    w = w_in*k;  h = h_in*k;  L = len_in*k;  B = arm_in*k;  xt = tee_in*k;  lift = lift_in*k;
    m = h/2;  lo = m - c/2;  hi = m + c/2;   // lower half's top, upper half's underside: CLR apart
    up_long = 2*lift*POSE;  up_tee = 3*lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(lo >= 1.2 && h - hi >= 1.2, "a half is under three 0.4 mm lines");
    assert(xt - c > w + c + 1.2, "no full section between the corner and the tee");
    assert(L - (xt + w + c) >= 1.2, "no horn past the tee");
    assert(B > w + c + 1.2, "arm shorter than its lap");

    module end_sill() difference() {
        cube([w, B, h]);
        translate([-EPS, -EPS, lo]) cube([w + 2*EPS, w + c + EPS, h - lo + EPS]);      // corner rebate, from above
    }
    module long_sill() translate([0, 0, up_long]) difference() {
        cube([L, w, h]);
        translate([-EPS, -EPS, -EPS]) cube([w + c + EPS, w + 2*EPS, hi + EPS]);        // corner rebate, from below
        translate([xt - c, -EPS, lo]) cube([w + 2*c, w + 2*EPS, h - lo + EPS]);         // tee dado, from above
    }
    module partition_sill() translate([xt, 0, up_tee]) difference() {
        cube([w, B, h]);
        translate([-EPS, -EPS, -EPS]) cube([w + 2*EPS, w + c + EPS, hi + EPS]);        // tee rebate, from below
    }
    if (PART == "end" || PART == "all") end_sill();
    if (PART == "long" || PART == "all") long_sill();
    if (PART == "partition" || PART == "all") partition_sill();

    // Analytic volumes: stock less its cuts.
    v_end = w*B*h - w*(w + c)*(h - lo);
    v_long = L*w*h - (w + c)*w*hi - (w + 2*c)*w*(h - lo);
    v_part = w*B*h - w*(w + c)*hi;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"end\",\"long\",\"partition\"],",
        "\"bear\":[[\"end\",\"long\"],[\"long\",\"partition\"]],",
        "\"moves\":[\"long\",\"partition\"],\"stays\":[\"end\"],",
        "\"print\":{\"end\":\"+z\",\"long\":\"+y\",\"partition\":\"-z\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"end\":", v_end, ",\"long\":", v_long, ",\"partition\":", v_part, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", k, " section=", w, "x", h, " long=", L, " arm=", B, " tee_x=", xt,
        " lap_depth=", m, " lower_half=", lo, " upper_half=", h - hi, " lap_gap=", hi - lo,
        " corner_lap=", w, "x", w, " tee_dado=", w + 2*c, " tops_flush=", h, " full_between=", xt - c - (w + c),
        " horn=", L - (xt + w + c), " lift_long=", up_long, " of ", 2*lift, " lift_partition=", up_tee, " of ", 3*lift,
        " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", w, "}"));
}
sill_halved_every_intersection(EMIT=true);
