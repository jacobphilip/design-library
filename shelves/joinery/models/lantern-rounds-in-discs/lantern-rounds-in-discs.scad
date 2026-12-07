// A6-81 lantern gear (Betz's Mill wallower, HAER PA-64): 24 rounds tenoned through two discs, a band on each rim. mm. 2026-10-20.
// Load: a face cog pushes a round tangentially near its middle; the round carries it as a short beam into both discs through
// its tenons' sides (tenon on hole wall); the discs carry it to the shaft through the 12-faced eye. Bands take the hoop stress.
// Dimensions are web/model.js's (inches, all its ESTIMATES), times SCALE mm/in: 36 in discs 3 in thick, 2 in rounds, 1 1/4 in
// tenons on a 15 1/2 in pitch radius, 9 in clear, 1/2 x 3 in bands, 14.6 in eye. No library: cylinder/polygon only.
// CHOSEN here (not on the page): each shoulder is a 50 deg cone seated in a matching countersink, not a square shoulder, so a
// round prints standing without a flat ledge and centres itself; the countersink is the round's profile offset CLR. TRAVEL too.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (tenons in holes, shoulders in countersinks, bands on rims).
// CNC "hand": one router setup per disc (face up: the eye, dogboned at its 12 corners, and the rim profile); the tenon holes
// are drilled through both discs clamped together and countersunk with a drill-press bit; the rounds and their tenons are
// lathe work. The bands are iron in the mill: printed here, a slip fit (CLR), so glue or a tight print holds them.
// POSE 0 = assembled; 1 = front disc and its band lifted TRAVEL off the tenons (how a worn round is replaced).
// Print (PETG): back disc flat (+z, countersinks up); front disc flipped (-z, countersinks up); bands flat (+z); each round
// standing (+z) on a tenon end: the 3.1 mm tenons stand across the layers, so they are the weak point; watch elephant foot.
// SCALE 2.5 (the page's, 90 mm discs) keeps the coupon small; the grade's ~1:4 is -D SCALE=6.35 (229 mm discs, fits a P1S).
SCALE = 2.5;         // mm per inch of the real wallower (-D SCALE=6.35 is about 1:4; 25.4 is full size)
OD_IN = 36;          // in disc diameter (HAER: wallower 3'-0" dia.)
THICK = 3*SCALE;     // mm disc thickness (page 3 in, ESTIMATED; the real stock is 3 in oak)
N = 24;              // rounds (HAER: 24 rounds)
RD_IN = 2;           // in round diameter (page, ESTIMATED)
TD_IN = 1.25;        // in tenon diameter (page, ESTIMATED)
RP_IN = 15.5;        // in pitch radius of the rounds (page, ESTIMATED)
LEN_IN = 9;          // in clear length between the discs (page, ESTIMATED)
BT_IN = 0.5;         // in band thickness, radial (page, ESTIMATED; band height = THICK)
EYE_IN = 14.6;       // in eye across the flats, 12 faces (page)
SH_ANG = 50;         // deg shoulder cone from the disc face (CHOSEN; >45 so the lower shoulder self-supports)
CLR = 0.20;          // mm clearance per face, UNVERIFIED; never scales
TRAVEL = 1.5*THICK;  // mm front disc lift at POSE 1 (CHOSEN: clears the tenons by half a disc)
BIT_D = 6.35;        // mm router bit (1/4 in), for the eye's dogbones
DOGBONE = true;      // true: dogbone the eye's 12 inside corners; false: square, hand-chiselled
PART = "all";        // back_disc | front_disc | back_band | front_band | round_01..round_24 | all | none
POSE = 0;            // 0 = assembled, 1 = front disc and band lifted TRAVEL
FN_R = 48;           // facets on rounds and their holes (shared, so the faces stay CLR apart)
FN_D = 192;          // facets on disc rims and bands (shared)
EPS = 0.01;          // mm cut overshoot

function lr_names(n) = [for (j = [1:n]) str("round_", j < 10 ? "0" : "", j)];
function lr_join(l, i=0) = i >= len(l) ? "" : str(i > 0 ? "," : "", l[i], lr_join(l, i + 1));
function lr_q(l) = [for (s = l) str("\"", s, "\"")];

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module lantern_rounds_in_discs(scale=SCALE, od_in=OD_IN, thick=THICK, n=N, rd_in=RD_IN, td_in=TD_IN, rp_in=RP_IN,
        len_in=LEN_IN, bt_in=BT_IN, eye_in=EYE_IN, sh_ang=SH_ANG, clr=CLR, travel=TRAVEL, bit_d=BIT_D,
        dogbone=DOGBONE, fn_r=FN_R, fn_d=FN_D, PART=PART, POSE=POSE, EMIT=false) {
    k = scale;  R = od_in*k/2;  t = thick;  rr = rd_in*k/2;  tr = td_in*k/2;  rp = rp_in*k;  L = len_in*k;
    bt = bt_in*k;  H = 2*t + L;  c = clr;  bd = bit_d/2;
    hc = (rr - tr)*tan(sh_ang);           // shoulder cone height
    zs = t + c - hc;                      // lower cone starts here; the full round begins CLR above the disc face
    eyeR = eye_in*k/2/cos(180/12);        // eye vertex radius
    lift = travel*POSE;
    names = lr_names(n);
    pos = function(j) [rp*cos((j + 0.5)*360/n), rp*sin((j + 0.5)*360/n)];
    pitch = 2*PI*rp/n;  gap = pitch - 2*rr;
    edge = R - rp - rr;
    assert(POSE >= 0 && POSE <= 1);
    assert(zs > 0, "shoulder cone runs out of the disc");
    assert(H - 2*zs - 2*hc > 0, "rounds have no body between the cones");
    assert(gap > 2, "rounds closer than 2 mm");
    assert(edge > 2, "under 2 mm of disc beyond the rounds");
    assert(travel > t + c, "front disc does not clear the tenons");
    assert(rp - rr - c > eyeR + 2, "rounds run into the eye");

    // Half profile of a round in (r, z), z = 0 at the back disc's outer face.
    function prof(z0, z1) = [[0, z0], [tr, z0], [tr, zs], [rr, zs + hc], [rr, H - zs - hc], [tr, H - zs], [tr, z1], [0, z1]];
    module round_solid() intersection() {
        rotate_extrude($fn=fn_r) polygon(prof(0, H));
        cube(1e4, center=true);
    }
    // The hole a round needs: its profile, through, offset CLR on every face (tenon wall, cone, end).
    module hole_cut() rotate_extrude($fn=fn_r) intersection() {
        offset(delta=c) polygon(prof(-1, H + 1));
        translate([0, -2]) square([R, H + 4]);
    }
    module eye_cut() {
        v = [for (j = [0:11]) eyeR*[cos((j + 0.5)*30), sin((j + 0.5)*30)]];
        translate([0, 0, -1]) linear_extrude(H + 2) {
            polygon(v);
            // dogbone: centred in the eye on the corner's bisector, its edge 0.05 mm past the corner
            if (dogbone) for (p = v) translate(p*(1 - (bd - 0.05)/eyeR)) circle(r=bd, $fn=32);
        }
    }
    module disc(z0) difference() {
        translate([0, 0, z0]) cylinder(r=R, h=t, $fn=fn_d);
        eye_cut();
        for (j = [0:n - 1]) translate(pos(j)) hole_cut();
    }
    module band(z0) translate([0, 0, z0]) difference() {
        cylinder(r=R + c + bt, h=t, $fn=fn_d);
        translate([0, 0, -1]) cylinder(r=R + c, h=t + 2, $fn=fn_d);
    }

    if (PART == "back_disc" || PART == "all") disc(0);
    if (PART == "back_band" || PART == "all") band(0);
    if (PART == "front_disc" || PART == "all") translate([0, 0, lift]) disc(t + L);
    if (PART == "front_band" || PART == "all") translate([0, 0, lift]) band(t + L);
    for (j = [0:n - 1]) if (PART == names[j] || PART == "all") translate(pos(j)) round_solid();

    if (EMIT) {
        rq = lr_q(names);
        bears = concat([for (s = rq) str("[", s, ",\"back_disc\"]")], [for (s = rq) str("[", s, ",\"front_disc\"]")],
                       ["[\"back_band\",\"back_disc\"]", "[\"front_band\",\"front_disc\"]"]);
        prints = concat(["\"back_disc\":\"+z\"", "\"front_disc\":\"-z\"", "\"back_band\":\"+z\"", "\"front_band\":\"+z\""],
                        [for (s = rq) str(s, ":\"+z\"")]);
        echo("MANIFEST", str("{\"parts\":[\"back_disc\",\"front_disc\",\"back_band\",\"front_band\",", lr_join(rq), "],",
            "\"bear\":[", lr_join(bears), "],\"moves\":[\"front_disc\",\"front_band\"],",
            "\"stays\":[\"back_disc\",\"back_band\",", lr_join(rq), "],\"clr\":", c, ",",
            "\"print\":{", lr_join(prints), "},\"bought\":[]}"));
        echo("DERIVED", str("scale_mm_per_in=", k, " disc_od=", 2*R, " disc_t=", t, " rounds=", n, " round_d=", 2*rr,
            " tenon_d=", 2*tr, " hole_d=", 2*(tr + c), " pitch_r=", rp, " pitch=", pitch, " gap_between_rounds=", gap,
            " clear_len=", L, " round_body=", L - 2*c, " round_len=", H, " cone_h=", hc, " band=", bt, "x", t,
            " band_id=", 2*(R + c), " eye_af=", eye_in*k, " disc_beyond_rounds=", edge, " travel=", travel,
            " overall=", 2*(R + c + bt), "x", H, " fit_verified=0"));
        echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", t, "}"));
    }
}

lantern_rounds_in_discs(EMIT=true);
