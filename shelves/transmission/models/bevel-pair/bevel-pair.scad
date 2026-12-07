// T1-08 bevel-pair — power round a corner; authoritative mm/degrees, 2026-09-22.
// Load: input bevel flank -> output flank -> perpendicular shaft; bearings react axial thrust.
// CHOICE selects 20:20 (1:1) or 20:40 (2:1); 90-degree shafts; both are back-drivable.
// Wraps BOSL2 bevel_gear(), bevel_pitch_angle(), pitch_radius(); straight teeth: spiral=0.
// Library requires MATED designs: reciprocal mate_teeth, common module/PA, opposite handedness.
// Front bore recesses reveal rotation; original back holes retained. Neither reaches a tooth.
// Read gears.scad apex-pair example: input orient=FWD, output right_handed, phase=180/Nout.
// This phase is specific to that bevel example, not a guessed spur-gear half-pitch rule.
// Mounting distance is read from the library's apex/pitchbase anchor displacement, then checked.
// MEASURED locally by echo: mounting distances 20/20 mm (1:1), 40/20 mm (2:1).
// Witness bounds measured from VNF edges and centre-face vertex; cuts overshoot by eps.
// POSE turns input +360 locally about -Y, output -360/ratio about +Z; backlash 0.20 mm/part.
// Print each separate part on its flat back in PETG; tooth tips and thrust need bench testing.
// Round bores need shaft couplings; 8 mm shaft and thrust bearings are purchases, not stock.
// UNVERIFIED: mesh contact phase/clearance, physical fits and printed tooth strength.
// Mesh gate NOT RUN; session must gate BOTH CHOICE values, >=160 poses each.
include <BOSL2/std.scad>
include <BOSL2/gears.scad>
eps = 0.01;             // mm cut overshoot / union overlap
CHOICE = "1:1";         // ratio choice: "1:1" | "2:1", regenerate each
m = 2;                  // mm module
input_teeth = 20;       // teeth
shaft_angle = 90;       // degrees between shafts
pa = 20;                // degrees pressure angle
face_width = 8;         // mm measured along pitch cone
backing = 3;            // mm backing below teeth
backlash = 0.20;        // mm circumferential tooth thinning
bore_in = 5;            // mm round input shaft bore
bore_out = 8;           // mm round output shaft bore
mark_d = 0.7;           // mm front recess / back witness depth
mark_diam = 2;          // mm witness diameter
mark_w = 2.4;           // mm front radial recess width
mark_margin = 1.5;      // mm radial material retained inside all tooth/backing edges
PART = "all";           // input | output | all | none
POSE = 0;               // fraction of one input revolution
$fn = 96;              // facets for cuts
// Composition API: lexical defaults; use skips the standalone call and echoes.
module bevel_pair(
    eps=eps,
    CHOICE=CHOICE,
    m=m,
    input_teeth=input_teeth,
    shaft_angle=shaft_angle,
    pa=pa,
    face_width=face_width,
    backing=backing,
    backlash=backlash,
    bore_in=bore_in,
    bore_out=bore_out,
    mark_d=mark_d,
    mark_diam=mark_diam,
    mark_w=mark_w,
    mark_margin=mark_margin,
    PART=PART,
    POSE=POSE,
    EMIT=false, FACETS=96
) {
$fn = FACETS;
n1 = input_teeth;
n2 = input_teeth*(CHOICE=="2:1" ? 2 : 1);
ratio = n2/n1;
pitch1 = bevel_pitch_angle(n1,n2,drive_angle=shaft_angle);
pitch2 = bevel_pitch_angle(n2,n1,drive_angle=shaft_angle);
// Public VNF result, evaluated at two named anchors: the vertex displacement IS the mounting distance.
function bp_vnf(n,mate,hand,anchor="apex") = bevel_gear(mod=m,teeth=n,mate_teeth=mate,
    shaft_angle=shaft_angle,face_width=face_width,backing=backing,pressure_angle=pa,
    backlash=backlash,spiral=0,cutter_radius=0,right_handed=hand,anchor=anchor);
v1 = bp_vnf(n1,n2,false);
v2 = bp_vnf(n2,n1,true);
mount1 = bp_vnf(n1,n2,false,"pitchbase")[0][0].z-v1[0][0].z;
mount2 = bp_vnf(n2,n1,true,"pitchbase")[0][0].z-v2[0][0].z;
assert(CHOICE=="1:1" || CHOICE=="2:1");
assert(POSE>=0 && POSE<=1 && shaft_angle==90);
assert(abs(pitch1+pitch2-shaft_angle)<eps);
assert(abs(mount1-pitch_radius(mod=m,teeth=n1)/tan(pitch1))<eps);
assert(abs(mount2-pitch_radius(mod=m,teeth=n2)/tan(pitch2))<eps);
// bevel_gear() builds flat_top_faces as a fan around an axial centre vertex, below
// the tooth tips: zmax is NOT the front centre face. Read that vertex in the apex VNF.
// All non-central faces are tooth or backing strips. The nearest projected edge
// bounds an inscribed cylinder clear of them, including chords between vertices.
function bp_front_z(v) = max([for(p=v[0]) if(norm(point2d(p))<eps) p.z]);
function bp_clear_radius(v) = min([for(f=v[1],e=pair(f,true))
    let(a=point2d(v[0][e[0]]),b=point2d(v[0][e[1]]))
    if(norm(a)>eps && norm(b)>eps)
        norm(a-b)<eps ? min(norm(a),norm(b)) : point_line_distance([0,0],[a,b],bounded=true)]);
function bp_witness(v) = let(r=bp_clear_radius(v))
    [bp_front_z(v),r,sqrt(pow(r-mark_margin,2)-pow(mark_w/2,2))];
witness1 = bp_witness(v1);
witness2 = bp_witness(v2);
// Evaluate for both gears even with PART="none", and for either ratio choice.
for(vb=[[v1,bore_in,witness1],[v2,bore_out,witness2]]) {
    assert(mark_margin>eps && mark_w>eps && mark_d>eps);
    assert(vb[2][1]-mark_margin>mark_w/2);
    assert(vb[2][2]>vb[1]/2+mark_w);
    assert(vb[2][0]-mark_d>min([for(p=vb[0][0]) p.z])+mark_d+eps);
}
module bp_cut_gear(v,bore,witness=undef) {
    w = is_undef(witness) ? bp_witness(v) : witness;
    zmin = min([for(p=v[0]) p.z]);
    zmax = max([for(p=v[0]) p.z]);
    difference() {
        vnf_polyhedron(v,convexity=12);
        up((zmin+zmax)/2) cyl(d=bore,h=zmax-zmin+2*eps);
        translate([bore/2+3,0,zmin+(mark_d-eps)/2]) cyl(d=mark_diam,h=mark_d+eps);
        // Open into the bore with volume overlap; stop well inside the tooth toes.
        // Top overshoots the measured flat front by eps; bottom is a blind recess.
        translate([-eps,-mark_w/2,w[0]-mark_d])
            cube([w[2]+eps,mark_w,mark_d+eps]);
    }
}
module bevel_pair_input(pose=0) { xrot(90) zrot(360*pose) bp_cut_gear(v1,bore_in,witness1); }
module bevel_pair_output(pose=0) { zrot(180/n2-360*pose/ratio) bp_cut_gear(v2,bore_out,witness2); }
if(PART=="input" || PART=="all") bevel_pair_input(POSE);
if(PART=="output" || PART=="all") bevel_pair_output(POSE);
// 2026-11-01: "print" declared. The input is modelled turned xrot(90) to mesh, so undeclared Gate 7 screened it lying
// on its side (tooth corners 0.9 mm off the bed, air 2.6 mm). -y grows it from its flat back at +y, as the header says.
if(EMIT) echo("MANIFEST",str("{\"parts\":[\"input\",\"output\"],\"bear\":[[\"input\",\"output\"]],",
    "\"moves\":[\"input\",\"output\"],\"stays\":[],\"clr\":",backlash,",",
    "\"print\":{\"input\":\"-y\"}}"));
if(EMIT) echo("DERIVED",str("ratio=",ratio," choice=",CHOICE," input_teeth=",n1," output_teeth=",n2,
    " shaft_angle=",shaft_angle," pitch_angle_in=",pitch1," pitch_angle_out=",pitch2,
    " mounting_distance_in=",mount1," mounting_distance_out=",mount2,
    " pitchbase_in=",[0,mount1,0]," pitchbase_out=",[0,0,-mount2]," apex=",[0,0,0],
    " module=",m," pa=",pa," face_width=",face_width," backing=",backing," backlash=",backlash,
    " spiral=0 cutter_radius=0 backdrives=1 input_sweep=360 output_sweep=",-360/ratio,
    " output_phase=",180/n2," bore_in=",bore_in," bore_out=",bore_out));
}
bevel_pair(EMIT=true, FACETS=$fn);
