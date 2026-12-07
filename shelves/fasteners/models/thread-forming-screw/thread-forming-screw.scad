// F1-10 / F1-11 / F1-12 / F1-13 thread-forming and thread-cutting screws in a boss — SOLID-SPEC. mm. 2026-10-19.
// A ~3 mm self-threading pan-head screw clamps a lid with a clearance hole onto a printed boss with a blind pilot.
// Load: tension +Z. The head bears down on the lid top, the lid bottom on the boss top (z=BOSS_H), and only the
// thread the screw forms (F1-10, F1-11, F1-13) or cuts (F1-12) in the boss wall carries the pull. No library: the
// screw makes its own thread, so the pilot and clearance holes are plain cylinders and no thread is drawn.
// Geometry is web/model.js's (d 3, boss h10 with an 8 deep pilot, wall 2.5 from the major, lid 3 thick, plate
// 32 x 20 x 3, screw 8 under a Ø6 x 2.2 head). ROW picks the page's preset; pilots 2.4/2.4/2.5/2.3 are the page's,
// "from memory of the makers' tables", UNVERIFIED: this is the test piece that checks them.
// CHOSEN here: whole parts mirrored about y=0, not the page's half section; the lid's rim and the driver are dropped
// (the rim only teaches driver access, the driver is not printed). MEASURED: nothing. CLR 0.20 per face UNVERIFIED.
// The screw is a bought envelope: in the boss at PILOT_R - CLR (the real crests bite the pilot wall, not drawn),
// in the lid at the major Ø3 - 2*DRAW_CLR. Torque, pull-out and the boss's split threshold are unknown.
// Printing: PETG, 0.4 nozzle. Boss on its plate, pilot up (+z), the hoop as continuous perimeters, no supports in the
// blind hole; lid flat (+z). Check the pilot for ovality and elephant foot; never ream it. Use a fresh boss per screw.
// POSE: 0 seated and clamped, 1 backed out clear of the lid; the install is POSE 1 -> 0.
// DERIVED's hoop strain and chip height are the page's display estimates, not measurements.
CLR = 0.20;          // mm clearance per face (lid hole past the major, envelope inside the pilot), UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on a face it seats on
NOZZLE = 0.4;        // mm, for the wall counts in DERIVED only
ROW = 0;             // 0 F1-10 former (DELTA PT-type) | 1 F1-11 trilobular (PLASTITE-type) | 2 F1-12 Type F | 3 F1-13 Hi-Lo
PILOT_D = 0;         // mm printed pilot diameter; 0 takes the ROW preset (2.4 / 2.4 / 2.5 / 2.3, UNVERIFIED)
D = 3;               // mm screw nominal diameter
WALL_T = 2.5;        // mm boss wall from the screw's major radius outward
BOSS_H = 10;         // mm boss height above the plate
HOLE_DEPTH = 8;      // mm blind pilot depth from the boss top
PLATE_X0 = -14;      // mm plate's -x edge from the axis
PLATE_L = 32;        // mm plate length along x
PLATE_W = 20;        // mm plate width along y
PLATE_T = 3;         // mm plate thickness under the boss
LID_X0 = -12;        // mm lid's -x edge from the axis
LID_L = 28;          // mm lid length along x
LID_W = 18;          // mm lid width along y
LID_T = 3;           // mm lid thickness
SCREW_L = 8;         // mm screw length under the head
HEAD_R = 3;          // mm pan-head radius
HEAD_H = 2.2;        // mm pan-head height
REC_R = 1.3;         // mm drive recess radius (T10 / PH1, drawn round)
REC_D = 1.2;         // mm drive recess depth
POINT = 1.5;         // mm tapered point length
TIP_R = 0.4;         // mm radius at the point's end
LIFT = 2;            // mm screw tip above the lid top at POSE 1
PART = "all";        // boss | lid | screw | all | none
POSE = 0;            // Service: 0 seated and clamped, 1 backed out clear of the lid
$fn = 64;

module thread_forming_screw(clr=CLR, draw_clr=DRAW_CLR, nozzle=NOZZLE, row=ROW, pilot_d=PILOT_D, d=D,
        wall_t=WALL_T, boss_h=BOSS_H, hole_depth=HOLE_DEPTH, plate_x0=PLATE_X0, plate_l=PLATE_L,
        plate_w=PLATE_W, plate_t=PLATE_T, lid_x0=LID_X0, lid_l=LID_L, lid_w=LID_W, lid_t=LID_T,
        screw_l=SCREW_L, head_r=HEAD_R, head_h=HEAD_H, rec_r=REC_R, rec_d=REC_D, point=POINT, tip_r=TIP_R,
        lift=LIFT, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    eps = 0.01;
    names = ["F1-10_former", "F1-11_trilobular", "F1-12_TypeF_cutter", "F1-13_HiLo"];
    pilots = [2.4, 2.4, 2.5, 2.3];         // page presets, UNVERIFIED
    roots = [2.2, 2.2, 2.46, 2.0];         // page display roots (2.46 = ISO M3 minor)
    lobes = [0, 0.15, 0, 0];               // trilobe out-of-round, page
    pd = pilot_d > 0 ? pilot_d : pilots[row];
    pilot_r = pd/2;  root_r = roots[row]/2;  lobe = lobes[row];
    major_r = d/2 + lobe;
    boss_r = major_r + wall_t;
    clear_r = d/2 + 0.2 + clr;             // page: d/2 + 0.2 + clr (Ø3.8 at the defaults)
    env_r = pilot_r - clr;                 // envelope in the pilot
    shank_r = d/2 - draw_clr;              // envelope through the lid
    zf = boss_h - hole_depth;              // pilot floor above the plate top
    lid_top = boss_h + lid_t;
    tip_seat = lid_top + draw_clr - screw_l;
    travel = screw_l + lift;
    zs = travel*POSE;
    engage = boss_h - tip_seat;
    well = tip_seat - zf;
    // Page's display estimates: displaced annulus (half the thread volume) into a hoop, or as chips at x2 bulk.
    ann = major_r*major_r - pilot_r*pilot_r;
    disp = row == 2 ? 0 : max(0, 0.5*PI*ann - (row == 1 ? 0.5*PI*(2*(d/2)*lobe + lobe*lobe/2) : 0));
    grow = sqrt(boss_r*boss_r + disp/PI) - boss_r;
    rc = pilot_r - 0.05;
    chip_h = row == 2 ? 0.5*2*ann/(rc*rc)*engage : 0;
    assert(POSE >= 0 && POSE <= 1);
    assert(row >= 0 && row <= 3 && row == floor(row), "ROW is 0..3");
    assert(pilot_r < major_r, "pilot is not under the major: nothing for the screw to bite");
    assert(clear_r - major_r >= clr - 1e-6, "lid hole clears the screw major by less than CLR per face");
    assert(clear_r < head_r - 1, "pan head falls through the lid hole");
    assert(env_r > tip_r, "envelope thinner than the point");
    assert(wall_t >= 2*nozzle, "boss wall under two nozzle lines from the major");
    assert(zf + plate_t >= 1.2, "floor under the pilot under three 0.4 mm lines");
    assert(well >= clr, "screw bottoms in the pilot: the head would stand proud");
    assert(chip_h <= well, "Type F chips fill the well: the screw jams proud");
    assert(boss_r <= plate_w/2 && boss_r <= -plate_x0 && boss_r <= plate_x0 + plate_l, "boss leaves the plate");
    assert(boss_r <= lid_w/2 && boss_r <= -lid_x0 && boss_r <= lid_x0 + lid_l, "lid does not cover the boss top");

    module boss() difference() {
        union() {
            translate([plate_x0, -plate_w/2, -plate_t]) cube([plate_l, plate_w, plate_t + eps]);
            cylinder(r=boss_r, h=boss_h);
        }
        translate([0, 0, zf]) cylinder(r=pilot_r, h=hole_depth + eps);
    }
    module lid() difference() {
        translate([lid_x0, -lid_w/2, boss_h]) cube([lid_l, lid_w, lid_t]);
        translate([0, 0, boss_h - eps]) cylinder(r=clear_r, h=lid_t + 2*eps);
    }
    module screw() translate([0, 0, zs]) difference() {
        union() {
            translate([0, 0, tip_seat]) cylinder(r1=tip_r, r2=env_r, h=point);
            translate([0, 0, tip_seat + point - eps]) cylinder(r=env_r, h=boss_h + draw_clr - tip_seat - point + 2*eps);
            translate([0, 0, boss_h + draw_clr]) cylinder(r=shank_r, h=lid_t + eps);   // starts off the boss top
            translate([0, 0, lid_top + draw_clr]) cylinder(r=head_r, h=head_h);
        }
        translate([0, 0, lid_top + draw_clr + head_h - rec_d]) cylinder(r=rec_r, h=rec_d + eps);
    }
    if (PART == "boss" || PART == "all") boss();
    if (PART == "lid" || PART == "all") lid();
    if (PART == "screw" || PART == "all") screw();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"boss\",\"lid\",\"screw\"],",
        "\"bear\":[[\"screw\",\"lid\"],[\"lid\",\"boss\"],[\"screw\",\"boss\"]],",
        "\"moves\":[\"screw\"],\"stays\":[\"lid\",\"boss\"],",
        "\"print\":{\"boss\":\"+z\",\"lid\":\"+z\"},\"bought\":[\"screw\"],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("row=", names[row], " d=", d, " pilot_d=", 2*pilot_r,
        " pilot_xd=", 2*pilot_r/d, " root_d=", 2*root_r, " major_d=", 2*major_r,
        " pilot_under_root=", pilot_r < root_r ? 1 : 0, " bite_per_face=", major_r - pilot_r,
        " thread_h=", major_r - root_r, " bite_frac=", (major_r - pilot_r)/(major_r - root_r),
        " boss_d=", 2*boss_r, " wall_from_major=", wall_t, " wall_lines_0.4=", wall_t/0.4,
        " wall_lines_0.6=", wall_t/0.6, " clear_d=", 2*clear_r, " clear_per_face=", clear_r - major_r,
        " envelope_d=", 2*env_r, " engagement=", engage, " engagement_xd=", engage/d, " well=", well,
        " floor_under_pilot=", zf + plate_t, " hoop_growth=", grow, " hoop_strain=", grow/boss_r,
        " chip_h=", chip_h, " head_gap=", draw_clr, " backout=", travel, " fit_verified=0"));
}
thread_forming_screw(EMIT=true, FACETS=$fn);
