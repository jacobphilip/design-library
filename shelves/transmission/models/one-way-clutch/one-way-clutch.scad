// T1-20 one-way-clutch — silent roller principle; locked ratio 1:1, free output held.
// Load: inner cylindrical race -> three rollers -> outer inclined pocket walls -> output rim.
// BOSL2 cyl(), stroke(), point_line_distance(); gears.scad has no roller-clutch generator.
// CHOICE: three 7-degree wedges, separate printed spring cartridges with captive dovetail roots.
// First half drives inner CW/free; reversal takes up the echoed engagement angle, then locks CCW.
// Both outer halves are in BOTH motion lists: held through free/take-up, rotating 1:1 after lock_at.
// Roller centres solve inner offset circle, inclined locking plane, and wide-end stop constraints.
// CHOICE: half-speed roller migration model; inner-contact no-slip fixes spin, including at stop.
// Springs push toward the narrow end and deform separately; 0.8 vs 0.7 mm gives stiffness ~1.49x geometrically; preload is displacement.
// No teeth: no ratchet clicks, and engagement works at any shaft angle after finite take-up.
// MEASURED local echo: engagement 18.3938 degrees; seated gaps 0.100 mm; mesh/friction unmeasured.
// Back-drives in the free sense; wedging requires friction. clr=0.10 mm is unloaded CAD lash.
// Print outer-a +z face down, outer-b -z face down; two-depth pocket cuts leave integral flush stops; inner/rollers flat.
// Springs: flat PETG, FREE=true PART="springN" POSE=0; dovetails retain in plane; assembly still needs axial covers/shaft support.
// Clamp at z=0: 3 M3x12 button-head + nuts, recorded in garage-shop-space/inventory/supplies.md; screws not modelled.
// UNVERIFIED: migration/traction, lag, stress, fits, meshes/print gate (no network); gate >=181 poses incl. 0.5 and lock_at.
include <BOSL2/std.scad>
eps = 0.01;             // mm cut overshoot / union overlap
race_r = 20;            // mm inner race radius
roller_r = 3;           // mm roller radius
rim_r = 36;             // mm outer envelope
wedge = 7;              // degrees plane normal from local radial direction at lock
rollers = 3;            // count
race_t = 8;             // mm race axial width
roller_t = 6;           // mm roller axial width
spring_t = 4;           // mm spring axial width
leaf_w = 0.8;           // mm spring in-plane section: two 0.4 mm extrusions
pad_overhang = 0.30;     // mm tip pad shoulder beyond either side of leaf
preload = 0.35;         // mm free tip advance beyond installed locking position
free_bow = 1.5;         // mm inward bow of relaxed spring centreline
bore = 8;               // mm inner shaft bore
clr = 0.10;             // mm nominal unloaded contact allowance
stop_y = -6.3;          // mm wide stop face, in pocket coordinates
stop_back_y = -12;      // mm back of wide stop blocks
root_y = -19.5;         // mm spring clamp point
free_sweep = 90;        // degrees inner travel in EACH direction
mark_d = 0.7;           // mm blind timing mark depth
bolt_d = 3.4;           // mm M3 through clearance, no modelled fasteners
bolt_r = 32;            // mm bolt circle radius
bolt_angle = 60;        // degrees first hole; others at +120, +240 in outer frame
FREE = false;           // true: relaxed spring print fixture, POSE=0, one spring PART
PART = "all";           // inner | outer-a | outer-b | outer (both) | roller1..3 | spring1..3 | all | none
POSE = 0;               // free 0..0.5; reversal/take-up then locked to 1
$fn = 256;              // facets, resolves small contact allowances
// Composition API: lexical defaults; use skips the standalone call and echoes.
module one_way_clutch(
    eps=eps,
    race_r=race_r,
    roller_r=roller_r,
    rim_r=rim_r,
    wedge=wedge,
    rollers=rollers,
    race_t=race_t,
    roller_t=roller_t,
    spring_t=spring_t,
    leaf_w=leaf_w,
    pad_overhang=pad_overhang,
    preload=preload,
    free_bow=free_bow,
    bore=bore,
    clr=clr,
    stop_y=stop_y,
    stop_back_y=stop_back_y,
    root_y=root_y,
    free_sweep=free_sweep,
    mark_d=mark_d,
    bolt_d=bolt_d,
    bolt_r=bolt_r,
    bolt_angle=bolt_angle,
    FREE=FREE,
    PART=PART,
    POSE=POSE,
    EMIT=false, FACETS=256
) {
$fn = FACETS;
rho = race_r+roller_r+clr;
pad_r = leaf_w/2+pad_overhang;
normal = [cos(wedge),sin(wedge)];
wall_d = rho*cos(wedge)+roller_r+clr;
root = [rho+0.9,root_y];
root_shape = [root+[-2,-2.5],root+[2,-2.5],root+[1,0.7],root+[-1,0.7]];
stop_left = race_r+2*clr;
stop_right = (wall_d-sin(wedge)*stop_back_y)/cos(wedge)+2;
stop_z = spring_t/2+clr;
pocket_shape = [[race_r-2.5,root_y+0.5],
    [(wall_d-sin(wedge)*(root_y+0.5))/cos(wedge),root_y+0.5],
    [(wall_d-sin(wedge)*8)/cos(wedge),8],[race_r-2.5,8]];
stop_shape = [[stop_left,stop_back_y],[stop_right,stop_back_y],
    [stop_right,stop_y],[stop_left,stop_y]];
bolt_points = [for(a=[bolt_angle:120:bolt_angle+240]) bolt_r*[cos(a),sin(a)]];
// All three holes against one pocket also checks every rotated pocket/root/stop by C3 symmetry.
function ow_poly_distance(pt,poly) = min([for(e=pair(poly,true))
    point_line_distance(pt,e,bounded=true)]);
function ow_hole_gap(poly,allowance=0) = min([for(h=bolt_points)
    assert(point_in_polygon(h,poly)==-1,"Bolt centre inside protected geometry")
    ow_poly_distance(h,poly)-bolt_d/2-allowance]);
bolt_pocket_gap = ow_hole_gap(pocket_shape);
bolt_root_gap = ow_hole_gap(root_shape,clr);
bolt_stop_gap = ow_hole_gap(stop_shape);
// Use the rim's inscribed polygon radius: conservative clearance to the actual faceted surface.
bolt_rim_gap = rim_r*cos(180/$fn)-bolt_r-bolt_d/2;
// Solve n.q=wall_d-r-clr on |q|=rho; choose approaching, negative-angle branch.
lock_theta = wedge-acos((wall_d-roller_r-clr)/rho);
wide_theta = asin((stop_y+roller_r+clr)/rho);
migration = race_r/(2*rho);
engagement = (lock_theta-wide_theta)/migration;
lock_at = 0.5+engagement/(2*free_sweep);
function ow_inner(p) = p<=0.5 ? -2*free_sweep*p : -free_sweep+2*free_sweep*(p-0.5);
function ow_outer(p) = max(0,ow_inner(p)+free_sweep-engagement)*(p>0.5 ? 1 : 0);
function ow_theta(p) = p<=0.5 ? max(wide_theta,lock_theta+migration*ow_inner(p)) :
    min(lock_theta,wide_theta+migration*(ow_inner(p)+free_sweep));
function ow_q(p) = rho*[cos(ow_theta(p)),sin(ow_theta(p))];
function ow_wall_gap(p) = wall_d-normal*ow_q(p)-roller_r;
function ow_spin(p) = ow_outer(p)+(rho*(ow_theta(p)-lock_theta)-
    race_r*(ow_inner(p)-ow_outer(p)))/roller_r;
function ow_tip(p) = FREE ? ow_q(0)-[0,roller_r+pad_r+clr-preload] :
    ow_q(p)-[0,roller_r+pad_r+clr];
// Fixed root tangent; bow solves constant centreline length rather than stretching the leaf.
function ow_path(tip,b) = [for(i=[0:64]) let(t=i/64)
    [root.x+(tip.x-root.x)*t*t*(3-2*t)-b*16*t*t*(1-t)*(1-t),root.y+(tip.y-root.y)*t]];
function ow_length(path) = sum([for(e=pair(path)) norm(e[1]-e[0])]);
free_tip = ow_q(0)-[0,roller_r+pad_r+clr-preload];
leaf_length = ow_length(ow_path(free_tip,free_bow));
function ow_bow(tip,lo=0,hi=8,n=28) = n==0 ? (lo+hi)/2 : let(b=(lo+hi)/2)
    ow_length(ow_path(tip,b))<leaf_length ? ow_bow(tip,b,hi,n-1) : ow_bow(tip,lo,b,n-1);
function ow_beam(p) = ow_path(ow_tip(p),FREE ? free_bow : ow_bow(ow_tip(p)));
// A continuous-pose bound, not a sample: smoothstep is in [0,1], bow factor in [0,1],
// solved bow in [0,8]; tip x lies between rho*cos(wide_theta) and rho. Include the FREE pad.
spring_extent = max(leaf_w/2,pad_r);
spring_xlo = min(root.x,rho*cos(wide_theta))-8-spring_extent;
spring_xhi = max(root.x,rho)+spring_extent;
spring_ylo = root.y-spring_extent;
spring_yhi = free_tip.y+spring_extent;
spring_envelope = [[spring_xlo,spring_ylo],[spring_xhi,spring_ylo],
    [spring_xhi,spring_yhi],[spring_xlo,spring_yhi]];
bolt_spring_sweep_gap = min(bolt_root_gap,ow_hole_gap(spring_envelope));
beam = ow_beam(POSE);
leaf_inner_gap = min([for(e=pair(beam)) point_line_distance([0,0],e,bounded=true)])-leaf_w/2-race_r;
leaf_wall_gap = wall_d-max([for(v=beam) normal*v])-leaf_w/2;
pad_wall_gap = wall_d-normal*ow_tip(POSE)-pad_r;
// Re-evaluate the stroked leaf's fit where it exits the fixed dovetail throat.
root_exit_x = [for(e=pair(beam)) if(e[0].y<=root.y+0.7 && e[1].y>root.y+0.7)
    e[0].x+(e[1].x-e[0].x)*(root.y+0.7-e[0].y)/(e[1].y-e[0].y)][0];
root_throat_gap = 1-abs(root_exit_x-root.x)-leaf_w/2;
q = ow_q(POSE);
assert(POSE>=0 && POSE<=1 && rollers==3 && race_t>roller_t && roller_t>spring_t);
assert(wedge>0 && wedge<15 && wide_theta<lock_theta && engagement<free_sweep);
assert(abs(norm(q)-roller_r-race_r-clr)<eps && ow_wall_gap(POSE)>=clr-eps);
assert(q.y-roller_r-stop_y>=clr-eps);
assert(POSE<lock_at || abs(ow_wall_gap(POSE)-clr)<eps);
assert(FREE || abs(norm(q-ow_tip(POSE))-roller_r-pad_r-clr)<eps);
assert(abs(ow_length(ow_beam(POSE))-leaf_length)<eps,"Spring length constraint failed");
assert(stop_z<race_t/2 && stop_z>spring_t/2 && stop_right>max([for(v=pocket_shape) v.x])+eps);
assert(min(bolt_pocket_gap,bolt_root_gap,bolt_stop_gap,bolt_rim_gap,bolt_spring_sweep_gap)>clr);
assert(min(leaf_inner_gap,leaf_wall_gap,pad_wall_gap)>clr && root_throat_gap>eps);
assert(free_bow>=0 && free_bow<=8 && wide_theta>-90 && abs(lock_theta)<eps && root.y<ow_tip(POSE).y);
assert(min([for(v=ow_beam(POSE)) norm(v)])>race_r+leaf_w/2+clr);
assert(FREE || min([for(e=pair(ow_beam(POSE))) point_line_distance(q,e,bounded=true)])
    >=roller_r+leaf_w/2+clr-eps,"Leaf body must not cross its roller");
assert(!FREE || (POSE==0 && in_list(PART,["spring1","spring2","spring3","none"])));
module ow_pocket() {
    polygon(pocket_shape);
}
module one_way_inner(pose=0) {
    zrot(ow_inner(pose)) difference() {
        cyl(r=race_r,h=race_t);
        cyl(d=bore,h=race_t+2*eps);
        translate([bore/2+3,0,race_t/2+(eps-mark_d)/2]) cyl(d=2,h=mark_d+eps);
    }
}
// Make each half from ONE blank and ONE cutter per pocket: the full pocket, minus the stop
// block, so the stop stays integral to the wall. No stop is unioned back, and its bed face is
// the blank's own face, exactly z=+/-race_t/2.
// ⚠ 2026-09-22 session: Codex first stacked TWO cutters overlapping by eps in depth. They shared
// the slanted pocket-wall plane, and the doubled face left 6 non-manifold edges per half at
// z=stop_z-eps. The stop block now overshoots the cutter's top and runs past the wall, so no
// face of it is coplanar with anything.
module ow_outer_half_blank() {
    difference() {
        up(race_t/4) cyl(r=rim_r,h=race_t/2);
        up(race_t/4) cyl(r=race_r+1,h=race_t/2+2*eps);
        for(a=[0:120:240]) zrot(a) {
            difference() {
                down(eps) linear_extrude(height=race_t/2+2*eps) ow_pocket();
                up(stop_z) linear_extrude(height=race_t/2-stop_z+3*eps)
                    polygon(stop_shape); // extends past pocket wall by >eps
            }
            down(eps) linear_extrude(height=race_t/2+2*eps) offset(r=clr) polygon(root_shape);
        }
        for(h=bolt_points) translate([h.x,h.y,-eps]) cyl(d=bolt_d,h=race_t/2+2*eps,anchor=BOTTOM);
    }
}
module one_way_outer_half(side=1,pose=0) {
    zrot(ow_outer(pose)) difference() {
        if(side==1) ow_outer_half_blank();
        else mirror([0,0,1]) ow_outer_half_blank();
        // Retain the original upper-face witness; its 2 mm recess is bounded on every side.
        if(side==1) translate([rim_r-2,0,race_t/2+(eps-mark_d)/2]) cyl(d=2,h=mark_d+eps);
    }
}
module one_way_outer(pose=0) {
    one_way_outer_half(1,pose);
    one_way_outer_half(-1,pose);
}
module one_way_roller(i=0,pose=0) {
    zrot(i*120+ow_outer(pose)) translate(ow_q(pose)) zrot(ow_spin(pose)-ow_outer(pose))
        difference() {
            cyl(r=roller_r,h=roller_t);
            translate([roller_r/2,0,roller_t/2+(eps-mark_d)/2]) cyl(d=0.9,h=mark_d+eps);
        }
}
module one_way_spring(i=0,pose=0) {
    zrot(i*120+ow_outer(pose)) linear_extrude(height=spring_t,center=true) union() {
        polygon(root_shape);
        stroke(ow_beam(pose),width=leaf_w,endcaps="round");
        translate(ow_tip(pose)) circle(r=pad_r);
    }
}
if(!FREE && (PART=="inner" || PART=="all")) one_way_inner(POSE);
if(!FREE && (PART=="outer" || PART=="all")) one_way_outer(POSE);
if(!FREE && PART=="outer-a") one_way_outer_half(1,POSE);
if(!FREE && PART=="outer-b") one_way_outer_half(-1,POSE);
for(i=[0:2]) {
    if(!FREE && (PART==str("roller",i+1) || PART=="all")) one_way_roller(i,POSE);
    if(PART==str("spring",i+1) || PART=="all") one_way_spring(i,POSE);
}
if(EMIT) echo("MANIFEST",str(FREE ?
    "{\"parts\":[\"spring1\",\"spring2\",\"spring3\"],\"bear\":[],\"moves\":[],\"stays\":[\"spring1\",\"spring2\",\"spring3\"]," :
    str("{\"parts\":[\"inner\",\"outer-a\",\"outer-b\",\"roller1\",\"roller2\",\"roller3\",\"spring1\",\"spring2\",\"spring3\"],",
        "\"bear\":[[\"inner\",\"roller1\"],[\"inner\",\"roller2\"],[\"inner\",\"roller3\"],",
        "[\"outer-a\",\"outer-b\"],[\"outer-a\",\"roller1\"],[\"outer-a\",\"roller2\"],[\"outer-a\",\"roller3\"],",
        "[\"outer-b\",\"roller1\"],[\"outer-b\",\"roller2\"],[\"outer-b\",\"roller3\"],",
        "[\"roller1\",\"spring1\"],[\"roller2\",\"spring2\"],[\"roller3\",\"spring3\"],",
        "[\"outer-a\",\"spring1\"],[\"outer-a\",\"spring2\"],[\"outer-a\",\"spring3\"],",
        "[\"outer-b\",\"spring1\"],[\"outer-b\",\"spring2\"],[\"outer-b\",\"spring3\"]],",
        "\"moves\":[\"inner\",\"outer-a\",\"outer-b\",\"roller1\",\"roller2\",\"roller3\",\"spring1\",\"spring2\",\"spring3\"],",
        "\"stays\":[\"outer-a\",\"outer-b\"],\"motion_windows\":{\"outer-a_moves\":[",lock_at,",1],",
        "\"outer-b_moves\":[",lock_at,",1],\"outer-a_stays\":[[0,0.5],[0.5,",lock_at,"]],",
        "\"outer-b_stays\":[[0,0.5],[0.5,",lock_at,"]]},",
        "\"print\":{\"outer-a\":\"-z\",\"outer-b\":\"+z\"},"),"\"clr\":",clr,"}"));
if(EMIT) echo("DERIVED",str("locked_ratio=1 free_output_travel=0 wedge_angle_deg=",wedge,
    " engagement_angle_deg=",engagement," free_window=",[0,0.5]," takeup_window=",[0.5,lock_at],
    " locked_window=",[lock_at,1]," lock_at=",lock_at," wide_theta=",wide_theta,
    " lock_theta=",lock_theta," inner_angle=",ow_inner(POSE)," outer_angle=",ow_outer(POSE),
    " roller_centre_local=",q," roller_spin=",ow_spin(POSE)," roller_inner_gap=",norm(q)-roller_r-race_r,
    " roller_wall_gap=",ow_wall_gap(POSE)," roller_stop_gap=",q.y-roller_r-stop_y,
    " spring_tip_gap=",norm(q-ow_tip(POSE))-roller_r-pad_r," spring_preload=",preload,
    " spring_centreline_length=",leaf_length," migration_model=half_inner_surface_speed",
    " leaf_width=",leaf_w," pad_radius=",pad_r," leaf_inner_gap=",leaf_inner_gap,
    " leaf_wall_gap=",leaf_wall_gap," pad_wall_gap=",pad_wall_gap,
    " leaf_stop_gap=",stop_z-spring_t/2," root_throat_gap=",root_throat_gap,
    " bolt_diameter=",bolt_d," bolt_radius=",bolt_r," bolt_angles=",[bolt_angle,bolt_angle+120,bolt_angle+240],
    " bolt_centres_local=",bolt_points," bolt_pocket_gap=",bolt_pocket_gap,
    " bolt_stop_gap=",bolt_stop_gap," bolt_root_gap=",bolt_root_gap,
    " bolt_rim_gap=",bolt_rim_gap," bolt_spring_sweep_gap=",bolt_spring_sweep_gap,
    " clr=",clr," rollers=",rollers," no_tooth_clicks=1 engagement_at_any_shaft_angle=1",
    " backdrive_free_sense=1 friction_lock_verified=0 free_print=",FREE ? 1 : 0," mesh_gate_run=0"));
}
one_way_clutch(EMIT=true, FACETS=$fn);
