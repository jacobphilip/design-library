// M3-01 D-flat clamp hub; mm. Load: M3 screw tip -> shaft FLAT -> opposite bore wall -> hub.
// BOSL2 cyl/cuboid. UNVERIFIED: diameter fit, 0.5-deep flat / 4.5 across-flat, nut pocket; measure in hand.
// No physical measurements or mesh/print gates. Print hub/coupon +z in PETG, shaft axis vertical.
// Nut drops into an OPEN TOP pocket with a V bottom; there is no pocket roof to support.
// M3x8 button-head used as a set screw (the recorded kit); bought nut and screw are unthreaded envelopes.
// Screw travel solves the shaft flat at y=shaft_d/2-flat_depth-shaft_offset, then holds at that stop.
// POSE 0 clamped, first half backs out, second half drives onto flat. Shaft stays against opposite wall.
// BODY_LOBES = [[x,y,z0,height,radius],...] adds overlapping eccentric lobes; [] is a round hub.
// Composition: d_flat_hub(CUSTOM=true, ...) accepts a child blank; hub_h/BODY_LOBES set its bore height.
// Coupon marks 1/2/3: nominal/-0.1/+0.1 D-bore diameter (flat depth held); nut slot also provided.
include <BOSL2/std.scad>
eps = 0.01;             // mm cut overshoot / union overlap
shaft_d = 5;            // mm bought shaft diameter
flat_depth = 0.5;       // mm D cut from round envelope, UNVERIFIED
bore_d = 5.2;           // mm printed D bore, UNVERIFIED
hub_d = 19;             // mm round clamping body
hub_h = 12;             // mm round clamping body height
BODY_LOBES = [];        // mm optional [x,y,z0,height,radius] additive lobes
FOOT_D = 0;             // mm optional inner-race collar diameter; 0 retains original cylinder
FOOT_H = 2.1;           // mm optional collar height
FOOT_STEP = 1.6;        // mm optional radial ledge before 45-degree taper
shaft_l = 18;           // mm bought shaft envelope length
nut_af = 5.7;           // mm pocket across flats, UNVERIFIED
nut_t = 2.6;            // mm pocket thickness along y
nut_y = 5.5;            // mm pocket inner face
nut_z = 6;              // mm pocket V centre reference
screw_d = 3;           // mm bought M3 major-diameter envelope
screw_l = 8;            // mm bought under-head length
screw_clear = 3.4;      // mm passage diameter
backout = 2;            // mm set screw stroke
COUPON = false;        // true: coupon-only manifest for session gates; PART="coupon" also works
PART = "all";           // hub | shaft | set-screw | nut | coupon | all | none
POSE = 0;               // clamped -> back out -> drive to flat
$fn = 96;
// Composition API: explicit arguments; all derived values are local. use suppresses the standalone call.
module d_flat_hub(
    eps=eps,
    shaft_d=shaft_d,
    flat_depth=flat_depth,
    bore_d=bore_d,
    hub_d=hub_d,
    hub_h=hub_h,
    BODY_LOBES=BODY_LOBES,
    shaft_l=shaft_l,
    nut_af=nut_af,
    nut_t=nut_t,
    nut_y=nut_y,
    nut_z=nut_z,
    screw_d=screw_d,
    screw_l=screw_l,
    screw_clear=screw_clear,
    backout=backout,
    COUPON=COUPON,
    PART=PART,
    POSE=POSE,
    EMIT=false,
    FACETS=96,
    FOOT_D=FOOT_D, // optional inner-race collar; zero keeps the original cylindrical blank
    FOOT_H=FOOT_H, // collar height before the relieved shoulder
    FOOT_STEP=FOOT_STEP, // radial flat ledge, below the 2 mm print limit
    DRAW_CLR=0.05, // mm radial: a BOUGHT part's seated face is DRAWN this far under nominal so the page
                   // probe does not find face-on-face facets poking through; printed parts keep nominal (2026-09-23)
    CUSTOM=false
) {
$fn = FACETS;
shaft_offset = (bore_d-shaft_d)/2*cos(180/$fn); // tangent to actual polygon faces
flat_y = shaft_d/2-flat_depth-shaft_offset;
screw_z = nut_z-(nut_af-5.5)/sqrt(3); // nut settles on the V flanks
tip_y = flat_y+backout*(1-abs(2*POSE-1));
body_h = max(concat([hub_h],[for(v=BODY_LOBES) v[2]+v[3]]));
assert(FOOT_D==0 || (FOOT_D>bore_d+1.6 && FOOT_STEP<=2 && FOOT_H>0 &&
    FOOT_H+(hub_d-FOOT_D)/2-FOOT_STEP<hub_h));
assert(POSE>=0 && POSE<=1 && bore_d>=shaft_d && flat_depth>0 && flat_depth<shaft_d/2);
assert(hub_d/2-nut_y-nut_t>=0.8 && nut_y-bore_d/2>=0.8);
assert(screw_z-screw_clear/2>=0.8 && hub_h-screw_z-screw_clear/2>=0.8);
assert(flat_y+screw_l>hub_d/2 && nut_z-nut_af/sqrt(3)>=0.8);
assert(hub_d/2-norm([nut_af/2,nut_y+nut_t])>=0.8);
// Each additive lobe must overlap the previous axial body, with distinct end planes.
if(len(BODY_LOBES)>0) for(i=[0:len(BODY_LOBES)-1]) let(v=BODY_LOBES[i],
    prev=i==0 ? [0,0,0,hub_h,hub_d/2] : BODY_LOBES[i-1]) {
    assert(v[2]>prev[2]+eps && v[2]<prev[2]+prev[3]-eps && v[2]+v[3]>prev[2]+prev[3]+eps);
    assert(norm([v[0]-prev[0],v[1]-prev[1]])<v[4]+prev[4]-eps);
    assert(v[4]-norm([v[0],v[1]])-bore_d/2>=0.8);
}
// A clipped circle, not two stacked cutters: one D-shaped prism.
module d_flat_prism(d,h) {
    linear_extrude(height=h) intersection() {
        circle(d=d);
        translate([-d,-d]) square([2*d,d+d/2-flat_depth]);
    }
}
module d_flat_nut_slot(af=nut_af,h=hub_h) {
    // Local extrusion +z becomes +y, local y becomes -z. Roof opens above the blank.
    translate([0,nut_y,nut_z]) rotate([-90,0,0]) linear_extrude(height=nut_t)
        polygon([[-af/2,af/(2*sqrt(3))],[0,af/sqrt(3)],[af/2,af/(2*sqrt(3))],
            [af/2,-h-eps],[-af/2,-h-eps]]);
}
module d_flat_clamp_hub(custom=false,bore_h=body_h) {
    difference() {
        if(custom) children();
        else union() {
            if(FOOT_D==0) cyl(d=hub_d,h=hub_h,anchor=BOTTOM);
            else rotate_extrude() polygon([[0,0],[FOOT_D/2,0],[FOOT_D/2,FOOT_H],
                [FOOT_D/2+FOOT_STEP,FOOT_H],
                [hub_d/2,FOOT_H+(hub_d-FOOT_D)/2-FOOT_STEP],
                [hub_d/2,hub_h],[0,hub_h]]);
            for(v=BODY_LOBES) translate([v[0],v[1],v[2]]) cyl(r=v[4],h=v[3],anchor=BOTTOM);
        }
        down(eps) d_flat_prism(bore_d,bore_h+2*eps);
        d_flat_nut_slot(h=bore_h);
        translate([0,0,screw_z]) rotate([-90,0,0])
            cyl(d=screw_clear,h=hub_d/2+eps,anchor=BOTTOM);
    }
}
module d_flat_shaft() {
    translate([0,-shaft_offset,-2]) d_flat_prism(shaft_d,shaft_l);
}
module d_flat_set_screw(y=flat_y) {
    translate([0,y,screw_z]) rotate([-90,0,0]) union() {
        cyl(d=screw_d,h=screw_l+eps,anchor=BOTTOM);
        up(screw_l) cyl(d=5.7,h=1.65,anchor=BOTTOM);
    }
}
module d_flat_nut() {
    translate([0,nut_y+nut_t-2.4,screw_z]) rotate([-90,0,0]) difference() {
        zrot(30) cyl(d=(5.5-2*DRAW_CLR)/cos(30),h=2.4,$fn=6,anchor=BOTTOM);
        down(eps) cyl(d=screw_d,h=2.4+2*eps,anchor=BOTTOM);
    }
}
module d_flat_coupon() {
    difference() {
        cuboid([54,22,hub_h],anchor=BOTTOM);
        for(i=[0:2]) translate([(i-1)*18,0,0]) {
            down(eps) d_flat_prism(bore_d+[0,-0.1,0.1][i],hub_h+2*eps);
            d_flat_nut_slot(nut_af+[0,-0.1,0.1][i]);
            for(j=[0:i]) translate([(j-i/2)*2.4,-7,hub_h-0.5])
                cyl(d=1.2,h=0.5+eps,anchor=BOTTOM);
        }
    }
}
if(!COUPON) {
if(PART=="hub" || PART=="all") d_flat_clamp_hub(custom=CUSTOM) children();
if(PART=="shaft" || PART=="all") d_flat_shaft();
if(PART=="set-screw" || PART=="all") d_flat_set_screw(tip_y);
if(PART=="nut" || PART=="all") d_flat_nut();
}
if(PART=="coupon" || (COUPON && PART=="all")) d_flat_coupon();
if(EMIT) echo("MANIFEST",(COUPON || PART=="coupon") ? "{\"parts\":[\"coupon\"],\"bear\":[],\"moves\":[],\"stays\":[\"coupon\"],\"print\":{\"coupon\":\"+z\"},\"bought\":[],\"clr\":0.1}" :
    "{\"parts\":[\"hub\",\"shaft\",\"set-screw\",\"nut\"],\"bear\":[[\"hub\",\"shaft\"],[\"shaft\",\"set-screw\"],[\"set-screw\",\"nut\"],[\"nut\",\"hub\"]],\"moves\":[\"set-screw\"],\"stays\":[\"hub\",\"shaft\",\"nut\"],\"print\":{\"hub\":\"+z\"},\"bought\":[\"shaft\",\"set-screw\",\"nut\"],\"clr\":0.1}");
if(EMIT) echo("DERIVED",str("shaft_d=",shaft_d," flat_depth=",flat_depth," across_flat=",shaft_d-flat_depth,
    " bore_d=",bore_d," bore_across_flat=",bore_d-flat_depth," shaft_offset=",shaft_offset,
    " contact_y=",flat_y," screw_tip_y=",tip_y," screw_gap=",tip_y-flat_y,
    " screw_z=",screw_z," nut_pocket_af=",nut_af," body_lobes=",len(BODY_LOBES),
    " fit_verified=0 flat_verified=0 mesh_gate_run=0 coupon_diameters=",[bore_d,bore_d-0.1,bore_d+0.1]));
}
d_flat_hub(EMIT=true, FACETS=$fn);
