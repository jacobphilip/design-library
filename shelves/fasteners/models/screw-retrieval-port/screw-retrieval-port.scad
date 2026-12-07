// F4-23 Screw retrieval port. Full bodies from web/model.js, not its +Y cutaways; mm.
// Load: M4 head underside -> cover top; M4 thread -> tapped chassis boss -> floor.
// The cover underside locates on the boss top. POSE 0 is seated; 1 backs out to the captive stop.
// BOSL2 screw_hole makes the pilot and shoulder holes; no homemade thread geometry.
// MEASURED: nothing. Page sizes retained; chosen: centred full 44 x 40 plates, M4x0.7 tap pilot 3.3,
// boss counterbore 4.4 to 8.4 below cover, and 0.2 gaps for nonintersecting seated envelopes.
// FINISH: tap boss M4x0.7 from below through the floor; leave upper counterbore unthreaded.
// Drive the bought captive screw through the cover bore once before fitting it to the boss.
// Hardware must match page: head 7 x 4, neck 3 x 11 under head, terminal M4 thread 6 long.
// Bought envelope: thread shown as a chosen 3 mm core plus a 0.2 mm top crest band, not full crests;
// this avoids false pilot intersections before tapping while preserving the captive shoulder stop.
// CLR 0.20 per face UNVERIFIED. Strength, tap fit, bore wear and actual screw dimensions unverified.
// Print PETG: cover bottom down (+z), chassis floor bottom down (+z); port and boss upright.
// Both need no supports; watch small vertical bores and tap gently. No driver envelope included.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
PLATE_W = 44;       // mm page X1-X0
PLATE_D = 40;       // mm restored full depth, twice page half-depth
PLATE_T = 3;        // mm cover shoulder thickness
PORT_ID = 13;       // mm port inside diameter
PORT_WALL = 3;      // mm radial port wall
PORT_H = 8;         // mm ring above cover
BOSS_D = 12;        // mm chassis boss outside diameter
CAVITY = 18;        // mm floor top below cover underside
FLOOR_T = 4;        // mm chassis floor thickness
NECK_D = 3;         // mm bought screw reduced neck diameter
NECK_FREE = 8;      // mm thread top below cover underside at nominal seating
THREAD_D = 4;       // mm M4 major diameter
THREAD_L = 6;       // mm terminal thread length
HEAD_D = 7;         // mm DIN 912 style head diameter, page envelope
HEAD_H = 4;         // mm head height
SOCKET_AF = 3;      // mm hex socket across flats
SOCKET_DEPTH = 2;   // mm socket depth
PILOT_D = 3.3;      // mm chosen pilot; tap M4x0.7 after printing
CORE_D = 3;         // mm simplified bought thread-core envelope, chosen
CREST_H = 0.2;      // mm top thread crest envelope band, chosen
CLR = 0.20;         // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;    // mm bought head/neck/crest envelope radial undersize
PART = "all";       // cover | chassis | M4_captive_panel_screw | all | none
POSE = 0;           // fraction of screw withdrawal; 1 reaches shoulder with CLR remaining
$fn = 48;

module screw_retrieval_port(plate_w=PLATE_W, plate_d=PLATE_D, plate_t=PLATE_T,
        port_id=PORT_ID, port_wall=PORT_WALL, port_h=PORT_H, boss_d=BOSS_D,
        cavity=CAVITY, floor_t=FLOOR_T, neck_d=NECK_D, neck_free=NECK_FREE,
        thread_d=THREAD_D, thread_l=THREAD_L, head_d=HEAD_D, head_h=HEAD_H,
        socket_af=SOCKET_AF, socket_depth=SOCKET_DEPTH, pilot_d=PILOT_D,
        core_d=CORE_D, crest_h=CREST_H, clr=CLR, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    $fn = FACETS;
    bore_d = neck_d + 2*clr;
    relief_d = thread_d + 2*clr;
    relief_bottom = -neck_free - 2*clr;
    bottom = -cavity-floor_t;
    travel = neck_free-2*clr;
    lift = travel*POSE;
    thread_top = -neck_free+clr+lift;
    thread_bottom = thread_top-thread_l;
    head_bottom = plate_t+clr+lift;
    assert(POSE >= 0 && POSE <= 1);
    assert(clr > 0 && draw_clr > 0 && draw_clr < neck_d/2);
    assert(thread_d-2*draw_clr > bore_d, "thread must catch the shoulder");
    assert(pilot_d > core_d && pilot_d < thread_d);
    assert(boss_d > relief_d+2.4 && cavity > neck_free+thread_l);
    assert(port_id > head_d+2*clr && plate_w > port_id+2*port_wall && plate_d > port_id+2*port_wall);
    assert(socket_depth < head_h && crest_h < thread_l && travel > thread_l);

    module m4_hole(d, h) screw_hole("M4", head="none", thread=false,
        hole_oversize=d-4, l=h, anchor=BOTTOM, $slop=0);
    module cover() difference() {
        union() {
            translate([-plate_w/2,-plate_d/2,0]) cube([plate_w,plate_d,plate_t]);
            translate([0,0,plate_t-0.01]) cylinder(d=port_id+2*port_wall,h=port_h+0.01);
        }
        translate([0,0,-0.01]) m4_hole(bore_d,plate_t+0.02);
        translate([0,0,plate_t]) cylinder(d=port_id,h=port_h+0.01);
    }
    module chassis() difference() {
        union() {
            translate([-plate_w/2,-plate_d/2,bottom]) cube([plate_w,plate_d,floor_t]);
            translate([0,0,-cavity-0.01]) cylinder(d=boss_d,h=cavity-clr+0.01);
        }
        translate([0,0,bottom-0.01]) m4_hole(pilot_d,-clr-bottom+0.02);
        translate([0,0,relief_bottom]) m4_hole(relief_d,-relief_bottom+0.01);
    }
    module captive_screw() difference() {
        union() {
            translate([0,0,head_bottom]) cylinder(d=head_d-2*draw_clr,h=head_h);
            translate([0,0,thread_top-0.01])
                cylinder(d=neck_d-2*draw_clr,h=plate_t+neck_free+0.02);
            translate([0,0,thread_bottom]) cylinder(d=core_d,h=thread_l+0.01);
            translate([0,0,thread_top-crest_h]) cylinder(d=thread_d-2*draw_clr,h=crest_h);
        }
        translate([0,0,head_bottom+head_h-socket_depth])
            cylinder(d=socket_af/cos(30),h=socket_depth+0.01,$fn=6);
    }
    if (PART == "cover" || PART == "all") cover();
    if (PART == "chassis" || PART == "all") chassis();
    if (PART == "M4_captive_panel_screw" || PART == "all") captive_screw();
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"cover\",\"chassis\",\"M4_captive_panel_screw\"],\"bear\":[[\"cover\",\"chassis\"],[\"cover\",\"M4_captive_panel_screw\"],[\"chassis\",\"M4_captive_panel_screw\"]],\"moves\":[\"M4_captive_panel_screw\"],\"stays\":[\"cover\",\"chassis\"],\"clr\":",clr,",\"print\":{\"cover\":\"+z\",\"chassis\":\"+z\"},\"bought\":[\"M4_captive_panel_screw\"]}"));
    if (EMIT) echo("DERIVED",str("shoulder_bore=",bore_d," pilot_to_tap_M4x0.7=",pilot_d,
        " boss_relief_d=",relief_d," relief_bottom=",relief_bottom," screw_underhead_neck=",plate_t+neck_free,
        " captive_radial_overlap=",(thread_d-2*draw_clr-bore_d)/2," travel=",travel," lift=",lift,
        " thread_tip_z=",thread_bottom," threaded_zone_overlap=",max(0,min(thread_top,relief_bottom)-thread_bottom),
        " release_lift=",-neck_free+clr-thread_l-relief_bottom < 0 ? relief_bottom+neck_free-clr+thread_l : 0,
        " head_above_port=",head_bottom+head_h-plate_t-port_h," neck_radial_gap=",(bore_d-neck_d+2*draw_clr)/2,
        " boss_cover_gap=",clr," head_seat_gap=",clr+lift," stop_gap=",-thread_top,
        " bit_d6.35_radial_access=",(port_id-6.35)/2," fit_verified=0 strength_verified=0"));
}
screw_retrieval_port(EMIT=true, FACETS=$fn);
