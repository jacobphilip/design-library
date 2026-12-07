// A4-20 grown knee (kne): a deck beam, a hull frame and a curved knee pegged to both with two trenails. mm. 2026-10-20.
// Frame (web/model.js): beam along +x on z=0, frame below leaning out to -x at ANGLE, knee on the beam's -y side,
// trenails along +y. Load: the beam bears -z on the frame's level top; a moment opening the corner goes through
// the two trenails (in shear across their bores) and round the knee's bend. Nothing resists the knee pulling off -y.
// From web/model.js: 20 x 20 timber, beam 60, frame 60, knee arm 14 / 8 thick reaching 35 along x and 40 down,
// 95 deg, trenail 5 at x 25 and 30 down, the throat a quadratic curve. Every length is that ratio of STOCK.
// MEASURED: nothing. CLR 0.20 per face (bores radial, knee side, beam seat) is UNVERIFIED.
// Chosen, not from the page: the trenail's bed flat (FLAT), 16 throat segments, $fn, POSE travel = page open 25.
// CNC "1": beam, frame and knee are each one through profile cut from flat stock face down (beam and frame from
// STOCK, knee from KNEE_T); the bores drilled from the same face. No square inside corner exists: the throat is a
// curve of radius >= BIT_D/2 (asserted) and the knee's 5 deg outer kink is obtuse, so DOGBONE changes nothing.
// A BIT_D 6.35 bit can't cut a 5.4 bore: drill it. No library: polygon, cylinder, linear_extrude only.
// Print (PETG): beam, frame and knee flat on their -y faces (+y), bend in the bed plane so the lines run round it
// like grown grain; bores stand vertical. Trenails lie along y on a flat (+z) so shear crosses the layers, not
// along them. Watch elephant foot in the bores: it's on every bed face. A coupon tests fit, not a hull.
STOCK = 20;            // mm timber section, beam depth and width (page 20; -D STOCK=200 is a ship-scale 200 mm frame)
LEN = 3*STOCK;         // mm beam length past the frame face, and frame length (page 60)
KNEE_L = 1.75*STOCK;   // mm knee's horizontal arm reach along x (page 35)
KNEE_DROP = 2*STOCK;   // mm knee's vertical arm reach below the beam (page 40)
KNEE_T = 0.4*STOCK;    // mm knee thickness along y, its stock (page 8)
ARM = 0.7*STOCK;       // mm knee arm width (page 14)
ANGLE = 95;            // deg beam to frame (page 95)
PEG = 0.25*STOCK;      // mm trenail diameter (page 5)
PEG_X = 1.25*STOCK;    // mm beam trenail along x from the frame face (page 25)
PEG_DROP = 1.5*STOCK;  // mm frame trenail below the beam (page 30)
FLAT = 0.65;           // trenail bed flat, as a fraction of its radius below its axis (chosen; keeps faces <= 45 deg)
CLR = 0.20;            // mm clearance per face: bores (radial), knee side gap, beam seat gap; UNVERIFIED
OPEN = 25;             // mm knee travel -y at POSE 1 (page open slider max); trenails go twice as far
BIT_D = 6.35;          // mm router bit, 1/4 in
DOGBONE = true;        // no square inside corner here; kept for the CNC convention, it changes nothing
PART = "all";          // beam | frame | knee | peg_a | peg_b | all | none
POSE = 0;              // 0 = assembled, pegs driven flush; 1 = knee off OPEN along -y, pegs withdrawn 2*OPEN

function gk_area(p) = 0.5*abs(gk_cross(p, 0));
function gk_cross(p, i) = i >= len(p) ? 0
    : p[i][0]*p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0]*p[i][1] + gk_cross(p, i + 1);
function gk_bez(a, b, c, t) = (1 - t)*(1 - t)*a + 2*(1 - t)*t*b + t*t*c;
function gk_rad(a, b, c, t) = let(d = 2*(1 - t)*(b - a) + 2*t*(c - b), dd = 2*(c - 2*b + a))
    pow(norm(d), 3)/abs(d[0]*dd[1] - d[1]*dd[0]);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module grown_knee(stock=STOCK, len_=LEN, knee_l=KNEE_L, knee_drop=KNEE_DROP, knee_t=KNEE_T, arm=ARM,
        angle=ANGLE, peg=PEG, peg_x=PEG_X, peg_drop=PEG_DROP, flat=FLAT, clr=CLR, open=OPEN, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    h = stock;  w = stock;  k = tan(angle - 90);
    cx = -h/2;  cz = h/2;  a = arm/2;  r = peg/2 + clr;  pr = peg/2;  fn = 48;
    holes = [[peg_x, cz], [cx - k*peg_drop, -peg_drop]];        // beam bore, frame bore (xz)
    front = -w/2 - clr;                                         // knee's inner face, CLR off the timbers
    peg_y0 = front - knee_t;  peg_len = w/2 - peg_y0;           // trenail flush with both outer faces
    beam_p = [[-h, 0], [len_, 0], [len_, h], [-h, h]];
    frame_p = [[-h, -clr], [0, -clr], [-k*len_, -len_ - clr], [-h - k*len_, -len_ - clr]];
    zb = -knee_drop;  st = [cx - k*arm + a, -arm];  ctl = [cx + a, cz - a];  en = [cx + arm, cz - a];
    knee_p = concat([[knee_l, cz + a], [cx - a, cz + a], [cx - a, 0], [cx + k*zb - a, zb], [cx + k*zb + a, zb], st],
        [for (i = [1:16]) gk_bez(st, ctl, en, i/16)], [[knee_l, cz - a]]);
    throat_r = min([for (i = [0:32]) gk_rad(st, ctl, en, i/32)]);
    lig = a - r;  dk = open*POSE;  dp = 2*open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(dogbone == true || dogbone == false);
    assert(throat_r >= bit_d/2, "knee throat tighter than the router bit");
    assert(lig >= 1.2, "knee bore ligament under three 0.4 mm lines");
    assert(peg_x + r < knee_l && peg_drop + r < knee_drop, "a bore leaves its knee arm");
    assert(peg_x - r > 0 && peg_x + r < len_ && r < h/2, "beam bore leaves the beam");
    assert(peg_drop - r > clr && peg_drop + r < len_, "frame bore leaves the frame");
    assert(flat > 0 && flat < sqrt(2)/2, "flat must keep the underside within 45 deg");

    module slab(p, bores, t, y0) translate([0, y0 + t, 0]) rotate([90, 0, 0]) linear_extrude(t)
        difference() { polygon(p); for (q = bores) translate(q) circle(r=r, $fn=fn); }
    module trenail(q) translate([q[0], peg_y0 - dp, q[1]]) rotate([-90, 0, 0]) linear_extrude(peg_len)
        intersection() { circle(r=pr, $fn=fn); translate([-pr, -pr]) square([2*pr, pr + flat*pr]); }
        // rotate([-90,0,0]) maps 2D +y to -z: the flat faces -z, the bed, when printed +z
    if (PART == "beam" || PART == "all") slab(beam_p, [holes[0]], w, -w/2);
    if (PART == "frame" || PART == "all") slab(frame_p, [holes[1]], w, -w/2);
    if (PART == "knee" || PART == "all") translate([0, -dk, 0]) slab(knee_p, holes, knee_t, front - knee_t);
    if (PART == "peg_a" || PART == "all") trenail(holes[0]);
    if (PART == "peg_b" || PART == "all") trenail(holes[1]);

    bore = PI*r*r;
    v_beam = (gk_area(beam_p) - bore)*w;  v_frame = (gk_area(frame_p) - bore)*w;
    v_knee = (gk_area(knee_p) - 2*bore)*knee_t;
    v_peg = (PI - (acos(flat)*PI/180 - flat*sqrt(1 - flat*flat)))*pr*pr*peg_len;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"beam\",\"frame\",\"knee\",\"peg_a\",\"peg_b\"],",
        "\"bear\":[[\"beam\",\"frame\"],[\"knee\",\"beam\"],[\"knee\",\"frame\"],[\"peg_a\",\"beam\"],",
        "[\"peg_a\",\"knee\"],[\"peg_b\",\"frame\"],[\"peg_b\",\"knee\"]],",
        "\"moves\":[\"knee\",\"peg_a\",\"peg_b\"],\"stays\":[\"beam\",\"frame\"],",
        "\"print\":{\"beam\":\"+y\",\"frame\":\"+y\",\"knee\":\"+y\",\"peg_a\":\"+z\",\"peg_b\":\"+z\"},",
        "\"bought\":[],\"clr\":", clr, ",\"analytic\":{\"beam\":", v_beam, ",\"frame\":", v_frame,
        ",\"knee\":", v_knee, ",\"peg_a\":", v_peg, ",\"peg_b\":", v_peg, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " angle=", angle, " lean_per_mm=", k, " knee_t=", knee_t,
        " arm=", arm, " peg=", peg, " bore=", 2*r, " peg_len=", peg_len, " ligament=", lig,
        " throat_r_min=", throat_r, " bit_r=", bit_d/2, " seat_gap=", clr, " side_gap=", clr,
        " seat_mm2=", h*w, " knee_face_mm2=", gk_area(knee_p), " knee_off=", dk, " peg_out=", dp,
        " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
grown_knee(EMIT=true);
