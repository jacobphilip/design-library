// L2-12, L4-08, L4-19, L5-08 cable-tie pawl. mm. One printed tie: head, rooted pawl, toothed strap.
// Load pulls the threaded run -X. The tooth's square shoulder bears on the pawl's vertical tip face; the
// load runs down the pawl (compression, and it drives the tip deeper) into the root and the head's roof.
// No library: cube and polygon. Kinematics follow web/model.js (an unmeasured Panduit PA66 coupon): a square-bent
// loop in XZ, the strap bending about its 1.6 mm axis, the pawl turning about its root as a chord.
// PRINTED OPEN, as a real tie is moulded: the strap runs straight out of the head (POSE 0); you curl it and feed the
// tail through the head after printing (POSE THREAD_AT on). One-way: both stroke ends still bite.
// CHOSEN, not on the page: PAWL_L 15 (page 9), WIN_H 13 (page 10) and HEAD_L 17 (page 14) so the root strain at a
// crest is under 3 % (pawl_root_strain, DERIVED; the page's 9 mm pawl was ~8 %, past PETG's yield) and the pawl
// leans under 45 deg as printed; a head floor (page's), the pawl root 0.5 mm in from the head's end.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED (passage sides and floor, shoulder, pawl tip normal to the ramp).
// The strap bends once round the loop at about strap_bend_strain (DERIVED, ~12 %), a one-time set. Pull the tail +X.
// Print in TPU 95A or nylon (PA), which take that set; a PETG print is a test only. "+x": the head's -X end and the
// strap's flat face on the bed, the passage vertical, teeth up; the pawl leans a0 from vertical off the roof wall.
// Watch the pawl root (fatigue) and the strap's first bend.
PITCH = 4.8;       // mm tooth pitch (page)
TH = 2;            // mm tooth height (page)
STRAP_W = 8;       // mm strap width (page)
STRAP_T = 1.6;     // mm strap thickness (page)
HEAD_L = 17;       // mm head length along the passage (page 14; CHOSEN for the longer pawl)
HEAD_W = 14;       // mm head width across the strap (page)
WALL = 2.4;        // mm floor, roof and cheek thickness (page)
WIN_H = 13;        // mm roof underside above the head bottom, less WALL (page 10; CHOSEN)
PAWL_L = 15;       // mm pawl length, root to lower tip (page 9; CHOSEN for strain)
PAWL_T = 1.4;      // mm pawl thickness (page)
PAWL_W = 6.5;      // mm pawl width (page)
ROOT_IN = 0.5;     // mm pawl root beyond the end wall's thickness, CHOSEN
LOOP_L = 34;       // mm loop reach along -X at the seated pose (page)
LOOP_H = 13;       // mm loop drop below the head (page)
N_DROP = 4;        // tooth drops across the tightening stroke (page)
N_TEETH = 16;      // teeth on the strap (page)
THREAD_AT = 0.1;   // POSE at which the tie is threaded and seated; before it, as printed
CLR = 0.20;        // mm clearance per face, UNVERIFIED
PART = "all";      // tie | all | none
POSE = 0;          // 0 as printed (open); THREAD_AT threaded and seated on a shoulder; 1 four drops tighter

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module cable_tie_pawl(pitch=PITCH, th=TH, strap_w=STRAP_W, strap_t=STRAP_T, head_l=HEAD_L, head_w=HEAD_W,
        wall=WALL, win_h=WIN_H, pawl_l=PAWL_L, pawl_t=PAWL_T, pawl_w=PAWL_W, root_in=ROOT_IN, loop_l=LOOP_L,
        loop_h=LOOP_H, n_drop=N_DROP, n_teeth=N_TEETH, thread_at=THREAD_AT, clr=CLR, PART=PART, POSE=POSE,
        EMIT=false) {
    c = max(0.05, clr);
    // Polygon in the XZ plane, extruded from y0 to y1. A 2D point (x, z) stays (x, z).
    module y_span(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
    side = strap_w / 2 + c;                                  // passage half-width
    yo = head_w / 2;
    z_strap = wall + c;                                      // threaded run's underside, CLR over the floor
    base = z_strap + strap_t;                                // tooth-root plane on the threaded run
    z_root = wall + win_h;                                   // roof underside (page zRoot)
    z_top = z_root + wall;
    slope = th / pitch;
    rise = slope * c;                                        // ramp height across the shoulder gap
    cn = c * sqrt(1 + slope * slope);                        // vertical lift that puts the tip CLR normal to the ramp
    R = sqrt(pawl_l * pawl_l + pawl_t * pawl_t);
    beta = atan2(pawl_t, pawl_l);
    x_root = wall + root_in;
    a0 = asin((z_root - base - cn - rise) / R) - beta;        // relaxed (printed and seated) chord, deg
    crest = asin((z_root - base - cn - rise - th) / R) - beta;
    tip0 = x_root + R * cos(a0 + beta);
    shift = R * (cos(crest + beta) - cos(a0 + beta));
    total = n_drop * pitch + shift;
    threaded = POSE >= thread_at;
    u = threaded ? (POSE - thread_at) / (1 - thread_at) : 0;
    travel = u * total;
    drops = max(0, min(n_drop, floor((travel - shift) / pitch + 1e-9)));
    q = (z_root - (base + cn + rise) - slope * (tip0 + travel - drops * pitch - x_root)) / R;
    ang = threaded ? atan(slope) + asin(q / sqrt(1 + slope * slope)) - beta : a0;
    function wpt(xl, zl) = [x_root + xl * cos(ang) + zl * sin(ang), z_root - xl * sin(ang) + zl * cos(ang)];
    ut = pawl_l - pawl_t * tan(a0);                          // upper tip, so the seated tip face is vertical
    u_r = -pawl_t / tan(a0) - 0.3;                           // lower face run 0.3 mm on into the roof
    tip = wpt(pawl_l, -pawl_t);
    up = wpt(ut, 0);
    p1 = wpt(u_r, -pawl_t);
    qr = wpt(-0.3, 0);
    // Strain: tip deflection across the pawl at a crest (chord turn x R), cantilever root strain 1.5 t d / L^2.
    defl = R * (a0 - crest) * PI / 180;
    strain = 1.5 * pawl_t * defl / (pawl_l * pawl_l);
    // The loop (seated pose values; teeth sit at fixed arc length s along the strap's toothed, outer face).
    t = strap_t;
    lft = -loop_l + travel / 2;
    origin = tip0 + travel;                                  // page origin; shoulders sit +c past it
    xs = [for (i = [0:n_teeth - 1]) origin + (i - n_teeth / 2) * pitch + c];
    rgt = xs[n_teeth - 1] + pitch;                           // end of the last ramp, the tail end
    s_of = function(x) 2 * loop_h + t + base - 2 * lft + x;  // arc length on the outer face, root top = 0
    s_t = [for (x = xs) s_of(x)];
    s_end = s_of(rgt);
    bite = base + th - tip[1];
    tip_max = x_root + R * cos(crest + beta);
    click_at = thread_at + (1 - thread_at) * (pitch + shift) / total;
    assert(POSE >= 0 && POSE <= 1 && thread_at > 0 && thread_at < 1);
    assert(a0 <= 45, "pawl leans past 45 deg as printed");
    assert(strain < 0.03, "pawl root strain at a crest is 3 % or more");
    assert(yo - side >= 1.2, "a cheek is under three 0.4 mm lines");
    assert(pawl_w / 2 + 0.4 < side, "pawl meets a cheek");
    assert(p1[0] > 0.2 && qr[0] > 0.2, "pawl root runs out of the head's end");
    assert(tip_max < head_l - 0.4 && up[0] < head_l - 0.4, "pawl walks out of the head");
    assert(xs[0] > lft + t + 0.5, "a tooth lands on the bend");
    assert(lft + t < -1, "the bend has reached the head");
    assert(base + th - (base + rise + cn) > 1, "seated pawl has under 1 mm of holding overlap");

    // Threaded: model.js's strap outline with the teeth on its top run. Printed: the same strap straight down -Z.
    teeth_run = [for (i = [0:n_teeth - 1]) each [[xs[i], base], [xs[i], base + th]]];
    loop_pts = concat([[0, 0.2], [t, 0.2], [t, -loop_h], [lft, -loop_h], [lft, base]], teeth_run,
        [[rgt, base], [rgt, z_strap], [lft + t, z_strap], [lft + t, -loop_h + t], [0, -loop_h + t]]);
    teeth_open = [for (i = [0:n_teeth - 1]) each [[t, -s_t[i]], [t + th, -s_t[i]]]];
    open_pts = concat([[0, 0.2], [t, 0.2]], teeth_open, [[t, -s_end], [0, -s_end]]);

    if (PART == "tie" || PART == "all") union() {
        // Floor, roof and cheeks as ONE outline run along X. As four cubes their end faces lay flush on x = 0 and
        // left an edge with four faces at one pose (not watertight, found 2026-11-12). Same head.
        rotate([90, 0, 90]) linear_extrude(head_l) difference() {
            translate([-yo, 0]) square([head_w, z_top]);
            translate([-side, wall]) square([2 * side, z_root - wall]);           // the passage
        }
        y_span(-strap_w / 2, strap_w / 2) polygon(threaded ? loop_pts : open_pts);
        y_span(-pawl_w / 2, pawl_w / 2) polygon([[p1[0], z_root + 0.6], p1, tip, up, qr, [qr[0], z_root + 0.6]]);
    }

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tie\"],\"bear\":[],\"moves\":[\"tie\"],\"stays\":[],",
        "\"print\":{\"tie\":\"+x\"},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("threaded=", threaded ? 1 : 0, " thread_at=", thread_at,
        " shoulder_gap_seated=", c, " bite=", bite, " tip_z=", tip[1], " pawl_deg=", ang, " a0_deg=", a0,
        " crest_deg=", crest, " pawl_tip_defl=", defl, " pawl_root_strain=", strain,
        " strap_bend_strain=", strap_t / loop_h, " drops=", drops, " travel=", travel, " click_at=", click_at,
        " overlap_at=", click_at, " passage=", 2 * side, " strap_length=", s_end + 0.2,
        " loop_opening=", loop_h - 2 * t, " rgt=", rgt, " lft=", lft,
        " false_click=0 fit_verified=0 force_modelled=0"));
}
cable_tie_pawl(EMIT=true);
