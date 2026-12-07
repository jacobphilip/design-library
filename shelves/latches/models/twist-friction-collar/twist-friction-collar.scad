// L3-20 twist friction collar, vacuum-flask / Maglite class: body with a threaded neck, a twist collar with an inner cone, a
// SEPARATE split wedge ring, and the inner tube it holds. mm. 2026-10-20. Dimensions are web/model.js's P unless marked CHOSEN.
// Load -Z on the tube: ring bore on the tube (hoop friction), the cone squeezing the ring, the ring's base on the neck's end face.
// Thread is BOSL2 generic_threaded_rod (threading.scad), the BOSL2 trapezoidal 30 deg profile, 25 x 4 (not an ISO 2904 size).
//   The collar's thread is cut by the SAME rod call (same l, anchor, so the same phase) with the profile offset CLR normal to
//   every edge, so the collar's screw motion (turn, lift = lead x turn) keeps every flank CLR clear at every pose.
// CHOSEN (not in model.js): RING_RO 10.4 (model 11) so the ring passes the collar's thread crests (10.7) on assembly; TAKEUP
//   1.5 mm left under the shoulder and over the lip so the cone, not a stop, takes the squeeze; COLLAR_Z -8 (model -6) for 1.4
//   turns engaged; LIP_R 7; SLIT 1.5; the countersink at the thread's top end; the cone smooth, not in 0.5 mm bands.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Holding force is unknown and not modelled; neither is the ring's elastic
//   closing: drawn at rest, every fitted face CLR apart, so the ring STAYS and only the collar moves.
// POSE 0 = tightened (working), 1 = collar turned TURN deg anticlockwise (RH thread) and lifted lead x TURN / 360.
// Print, PETG: body flange down (+z); ring on its wide base (+z), the cone leans in; tube on its end (+z); collar upside down
//   (-z), its top on the bed, so the cone, lip and shoulder all face up and the thread's top end is a 40 deg countersink, not a
//   2 mm ledge. A PETG ring creeps under a parked load (the family's failure); watch the slit's elephant foot.
// Assembly: tube through the body, ring onto the tube and the neck's end, collar down over both and screwed on.
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
CLR = 0.20;          // mm clearance per face, UNVERIFIED: ring bore, cone, ring base, thread flanks
LEAD = 4;            // mm thread lead = pitch, single start
TURN = 270;          // deg collar turn at POSE 1
TUBE_R = 6;          // mm inner tube outside radius
TUBE_RI = 4;         // mm inner tube bore radius
TUBE_Z = -18;        // mm tube bottom
TUBE_L = 44;         // mm tube length
BODY_RI = 6.5;       // mm body bore radius
NECK_R = 12.5;       // mm neck thread major radius
BODY_Z = -14;        // mm body bottom; the neck's end face is z = 0
FLANGE_RO = 15.5;    // mm body flange radius
FLANGE_H = 4;        // mm body flange height
RING_RO = 10.4;      // mm ring cone radius at its base, CHOSEN (model.js 11)
RING_H = 8;          // mm ring height
ALPHA = 18;          // deg cone half angle, the page's teaching cone
SLIT = 1.5;          // mm ring slit width, CHOSEN
COLLAR_RO = 15.5;    // mm collar outside radius
COLLAR_Z = -8;       // mm collar bottom at rest, CHOSEN (model.js -6)
COLLAR_TOP = 12;     // mm collar top at rest
LIP_R = 7;           // mm collar lip bore radius, CHOSEN (model.js 7.5)
TAKEUP = 1.5;        // mm left under the shoulder and over the lip for the squeeze, CHOSEN
CS_SLOPE = 1.2;      // rise per mm of run of the countersink at the collar thread's top end (50 deg from flat)
RIBS = 6;            // grip ribs on the collar
RIB_H = 2.2;         // mm rib height
RIB_ARC = 10;        // deg rib width
PART = "all";        // body | collar | ring | tube | all | none
POSE = 0;            // 0 tightened, 1 collar turned TURN deg anticlockwise and lifted
FACETS = 96;         // $fn

// BOSL2's trapezoidal_threaded_rod profile (30 deg, 0.5 pitch deep), and the same profile pushed k pitches out along every
// edge's normal and dropped k, as printed-thread.scad does (shelves/fasteners/models/printed-thread).
function tfc_profile() = let(depth=0.5, pd=0.5*depth*tan(15), z1=1/4-pd, z2=1/4+pd)
  [[-1/2,-depth],[-z2,-depth],[-z1,0],[z1,0],[z2,-depth],[1/2,-depth]];
function _tfc_oline(a,b,k) = let(d=unit(b-a)) [a+k*[-d.y,d.x], d];
function _tfc_lx(L1,L2) = let(p=L1[0],d=L1[1],q=L2[0],e=L2[1],den=d.x*e.y-d.y*e.x) abs(den)<1e-12 ? p : p+d*((q.x-p.x)*e.y-(q.y-p.y)*e.x)/den;
function tfc_offset(pr,k) = let(n=len(pr), L=[for(i=[0:n-2]) _tfc_oline(pr[i],pr[i+1],k)])
  [for(i=[0:n-1]) let(v = i==0 ? _tfc_lx(L[0],[[-1/2,0],[0,1]]) : i==n-1 ? _tfc_lx(L[n-2],[[1/2,0],[0,1]]) : _tfc_lx(L[i-1],L[i])) [v.x, v.y-k]];

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module twist_friction_collar(clr=CLR, lead=LEAD, turn=TURN, tube_r=TUBE_R, tube_ri=TUBE_RI, tube_z=TUBE_Z, tube_l=TUBE_L,
        body_ri=BODY_RI, neck_r=NECK_R, body_z=BODY_Z, flange_ro=FLANGE_RO, flange_h=FLANGE_H, ring_ro=RING_RO, ring_h=RING_H,
        alpha=ALPHA, slit=SLIT, collar_ro=COLLAR_RO, collar_z=COLLAR_Z, collar_top=COLLAR_TOP, lip_r=LIP_R, takeup=TAKEUP,
        cs_slope=CS_SLOPE, ribs=RIBS, rib_h=RIB_H, rib_arc=RIB_ARC, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS; $slop = 0;
    c = max(0.05, clr);
    ta = tan(alpha);
    depth = 0.5 * lead;                                  // thread depth, crest to root
    r_min = neck_r - depth;                              // neck root radius; the collar's crests sit at r_min + c
    neck_l = -body_z;
    prof = tfc_profile();
    rot = turn * POSE;
    lift = lead * rot / 360;                             // +rot then +lift maps a right-hand helix onto itself
    ring_top = ring_ro - ring_h * ta;
    cone = function(z) ring_ro - (z - c) * ta + c / cos(alpha);   // collar cone radius: CLR normal to the ring's cone
    r_rel = neck_r + c + 0.05;                           // relief bore over the neck's top end
    r_cs = r_min + c - 0.1;                              // countersink foot, inside the thread mask's core
    z_cs = -(r_rel - r_cs) * cs_slope;                   // countersink foot height; it meets the relief at the neck's end
    z_s = takeup;                                        // shoulder: the cone starts here
    z_lip = c + ring_h + takeup;
    assert(POSE >= 0 && POSE <= 1);
    assert(ring_ro < r_min + c - 0.2, "ring will not pass the collar's thread crests");
    assert(cone(z_lip) > lip_r + 0.3, "lip has no underside");
    assert(lip_r > tube_r + c, "lip on the tube");
    assert(collar_z > body_z + flange_h + takeup, "collar would bottom on the flange");
    assert(z_cs > collar_z + lead, "under a pitch of thread in the collar");

    module rod(d, pr) translate([0, 0, body_z])
        generic_threaded_rod(d=d, l=neck_l, pitch=lead, profile=pr, blunt_start=false, anchor=BOT);
    module body() difference() {
        union() {
            rod(2 * neck_r, prof);
            translate([0, 0, body_z]) tube(h=flange_h, or=flange_ro, ir=r_min - 0.5, anchor=BOT);
        }
        translate([0, 0, body_z - 1]) cylinder(r=body_ri, h=neck_l + 2);
    }
    module sector(a, ri, ro, z0, z1) translate([0, 0, z0]) linear_extrude(z1 - z0)
        polygon(concat([for(t=[a-rib_arc/2:2:a+rib_arc/2]) ro*[cos(t),sin(t)]], [for(t=[a+rib_arc/2:-2:a-rib_arc/2]) ri*[cos(t),sin(t)]]));
    module collar_home() difference() {
        union() {
            rotate_extrude() polygon([[r_cs, collar_z], [collar_ro, collar_z], [collar_ro, collar_top], [lip_r, collar_top],
                [lip_r, z_lip], [cone(z_lip), z_lip], [cone(z_s), z_s], [r_rel, z_s], [r_rel, 0], [r_cs, z_cs]]);
            for (i = [0:ribs-1]) sector(15 + i * 360 / ribs, collar_ro - 0.5, collar_ro + rib_h, collar_z, collar_top);
        }
        rod(2 * (neck_r + c), tfc_offset(prof, c / lead));   // the neck's own rod, grown CLR: crest r_min + c, root neck_r + c
    }
    module ring() difference() {
        rotate_extrude() polygon([[tube_r + c, c], [ring_ro, c], [ring_top, c + ring_h], [tube_r + c, c + ring_h]]);
        translate([tube_r - 1, -slit / 2, -1]) cube([ring_ro - tube_r + 2, slit, ring_h + 2 * c + 2]);
    }
    module tube_part() translate([0, 0, tube_z]) difference() {
        cylinder(r=tube_r, h=tube_l);
        translate([0, 0, -1]) cylinder(r=tube_ri, h=tube_l + 2);
    }
    if (PART == "body" || PART == "all") body();
    if (PART == "collar" || PART == "all") translate([0, 0, lift]) rotate([0, 0, rot]) collar_home();
    if (PART == "ring" || PART == "all") ring();
    if (PART == "tube" || PART == "all") tube_part();

    engaged = max(0, min(0, z_cs + lift) - max(body_z, collar_z + lift));   // mm of collar thread on the neck
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"collar\",\"ring\",\"tube\"],",
        "\"bear\":[[\"ring\",\"tube\"],[\"ring\",\"collar\"],[\"ring\",\"body\"],[\"collar\",\"body\"]],",
        "\"moves\":[\"collar\"],\"stays\":[\"body\",\"ring\",\"tube\"],",
        "\"print\":{\"body\":\"+z\",\"collar\":\"-z\",\"ring\":\"+z\",\"tube\":\"+z\"},\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " thread=BOSL2_trapezoid_30deg_", 2 * neck_r, "x", lead,
        " depth=", depth, " collar_crest_r=", r_min + c, " turn_deg=", rot, " lift=", lift, " lift_max=", lead * turn / 360,
        " engaged=", engaged, " engaged_turns=", engaged / lead, " cone_radial_gap=", c / cos(alpha) + lift * ta,
        " ring_free_radial_max=", lead * turn / 360 * ta, " squeeze_per_mm_collar=", ta, " takeup=", takeup,
        " ring_ro=", ring_ro, " ring_top_r=", ring_top, " ring_bore_r=", tube_r + c, " slit=", slit,
        " slit_closing_r=", slit / (2 * PI), " countersink_z=", z_cs, " shoulder_z=", z_s, " lip_z=", z_lip,
        " click_at=null force_modelled=0 fit_verified=0"));
}
twist_friction_collar(EMIT=true);
