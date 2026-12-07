// A6-19 tongue-and-fork ridge: one rafter's tongue in the other's open fork, a square peg across. mm. 2026-10-20.
// Frame (web/model.js): elevation in xz, apex at x=0, rafter L to -x, rafter R to +x, rafter width along y.
// Load: opposed rafter compression ±x through L's plumb shoulders (x=-c) onto R's cheek ends (x=0); transverse
// misalignment ±y through the tongue faces on the fork cheeks. The peg (along y) only holds the pair together.
// From web/model.js: section 20, legs 2.5 sections, 6:12, tongue 0.4 (8 in an 8.4 slot, cheeks 5.8), engagement
// 0.8, peg 0.2 (4 in 4.4), plumb shoulders and the page's peg length 1.5 sections. Every length follows STOCK; CLR not.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. POSE: peg out first (0..0.5), then rafter L parts -x.
// CNC "2" (the grade says "1"; the y peg bore crosses the fork, so one face can't reach both). Each rafter:
// setup 1 on its side, bit along y: the xz profile (L's includes the tongue outline) and the peg bore through.
// Setup 2 held plumb, bit along z: R's fork slot through the depth, L's two cheek wastes; every inside corner
// (slot root, tongue root) dogboned in the cut-away. At the coupon the 6.35 bit relieves the whole 8.4 slot root
// and leaves 1.5 mm of flat shoulder per side (DERIVED); full size it is small. DOGBONE=false: hand-cut, square.
// No library: polygon, cube, cylinder only. Chosen, not from the page: the dogbones, $fn, the print directions.
// Print (PETG): rafter L standing on its far end (+x), tongue up; rafter R on its far end (-x), fork open
// upward, so neither has a ledge. The peg bores print as 4.4 mm bridges. Peg flat (+z). Watch the fork cheeks
// splitting from the root and the tongue root: layers cross both. A fit coupon, not a roof load.
STOCK = 20;          // mm rafter section, y width and plumb depth (page 20; -D STOCK=38.1 is a 2x4's narrow face, CHOSEN)
LEG = 2.5*STOCK;     // mm each rafter's horizontal length from the apex (page 2.5 sections)
RISE = 6;            // pitch, rise per 12 of run (page 6:12; 12 is the other choice)
TONGUE = 0.4*STOCK;  // mm tongue thickness, y (page 0.4)
ENGAGE = 0.8*STOCK;  // mm fork depth along x, apex to root (page 0.8)
PEG = 0.2*STOCK;     // mm square peg side (page 0.2)
PEG_L = 1.5*STOCK;   // mm peg length along y (page 1.5 sections)
CLR = 0.20;          // mm clearance per face: shoulders, tongue end, tongue faces, peg bores; UNVERIFIED
WITHDRAW = 2*STOCK;  // mm peg travel -y (page explode 2 sections)
PART_X = LEG;        // mm rafter L travel -x (page explode one leg)
BIT_D = 6.35;        // mm router bit, 1/4 in flat end mill
DOGBONE = true;      // false: square inside corners, the sawn and chiselled version
PART = "all";        // rafter_l | rafter_r | peg | all | none
POSE = 0;            // 0 = assembled and pegged, CLR on every fitted face; 0.5 = peg out; 1 = rafter L parted

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module tongue_and_fork_ridge(stock=STOCK, leg=LEG, rise=RISE, tongue=TONGUE, engage=ENGAGE, peg=PEG,
        peg_l=PEG_L, clr=CLR, withdraw=WITHDRAW, part_x=PART_X, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  c = clr;  h = s/2;  w = tongue/2;  t = engage;  L = leg;  m = rise/12;
    hs = peg/2 + c;                                   // half side of the square peg bore
    px = t/2;  pz = -m*px;                            // peg axis, in the elevation
    wall = h - w - c;                                 // fork cheek thickness
    r = bit_d/2;  d = (r - 0.05)/sqrt(2);  bite = r*sqrt(2);  fn = 32;
    function band(a, b) = [[a, -m*a - h], [b, -m*b - h], [b, -m*b + h], [a, -m*a + h]];   // rafter R's slope
    left = [[-L, -m*L - h], [-c, -h], [-c, h], [-L, -m*L + h]];                           // rafter L's leg
    hole = [[px - hs, pz - hs], [px + hs, pz - hs], [px + hs, pz + hs], [px - hs, pz + hs]];
    p1 = min(1, 2*POSE);  p2 = max(0, 2*POSE - 1);
    assert(POSE >= 0 && POSE <= 1);
    assert(wall >= 2, "fork cheek under 2 mm");
    assert(!dogbone || tongue + 2*c >= bit_d, "the bit does not fit the fork slot");
    assert(!dogbone || h - w > bite + 1, "the tongue-root dogbone takes the whole shoulder");
    assert(px - hs > bite - c + 0.5 && t - c - (px + hs) >= peg, "peg bore crowds the dogbones or the tongue end");
    assert(peg_l > s, "peg shorter than the fork");
    assert(dogbone == true || dogbone == false);

    module xz(pts, y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) polygon(pts);
    module bore() xz(hole, -s, s);
    // A BIT_D circle centred in the cut-away on the corner's bisector (sy, sx: directions into the cut-away).
    module dog(x, y, sx, sy) translate([x + sx*d, y + sy*d, -2*s]) cylinder(r=r, h=4*s, $fn=fn);

    module rafter_l() translate([-part_x*p2, 0, 0]) difference() {
        union() { xz(left, -h, h);  xz(band(-c, t - c), -w, w); }
        bore();
        if (dogbone) for (sy = [-1, 1]) dog(-c, sy*w, 1, sy);
    }
    module rafter_r() difference() {
        xz(band(0, L), -h, h);
        translate([-1, -w - c, -2*s]) cube([t + 1, 2*(w + c), 4*s]);    // the open fork, through the depth
        bore();
        if (dogbone) for (sy = [-1, 1]) dog(t, sy*(w + c), -1, -sy);
    }
    module pegp() translate([px - peg/2, -peg_l/2 - withdraw*p1, pz - peg/2]) cube([peg, peg_l, peg]);

    if (PART == "rafter_l" || PART == "all") rafter_l();
    if (PART == "rafter_r" || PART == "all") rafter_r();
    if (PART == "peg" || PART == "all") pegp();

    // Analytic volumes: every profile is 2h deep plumb, so area x width; a dogbone takes r^2(pi/2-1) of area.
    a_dog = dogbone ? r*r*(PI/2 - 1) : 0;  b2 = 4*hs*hs;
    v_l = (L - c)*2*h*s + t*2*h*2*w - b2*2*w - 2*a_dog*2*h;
    v_r = L*2*h*s - t*2*h*2*(w + c) - b2*2*wall - 2*a_dog*2*h;
    v_peg = peg*peg*peg_l;
    land = dogbone ? h - w - bite : h - w;                       // flat shoulder left per side, y
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rafter_l\",\"rafter_r\",\"peg\"],",
        "\"bear\":[[\"rafter_l\",\"rafter_r\"],[\"peg\",\"rafter_l\"],[\"peg\",\"rafter_r\"]],",
        "\"moves\":[\"rafter_l\",\"peg\"],\"stays\":[\"rafter_r\"],",
        "\"print\":{\"rafter_l\":\"+x\",\"rafter_r\":\"-x\",\"peg\":\"+z\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"rafter_l\":", v_l, ",\"rafter_r\":", v_r, ",\"peg\":", v_peg, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " pitch=", rise, ":12 tongue=", 2*w, " slot=", 2*(w + c),
        " cheek=", wall, " engage=", t, " peg=", peg, " bore=", 2*hs, " peg_l=", peg_l, " peg_at=[", px, ",", pz, "]",
        " shoulder_gap=", c, " tongue_end_gap=", c, " shoulder_land_per_side=", land,
        " shoulder_mm2=", 2*land*2*h, " dog_bite=", dogbone ? bite : 0,
        " slot_root_relieved=", dogbone && 2*bite >= 2*(w + c) ? 1 : 0,
        " peg_out=", withdraw*p1, " rafter_l_out=", part_x*p2, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
tongue_and_fork_ridge(EMIT=true);
