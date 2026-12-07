// T1-30 four-bar — a linkage is a ratio too; authoritative mm/degrees.
// Load: crank integral pin -> coupler eyes -> rocker pin -> fixed ground journals.
// Wraps BOSL2 cyl/cuboid; open branch is the positive circle-intersection solution.
// CHOICE: crank/coupler/rocker/ground = 15/55/40/60; Grashof 15+60 <= 55+40.
// Extremes solve the collinear crank/coupler triangles; time assumes uniform crank speed.
// Forward means increasing rocker angle, return decreasing; both times are echoed.
// Transmission angle is the acute coupler/rocker angle; analytic extrema use |d +/- a|.
// MEASURED: closure residual and defining angles calculated below, not mesh measurements.
// Back-drivable except rocker dead centres; radial/axial running clearances 0.10 mm.
// Print all four flat +Z up, pins integral and upward; no suspended end bosses.
// Ground journals belong to ground; moving journals belong to crank and rocker.
// Project supplies axial retainers; these are separate assembly parts, not print-in-place.
// UNVERIFIED: mesh/print gates, pin fits and retention; session sample >=145 poses.
include <BOSL2/std.scad>
eps = 0.01;             // mm Boolean overshoot/overlap
a = 15;                 // mm crank length
b = 55;                 // mm coupler length
c = 40;                 // mm rocker length
d = 60;                 // mm ground pivot separation
t = 4;                  // mm link thickness
ground_t = 4;           // mm base thickness
eye_r = 5;              // mm link half width/eye radius
base_r = 7;             // mm ground half width
pin_r = 2.5;            // mm integral journal radius
clr = 0.10;             // mm radial and axial clearance
PART = "all";           // ground | crank | coupler | rocker | all | none
POSE = 0;               // fraction of one crank revolution
$fn = 128;
z1 = clr;
z2 = z1+t+clr;
function fb_u(a) = [cos(a),sin(a)];
function fb_a(theta) = a*fb_u(theta);
function fb_b(theta) = let(A=fb_a(theta),v=[d,0]-A,L=norm(v),u=v/L,
    x=(b*b-c*c+L*L)/(2*L),h=sqrt(b*b-x*x)) A+x*u+h*[-u.y,u.x];
function fb_angle(v) = atan2(v.y,v.x);
function fb_extreme(L) = let(x=(d*d+L*L-c*c)/(2*d)) [x,sqrt(L*L-x*x)];
function fb_mu(L) = let(q=acos((b*b+c*c-L*L)/(2*b*c))) min(q,180-q);
e_min = fb_extreme(b+a);
e_max = fb_extreme(b-a);
rocker_min = fb_angle(e_min-[d,0]);
rocker_max = fb_angle(e_max-[d,0]);
theta_min = fb_angle(e_min);
theta_max = 180+fb_angle(e_max);
forward_deg = theta_max-theta_min;
return_deg = 360-forward_deg;
mu_min = min(fb_mu(d-a),fb_mu(d+a));
assert(a==min(a,b,c,d) && d==max(a,b,c,d) && a+d<=b+c);
assert(d-a>abs(b-c) && d+a<b+c && b>a);
assert(POSE>=0 && POSE<=1 && eye_r>pin_r+clr+0.8);
assert(abs(norm(fb_b(360*POSE)-fb_a(360*POSE))-b)<eps);
assert(abs(norm(fb_b(360*POSE)-[d,0])-c)<eps);
module fb_blank(L,r,z,h) {
    up(z+h/2) hull() { cyl(r=r,h=h); right(L) cyl(r=r,h=h); }
}
module fb_journal(x,lo,hi) { translate([x,0,(lo+hi)/2]) cyl(r=pin_r,h=hi-lo); }
module four_bar_ground() {
    union() {
        fb_blank(d,base_r,-ground_t,ground_t);
        for(x=[0,d]) fb_journal(x,-eps,z1+t-eps);
    }
}
module fb_pinned_link(L) {
    difference() {
        union() {
            fb_blank(L,eye_r,z1,t);
            fb_journal(L,z1+eps,z2+t+0.5);
        }
        up(z1+t/2) cyl(r=pin_r+clr,h=t+2*eps);
    }
}
module four_bar_crank(pose=0) { zrot(360*pose) fb_pinned_link(a); }
module four_bar_rocker(pose=0) {
    right(d) zrot(fb_angle(fb_b(360*pose)-[d,0])) fb_pinned_link(c);
}
module four_bar_coupler(pose=0) {
    translate(fb_a(360*pose)) zrot(fb_angle(fb_b(360*pose)-fb_a(360*pose))) difference() {
        fb_blank(b,eye_r,z2,t);
        for(x=[0,b]) translate([x,0,z2+t/2]) cyl(r=pin_r+clr,h=t+2*eps);
    }
}
if(PART=="ground" || PART=="all") four_bar_ground();
if(PART=="crank" || PART=="all") four_bar_crank(POSE);
if(PART=="coupler" || PART=="all") four_bar_coupler(POSE);
if(PART=="rocker" || PART=="all") four_bar_rocker(POSE);
echo("MANIFEST",str("{\"parts\":[\"ground\",\"crank\",\"coupler\",\"rocker\"],",
    "\"bear\":[[\"ground\",\"crank\"],[\"ground\",\"rocker\"],",
    "[\"crank\",\"coupler\"],[\"rocker\",\"coupler\"]],",
    "\"moves\":[\"crank\",\"coupler\",\"rocker\"],\"stays\":[\"ground\"],\"clr\":",clr,"}"));
echo("DERIVED",str("lengths_crank_coupler_rocker_ground=",[a,b,c,d],
    " grashof_s_plus_l=",a+d," grashof_p_plus_q=",b+c," grashof=1",
    " rocker_min_deg=",rocker_min," rocker_max_deg=",rocker_max," rocker_swing_deg=",rocker_max-rocker_min,
    " forward_crank_deg=",forward_deg," return_crank_deg=",return_deg,
    " time_ratio_forward_return=",forward_deg/return_deg," forward_is_increasing_angle=1",
    " minimum_transmission_angle_deg=",mu_min," below_40_deg=",mu_min<40 ? 1:0,
    " crank_sweep=360 clr=",clr," mesh_gate_run=0"));
