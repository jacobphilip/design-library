// T1-07 cycloidal drive — NEMA 17 joint reducer. Millimetres and degrees. 2026-09-23.
// Load: input-cam cylinder -> disc bore -> lobe flanks on 11 ring pins -> 6 output pins in the disc holes.
// Ratio -10:1 (N=11 pins, 10 lobes). One input turn, the output turns -36 deg. The ring stays.
// No BOSL2 cycloid. Pin-centre epitrochoid, then the inward parallel curve by Rr+clr so the gap is clr:
//   c=(R*cos phi-e*cos(N*phi), R*sin phi-e*sin(N*phi)), phi=theta/(N-1); p=c-(Rr+clr)*n_hat;
//   n_hat=(c_y',-c_x')/|c'|, c'=(-R*sin phi+e*N*sin(N*phi), R*cos phi-e*N*cos(N*phi)).
// Source: derived from the rigid motion (disc centre at e, angle theta; disc spin -theta/(N-1)). Not copied from a paper.
// Curtate (no loops) iff e*N<R: the tracing point is inside the rolling radius R/N. Asserted, and the polygon is star-shaped.
// Pressure angle: max |psi|, psi = angle of the contact normal ahead of phi. Closed form asin(e*N/R). Tip and valley psi=0, no torque.
// CHOICE: e=1, R=32, Rr=2.5, clr=0.2 (convex rho stays ~12 mm). Hole diameter = pin diameter + 2*e + 2*clr.
// MEASURED on the sampled profile, echoed in DERIVED: pin gap, convex rho, psi. The mesh gap is the gate's.
// Print disc, ring and output flat on +z as modelled. The input cam hangs down: print the input flange on the bed (-z).
// DISCS=2: opposite eccentrics, profile -18 deg / holes +18 deg; M3 cores use 5 mm OD output sleeves.
// UNVERIFIED fits/meshes/print; coupon 1/2/3 dots = nominal/-0.1/+0.1 diameters. No torque claim.
// Backlash source (not measured here): https://www.diva-portal.org/smash/get/diva2:2002360/FULLTEXT01.pdf
include <BOSL2/std.scad>
eps = 0.01;             // mm Boolean cut overshoot / union overlap
N = 11;                 // ring pins
e = 1;                  // mm eccentric throw
R = 32;                 // mm ring pin-circle radius
Rr = 2.5;               // mm ring pin radius
DISCS = 1;             // count: 1 preserves teaching geometry, or 2
PIN_CORE = "none";      // none | m3: bought screw inside every pin
CLR = 0.20;             // mm disc-pin clearance; gearbox uses 0.125
CORE_LENGTH = undef;   // mm optional bought screw length; undef retains original selection
CORE_NUT_POCKET = false;// optional upward-open ring pockets; raises ring above discs, default geometry unchanged
core_nut_af = 5.7;      // mm pocket across flats: nominal M3 5.5 + 0.2 clearance; kit nuts UNMEASURED
core_nut_depth = 2.8;   // mm pocket depth: nominal M3 thickness 2.4 + 0.4 top clearance
core_nut_floor = 0.4;   // mm pocket floor above disc stack; wider nuts must not enter disc sweep
core_d = 3.2;           // mm M3 core through-hole, UNVERIFIED
profile_steps = 360;    // samples of one turn of phi
cam_r = 6;              // mm eccentric cam radius
cam_embed = 0.5;        // mm cam sunk into the input flange
shaft_d = 5;            // mm input bore, NEMA 17, round
out_bore_d = 8;         // mm output bore, round; an 8 mm shaft is not recorded
out_pins = 6;           // count, coprime with the lobes so one lobe of rotation is visible
R_o = 16;               // mm output pin circle, in the disc
H = 8;                  // mm disc and ring thickness
plate_t = 4;            // mm output plate and input flange
axial_clr = 0.4;        // mm axial air between the disc and either flange
pin_recess = 1;         // mm pin stops short of disc top; negative extends a tail for nuts
wall_in = 32.6;         // mm ring bore; pins protrude inward of this
ring_r = 41.5;          // mm ring outside radius
mount_n = 4;            // ring clearance holes
mount_r = 37.5;         // mm hole circle — not the NEMA 17 bolt circle, which is inside the pins
mount_d = 3.3;          // mm M3 clearance
mount_phase = 135/N;    // degrees; thickest ligament of a 4-hole pattern against 11 pins
flange_r = 10;          // mm input flange, covers the offset cam
plate_r = 21;           // mm output plate
mark_d = 0.7;           // mm blind witness depth
mark_dia = 2;           // mm witness diameter
mark_r = 9.5;           // mm disc witness, between the bore and the output holes
min_wall = 1.2;         // mm ligament the geometry asserts; the print gate's floor is 0.8
COUPON = false;        // true: coupon-only manifest for session gates; PART="coupon" also works
PART = "all";           // input | disc / disc1,disc2 | ring | output | ring-core1..N | output-core1..6 | coupon | all | none
POSE = 0;               // fraction of one input revolution
$fn = 96;               // cylinder facets; the disc profile is profile_steps, not $fn
// Composition API: explicit arguments; all derived values are local. use suppresses the standalone call.
module cycloidal_drive(
    eps=eps,
    N=N,
    e=e,
    R=R,
    Rr=Rr,
    DISCS=DISCS,
    PIN_CORE=PIN_CORE,
    CLR=CLR,
    core_d=core_d,
    profile_steps=profile_steps,
    cam_r=cam_r,
    cam_embed=cam_embed,
    shaft_d=shaft_d,
    out_bore_d=out_bore_d,
    out_pins=out_pins,
    R_o=R_o,
    H=H,
    plate_t=plate_t,
    axial_clr=axial_clr,
    pin_recess=pin_recess,
    wall_in=wall_in,
    ring_r=ring_r,
    mount_n=mount_n,
    mount_r=mount_r,
    mount_d=mount_d,
    mount_phase=mount_phase,
    flange_r=flange_r,
    plate_r=plate_r,
    mark_d=mark_d,
    mark_dia=mark_dia,
    mark_r=mark_r,
    min_wall=min_wall,
    COUPON=COUPON,
    PART=PART,
    POSE=POSE,
    CORE_LENGTH=CORE_LENGTH, // optional recorded under-head length; old row defaults unchanged
    CORE_NUT_POCKET=CORE_NUT_POCKET,
    core_nut_af=core_nut_af,
    core_nut_depth=core_nut_depth,
    core_nut_floor=core_nut_floor,
    EMIT=false,
    FACETS=96
) {
$fn = FACETS;
lobes = N-1;            // disc lobes; ratio magnitude
clr = CLR;              // mm existing internal name, preserved
out_pin_r = PIN_CORE=="m3" ? 2.5 : 2;          // mm output pin radius
function cyc_c(phi) = [R*cos(phi)-e*cos(N*phi), R*sin(phi)-e*sin(N*phi)];
function cyc_d1(phi) = [-R*sin(phi)+e*N*sin(N*phi), R*cos(phi)-e*N*cos(N*phi)];
function cyc_d2(phi) = [-R*cos(phi)+e*N*N*cos(N*phi), -R*sin(phi)+e*N*N*sin(N*phi)];
function cyc_outward(phi) = let(d=cyc_d1(phi)) [d.y, -d.x]/norm(d);
function cyc_profile_pt(phi) = cyc_c(phi)-(Rr+clr)*cyc_outward(phi);
function cyc_kappa(phi) = let(d1=cyc_d1(phi), d2=cyc_d2(phi), s=norm(d1)) (d1.x*d2.y-d1.y*d2.x)/(s*s*s);
function cyc_rho_convex(phi) = let(k=cyc_kappa(phi)) k>1e-9 ? 1/k : 1e9;
function cyc_wrap(d) = d-360*round(d/360);
function cyc_psi(phi) = cyc_wrap(atan2(cyc_outward(phi).y, cyc_outward(phi).x)-phi);
function cyc_alpha(theta) = -theta/lobes;
function cyc_center(theta) = e*[cos(theta), sin(theta)];
function cyc_pin_disc(k, theta) = let( alpha=cyc_alpha(theta), P=R*[cos(k*360/N), sin(k*360/N)], V=P-cyc_center(theta))
    [cos(alpha)*V.x+sin(alpha)*V.y, -sin(alpha)*V.x+cos(alpha)*V.y];
function cyc_min_dist(pt, edges) = min([for (ed=edges) point_line_distance(pt, ed, bounded=true)]);
hole_r = out_pin_r+e+clr;                 // pin centre orbits the hole centre at radius e
bore_r = cam_r+clr; stack_h = DISCS*H+(DISCS-1)*axial_clr;
ring_h = stack_h+(CORE_NUT_POCKET ? core_nut_floor+core_nut_depth : 0);
flange_z0 = stack_h+axial_clr; flange_z1 = flange_z0+plate_t; // input flange
cam_z0 = eps; cam_h = flange_z0+cam_embed-cam_z0; // cam overlaps flange, avoids disc end plane
plate_z1 = -axial_clr; plate_z0 = plate_z1-plate_t;
pin_z1 = stack_h-pin_recess;
pin_z0 = plate_z0+eps; pin_h = pin_z1-pin_z0; // sunk into plate, distinct bed plane
prof = [for (i=[0:profile_steps-1]) cyc_profile_pt(i*360/profile_steps)]; prof_edges = pair(prof, true);
pa_closed = asin(e*N/R); pa_max = max([for (i=[0:profile_steps-1]) abs(cyc_psi(i*360/profile_steps))]);
rho_min = min([for (i=[0:profile_steps-1]) cyc_rho_convex(i*360/profile_steps)]);
r_min = min([for (p=prof) norm(p)]); r_max = max([for (p=prof) norm(p)]);
gap_at = [for (i=[0:DISCS-1],th=[0, 17, 163, 360*POSE], k=[0:N-1]) cyc_min_dist(cyc_pin_disc(k, th+i*180), prof_edges)-Rr];
gap_min = min(gap_at); gap_max = max(gap_at);
hole_web = min([for (i=[0:DISCS-1],k=[0:out_pins-1]) cyc_min_dist(R_o*[cos(k*360/out_pins+i*180/lobes), sin(k*360/out_pins+i*180/lobes)], prof_edges)-hole_r]);
mount_gap = min([for (i=[0:mount_n-1], k=[0:N-1]) let( a=mount_phase+i*360/mount_n, b=k*360/N) norm(mount_r*[cos(a), sin(a)]-R*[cos(b), sin(b)])])-Rr-mount_d/2;
assert(POSE>=0 && POSE<=1 && (DISCS==1 || DISCS==2) && in_list(PIN_CORE,["none","m3"]));
assert(PIN_CORE=="none" || min(Rr,out_pin_r)-core_d/2>=0.8);
assert(!CORE_NUT_POCKET || (PIN_CORE=="m3" && core_nut_af>5.5 && core_nut_af<5.5/cos(30)
    && core_nut_depth>2.4 && core_nut_floor>eps), "M3 pockets need fit clearance, anti-turn flats and clearance above discs");
assert(!CORE_NUT_POCKET || (is_undef(CORE_LENGTH) ? (DISCS==2 ? 20 : 8) : CORE_LENGTH)
    >=ring_h-core_nut_depth+2.4, "Choose a ring core long enough to engage the recessed M3 nut");
assert(DISCS==1 || (2*e<=2 && axial_clr>4*eps)); assert(lobes==N-1 && N==11 && lobes==10);
assert(e*N<R, "curtate: e*N must be inside R or the epitrochoid loops");
assert(min([for (i=[0:profile_steps-1]) let(a=prof[i], b=prof[(i+1)%profile_steps]) a.x*b.y-a.y*b.x])>0, "offset profile reversed angle — self-intersection");
assert(rho_min>Rr+clr, "inward offset passes the convex radius of curvature");
assert(abs(cyc_psi(0))<0.05 && abs(cyc_psi(180/lobes))<0.05, "tip and valley normals should be radial");
assert(abs(pa_max-pa_closed)<0.02, "sampled psi does not match asin(e*N/R)");
assert(gap_min>clr-0.03 && gap_max<clr+0.03, "ring-pin gap is not the solved clearance");
assert(r_max+e+0.5<wall_in, "disc sweeps into the ring bore");
assert(R+Rr>wall_in+min_wall, "ring pins barely meet the housing");
assert(hole_web>min_wall && R_o-hole_r-bore_r>min_wall, "output hole breaks out of the disc");
assert(cam_r-e-shaft_d/2>=min_wall, "eccentric wall under the bore is too thin");
assert(flange_r>e+cam_r+1, "input flange does not cover the cam");
assert(mount_gap>min_wall, "mounting hole breaks into a ring pin");
assert(ring_r-mount_r-mount_d/2>=min_wall, "mounting hole breaks the outside of the ring");
assert(mark_r-mark_dia/2>bore_r+min_wall, "disc witness breaks into the bore");
assert(plate_z1<0 && flange_z0>stack_h && pin_recess>-H && pin_z1>stack_h-H/2, "axial stack overlaps");
assert(max([for (i=[0:DISCS-1],th=[0, 17, 163, 360*POSE], k=[0:out_pins-1]) let(
        a=cyc_alpha(th), q=R_o*[cos(k*360/out_pins), sin(k*360/out_pins)], hole=cyc_center(th+i*180)+[cos(a)*q.x-sin(a)*q.y, sin(a)*q.x+cos(a)*q.y],
        pin=R_o*[cos(k*360/out_pins+a), sin(k*360/out_pins+a)])
    abs(norm(pin-hole)-e)])<1e-6, "output pin is not e from its hole centre");
module cycloidal_input(theta) { zrot(theta) difference() {
        union() {
            translate([0, 0, flange_z0+plate_t/2]) cyl(r=flange_r, h=plate_t);
            if(DISCS==1) translate([e, 0, cam_z0+cam_h/2]) cyl(r=cam_r, h=cam_h);
            else {
                translate([e,0,cam_z0]) cyl(r=cam_r,h=H+0.65*axial_clr-cam_z0,anchor=BOTTOM);
                translate([-e,0,H+0.35*axial_clr]) cyl(r=cam_r,h=flange_z0+cam_embed-H-0.35*axial_clr,anchor=BOTTOM);
            } }
        translate([0, 0, flange_z1/2]) cyl(d=shaft_d, h=flange_z1+2*eps);
        zrot(90) translate([flange_r-0.4, 0, flange_z0+plate_t/2]) cyl(d=mark_dia, h=plate_t+2*eps);
    } }
module cycloidal_disc(theta,i=0) {
    phase = i*180; // Holes counter-rotate relative to profile: SAME output pins.
    up(i*(H+axial_clr)) translate(cyc_center(theta+phase)) zrot(cyc_alpha(theta+phase)) difference() {
        linear_extrude(height=H, convexity=12) polygon(prof);
        translate([0, 0, H/2]) cyl(r=bore_r, h=H+2*eps);
        for (k=[0:out_pins-1]) zrot(k*360/out_pins+phase/lobes) translate([R_o, 0, H/2]) cyl(r=hole_r, h=H+2*eps);
        zrot(30) translate([mark_r, 0, H-mark_d/2+eps/2]) cyl(d=mark_dia, h=mark_d+eps);
    } }
module cycloidal_ring() { difference() {
        union() {
            translate([0, 0, ring_h/2]) difference() {
                cyl(r=ring_r, h=ring_h);
                cyl(r=wall_in, h=ring_h+2*eps);
            }
            for (k=[0:N-1]) zrot(k*360/N) translate([R, 0, ring_h/2]) cyl(r=Rr, h=ring_h-2*eps);
        }
        for (i=[0:mount_n-1]) zrot(mount_phase+i*360/mount_n) translate([mount_r, 0, ring_h/2]) cyl(d=mount_d, h=ring_h+2*eps);
        if(PIN_CORE=="m3") for(k=[0:N-1]) zrot(k*360/N) translate([R,0,-eps]) cyl(d=core_d,h=ring_h+2*eps,anchor=BOTTOM);
        // Radial flats retain wall toward mounting holes; match nut rotation in the caller.
        // Pocket breaks into the inner bore, but outer hex faces stop nut rotation.
        // +z print: floor on existing pin/wall, vertical sides, open top; no ceiling/support.
        // Raise the floor above the discs: an M3 hex is wider than the original 5 mm pin.
        if(CORE_NUT_POCKET) for(k=[0:N-1]) zrot(k*360/N)
            translate([R,0,ring_h-core_nut_depth]) zrot(30)
                cyl(d=core_nut_af/cos(30),h=core_nut_depth+eps,$fn=6,anchor=BOTTOM);
    } }
module cycloidal_output(theta) { zrot(cyc_alpha(theta)) difference() {
        union() {
            translate([0, 0, plate_z0+plate_t/2]) cyl(r=plate_r, h=plate_t);
            for (k=[0:out_pins-1]) zrot(k*360/out_pins) translate([R_o, 0, pin_z0+pin_h/2]) cyl(r=out_pin_r, h=pin_h);
        }
        if(PIN_CORE=="m3") for(k=[0:out_pins-1]) zrot(k*360/out_pins) translate([R_o,0,plate_z0-eps]) cyl(d=core_d,h=pin_z1-plate_z0+2*eps,anchor=BOTTOM);
        translate([0, 0, plate_z0+plate_t/2]) cyl(d=out_bore_d, h=plate_t+2*eps);
        zrot(30) translate([plate_r-1.6, 0, plate_z1-mark_d/2+eps/2]) cyl(d=mark_dia, h=mark_d+eps);
    } }
module cycloidal_core(i,output=false,theta=0) {
    zrot((output ? cyc_alpha(theta) : 0)+i*360/(output ? out_pins : N)) translate([output ? R_o : R,0,output ? plate_z0 : 0]) union() {
            down(eps) cyl(d=3,h=(is_undef(CORE_LENGTH) ? (DISCS==2 ? 20 : output ? 12 : 8) : CORE_LENGTH)+eps,anchor=BOTTOM);
            down(1.65) cyl(d=5.7,h=1.65,anchor=BOTTOM);
        } }
module cycloidal_coupon() { difference() {
        cuboid([72,64,plate_t],anchor=BOTTOM);
        for(i=[0:2]) translate([(i-1)*24,0,0]) { for(v=[[0,2*bore_r],[-13,shaft_d],[-24,out_bore_d],[13,2*hole_r],[24,core_d]])
                translate([0,v[0],-eps]) cyl(d=v[1]+[0,-0.1,0.1][i],h=plate_t+2*eps,anchor=BOTTOM);
            for(j=[0:i]) translate([(j-i/2)*2.4,29,plate_t-0.5]) cyl(d=1.2,h=0.5+eps,anchor=BOTTOM);
        } } }
if(!COUPON) {
if (PART=="input" || PART=="all") cycloidal_input(360*POSE);
for(i=[0:DISCS-1]) if(PART==(DISCS==1 ? "disc" : str("disc",i+1)) || PART=="all") cycloidal_disc(360*POSE,i);
if (PART=="ring" || PART=="all") cycloidal_ring();
if (PART=="output" || PART=="all") cycloidal_output(360*POSE);
for(o=[0:1],i=[0:(o ? out_pins : N)-1]) if(PIN_CORE=="m3" && (PART==str(o ? "output-core" : "ring-core",i+1) || PART=="all")) cycloidal_core(i,o==1,360*POSE);
}
if(PART=="coupon" || (COUPON && PART=="all")) cycloidal_coupon();
ds = DISCS==1 ? ["disc"] : ["disc1","disc2"];
rc = PIN_CORE=="m3" ? [for(i=[1:N]) str("ring-core",i)] : []; oc = PIN_CORE=="m3" ? [for(i=[1:out_pins]) str("output-core",i)] : [];
function cyc_json(v) = str("[",str_join([for(s=v) str("\"",s,"\"")],","),"]");
bears = concat([for(d=ds,p=["ring","input","output"]) cyc_json([d,p])], [for(s=rc) cyc_json(["ring",s])],[for(s=oc) cyc_json(["output",s])]);
if(EMIT) echo("MANIFEST",(COUPON || PART=="coupon") ? "{\"parts\":[\"coupon\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\"],\"print\":{\"coupon\":\"+z\"},\"bought\":[],\"clr\":0.1}" :
    str("{\"parts\":",cyc_json(concat(["input"],ds,["ring","output"],rc,oc)),",\"bear\":[",str_join(bears,","),"],",
    "\"moves\":",cyc_json(concat(["input","output"],ds,oc)),",\"stays\":",cyc_json(concat(["ring"],rc)),
    ",\"bought\":",cyc_json(concat(rc,oc)),",\"clr\":",clr,",\"print\":{\"input\":\"-z\",\"ring\":\"+z\",\"output\":\"+z\",",
    str_join([for(d=ds) str("\"",d,"\":\"+z\"")],","),"}}"));
if(EMIT) echo("DERIVED", str("ratio=", lobes, " direction=-1 e=", e, " R=", R, " Rr=", Rr, " N=", N, " lobes=", lobes, " pressure_angle_max=", pa_closed,
    " pressure_angle_sampled=", pa_max, " k=", e*N/R,
    " rho_convex_min=", rho_min, " pin_gap_min=", gap_min, " pin_gap_max=", gap_max, " profile_r_min=", r_min, " profile_r_max=", r_max,
    " hole_r=", hole_r, " out_pin_r=", out_pin_r, " out_pins=", out_pins, " R_o=", R_o,
    " cam_r=", cam_r, " shaft_d=", shaft_d, " out_bore_d=", out_bore_d, " clr=", clr, " hole_web=", hole_web, " mount_gap=", mount_gap,
    " output_per_input_deg=", -360/lobes, " wall_in=", wall_in, " ring_r=", ring_r,
    " discs=",DISCS," pin_core=",PIN_CORE," stack_height=",stack_h," disc_axial_clearance=",axial_clr," core_bore=",core_d," core_screws=",len(rc)+len(oc)," disc2_profile_phase=",-180/lobes," disc2_hole_phase=",180/lobes," fit_verified=0 backlash_note=approx_1deg_at_0.125_3deg_at_0.20", " backlash_source=diva2:2002360_not_measured_here"));
if(EMIT && CORE_NUT_POCKET) echo("CORE_NUT_POCKET",str("ring_height=",ring_h,
    " pocket_af=",core_nut_af," pocket_depth=",core_nut_depth," pocket_floor_above_discs=",core_nut_floor,
    " nut_top_below_ring=",core_nut_depth-2.4," local_hex_rotation=30 nut_dimensions_unmeasured=1"));
}
cycloidal_drive(EMIT=true, FACETS=$fn);
