// A6-44 rafter foot pegged to the ceiling joist (the rafter tie), HABS TX-342 sheet 6 detail 7-D. mm. 2026-10-20.
// Frame (web/model.js): joist along x, underside z=0, width centred on y=0; rafter in x-z rising +x at RISE/12,
// lying y 0..RW beside the joist's notched half. Load: outward thrust (-x,-z) down the rafter bears on the upper
// sloping abutment of the side notch and on the peg; the joist carries it away in tension. Gravity bears -z on
// the notch's lower taper face. The plate slice of the page is left out (the grade makes three parts).
// No library: cube(), polygon() and circle() only, so the file evaluates fast and can run live.
// From web/model.js: 2.5 mm/in, 3x6 rafter, 3x7 joist 37 in long, relish 4, toe 1, taper 14, run 34, peg 3/4 sq
// at 5 in, proud 1.5, rise 9/12, half-width side lap. CHOSEN here: the travels at POSE 1, the dogbone.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED: both taper faces, the abutment, the cheek, the bores.
// CNC "hand": joist notch is a pocket from its +y face, one setup; the rafter is profiled flat from 3 in stock.
// A chisel finishes the notch's tapered tip, where it is narrower than BIT_D (x under ~12 mm at 1:10); the one
// inside corner a bit reaches (lower taper meets the plumb-slope wall) gets a BIT_D dogbone in the cut-away.
// The square peg bores (PEG + 2*CLR, 2.3 mm at 1:10) are under any bit and take no dogbone: bored, chiselled square.
// Print (PETG): joist on its back face (+y, notch up), rafter on its side face (+y), bores vertical; peg lying
// (+z). Watch the knife-thin taper tip of the rafter and the ~2.3 mm of joist under the notch's toe.
// -D SCALE=25.4 is full size (a 3x7 joist); CLR stays 0.20 at every scale.
SCALE = 2.5;         // mm per inch of the real timber; every size below follows it (25.4 = full size)
RW = 3;              // in rafter width (y)
RH = 6;              // in rafter depth, square to its slope
JW = 3;              // in joist width (y)
JH = 7;              // in joist depth (z)
JLEN = 37;           // in joist length beyond the toe (x)
RELISH = 4;          // in joist beyond the notch's toe (-x)
TOE = 1;             // in rafter tip above the joist underside
TAPER = 14;          // in length of the foot's taper
RUN = 34;            // in rafter run modelled (x)
PEG_AT = 5;          // in peg axis from the rafter tip (x)
PEG = 0.75;          // in square peg side
PROUD = 1.5;         // in peg standing past each outer face
RISE = 9;            // in per 12 in of run, rafter pitch
CLR = 0.20;          // mm clearance per face, UNVERIFIED; never scales
BIT_D = 6.35;        // mm router bit
DOGBONE = true;      // true: relieve the bit-reachable inside corner of the notch
PART = "all";        // joist | rafter | peg | all | none
POSE = 0;            // 0 = pegged and lapped; 0..0.5 peg withdraws -y; 0.5..1 rafter slides out +y
EPS = 0.01;          // mm cut overshoot

// Area of a simple polygon (shoelace), for the analytic volumes.
function rt_area(q) = abs(0.5*rt_cross(q, 0));
function rt_cross(q, i) = i >= len(q) ? 0 :
    q[i][0]*q[(i + 1) % len(q)][1] - q[(i + 1) % len(q)][0]*q[i][1] + rt_cross(q, i + 1);
function rt_unit(v) = v/norm(v);
function rt_segment(r, h) = r*r*acos(h/r)*PI/180 - h*sqrt(r*r - h*h);     // circle area beyond a chord at h

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module rafter_tie_peg(k=SCALE, rw_in=RW, rh_in=RH, jw_in=JW, jh_in=JH, jlen_in=JLEN, relish_in=RELISH,
        toe_in=TOE, taper_in=TAPER, run_in=RUN, peg_at_in=PEG_AT, peg_in=PEG, proud_in=PROUD, rise=RISE,
        clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  m = rise/12;
    rw = rw_in*k;  rh = rh_in*k*sqrt(1 + m*m);  jw = jw_in*k;  jh = jh_in*k;  L = jlen_in*k;  rel = relish_in*k;
    toe = toe_in*k;  taper = taper_in*k;  R = run_in*k;  top = jh;
    b = m - rh/taper;                              // slope of the foot's tapered underside
    cg = c*sqrt(1 + m*m);  cb = c*sqrt(1 + b*b);   // vertical offsets giving CLR square to each face
    xt = (rh + cg - cb)/(m - b);                   // notch: lower taper meets the plumb-slope wall
    xa = (top - toe - cg)/m;  xb = (top - toe + rh + cg)/m;
    xp = peg_at_in*k;  zp = toe + (m + b)*xp/2;  p = peg_in*k;  bore = p + 2*c;  proud = proud_in*k;
    rafter_q = [[0, toe], [taper, toe + b*taper], [R, toe + m*R - rh], [R, toe + m*R]];
    A = [-c, toe - b*c - cb];  T = [xt, toe + b*xt - cb];  U = [-c, toe - m*c + cg];
    hi = top + 1;                                  // void lines run past the joist top
    void_q = [A, T, [(hi - toe + rh + cg)/m, hi], [(hi - toe - cg)/m, hi], U];
    void_in = [A, T, [xb, top], [xa, top], U];     // the part of it inside the joist
    // Dogbone: centred in the cut-away on the bisector at T, its edge 0.05 mm past the corner (SCAD-JOB.md).
    r = bit_d/2;  u1 = rt_unit(A - T);  u2 = rt_unit([xb, top] - T);
    half = acos(u1*u2)/2;  dd = r - 0.05;  bone = T + dd*rt_unit(u1 + u2);  hh = dd*sin(half);
    peg_len = jw/2 + rw + 2*proud;
    peg_out = rw + proud + jw/2 + 2;               // peg's +y end 2 mm clear of the joist's back face
    raf_out = jw/2 + 2;                            // rafter's -y face 2 mm clear of the joist's notched face
    s1 = min(POSE, 0.5)*2;  s2 = max(POSE - 0.5, 0)*2;
    wall = A[1];  back = jw/2 - c;  bore_edge = (m - b)*xp/2 - bore/2;
    assert(POSE >= 0 && POSE <= 1);
    assert(b > 0 && b < m, "taper must rise more gently than the rafter");
    assert(xb < L && xt > xp + bore/2, "notch must sit inside the joist, the peg on the taper");
    assert(wall >= 1.2 && back >= 1.2, "under three 0.4 mm lines below the notch or in the back cheek");
    assert(bore_edge >= 1.2, "peg bore under 1.2 mm from a rafter face");
    assert(zp + bore/2 < U[1] + m*(xp + c) && zp - bore/2 > A[1] + b*(xp + c), "bore leaves the notch");
    assert(dd*cos(half) < r && hh < r, "dogbone misses the corner");

    module joist() difference() {
        translate([-rel, -jw/2, 0]) cube([L + rel, jw, jh]);
        translate([0, jw/2 + EPS, 0]) rotate([90, 0, 0]) linear_extrude(jw/2 + c + EPS) {
            polygon(void_q);
            if (dogbone) translate(bone) circle(r=r, $fn=32);
        }
        translate([xp - bore/2, -jw/2 - EPS, zp - bore/2]) cube([bore, jw/2 + 2*EPS, bore]);
    }
    module rafter() translate([0, raf_out*s2, 0]) difference() {
        translate([0, rw, 0]) rotate([90, 0, 0]) linear_extrude(rw) polygon(rafter_q);
        translate([xp - bore/2, -EPS, zp - bore/2]) cube([bore, rw + 2*EPS, bore]);
    }
    module peg() translate([xp - p/2, -jw/2 - proud - peg_out*s1, zp - p/2]) cube([p, peg_len, p]);

    if (PART == "joist" || PART == "all") joist();
    if (PART == "rafter" || PART == "all") rafter();
    if (PART == "peg" || PART == "all") peg();

    // Analytic volumes. The dogbone's two wood segments overlap by under 0.01 mm^2 near T; that overlap is ignored.
    v_joist = (L + rel)*jw*jh - rt_area(void_in)*(jw/2 + c) - bore*bore*(jw/2 - c)
              - (dogbone ? 2*rt_segment(r, hh)*(jw/2 + c) : 0);
    v_rafter = (rt_area(rafter_q) - bore*bore)*rw;
    v_peg = p*p*peg_len;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"joist\",\"rafter\",\"peg\"],",
        "\"bear\":[[\"joist\",\"rafter\"],[\"peg\",\"joist\"],[\"peg\",\"rafter\"]],",
        "\"moves\":[\"peg\",\"rafter\"],\"stays\":[\"joist\"],",
        "\"print\":{\"joist\":\"+y\",\"rafter\":\"+y\",\"peg\":\"+z\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"joist\":", v_joist, ",\"rafter\":", v_rafter, ",\"peg\":", v_peg, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", k, " pitch_deg=", atan(m), " taper_slope=", b,
        " tip_angle_deg=", atan(m) - atan(b), " rafter_depth_vertical=", rh, " joist=", L + rel, "x", jw, "x", jh,
        " notch_depth_y=", jw/2 + c, " abutment_x=", xa, " notch_exit_x=", xb, " taper_corner_x=", xt,
        " wood_below_toe=", wall, " back_cheek=", back, " peg=", p, " bore=", bore, " peg_at=", [xp, zp],
        " peg_len=", peg_len, " bore_edge=", bore_edge, " relish=", rel - c, " chisel_tip_x<",
        bit_d/(m - b), " peg_out=", peg_out*s1, " rafter_out=", raf_out*s2,
        " dogbone=", dogbone ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", jw, "}"));
}
rafter_tie_peg(EMIT=true);
