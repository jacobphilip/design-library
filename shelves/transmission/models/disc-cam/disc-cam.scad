// T1-32 disc-cam — in-line roller follower, 10 mm cycloidal rise/dwell/return/dwell.
// Load: cam envelope -> roller -> integral follower axle -> stem and fixed guide walls.
// Wraps BOSL2 cyl/cuboid; profile is pitch curve minus roller radius times outward normal.
// P(a)=(Rb+Rr+s(a))*[sin(a),cos(a)], Q=P-Rr*[-P'y,P'x]/|P'|; no hull profile.
// Cycloidal s=h*(u-sin(360u)/(2*pi)), u=elapsed/rise or return angle.
// CHOICE: base radius 25, roller radius 5; four windows 120/60/120/60 degrees.
// Current exact contact inserted into tessellation; the underlying envelope never changes.
// Roller facets align to that contact; free roller, no no-slip spin-rate claim.
// Pressure angle atan(|ds/dtheta_rad|/(Rb+Rr+s)); maximum solved by derivative root.
// MEASURED: analytic contact residual, pressure maximum and curvature sampled below.
// Follower and roller stay in BOTH dwells; maintained contact assumes gravity/preload.
// Print cam/roller/guide +Z up; follower top on bed (-Z), axle points up when printing.
// Guide is an open channel, no bridging roof; project supplies retention/return preload.
// Backdrive only on rise/return; radial/guide/axial clearance 0.10; cam contact gap zero.
// UNVERIFIED: mesh/print gates, guide/axle fits and preload; session sample >=145 poses.
include <BOSL2/std.scad>
eps = 0.01;             // mm Boolean overshoot/overlap
lift = 10;              // mm follower rise
rise = 120;             // degrees
dwell_high = 60;        // degrees
fall = 120;             // degrees
dwell_low = 60;         // degrees
base_r = 25;            // mm minimum cam surface radius
roller_r = 5;           // mm roller contact radius
cam_t = 6;              // mm cam and roller thickness
bore = 8;               // mm cam shaft bore
axle_r = 2;             // mm integral roller journal
stem_w = 8;             // mm follower stem width
stem_l = 60;            // mm follower length from roller centre
stem_t = 4;             // mm follower thickness
guide_y = 55;           // mm start of fixed guide
guide_l = 20;           // mm guided length
rail_w = 3;             // mm guide sidewall width
clr = 0.10;             // mm radial/axial/guide running clearance
samples = 1440;         // envelope facets, quarter-degree sampling
PART = "all";           // cam | follower | roller | guide | all | none
POSE = 0;               // fraction of one cam revolution
$fn = 144;
R = base_r+roller_r;
stem_z = cam_t/2+clr;
floor_z = stem_z-clr;
guide_top = stem_z+stem_t;
function dc_u(a) = [sin(a),cos(a)];
function dc_rot(v,a) = [v.x*cos(a)-v.y*sin(a),v.x*sin(a)+v.y*cos(a)];
function dc_cyc(u) = u-sin(360*u)/(2*PI);
function dc_s(a) = a<rise ? lift*dc_cyc(a/rise) : a<rise+dwell_high ? lift :
    a<rise+dwell_high+fall ? lift*(1-dc_cyc((a-rise-dwell_high)/fall)) : 0;
// Derivatives are per RADIAN even though OpenSCAD trig takes degrees.
function dc_d1(a) = a<rise ? lift/(rise*PI/180)*(1-cos(360*a/rise)) :
    a<rise+dwell_high ? 0 : a<rise+dwell_high+fall ?
    -lift/(fall*PI/180)*(1-cos(360*(a-rise-dwell_high)/fall)) : 0;
function dc_d2(a) = a<rise ? lift*2*PI/pow(rise*PI/180,2)*sin(360*a/rise) :
    a<rise+dwell_high ? 0 : a<rise+dwell_high+fall ?
    -lift*2*PI/pow(fall*PI/180,2)*sin(360*(a-rise-dwell_high)/fall) : 0;
function dc_normal(a) = let(r=R+dc_s(a),v=dc_d1(a))
    [r*sin(a)-v*cos(a),r*cos(a)+v*sin(a)]/sqrt(r*r+v*v);
function dc_profile(a) = (R+dc_s(a))*dc_u(a)-roller_r*dc_normal(a);
function dc_pressure(a) = atan(abs(dc_d1(a))/(R+dc_s(a)));
function dc_root(lo,hi,n=40) = n==0 ? (lo+hi)/2 : let(a=(lo+hi)/2,
    v=dc_d2(a)*(R+dc_s(a))-pow(dc_d1(a),2))
    v>0 ? dc_root(a,hi,n-1) : dc_root(lo,a,n-1);
function dc_curvature(a) = let(r=R+dc_s(a),v=dc_d1(a),w=dc_d2(a))
    (r*r+2*v*v-r*w)/pow(r*r+v*v,1.5);
pressure_at = dc_root(0,rise/2);
pressure_max = dc_pressure(pressure_at);
curvatures = [for(i=[0:samples-1]) dc_curvature(i*360/samples)];
theta = 360*POSE;
contact = dc_rot(dc_profile(theta),theta);
roller_c = [0,R+dc_s(theta)];
assert(POSE>=0 && POSE<=1 && rise+dwell_high+fall+dwell_low==360);
assert(rise==fall && dwell_high==dwell_low,"Pressure symmetry assumes equal rise and return");
assert(abs(norm(contact-roller_c)-roller_r)<eps);
assert(min(curvatures)>0 && roller_r*max(curvatures)<1,"Convex envelope must not undercut");
assert(roller_r-axle_r-clr>0.8 && guide_y>base_r+lift+roller_r);
module disc_cam_cam(pose=0) {
    a = 360*pose;
    // Split the containing facet at exact analytic contact; never hull roller centres.
    path = [for(i=[0:samples-1]) each concat([dc_profile(i*360/samples)],
        a>i*360/samples && a<(i+1)*360/samples ? [dc_profile(a)] : [])];
    zrot(a) difference() {
        linear_extrude(height=cam_t,center=true) polygon(path);
        cyl(d=bore,h=cam_t+2*eps);
        translate([0,(bore/2+base_r)/2,cam_t/2+(eps-0.6)/2])
            cuboid([1.2,base_r-bore/2+2*eps,0.6+eps]);
    }
}
module disc_cam_follower(pose=0) {
    back(R+dc_s(360*pose)) union() {
        up(stem_z+stem_t/2) linear_extrude(height=stem_t,center=true) hull() {
            circle(r=stem_w/2);
            translate([0,stem_l-stem_w/2]) circle(r=stem_w/2);
        }
        // Buried in stem, projects through roller; no hanging boss when printed -Z up.
        lo = -cam_t/2+eps;
        hi = stem_z+stem_t-eps;
        up((lo+hi)/2) cyl(r=axle_r,h=hi-lo);
    }
}
module disc_cam_roller(pose=0) {
    a = 360*pose;
    q = dc_rot(dc_profile(a),a)-[0,R+dc_s(a)];
    back(R+dc_s(a)) zrot(atan2(q.y,q.x)) difference() {
        cyl(r=roller_r,h=cam_t);
        cyl(r=axle_r+clr,h=cam_t+2*eps);
    }
}
module disc_cam_guide() {
    translate([0,guide_y+guide_l/2,guide_top/2]) difference() {
        cuboid([stem_w+2*clr+2*rail_w,guide_l,guide_top]);
        up((floor_z+guide_top+eps)/2-guide_top/2)
            cuboid([stem_w+2*clr,guide_l+2*eps,guide_top+eps-floor_z]);
    }
}
if(PART=="cam" || PART=="all") disc_cam_cam(POSE);
if(PART=="follower" || PART=="all") disc_cam_follower(POSE);
if(PART=="roller" || PART=="all") disc_cam_roller(POSE);
if(PART=="guide" || PART=="all") disc_cam_guide();
echo("MANIFEST",str("{\"parts\":[\"cam\",\"follower\",\"roller\",\"guide\"],",
    "\"bear\":[[\"cam\",\"roller\"],[\"roller\",\"follower\"],[\"follower\",\"guide\"]],",
    "\"moves\":[\"cam\",\"follower\",\"roller\"],\"stays\":[\"guide\",\"follower\",\"roller\"],",
    "\"motion_windows\":{\"follower_moves\":[[0,",rise/360,"],[",(rise+dwell_high)/360,",",
    (rise+dwell_high+fall)/360,"]],\"roller_moves\":[[0,",rise/360,"],[",(rise+dwell_high)/360,",",
    (rise+dwell_high+fall)/360,"]],\"follower_stays\":[[",rise/360,",",(rise+dwell_high)/360,"],[",
    (rise+dwell_high+fall)/360,",1]],\"roller_stays\":[[",rise/360,",",(rise+dwell_high)/360,"],[",
    (rise+dwell_high+fall)/360,",1]]},\"print\":{\"follower\":\"-z\"},\"clr\":",clr,"}"));
echo("DERIVED",str("lift=",lift," angles_rise_dwell_return_dwell=",[rise,dwell_high,fall,dwell_low],
    " maximum_pressure_angle_deg=",pressure_max," pressure_peak_rise_deg=",pressure_at,
    " exceeds_30_deg=",pressure_max>30 ? 1:0," base_r=",base_r," roller_r=",roller_r,
    " follower_lift=",dc_s(theta)," roller_contact_gap=",norm(contact-roller_c)-roller_r,
    " max_roller_times_pitch_curvature=",roller_r*max(curvatures)," sweep=360 mesh_gate_run=0"));
