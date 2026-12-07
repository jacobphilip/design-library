// A6-78 cog-wheel rim of lapped segments, pegged, on an arm: a 54° window of the rim. mm. 2026-10-20.
// Rim lies flat, wheel axis +z through the origin, rim face +z. Back course: two segments butted at J0; face
// course over it, its butts SEG/2 either side, so every butt is lapped by a whole segment of the other course.
// Treenails in two rows through both courses, and on through the arm where it lies under the back face.
// Load: the cogs' tangential drive on the face course crosses each butt as shear on the treenails (their sides
// on the holes' walls) and friction on the lap faces; the arm takes it to the shaft. Butts never bear (CLR gap).
// Sizes are web/model.js's (inches x SCALE): R 47, rim 12 deep (ESTIMATED), two 3-in courses (ESTIMATED),
// 36° segments (ESTIMATED), 1-in treenails, arm 6 x 5 (ESTIMATED). Cogs (A6-79) left out. No library.
// CHOSEN, not from the page: a treenail runs on through the arm only where its hole leaves MIN_WALL of arm each
// side (the inner row); the outer row over the arm stops on the arm's face (the page's test was the inner row).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED: each butt, between courses, course to arm, round each peg.
// CNC "1": every piece from one face of flat stock: outside profile and drilled peg holes. No inside corner,
// so DOGBONE cuts nothing. At SCALE 2 the 2.4 mm holes are drilled (smaller than BIT_D); full size, routed.
// Print (PETG): segments and arm flat on a broad face (+z); treenails standing (+z): 2 mm pins up to 22 mm
// tall, so print them together with a brim, or raise SCALE. Pegs go in dry; tight in wood, slip-fit here.
// POSE 0 assembled; POSE 1 exploded +z as the page: treenails out, face course, back course; the arm stays.
SCALE = 2;           // mm per inch of the real wheel (the page's 2); -D SCALE=25.4 is full size
RO = 47;             // in, rim outer radius (7'-10" wheel)
RI = 35;             // in, rim inner radius (12 in deep, ESTIMATED)
T = 3;               // in, one course's thickness (6 in rim as two courses, ESTIMATED)
SEG = 36;            // deg, one segment's arc (ten to the round, ESTIMATED)
J0 = 3;              // deg, the back course's butt; the face course's butts are J0 ± SEG/2
W0 = -24;            // deg, window's west end
W1 = 30;             // deg, window's east end
PEG = 1;             // in, treenail diameter
ROW_I = 37.5;        // in, inner treenail row radius
ROW_O = 44.5;        // in, outer treenail row radius
PEG_A0 = -18;        // deg, first treenail angle
PEG_STEP = 6;        // deg, treenail pitch (one between each pair of cogs)
N_PEG = 8;           // treenails per row in the window
ARM_A = 9;           // deg, arm centreline
ARM_W = 6;           // in, arm width
ARM_D = 5;           // in, arm depth (z)
ARM_R0 = 24;         // in, arm's inner end (radius) in the window
ARM_SHORT = 1;       // in, arm end short of the rim's outer edge
MIN_WALL = 0.8;      // mm, arm left each side of a treenail hole for the peg to run through it (two 0.4 lines)
CLR = 0.20;          // mm clearance per face, UNVERIFIED; never scales
BIT_D = 6.35;        // mm router bit
DOGBONE = true;      // no inside corner here, so this changes nothing
N_ARC = 24;          // facets along each segment's arc
FN = 24;             // facets round a treenail and its hole
EXPLODE = 2;         // courses of lift for the back course at POSE 1 (face 2x, treenails 4x, as the page)
PART = "all";        // back_west | back_east | face_west | face_lap | face_east | arm | peg_i1..peg_i8 | peg_o1..peg_o8 | all | none
POSE = 0;            // 0 assembled, 1 exploded +z

function _join(l, i=0) = i >= len(l) ? "" : str(i ? "," : "", l[i], _join(l, i + 1));
function _q(s) = str("\"", s, "\"");

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module cog_rim_lapped_segments(scale=SCALE, ro=RO, ri=RI, t=T, seg=SEG, j0=J0, w0=W0, w1=W1, peg=PEG,
        row_i=ROW_I, row_o=ROW_O, peg_a0=PEG_A0, peg_step=PEG_STEP, n_peg=N_PEG, arm_a=ARM_A, arm_w=ARM_W,
        arm_d=ARM_D, arm_r0=ARM_R0, arm_short=ARM_SHORT, min_wall=MIN_WALL, clr=CLR, bit_d=BIT_D,
        dogbone=DOGBONE, n_arc=N_ARC, fn=FN, explode=EXPLODE, PART=PART, POSE=POSE, EMIT=false) {
    k = scale;  c = clr;
    Ro = ro*k;  Ri = ri*k;  th = t*k;  pr = peg*k/2;
    hr = pr + c/cos(180/fn);                      // hole: its flats CLR off the peg's corners
    aw = arm_w*k;  ad = arm_d*k;  aL0 = arm_r0*k;  aL1 = Ro - arm_short*k;
    J = [j0, j0 - seg/2, j0 + seg/2];             // back butt, face butts west and east
    zf = th + c;                                  // face course's underside
    pa = [for (i = [0:n_peg - 1]) peg_a0 + i*peg_step];
    rows = [row_i*k, row_o*k];
    off_arm = function(r, a) abs(r*sin(a - arm_a));                       // peg centre to arm centreline
    along_arm = function(r, a) r*cos(a - arm_a);
    through = function(r, a) off_arm(r, a) + hr + min_wall <= aw/2 && along_arm(r, a) - hr >= aL0
                             && along_arm(r, a) + hr <= aL1;
    gap = function(r, a, j) r*sin(abs(a - j)) - c/2 - hr;                 // hole edge to a butt face
    min_gap = min([for (r = rows, a = pa, j = J) gap(r, a, j)]);
    names = [for (ri_ = [0:1], i = [0:n_peg - 1]) str(ri_ ? "peg_o" : "peg_i", i + 1)];
    assert(POSE >= 0 && POSE <= 1);
    assert(min_gap >= 1.2, "a treenail hole comes within three lines of a butt");
    assert(w0 < J[1] && J[2] < w1, "the face course's butts fall outside the window");
    for (a = pa) assert(a > w0 && a < w1 && abs(a - J[0]) > 1 && abs(a - J[1]) > 1 && abs(a - J[2]) > 1);

    lift_b = explode*th*POSE;  lift_f = 2*explode*th*POSE;  lift_p = 4*explode*th*POSE;

    // annular segment a0..a1; an end that is a butt is drawn back CLR/2, square to its radial line
    function eoff(R, a, s, j) = a + (j ? s*asin(c/2/R) : 0);
    module segment(a0, a1, j0_, j1_, z) {
        pts = concat(
            [for (i = [0:n_arc]) let(b0 = eoff(Ro, a0, 1, j0_), b1 = eoff(Ro, a1, -1, j1_), b = b0 + (b1 - b0)*i/n_arc)
                [Ro*cos(b), Ro*sin(b)]],
            [for (i = [n_arc:-1:0]) let(b0 = eoff(Ri, a0, 1, j0_), b1 = eoff(Ri, a1, -1, j1_), b = b0 + (b1 - b0)*i/n_arc)
                [Ri*cos(b), Ri*sin(b)]]);
        translate([0, 0, z]) difference() {
            linear_extrude(th) polygon(pts);
            for (r = rows, a = pa) if (a > a0 + 1 && a < a1 - 1)
                translate([r*cos(a), r*sin(a), -1]) cylinder(r=hr, h=th + 2, $fn=fn);
        }
    }
    module arm() difference() {
        rotate([0, 0, arm_a]) translate([aL0, -aw/2, -ad - c]) cube([aL1 - aL0, aw, ad]);
        for (r = rows, a = pa) if (through(r, a))
            translate([r*cos(a), r*sin(a), -ad - c - 1]) cylinder(r=hr, h=ad + 2, $fn=fn);
    }
    function peg_z0(r, a) = through(r, a) ? -ad - c : 0;
    module treenail(r, a) translate([r*cos(a), r*sin(a), peg_z0(r, a)])
        cylinder(r=pr, h=2*th + c - peg_z0(r, a), $fn=fn);

    if (PART == "back_west" || PART == "all") translate([0, 0, lift_b]) segment(w0, J[0], false, true, 0);
    if (PART == "back_east" || PART == "all") translate([0, 0, lift_b]) segment(J[0], w1, true, false, 0);
    if (PART == "face_west" || PART == "all") translate([0, 0, lift_f]) segment(w0, J[1], false, true, zf);
    if (PART == "face_lap" || PART == "all") translate([0, 0, lift_f]) segment(J[1], J[2], true, true, zf);
    if (PART == "face_east" || PART == "all") translate([0, 0, lift_f]) segment(J[2], w1, true, false, zf);
    if (PART == "arm" || PART == "all") arm();
    for (ri_ = [0:1], i = [0:n_peg - 1]) if (PART == names[ri_*n_peg + i] || PART == "all")
        translate([0, 0, lift_p]) treenail(rows[ri_], pa[i]);

    // which face piece each treenail bears in
    face_of = function(a) a < J[1] ? "face_west" : a < J[2] ? "face_lap" : "face_east";
    segs = ["back_west", "back_east", "face_west", "face_lap", "face_east"];
    parts = concat(segs, ["arm"], names);
    bear = concat([["back_west", "back_east"], ["face_lap", "back_west"], ["face_lap", "back_east"],
                   ["back_east", "arm"]],
                  [for (ri_ = [0:1], i = [0:n_peg - 1]) [names[ri_*n_peg + i], face_of(pa[i])]]);
    arm_pegs = [for (ri_ = [0:1], i = [0:n_peg - 1]) if (through(rows[ri_], pa[i])) names[ri_*n_peg + i]];
    if (EMIT) echo("MANIFEST", str("{\"parts\":[", _join([for (p = parts) _q(p)]), "],",
        "\"bear\":[", _join([for (b = bear) str("[", _q(b[0]), ",", _q(b[1]), "]")]), "],",
        "\"moves\":[", _join([for (p = concat(segs, names)) _q(p)]), "],\"stays\":[\"arm\"],",
        "\"print\":{", _join([for (p = parts) str(_q(p), ":\"+z\"")]), "},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("scale=", k, " Ro=", Ro, " Ri=", Ri, " course=", th, " rim_thick=", 2*th + c,
        " butts_deg=", J, " breaks_joint_deg=", seg/2, " peg_d=", 2*pr, " hole_d=", 2*hr,
        " peg_len_rim=", 2*th + c, " peg_len_arm=", 2*th + 2*c + ad, " pegs_through_arm=", arm_pegs,
        " min_hole_to_butt=", min_gap, " arm=", aw, "x", ad, "x", aL1 - aL0,
        " explode_lift=", [explode*th, 2*explode*th, 4*explode*th], " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", th, "}"));
}
cog_rim_lapped_segments(EMIT=true);
