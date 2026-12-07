// T1-23 torque-limiter — seeder protection; authoritative mm/degrees, 2026-09-22.
// Load: input hub -> three printed cantilever pads -> output-ring scallop flanks -> seed plate.
// NO SPRING IS RECORDED IN THE SHOP: the fingers are integral printed cantilevers, not balls/springs.
// CHOICE: three curved fingers, twelve smooth scallops; each slip advances relative phase 30 degrees.
// JAMMED=true holds the output ring and drives the hub through two slip/reseat events.
// JAMMED=false is coupled 1:1 drive: a fixed 3-degree flank offset carries load; both parts turn.
// Wraps BOSL2 stroke(), polar_to_xy(), point_line_distance(); gears.scad has no detent generator.
// Pad centre is solved against EVERY segment of the actual scallop polygon, including pad radius.
// Geometry sets deflection; a printed coupon sets torque. No modulus or slip torque is asserted.
// Cubic tip-load displacement interpolates the curved finger; pad position is a contact invariant.
// MEASURED locally by echo: free length 27.1724 mm, crest deflection 2.34946 mm; no mesh measurements.
// The ring never animates through a jam. Slow displacement control shows the rising/falling contact.
// This is not a dynamic snap simulation; crest crossing releases to the next 30-degree seat.
// Clearance 0.10 mm, seated preload 0.35 mm; back-drivable when seated, slips under excess load.
// Print hub and ring flat in PETG; layers span fingers. Re-export hub at pose zero for assembly.
// Pose geometry contains installed preload; print hub with FREE=true to obtain the stress-free blank.
// UNVERIFIED: elastic beam shape, creep/fatigue, coupon torque, assembly fit and mesh clearances.
// Mesh gate NOT RUN; gate JAMMED true/false, >=121 poses, including slip_at; FREE is a print fixture.
include <BOSL2/std.scad>
include <BOSL2/rounding.scad>
eps = 0.01;             // mm Boolean cut overshoot / union overlap
scallops = 12;          // count
fingers = 3;            // count
inner_r = 28;           // mm minimum cavity radius, crest of resisting lobe
detent_depth = 2;       // mm cavity radial scallop depth
rim_t = 5;              // mm material outside deepest scallop
width = 6;              // mm finger axial section / hub thickness
ring_width = 8;         // mm output rim thickness
finger_t = 1.2;         // mm in-plane finger section
finger_arc = 60;        // degrees free finger angular span
root_inset = 2;         // mm root centre inset below minimum pad-centre radius
tip_r = 1.6;            // mm circular contact pad radius
preload = 0.35;         // mm seated radial deflection from free tip position
engaged_phase = 3;      // degrees loaded flank offset for normal 1:1 drive
hub_r = 10;             // mm central hub radius
spoke_w = 3;            // mm root support stroke width, trimmed at the clamp plane
bore = 5;               // mm round input bore
clr = 0.10;             // mm contact allowance
mark_d = 0.7;           // mm blind witness depth
profile_steps = 720;    // segments, actual manufactured scallop outline
beam_steps = 48;        // segments along each curved finger
JAMMED = true;          // true: blocked output; false: normal coupled 1:1 drive
FREE = false;           // true: print-only relaxed hub; force PART="hub"
PART = "all";           // hub | ring | all | none
POSE = 0;               // jam: two scallop pitches; normal: one coupled revolution
$fn = 128;              // contact pad / bore facets
// Composition API: lexical defaults; use skips the standalone call and echoes.
module torque_limiter(
    eps=eps,
    scallops=scallops,
    fingers=fingers,
    inner_r=inner_r,
    detent_depth=detent_depth,
    rim_t=rim_t,
    width=width,
    ring_width=ring_width,
    finger_t=finger_t,
    finger_arc=finger_arc,
    root_inset=root_inset,
    tip_r=tip_r,
    preload=preload,
    engaged_phase=engaged_phase,
    hub_r=hub_r,
    spoke_w=spoke_w,
    bore=bore,
    clr=clr,
    mark_d=mark_d,
    profile_steps=profile_steps,
    beam_steps=beam_steps,
    JAMMED=JAMMED,
    FREE=FREE,
    PART=PART,
    POSE=POSE,
    EMIT=false, FACETS=128
) {
$fn = FACETS;
pitch = 360/scallops;
ring_r = inner_r+detent_depth+rim_t;
cavity = [for(i=[0:profile_steps-1]) let(a=i*360/profile_steps)
    polar_to_xy(inner_r+detent_depth*(1+cos(scallops*a))/2,a)];
edges = pair(cavity,true);
root_r = inner_r-tip_r-clr-root_inset;
// Radial bisection finds first inside contact. Using r(theta)-tip_r would miss adjacent flanks.
function tl_gap(r,a) = let(q=polar_to_xy(r,a))
    min([for(e=edges) point_line_distance(q,e,bounded=true)])-tip_r-clr;
function tl_bisect(a,lo,hi,n=30) = n==0 ? (lo+hi)/2 : let(mid=(lo+hi)/2)
    tl_gap(mid,a)>0 ? tl_bisect(a,mid,hi,n-1) : tl_bisect(a,lo,mid,n-1);
function tl_tip_radius(a) = tl_bisect(a,inner_r-tip_r-clr-1,
    inner_r+detent_depth*(1+cos(scallops*a))/2);
seat_tip = tl_tip_radius(0);
free_tip = seat_tip+preload;
slip_tip = tl_tip_radius(pitch/2);
slip_deflection = free_tip-slip_tip;
function tl_hub_angle(pose=0) = JAMMED ? pose*2*pitch : 360*pose+engaged_phase;
function tl_ring_angle(pose=0) = JAMMED ? 0 : 360*pose;
function tl_deflection(pose=0) = FREE ? 0 :
    free_tip-tl_tip_radius(tl_hub_angle(pose)-tl_ring_angle(pose));
function tl_beam(delta) = [for(i=[0:beam_steps]) let(t=i/beam_steps,
    radius=root_r+(free_tip-root_r)*t*t*t-delta*t*t*(3-t)/2)
    polar_to_xy(radius,-finger_arc*(1-t))];
free_path = tl_beam(0);
free_length = sum([for(e=pair(free_path)) norm(e[1]-e[0])]);
delta_now = tl_deflection(POSE);
tip_now = free_tip-delta_now;
assert(POSE>=0 && POSE<=1 && scallops%fingers==0 && fingers==3);
assert(profile_steps%(2*scallops)==0 && detent_depth>0 && preload>0);
assert(engaged_phase>0 && engaged_phase<pitch/2);
assert(root_r>hub_r+spoke_w && finger_t<2*tip_r && finger_arc<360/fingers);
assert(!FREE || PART=="hub" || PART=="none","FREE is a hub-only print fixture; omit ring");
assert(FREE || abs(tl_gap(tip_now,tl_hub_angle(POSE)-tl_ring_angle(POSE)))<eps,
    "Finite pad must meet the manufactured scallop at the specified clearance");
module torque_limiter_hub(pose=0) {
    delta=tl_deflection(pose);
    path=tl_beam(delta);
    zrot(tl_hub_angle(pose)) difference() {
        union() {
            linear_extrude(height=width,center=true) union() {
                circle(r=hub_r);
                for(a=[0:360/fingers:360-360/fingers]) zrot(a) {
                    // Clamp face is normal to the free beam's root tangent; overlap only eps.
                    // This makes the echoed root-to-tip free length the unsupported centreline.
                    intersection() {
                        stroke([[0,0],path[0]],width=spoke_w,endcaps="round");
                        translate(path[0]) zrot(90-finger_arc) left(ring_r/2-eps)
                            square([ring_r,2*ring_r],center=true);
                    }
                    translate(last(path)) circle(r=tip_r);
                }
            }
            // Overlap roots/pads in volume; beam caps clear their z=+/-width/2 faces.
            for(a=[0:360/fingers:360-360/fingers]) zrot(a)
                // 2026-09-22 session: one offset outline, not stroke(). stroke()'s round JOINTS put an
                // arc ~0.014 mm long at each ~1.3-degree bend of the 48-segment finger, and Manifold
                // merged one into zero-area slivers: 3 non-manifold edges on the hub. rounded=false
                // mitres a gentle bend to one vertex; the round end caps stay.
                linear_extrude(height=width+2*eps,center=true)
                    offset_stroke(path,width=finger_t,rounded=false,start="round",end="round");
        }
        cyl(d=bore,h=width+4*eps);
        translate([bore/2+3,0,width/2+(eps-mark_d)/2]) cyl(d=2,h=mark_d+eps);
    }
}
module torque_limiter_ring(pose=0) {
    zrot(tl_ring_angle(pose)) difference() {
        cyl(r=ring_r,h=ring_width);
        linear_extrude(height=ring_width+2*eps,center=true) polygon(cavity);
        // Three holes couple the output ring to the seed plate, not to a stationary frame.
        for(a=[0:120:240]) zrot(a) right(inner_r+detent_depth+rim_t/2)
            cyl(d=2.8,h=ring_width+2*eps);
        translate([0,ring_r-1,ring_width/2+(eps-mark_d)/2]) cyl(d=1.2,h=mark_d+eps);
    }
}
if(PART=="hub" || PART=="all") torque_limiter_hub(POSE);
if(PART=="ring" || PART=="all") torque_limiter_ring(POSE);
if(EMIT) echo("MANIFEST",str(FREE ? "{\"parts\":[\"hub\"],\"bear\":[],\"moves\":[\"hub\"],\"stays\":[]," :
    str("{\"parts\":[\"hub\",\"ring\"],\"bear\":[[\"ring\",\"hub\"]],",
        JAMMED ? "\"moves\":[\"hub\"],\"stays\":[\"ring\"]," :
            "\"moves\":[\"hub\",\"ring\"],\"stays\":[],"),"\"clr\":",clr,"}"));
if(EMIT) echo("DERIVED",str("normal_ratio=1 jammed=",JAMMED ? 1 : 0," free_print=",FREE ? 1 : 0,
    " backdrives_seated=1 scallops=",scallops," fingers=",fingers," slip_step=",pitch,
    " slip_at=",JAMMED ? [0.25,0.75] : []," reseat_at=",JAMMED ? [0.5,1] : [],
    " detent_depth=",detent_depth," free_length=",free_length," section_in_plane=",finger_t,
    " section_axial=",width," preload=",preload," slip_deflection=",slip_deflection,
    " deflection_now=",delta_now," tip_radius_now=",tip_now," seat_tip_radius=",seat_tip,
    " free_tip_radius=",free_tip," hub_angle=",tl_hub_angle(POSE)," ring_angle=",tl_ring_angle(POSE),
    " engaged_phase=",engaged_phase,
    " inner_r=",inner_r," ring_r=",ring_r," root_r=",root_r," tip_r=",tip_r,
    " clr=",clr," bore=",bore," ring_width=",ring_width," profile_steps=",profile_steps,
    " beam_steps=",beam_steps," finger_arc=",finger_arc," torque_requires_coupon=1"));
}
torque_limiter(EMIT=true, FACETS=$fn);
