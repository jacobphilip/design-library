// T1-31 crank-slider — 24 mm stroke, 4:1 rod/crank; authoritative mm/degrees.
// Load: crank disc -> integral pin -> rod eye -> slider pin -> slider and fixed way faces.
// Wraps BOSL2 cyl()/cuboid(); gears.scad has no crank-slider generator; linkage uses constraints.
// CHOICE: in-line open branch, x=r*cos(theta)+sqrt(L^2-r^2*sin(theta)^2), one full revolution.
// Rod angle is atan2(-crank_y,slider_x-crank_x); both pin centres remain exactly L apart.
// MEASURED local echo at 0/90/180/270 degrees: x=60/46.4758/36/46.4758 mm; mesh unmeasured.
// Radial pin and way clearances are 0.10 mm; axial face clearance is also 0.10 mm.
// Back-drivable except dead centres; no constant speed ratio. Stroke is exactly 2*r.
// Print crank/slider pin-up, rod flat, way base-down; joints need project-supplied axial retainers.
// All parts are separate solids; the two pins belong to crank and slider, not floating ornaments.
// Floor and rails are one cut solid; integral pins start buried above body bottoms.
// UNVERIFIED: mesh clearance across the revolution, fits, wear and loads; no capacity claimed.
// Mesh gate NOT RUN (no sandbox network); gate >=145 poses, including all four quadrants.
include <BOSL2/std.scad>
eps = 0.01;             // mm cut overshoot / union overlap
crank_r = 12;           // mm crank throw
rod_l = 48;             // mm eye centre distance
disc_r = 17;            // mm crank outside radius
body_t = 4;             // mm crank and slider thickness
rod_t = 4;              // mm rod axial thickness
eye_r = 5;              // mm rod eye outside radius
pin_r = 2.5;            // mm integral journal radius
bore = 5;               // mm input shaft bore
slider_l = 16;          // mm block length
slider_w = 10;          // mm block width
rail_w = 3;             // mm sidewall thickness
floor_t = 3;            // mm way floor thickness
clr = 0.10;             // mm radial pin / face running allowance
mark_d = 0.7;           // mm blind witness depth
PART = "all";           // crank | rod | slider | way | all | none
POSE = 0;               // fraction of one crank revolution
$fn = 192;              // facets
body_top = -rod_t/2-clr;
body_bottom = body_top-body_t;
body_z = (body_top+body_bottom)/2;
pin_bottom = body_bottom+eps;
pin_top = rod_t/2+1;
way_top = body_top-clr;
floor_top = body_bottom-clr;
way_bottom = floor_top-floor_t;
way_min = rod_l-crank_r-slider_l/2-2;
way_max = rod_l+crank_r+slider_l/2+2;
function cs_crank(a) = crank_r*[cos(a),sin(a)];
function cs_x(a) = crank_r*cos(a)+sqrt(rod_l*rod_l-pow(crank_r*sin(a),2));
function cs_rod_angle(a) = atan2(-cs_crank(a).y,cs_x(a)-cs_crank(a).x);
assert(POSE>=0 && POSE<=1 && rod_l>crank_r && way_min>disc_r+clr);
assert(abs(norm([cs_x(360*POSE),0]-cs_crank(360*POSE))-rod_l)<eps);
assert(disc_r>crank_r+pin_r+eps && eye_r>pin_r+clr+1);
module cs_pin() { up((pin_bottom+pin_top)/2) cyl(r=pin_r,h=pin_top-pin_bottom); }
module crank_slider_crank(pose=0) {
    zrot(360*pose) difference() {
        union() {
            up(body_z) cyl(r=disc_r,h=body_t);
            right(crank_r) cs_pin();
        }
        up(body_z) cyl(d=bore,h=body_t+2*eps);
        translate([0,disc_r-3,body_top+(eps-mark_d)/2]) cyl(d=2,h=mark_d+eps);
    }
}
module crank_slider_rod(pose=0) {
    translate(cs_crank(360*pose)) zrot(cs_rod_angle(360*pose)) difference() {
        hull() { cyl(r=eye_r,h=rod_t); right(rod_l) cyl(r=eye_r,h=rod_t); }
        for(x=[0,rod_l]) right(x) cyl(r=pin_r+clr,h=rod_t+2*eps);
    }
}
module crank_slider_slider(pose=0) {
    right(cs_x(360*pose)) union() {
        up(body_z) cuboid([slider_l,slider_w,body_t]);
        cs_pin();
    }
}
module crank_slider_way() {
    translate([(way_min+way_max)/2,0,(way_bottom+way_top)/2]) difference() {
        cuboid([way_max-way_min,slider_w+2*clr+2*rail_w,way_top-way_bottom]);
        // Channel opens beyond BOTH end faces and top; its bottom defines the bearing floor.
        up((floor_top+way_top+eps)/2-(way_bottom+way_top)/2)
            cuboid([way_max-way_min+2*eps,slider_w+2*clr,way_top+eps-floor_top]);
    }
}
if(PART=="crank" || PART=="all") crank_slider_crank(POSE);
if(PART=="rod" || PART=="all") crank_slider_rod(POSE);
if(PART=="slider" || PART=="all") crank_slider_slider(POSE);
if(PART=="way" || PART=="all") crank_slider_way();
echo("MANIFEST",str("{\"parts\":[\"crank\",\"rod\",\"slider\",\"way\"],",
    "\"bear\":[[\"crank\",\"rod\"],[\"slider\",\"rod\"],[\"way\",\"slider\"]],",
    "\"moves\":[\"crank\",\"rod\",\"slider\"],\"stays\":[\"way\"],\"clr\":",clr,"}"));
echo("DERIVED",str("stroke=",2*crank_r," rod_to_crank=",rod_l/crank_r,
    " crank_radius=",crank_r," rod_length=",rod_l," quadrant_angles=",[0,90,180,270],
    " slider_positions=",[for(a=[0,90,180,270]) cs_x(a)],
    " slider_x=",cs_x(360*POSE)," rod_angle=",cs_rod_angle(360*POSE),
    " midstroke_x=",rod_l," quadrature_offset=",cs_x(90)-rod_l,
    " crank_sweep=360 pin_radial_clearance=",clr," way_clearance=",clr,
    " backdrives_except_dead_centres=1 mesh_gate_run=0"));
