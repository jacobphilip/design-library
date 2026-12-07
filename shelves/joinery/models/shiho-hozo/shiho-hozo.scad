// A3-22 shiho-hozo (four-way tenon), two of the four: post, beam A along x halved under beam B along y. mm. 2026-10-20.
// Load -z: B's lap ceiling on A's lap floor, A's underside on the post cap (z=0) -> post. Both tenons only locate;
// uplift is free (no pin). A's tenon drops into the south mortise; B's runs through a hole in A's lap into the north.
// From web/model.js: section 20, post 3 sections, beams 4, tenons 0.3 x 0.4 of the section at y = -/+ s/4.
// CHOSEN: STOCK 24, not the page's 20, so the 1/4 in bit's dogbones leave >= 1.2 mm walls beside the mortises; a CLR
// gap at the lap shoulders, cap and lap floor (the page has 0 there); mortises CLR deeper, so the shoulder bears first.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. No library: cube/cylinder only. Full size is not on the page.
// CNC "2", four setups. 1 post end held upright: both mortises, 4 dogbones each. 2 A top face: the lap dado (through,
// no inside corner) and B's through hole, 4 dogbones. 3 A underside: faced down TENON_L round its tenon (outside
// corners, square). 4 B underside: the lap dado, then faced down round its long tenon. DOGBONE=false is hand-cut.
// Print (PETG): post as modelled (+z), mortises up. B upside down (-z), top on the bed, tenon growing straight up.
// A upside down (-z), top on the bed, tenon up: its lap floor is then a 2*(s/2+CLR) ceiling open at both slot ends,
// which Gate 7 calls a 12.2 mm ledge (on its side the tenon is a worse ledge). Accepted (print_accept, Jacob
// 2026-10-21): slicer supports under the lap floor.
// POSE 0 assembled; 0..0.5 lifts B out, 0.5..1 lifts A (B with it): assembly reversed. A fit coupon, not a load test.
STOCK = 24;           // mm square section of post and both beams (page 20; full size is a CHOSEN -D, e.g. 120)
POST_H = 3*STOCK;     // mm post below the cap (page 60 at 20)
BEAM_L = 4*STOCK;     // mm each beam's length, centred on the post (page 80 at 20)
TENON = 0.3*STOCK;    // mm square tenon side (page 6 at 20)
TENON_L = 0.4*STOCK;  // mm tenon depth below each beam's underside, into the post (page 8 at 20)
CLR = 0.20;           // mm per face: tenons, mortises, B's hole in A, lap floor, lap shoulders, cap; UNVERIFIED
BIT_D = 6.35;         // mm router bit (1/4 in flat end mill)
DOGBONE = true;       // true: dogbone the 12 vertical inside corners (8 in the post, 4 in A's hole); false: square
LIFT_GAP = 2;         // mm clear left under each lifted tenon at the end of its stage (CHOSEN)
PART = "all";         // post | beam_a | beam_b | all | none
POSE = 0;             // 0 = assembled; 0.5 = B lifted clear of A; 1 = A lifted clear of the post too
EPS = 0.01;           // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module shiho_hozo(stock=STOCK, post_h=POST_H, beam_l=BEAM_L, tenon=TENON, tenon_l=TENON_L, clr=CLR,
        bit_d=BIT_D, dogbone=DOGBONE, lift_gap=LIFT_GAP, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  half = s/2;  mid = s/2;  t = tenon;  d = tenon_l;
    yA = -s/4;  yB = s/4;              // tenon centres: A south, B north
    m = t/2 + clr;                     // half side of each mortise and of B's hole in A
    mort_d = d + clr;                  // mortise depth below the cap
    za = clr;                          // A and B undersides (A sits CLR over the cap)
    floor_a = za + mid;                // A's lap floor
    ceil_b = floor_a + clr;            // B's lap ceiling
    lap = half + clr;                  // half width of each lap dado
    tip = za - d;                      // both tenon ends
    tb_len = ceil_b - tip;             // B's tenon, lap ceiling to end
    cheek = half - m;                  // post wood beside the mortises, x
    outer = half - (abs(yA) + m);      // post wood south of A's mortise (= north of B's), and in A north of the hole
    between = (yB - m) - (yA + m);     // post wood between the mortises
    r = bit_d/2;  e = r - 0.05;  k = e/sqrt(2);   // dogbone centre e from the corner on the bisector, in the cut
    bite = dogbone ? r - k : 0;        // how far a dogbone reaches past each wall into the wood
    lift_b = s + d + lift_gap;         // B's tenon end rises above A's top
    lift_a = d + clr + lift_gap;       // A's tenon end rises above the cap
    p1 = min(1, 2*POSE);  p2 = max(0, 2*POSE - 1);
    up_a = lift_a*p2;  up_b = lift_b*p1 + up_a;
    assert(POSE >= 0 && POSE <= 1);
    assert(t > 0 && 2*m < s/2, "the two tenons must fit side by side in the section");
    assert(!dogbone || 2*m >= bit_d, "the bit does not fit the mortise: TENON + 2*CLR < BIT_D");
    assert(min(cheek, outer, between/2) - bite >= 1.2, "a wall beside a mortise is under three 0.4 mm lines");
    assert(d < post_h && floor_a - za >= 1.2 && beam_l > s + 2*clr + 4, "post, lap or beam too short");

    module dogbones(cx, cy, h) if (dogbone)        // the four vertical inside corners of a 2m square cut
        for (sx = [-1, 1], sy = [-1, 1]) translate([cx + sx*(m - k), cy + sy*(m - k), 0]) cylinder(r=r, h=h);
    module square_cut(cy, z0, h) {
        translate([-m, cy - m, z0]) cube([2*m, 2*m, h]);
        translate([0, 0, z0]) dogbones(0, cy, h);
    }
    module post() difference() {
        translate([-half, -half, -post_h]) cube([s, s, post_h]);
        for (cy = [yA, yB]) square_cut(cy, -mort_d, mort_d + EPS);
    }
    module beam_a() translate([0, 0, up_a]) {
        difference() {
            translate([-beam_l/2, -half, za]) cube([beam_l, s, s]);
            translate([-lap, -half - EPS, floor_a]) cube([2*lap, s + 2*EPS, s]);
            square_cut(yB, za - EPS, mid + 2*EPS);
        }
        translate([-t/2, yA - t/2, tip]) cube([t, t, d + mid/2]);
    }
    module beam_b() translate([0, 0, up_b]) {
        difference() {
            translate([-half, -beam_l/2, za]) cube([s, beam_l, s]);
            translate([-half - EPS, -lap, za - EPS]) cube([s + 2*EPS, 2*lap, ceil_b - za + EPS]);
        }
        translate([-t/2, yB - t/2, tip]) cube([t, t, tb_len + (s - (ceil_b - za))/2]);
    }
    if (PART == "post" || PART == "all") post();
    if (PART == "beam_a" || PART == "all") beam_a();
    if (PART == "beam_b" || PART == "all") beam_b();

    // Analytic volumes: stock less its cuts. A dogbone e from the corner adds two circular segments at distance k
    // (the sliver past both walls at once is under 0.01 mm2 and is ignored).
    seg = r*r*acos(k/r)*PI/180 - k*sqrt(r*r - k*k);
    dog = dogbone ? 4*2*seg : 0;       // extra area per square cut
    v_post = s*s*post_h - 2*(4*m*m + dog)*mort_d;
    v_a = beam_l*s*s - 2*lap*s*(s - mid) - (4*m*m + dog)*mid + t*t*d;
    v_b = beam_l*s*s - 2*lap*s*(ceil_b - za) + t*t*tb_len;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"beam_a\",\"beam_b\"],",
        "\"bear\":[[\"post\",\"beam_a\"],[\"beam_a\",\"beam_b\"],[\"post\",\"beam_b\"]],",
        "\"moves\":[\"beam_a\",\"beam_b\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+z\",\"beam_a\":\"-z\",\"beam_b\":\"-z\"},",
        "\"print_accept\":{\"beam_a\":{\"kind\":\"ledge\",\"upto\":12.2,\"by\":\"Jacob\",\"date\":\"2026-10-21\",",
        "\"why\":\"slicer supports under the lap floor\"}},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"post\":", v_post, ",\"beam_a\":", v_a, ",\"beam_b\":", v_b, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " post_h=", post_h, " beam_l=", beam_l, " tenon=", t, "x", t, "x", d,
        " mortise=", 2*m, "x", 2*m, "x", mort_d, " tenon_end_gap=", tip + mort_d, " b_tenon_len=", tb_len,
        " cheek=", cheek, " outer_wall=", outer, " between=", between, " dogbone_bite=", bite,
        " lap_dado=", 2*lap, " lap_floor_z=", floor_a, " lap_gap=", ceil_b - floor_a, " cap_gap=", za,
        " lift_b=", lift_b, " lift_a=", lift_a, " up_a=", up_a, " up_b=", up_b,
        " dogbone_corners=", dogbone ? 12 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 4, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
shiho_hozo(EMIT=true);
