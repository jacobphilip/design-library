// L5-07 star wheel and click spring (L5-06 is the leaf-over-lobe family it belongs to); kitchen-timer detent. mm.
// Printed: FRAME (plate, axle post, wheel boss, clamp anchor), WHEEL (N-lobe star, hex hub up), KNOB (hex socket, pointer).
// Bought: LEAF, EN 10132-4 C75S hardened strip 0.3 x 8, V nose formed (drawn as the V's solid envelope); SCREW, ISO 7045
// M3x6 pan head (dk 5.6, k 2.4), thread-formed into a 2.5 teardrop pilot; shank drawn at the pilot core.
// Load: the leaf's preload pushes the nose into a valley; turning drives it up a flank, reacted by the leaf bending
// about the anchor's front edge. No load is held. Geometry and defaults: web/model.js derive()/pieces(), 2026-10-19.
// CHANGED from the page: the leaf BENDS as an end-loaded cantilever from the clamp (the page swings it rigidly about the
// screw, which drives it into the anchor), solved so the V apex sits CLR off the turned star along its ray.
// CHOSEN, not on the page: LEAF_T 0.3 (page draws 2 so it reads; a 2 mm steel leaf would yield), the wheel boss, the hex
// hub/socket drive (the page shows none), the pointer clipped to the knob, the strip end past the nose. Drawn at zero
// preload as the page: set the strip toward the wheel before clamping so the nose bears. Knob stays on by gravity.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED (bore, boss, hub, nose). Click force and leaf rate unmodelled.
// Assembly: wheel over the post onto the boss, knob onto the hub, lower the leaf so the nose drops into a valley, screw.
// POSE: the page's stroke, wheel CCW one lobe pitch; 0 and 1 are both seated, the click lands at 1.
// Print (PETG): all +z, no support. Frame plate down, post up, pilot a teardrop. Wheel flat, hub up. Knob flat, socket
// to the bed, its non-bearing roof chamfered SOCK_ROOF so it is no ledge. Watch elephant foot on lobes and bore.
N = 8;               // lobes, one click each
R_IN = 12;           // mm valley radius
R_OUT = 16;          // mm crest radius
CREST_W = 6;         // deg crest flat width
WHEEL_T = 5;         // mm wheel thickness
WHEEL_Z = 5;         // mm wheel underside above the bed
KNOB_R = 9;          // mm knob radius
KNOB_H = 6;          // mm knob height
AXLE_R = 3;          // mm axle post radius
AXLE_H = 17;         // mm axle post height above the plate
PLATE_T = 3;         // mm frame plate thickness
BOSS_R = 5.5;        // mm wheel boss radius on the post (CHOSEN)
HUB_AF = 10;         // mm wheel hub hex across flats (CHOSEN)
HUB_H = 3;           // mm wheel hub height above the wheel (CHOSEN)
PTR_W = 2;           // mm pointer ridge width
PTR_H = 1.5;         // mm pointer ridge height (CHOSEN; page 2)
LEAF_T = 0.3;        // mm spring-steel strip thickness (bought, CHOSEN; page draws 2)
LEAF_W = 8;          // mm strip width (z)
LEAF_Z = 4;          // mm strip lower edge above the bed
NOSE_HALF = 30;      // deg V nose half-angle
ROOT_Y = -30;        // mm clamp screw station along the leaf
ANCHOR_L = 10;       // mm anchor block length (y)
ANCHOR_W = 6;        // mm anchor block depth (x)
ANCHOR_H = 10;       // mm anchor block height above the plate
SCREW_R = 1.5;       // mm M3 nominal radius
PILOT = 2.5;         // mm thread-forming pilot diameter in the anchor, UNVERIFIED
SCREW_L = 6;         // mm screw length under the head
HEAD_R = 2.8;        // mm screw head radius, ISO 7045 M3 dk 5.6 (page draws 5)
HEAD_T = 2.4;        // mm screw head height, ISO 7045 M3 k 2.4 (page draws 2)
SOCK_ROOF = 48;      // deg knob socket roof chamfer from horizontal, steeper than 45 so it prints (CHOSEN)
LIFT_MAX = 8;        // mm leaf deflection searched for the solve
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal where it seats face on face
PART = "all";        // frame | wheel | knob | leaf | screw | all | none
POSE = 0;            // 0 nose seated, wheel turns CCW one lobe pitch, 1 seated in the next valley (click)
$fn = 64;

// star: valley at 0 deg, crest flat centred at half a pitch, straight flanks between (the page's star())
function swc_star(n, ri, ro, cw) = [for (k = [0 : n - 1]) let(a = k * 360 / n, c0 = a + 180 / n - cw / 2,
    c1 = a + 180 / n + cw / 2) each [[ri * cos(a), ri * sin(a)], [ro * cos(c0), ro * sin(c0)], [ro * cos(c1), ro * sin(c1)]]];
// radius of the star along the ray at angle t
function swc_ray(pts, t) = let(d = [cos(t), sin(t)], m = len(pts)) min([for (i = [0 : m - 1])
    let(p1 = pts[i], e = pts[(i + 1) % m] - p1, den = e[0] * d[1] - e[1] * d[0],
        u = abs(den) < 1e-9 ? -1 : (d[0] * p1[1] - d[1] * p1[0]) / den, r = (p1 + u * e) * d)
    if (u >= -1e-9 && u <= 1 + 1e-9 && r > 0) r]);
// the leaf at nose deflection dn: slope angle at the nose, and the V apex
function swc_theta(dn, lf) = atan(1.5 * dn / lf);
function swc_apex(dn, lf, x_in, nose_h) = let(th = swc_theta(dn, lf)) [x_in + dn - nose_h * cos(th), nose_h * sin(th)];
function swc_gap(dn, lf, x_in, nose_h, pts, phi, c) = let(q = swc_apex(dn, lf, x_in, nose_h))
    norm(q) - swc_ray(pts, atan2(q[1], q[0]) - phi) - c;
function swc_solve(lo, hi, k, lf, x_in, nose_h, pts, phi, c) = k == 0 ? hi : let(m = (lo + hi) / 2)
    swc_gap(m, lf, x_in, nose_h, pts, phi, c) < 0 ? swc_solve(m, hi, k - 1, lf, x_in, nose_h, pts, phi, c)
                                                  : swc_solve(lo, m, k - 1, lf, x_in, nose_h, pts, phi, c);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module star_wheel_click(n=N, r_in=R_IN, r_out=R_OUT, crest_w=CREST_W, wheel_t=WHEEL_T, wheel_z=WHEEL_Z,
        knob_r=KNOB_R, knob_h=KNOB_H, axle_r=AXLE_R, axle_h=AXLE_H, plate_t=PLATE_T, boss_r=BOSS_R, hub_af=HUB_AF,
        hub_h=HUB_H, ptr_w=PTR_W, ptr_h=PTR_H, leaf_t=LEAF_T, leaf_w=LEAF_W, leaf_z=LEAF_Z, nose_half=NOSE_HALF,
        root_y=ROOT_Y, anchor_l=ANCHOR_L, anchor_w=ANCHOR_W, anchor_h=ANCHOR_H, screw_r=SCREW_R, pilot=PILOT,
        screw_l=SCREW_L, head_r=HEAD_R, head_t=HEAD_T, sock_roof=SOCK_ROOF, lift_max=LIFT_MAX, clr=CLR, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    pitch = 360 / n;
    pts = swc_star(n, r_in, r_out, crest_w);
    phi = pitch * max(0, min(1, POSE));
    x_in = r_out + c + 1;                       // strip's wheel-side face, 1 mm outside the crests (page)
    x_a = x_in + leaf_t + draw_clr;             // anchor's clamp face
    nose_h = x_in - (r_in + c);
    hn = nose_h * tan(nose_half);               // half the V's base
    y0 = root_y + anchor_l / 2;                 // the clamp's front edge: the leaf's root
    lf = -y0;                                   // free length, root to the nose station (y = 0)
    y_end = hn + 1;                             // strip end past the nose
    z_s = leaf_z + leaf_w / 2;                  // screw axis height
    solve = function(ph) swc_solve(0, lift_max, 40, lf, x_in, nose_h, pts, ph, c);
    dn = solve(phi);
    th = swc_theta(dn, lf);
    dn_max = max([for (k = [0 : 40]) solve(pitch * k / 40)]);   // most lift over the stroke
    strain = 1.5 * leaf_t * dn_max / (lf * lf);           // root bending strain, end-loaded cantilever
    fl = pts[1] - pts[0];
    valley_half = atan2(abs(fl[1]), fl[0]);
    crest_from = (pitch / 2 - crest_w / 2) / pitch;
    crest_to = (pitch / 2 + crest_w / 2) / pitch;
    hub_r = hub_af / 2 / cos(30);
    sock_r = (hub_af / 2 + c) / cos(30);
    knob_z = wheel_z + wheel_t + c;
    sock_top = wheel_z + wheel_t + hub_h + c;   // socket ceiling: c over the hub top, bears nothing
    roof_ap = axle_r + c + 0.4;                 // apothem where the chamfer meets the bore, 0.4 of flat left
    roof_h = (hub_af / 2 + c - roof_ap) * tan(sock_roof);
    x0 = -r_out - 8;  x1 = x_a + anchor_w + 5;  ya = root_y - 10;  yb = r_out + 6;
    assert(POSE >= 0 && POSE <= 1);
    assert(swc_gap(lift_max, lf, x_in, nose_h, pts, pitch / 2, c) >= 0, "the leaf cannot lift the nose over the crest");
    assert(nose_half < valley_half - 1, "nose wider than the valley: it rides the flanks and never seats");
    assert(boss_r < r_in - 1 && hub_r < knob_r - 1.5, "boss or hub too big");
    assert(sock_top + roof_h <= knob_z + knob_h - 1, "socket roof chamfer leaves under 1 mm of knob top");
    assert(head_r < anchor_l / 2 && pilot / 2 + 1.2 <= leaf_z + leaf_w / 2 - plate_t, "screw crowds the anchor");

    module frame() difference() {
        union() {
            translate([x0, ya, 0]) cube([x1 - x0, yb - ya, plate_t]);
            cylinder(r=axle_r, h=plate_t + axle_h);
            cylinder(r=boss_r, h=wheel_z - c);
            translate([x_a, root_y - anchor_l / 2, 0]) cube([anchor_w, anchor_l, plate_t + anchor_h]);
        }
        // teardrop pilot along x, its point up, so its roof is a 45 deg slope, not a ledge
        translate([x_a - 0.01, root_y, z_s]) rotate([0, 90, 0]) linear_extrude(anchor_w + 0.02)
            hull() { circle(d=pilot); translate([-pilot / 2 * sqrt(2) + 0.01, 0]) square(0.02, center=true); }
    }
    module wheel() rotate([0, 0, phi]) difference() {
        union() {
            translate([0, 0, wheel_z]) linear_extrude(wheel_t) polygon(pts);
            translate([0, 0, wheel_z + wheel_t - 0.01]) cylinder(r=hub_r, h=hub_h + 0.01, $fn=6);
        }
        translate([0, 0, wheel_z - 0.01]) cylinder(r=axle_r + c, h=wheel_t + hub_h + 0.02);
    }
    module knob() rotate([0, 0, phi]) difference() {
        union() {
            translate([0, 0, knob_z]) cylinder(r=knob_r, h=knob_h);
            translate([axle_r + c + 1, -ptr_w / 2, knob_z + knob_h - 0.01]) cube([knob_r - 0.5 - (axle_r + c + 1), ptr_w, ptr_h + 0.01]);
        }
        translate([0, 0, knob_z - 0.01]) cylinder(r=axle_r + c, h=knob_h + 0.02);
        translate([0, 0, knob_z - 0.01]) cylinder(r=sock_r, h=sock_top - knob_z + 0.02, $fn=6);
        // 45-plus roof from the socket's flats to the bore, so the ceiling is a slope, not a 2 mm ledge
        translate([0, 0, sock_top]) cylinder(r1=sock_r, r2=roof_ap / cos(30), h=roof_h, $fn=6);
    }
    // leaf: clamped flat on the anchor face back of y0, then w(y) = dn (3t^2 - t^3)/2 to the nose, straight beyond
    w = function(y) y <= y0 ? 0 : y <= 0 ? let(t = (y - y0) / lf) dn * (3 * t * t - t * t * t) / 2 : dn + y * tan(th);
    ys = concat([root_y - anchor_l / 2], [for (i = [0 : 16]) y0 + lf * i / 16], [y_end]);
    module leaf() union() {
        difference() {
            translate([0, 0, leaf_z]) linear_extrude(leaf_w)
                polygon(concat([for (y = ys) [x_in + w(y), y]], [for (i = [len(ys) - 1 : -1 : 0]) [x_in + leaf_t + w(ys[i]), ys[i]]]));
            translate([x_in - 1, root_y, z_s]) rotate([0, 90, 0]) cylinder(r=screw_r + c, h=leaf_t + 2);
        }
        translate([x_in + dn, 0, wheel_z]) rotate([0, 0, -th]) linear_extrude(wheel_t)
            polygon([[-nose_h, 0], [0.15, hn + 0.15 * tan(nose_half)], [0.15, -hn - 0.15 * tan(nose_half)]]);
    }
    module screw() translate([x_in - draw_clr, root_y, z_s]) rotate([0, 90, 0]) union() {
        translate([0, 0, -head_t]) cylinder(r=head_r, h=head_t);
        translate([0, 0, -0.01]) cylinder(r=pilot / 2 - draw_clr, h=screw_l + 0.01);
    }
    if (PART == "frame" || PART == "all") frame();
    if (PART == "wheel" || PART == "all") wheel();
    if (PART == "knob" || PART == "all") knob();
    if (PART == "leaf" || PART == "all") leaf();
    if (PART == "screw" || PART == "all") screw();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"frame\",\"wheel\",\"knob\",\"leaf\",\"screw\"],",
        "\"bear\":[[\"frame\",\"wheel\"],[\"frame\",\"knob\"],[\"wheel\",\"knob\"],[\"leaf\",\"wheel\"],",
        "[\"frame\",\"leaf\"],[\"screw\",\"leaf\"],[\"screw\",\"frame\"]],",
        "\"moves\":[\"wheel\",\"knob\",\"leaf\"],\"stays\":[\"frame\",\"screw\"],\"clr\":", c,
        ",\"print\":{\"frame\":\"+z\",\"wheel\":\"+z\",\"knob\":\"+z\"},\"bought\":[\"leaf\",\"screw\"]}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " clicks_per_turn=", n, " pitch_deg=", pitch,
        " lobe_h=", r_out - r_in, " valley_half_deg=", valley_half, " nose_half_deg=", nose_half,
        " nose_fits=", nose_half < valley_half - 1 ? 1 : 0, " crest_from=", crest_from, " overlap_at=", crest_to,
        " click_at=1 leaf_free_len=", lf, " leaf_lift_now=", dn, " leaf_slope_deg=", th, " leaf_lift_max=", dn_max,
        " leaf_root_strain_pct=", 100 * strain, " sock_roof_deg=", sock_roof, " sock_roof_h=", roof_h,
        " screw=ISO7045_M3x6 screw_engagement=", screw_l - leaf_t - draw_clr,
        " plate=", x1 - x0, "x", yb - ya, " fit_verified=0 force_modelled=0 preload_drawn=0"));
}
star_wheel_click(EMIT=true);
