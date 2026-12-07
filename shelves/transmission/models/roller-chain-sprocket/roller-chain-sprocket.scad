// T1-14 roller-chain-sprocket — #40, 12.7 pitch / 7.92 roller, 15 teeth; mm/degrees.
// Load: bought roller -> seating/working flank -> printed sprocket bore; back-drivable.
// Wraps BOSL2 solids; gears.scad has no roller-chain tooth generator.
// Reference: ANSI B29.1 sprocket tooth-form construction; original not available offline.
// Candidate published formulas: PD=p/sin(180/N); OD=p*(0.6+cot(180/N)).
// Seating Rs=0.5025*Dr+0.0015 inch; working Rw=1.3025*Dr+0.0015 inch; A=35+60/N.
// Topping: tangent circle to working circle and OD; radius solved below, 1.2 mm tip land.
// UNVERIFIED: Rs/Rw/A/OD attribution and arc construction against ANSI B29.1 original.
// UNVERIFIED: topping construction/land is an engineering reconstruction, not certified ANSI.
// MEASURED offline: all five outline clearances ~0. The gate's first 0.940 was a vertex-only blind spot.
// Chain is BOUGHT; NO CHAIN IS RECORDED IN THE SHOP. Plates are a joined display coupon.
// Five rollers: common offset solved from the outline; plain cylinders, as bought.
// POSE advances one pitch; coupon rotates within the wrap, no entry/exit dynamics claimed.
// Print sprocket flat +Z up; the chain is bought and is drawn as plain rollers and plates.
// UNVERIFIED: Gates 1-7, chain/shaft fits and plate dimensions; session sample >=25 poses.
include <BOSL2/std.scad>
eps = 0.01;             // mm cut overshoot/union overlap
pitch = 12.7;           // mm #40 chain pitch
roller_d = 7.92;        // mm #40 roller diameter
teeth = 15;             // tooth count
width = 6;              // mm printed sprocket axial thickness
bore = 8;               // mm shaft bore, shaft not supplied
tip_land = 1.2;         // mm chord width at outside diameter
roller_w = 7.9;         // mm coupon roller width, physical chain unmeasured
roller_chamfer = 0;     // mm — a plain cylinder, as a #40 roller is (2026-09-23: see solid.py contact_pts)
plate_t = 1.5;          // mm coupon plate thickness, unverified
plate_r = 5.5;          // mm coupon plate end radius, unverified
clr = 0.10;             // mm gate/assembly tolerance; seating itself is solved at zero gap
PART = "all";           // sprocket | chain | all | none
POSE = 0;               // fraction of one sprocket pitch
$fn = 360;
// Composition API: lexical defaults; use skips the standalone call and echoes.
module roller_chain(
    eps=eps,
    pitch=pitch,
    roller_d=roller_d,
    teeth=teeth,
    width=width,
    bore=bore,
    tip_land=tip_land,
    roller_w=roller_w,
    roller_chamfer=roller_chamfer,
    plate_t=plate_t,
    plate_r=plate_r,
    clr=clr,
    PART=PART,
    POSE=POSE,
    EMIT=false, FACETS=360
) {
$fn = FACETS;
pd = pitch/sin(180/teeth);
rp = pd/2;
od = pitch*(0.6+1/tan(180/teeth));
ro = od/2;
rr = roller_d/2;
rs = 0.5025*roller_d+0.0015*25.4;
rw = 1.3025*roller_d+0.0015*25.4;
A = 35+60/teeth;
step = 360/teeth;
function rc_u(a) = [cos(a),sin(a)];
function rc_rot(v,a) = [v.x*cos(a)-v.y*sin(a),v.x*sin(a)+v.y*cos(a)];
seat_c = [0,rp];
work_c = seat_c-(rw-rs)*rc_u(-A);
crest_a = 90-step/2+asin(tip_land/(2*ro));
v = ro*rc_u(crest_a)-work_c;
// |(ro-rt)*u-work_c|=rw+rt: tangency to the concave working circle, no guessed join.
rt = (v*v-rw*rw)/(2*(v*rc_u(crest_a)+rw));
top_c = (ro-rt)*rc_u(crest_a);
join_a = atan2((top_c-work_c).y,(top_c-work_c).x);
axis_u = rc_u(90-step/2);
function rc_mirror(v) = 2*(v*axis_u)*axis_u-v;
// Concave arcs use tangent intersections, keeping the polygon OUTSIDE the roller circle.
// The 1-degree seat normals include all five exact contact normals (-90 +/- 24,48).
function rc_concave(c,r,a,b,n) = concat([c+r*rc_u(a)],
    [for(i=[0:n-1]) c+r/cos((b-a)/(2*n))*rc_u(a+(i+0.5)*(b-a)/n)],
    [c+r*rc_u(b)]);
seat_arc = rc_concave(seat_c,rs,-90,-A,51);
work_arc = rc_concave(work_c,rw,-A,join_a,64);
half = concat(seat_arc,[for(i=[1:len(work_arc)-1]) work_arc[i]],
    [for(i=[1:48]) top_c+rt*rc_u(join_a+180+(crest_a-join_a-180)*i/48)],
    [for(i=[1:8]) ro*rc_u(crest_a+(90-step/2-crest_a)*i/8)]);
cell = concat(half,[for(i=[len(half)-2:-1:1]) rc_mirror(half[i])]);
outline = [for(k=[0:teeth-1]) each [for(v=cell) rc_rot(v,-k*step)]];
// Solve the common downward translation from the BUILT root edge, preserving link pitch.
// The gap is at 90 degrees, not at the tooth crest (90-step/2); both parts share this phase.
seat_offset = seat_c.y-rr-outline[0].y;
function rc_roller(k) = rc_rot(seat_c,-k*step)+[0,-seat_offset];
function rc_edge_distance(p,a,b) = let(d=b-a,t=max(0,min(1,(p-a)*d/(d*d))))
    norm(p-a-t*d);
function rc_outline_distance(p) = min([for(i=[0:len(outline)-1])
    rc_edge_distance(p,outline[i],outline[(i+1)%len(outline)])]);
// ⚠ 2026-09-23 session: round 1 bevelled these BOUGHT rollers 1 mm so their mesh vertices fell
// inside the tooth width, because solid.py measured bearing from vertices only. That bent the part
// to fit the tool; the tool was fixed instead (both directions, plus face centroids).
roller_vnf = cyl(r=rr,h=roller_w,anchor=CENTER,realign=false);
roller_clearances = [for(k=[-2:2]) rc_outline_distance(rc_roller(k))-rr];
// The gap each roller actually has to the built outline. Round only floating-point noise.
roller_contact_gap = round(max(roller_clearances)*1e9)/1e9;
assert(teeth>=9 && teeth<=40 && pitch>0 && roller_d>0 && POSE>=0 && POSE<=1);
assert(rs>rr && rt>0 && join_a>-A && crest_a<join_a+180);
assert(abs(norm(top_c-work_c)-rw-rt)<eps);
assert(abs(norm(rc_roller(1)-rc_roller(0))-pitch)<eps);
assert(abs(norm(rc_roller(0)-seat_c)+rr-rs)<eps);
if(teeth==15 && pitch==12.7 && roller_d==7.92)
    assert(min(roller_clearances)>-1e-9 && max(roller_clearances)<1e-9);
assert(width/2<roller_w/2-eps && plate_r>rr && tip_land>=0.8);
module roller_chain_sprocket(pose=0) {
    zrot(step*pose) difference() {
        linear_extrude(height=width,center=true) polygon(outline);
        cyl(d=bore,h=width+2*eps);
        translate([0,(bore/2+rp-rs)/2,width/2+(eps-0.6)/2])
            cuboid([1.2,rp-rs-bore/2+2*eps,0.6+eps]);
    }
}
module roller_chain_span(pose=0) {
    zrot(step*pose) union() {
        for(k=[-2:2]) translate(rc_roller(k)) vnf_polyhedron(roller_vnf);
        for(side=[-1,1]) up(side*(roller_w/2+plate_t/2-eps))
            linear_extrude(height=plate_t,center=true) union() {
                for(k=[-2:1]) hull() {
                    translate(rc_roller(k)) circle(r=plate_r);
                    translate(rc_roller(k+1)) circle(r=plate_r);
                }
            }
    }
}
if(PART=="sprocket" || PART=="all") roller_chain_sprocket(POSE);
if(PART=="chain" || PART=="all") roller_chain_span(POSE);
if(EMIT) echo("MANIFEST",str("{\"parts\":[\"sprocket\",\"chain\"],\"bear\":[[\"sprocket\",\"chain\"]],",
    "\"moves\":[\"sprocket\",\"chain\"],\"stays\":[],\"bought\":[\"chain\"],\"clr\":",clr,"}"));
if(EMIT) echo("DERIVED",str("pitch_diameter=",pd," outside_diameter=",od," chain_speed_per_revolution=",teeth*pitch,
    " travel_per_rev=",teeth*pitch," pitch=",pitch," roller_d=",roller_d," teeth=",teeth,
    " sweep=",step," seating_radius=",rs," working_radius=",rw," topping_radius=",rt,
    " seat_offset=",seat_offset," roller_contact_gap=",roller_contact_gap,
    " roller_chamfer=",roller_chamfer,
    " link_pitch=",norm(rc_roller(1)-rc_roller(0)),
    " tip_land=",tip_land," tooth_form_ANSI_UNVERIFIED=1 backdrives=1 mesh_gate_run=0"));
}
roller_chain(EMIT=true, FACETS=$fn);
