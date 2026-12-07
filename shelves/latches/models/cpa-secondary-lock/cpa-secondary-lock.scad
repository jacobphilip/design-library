// L2-20 / M06 CPA secondary lock (TE/Yazaki/Molex), a working coupon. mm. 2026-10-21.
// Load: the housing pulled -X off its mate: housing -> root pocket -> pressed foot -> 2 mm beam -> hook's square -X
// face -> the keeper's +X face -> the mate (the other connector half, held). The secondary plate, held down by the
// guide lips, blocks the beam's lift until it is slid clear. Geometry is web/model.js P and derive(). No library.
// CHANGED 2026-10-21 (review): the keeper was a loose block, now on a MATE that wraps the runners (channel walls in y,
// a floor under and lips over the runners in z, free in X); the primary's foot is pressed and glued in a root pocket
// so the beam FLEXES (drawn as a chord about the pocket's edge), ANGLE 10 (page 20, which strains it ~4 %); the nub
// is CLR off the lower lip (it was flush). ADDED (Jacob 2026-10-21): an end wall across the mate's +X end is the
// full-insertion stop, CLR off the housing's +X end (runners and lips, x = LEN) when the keeper is CLR off the hook.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED; force unmodelled.
// POSE 0 to SLIDE_END retracts the secondary (it rides the rear ramp, then drops); then the primary lifts ANGLE.
// Assemble: drop the primary in between the guide lips and press its foot home (a drop of glue); slide the secondary
// in at the open rear up to the ramp's step (unlocked); slide the mate on from +X (the hook's sloped +X face rides
// over the keeper and drops behind it, the end wall stops it); lift the secondary over the step and push it home under the lips.
// Print PETG: housing +z (lip ledges 1.2 mm); primary broad face down, hook up (-z); secondary plate down, nub up
// (-z); mate floor down (+z, lip ledges 1.8 mm). Watch the 0.8 mm lips, flash in the track, and the beam's root.
LEN = 28;            // mm primary beam length, root to the tip
W = 6;               // mm primary beam and keeper width (y)
T = 2;               // mm beam, foot and lip thickness
ROOT = 10;           // mm pivot height; the beam underside at rest
HOOK_X = 24;         // mm hook's square -X face, from the root
HOOK_H = 4;          // mm hook depth below the beam
KEEPER_W = 8;        // mm keeper length (x)
KEEPER_Z = 7;        // mm page's keeper underside; its top KEEPER_Z + KEEPER_H, the block stands on the mate floor
KEEPER_H = 2;        // mm keeper height
ANGLE = 10;          // deg primary chord at full lift (page 20; 10 keeps the flexing beam near 2 % strain)
LOCK_X = 14;         // mm secondary plate's -X face at rest
LOCK_L = 12;         // mm secondary plate length (x)
LOCK_W = 10;         // mm secondary plate width (y)
LOCK_T = 2;          // mm secondary plate thickness
LOCK_TRAVEL = 34;    // mm secondary slide, finished at SLIDE_END
RAIL = 3;            // mm runner thickness (y) and root-foot length (x)
DETENT_X = -16;      // mm ramp high end; the click is past this
DETENT_RUN = 4;      // mm ramp length, high end toward -X
DETENT_H = 1;        // mm ramp rise
NUB = 1;             // mm secondary bump (x); NUB - CLR across (y)
MATE_LIP = 1.8;      // mm mate lip reach over each runner top (CHOSEN, a printable ledge)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
SLIDE_END = 0.4;     // POSE where the slide ends and the lift begins
PART = "all";        // housing | secondary | primary | mate | all | none
POSE = 0;            // 0 locked; SLIDE_END secondary clear; 1 primary lifted

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module cpa_secondary_lock(len=LEN, w=W, t=T, root=ROOT, hook_x=HOOK_X, hook_h=HOOK_H, keeper_w=KEEPER_W,
        keeper_z=KEEPER_Z, keeper_h=KEEPER_H, angle=ANGLE, lock_x=LOCK_X, lock_l=LOCK_L, lock_w=LOCK_W,
        lock_t=LOCK_T, lock_travel=LOCK_TRAVEL, rail=RAIL, detent_x=DETENT_X, detent_run=DETENT_RUN,
        detent_h=DETENT_H, nub=NUB, mate_lip=MATE_LIP, clr=CLR, slide_end=SLIDE_END, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    guide_y = lock_w / 2 + c;                              // runner inner face
    inner_y = w / 2 + c;                                   // beam channel; the lower lip's inner face
    lip_y = lock_w / 2 - nub;                              // nub channel's inner face, CLR off the nub
    cap_z = root + t + lock_t + 2 * c;                     // underside of the guide lips
    keeper_x = hook_x - c - keeper_w;                      // keeper's -X face; its +X face is CLR off the hook
    ledge_z = root + t - detent_h - c;                     // ramp base; the page lowers it by CLR
    z0 = root - t;                                         // housing bottom, and the foot's underside at rest
    rail_len = len + lock_travel;
    runner_top = cap_z + t;
    k_top = keeper_z + keeper_h;                           // keeper top (page)
    mfl = root - hook_h - c;                               // mate channel floor, CLR under the hook
    mz0 = mfl - t;                                         // mate underside
    m_in = guide_y + rail + c;                             // mate cheek inner face, CLR off the runner
    m_out = m_in + t;
    stop_x = len + c;                                      // mate end wall's -X face: CLR off the housing's +X end
    mx0 = keeper_x - t; mx1 = stop_x + t;                  // mate length
    hx = hook_x - rail;                                    // hook face from the flex root (the pocket's +X edge)
    free_l = len - rail;                                   // free beam length
    strain = function(a) 3 * t * free_l * sin(a) / (2 * free_l * free_l);   // end-loaded cantilever, chord a
    lip_w = lip_y - inner_y;
    guide_w = guide_y - lip_y;
    clamp = function(v) max(0, min(1, v));
    slide = lock_travel * clamp(POSE / slide_end);
    phase = clamp((POSE - slide_end) / (1 - slide_end));
    theta = angle * phase;                                 // deg, chord about the root
    nx = lock_x - slide;                                   // nub's -X face
    right = detent_x + detent_run;
    rise = (right - nx) * detent_h / detent_run;
    lift = (nx >= right || nx + nub <= detent_x) ? 0 : max(0, min(detent_h, rise) - c);
    // OpenSCAD asin/atan2 are degrees, so the ratio matches the page's radian form.
    overlap_ang = asin((k_top - root) / sqrt(hx * hx + hook_h * hook_h)) + atan2(hook_h, hx);
    overlap_at = slide_end + (1 - slide_end) * overlap_ang / angle;
    click_at = slide_end * (lock_x + nub - detent_x) / lock_travel;
    clearance = root + hx * sin(theta) - hook_h * cos(theta) - k_top;
    clear0 = root - hook_h - k_top;                        // corner vs keeper top, at rest (negative holds)
    face_overlap = min(root, k_top) - max(root - hook_h, mfl);
    lock_clear = lock_x + lock_l - slide;                  // plate's +X end; negative means clear of the root
    assert(POSE >= 0 && POSE <= 1);
    assert(lip_w >= 0.8 - 1e-9, "lower lip is under two 0.4 mm lines");
    assert(guide_w <= 2, "guide lip ledge is over the 2 mm print limit");
    assert(guide_w - (nub - c) >= 2 * c - 1e-9, "nub channel is tighter than the nub plus CLR each side");
    assert(m_in - mate_lip > guide_y + 0.8 && mate_lip <= 2, "mate lip misses the runner top or is an unprintable ledge");
    assert(strain(angle) < 0.025, "beam root strain over 2.5 % at full lift");
    assert(lock_l + right <= 1e-9, "plate still under the lips when the nub meets the ramp");
    assert(lock_x + lock_l - lock_travel < -c, "secondary still covers the beam when the lift starts");
    assert(click_at < slide_end && overlap_at > slide_end, "withdrawal click would be the primary release");
    assert(clear0 < -1 && face_overlap > 1, "hook does not hold the keeper at rest");
    assert(root + hx * sin(angle) - hook_h * cos(angle) - k_top > c,
        "full lift does not clear the keeper");

    // XZ section extruded over y in [y0, y1]. Faces that meet use the same coordinate.
    module xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();
    module housing() union() {
        for (s = [-1, 1]) {
            translate([-lock_travel, s > 0 ? guide_y : -guide_y - rail, z0])
                cube([rail_len, rail, runner_top - z0]);
            translate([-lock_travel, s > 0 ? inner_y : -lip_y, z0])
                cube([rail_len, lip_w, 2 * t]);
            // 0.05 mm into the runner: a shared face is not a shared volume.
            translate([0, s > 0 ? lip_y : -guide_y - 0.05, cap_z])
                cube([len, guide_w + 0.05, t]);
        }
        // Root block: the foot's pocket, walls on all four sides, drawn line-on-line (a press fit, glued).
        difference() {
            translate([-rail, -guide_y - rail, z0]) cube([3 * rail, 2 * (guide_y + rail), root - z0]);
            translate([0, -w / 2, z0 - 1]) cube([rail, w, root - z0 + 2]);
        }
        translate([detent_x, lip_y - 0.05, z0]) cube([detent_run, guide_w + 0.1, ledge_z - z0]);
        xz(lip_y - 0.05, guide_y + 0.05) polygon([
            [detent_x, ledge_z + detent_h],
            [detent_x, ledge_z - 0.05],
            [detent_x + detent_run, ledge_z - 0.05],
            [detent_x + detent_run, ledge_z]]);
    }
    module secondary() translate([-slide, 0, lift]) union() {
        translate([lock_x, -lock_w / 2, root + t + c]) cube([lock_l, lock_w, lock_t]);
        translate([lock_x, lip_y + c, root + t - detent_h])
            cube([nub, nub - c, detent_h + c + 0.05]);      // 0.05 into the plate
    }
    // One section, unioned in 2-D: the foot and root stub stay in the pocket; past x = rail the beam turns theta
    // about the pocket's top edge (a chord, as the page draws it; the real beam curves).
    module primary() xz(-w / 2, w / 2) union() {
        translate([0, z0]) square([rail, root + t - z0]);                                 // foot and root stub
        hull() {
            translate([rail - 0.02, root]) square([0.02, t]);
            translate([rail, root]) rotate(theta) square([0.02, t]);
        }
        translate([rail, root]) rotate(theta) translate([-rail, -root]) {
            translate([rail, root]) square([len - rail, t]);
            polygon([[hook_x, root + 0.05], [len, root + 0.05], [len - hook_h / 2, root - hook_h], [hook_x, root - hook_h]]);
        }
    }
    // The mating half: a C round the runners. Its floor under the runners and lips over their tops hold it in z,
    // the channel walls (CLR off the hook) and cheeks in y; it is free in X. The keeper stands on the channel floor.
    module mate() union() {
        difference() {
            translate([mx0, -m_out, mz0]) cube([mx1 - mx0, 2 * m_out, z0 - c - mz0]);
            translate([mx0 - 1, -inner_y, mfl]) cube([mx1 - mx0 + 2, 2 * inner_y, z0]);
        }
        for (s = [-1, 1]) {
            translate([mx0, s > 0 ? m_in : -m_out, mz0]) cube([mx1 - mx0, t, runner_top + c + t - mz0]);
            translate([mx0, s > 0 ? m_in - mate_lip : -m_out, runner_top + c])
                cube([mx1 - mx0, mate_lip + t, t]);
        }
        translate([keeper_x, -w / 2, mfl - 0.05]) cube([keeper_w, w, k_top - mfl + 0.05]);
        translate([stop_x, -m_out, mz0]) cube([mx1 - stop_x, 2 * m_out, runner_top + c + t - mz0]);   // stop wall
    }

    if (PART == "housing" || PART == "all") housing();
    if (PART == "secondary" || PART == "all") secondary();
    if (PART == "primary" || PART == "all") primary();
    if (PART == "mate" || PART == "all") mate();

    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"housing\",\"secondary\",\"primary\",\"mate\"],",
        "\"bear\":[[\"primary\",\"mate\"],[\"primary\",\"housing\"],[\"mate\",\"housing\"],[\"secondary\",\"housing\"],",
        "[\"secondary\",\"primary\"]],",
        "\"moves\":[\"secondary\",\"primary\"],\"stays\":[\"housing\",\"mate\",\"secondary\",\"primary\"],",
        "\"motion_windows\":{\"secondary_moves\":[0,", slide_end, "],\"secondary_stays\":[", slide_end, ",1],",
        "\"primary_moves\":[", slide_end, ",1],\"primary_stays\":[0,", slide_end, "]},",
        "\"clr\":", c, ",\"print\":{\"housing\":\"+z\",\"secondary\":\"-z\",\"primary\":\"-z\",\"mate\":\"+z\"},",
        "\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str(
        "fit_per_face=", c, " slide=", slide, " theta_deg=", theta, " lift=", lift,
        " overlap_at=", overlap_at, " click_at=", click_at, " hook_clearance=", clearance,
        " corner_below_top_at_rest=", -clear0, " face_overlap_z=", face_overlap,
        " lock_clear=", lock_clear, " keeper_gap=", c, " guide_y=", guide_y, " inner_y=", inner_y,
        " lip_y=", lip_y, " lip_w=", lip_w, " lip_ledge=", guide_w, " cap_z=", cap_z,
        " keeper_x=", keeper_x, " ledge_z=", ledge_z, " travel=", lock_travel,
        " coupon_x=", rail_len, " coupon_y=", 2 * (guide_y + rail),
        " flex_root_x=", rail, " free_beam=", free_l, " release_deg=", overlap_ang,
        " root_strain_release=", strain(overlap_ang), " root_strain_full=", strain(angle),
        " nub_y=[", lip_y + c, ",", lip_y + nub, "] nub_gaps=", c, " foot_fit=0 (press, glued)",
        " mate=", mx1 - mx0, "x", 2 * m_out, "x", runner_top + c + t - mz0, " mate_floor=", mfl,
        " mate_lip_on_runner=", guide_y + rail - (m_in - mate_lip), " insertion_stop_gap=", stop_x - len,
        " axial_play=", 2 * c,
        " fit_verified=0 force_modelled=0 spring=0"));
}
cpa_secondary_lock(EMIT=true);
