// T1-06 planetary — robot joint; authoritative mm/degrees, 2026-09-22.
// Load: sun flank -> three planet flanks -> pins/carrier; fixed ring reacts to the frame.
// CHOICE: three planets, requested 5:1; BOSL2 selects 19:29:77, realized 96/19:1.
// Wraps gears.scad planetary_gears(), spur_gear(), ring_gear(), gear_dist(), pitch_radius().
// Source read: helper returns teeth, shifts, individual spins, positions and positive ratio.
// Use its phasing unchanged: each planet spins AND orbits; sun/carrier turn the same way.
// Equal spacing requires (sun+ring)%3==0; assert that AND the helper's actual angular spacing.
// Mount centres come from helper positions, checked against both gear_dist() meshes.
// MEASURED locally by echo: ratio 5.05263, planet pitch radius 21.75 mm, orbit radius 36 mm.
// POSE turns sun 360 degrees; ring stays; carrier turns 71.25 degrees. Back-drivable.
// Backlash 0.20 mm per gear; pin radial allowance 0.15 mm; shoulders clear gear faces.
// Integral pins belong to the carrier; each planet is a separate printable/gateable part.
// Print gears flat, carrier plate down in PETG; project supplies retention, bearings and frame.
// Round 5/8 mm bores require project shaft couplings; 8 mm shafts/bearings are not recorded.
// UNVERIFIED: mesh intersections, bearing gaps, pin fit, retention and physical load capacity.
// Mesh gate NOT RUN; session should use >=192 poses and inspect all six tooth contacts.
include <BOSL2/std.scad>
include <BOSL2/gears.scad>
eps = 0.01;             // mm cut overshoot / union overlap
m = 1.5;                // mm module
planets = 3;            // count, this six-part export uses three planets
requested_ratio = 5;    // sun speed / carrier speed, fixed ring
max_ring_teeth = 77;    // tooth count search ceiling
width = 8;              // mm gear thickness
backlash = 0.20;        // mm tooth thinning per gear
backing = 5;            // mm ring material outside internal tooth roots
sun_bore = 5;           // mm round input bore
carrier_bore = 8;       // mm coaxial output bore
pin_d = 5;              // mm integral carrier pin
pin_clr = 0.15;         // mm radial planet journal allowance
plate_t = 4;            // mm carrier plate thickness
axial_clr = 0.4;        // mm planet / carrier axial clearance
arm_w = 10;             // mm carrier arm width
mark_d = 0.7;           // mm blind witness depth
mark_w = 1;             // mm witness width
PART = "all";           // sun | ring | carrier | planet1 | planet2 | planet3 | all | none
POSE = 0;               // fraction of one sun revolution
$fn = 128;              // facets
function planetary_data(pose=0) = planetary_gears(mod=m,n=planets,
    max_teeth=max_ring_teeth,sun_carrier=requested_ratio,gear_spin=360*pose);
g0 = planetary_data();
ns = g0[0][1];
nr = g0[1][1];
np = g0[2][1];
ratio = g0[3][1];
orbit_r = norm(g0[2][4][0]);
planet_pitch_r = pitch_radius(mod=m,teeth=np);
ring_r = outer_radius(mod=m,teeth=nr,internal=true,profile_shift=g0[1][2])+backing;
plate_z = -width/2-axial_clr-plate_t/2;
pin_bottom = plate_z-plate_t/2+eps;
pin_top = width/2+1;
assert(POSE>=0 && POSE<=1 && planets==3);
assert((ns+nr)%planets==0 && nr==ns+2*np && ratio>=4 && ratio<=6);
assert(abs(ratio-(1+nr/ns))<eps && g0[1][3]==planetary_data(1)[1][3]);
assert(max([for(i=[0:planets-1]) abs(g0[2][5][i]-i*360/planets)])<eps);
assert(abs(orbit_r-gear_dist(mod=m,teeth1=ns,teeth2=np,
    profile_shift1=g0[0][2],profile_shift2=g0[2][2]))<eps);
assert(abs(orbit_r-gear_dist(mod=m,teeth1=np,teeth2=nr,internal2=true,
    profile_shift1=g0[2][2],profile_shift2=g0[1][2]))<eps);
module planetary_mark(r,bore) {
    translate([0,(r+bore/2)/2,width/2+(eps-mark_d)/2])
        cuboid([mark_w,r-bore/2+2*eps,mark_d+eps]);
}
module planetary_sun(pose=0) {
    g=planetary_data(pose);
    zrot(g[0][3]) difference() {
        spur_gear(mod=m,teeth=ns,profile_shift=g[0][2],thickness=width,backlash=backlash);
        cyl(d=sun_bore,h=width+2*eps);
        planetary_mark(outer_radius(mod=m,teeth=ns,profile_shift=g[0][2]),sun_bore);
    }
}
module planetary_ring() {
    zrot(g0[1][3]) difference() {
        ring_gear(mod=m,teeth=nr,profile_shift=g0[1][2],thickness=width,
            backing=backing,backlash=backlash);
        // Mounting holes put the ring's reaction into a project-supplied stationary frame.
        for(a=[30:120:270]) zrot(a) right(ring_r-backing/2) cyl(d=2.8,h=width+2*eps);
    }
}
module planetary_planet(i=0,pose=0) {
    g=planetary_data(pose);
    translate(g[2][4][i]) zrot(g[2][3][i]) difference() {
        spur_gear(mod=m,teeth=np,profile_shift=g[2][2],thickness=width,backlash=backlash);
        cyl(d=pin_d+2*pin_clr,h=width+2*eps);
        planetary_mark(outer_radius(mod=m,teeth=np,profile_shift=g[2][2]),pin_d+2*pin_clr);
    }
}
module planetary_carrier(pose=0) {
    zrot(360*pose/ratio) difference() {
        union() {
            up(plate_z) linear_extrude(height=plate_t,center=true) union() {
                circle(r=carrier_bore/2+5);
                for(q=g0[2][4]) stroke([[0,0],q],width=arm_w,endcaps="round");
            }
            for(q=g0[2][4]) {
                // Pins start inside the plate, eps above its bottom face.
                translate([q.x,q.y,(pin_bottom+pin_top)/2]) cyl(d=pin_d,h=pin_top-pin_bottom);
            }
        }
        up(plate_z) cyl(d=carrier_bore,h=plate_t+2*eps);
        translate([carrier_bore/2+2,0,plate_z-plate_t/2+(mark_d-eps)/2])
            cyl(d=2,h=mark_d+eps);
    }
}
if(PART=="sun" || PART=="all") planetary_sun(POSE);
if(PART=="ring" || PART=="all") planetary_ring();
if(PART=="carrier" || PART=="all") planetary_carrier(POSE);
for(i=[0:2]) if(PART==str("planet",i+1) || PART=="all") planetary_planet(i,POSE);
echo("MANIFEST",str("{\"parts\":[\"sun\",\"ring\",\"carrier\",\"planet1\",\"planet2\",\"planet3\"],",
    "\"bear\":[[\"sun\",\"planet1\"],[\"sun\",\"planet2\"],[\"sun\",\"planet3\"],",
    "[\"planet1\",\"ring\"],[\"planet2\",\"ring\"],[\"planet3\",\"ring\"]],",
    "\"moves\":[\"sun\",\"carrier\",\"planet1\",\"planet2\",\"planet3\"],",
    "\"stays\":[\"ring\"],\"clr\":",backlash,"}"));
echo("DERIVED",str("ratio=",ratio," direction=1 backdrives=1 sun_teeth=",ns," ring_teeth=",nr,
    " planet_teeth=",np," planets=",planets," planet_pitch_radius=",planet_pitch_r,
    " orbit_radius=",orbit_r," equal_spacing=",360/planets," tooth_constraint=",(ns+nr)/planets,
    " module=",m," pa=20 width=",width," backlash=",backlash," sun_sweep=360 carrier_sweep=",360/ratio,
    " shifts=",[g0[0][2],g0[1][2],g0[2][2]]," planet_phases=",g0[2][3],
    " planet_spins_now=",planetary_data(POSE)[2][3]," planet_positions_now=",planetary_data(POSE)[2][4],
    " sun_bore=",sun_bore," carrier_bore=",carrier_bore," pin_d=",pin_d," pin_clr=",pin_clr,
    " plate_t=",plate_t," plate_z=",plate_z," ring_radius=",ring_r," axial_clr=",axial_clr));
