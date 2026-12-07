// T1-12 gt2-pulley — authoritative solid, mm; CHOICE: 20T/16T, 6 mm belt, quarter-turn pose.
// Load: belt tooth flank -> pulley groove -> D-bore and two radial M3 set screws.
// Checked BOSL2 repository/API index: no GT2 belt/pulley profile; wraps std.scad for solids.
// EXCEPTION: only the GT2 profile cannot wrap BOSL2; published DXF-derived coordinates below.
// Source: https://github.com/IanSC/openscad.pulley-generator/blob/master/pulley-generator.scad
// Profile attributed there to droftarts (2012), isc (2021), OEM CADRegister; diameter to SDP/SI.
// CHOICE: the belt WRAPS the pulley (wrap=120 deg, centred below) and leaves on two straight spans
// tangent to the pitch line. A wrapped tooth is the groove's own construction turned with the
// pulley; a span tooth stands square to its span. Teeth slide along that fixed path one pitch per
// 1/teeth of a turn: the belt is a window onto an endless belt, cut square at both span ends.
// 2026-09-25 (H-04): the rigid straight coupon crossed the lands mid-pitch, 0.055 mm3 at 36 poses.
// Belt is BOUGHT: nominal tooth in a groove widened by clr; its land face drawn draw_clr off the OD.
// The belt BENDS with POSE, so the page snaps to keyframes: export --keyframes 36 --deform belt.
// MEASURED: nothing on a physical belt; 5 mm shaft recorded, actual shaft flat NOT measured.
// Bought, not printed (Jacob, 2026-10-12): an aluminium GT2 20T pulley, 5 mm bore, for a 6 mm belt; the belt is bought rubber.
// Session export: --variant t16:teeth=16 --keyframes 36 --deform belt; gate --poses 36 for both.
include <BOSL2/std.scad>
teeth = 20;               // teeth; prebuilt alternative 16
belt_pitch = 2;           // mm GT2 pitch
belt_width = 6;           // mm
pitch_line_offset = 0.254;// mm pitch radius minus pulley outside radius, published
groove_width = 1.494;     // mm published nominal groove width
groove_depth = 0.76447;   // mm published profile apex
cutter_extension = 0.5;   // mm beyond groove mouth, published construction extension
belt_back = 0.63;         // mm chosen rubber backing thickness
wrap = 120;               // degrees of belt wrapped on the pulley, centred on the bottom
belt_span = 10;           // mm of straight belt leaving each end of the wrap, tangent to the pitch line
draw_clr = 0.05;          // mm the bought belt's land face is drawn off the pulley OD (SOLID-SPEC)
bore = 5;                // mm recorded NEMA 17 shaft
flat_depth = 0.5;         // mm chosen shaft flat depth, must measure actual shaft
set_pilot = 2.5;          // mm pilot, drill/tap M3 x 0.5 after printing
set_angle = 90;           // degrees between two set screws
hub_d = 12;              // mm
hub_h = 6;               // mm
flange_t = 1.2;           // mm
flange_overhang = 1.4;    // mm beyond outside radius
side_clearance = 0.25;    // mm each side of belt
clr = 0.20;              // mm groove widening; belt uses nominal profile
sweep = 90;              // degrees, quarter revolution of drive
mark_w = 0.8;            // mm witness width
mark_d = 0.4;            // mm witness depth
eps = 0.02;              // mm CSG overlap
PART = "all";            // pulley | belt | all | none
POSE = 0;                // fraction of sweep
$fn = 128;               // cylinder facets
// Published GT2 2 mm groove samples, [tangential x, inward y] in mm; no fitted involute.
gt2_profile_mm = [[0.747183,-cutter_extension],[0.747183,0],[0.647876,0.037218],
    [0.598311,0.130528],[0.578556,0.238423],[0.547158,0.343077],[0.504649,0.443762],
    [0.451556,0.53975],[0.358229,0.636924],[0.2484,0.707276],[0.127259,0.750044],
    [0,groove_depth],[-0.127259,0.750044],[-0.2484,0.707276],[-0.358229,0.636924],
    [-0.451556,0.53975],[-0.504797,0.443762],[-0.547291,0.343077],[-0.578605,0.238423],
    [-0.598311,0.130528],[-0.648009,0.037218],[-0.747183,0],[-0.747183,-cutter_extension]];
pd = teeth*belt_pitch/PI;
outside_r = pd/2-pitch_line_offset;
groove_r = sqrt(outside_r*outside_r-pow(groove_width/2,2));
face = belt_width+2*side_clearance;
flange_r = outside_r+flange_overhang;
hub_z = face/2+flange_t+hub_h/2-eps;
total_h = face+2*flange_t+hub_h;
travel_rev = teeth*belt_pitch;
stroke = travel_rev*sweep/360;
pitch_r = pd/2;                          // belt pitch line = pulley OD + pitch_line_offset
belt_in_r = outside_r+draw_clr;          // belt land face, drawn draw_clr off the pulley OD
half_arc = pitch_r*wrap*PI/360;          // mm of pitch line in the wrap each side of the bottom
belt_l = 2*(half_arc+belt_span);         // mm of belt drawn: the wrap plus both spans
n_arc = max(4, round($fn*wrap/360)+1);   // arc facets at the pulley's own density
assert((teeth==16 || teeth==20) && belt_pitch==2);
assert(POSE>=0 && POSE<=1 && flat_depth>0 && flat_depth<bore/2);
assert(wrap>0 && wrap<=180 && belt_span>belt_pitch && draw_clr>=0);
module gt2_profile(extra=0) { offset(delta=extra) polygon(gt2_profile_mm); }
module gt2_d_bore() {
    intersection() {
        cyl(d=bore,h=3*total_h);
        left(flat_depth/2) cuboid([bore-flat_depth,2*bore,3*total_h]);
    }
}
module gt2_pulley(pose=0) {
    zrot(pose*sweep) difference() {
        union() {
            difference() {
                cyl(r=outside_r,h=face+2*eps);
                for (i=[0:teeth-1]) zrot(i*360/teeth) fwd(groove_r)
                    linear_extrude(height=face+4*eps,center=true) gt2_profile(clr/2);
            }
            for (z=[-1,1]) up(z*(face+flange_t)/2) cyl(r=flange_r,h=flange_t);
            up(hub_z) cyl(d=hub_d,h=hub_h);
        }
        gt2_d_bore();
        for (a=[0,set_angle]) zrot(a) translate([hub_d/4,0,hub_z])
            xcyl(d=set_pilot,h=hub_d/2+2*eps);
        translate([(outside_r+flange_r)/2,0,face/2+flange_t])
            cuboid([flange_overhang+eps,mark_w,2*mark_d]);
    }
}
// The belt path, by pitch-line coordinate u (mm, 0 at the bottom, positive with the pulley's
// turn): |u|<=half_arc is on the wrap, beyond it the entry (u<0) and exit (u>0) tangent spans.
// Children are drawn in the bottom frame (pitch point on -y, tangent along +x) and carried there.
module along_path(u) {
    if (u>half_arc) zrot(wrap/2) right(u-half_arc) children();
    else if (u<-half_arc) zrot(-wrap/2) left(-half_arc-u) children();
    else zrot(u*360/travel_rev) children();
}
module gt2_belt_outline(pose=0) {
    i0 = ceil((-(half_arc+belt_span+belt_pitch)-pose*stroke)/belt_pitch);
    i1 = floor(((half_arc+belt_span+belt_pitch)-pose*stroke)/belt_pitch);
    difference() {
        union() {
            polygon(concat(arc(n=n_arc,r=belt_in_r+belt_back,angle=[-90-wrap/2,-90+wrap/2]),
                reverse(arc(n=n_arc,r=belt_in_r,angle=[-90-wrap/2,-90+wrap/2]))));
            for (s=[-1,1]) zrot(s*wrap/2)
                translate([s*belt_span/2,-belt_in_r-belt_back/2]) rect([belt_span,belt_back]);
            for (i=[i0:i1]) let(u=i*belt_pitch+pose*stroke)
                // wrapped: the groove's own placement, so it turns with the pulley it sits in;
                // on a span: base on the land face, square to the span
                along_path(u) fwd(abs(u)<=half_arc ? groove_r : belt_in_r) gt2_profile();
        }
        // cut both spans square at belt_span, through any tooth straddling the end
        for (s=[-1,1]) zrot(s*wrap/2)
            translate([s*(belt_span+(belt_pitch+2)/2),-belt_in_r+(groove_depth-belt_back)/2])
            rect([belt_pitch+2,belt_back+groove_depth+2]);
    }
}
module gt2_belt(pose=0) {
    difference() {
        linear_extrude(height=belt_width,center=true) gt2_belt_outline(pose);
        // witness notch rides with tooth 0, so the advance is countable against the pulley's mark
        along_path(pose*stroke) translate([0,-belt_in_r-belt_back,belt_width/2])
            cuboid([mark_w,belt_back,2*mark_d]);
    }
}
if (PART=="pulley" || PART=="all") gt2_pulley(POSE);
if (PART=="belt" || PART=="all") gt2_belt(POSE);
echo("MANIFEST", str("{\"parts\":[\"pulley\",\"belt\"],\"bear\":[[\"pulley\",\"belt\"]],",
    "\"moves\":[\"pulley\",\"belt\"],\"stays\":[],",
    // the belt is moulded rubber, and the pulley is bought too: 2026-10-12, Jacob, "buy the aluminium 20T", reversing
    // 2026-09-23's "print it". The GT2 lands are finer than two 0.4 mm lines (Gate 7: 8 % of the area); no geometry
    // fixes that. This file stays the pulley's fit envelope: 20T, 5 mm bore, 6 mm belt. prints.py skips both.
    "\"bought\":[\"belt\",\"pulley\"],",
    "\"clr\":",clr,"}"));
echo("DERIVED", str("pd=",pd," pitch=",belt_pitch," travel_rev=",travel_rev," teeth=",teeth,
    " sweep=",sweep," stroke=",stroke," belt_l=",belt_l," flange_r=",flange_r,
    " groove_r=",groove_r," bore=",bore," flat=",flat_depth," set_pilot=",set_pilot,
    " set_angle=",set_angle," belt_width=",belt_width," total_h=",total_h,
    " wrap=",wrap," belt_span=",belt_span," pitch_r=",pitch_r," belt_in_r=",belt_in_r,
    " belt_back=",belt_back," draw_clr=",draw_clr," half_arc=",half_arc));
