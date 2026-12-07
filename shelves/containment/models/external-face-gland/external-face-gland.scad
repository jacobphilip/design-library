// C2-02 External-pressure face O-ring; full flange and removable lid, not a section.
// Load: wet outer edge drives ring inward onto inner groove wall; lid loads ring onto floor.
// Wet-to-dry face route crosses the ring before reaching the 24 mm bore; bolt holes are outside it.
// Source: web/model.js: bore R12, height12, section3, groove4.2x2.4, wall1.8, lid2, lift12.
// MEASURED: nothing. All source dimensions are trial choices, not Parker table selections.
// CHOSEN: full annular flange R28, bolt circle R23, four ISO 4762 M3x20 + ISO 4032 M3 nuts.
// CHOSEN: ISO 3601 nominal 28.35 ID x 3 section ring (size designation only; material unselected).
// Ring envelope conserves section area; rest squeeze uses groove depth + CLR face gap.
// CLR=0.20 per face UNVERIFIED. In use tighten faces together: actual depth gives 20% squeeze.
// POSE withdraws lid and screws after nuts have been released; ring stays as installed envelope.
// Bought hardware is plain unthreaded envelopes, DRAW_CLR under bearing faces. No library threads.
// BOSL2 owns screw_hole() and ISO hardware dimensions. Nuts remain loose below flange in service.
// Print PETG: body bottom down (+z), groove up; lid sealing face down (+z). No supports intended.
// Trial W04: 0.4 nozzle, 4x0.45 walls, 0.20 layers, 1.2 skins; inspect/finish sealing faces.
// No pressure rating: porosity, lid bending, screw preload and O-ring compatibility unverified.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
BORE_R = 12;       // mm bore radius
HEIGHT = 12;       // mm flange height
WALL = 1.8;        // mm inner gland land
SECTION = 3;       // mm bought ring section
WIDTH = 4.2;       // mm rectangular groove width
DEPTH = 2.4;       // mm groove depth
LID = 2;           // mm lid thickness
OUTER_R = 28;      // mm chosen flange radius
BOLT_R = 23;       // mm chosen four-hole circle radius
BOLT_L = 20;       // mm ISO 4762 M3 under-head length
LIFT = 12;         // mm lid withdrawal after releasing nuts
CLR = 0.20;        // mm per face, UNVERIFIED; absolute, never scaled
DRAW_CLR = 0.05;   // mm bought envelope bearing-face relief
PART = "all";      // body | lid | ring | screw_1..4 | nut_1..4 | all | none
POSE = 0;          // fraction: 0 assembled working envelope; 1 lid lifted
$fn = 64;          // facets per circle

module external_face_gland(bore_r=BORE_R, height=HEIGHT, wall=WALL, section=SECTION,
        width=WIDTH, depth=DEPTH, lid=LID, outer_r=OUTER_R, bolt_r=BOLT_R,
        bolt_l=BOLT_L, lift=LIFT, clr=CLR, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    gi = bore_r + wall;
    go = gi + width;
    floor_z = height - depth;
    ring_h = depth + clr;
    ring_w = section*section/ring_h;
    ring_rc = gi + section*section/(2*depth);
    lid_z = height + clr + lift*POSE;
    si = screw_info("M3", head="socket");
    ni = nut_info("M3");
    hd = struct_val(si,"head_size");
    hh = struct_val(si,"head_height");
    af = struct_val(ni,"width");
    nh = struct_val(ni,"thickness");
    names = ["body","lid","ring","screw_1","screw_2","screw_3","screw_4","nut_1","nut_2","nut_3","nut_4"];
    assert(POSE >= 0 && POSE <= 1);
    assert(clr > 0 && draw_clr > 0 && draw_clr < clr);
    assert(depth > 0 && depth < height && depth + clr < section);
    assert(ring_w + 2*draw_clr < width && wall >= 1.8);
    assert(bolt_r - max(hd/2,af/sqrt(3)) > go + wall);
    assert(outer_r - bolt_r > max(hd/2,af/sqrt(3)) + 1.2);
    assert(bolt_l > height + clr + lid + nh + 1, "bolt must pass through nut");
    assert(PART == "all" || PART == "none" || in_list(PART,names));

    module holes(h) for (i=[0:3]) rotate([0,0,90*i]) translate([bolt_r,0,-0.01])
        screw_hole("M3", thread=false, hole_oversize=2*clr, l=h+0.02, anchor=BOTTOM, $slop=0);
    module body() difference() {
        cylinder(r=outer_r,h=height);
        translate([0,0,-0.01]) cylinder(r=bore_r,h=height+0.02);
        translate([0,0,floor_z]) difference() {
            cylinder(r=go,h=depth+0.01);
            translate([0,0,-0.01]) cylinder(r=gi,h=depth+0.03);
        }
        holes(height);
    }
    module lidp() translate([0,0,lid_z]) difference() {
        cylinder(r=outer_r,h=lid);
        holes(lid);
    }
    // Fixed source ring centre: inner-wall contact at full 20% squeeze; relieve envelope by DRAW_CLR.
    module ringp() translate([0,0,floor_z+ring_h/2]) rotate_extrude(convexity=4)
        translate([ring_rc,0]) scale([ring_w/2-draw_clr,ring_h/2-draw_clr]) circle(r=1,$fn=32);
    module screw_envelope() union() {
        translate([0,0,lid_z+lid+draw_clr]) cylinder(d=hd-2*draw_clr,h=hh-draw_clr);
        translate([0,0,lid_z+lid+draw_clr-bolt_l]) cylinder(d=3-2*draw_clr,h=bolt_l+0.01);
    }
    module nut_envelope() translate([0,0,-nh-draw_clr]) difference() {
        cylinder(r=(af-2*draw_clr)/sqrt(3),h=nh,$fn=6);
        translate([0,0,-0.01]) cylinder(d=3+2*draw_clr,h=nh+0.02);
    }
    if (PART=="body" || PART=="all") body();
    if (PART=="lid" || PART=="all") lidp();
    if (PART=="ring" || PART=="all") ringp();
    for (i=[0:3]) rotate([0,0,90*i]) translate([bolt_r,0,0]) {
        if (PART==str("screw_",i+1) || PART=="all") screw_envelope();
        if (PART==str("nut_",i+1) || PART=="all") nut_envelope();
    }
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"lid\",\"ring\",\"screw_1\",\"screw_2\",\"screw_3\",\"screw_4\",\"nut_1\",\"nut_2\",\"nut_3\",\"nut_4\"],\"bear\":[[\"body\",\"lid\"],[\"ring\",\"body\"],[\"ring\",\"lid\"],[\"screw_1\",\"lid\"],[\"nut_1\",\"body\"]],\"moves\":[\"lid\",\"screw_1\",\"screw_2\",\"screw_3\",\"screw_4\"],\"stays\":[\"body\",\"ring\",\"nut_1\",\"nut_2\",\"nut_3\",\"nut_4\"],\"clr\":",clr,",\"print\":{\"body\":\"+z\",\"lid\":\"+z\"},\"bought\":[\"ring\",\"screw_1\",\"screw_2\",\"screw_3\",\"screw_4\",\"nut_1\",\"nut_2\",\"nut_3\",\"nut_4\"]}"));
    if (EMIT) echo("DERIVED",str("bore_d=",2*bore_r," flange_d=",2*outer_r," groove_id=",2*gi," groove_od=",2*go,
        " floor_z=",floor_z," groove_width=",width," groove_depth=",depth," ring_nominal_id=",2*ring_rc-section,
        " section=",section," nominal_squeeze_pct=",100*(1-depth/section)," displayed_squeeze_pct=",100*(1-ring_h/section),
        " gland_fill_pct=",100*PI*section*section/(4*width*depth)," face_gap=",clr," bolt_circle_d=",2*bolt_r,
        " lid_lift=",lift*POSE," pressure_tested=0 fit_verified=0"));
}
external_face_gland(EMIT=true, FACETS=$fn);
