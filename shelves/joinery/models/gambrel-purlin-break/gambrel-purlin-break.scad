// A6-34 gambrel break on a purlin (the Dutch way): post, purlin, lower and upper rafter, tie, peg. mm. 2026-10-20.
// Frame (web/model.js): x runs out toward the wall, z up, y along the roof; the outer surface breaks at the origin.
// Sizes are HABS NJ-19-MOGU.V-2 sheet 9's, in inches times SCALE: 4x5 lower, 4x4 upper rafter, 5x7 purlin, 2x7 post,
// 3x5 1/2 tie; pitches 9 and 2.9 in 12, stub tenon POST_D/3 x 1.6 in, purlin 14 in, peg 1 in (all as the page).
// Load -z: upper rafter -> the butt (one plane, CLR apart) -> the lower rafter's level seat on the purlin top -> the
// post's shoulders -> the floor. The heel faces the purlin's outer face, so it stops the lower rafter sliding IN;
// the peg to the tie (which crosses the roof, cut off here) holds the outward push. No library; MEASURED: nothing.
// CHOSEN: SCALE 5 (the page is 2.5, where the 6.35 bit is wider than the mortise); lower rafter 6 in out, upper and
// tie 14 in in, post 10 in; peg ROUND in a drilled bore (page: square), its underside flat at 45 deg for the bed;
// peg at the centroid of the tie/lower-rafter overlap (the page's rule); explode distances (DERIVED).
// CNC "2", BIT_D absolute. Setup 1, flat stock face down (bit along y): rafter, tie and post outlines, the notch with
// a dogbone at its heel-seat corner, peg bores drilled; the purlin bottom face up: the blind mortise, 4 dogbones.
// Setup 2, post end held upright (bit along z): tenon cheeks, shoulders square from the bit's flat end.
// Print (PETG): post, rafters, tie on a side (+y), profile on the bed; purlin top down (-z), mortise open upward;
// peg lying (+z) on its flat. Watch the mortise lands between dogbones (DERIVED) and the heel land.
// POSE runs the raising backward: upper rafter up, peg out, tie out, lower rafter up, purlin up; the post stays.
SCALE = 5;           // mm per inch; coupon 1:5.08 (-D SCALE=25.4 is full size)
RAFTER_T = 4;        // in, both rafters' thickness along y
LOWER_D = 5;         // in, lower rafter depth, square to its slope
UPPER_D = 4;         // in, upper rafter depth, square to its slope
PURLIN_W = 5;        // in, purlin width along x
PURLIN_H = 7;        // in, purlin height
PURLIN_L = 14;       // in, purlin length along y (page)
POST_T = 2;          // in, post thickness along y
POST_D = 7;          // in, post depth along x
POST_L = 10;         // in, post below the shoulders (CHOSEN)
TENON_W = POST_D/3;  // in, stub tenon along x (page); full post thickness along y
TENON_L = 1.6;       // in, stub tenon length (page)
TIE_T = 3;           // in, tie thickness along y
TIE_H = 5.5;         // in, tie height
LOWER_PITCH = 9;     // in per 12, lower roof (as traced on the section)
UPPER_PITCH = 2.9;   // in per 12, upper roof
LOWER_OUT = 6;       // in, lower rafter's plumb end outward of the break (CHOSEN)
UPPER_IN = 14;       // in, upper rafter's and tie's ends inboard of the break (CHOSEN)
PEG_D = 1;           // in, peg diameter (page)
PEG_PROUD = 0.4;     // in, peg standing out of each face (page: 2 mm at 2.5 mm/in)
CLR = 0.20;          // mm clearance per face: seat, heel, butt, shoulders, tenon, tie, bores; UNVERIFIED; never scales
BIT_D = 6.35;        // mm router bit (1/4 in); does not scale
DOGBONE = true;      // true: relieve the notch's and the mortise's inside corners; false: square, hand-cut
PART = "all";        // post | purlin | lower_rafter | upper_rafter | tie | peg | all | none
POSE = 0;            // 0 = assembled; 0..1 takes it apart in five equal stages, the raising reversed
EPS = 0.01;          // mm cut overshoot

// x where the line z = m*x + b meets the line n.p = k.
function gpb_meet(m, b, n, k) = (k - n[1]*b)/(n[0] + n[1]*m);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module gambrel_purlin_break(k=SCALE, rafter_t=RAFTER_T, lower_d=LOWER_D, upper_d=UPPER_D, purlin_w=PURLIN_W,
        purlin_h=PURLIN_H, purlin_l=PURLIN_L, post_t=POST_T, post_d=POST_D, post_l=POST_L, tenon_w=TENON_W,
        tenon_l=TENON_L, tie_t=TIE_T, tie_h=TIE_H, lower_pitch=LOWER_PITCH, upper_pitch=UPPER_PITCH,
        lower_out=LOWER_OUT, upper_in=UPPER_IN, peg_d=PEG_D, peg_proud=PEG_PROUD, clr=CLR, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  t1 = lower_pitch/12;  t2 = upper_pitch/12;
    rt = rafter_t*k;  pw = purlin_w*k;  ph = purlin_h*k;  pl = purlin_l*k;  pt = post_t*k;  pd = post_d*k;
    tw = tenon_w*k;  tl = tenon_l*k;  tt = tie_t*k;  th = tie_h*k;  rp = peg_d*k/2;  proud = peg_proud*k;
    e1 = lower_d*k/cos(atan(t1));  e2 = upper_d*k/cos(atan(t2));   // depths measured plumb
    // X: the undersides meet; the butt plane runs through X and the break B (origin).
    xX = -(e1 - e2)/(t1 - t2);  zX = -t1*xX - e1;
    n = [zX, -xX]/norm([xX, zX]);                // butt normal, toward the upper rafter
    xin = -upper_in*k;  xout = lower_out*k;
    // Lower rafter: top z=-t1*x, underside z=-t1*x-e1, butt n.p=-c/2, seat z=zX, heel c outside the purlin.
    heel = xX + pw/2 + c;
    xA = gpb_meet(-t1, 0, n, -c/2);  xS = gpb_meet(0, zX, n, -c/2);
    lower_q = [[xA, -t1*xA], [xS, zX], [heel, zX], [heel, -t1*heel - e1],
               [xout, -t1*xout - e1], [xout, -t1*xout]];
    // Upper rafter: top z=-t2*x, underside z=-t2*x-e2, butt n.p=+c/2, plumb end at xin.
    xC = gpb_meet(-t2, -e2, n, c/2);  xD = gpb_meet(-t2, 0, n, c/2);
    upper_q = [[xin, -t2*xin], [xin, -t2*xin - e2], [xC, -t2*xC - e2], [xD, -t2*xD]];
    // Purlin top c under X; post shoulders c under the purlin.
    pz1 = zX - c;  pz0 = pz1 - ph;  ptop = pz0 - c;
    post_q = [[xX - pd/2, ptop - post_l*k], [xX + pd/2, ptop - post_l*k], [xX + pd/2, ptop], [xX + tw/2, ptop],
              [xX + tw/2, ptop + tl], [xX - tw/2, ptop + tl], [xX - tw/2, ptop], [xX - pd/2, ptop]];
    mx = tw/2 + c;  my = pt/2 + c;  mtop = ptop + tl + c;          // mortise half-sizes and ceiling
    // Tie on the purlin beside the pair, under both roof planes by c.
    x2 = -(zX + c)/t1;  xu = -(zX + th + c)/t2;
    tie_q = [[xin, zX], [x2, zX], [0, -c], [xu, zX + th], [xin, zX + th]];
    y1 = rt/2;  ty0 = y1 + c;  ty1 = ty0 + tt;
    // Peg at the centroid of the tie / lower-rafter overlap, a triangle X, (x2, zX), (0, -c).
    pc = [(xX + x2)/3, (2*zX - c)/3];
    rb = rp + c;  fn = 48;
    peg_q = [for (a = [-45:270/36:225]) pc + rp*[cos(a), sin(a)]];
    py0 = -y1 - proud;  py1 = ty1 + proud;
    // Dogbones: the bit runs in the cut-away, so the centre is there, on the bisector, edge 0.05 past the corner.
    r = bit_d/2;  a = (r - 0.05)/sqrt(2);
    bite = a + sqrt(r*r - a*a);                  // each wall loses this from the corner
    heel_h = zX - (-t1*heel - e1);
    heel_land = dogbone ? heel_h - bite : heel_h;
    seat_land = (dogbone ? heel - bite : xX + pw/2) - xS;
    land_x = 2*my - (dogbone ? 2*bite : 0);      // mortise wall square to x, its straight part along y
    land_y = 2*mx - (dogbone ? 2*bite : 0);      // mortise wall square to y, its straight part along x
    // Explode, the raising reversed (CHOSEN distances): stage i runs over POSE i/5 .. (i+1)/5.
    up_u = 2*ph;  out_t = pl/2 - ty0 + 2;  out_p = ty1 + out_t - py0 + 2;  up_l = ph;  up_p = ph/2;
    s = function(i) min(1, max(0, 5*POSE - i));
    assert(POSE >= 0 && POSE <= 1);
    assert(t1 > t2 && xX < 0, "the lower pitch must be steeper than the upper");
    assert(xS < heel - c && heel_h > 0, "the seat must start on the purlin top");
    assert(xout > x2 + 2 && xin < xX - pw/2 - 2 && xu > xin, "rafters and tie too short for the joint");
    assert(pc[1] - rb > zX + 1 && pc[1] + rb < -t2*abs(pc[0]) - c - 1, "peg bore leaves the tie");
    assert(n*pc < -c/2 - rb - 1, "peg bore crosses the butt");
    assert(tl < ph - 2 && (pd - tw)/2 >= 2, "tenon too long or shoulders under 2 mm");
    assert(!dogbone || (heel_land > 1 && seat_land > 1), "the notch dogbone takes the heel or the seat");
    assert(!dogbone || (land_x >= 1 && land_y >= 1), "mortise dogbones leave under 1 mm of wall");
    assert(!dogbone || (mx - a + r < pw/2 - 1 && my - a + r < pl/2 - 1), "mortise dogbone breaks out");

    module xz(ya, yb) translate([0, yb, 0]) rotate([90, 0, 0]) linear_extrude(yb - ya) children();
    module post() xz(-pt/2, pt/2) polygon(post_q);
    module purlin() translate([0, 0, up_p*s(4)]) difference() {
        translate([xX - pw/2, -pl/2, pz0]) cube([pw, pl, ph]);
        translate([xX - mx, -my, pz0 - EPS]) cube([2*mx, 2*my, mtop - pz0 + EPS]);
        if (dogbone) for (i = [-1, 1], j = [-1, 1])
            translate([xX + i*(mx - a), j*(my - a), pz0 - EPS]) cylinder(r=r, h=mtop - pz0 + EPS, $fn=fn);
    }
    module lower() translate([0, 0, up_l*s(3)]) xz(-y1, y1) difference() {
        polygon(lower_q);
        if (dogbone) translate([heel - a, zX - a]) circle(r=r, $fn=fn);
        translate(pc) circle(r=rb, $fn=fn);
    }
    module upper() translate([0, 0, up_u*s(0)]) xz(-y1, y1) polygon(upper_q);
    module tie() translate([0, out_t*s(2), 0]) xz(ty0, ty1) difference() {
        polygon(tie_q);
        translate(pc) circle(r=rb, $fn=fn);
    }
    module peg() translate([0, out_p*s(1), 0]) xz(py0, py1) polygon(peg_q);

    if (PART == "post" || PART == "all") post();
    if (PART == "purlin" || PART == "all") purlin();
    if (PART == "lower_rafter" || PART == "all") lower();
    if (PART == "upper_rafter" || PART == "all") upper();
    if (PART == "tie" || PART == "all") tie();
    if (PART == "peg" || PART == "all") peg();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"purlin\",\"lower_rafter\",\"upper_rafter\",\"tie\",\"peg\"],",
        "\"bear\":[[\"post\",\"purlin\"],[\"purlin\",\"lower_rafter\"],[\"lower_rafter\",\"upper_rafter\"],",
        "[\"purlin\",\"tie\"],[\"lower_rafter\",\"tie\"],[\"peg\",\"lower_rafter\"],[\"peg\",\"tie\"]],",
        "\"moves\":[\"purlin\",\"lower_rafter\",\"upper_rafter\",\"tie\",\"peg\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+y\",\"purlin\":\"-z\",\"lower_rafter\":\"+y\",\"upper_rafter\":\"+y\",\"tie\":\"+y\",",
        "\"peg\":\"+z\"},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("scale=", k, " lower_pitch_deg=", atan(t1), " upper_pitch_deg=", atan(t2),
        " undersides_meet_x=", xX, " undersides_meet_z=", zX, " butt_gap=", c, " seat_from_x=", xS, " heel_x=", heel,
        " notch_depth=", heel_h, " heel_land=", heel_land, " seat_land=", seat_land, " seat_gap=", c, " heel_gap=", c,
        " tenon=", tw, "x", pt, "x", tl, " mortise=", 2*mx, "x", 2*my, "x", mtop - pz0, " mortise_land_x=", land_x,
        " mortise_land_y=", land_y, " shoulder=", (pd - tw)/2, " peg_d=", 2*rp, " bore_d=", 2*rb, " peg_at=", pc,
        " peg_len=", py1 - py0, " tie_under_bore=", pc[1] - rb - zX, " dogbone_bite=", dogbone ? bite : 0,
        " dogbones=", dogbone ? 5 : 0, " explode_upper=", up_u, " explode_peg=", out_p, " explode_tie=", out_t,
        " explode_lower=", up_l, " explode_purlin=", up_p, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", rt, "}"));
}
gambrel_purlin_break(EMIT=true);
