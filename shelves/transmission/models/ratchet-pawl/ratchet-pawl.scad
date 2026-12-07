// T1-21 ratchet-pawl — authoritative mm/degrees. CHOICE: 12 teeth, three CCW tooth pitches.
// Load: radial locking face -> rounded pawl nose -> pivot pin; spring bears on the heel.
// Viewed from +Z: CCW advances/clicks; CW is LOCKED by the radial, not ramp, tooth face.
// Wraps BOSL2 star() (pits rotated into radial faces), circle intersections, stroke and cylinders.
// Contact is solved against THAT polygon: nose orbit intersects offset flanks and vertex circles.
// Drive selects the first valid contact reached by spring closure.
// Reverse holds the seated pawl and solves radial-face contact, then holds the wheel.
// Drive and Reverse are different motions of the same solid, not geometry variants.
// Reverse is silent: it takes up backlash and locks without a tooth-release click.
// Click is the analytic loss of the outer-tip contact branch, not an arbitrary pose threshold.
// CHOICE: curved leaf shown as a rigid spring surrogate rocking at a fixed root onto the heel.
// Rocking contact solves the entire strip against the heel, including segment interiors.
// Actual leaf bending/preload and locking torque are not simulated.
// MEASURED: session's prior gate found pawl/ratchet gap 0.100 mm; revised mesh gate pending.
// UNVERIFIED: reverse mesh gate, spring preload/mount and physical fit.
// Local CGAL exports checked; the session must rerun the Manifold mesh gate.
// Page and SCAD sweep identically; sample densely immediately before/after each echoed click.
// Printing: wheel flat, pawl top face on bed in PETG; metal leaf/pin are purchases, not stock.
// A cut wheel witness survives tooth symmetry. No load, fatigue or impact rating is claimed.
include <BOSL2/std.scad>
include <BOSL2/beziers.scad>
teeth = 12;             // teeth
outer_r = 24;          // mm
root_r = 20;           // mm
width = 8;             // mm wheel thickness
pawl_t = 4;            // mm raised pawl arm; drop nose alone reaches the wheel plane
bore = 8;              // mm wheel shaft bore, project choice
pivot_x = 18;          // mm fixed pivot
pivot_y = 30;          // mm fixed pivot
arm = 20;              // mm pivot to nose centre
nose_r = 0.7;          // mm rounded nose
pivot_d = 4;           // mm stationary pin
pivot_clearance = 0.3; // mm diametral
boss_r = 3.5;          // mm pawl boss
heel = 6;              // mm heel lever opposite nose
heel_r = 1.5;          // mm heel contact pad
clr = 0.10;            // mm nominal contact gap
eps = 0.01;            // mm Boolean cut overshoot / union overlap
phase = -5;            // degrees starting wheel phase
steps = 3;             // tooth pitches per POSE sweep
angle_min = 180;       // degrees search/closure branch lower bound
angle_max = 235;       // degrees search/closure branch upper bound
leaf_chord = 11;       // mm fixed root to leaf tip
leaf_bow = 6;          // mm quadratic control point offset, clears the heel on approach
leaf_t = 0.8;          // mm strip thickness in plane
leaf_width = 3;        // mm axial strip width
leaf_dx = 12;          // mm spring root relative to pawl pivot
leaf_dy = 10;          // mm spring root relative to pawl pivot
mark_d = 0.8;          // mm witness cut depth
mark_w = 1;            // mm witness width
pin_extra = 1;         // mm pivot projection above arm
tol = 0.00001;         // mm contact acceptance tolerance
PART = "all";          // ratchet | pawl | pivot | spring | all | none
POSE = 0;              // requested fraction of three pitches; reverse clamps at lock_at
REVERSE = false;       // true: take up clockwise backlash, then hold at the radial face
$fn = 96;             // facets
pivot = [pivot_x,pivot_y];
spring_root = pivot+[leaf_dx,leaf_dy];
pawl_z = width/2+clr+pawl_t/2;
pin_h = width/2+pawl_z+pawl_t/2+pin_extra;
tooth_step = 360/teeth;
sweep = (REVERSE ? -1 : 1)*steps*tooth_step;
pawl_points = concat(circle(r=boss_r), right(arm,p=circle(r=nose_r+eps)),
    left(heel,p=circle(r=heel_r)));
pawl_path = select(pawl_points,hull2d_path(pawl_points));
leaf_path = bezier_curve([[0,0],[leaf_chord/2,leaf_bow],[leaf_chord,0]],splinesteps=24);
star_path = star(n=teeth,r=outer_r,ir=root_r);
wheel_path = [for(i=[0:len(star_path)-1]) zrot(i%2 ? tooth_step/2 : 0,p=star_path[i])];
function rp_tip(a) = pivot+arm*[cos(a),sin(a)];
function rp_gap(q,poly) = (point_in_polygon(q,poly)<0 ? 1 : -1)*
    min([for(e=pair(poly,true)) point_line_distance(q,e,bounded=true)])-nose_r-clr;
function rp_candidates(poly) = concat(
    [for(e=pair(poly,true),side=[-1,1]) let(v=unit(e[1]-e[0]),off=side*(nose_r+clr)*[-v.y,v.x])
        each circle_line_intersection(r=arm,cp=pivot,line=[e[0]+off,e[1]+off],bounded=true)],
    [for(v=poly) each circle_circle_intersection(r1=arm,cp1=pivot,r2=nose_r+clr,cp2=v)]);
function rp_contact_angle(rotation) = let(poly=zrot(rotation,p=wheel_path),
    angles=[for(q=rp_candidates(poly)) let(a=posmod(atan2(q.y-pivot.y,q.x-pivot.x),360))
        if(a>=angle_min && a<=angle_max && abs(rp_gap(q,poly))<tol) a])
    assert(len(angles)>0,"No admissible pawl contact: revise geometry") min(angles);
// A radial face approaching clockwise contacts the stationary nose when its
// angle is arg(nose)+asin((nose_r+clr)/|nose|). Its projected contact must lie
// INSIDE the radial segment, not on the tip or the ramp. Select the first face.
function rp_lock_angle(q) = let(r=norm(q),rho=nose_r+clr,
    contact_angle=atan2(q.y,q.x)+asin(rho/r),
    contact_r=sqrt(r*r-rho*rho))
    assert(contact_r>root_r && contact_r<outer_r,
        "Seated nose does not meet the interior of a radial locking face")
    min([for(i=[0:2:len(wheel_path)-1])
        posmod(phase+atan2(wheel_path[i].y,wheel_path[i].x)-contact_angle,360)]);
function ratchet_rotation(pose=0) = REVERSE ? -min(pose*abs(sweep),lock_deg) : pose*sweep;
function ratchet_pawl_angle(pose=0) = REVERSE ? a0 : rp_contact_angle(phase+ratchet_rotation(pose));
function rp_heel(a) = pivot-heel*[cos(a),sin(a)];
// Solve the whole stroked leaf against the actual convex heel/arm outline.
// Include the heel-to-boss blend: tip-to-heel-circle distance alone misses it.
// A segment at distance leaf_t/2+clr from this polygon has no strip penetration.
function rp_leaf_gap(b,poly) = let(path=zrot(b,p=leaf_path))
    min([for(e=pair(path)) convex_distance(e,poly)])-leaf_t/2-clr;
function rp_leaf_bisect(poly,lo,hi,n=32) = n==0 ? (lo+hi)/2 :
    let(mid=(lo+hi)/2) rp_leaf_gap(mid,poly)<0 ?
        rp_leaf_bisect(poly,mid,hi,n-1) : rp_leaf_bisect(poly,lo,mid,n-1);
function ratchet_spring_angle(a) = let(v=rp_heel(a)-spring_root,
    poly=[for(p=zrot(a,p=pawl_path)) p+pivot-spring_root],
    lo=atan2(v.y,v.x),hi=lo+90,
    b=rp_leaf_bisect(poly,lo,hi))
    assert(rp_leaf_gap(lo,poly)<0 && rp_leaf_gap(hi,poly)>0,
        "No bracket for nonpenetrating leaf/heel contact")
    assert(abs(rp_leaf_gap(b,poly))<tol,"Leaf contact invariant failed") b;
release_cos = (pivot*pivot+outer_r*outer_r-pow(arm+nose_r+clr,2))/(2*norm(pivot)*outer_r);
release_angle = atan2(pivot.y,pivot.x)+acos(release_cos);
click_first = posmod(release_angle-phase,tooth_step)/abs(sweep);
click_every = tooth_step/abs(sweep);
clicks = REVERSE ? [] : [for(i=[0:steps-1]) click_first+i*click_every];
a0 = rp_contact_angle(phase);
lock_deg = rp_lock_angle(rp_tip(a0));
lock_at = lock_deg/abs(sweep);
a_now = ratchet_pawl_angle(POSE);
spring0 = ratchet_spring_angle(a0);
assert(POSE>=0 && POSE<=1 && root_r>0 && root_r<outer_r);
assert(abs(rp_gap(rp_tip(a0),zrot(phase-lock_deg,p=wheel_path)))<tol,
    "Reverse lock must meet the radial face at the specified clearance");
gap_now = rp_gap(rp_tip(a_now),zrot(phase+ratchet_rotation(POSE),p=wheel_path));
assert(REVERSE ? gap_now>=-tol : abs(gap_now)<tol);
module ratchet_wheel(pose=0) {
    zrot(phase+ratchet_rotation(pose)) difference() {
        linear_extrude(height=width,center=true) polygon(wheel_path);
        // Wheel and tooth roots are ONE polygon: no tangent hub/tooth unions.
        cyl(d=bore,h=width+2*eps);
        // Extend past both bore and root; a blind cut keeps its specified floor.
        translate([(bore/2+root_r)/2,0,width/2+(eps-mark_d)/2])
            cuboid([root_r-bore/2+2*eps,mark_w,mark_d+eps]);
    }
}
module ratchet_pawl(pose=0) {
    translate(pivot) zrot(ratchet_pawl_angle(pose)) difference() {
        union() {
            up(pawl_z) linear_extrude(height=pawl_t,center=true) polygon(pawl_path);
            // Drop nose retains its solved contact radius; bury its top and sides
            // inside the raised arm so no union boundaries are coincident.
            translate([arm,0,(pawl_z+pawl_t/2-eps-width/2)/2])
                cyl(r=nose_r,h=width/2+pawl_z+pawl_t/2-eps);
        }
        up(pawl_z) cyl(d=pivot_d+pivot_clearance,h=pawl_t+2*eps);
    }
}
module ratchet_pivot() { translate([pivot.x,pivot.y,pin_h/2-width/2]) cyl(d=pivot_d,h=pin_h); }
module ratchet_spring(pose=0) {
    translate([spring_root.x,spring_root.y,pawl_z]) zrot(ratchet_spring_angle(ratchet_pawl_angle(pose)))
        linear_extrude(height=leaf_width,center=true)
            stroke(leaf_path,width=leaf_t,endcaps="round");
}
if(PART=="ratchet" || PART=="all") ratchet_wheel(POSE);
if(PART=="pawl" || PART=="all") ratchet_pawl(POSE);
if(PART=="pivot" || PART=="all") ratchet_pivot();
if(PART=="spring" || PART=="all") ratchet_spring(POSE);
echo("MANIFEST",str("{\"parts\":[\"ratchet\",\"pawl\",\"pivot\",\"spring\"],",
    // Sample spring vertices against the thicker pawl. Pawl end vertices lie
    // 0.5 mm beyond the spring's Z faces and miss the actual bearing band.
    "\"bear\":[[\"pawl\",\"ratchet\"],[\"pawl\",\"spring\"]],",
    // Lists describe the entire sweep: only the wheel takes up reverse backlash.
    // DERIVED lock_at declares where even that motion stops.
    REVERSE ? "\"moves\":[\"ratchet\"],\"stays\":[\"pawl\",\"pivot\",\"spring\"]," :
        "\"moves\":[\"ratchet\",\"pawl\"],\"stays\":[\"pivot\"],",
    "\"clr\":",clr,",",
    // 2026-09-22: the leaf and the pivot pin are metal purchases (header, "Printing"), and the
    // pawl prints top face on the bed — both stated in a comment the gate could not read.
    "\"bought\":[\"spring\",\"pivot\"],\"print\":{\"pawl\":\"-z\"},",
    "\"motion\":{\"outline\":",wheel_path,",\"pivot\":",pivot,",\"root\":",spring_root,
    ",\"pawl_path\":",pawl_path,",\"leaf_path\":",leaf_path,",\"clicks\":",clicks,"}}"));
echo("DERIVED",str("teeth=",teeth," sweep=",sweep," phase=",phase," arm=",arm," nose_r=",nose_r,
    " clr=",clr," angle_min=",angle_min," angle_max=",angle_max," tol=",tol," a0=",a0,
    " spring0=",spring0," heel=",heel," heel_r=",heel_r," leaf_chord=",leaf_chord,
    " leaf_t=",leaf_t," click_first=",click_first," click_every=",click_every," clicks=",clicks,
    " outer_r=",outer_r," width=",width," pawl_angle=",a_now,
    " lock_deg=",lock_deg," lock_at=",lock_at));
