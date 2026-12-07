// A6-26 Queen-post head and straining beam: jowled post head, principal in a joggle, beam tenoned in from the side. mm.
// Frame (web/model.js): x across the post (jowl out at -x, straining beam runs +x), z up, y the truss's thickness.
// Load: the principal thrusts up-slope into the joggle step (the head's face square to the principal) and sits on
// the sloped seat; the head passes the thrust into the straining beam, whose shoulders bear on the post's +x face.
// The stub tenon only locates. The principal runs on past the head, its soffit notched over the raised part.
// No library: polygon(), cube() and cylinder() only. Proportions are the page's 6x ones on a 20 mm post.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED: at POSE 0 seat, step, notch ceiling, shoulders, mortise cheeks
// and floor all sit CLR apart (the page draws seat, step and shoulders at 0).
// CNC "hand": the router's one setup is the beam mortise, post on its -x face, cut from +x; its four corners are
// dogboned with a 1/8 in bit: a 1/4 in bit's dogbones would eat the whole 6.4 mm top and bottom faces that locate
// the tenon (DOGBONE=false is chiselled square). Saw and chisel finish the jowl, the sloped seat, the joggle step, the
// principal's notch and the beam's tenon; those corners, and the jowl's obtuse one, stay square.
// Print (PETG; orientations CHOSEN): post on its mortise face (-x: +x face on the bed, mortise and dogbones
// vertical, floor a closed 6.4 mm bridge; elephant foot lands on the shoulder face, deburr it). Principal on a y face
// (+y), every wall vertical. Beam on its far end (-x), tenon up: layers cross the tenon root, fine for locating.
// Watch the thin lip where the principal's notch runs out past the post face.
STOCK = 20;          // mm post section (6x6 = 139.7, 4x4 = 88.9); every default below follows it
RISE = 9;            // in rise per 12 in run, the principal's pitch
POST_H = 2*STOCK;    // mm post below the jowl's outer seat corner
JOWL = 0.4*STOCK;    // mm jowl flare outward (-x) at the seat
JOWL_H = 1*STOCK;    // mm height of the jowl's flare below the seat corner
STEP = 0.3*STOCK;    // mm joggle step depth, square to the principal
STEP_AT = 0.55;      // fraction of the jowled width where the step stands
RUNOUT = 0.1*STOCK;  // mm the principal's notch runs past the post face
RAFTER_H = 1.6*STOCK; // mm principal depth
RAFTER_LO = 1*STOCK; // mm principal below the seat corner, along its slope
RAFTER_UP = 0.8*STOCK; // mm principal beyond the notch, along its slope
BEAM_H = 1.2*STOCK;  // mm straining beam depth
BEAM_L = 1.6*STOCK;  // mm straining beam length drawn
DROP = 0.2*STOCK;    // mm beam top below the principal's soffit at the post face
TENON_W = 0.3*STOCK; // mm stub tenon thickness (y)
SHOULDER = 0.2*STOCK; // mm beam shoulder above and below the tenon
TENON_L = 0.4*STOCK; // mm stub tenon length (x)
CLR = 0.20;          // mm per face, UNVERIFIED; does not scale
BIT_D = 3.175;       // mm router bit (1/8 in); does not scale
DOGBONE = true;      // true: relieve the mortise's four corners for the bit; false: square, chiselled
LIFT = 1.3*STOCK;    // mm principal lift along its soffit normal at POSE 0.5 (page: step + section)
WITHDRAW = 1.21*STOCK; // mm beam withdrawal along +x at POSE 1 (page: tenon + CLR + 0.8 section)
PART = "all";        // post | principal | beam | all | none
POSE = 0;            // 0 = raised and bearing; 0-0.5 principal lifts off the joggle, 0.5-1 beam draws out +x
EPS = 0.01;          // mm cut overshoot

// Shoelace area of a closed polygon, mm^2.
function qp_area(q) = abs(0.5 * [for (i = [0:len(q) - 1]) let(a = q[i], b = q[(i + 1) % len(q)])
    a[0]*b[1] - b[0]*a[1]] * [for (i = [0:len(q) - 1]) 1]);

// Composition API: explicit arguments; every derived value is local.
module queen_post_head(stock=STOCK, rise=RISE, post_h=POST_H, jowl=JOWL, jowl_h=JOWL_H, step=STEP, step_at=STEP_AT,
        runout=RUNOUT, rafter_h=RAFTER_H, rafter_lo=RAFTER_LO, rafter_up=RAFTER_UP, beam_h=BEAM_H, beam_l=BEAM_L,
        drop=DROP, tenon_w=TENON_W, shoulder=SHOULDER, tenon_l=TENON_L, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        lift=LIFT, withdraw=WITHDRAW, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  c = clr;  tn = rise/12;  th = atan(tn);  sn = sin(th);  cs = cos(th);
    zo = post_h;  px = -s/2 - jowl;
    S = function(v, w) [px + v*cs - w*sn, zo + v*sn + w*cs];   // v up the principal, w off its soffit
    v0 = (s + jowl)*step_at/cs;  B = S(v0, step);              // the joggle step and its top corner
    vi = v0 + (s/2 - B[0])/cs;  zi = S(vi, step)[1];           // raised top meets the post's +x face
    v1 = vi + runout;  vu = v1 + rafter_up;
    zs = zo + (s + jowl)*tn;  zt = zs - drop;  zb = zt - beam_h;   // soffit at the post face; beam top, bottom
    xs = s/2 + c;                                              // beam shoulder plane
    xt = xs - tenon_l;  xm = xt - c;                           // tenon tip; mortise floor
    mw = tenon_w/2 + c;  zlo = zb + shoulder - c;  zhi = zb + beam_h - shoulder + c;
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);                      // dogbone centre per axis, in the cut-away; edge 0.05 past
    bite = k + sqrt(r*r - k*k);                                // how far a dogbone runs along each wall from its corner
    above = zi - (s/2 - xm)*tn - zhi;                          // wood over the mortise at its floor
    t1 = min(1, 2*POSE);  t2 = max(0, 2*POSE - 1);
    n = [-sn, cs];  u = [cs, sn];                              // soffit normal, up-slope
    off = c*n - c*u + lift*t1*n;                               // principal: CLR off seat and step, then the lift

    qpost = [[-s/2, 0], [s/2, 0], [s/2, zi], B, S(v0, 0), S(0, 0), [-s/2, zo - jowl_h]];
    qraf = [S(-rafter_lo, 0), S(v0, 0), S(v0, step), S(v1, step), S(v1, 0), S(vu, 0), S(vu, rafter_h),
            S(-rafter_lo, rafter_h)];
    assert(POSE >= 0 && POSE <= 1);
    assert(B[0] > px && B[0] < s/2, "joggle step falls off the head");
    assert(above >= 3, "under 3 mm of wood above the beam mortise");
    assert(zlo > 0 && zt < zi, "beam leaves the post face");
    assert(xm > -s/2 + 2, "mortise leaves under 2 mm at the back");
    assert(mw*2 >= bit_d || !dogbone, "mortise narrower than the bit");
    assert(!dogbone || mw - k + r < s/2 - 1.2, "dogbones leave a cheek under three 0.4 mm lines");
    assert(runout > c, "notch runout under CLR");

    // (u,v) of a profile = (x,z), extruded across y from y0 to y1.
    module xz(q, y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) polygon(q);
    module post() difference() {
        xz(qpost, -s/2, s/2);
        translate([xm, -mw, zlo]) cube([s/2 - xm + EPS, 2*mw, zhi - zlo]);
        if (dogbone) for (sy = [-1, 1], sz = [0, 1])
            translate([xm, sy*(mw - k), sz == 0 ? zlo + k : zhi - k]) rotate([0, 90, 0])
                cylinder(r=r, h=s/2 - xm + EPS, $fn=48);
    }
    module principal() translate([off[0], 0, off[1]]) xz(qraf, -s/2, s/2);
    module beam() translate([withdraw*t2, 0, 0]) {
        translate([xs, -s/2, zb]) cube([beam_l, s, beam_h]);
        translate([xt, -tenon_w/2, zb + shoulder]) cube([tenon_l + EPS, tenon_w, beam_h - 2*shoulder]);
    }

    if (PART == "post" || PART == "all") post();
    if (PART == "principal" || PART == "all") principal();
    if (PART == "beam" || PART == "all") beam();

    // Analytic volumes. Each dogbone is counted as r^2(pi/2-1), its area when the edge just meets the corner; the
    // 0.05 overrun makes the post a little low (well under the gate's 2 %).
    v_bone = dogbone ? 4*r*r*(PI/2 - 1)*(s/2 - xm) : 0;
    v_post = qp_area(qpost)*s - 2*mw*(zhi - zlo)*(s/2 - xm) - v_bone;
    v_raf = qp_area(qraf)*s;
    v_beam = beam_l*s*beam_h + tenon_l*tenon_w*(beam_h - 2*shoulder);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"principal\",\"beam\"],",
        "\"bear\":[[\"principal\",\"post\"],[\"beam\",\"post\"]],",
        "\"moves\":[\"principal\",\"beam\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"-x\",\"principal\":\"+y\",\"beam\":\"-x\"},\"bought\":[],\"clr\":", c, ",",
        "\"analytic\":{\"post\":", v_post, ",\"principal\":", v_raf, ",\"beam\":", v_beam, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " pitch_deg=", th, " seat_len=", v0, " step=", step,
        " head_rise=", zi - zo, " post_h=", zi, " notch=", v1 - v0, " runout=", runout,
        " beam_top_below_soffit=", drop, " tenon=", tenon_l, "x", tenon_w, "x", beam_h - 2*shoulder,
        " mortise=", s/2 - xm, "x", 2*mw, "x", zhi - zlo, " wood_above_mortise=", above,
        " dogbone=", dogbone ? 1 : 0, " dogbone_bite=", dogbone ? bite : 0, " floor_flat=", dogbone ? 2*mw - 2*bite : 2*mw, " principal_len=", rafter_lo + vu,
        " lift=", lift*t1, " withdraw=", withdraw*t2, " gaps=", c, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
queen_post_head(EMIT=true);
