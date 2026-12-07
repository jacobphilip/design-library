// L3-05 squeeze-and-turn closure, two-piece household-cleaner CR cap: neck, inner closure with 12 sawtooth castellations,
// outer shell with two flexing pads. mm. 2026-10-21. Dimensions are web/model.js's P unless marked CHOSEN.
// Load (torque): opening turn -> shell -> squeezed tab's leading side -> the 1.2 mm root step of a castellation -> closure ->
//   thread -> neck. Unsqueezed the tab reaches only the ramps and rides over (MODE="ratchet"); closing always drives on the
//   steep drop face. Thread: BOSL2 generic_threaded_rod, trapezoidal profile; the closure is cut by the SAME rod grown CLR
//   normal to every flank (as twist-friction-collar.scad). CHOSEN: thread 28 x 4 x 2-start (lead 8, the page's), 1.2 deep,
//   100 deg included (flanks 40 deg off the axis, so both print); tab a 4 mm parallel-sided block so it never closes on a
//   tooth face; the pad bends about its top edge (the page moves it rigidly), TRAVEL is the tab's bottom; drop face CLR off
//   the SQUEEZED tab; tooth tops 50 deg conical inside the ramp root, tab top 50 deg chamfer; a retaining lip (model.js
//   omits its bead from the drawing): the skirt's foot reaches in to LIP_R, CLR under the teeth, so the shell can't lift
//   off and bare the castellations. MEASURED: nothing. CLR 0.20 per face UNVERIFIED; squeeze and snap-on force unknown.
// POSE, MODE="open": 0 rest, SQ_END pads squeezed TRAVEL, then the shell turns TURN; the closure waits FREE deg, then turns
//   and rises lead x turn / 360. MODE="ratchet": shell turns TURN unsqueezed, pads lift over a tooth, closure stays. Gate
//   both modes; the shell BENDS (--keyframes --deform shell). Assembly: screw the closure down, push the shell on, tabs in
//   slots (180 deg is 6 pitches): the lip's 45 deg lead-in snaps it over the tooth tips. Print PETG: neck +z; closure -z;
//   shell top down (-z). Watch the 1.8 mm tooth-top ledge, the lip's 1 mm ledge, the pad slot (0.7 mm) bridging shut.
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
CLR = 0.20;          // mm clearance per face, UNVERIFIED: tab faces, thread flanks, roof, shell disc
D0 = 1.4;            // mm tab engagement at rest, tooth tip to tab
TRAVEL = 1.4;        // mm pad squeeze at the tab's bottom edge
TURN = 36;           // deg shell turn at full stroke
PITCH = 4;           // mm thread pitch, CHOSEN
STARTS = 2;          // thread starts, CHOSEN: lead = PITCH x STARTS = the page's 8
T_DEPTH = 1.2;       // mm thread depth, CHOSEN
T_ANGLE = 100;       // deg thread included angle, CHOSEN
R_TIP = 20;          // mm tooth tip radius
R_ROOT = 18.2;       // mm ramp root radius (top of the root step)
R_SK = 17;           // mm closure skirt radius (slot floor)
Z_T0 = 4;            // mm tooth bottom
H_T = 5;             // mm tooth height at the tip
TAB_W = 4;           // mm tab width
TEETH = 12;          // castellations
RAMP = 8;            // deg ramp
FLAT = 6;            // deg flat at the tip
R_SHI = 20.5;        // mm shell skirt inside radius
R_SHO = 23;          // mm shell skirt outside radius
PAD_ARC = 18;        // deg pad half-width
WIN_ARC = 20;        // deg pad window half-width
NECK_R = 14;         // mm neck thread major radius
NECK_IN = 11;        // mm neck bore radius
NECK_H = 18;         // mm neck height above the shoulder
BASE_R = 24;         // mm shoulder radius
BASE_T = 3;          // mm shoulder thickness
CL_Z0 = 2;           // mm closure skirt bottom
ROOF_T = 3;          // mm closure roof
SH_Z0 = 1;           // mm shell skirt bottom
DISC_T = 3;          // mm shell top disc
LIP_R = 19.5;        // mm retaining lip inside radius, 0.5 under the tooth tips (CHOSEN)
CHAMFER = 1.2;       // rise per run of the tab top and tooth tops (50 deg from flat), CHOSEN
SQ_END = 0.25;       // POSE where the squeeze ends and the turn starts (MODE "open")
MODE = "open";       // open | ratchet
FACETS = 96;         // $fn
PART = "all";        // neck | closure | shell | all | none
POSE = 0;            // 0 rest; see the header for each MODE

// BOSL2's trapezoidal_threaded_rod profile (pitch units), and the same profile pushed k out along every edge's normal and
// dropped k, as twist-friction-collar.scad and printed-thread.scad do.
function stc_profile(depth, ang) = let(pd=0.5*depth*tan(ang/2), z1=1/4-pd, z2=1/4+pd)
  [[-1/2,-depth],[-z2,-depth],[-z1,0],[z1,0],[z2,-depth],[1/2,-depth]];
function _stc_oline(a,b,k) = let(d=unit(b-a)) [a+k*[-d.y,d.x], d];
function _stc_lx(L1,L2) = let(p=L1[0],d=L1[1],q=L2[0],e=L2[1],den=d.x*e.y-d.y*e.x) abs(den)<1e-12 ? p : p+d*((q.x-p.x)*e.y-(q.y-p.y)*e.x)/den;
function stc_offset(pr,k) = let(n=len(pr), L=[for(i=[0:n-2]) _stc_oline(pr[i],pr[i+1],k)])
  [for(i=[0:n-1]) let(v = i==0 ? _stc_lx(L[0],[[-1/2,0],[0,1]]) : i==n-1 ? _stc_lx(L[n-2],[[1/2,0],[0,1]]) : _stc_lx(L[i-1],L[i])) [v.x, v.y-k]];

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module squeeze_and_turn_closure(clr=CLR, d0=D0, travel=TRAVEL, turn=TURN, pitch=PITCH, starts=STARTS, t_depth=T_DEPTH,
        t_angle=T_ANGLE, r_tip=R_TIP, r_root=R_ROOT, r_sk=R_SK, z_t0=Z_T0, h_t=H_T, tab_w=TAB_W, teeth=TEETH, ramp=RAMP,
        flat=FLAT, r_shi=R_SHI, r_sho=R_SHO, pad_arc=PAD_ARC, win_arc=WIN_ARC, neck_r=NECK_R, neck_in=NECK_IN,
        neck_h=NECK_H, base_r=BASE_R, base_t=BASE_T, cl_z0=CL_Z0, roof_t=ROOF_T, sh_z0=SH_Z0, disc_t=DISC_T, lip_r=LIP_R,
        chamfer=CHAMFER, sq_end=SQ_END, MODE=MODE, FACETS=FACETS, PART=PART, POSE=POSE, EMIT=false) {
    $fn = FACETS; $slop = 0;
    c = max(0.05, clr);
    md = function(x, m) x - m * floor(x / m);
    clamp = function(x) max(0, min(1, x));
    p_deg = 360 / teeth;
    lead = pitch * starts;
    hw = tab_w / 2;
    prof = stc_profile(t_depth / pitch, t_angle);
    z_roof = neck_h + c;                                 // closure roof underside, CLR over the neck rim
    z_cl_top = z_roof + roof_t;
    z_sh = z_cl_top + c;                                 // shell disc underside, CLR over the closure roof
    z_tt = z_t0 + h_t;                                   // tooth top at the tip
    z_tb = z_t0 + 0.2;                                   // tab bottom (the page's)
    z_p0 = z_tt + 0.3;                                   // pad panel bottom (the page's)
    r_h = (r_shi + r_sho) / 2;                           // pad hinge line: mid-wall, at the disc underside
    r_rest = r_tip - d0;                                 // tab inner face at rest
    r_sq = r_rest - travel;                              // tab inner face, bottom edge, squeezed
    z_h0 = z_sh;
    // Pad rotation about its hinge that puts the point (x0, z0) at radius `target` (+ inward, - outward).
    hinge = function(x0, z0, target) let(A = x0 - r_h, L = z_h0 - z0, R = sqrt(A * A + L * L))
        acos((target - r_h) / R) - atan2(L, A);
    // Angle from the pad's centre line at which a radial face sits CLR off a tab corner at x.
    mu = function(x) atan2(hw, x) + asin(c / sqrt(x * x + hw * hw));
    delta = mu(r_sq);                                    // drop face, behind the tab, at rest
    slot = p_deg - ramp - flat;
    a0 = slot - delta;                                   // root step of tooth 0, ahead of the tab
    free = a0 - mu(r_sq);                                // dead turn before the squeezed tab meets the root step
    hw_win = asin(hw / r_sk) + asin(c / r_sk);           // angular reach of the tab plus CLR, at the slot floor
    r_tooth = function(t) let(u = md(t - a0, p_deg))
        u < ramp ? r_root + (r_tip - r_root) * u / ramp : u < ramp + flat ? r_tip : r_sk;
    need = function(t) let(lo = t - hw_win, v = md(lo - a0 - ramp, p_deg))
        (v <= flat || v + 2 * hw_win >= p_deg) ? r_tip : max(r_tooth(lo), r_tooth(t + hw_win), r_sk);
    th_sq = hinge(r_rest, z_tb, r_sq);
    // Pose.
    open = MODE == "open";
    sq = open ? clamp(POSE / sq_end) : 0;
    phi = open ? turn * clamp((POSE - sq_end) / (1 - sq_end)) : turn * POSE;
    off = open ? max(0, phi - free) : 0;
    rise = lead * off / 360;
    lift_to = open ? r_rest : max(r_rest, need(phi) + c);
    theta = open ? hinge(r_rest, z_tb, r_rest - sq * travel) : hinge(r_rest, z_p0, lift_to);
    x_top_sq = r_h + (r_rest - r_h) * cos(th_sq) - (z_h0 - z_p0) * sin(th_sq);   // squeezed tab, top inner corner
    x_pad_sq = r_h + (r_shi - r_h) * cos(th_sq) - (z_h0 - z_p0) * sin(th_sq);    // squeezed pad panel, bottom inner edge
    max_lift = r_tip + c - r_rest;
    click_deg = p_deg - delta + hw_win;
    win_close = sq_end + (1 - sq_end) * free / turn;
    z_lip = z_t0 - c;                                    // lip top, CLR under the tooth undersides
    lead_h = r_tip + 0.3 - lip_r;                        // 45 deg lead-in: bore r_tip + 0.3 at the skirt foot
    assert(POSE >= 0 && POSE <= 1 && sq_end > 0 && sq_end < 1);
    assert(MODE == "open" || MODE == "ratchet");
    assert(PART == "neck" || PART == "closure" || PART == "shell" || PART == "all" || PART == "none");
    assert(r_rest > r_root, "tab reaches the root step unsqueezed: opens without a squeeze");
    assert(r_sq >= r_sk + c - 1e-9, "squeezed tab bottoms on the closure skirt");
    assert(x_top_sq <= r_root - 0.3, "squeezed tab's top stays above the ramp root: no drive");
    assert(free >= 0, "tab wider than the slot");
    assert(x_pad_sq > r_root && z_p0 - z_tt >= c, "squeezed pad panel hits the tooth tops");
    assert(r_shi > r_tip + c && neck_r - t_depth > neck_in + 1.2 && click_deg < turn);
    assert(lip_r < r_tip && lip_r > r_sk + c && sh_z0 + lead_h < z_lip - 1, "retaining lip: no catch, or no flat under it");

    module rod(d, pr) translate([0, 0, -1])
        generic_threaded_rod(d=d, l=neck_h + 1 + c, pitch=pitch, profile=pr, starts=starts, blunt_start=false, anchor=BOT);
    module wedge(a, r) polygon(concat([[0, 0]], [for (t = [-a:a / 8:a]) r * [cos(t), sin(t)]]));
    module neck() difference() {
        union() {
            translate([0, 0, -base_t]) cylinder(r=base_r, h=base_t);
            intersection() {
                rod(2 * neck_r, prof);
                translate([0, 0, -1]) cylinder(r=neck_r + 1, h=neck_h + 1);
            }
        }
        translate([0, 0, -base_t - 1]) cylinder(r=neck_in, h=base_t + neck_h + 2);
    }
    module tooth(a) {
        n = 8; m = 4; r_in = r_sk - 0.5;
        pts = concat([[r_in, a], [r_root, a]],
            [for (i = [1:n]) [r_root + (r_tip - r_root) * i / n, a + ramp * i / n]],
            [for (j = [1:m]) [r_tip, a + ramp + flat * j / m]], [[r_in, a + ramp + flat]]);
        translate([0, 0, z_t0]) linear_extrude(z_tt + chamfer * 2 - z_t0) polygon([for (q = pts) q[0] * [cos(q[1]), sin(q[1])]]);
    }
    module closure_home() union() {
        difference() {
            translate([0, 0, cl_z0]) cylinder(r=r_sk, h=z_cl_top - cl_z0);
            rod(2 * (neck_r + c), stc_offset(prof, c / pitch));
        }
        intersection() {
            union() for (k = [0:teeth - 1]) tooth(a0 + k * p_deg);
            union() {                                    // flat top outside the ramp root, a 50 deg cone inside it
                translate([0, 0, z_t0 - 1]) cylinder(r=r_tip + 3, h=z_tt - z_t0 + 1);
                translate([0, 0, z_tt - chamfer * 5]) cylinder(r1=r_root + 5, r2=r_root - 2, h=chamfer * 7);
            }
        }
    }
    module pad_home() intersection() {
        union() {
            translate([0, 0, z_p0]) linear_extrude(z_sh + 0.5 - z_p0) difference() {
                wedge(pad_arc, r_sho + 2); circle(r=r_shi);
            }
            zc = z_p0 + chamfer * (r_shi + 0.3 - r_rest);
            rotate([90, 0, 0]) linear_extrude(tab_w, center=true)
                polygon([[r_rest, z_tb], [r_sho + 1, z_tb], [r_sho + 1, zc], [r_shi + 0.3, zc], [r_rest, z_p0]]);
        }
        translate([0, 0, z_tb - 1]) cylinder(r=r_sho, h=z_sh + 2 - z_tb);
    }
    module shell_home(th) union() {
        difference() {
            translate([0, 0, sh_z0]) cylinder(r=r_sho, h=z_sh - sh_z0);
            translate([0, 0, z_lip]) cylinder(r=r_shi, h=z_sh - z_lip + 1);
            translate([0, 0, sh_z0 - 1]) cylinder(r=lip_r, h=z_lip - sh_z0 + 1.5);           // retaining lip bore
            translate([0, 0, sh_z0 - 0.01]) cylinder(r1=lip_r + lead_h + 0.01, r2=lip_r, h=lead_h + 0.01);  // lead-in
            for (g = [0, 180]) rotate([0, 0, g]) translate([0, 0, sh_z0 - 0.01]) linear_extrude(z_sh - sh_z0 + 0.02)
                wedge(win_arc, r_sho + 2);
        }
        translate([0, 0, z_sh]) cylinder(r=r_sho, h=disc_t);
        for (g = [0, 180]) rotate([0, 0, g])
            translate([r_h, 0, z_h0]) rotate([0, th, 0]) translate([-r_h, 0, -z_h0]) pad_home();
    }
    if (PART == "neck" || PART == "all") neck();
    if (PART == "closure" || PART == "all") translate([0, 0, rise]) rotate([0, 0, off]) closure_home();
    if (PART == "shell" || PART == "all") translate([0, 0, rise]) rotate([0, 0, phi]) shell_home(theta);

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"neck\",\"closure\",\"shell\"],",
        "\"bear\":[[\"closure\",\"neck\"],[\"shell\",\"closure\"]],",
        open ? str("\"moves\":[\"shell\",\"closure\"],\"stays\":[\"neck\",\"closure\"],",
                   "\"motion_windows\":{\"closure_moves\":[", win_close, ",1],\"closure_stays\":[[0,", win_close, "]]},")
             : "\"moves\":[\"shell\"],\"stays\":[\"neck\",\"closure\"],",
        "\"clr\":", c, ",\"print\":{\"neck\":\"+z\",\"closure\":\"-z\",\"shell\":\"-z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("mode=", MODE, " fit_per_face=", c, " lead=", lead,
        " rest_engagement=", r_tip - r_rest, " rest_above_root=", r_rest - r_root, " squeezed_reach=", r_tip - r_sq,
        " root_step_contact=", r_root - x_top_sq, "..", r_root - r_sq, " tab_skirt_gap=", r_sq - r_sk,
        " squeeze_tilt_deg=", th_sq, " drop_face_deg=", -delta, " root_step_deg=", a0, " free_deg=", free,
        " drive_starts_at=", win_close, " pad_tooth_gap=", z_p0 - z_tt, " ratchet_max_lift=", max_lift,
        " ratchet_max_tilt_deg=", -hinge(r_rest, z_p0, r_tip + c), " click_deg=", click_deg, " click_at=", click_deg / turn,
        " phi=", phi, " closure_turn=", off, " rise=", rise, " pad_theta_deg=", theta,
        " shell_OD=", 2 * r_sho, " lip_engagement=", r_tip - lip_r, " lip_gap=", z_t0 - z_lip,
        " lip_ledge=", r_shi - lip_r, " lip_snap_hoop_strain_pct=", 100 * (r_tip - lip_r) / lip_r, " fit_verified=0 force_modelled=0"));
}
squeeze_and_turn_closure(EMIT=true);
