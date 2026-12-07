// A6-94 spur cog mortised through the rim's edge, pinned inside (HABS DC-22, Peirce Mill). mm. 2026-10-20.
// Frame: x along the rim (tangential), y across the face, z radial out; the rim's outer edge passes through the
// origin, the wheel's centre at z=-R1. Load: the stone nut's tooth pushes the head ±x; the shank bears on the
// mortise's x cheeks; the head's shoulders bear -z on the rim's edge; the pin bears +z on the inner face. No library.
// From web/model.js, in inches times SCALE: rim radii 29.5/34.86, face 8, head 1.8 proud, 1.1 root, 0.6 tip, 85 cogs
// (the assembly's reading); shank 0.75 x 6, tail 1.5, pin 0.4 are ESTIMATED there (the sheets draw no shank or pin).
// CHOSEN here: SCALE 8 (a 6.35 bit fits the 0.75 in mortise), SPAN 1 pitch, not the page's 3, so the inner face is
// flat to within a layer and the segment prints standing; the pin's seat gap is set so it slides out under the arc.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. POSE 0..0.5 drives the pin out along -x, 0.5..1 lifts the cog.
// CNC "2". Rim: setup 1 face down, the sector profiled through; setup 2 outer edge up, the through mortise, four
// dogbones. Cog: setup 1 held upright head down, the shank cut round to the shoulder plane (its inside corner is
// horizontal, so a flat bit leaves it square); setup 2 on its head's end, the two flanks. The pin hole is drilled,
// and the pin is round dowel stock: neither is a router cut. DOGBONE=false is the hand-chopped mortise.
// Print (PETG): rim as modelled (+z), inner face down, mortise vertical. Cog upside down (-z), head tip on the bed,
// flanks 7.9 deg off vertical, shoulders face up; the 3.6 mm pin hole bridges. Pin standing on its end (+x).
// Layers cross the cog's shank: a fit coupon, not a strength test.
SCALE = 8;           // mm per inch (-D SCALE=25.4 is full size; the page's slider runs 3..8)
R0_IN = 29.5;        // in, rim inner radius (assembly)
R1_IN = 34.86;       // in, rim outer radius (assembly)
FACE_IN = 8;         // in, rim face width, y (assembly)
COGS = 85;           // cogs round the wheel (HABS DC-22 sheet 3)
SPAN = 1;            // pitches of rim in the segment (CHOSEN; the page draws 3)
HP_IN = 1.8;         // in, head proud of the rim's edge (assembly)
HW0_IN = 1.1;        // in, head thickness at its root (assembly)
HW1_IN = 0.6;        // in, head thickness at its tip (assembly)
SW_IN = 0.75;        // in, shank thickness, x (ESTIMATED on the page)
SL_IN = 6;           // in, shank width, y (ESTIMATED on the page)
TAIL_IN = 1.5;       // in, tail inside the rim (ESTIMATED on the page)
PIN_IN = 0.4;        // in, pin diameter (ESTIMATED on the page)
CLR = 0.20;          // mm per face: mortise, shoulders, pin hole and pin seat, UNVERIFIED; does not scale
BIT_D = 6.35;        // mm router bit (1/4 in flat end mill)
DOGBONE = true;      // true: the mortise's four corners relieved for the bit; false: square, hand-chopped
PART = "all";        // rim | cog | pin | all | none
POSE = 0;            // 0 = cog seated and pinned; 0.5 = pin out; 1 = cog lifted clear of the rim
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// The rim's annular sector in (x, z), about (0, -r1), half angle phi.
function a6_94_arc(r, a0, a1, r1, n=48) = [for (i = [0:n]) let(a = a0 + (a1 - a0)*i/n) [r*sin(a), -r1 + r*cos(a)]];
// Through mortise, radial (z), with the bit's dogbones centred in the cut-away on each corner's bisector.
module a6_94_mortise_cut(mx, my, t, bit_d=BIT_D, dogbone=DOGBONE) {
    r = bit_d/2;  o = (r - 0.05)/sqrt(2);
    translate([-mx, -my, -t - 1]) cube([2*mx, 2*my, t + 2]);
    if (dogbone) for (sx = [-1, 1], sy = [-1, 1])
        translate([sx*(mx - o), sy*(my - o), -t - 1]) cylinder(r=r, h=t + 2);
}

module spur_cog_rim_edge(scale=SCALE, r0_in=R0_IN, r1_in=R1_IN, face_in=FACE_IN, cogs=COGS, span=SPAN,
        hp_in=HP_IN, hw0_in=HW0_IN, hw1_in=HW1_IN, sw_in=SW_IN, sl_in=SL_IN, tail_in=TAIL_IN, pin_in=PIN_IN,
        clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    k = scale;  c = clr;
    R1 = r1_in*k;  R0 = r0_in*k;  T = R1 - R0;  W = face_in*k/2;
    hp = hp_in*k;  h0 = hw0_in*k/2;  h1 = hw1_in*k/2;  sw = sw_in*k/2;  sl = sl_in*k/2;
    tail = tail_in*k;  pr = pin_in*k/2;
    pitch = 2*PI*R1/cogs;  phi = span*pitch/2/R1*180/PI;      // deg, half the segment's angle
    mx = sw + c;  my = sl + c;                                  // the mortise's half sizes
    pl = sw + c + 2*pr;                                         // pin half length: 2*pr past the tail each side
    zi = function(x) -R1 + sqrt(R0*R0 - x*x);                   // the inner face's height at x
    z_pt = -R1 + R0*cos(phi) - c;                               // pin top: c under the inner face's lowest point
    pz = z_pt - pr;                                             // pin axis
    pull = pl + sw + c + 2;                                     // pin travel along -x, clear of the tail by 2
    lift = T + tail + hp;                                       // cog travel along +z, clear of the rim
    p_pin = min(POSE, 0.5)*2;  p_cog = max(POSE - 0.5, 0)*2;
    sag = R0 - R0*cos(phi);                                     // inner face's rise from its ends to x=0
    seat_pin = zi(pl) - z_pt;                                   // pin to rim at its nearest, the pin's ends, at rest
    shoulder_x = h0 - mx;  shoulder_y = W - c - my;
    wall = (pz - pr - c) - (-T - tail);                         // tail left under the pin hole
    cheek = R0*sin(phi) - mx - (dogbone ? (bit_d/2 - (bit_d/2 - 0.05)/sqrt(2)) : 0);
    assert(POSE >= 0 && POSE <= 1);
    assert(!dogbone || 2*mx >= bit_d, "the bit does not fit the mortise");
    assert(cheek >= 1.2, "a mortise cheek is under three 0.4 mm lines");
    assert(shoulder_x > 0 && shoulder_y > 0, "the head has no shoulder");
    assert(pl < R0*sin(phi), "the pin runs past the segment's inner face");
    assert(wall >= 2*pr, "under one pin of wood behind the pin");

    module rim() difference() {
        rotate([90, 0, 0]) linear_extrude(height=2*W, center=true)
            polygon(concat(a6_94_arc(R1, -phi, phi, R1), a6_94_arc(R0, phi, -phi, R1)));
        a6_94_mortise_cut(mx, my, T + 1, bit_d, dogbone);
    }
    module cog() difference() {
        union() {
            rotate([90, 0, 0]) linear_extrude(height=2*(W - c), center=true)
                polygon([[-h0, c], [h0, c], [h1, c + hp], [-h1, c + hp]]);
            translate([-sw, -sl, -T - tail]) cube([2*sw, 2*sl, T + tail + c + 1]);
        }
        translate([0, 0, pz]) rotate([0, 90, 0]) cylinder(r=pr + c, h=2*sw + 2, center=true);
    }
    module pin() translate([0, 0, pz]) rotate([0, 90, 0]) cylinder(r=pr, h=2*pl, center=true);

    if (PART == "rim" || PART == "all") rim();
    if (PART == "cog" || PART == "all") translate([0, 0, lift*p_cog]) cog();
    if (PART == "pin" || PART == "all") translate([-pull*p_pin, 0, 0]) pin();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rim\",\"cog\",\"pin\"],\"bear\":[[\"cog\",\"rim\"],[\"pin\",\"cog\"],[\"pin\",\"rim\"]],",
        "\"moves\":[\"pin\",\"cog\"],\"stays\":[\"rim\",\"cog\"],",
        "\"motion_windows\":{\"cog_stays\":[[0,0.5]],\"cog_moves\":[0.5,1]},",
        "\"print\":{\"rim\":\"+z\",\"cog\":\"-z\",\"pin\":\"+x\"},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("scale=", k, " R0=", R0, " R1=", R1, " rim_depth=", T, " face=", 2*W,
        " pitch=", pitch, " span_chord=", 2*R1*sin(phi), " inner_sag=", sag,
        " head=", 2*h0, "-", 2*h1, "x", hp, " shank=", 2*sw, "x", 2*sl, " mortise=", 2*mx, "x", 2*my,
        " shoulder_x=", shoulder_x, " shoulder_y=", shoulder_y, " cheek=", cheek, " tail=", tail,
        " pin=", 2*pr, "x", 2*pl, " pin_hole=", 2*(pr + c), " pin_seat_gap=", seat_pin, " wood_behind_pin=", wall,
        " cog_play_out=", c + seat_pin," pull=", pull, " lift=", lift,
        " dogbone=", dogbone ? 1 : 0, " dogbone_corners=", dogbone ? 4 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", 2*W, "}"));
}
spur_cog_rim_edge(EMIT=true);
