// A6-30 purlin post and purlin plate, plumb form (HABS PA-1259 sheet 9), coupon. mm. 2026-10-20.
// Frame (web/model.js): tie along x, top z=TIE_H; post plumb on it; plate along y on the post top; collar +x.
// Load -z: plate -> post top face (head tenon only locates) -> post -> foot shoulders on the tie top.
// Racking +-y: each brace bears plumb on a post y face and level under the plate (bare-faced, as the page draws).
// Proportions all from web/model.js at stock 20. CHOSEN here: round pegs in drilled bores (the page's are square,
// which no bit cuts), the staged explode as POSE, the plumb post only (the canted form is not in the drawings).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED: tenon cheeks, tenon ends, peg bores; shoulders bear at 0.
// CNC "2", 12 setups: tie top (foot mortise), tie -y (drill foot bore); post foot end and head end held upright
// (tenons), post +x (collar mortise), post -y (drill foot + collar bores), post -x (drill head-tenon bore);
// plate underside (head mortise), plate -x (drill); collar end upright (tenon), collar -y (drill); braces
// profiled flat. Mortise plan corners get BIT_D dogbones; DOGBONE=false is the chiselled square mortise.
// Braces are unpegged and fall out by gravity unless pressed in: their tenons are omitted, as on the page.
// 1/8 in bit: a 1/4 in bit's dogbones would remove the 8.4 mm end walls of every mortise outright.
// Print PETG: tie +z, plate -z (top on bed, mortise up), collar -x (end on bed, tenon up), braces +x flat,
// pegs on end. Post +x (-x face down, collar mortise up): both tenons hang 6 mm over the bed, so support them
// (Gate 7: 12 mm ledge). Thin spot: 3.8 mm of post above the collar mortise. -D STOCK scales every member.
STOCK = 20;            // mm post section, square; every length below follows it
TIE_H = 1.4*STOCK;     // mm tie depth, z
TIE_L = 2*STOCK;       // mm tie half-length along x
POST_H = 2.5*STOCK;    // mm post between tie top and plate underside
PLATE_L = 2.6*STOCK;   // mm plate half-length along y
PLATE_H = 1*STOCK;     // mm plate depth, z
TENON_W = 0.4*STOCK;   // mm foot and head tenon thickness, x
TENON_L = 0.7*STOCK;   // mm foot and head tenon width, y
TENON_D = 0.6*STOCK;   // mm foot tenon length into the tie
HEAD_D = 0.5*STOCK;    // mm head tenon length into the plate
COLLAR_W = 0.7*STOCK;  // mm collar width, y
COLLAR_H = 0.8*STOCK;  // mm collar depth, z
CT_W = 0.4*STOCK;      // mm collar tenon thickness, y
CT_H = 0.6*STOCK;      // mm collar tenon depth, z
CT_D = 0.6*STOCK;      // mm collar mortise depth into the post, x
COLLAR_Z = 0.5*STOCK;  // mm collar centre below the post top
COLLAR_L = 2*STOCK;    // mm collar stub length past the post face
BRACE_Z = 0.6*STOCK;   // mm brace foot above the tie top
BRACE_T = 0.5*STOCK;   // mm brace section across its 45-degree length
BRACE_W = 0.5*STOCK;   // mm brace thickness, x
PEG = 0.15*STOCK;      // mm peg diameter
PEG_PROUD = 0.25*STOCK; // mm peg past each face
CLR = 0.20;            // mm clearance per face, UNVERIFIED (never scales)
BIT_D = 3.175;         // mm router bit (1/8 in, see header)
DOGBONE = true;        // true: relieve every mortise plan corner for the bit
PART = "all";          // tie | post | plate | collar | brace_a | brace_b | peg_foot | peg_collar | peg_plate | all | none
POSE = 0;              // 0 = assembled; 0-.25 braces out +-y, -.5 pegs out, -.75 plate up + collar out, -1 post up
EPS = 0.01;            // mm cut overshoot
$fn = 24;              // facets for bores and pegs (same count, so a peg sits CLR off its bore all round)

// Dogbones for a rectangular mortise [u0,u1]x[v0,v1] in its own plan: a BIT_D circle in the cut-away on each
// corner's bisector, its edge 0.05 mm past the corner (SCAD-JOB.md, 2026-10-19).
module pp_bones(u0, u1, v0, v1, bit_d) {
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);
    for (c = [[u0, v0, 1, 1], [u1, v0, -1, 1], [u0, v1, 1, -1], [u1, v1, -1, -1]])
        translate([c[0] + c[2]*k, c[1] + c[3]*k]) circle(r=r, $fn=32);
}
// A rectangular mortise, plan in (u,v), depth along +w from w0 to w1, with or without dogbones.
module pp_mortise(u0, u1, v0, v1, w0, w1, bit_d, dogbone) {
    translate([0, 0, w0]) linear_extrude(w1 - w0) union() {
        translate([u0, v0]) square([u1 - u0, v1 - v0]);
        if (dogbone) pp_bones(u0, u1, v0, v1, bit_d);
    }
}
module pp_rod_y(x, z, d, y0, y1) translate([x, y1, z]) rotate([90, 0, 0]) cylinder(d=d, h=y1 - y0);
module pp_rod_x(y, z, d, x0, x1) translate([x0, y, z]) rotate([0, 90, 0]) cylinder(d=d, h=x1 - x0);
function pp_stage(t, k) = max(0, min(1, 4*t - k));

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module purlin_post(stock=STOCK, tie_h=TIE_H, tie_l=TIE_L, post_h=POST_H, plate_l=PLATE_L, plate_h=PLATE_H,
        tenon_w=TENON_W, tenon_l=TENON_L, tenon_d=TENON_D, head_d=HEAD_D, collar_w=COLLAR_W,
        collar_h=COLLAR_H, ct_w=CT_W, ct_h=CT_H, ct_d=CT_D, collar_z=COLLAR_Z, collar_l=COLLAR_L,
        brace_z=BRACE_Z, brace_t=BRACE_T, brace_w=BRACE_W, peg=PEG, peg_proud=PEG_PROUD, clr=CLR,
        bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  c = clr;  h = s/2;
    th = tie_h;  top = th + post_h;  pt = top + plate_h;
    zp1 = th - tenon_d/2;  zp3 = top + head_d/2;  zc = top - collar_z;
    xb = h - ct_d - c;                       // collar mortise back wall
    xp2 = xb + c + ct_d/2;                   // collar peg, mid tenon
    zmLo = zc - ct_h/2 - c;  zmHi = zc + ct_h/2 + c;
    zb = th + brace_z;  bv = brace_t*sqrt(2);  reach = top - zb;
    bore = peg + 2*c;  plen = s + 2*peg_proud;
    r = bit_d/2;  kb = (r - 0.05)/sqrt(2);  bite = dogbone ? kb + sqrt(r*r - kb*kb) : 0;   // wall each dogbone takes from its corner
    back_wall = xb + h;  above = top - zmHi;
    peg_clear = (zc - peg/2) - (zb + bv + peg_proud);          // collar peg tip above the brace's upper edge
    head_relish = top + head_d - (zp3 + bore/2);
    reach_bone = dogbone ? r - (r - 0.05)/sqrt(2) : 0;         // how far a bone runs past a mortise's side
    above_bone = above - reach_bone;  cheek_bone = h - tenon_l/2 - c - reach_bone;
    // Explode, staged as the page does it
    f0 = pp_stage(POSE, 0);  f1 = pp_stage(POSE, 1);  f2 = pp_stage(POSE, 2);  f3 = pp_stage(POSE, 3);
    brace_out = 1.5*s*f0;  peg_out = 1.5*s*f1;  plate_up = 2*s*f2;  collar_out = 2*s*f2;  post_up = 1.2*s*f3;
    assert(POSE >= 0 && POSE <= 1);
    assert(back_wall >= 2 && above_bone >= 2, "post wall beside the collar mortise under 2 mm");
    assert(h + reach <= plate_l, "brace head runs past the plate end");
    assert(peg_clear > 0, "collar peg tip hits the brace");
    assert(head_relish >= 2 && zp1 - bore/2 > th - tenon_d, "a peg bore breaks out of its tenon");
    assert(cheek_bone >= 1.2 && h - ct_w/2 - c >= 1.2, "a mortise cheek is under three 0.4 mm lines");

    module tie() difference() {
        translate([-tie_l, -h, 0]) cube([2*tie_l, s, th]);
        pp_mortise(-tenon_w/2 - c, tenon_w/2 + c, -tenon_l/2 - c, tenon_l/2 + c, th - tenon_d - c, th + EPS,
                   bit_d, dogbone);
        pp_rod_y(0, zp1, bore, -h - EPS, h + EPS);
    }
    module post() translate([0, 0, post_up]) difference() {
        union() {
            translate([-h, -h, th]) cube([s, s, post_h]);
            translate([-tenon_w/2, -tenon_l/2, th - tenon_d]) cube([tenon_w, tenon_l, tenon_d + EPS]);
            translate([-tenon_w/2, -tenon_l/2, top - EPS]) cube([tenon_w, tenon_l, head_d + EPS]);
        }
        // collar mortise, cut from the +x face: plan (y,z), depth along x
        multmatrix([[0, 0, 1, xb], [1, 0, 0, 0], [0, 1, 0, 0]])
            pp_mortise(-ct_w/2 - c, ct_w/2 + c, zmLo, zmHi, 0, h + EPS - xb, bit_d, dogbone);
        pp_rod_y(0, zp1, bore, -h - EPS, h + EPS);
        pp_rod_y(xp2, zc, bore, -h - EPS, h + EPS);
        pp_rod_x(0, zp3, bore, -tenon_w/2 - EPS, tenon_w/2 + EPS);
    }
    module plate() translate([0, 0, plate_up]) difference() {
        translate([-h, -plate_l, top]) cube([s, 2*plate_l, plate_h]);
        pp_mortise(-tenon_w/2 - c, tenon_w/2 + c, -tenon_l/2 - c, tenon_l/2 + c, top - EPS, top + head_d + c,
                   bit_d, dogbone);
        pp_rod_x(0, zp3, bore, -h - EPS, h + EPS);
    }
    module collar() translate([collar_out, 0, 0]) difference() {
        union() {
            translate([h, -collar_w/2, zc - collar_h/2]) cube([collar_l, collar_w, collar_h]);
            translate([xb + c, -ct_w/2, zc - ct_h/2]) cube([h - xb - c + EPS, ct_w, ct_h]);
        }
        pp_rod_y(xp2, zc, bore, -ct_w/2 - EPS, ct_w/2 + EPS);
    }
    // brace profile in (y,z), +y side: foot plumb on the post face, head level under the plate
    module brace(sgn) translate([0, sgn*brace_out, 0]) mirror([0, sgn < 0 ? 1 : 0, 0])
        multmatrix([[0, 0, 1, -brace_w/2], [1, 0, 0, 0], [0, 1, 0, 0]]) linear_extrude(brace_w)
            polygon([[h, zb], [h + reach, top], [h + reach - bv, top], [h, zb + bv]]);
    module peg_foot() pp_rod_y(0, zp1, peg, -plen/2 - peg_out, plen/2 - peg_out);
    module peg_collar() pp_rod_y(xp2, zc, peg, -plen/2 - peg_out, plen/2 - peg_out);
    module peg_plate() pp_rod_x(0, zp3, peg, -plen/2 - peg_out, plen/2 - peg_out);

    if (PART == "tie" || PART == "all") tie();
    if (PART == "post" || PART == "all") post();
    if (PART == "plate" || PART == "all") plate();
    if (PART == "collar" || PART == "all") collar();
    if (PART == "brace_a" || PART == "all") brace(1);
    if (PART == "brace_b" || PART == "all") brace(-1);
    if (PART == "peg_foot" || PART == "all") peg_foot();
    if (PART == "peg_collar" || PART == "all") peg_collar();
    if (PART == "peg_plate" || PART == "all") peg_plate();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tie\",\"post\",\"plate\",\"collar\",\"brace_a\",\"brace_b\",",
        "\"peg_foot\",\"peg_collar\",\"peg_plate\"],",
        "\"bear\":[[\"post\",\"tie\"],[\"plate\",\"post\"],[\"collar\",\"post\"],[\"brace_a\",\"post\"],",
        "[\"brace_a\",\"plate\"],[\"brace_b\",\"post\"],[\"brace_b\",\"plate\"],[\"peg_foot\",\"tie\"],",
        "[\"peg_foot\",\"post\"],[\"peg_collar\",\"post\"],[\"peg_collar\",\"collar\"],[\"peg_plate\",\"plate\"],",
        "[\"peg_plate\",\"post\"]],",
        "\"moves\":[\"post\",\"plate\",\"collar\",\"brace_a\",\"brace_b\",\"peg_foot\",\"peg_collar\",\"peg_plate\"],",
        "\"stays\":[\"tie\"],",
        "\"print\":{\"tie\":\"+z\",\"post\":\"+x\",\"plate\":\"-z\",\"collar\":\"-x\",\"brace_a\":\"+x\",",
        "\"brace_b\":\"+x\",\"peg_foot\":\"+y\",\"peg_collar\":\"+y\",\"peg_plate\":\"+x\"},",
        "\"print_accept\":{\"post\":{\"kind\":\"ledge\",\"upto\":12.0,\"by\":\"Jacob\",\"date\":\"2026-11-01\",\"why\":\"slicer supports under the foot and head tenons\"}},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " tenon=", tenon_w, "x", tenon_l, " mortise=", tenon_w + 2*c, "x",
        tenon_l + 2*c, " foot_engage=", tenon_d, " head_engage=", head_d, " collar_engage=", ct_d,
        " tenon_end_gap=", c, " shoulder_gap=0 back_wall=", back_wall, " post_above_collar_mortise=", above,
        " above_at_dogbone=", above_bone,
        " tie_cheek_at_dogbone=", cheek_bone, " brace_reach=", reach, " brace_seat=", bv, " brace_head_to_plate_end=", plate_l - h - reach,
        " peg=", peg, " bore=", bore, " peg_len=", plen, " head_relish=", head_relish, " collar_peg_clear=", peg_clear,
        " dogbone=", dogbone ? 1 : 0, " dogbone_bite=", bite, " dogbone_corners=", dogbone ? 12 : 0,
        " assembled_h=", pt, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 12, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
purlin_post(EMIT=true);
