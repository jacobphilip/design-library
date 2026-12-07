// L2-13 fir-tree (and L2-08 push clip): six graded fins on a stem, a push flange, a test panel with a round hole. mm.
// Load: panel pull-off. The flange's underside bears on the panel's front face. Pulled +Z, the clip slides 2.2 mm
// (AXIAL PLAY = NECK - PTH - CLR, DERIVED first_behind_gap; the page's 2.4 neck had none) until the panel's back face
// (z=0) bears on the rim of the first fin behind it, which tries to open the swept-back fin, so it holds.
// Defaults are web/model.js P: 6 ribs, hole R7 (Ø14), stem 3.8, rib radii 9.2 + 0.9 per step (largest at the flange),
// pitch 3.8, tip 3.2, flange R12 x 2.4, panel 40x36x3.6. No library: polygon and cube only.
// DEPARTURE: the page's 360° lathe ribs with a flat beta face cannot fold or print standing on the flange (each beta
// face is a 6-10 mm downward ledge, and a swept-back cone's rim starts in mid-air). This is a flat two-row tree, as
// the page's "profile split" moulding: one XZ profile extruded W in y, fins swept back toward the flange.
// CHOSEN (not on the page): W 6, fin sweep 60° from the axis, fin 1.0 mm thick, stem runs 1 mm below the last root,
// the flange a 24 x W bar (it bears on the round hole's front either side). NECK 6.0, not the page's 2.4: a fin
// that long folds up past a 2.4 neck into the flange (asserted); TRAVEL 36. POSE 0 seated, 1 extracted TRAVEL (+Z).
// A fin in the hole is drawn folded about its root just clear of the hole's chord at |y| = W/2 (a jump, as the page's
// radius jump). MEASURED: nothing. CLR 0.20 per face UNVERIFIED. Force and fin strain unknown.
// Print (PETG): clip on its side (+y), the profile face down: every fin is a wall; watch fin roots and elephant
// foot on the bed face. Panel flat (+z). The clip is a coupon of the geometry; a PA66 clip is a different part.
N = 6;              // ribs (fins per side)
HOLE = 7;           // mm panel hole radius (Ø14)
STEM = 3.8;         // mm stem half-thickness (x)
R0 = 9.2;           // mm tip-most fin rim radius
DR = 0.9;           // mm rim radius step per fin toward the flange
PITCH = 3.8;        // mm fin pitch along the axis
NECK = 6.0;         // mm flange underside to the first fin's rim top, CHOSEN (page 2.4)
TIP = 3.2;          // mm tip taper length
TIP_R = 0.8;        // mm tip half-width at its end
HEAD_R = 12;        // mm flange half-length (x)
HEAD_T = 2.4;       // mm flange thickness
W = 6;              // mm tree width (y), CHOSEN
FIN_T = 1.0;        // mm fin thickness normal to its faces, CHOSEN
SWEEP = 60;         // deg fin angle from the stem axis, rim toward the flange, CHOSEN
ROOT_IN = 0.5;      // mm fin root buried in the stem
STEM_RUN = 1.0;     // mm straight stem below the last fin root, CHOSEN
PTH = 3.6;          // mm panel thickness
PW = 40;            // mm panel length (x)
PD = 36;            // mm panel width (y)
CLR = 0.20;         // mm clearance per face, UNVERIFIED
TRAVEL = 36;        // mm extraction at POSE 1, CHOSEN (page 32)
FACETS = 96;        // facets on the hole
PART = "all";       // clip | panel | all | none
POSE = 0;           // 0 seated and holding; 1 extracted TRAVEL

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module fir_tree_clip(n=N, hole=HOLE, stem=STEM, r0=R0, dr=DR, pitch=PITCH, neck=NECK, tip=TIP, tip_r=TIP_R,
        head_r=HEAD_R, head_t=HEAD_T, w=W, fin_t=FIN_T, sweep=SWEEP, root_in=ROOT_IN, stem_run=STEM_RUN,
        pth=PTH, pw=PW, pd=PD, clr=CLR, travel=TRAVEL, facets=FACETS, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    lift = travel * POSE;
    z_f = pth + c;                                              // flange underside
    k = 1 / tan(sweep);                                         // fin rise per mm of run
    tz = fin_t / sin(sweep);                                    // fin thickness along z
    hc = sqrt(pow(hole * cos(180 / facets), 2) - pow(w / 2, 2));   // hole chord half-width at |y| = w/2, faceted
    x0 = hc - c;                                                // a fin in the hole stays inside this
    rim = function(i) r0 + (n - 1 - i) * dr;
    z_top = function(i) z_f - neck - i * pitch;                 // rim top, the page's rib top
    z_root = function(i) z_top(i) - (rim(i) - stem) * k - tz;   // fin root, lower corner on the stem face
    z_s = z_root(n - 1) - stem_run;                             // stem's straight part ends
    z_tip = z_s - tip;
    // Fin i as an XZ polygon, rest frame; its corners relative to the root point P = [stem, z_root].
    fin_pts = function(i) let(zr = z_root(i), run = rim(i) - stem)
        [[stem - root_in, zr - root_in * k], [rim(i), zr + run * k], [rim(i), zr + run * k + tz],
         [stem - root_in, zr - root_in * k + tz]];
    // Where the open fin, lifted, meets the panel slab at x >= x0: z from its lower edge at x0 to its rim top.
    in_hole = function(i) let(lo = z_root(i) + (x0 - stem) * k + lift, hi = z_top(i) + lift)
        hi > -c && lo < pth + c;
    behind = function(i) z_top(i) + lift < -c;
    maxx = function(i, d) max([for (p = fin_pts(i)) stem + (p[0] - stem) * cos(d) - (p[1] - z_root(i)) * sin(d)]);
    maxz = function(i, d) max([for (p = fin_pts(i)) z_root(i) + (p[0] - stem) * sin(d) + (p[1] - z_root(i)) * cos(d)]);
    clear = function(i) [for (d = [0:0.25:89]) if (maxx(i, d) <= x0) d][0];
    fold = function(i) in_hole(i) ? clear(i) : 0;
    fold_top = max([for (i = [0:n - 1]) maxz(i, clear(i))]);   // highest folded fin point, rest frame
    folds = [for (i = [0:n - 1]) fold(i)];
    n_behind = len([for (i = [0:n - 1]) if (behind(i)) i]);
    tip_clear = z_tip + travel - pth;
    assert(POSE >= 0 && POSE <= 1);
    assert(x0 - stem >= fin_t + 0.4, "no room in the hole for a folded fin");
    assert(r0 > hole + 1, "the tip-most fin barely passes the hole");
    assert(head_r > hole + 2, "flange does not cover the hole");
    assert(rim(0) < pw / 2 && hole < pd / 2, "panel too small");
    assert(tip_clear > 0, "TRAVEL does not take the tip out of the panel");
    assert(fold_top < z_f - c, "a folded fin reaches the flange: raise NECK");

    module profile() union() {
        polygon([[-tip_r, z_tip], [tip_r, z_tip], [stem, z_s], [stem, z_f], [-stem, z_f], [-stem, z_s]]);
        translate([-head_r, z_f]) square([2 * head_r, head_t]);
        for (i = [0:n - 1], m = [0, 1]) mirror([m, 0])
            translate([stem, z_root(i)]) rotate(folds[i]) translate([-stem, -z_root(i)]) polygon(fin_pts(i));
    }
    module clip() translate([0, 0, lift]) rotate([90, 0, 0]) linear_extrude(w, center=true) profile();
    module panel() difference() {
        translate([-pw / 2, -pd / 2, 0]) cube([pw, pd, pth]);
        translate([0, 0, -1]) cylinder(r=hole, h=pth + 2, $fn=facets);
    }
    if (PART == "clip" || PART == "all") clip();
    if (PART == "panel" || PART == "all") panel();

    v_panel = pw * pd * pth - facets / 2 * hole * hole * sin(360 / facets) * pth;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"clip\",\"panel\"],\"bear\":[[\"clip\",\"panel\"]],",
        "\"moves\":[\"clip\"],\"stays\":[\"panel\"],\"print\":{\"clip\":\"+y\",\"panel\":\"+z\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"panel\":", v_panel, "}}"));
    if (EMIT) echo("DERIVED", str("clr=", c, " lift=", lift, " flange_gap=", c, " hole_chord_at_w=", 2 * hc,
        " fold_room=", x0 - stem, " folded_top_below_flange=", z_f - fold_top, " rims=", [for (i = [0:n - 1]) rim(i)], " rim_tops=", [for (i = [0:n - 1]) z_top(i)],
        " folds_deg=", folds, " ribs_behind=", n_behind, "/", n, " smallest_capture=", r0 - hole,
        " first_behind_gap=", n_behind > 0 ? -max([for (i = [0:n - 1]) if (behind(i)) z_top(i) + lift]) : -1,
        " stem_len=", z_f - z_tip, " tip_clear_at_1=", tip_clear, " fit_verified=0 force=unknown"));
}
fir_tree_clip(EMIT=true);
