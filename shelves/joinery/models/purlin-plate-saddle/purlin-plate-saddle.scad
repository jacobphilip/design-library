// A10-53 purlin plate on edge in the purlin post's saddle, a gambrel's rafters on it (Shawver 1904). mm. 2026-10-20.
// Frame (web/model.js): every member is a profile in the y-z section at the knee, extruded along x; K, the knee,
// is the origin. Post planks at |x| sp/2..sp/2+t, plate along x, rafters at x = RX.
// Load: both slopes -z through the upper rafter onto the plate's top edge (and the lower one, spiked on the mitre);
// the plate bears on the saddle's base cut, and its slide down the upper roof is stopped by the shoulder (ear).
// From web/model.js: 2x8 post and plate planks 2 in apart, 2x6 rafters, slopes 20.9 and 3.8 in 12, lean 12 deg,
// saddle shoulder 4 in, plate square to the upper roof, mitre and seat gaps. Every length is inches x SCALE.
// Chosen, not from the page: 1:4 (grade), POST_L/PLATE_L/RX/Y0/Y1 cut short for a coupon, the pins, their
// places and embed, the lifts. Pins are 1.2 mm steel wire cut to length, in CLR holes (spikes in the wood).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; PIN_D is nominal wire, not measured.
// CNC "1": every member is one profile from 2 in plank stock, cut from one face. One inside corner, the saddle's
// base meeting its shoulder, gets a BIT_D dogbone in each post plank. The pin holes are hand-drilled, not routed.
// Six printed parts (the grade said 5): the doubled post is two bodies, post_a and post_b.
// Print (PETG): every part on its -x face (+x): post planks and rafters flat, so the saddle and mitre are walls;
// plate planks stand on end (PLATE_L tall). Pin holes print horizontal, 1.6 mm with a pointed roof toward +x, so
// no crown to bridge (the wire bears on the round part); ream if tight. A coupon of the seat's fit, not a roof load.
SCALE = 6.35;        // mm per inch: 1:4 (grade); 2.5 is the page's 1:10, 25.4 is full size
THICK = 2*SCALE;     // mm plank thickness, nominal 2 in (2x8 and 2x6 alike)
PLANK_W = 8*SCALE;   // mm post and plate plank width, nominal 8 in
RAFTER_D = 6*SCALE;  // mm rafter depth square to its slope, nominal 6 in
GAP = 2*SCALE;       // mm space between the two post planks and between the two plate planks (2 in)
S1 = 20.9;           // lower roof rise per 12 (Fig. 2, page)
S2 = 3.8;            // upper roof rise per 12 (Fig. 2, page)
LEAN = 12;           // deg the post leans in from vertical (page)
NOTCH = 4*SCALE;     // mm saddle shoulder, "cut down 4 inches" (Shawver p. 9)
POST_L = 12*SCALE;   // mm post below the knee (page 30 in; cut short for the coupon)
PLATE_L = 14*SCALE;  // mm plate length along x (page 40 in; cut short)
RX = 5*SCALE;        // mm rafter centre along x (page 10 in; moved in with the plate)
Y0 = -7*SCALE;       // mm lower rafter's cut-off end, y (page -20 in)
Y1 = 11*SCALE;       // mm upper rafter's cut-off end, y (page 26 in)
CLR = 0.20;          // mm clearance per face: saddle base, shoulder, plate top, mitre (c/2 each side), UNVERIFIED
PIN_D = 1.2;         // mm steel wire pin (the spikes), nominal; does not scale
PIN_EMBED = 2*SCALE; // mm plate pin into the post below the saddle base; mitre pin each side of the mitre
BIT_D = 6.35;        // mm router bit, 1/4 in
DOGBONE = true;      // false: square saddle corner, the hand-sawn version
PLATE_LIFT = 6*SCALE;    // mm plate (and its pins) lift square to the upper roof at POSE 1
RAFTER_LIFT = 12*SCALE;  // mm rafters (and the mitre pin) lift +z at POSE 1
PART = "all";        // post_a | post_b | plate_out | plate_in | rafter_lo | rafter_up | pin_a | pin_b | pin_m | all | none
POSE = 0;            // 0 = framed, every fitted face CLR apart; 1 = exploded: rafters lifted, plate off the saddle
EPS = 0.01;          // mm cut overshoot

function pps_add(p, v, s=1) = [p[0] + s*v[0], p[1] + s*v[1]];
function pps_unit(v) = v/norm(v);
// The half-plane of the line (p, d) on ref's side, its edge moved off that far toward ref (web/model.js `cut`).
function pps_keep(p, d, ref, off=0, B=4000) = let(e = pps_unit(d), n0 = [-e[1], e[0]],
        n = (n0*(ref - p) < 0 ? -1 : 1)*n0, q = p + off*n)
    [q - B*e, q + B*e, q + B*e + B*n, q - B*e + B*n];

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module purlin_plate_saddle(scale=SCALE, thick=THICK, plank_w=PLANK_W, rafter_d=RAFTER_D, gap=GAP, s1=S1, s2=S2,
        lean=LEAN, notch=NOTCH, post_l=POST_L, plate_l=PLATE_L, rx=RX, y0=Y0, y1=Y1, clr=CLR, pin_d=PIN_D,
        pin_embed=PIN_EMBED, bit_d=BIT_D, dogbone=DOGBONE, plate_lift=PLATE_LIFT, rafter_lift=RAFTER_LIFT,
        PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  t = thick;  w = plank_w;  m1 = s1/12;  m2 = s2/12;  n2 = sqrt(1 + m2*m2);
    u = [1/n2, m2/n2];  nr = [m2/n2, -1/n2];                     // along the upper roof; square to it, downward
    d1 = rafter_d*sqrt(1 + m1*m1);  d2 = rafter_d*sqrt(1 + m2*m2); // vertical depths of the rafters
    K = [0, 0];  Kt = [(d2 - d1)/(m1 - m2), m1*(d2 - d1)/(m1 - m2) + d1];   // knee: underside and top
    function pl(s0, s1_) = [pps_add(pps_add(K, u, s0), nr, c), pps_add(pps_add(K, u, s1_), nr, c),
                            pps_add(pps_add(K, u, s1_), nr, w + c), pps_add(pps_add(K, u, s0), nr, w + c)];
    plate_o = pl(0, t);  plate_i = pl(2*t, 3*t);
    Q = pps_add(pps_add(K, u, 3*t), nr, w + 2*c);               // saddle base under the plate's inner face
    ax = [sin(lean), cos(lean)];  no = [-cos(lean), sin(lean)];  zb = -post_l;
    lb = (zb - Q[1])/ax[1];
    band = [pps_add(Q, ax, lb), pps_add(Q, ax, w), pps_add(pps_add(Q, no, w), ax, w), pps_add(pps_add(Q, no, w), ax, lb)];
    outer = pps_add(K, u, -c);  earTop = pps_add(Q, nr, -notch);
    corner = pps_add(pps_add(K, u, -c), nr, w + 2*c);            // the saddle's one inside corner
    r = bit_d/2;  dog = corner + (r - 0.05)*pps_unit(u - nr);    // in the cut-away, on the bisector
    mit = Kt - K;  nm = pps_unit([mit[1], -mit[0]]);             // mitre normal, lower -> upper (+y side)
    M = (K + Kt)/2;
    xa = -gap/2 - t/2;  xb = gap/2 + t/2;                        // post plank centres
    ph = pin_d + 2*c;                                            // pin hole
    pin_top = c + 0.5;  pin_len = w + c + pin_embed - 0.5;       // plate pin sunk 0.5 below the plate top
    e0 = pps_add(Q, no, w) - corner;  det = ax[0]*u[1] - u[0]*ax[1];
    ear_w = -(-e0[0]*ax[1] + ax[0]*e0[1])/det;                   // shoulder's width along the base line
    lift_p = plate_lift*POSE;  lift_r = rafter_lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(m1 > m2, "the lower roof must be the steeper");
    assert(notch < w, "shoulder deeper than the plate");
    assert(ear_w > bit_d, "the post misses the plate's outer face: no shoulder");
    assert(Q[0] - corner[0] > 0, "saddle base has no land");
    assert(rx - t/2 > gap/2 + t + 1, "rafter meets the post plank");
    assert(rx + t/2 < plate_l/2, "rafter off the plate");
    assert(dogbone == true || dogbone == false);

    module yz(x0, x1) multmatrix([[0, 0, 1, x0], [1, 0, 0, 0], [0, 1, 0, 0]]) linear_extrude(x1 - x0) children();
    // A cylinder along unit v (in y-z) from p (y, z) at x, length h. tear: a hole printed +x gets a pointed
    // roof toward +x (tip 0.75 d off the axis, sides 42 deg off the build axis), so its crown is not a ceiling.
    module along(x, p, v, d, h, tear=false) multmatrix([[1, 0, 0, x], [0, v[1], v[0], p[0]], [0, -v[0], v[1], p[1]]])
        if (tear) linear_extrude(h) hull() { circle(d=d, $fn=16); translate([0.75*d, 0]) square(0.01, center=true); }
        else cylinder(d=d, h=h, $fn=16);
    module post2d() difference() {
        intersection() {
            polygon(band);
            union() {
                polygon(pps_keep(Q, u, pps_add(Q, nr, 5)));                     // base, below the seat cut
                intersection() {                                               // the ear, the shoulder
                    polygon(pps_keep(Q, u, pps_add(Q, nr, -5), -1));   // 1 mm into the base: no shared edge
                    polygon(pps_keep(outer, nr, pps_add(outer, u, -5)));
                    polygon(pps_keep(earTop, u, pps_add(earTop, nr, 5)));
                    polygon(pps_keep(K, [1, m1], [-5, -50], c*sqrt(1 + m1*m1)));
                }
            }
        }
        if (dogbone) translate(dog) circle(r=r, $fn=32);
    }
    module lower2d() intersection() {
        polygon([[y0, m1*y0], K, Kt, [y0, m1*y0 + d1]]);
        polygon(pps_keep(K, mit, [y0, 0], c/2));
    }
    module upper2d() intersection() {
        polygon([K, [y1, m2*y1], [y1, m2*y1 + d2], Kt]);
        polygon(pps_keep(K, mit, [y1, 0], c/2));
    }
    pa = pps_add(pps_add(K, u, t/2), nr, -1);                  // pin_a axis start, above the outer plank
    pb = pps_add(pps_add(K, u, 2.5*t), nr, -1);                // pin_b, the inner plank
    module plate_hole(x, p) along(x, p, nr, ph, w + c + pin_embed + 2, true);
    module mitre_hole() along(rx, M - (pin_embed + 1)*nm, nm, ph, 2*pin_embed + 2, true);

    module post(x0, x1, xc, p) difference() { yz(x0, x1) post2d(); plate_hole(xc, p); }
    module plate(q) translate([0, -lift_p*nr[0], -lift_p*nr[1]]) difference() {
        yz(-plate_l/2, plate_l/2) polygon(q);
        plate_hole(xa, pa);  plate_hole(xb, pb);
    }
    module rafter(lo) translate([0, 0, lift_r]) difference() {
        yz(rx - t/2, rx + t/2) if (lo) lower2d(); else upper2d();
        mitre_hole();
    }
    module ppin(x, p) translate([0, -lift_p*nr[0], -lift_p*nr[1]])
        along(x, pps_add(p, nr, 1 + pin_top), nr, pin_d, pin_len);

    if (PART == "post_a" || PART == "all") post(-gap/2 - t, -gap/2, xa, pa);
    if (PART == "post_b" || PART == "all") post(gap/2, gap/2 + t, xb, pb);
    if (PART == "plate_out" || PART == "all") plate(plate_o);
    if (PART == "plate_in" || PART == "all") plate(plate_i);
    if (PART == "rafter_lo" || PART == "all") rafter(true);
    if (PART == "rafter_up" || PART == "all") rafter(false);
    if (PART == "pin_a" || PART == "all") ppin(xa, pa);
    if (PART == "pin_b" || PART == "all") ppin(xb, pb);
    if (PART == "pin_m" || PART == "all") translate([0, 0, lift_r]) along(rx, M - pin_embed*nm, nm, pin_d, 2*pin_embed);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post_a\",\"post_b\",\"plate_out\",\"plate_in\",\"rafter_lo\",",
        "\"rafter_up\",\"pin_a\",\"pin_b\",\"pin_m\"],",
        "\"bear\":[[\"post_a\",\"plate_out\"],[\"post_b\",\"plate_out\"],[\"post_a\",\"plate_in\"],",
        "[\"post_b\",\"plate_in\"],[\"plate_out\",\"rafter_up\"],[\"plate_in\",\"rafter_up\"],[\"rafter_lo\",\"rafter_up\"]],",
        "\"moves\":[\"plate_out\",\"plate_in\",\"rafter_lo\",\"rafter_up\",\"pin_a\",\"pin_b\",\"pin_m\"],",
        "\"stays\":[\"post_a\",\"post_b\"],\"clr\":", c, ",",
        "\"print\":{\"post_a\":\"+x\",\"post_b\":\"+x\",\"plate_out\":\"+x\",\"plate_in\":\"+x\",",
        "\"rafter_lo\":\"+x\",\"rafter_up\":\"+x\"},\"bought\":[\"pin_a\",\"pin_b\",\"pin_m\"]}"));
    if (EMIT) echo("DERIVED", str("scale_mm_per_in=", scale, " ratio=1:", 25.4/scale, " thick=", t, " plank_w=", w,
        " rafter_d=", rafter_d, " lower_deg=", atan(m1), " upper_deg=", atan(m2), " plate_tilt_deg=", atan(m2),
        " lean_deg=", lean, " shoulder=", notch, " plate_in_saddle=", notch, " of ", w,
        " seat_land=", norm(Q - corner), " ear_w=", ear_w,
        " seat_gap=", c, " shoulder_gap=", c, " plate_top_gap=", c, " mitre_gap=", c, " mitre_len=", norm(mit),
        " knee_top=", Kt, " pin_d=", pin_d, " pin_hole=", ph, " plate_pin_len=", pin_len, " mitre_pin_len=", 2*pin_embed,
        " dogbone_corners=", dogbone ? 2 : 0, " plate_lift=", lift_p, " rafter_lift=", lift_r, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", t, "}"));
}
purlin_plate_saddle(EMIT=true);
