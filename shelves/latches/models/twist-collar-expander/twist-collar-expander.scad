// L3-11 twist-collar friction expander (cheap trekking pole), as a printed coupon. mm. 2026-10-20, rev 2026-10-21.
// Printed: outer tube; inner tube with a male taper; a split tapered plug, a cup whose two jaws ride the taper. Bought:
// an ISO 4017 M5x25 hex screw, head in a hex pocket under the plug's floor, clamped by an ISO 4032 M5 nut on the floor
// (the plug's stud), and an M5 heat-set insert (9.5 long, OD 7.1, in a 6.4 hole, F2-01's table) in the taper's tip.
// Load: collapse -Z on the inner tube goes through the taper into the jaws' bores, and out of the jaws' outer land into
// the outer tube's bore by hoop friction; the screw holds the plug up the taper in tension, head on the pocket's ceiling.
// CHANGED 2026-10-21 (Jacob: bought threads): the inner's printed two-start M6x1.25 stud failed Gate 7 thin 3.8 %. The
// expander needs a self-locking screw, not two starts: M5x0.8 drives the same taper (lead angle 3.3 deg vs 8.7) in more
// turns (DERIVED turns_grip); M5 because an M6 insert's ~8 hole leaves 0.8 of the 9.6 tip. FLOOR 6, RESERVE 9.5 for it.
// Geometry is web/model.js; CHOSEN: thread, floor, RESERVE, slit width, outer tube run down to Z_OUT.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (taper, land, pocket). Bought envelopes are DRAW_CLR under nominal.
// POSE 0 seated snug, every fit face CLR apart; holding takes DRIVE_GRIP more (DERIVED). POSE 1: plug backed off TRAVEL.
// Model frame holds both tubes and screws the plug on the helix; in the hand the plug stays and the inner tube turns.
// Print (PETG, which creeps: light duty, not a walking pole): outer +z on its end; plug +z on its floor (the pocket's
// ceiling round the screw hole is a short ledge); inner -z on its open end, insert hole up, the bore's end a 45 deg cone.
// Assembly: insert into the tip; screw up through the floor, nut on; thread the plug onto the insert to snug; push it in.
RO = 15.2;          // mm outer tube outside radius
WALL = 3.2;         // mm outer tube wall
OUT_TOP = 48;       // mm outer tube top (page: z 2 + 46)
R_TIP = 4.8;        // mm male taper radius at its tip, z = 0
SLOPE = 0.18;       // mm radial per mm axial, the taper
TAPER_L = 22;       // mm male taper length
PLUG_L = 12;        // mm plug's tapered land length
Z_PLUG = 8;         // mm land's lower end at POSE 0
TRAVEL = 7;         // mm plug travel down the taper at POSE 1
IN_WALL = 2.4;      // mm inner tube wall
IN_L = 40;          // mm inner tube length above the taper
THREAD_D = 5;       // mm M5, the screw, nut and insert
PITCH = 0.8;        // mm ISO 261 M5 coarse pitch, single start
HEAD_S = 8;         // mm ISO 4017 M5 head across flats
HEAD_K = 3.5;       // mm ISO 4017 M5 head height
NUT_S = 8;          // mm ISO 4032 M5 nut across flats
NUT_M = 4.7;        // mm ISO 4032 M5 nut height
SCREW_HOLE = 5.5;   // mm ISO 273 normal clearance hole, M5
INS_L = 9.5;        // mm M5 heat-set insert length (F2-01's table)
INS_HOLE = 6.4;     // mm its hole diameter (F2-01's table; the knurl, OD 7.1, melts in)
RELIEF = 1.5;       // mm insert hole past the insert, for displaced plastic (F2-01's default)
ENGAGE_MIN = 5;     // mm least thread in the insert at POSE 1 (one diameter), chosen
FLOOR = 6;          // mm plug floor thickness: head pocket + web, chosen
RESERVE = 9.5;      // mm floor top below the taper tip at POSE 0: drive left past snug, chosen
SLIT_W = 1.2;       // mm width of each of the plug's two slits, chosen
CLR = 0.20;         // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal on each diameter and seated face
FACETS = 96;        // facets per circle, tubes and plug
PART = "all";       // outer | inner | plug | screw | nut | insert | all | none
POSE = 0;           // 0 seated snug; 1 backed off TRAVEL, released
EPS = 0.01;         // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module twist_collar_expander(ro=RO, wall=WALL, out_top=OUT_TOP, r_tip=R_TIP, slope=SLOPE, taper_l=TAPER_L,
        plug_l=PLUG_L, z_plug=Z_PLUG, travel=TRAVEL, in_wall=IN_WALL, in_l=IN_L, thread_d=THREAD_D, pitch=PITCH,
        head_s=HEAD_S, head_k=HEAD_K, nut_s=NUT_S, nut_m=NUT_M, screw_hole=SCREW_HOLE, ins_l=INS_L,
        ins_hole=INS_HOLE, relief=RELIEF, engage_min=ENGAGE_MIN, floor_t=FLOOR, reserve=RESERVE, slit_w=SLIT_W,
        clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);  dc = draw_clr;
    ri = ro - wall;                                         // outer tube bore
    male = function(z) r_tip + slope*z;                     // taper radius at z
    z1 = z_plug + plug_l;                                   // land's upper end
    in_ro = male(taper_l);  in_ri = in_ro - in_wall;
    lead = pitch;                                           // single start
    plug_ro = ri - c;                                       // jaws' outer land
    bore0 = male(z_plug) + c;                               // cup skirt bore, below the land
    z_ft = -reserve;  z_fb = z_ft - floor_t;                // floor top and bottom at POSE 0
    pocket = head_k + 2*dc;                                 // hex head pocket depth from the floor's bottom
    z_uh = z_fb + dc + head_k;                              // screw head's bearing face, DRAW_CLR under the pocket ceiling
    nut_top = z_ft + nut_m;                                 // nut seated DRAW_CLR above the floor, top at nominal
    z_ins = dc;                                             // insert's lower face, DRAW_CLR inside the tip face
    need = z_ins + engage_min + travel - z_uh;              // shortest screw that keeps ENGAGE_MIN in the insert at POSE 1
    screw_l = [for (l = [10, 12, 16, 20, 25, 30, 35, 40]) if (l >= need) l][0];   // ISO 4017 stock lengths
    z_top = z_uh + screw_l;                                 // screw's end at POSE 0
    thr_id = 0.84*thread_d;                                 // threaded bore envelope (F2-01's insert bore), insert and nut
    shank_d = thr_id - 2*dc;                                // screw envelope: it passes through the insert along the stroke
    z_out = z_fb - travel - 3;                              // outer tube bottom: the plug stays in the bore at POSE 1
    out_l = out_top - z_out;
    ax = travel*POSE;                                       // plug drop
    rot = -360*ax/lead;                                     // and its turn, so the screw stays on the helix
    plug_t_top = plug_ro - (male(z1) + c);                  // thinnest jaw wall, at the top
    drive_grip = 2*c/slope;                                 // taper drive from snug to jaws on the bore
    reserve_drive = -nut_top;                               // drive left before the nut meets the taper's tip
    spread_max = slope*reserve_drive - 2*c;                 // radial jaw spread past contact at the stop
    d2 = thread_d - 0.6495*pitch;                           // pitch diameter
    hex_r = function(s) s/(2*cos(30));                      // hexagon circumradius from across flats
    assert(POSE >= 0 && POSE <= 1);
    assert(plug_t_top >= 2, "jaw wall under 2 mm at the land top");
    assert(bore0 > male(0), "cup bore inside the taper tip");
    assert(hex_r(nut_s) < bore0 - c, "nut's corners touch the cup bore");
    assert(floor_t - pocket >= 2, "web over the head pocket under 2 mm");
    assert(reserve_drive > drive_grip, "no drive left to grip: raise RESERVE");
    assert(r_tip - ins_hole/2 >= 1.2, "taper tip wall round the insert under 1.2 mm");
    assert(z_top + reserve_drive < taper_l, "screw end runs out of its hole");
    assert(in_ri > 0 && in_ri < in_ro);

    module outer() difference() {
        translate([0, 0, z_out]) cylinder(r=ro, h=out_l);
        translate([0, 0, z_out - EPS]) cylinder(r=ri, h=out_l + 2*EPS);
    }
    module inner() difference() {
        intersection() {
            rotate_extrude() polygon([[0, 0], [r_tip, 0], [in_ro, taper_l],
                [in_ro, taper_l + in_l], [in_ri, taper_l + in_l], [in_ri, taper_l], [0, taper_l - in_ri]]);
            cube(1e4, center=true);
        }
        translate([0, 0, -EPS]) cylinder(d=ins_hole, h=ins_l + relief + EPS, $fn=32);         // insert, from the tip
        translate([0, 0, ins_l + relief - EPS]) cylinder(d=screw_hole, h=taper_l, $fn=32);    // screw's end, to the bore
    }
    module insert() translate([0, 0, z_ins]) difference() {
        cylinder(d=ins_hole - 2*dc, h=ins_l, $fn=32);
        translate([0, 0, -EPS]) cylinder(d=thr_id, h=ins_l + 2*EPS, $fn=32);
    }
    // The plug and its screw and nut turn and drop together.
    module on_plug() translate([0, 0, -ax]) rotate([0, 0, rot]) children();
    module plug() on_plug() difference() {
        rotate_extrude() polygon([[0, z_fb], [plug_ro, z_fb], [plug_ro, z1], [male(z1) + c, z1],
            [bore0, z_plug], [bore0, z_ft], [0, z_ft]]);
        translate([0, 0, z_fb - EPS]) cylinder(r=hex_r(head_s + 2*c), h=pocket + EPS, $fn=6);  // head pocket
        translate([0, 0, z_fb + pocket - EPS]) cylinder(d=screw_hole, h=floor_t - pocket + 2*EPS, $fn=32);
        translate([-ro, -slit_w/2, z_ft + 1]) cube([2*ro, slit_w, z1 - z_ft]);   // two slits, 1 mm above the floor
    }
    module screw() on_plug() union() {
        translate([0, 0, z_fb + dc]) cylinder(r=hex_r(head_s - 2*dc), h=head_k, $fn=6);
        translate([0, 0, z_uh - 0.5]) cylinder(d=shank_d, h=z_top - z_uh + 0.5, $fn=32);
    }
    module nut() on_plug() translate([0, 0, z_ft + dc]) difference() {
        cylinder(r=hex_r(nut_s - 2*dc), h=nut_m - dc, $fn=6);
        translate([0, 0, -EPS]) cylinder(d=thr_id, h=nut_m + 2*EPS, $fn=32);
    }
    if (PART == "outer" || PART == "all") outer();
    if (PART == "inner" || PART == "all") inner();
    if (PART == "plug" || PART == "all") plug();
    if (PART == "screw" || PART == "all") screw();
    if (PART == "nut" || PART == "all") nut();
    if (PART == "insert" || PART == "all") insert();

    v_outer = PI*(ro*ro - ri*ri)*out_l;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"outer\",\"inner\",\"plug\",\"screw\",\"nut\",\"insert\"],",
        "\"bear\":[[\"plug\",\"outer\"],[\"plug\",\"inner\"],[\"screw\",\"plug\"],[\"nut\",\"plug\"],[\"screw\",\"nut\"],",
        "[\"screw\",\"insert\"],[\"insert\",\"inner\"]],",
        "\"moves\":[\"plug\",\"screw\",\"nut\"],\"stays\":[\"outer\",\"inner\",\"insert\"],",
        "\"print\":{\"outer\":\"+z\",\"inner\":\"-z\",\"plug\":\"+z\"},\"bought\":[\"screw\",\"nut\",\"insert\"],",
        "\"clr\":", c, ",\"analytic\":{\"outer\":", v_outer, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " bore=", 2*ri, " plug_land_od=", 2*plug_ro,
        " taper_normal_gap=", c*cos(atan(slope)), " jaw_wall_top=", plug_t_top, " jaw_wall_bottom=", plug_ro - bore0,
        " thread=M", thread_d, "x", pitch, " lead=", lead, " lead_angle_deg=", atan(lead/(PI*d2)),
        " screw=ISO4017 M", thread_d, "x", screw_l, " nut=ISO4032 M", thread_d, " insert=M", thread_d, " heat-set ",
        ins_l, " long hole ", ins_hole, " engaged_pose0=", min(ins_l, z_top - z_ins),
        " engaged_now=", min(ins_l, z_top - ax - z_ins), " engaged_pose1=", min(ins_l, z_top - travel - z_ins),
        " tip_wall_at_insert=", r_tip - ins_hole/2, " web=", floor_t - pocket, " drop=", ax, " turns=", ax/lead,
        " drive_grip=", drive_grip, " turns_grip=", drive_grip/lead, " reserve_drive=", reserve_drive,
        " spread_max_past_contact=", spread_max, " page_expansion=", slope*travel*(1 - POSE),
        " release_gap_at_pose=", slope*ax + c, " outer=", z_out, "..", out_top,
        " click_at=none fit_verified=0 force=unknown creep=PETG"));
}
twist_collar_expander(EMIT=true);
