// A3-28 eriwa-hozo 襟輪 — collar tenon into a stepped, stopped mortise (eriwa-ana), at right angles. mm. 2026-10-19.
// Frame (web/model.js): beam B along y, its inner face on x=0; beam A along x, coming in +x; both z 0..STOCK.
// Load: A pushed +x bears through its shoulders (x=0 ring) on B's inner face; B as a sill carries A -z on the
// pocket floors (z=zLo). The collars locate and stop twist. No pin: it takes no tension, A slides out -x.
// No library: cube(), linear_extrude() and circle() only, so the file evaluates fast and can run live.
// From web/model.js: stock 20, A 70, B 80, tenon 8x12x12, collars 4x4, mortise tenon+2clr, steps tenon+clr.
// CHOSEN here: A rests CLR off the shoulder (so shoulders bear first; step and end then sit 2*CLR at rest);
// WITHDRAW = 2*STOCK; dogbones at the eight pocket corners. MEASURED: nothing. CLR 0.20 per face UNVERIFIED.
// CNC "2", two setups. 1: B lying on its outer face (+x), cut from the inner face: the wide collar pocket to
// colX, then the narrow tenon pocket to endX, each with four BIT_D dogbones in its corners. 2: A's end held
// upright in a fixture: profile the collar block to its step and the tenon past it (all convex, no dogbones).
// 1/8 in bit: a 1/4 in bit's dogbones meet in the 8.4 mm tenon pocket and remove its whole floor. With 1/8 in,
// 3.9 mm of that floor and 2 mm under each collar stay flat. DOGBONE=false: square, hand-chopped. CLR never scales.
// Print (PETG): A standing, tenon up (+x): steps and shoulder are up-facing, layers cross the tenon root, so
// this is a fit test, not a strength test. B on its outer face, pocket up (-x): the dogbones are vertical holes.
STOCK = 20;            // mm square section of both beams; every length below follows it (-D STOCK=88.9 is a 4x4)
LEN_A = 3.5*STOCK;     // mm beam A length including the tenon
LEN_B = 4*STOCK;       // mm beam B length along y, mortise centred
TENON_Y = 0.4*STOCK;   // mm tenon width, y
TENON_Z = 0.6*STOCK;   // mm tenon height, z, centred in the stock
TENON_L = 0.6*STOCK;   // mm tenon length past the shoulder, collar included
COLLAR = 0.2*STOCK;    // mm collar step: depth along x and width along y, each side
CLR = 0.20;            // mm clearance per face, UNVERIFIED
WITHDRAW = 2*STOCK;    // mm A travel out along -x at POSE 1
BIT_D = 3.175;         // mm router bit (1/8 in; see the header)
DOGBONE = true;        // true: relieve every inside corner of both pockets for the bit
PART = "all";          // beam_a | beam_b | all | none
POSE = 0;              // 0 = A seated, shoulders CLR off B; 1 = A withdrawn WITHDRAW along -x
EPS = 0.01;            // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module eriwa_hozo(stock=STOCK, len_a=LEN_A, len_b=LEN_B, tenon_y=TENON_Y, tenon_z=TENON_Z, tenon_l=TENON_L,
        collar=COLLAR, clr=CLR, withdraw=WITHDRAW, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  c = clr;
    z0 = (s - tenon_z)/2;  z1 = z0 + tenon_z;           // tenon and collars, z
    zLo = z0 - c;  zHi = z1 + c;  zh = zHi - zLo;       // both pockets, z
    inner = tenon_y/2 + c;  outer = tenon_y/2 + collar + c;   // half-widths: tenon pocket, collar pocket
    colX = collar + c;  endX = tenon_l + c;             // pocket depths from B's inner face
    body = len_a - tenon_l;
    back = s - endX;  floor_t = zLo;
    r = bit_d/2;  fn = 32;
    // Dogbone: centred in the cut-away on the corner's bisector, its edge 0.05 past the corner (SCAD-JOB.md).
    a = (r - 0.05)/sqrt(2);
    seg = r*r*(PI/2 - 1);                               // wood removed per corner, per mm of depth
    meet = 2*(inner - a) < 2*sqrt(r*r - a*a) ? 1 : 0;   // tenon-pocket floor bites overlap
    ax = -c - withdraw*POSE;                            // A's shoulder plane
    assert(POSE >= 0 && POSE <= 1);
    assert(tenon_y + 2*collar < s && tenon_z < s && collar > 0 && tenon_l > collar, "tenon does not fit the stock");
    assert(back >= 3, "under 3 mm of back wall behind the mortise");
    assert(floor_t >= 3, "under 3 mm of floor under the mortise");
    assert(!dogbone || 2*inner > bit_d, "tenon pocket narrower than the bit");
    assert(!dogbone || floor_t - (r - a) >= 2, "dogbone leaves under 2 mm of floor");

    module bones(hw, x0, x1) if (dogbone) for (sy = [-1, 1], sz = [0, 1])
        translate([x0, sy*(hw - a), sz ? zHi - a : zLo + a]) rotate([0, 90, 0])
            cylinder(r=r, h=x1 - x0, $fn=fn);
    module beam_a() translate([ax, 0, 0]) {
        translate([-body, -s/2, 0]) cube([body, s, s]);
        translate([-EPS, -tenon_y/2 - collar, z0]) cube([collar + EPS, tenon_y + 2*collar, tenon_z]);
        translate([collar - EPS, -tenon_y/2, z0]) cube([tenon_l - collar + EPS, tenon_y, tenon_z]);
    }
    module beam_b() difference() {
        translate([0, -len_b/2, 0]) cube([s, len_b, s]);
        translate([-EPS, -outer, zLo]) cube([colX + EPS, 2*outer, zh]);
        bones(outer, -EPS, colX);
        translate([-EPS, -inner, zLo]) cube([endX + EPS, 2*inner, zh]);
        bones(inner, colX, endX);
    }
    if (PART == "beam_a" || PART == "all") beam_a();
    if (PART == "beam_b" || PART == "all") beam_b();

    v_a = s*s*body + tenon_y*tenon_z*tenon_l + 2*collar*collar*tenon_z;
    v_b = s*s*len_b - 2*outer*zh*colX - 2*inner*zh*(endX - colX)
        - (dogbone ? 4*seg*colX + 4*seg*(endX - colX) : 0);   // meeting bites overcount by under 0.1 %
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"beam_a\",\"beam_b\"],\"bear\":[[\"beam_a\",\"beam_b\"]],",
        "\"moves\":[\"beam_a\"],\"stays\":[\"beam_b\"],",
        "\"print\":{\"beam_a\":\"+x\",\"beam_b\":\"-x\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"beam_a\":", v_a, ",\"beam_b\":", v_b, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " tenon=", tenon_y, "x", tenon_z, "x", tenon_l, " tenon_pocket=",
        2*inner, "x", zh, " collar_block=", tenon_y + 2*collar, "x", tenon_z, " collar_pocket=", 2*outer, "x", zh,
        " collar_depth=", collar, " collar_pocket_depth=", colX, " mortise_depth=", endX,
        " shoulder_gap=", c, " step_gap=", 2*c, " end_gap=", 2*c, " side_gap=", c,
        " back_wall=", back, " floor=", floor_t, " floor_under_bone=", floor_t - (r - a),
        " shoulder_outside_collar=", s/2 - tenon_y/2 - collar, " bearing_end_grain=", tenon_y*tenon_z + 2*collar*tenon_z,
        " travel=", withdraw*POSE, " dogbone=", dogbone ? 1 : 0, " dogbone_corners=", dogbone ? 8 : 0,
        " tenon_floor_bites_meet=", dogbone ? meet : 0, " tension=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
eriwa_hozo(EMIT=true);
