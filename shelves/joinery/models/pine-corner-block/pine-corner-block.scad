// A5-30 Pine corner block: printed inside gusset for actual 19 x 40 mm pine. mm.
// Load: in-plane racking -> steel screw shanks -> land bore walls -> lands and triangular web.
// Outer -x/-y faces locate against pine at CLR; screws retain the gusset.
// Dimensions and first-pair withdrawal from web/model.js (2026-09-17) and INDEX A5-30.
// Wraps BOSL2 screw_hole() for smooth clearance bores; no printed hardware or threads.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED. Page dimensions retained.
// Bought: two pine arms; four DIN 96 4 mm round-head wood screws, shown as plain envelopes.
// Head diameter 8, height 3, embed 12 are page assumptions: check them against the screws bought.
// Heads seat DRAW_CLR off the land; under-head envelope 18.25; select screw length and pilots before use.
// Choice: bought wood butt faces separated by DRAW_CLR to avoid coincident reference faces.
// POSE 0 assembled; 1 withdraws first screw pair 30 mm as page Open; gusset remains fixed.
// Print PETG +x: one land's outer (pine) face on the bed, the other land and the web stand up.
// Watch interlayer land splitting on tightening; fit, pilots and load capacity require physical tests.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
STOCK = 19;        // mm actual pine thickness
HEIGHT = 40;       // mm pine width and land height
ARM_L = 65;        // mm reference arm length
REACH = 42;        // mm gusset land length and triangular leg
LAND = 6;          // mm screw land thickness
WEB = 4;           // mm triangular web thickness
SCREW_D = 4;       // mm nominal wood screw diameter
SCREW_Z = 26;      // mm screw axis height
NEAR = 14;         // mm first axis along each arm
FAR = 30;          // mm second axis along each arm
EMBED = 12;        // mm screw envelope penetration into pine
HEAD_R = 4;        // mm assumed page head radius
HEAD_T = 3;        // mm assumed page head height
CLR = 0.20;        // mm per-face clearance, UNVERIFIED
DRAW_CLR = 0.05;   // mm bought envelope face/radial reduction
TRAVEL = 30;       // mm first screw pair withdrawal
PART = "all";     // gusset | pine_a | pine_b | screw_a1 | screw_a2 | screw_b1 | screw_b2 | all | none
POSE = 0;         // fraction 0..1 first pair withdrawal, not racking
$fn = 32;         // facets per bore

module pine_corner_block(stock=STOCK, height=HEIGHT, arm_l=ARM_L, reach=REACH,
        land=LAND, web=WEB, screw_d=SCREW_D, screw_z=SCREW_Z, near=NEAR, far=FAR,
        embed=EMBED, head_r=HEAD_R, head_t=HEAD_T, clr=CLR, draw_clr=DRAW_CLR,
        travel=TRAVEL, PART=PART, POSE=POSE, EMIT=false, FACETS=32) {
    $fn = FACETS;
    bore_d = screw_d+2*clr;
    head_y = clr+land+draw_clr;   // head seats DRAW_CLR off the land's inner face (land at clr..clr+land)
    wall = min(land,web,height-screw_z-bore_d/2,reach+clr-far-bore_d/2);
    assert(POSE >= 0 && POSE <= 1);
    assert(clr >= 0 && draw_clr > 0 && draw_clr < screw_d/2);
    assert(web > 0 && land > 0 && reach > 2*land && height > web);
    assert(near > land+clr && far > near+bore_d && far+bore_d/2 < reach+clr);
    assert(screw_z-head_r > web && screw_z+bore_d/2 < height);
    assert(embed < stock && embed > 0 && arm_l > reach);
    assert(near-head_r > head_y+head_t,"perpendicular screw envelopes collide");

    // Local u along arm, v inward from pine face; swap x/y for second arm.
    module side(axis) {
        if (axis == 0) children();
        else mirror([1,-1,0]) children();
    }
    module bores(depth,middle) {
        for (u=[near,far]) translate([u,middle,screw_z])
            screw_hole(str("M",screw_d),head="none",thread=false,
                hole_oversize=2*clr,l=depth,anchor=CENTER,orient=BACK,$slop=0);
    }
    module gusset() difference() {
        union() {
            translate([clr,clr,0]) cube([reach,land,height]);
            translate([clr,clr,0]) cube([land,reach,height]);
            translate([clr,clr,0]) linear_extrude(web)
                polygon([[0,0],[reach,0],[0,reach]]);
        }
        for (axis=[0,1]) side(axis) bores(land+2,clr+land/2);
    }
    // Through bores in reference wood are clearance envelopes, NOT drilling instructions.
    module pine(axis) side(axis) difference() {
        translate([axis == 0 ? -stock : draw_clr,-stock,0])
            cube([axis == 0 ? arm_l+stock : arm_l-draw_clr,stock-draw_clr,height]);
        bores(stock+2,-stock/2);
    }
    module wood_screw(axis,u) side(axis)
        translate([u,axis == 0 ? travel*POSE : 0,screw_z]) rotate([-90,0,0]) union() {
            translate([0,0,-embed]) cylinder(d=screw_d-2*draw_clr,h=head_y+embed+0.01);
            translate([0,0,head_y]) cylinder(r=head_r-draw_clr,h=head_t-draw_clr);
        }
    if (PART == "gusset" || PART == "all") gusset();
    if (PART == "pine_a" || PART == "all") pine(0);
    if (PART == "pine_b" || PART == "all") pine(1);
    if (PART == "screw_a1" || PART == "all") wood_screw(0,near);
    if (PART == "screw_a2" || PART == "all") wood_screw(0,far);
    if (PART == "screw_b1" || PART == "all") wood_screw(1,near);
    if (PART == "screw_b2" || PART == "all") wood_screw(1,far);
    if (EMIT) echo("MANIFEST",str("{\"parts\":[\"gusset\",\"pine_a\",\"pine_b\",\"screw_a1\",\"screw_a2\",\"screw_b1\",\"screw_b2\"],",
        "\"bear\":[[\"gusset\",\"pine_a\"],[\"gusset\",\"pine_b\"],[\"gusset\",\"screw_a1\"],[\"gusset\",\"screw_a2\"],[\"gusset\",\"screw_b1\"],[\"gusset\",\"screw_b2\"]],",
        "\"moves\":[\"screw_a1\",\"screw_a2\"],\"stays\":[\"gusset\",\"pine_a\",\"pine_b\",\"screw_b1\",\"screw_b2\"],",
        "\"print\":{\"gusset\":\"+x\"},\"bought\":[\"pine_a\",\"pine_b\",\"screw_a1\",\"screw_a2\",\"screw_b1\",\"screw_b2\"],\"clr\":",clr,"}"));
    if (EMIT) echo("DERIVED",str("gusset_bbox=",reach,"x",reach,"x",height,
        " stock=",stock,"x",height," bore_d=",bore_d," land=",land," web=",web,
        " web_plan_area=",reach*reach/2," min_wall=",wall," embed=",embed,
        " screw_envelope_under_head=",head_y+embed," head_gap=",draw_clr,
        " wood_gap=",clr+draw_clr," perpendicular_head_gap=",near-head_r-head_y-head_t,
        " first_pair_withdrawal=",travel*POSE," fit_verified=0 capacity_verified=0"));
}
pine_corner_block(EMIT=true,FACETS=$fn);
