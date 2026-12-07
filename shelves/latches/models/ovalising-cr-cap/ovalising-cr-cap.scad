// L2-18 Ovalising CR cap: full neck/bead and closed shell with two integral lugs and pads.
// Load +Z: lug upper lands -> bead flat underside -> neck; neck stays fixed.
// Source: web/model.js proportions; MEASURED: nothing. No library required.
// CHOSEN: lug depth 1.5 (page control minimum), squeeze 0.75 rather than 2.5 mm:
// the full hoop must remain outside the continuous bead at +/-Y, unlike the section drawing.
// CHOSEN: bead upper chamfer 2 mm (45 degrees), lug upper outer ramps 45 degrees, and 0.7 mm bearing
// lands (ramp 0.28 normal off the bead corner) for support-free inverted printing. Others follow the page.
// PETG: both parts upside down (-z), neck rim / cap closed top on bed, separately.
// Watch elephant foot at the neck mouth, lug lands and hoop flex; CLR is UNVERIFIED.
// POSE draws an oval, not elastic analysis: squeeze +/-Y then lift, no thread or turn.
// Full cap roof may stiffen the hoop; squeeze force, fatigue and retention require trials.
// This is a mechanism coupon, not a seal or a validated child-resistant closure.
RI = 15;             // mm shell inside radius
WALL = 2;            // mm hoop wall
NECK_IN = 10;        // mm neck bore radius
NECK_R = 12;         // mm neck outside radius
BEAD_R = 14;         // mm bead outside radius
BEAD_Z0 = 9;         // mm flat bead underside
BEAD_Z1 = 11.5;      // mm bead top
CHAMFER = 2;         // mm bead top lead-in height, chosen 45 degree ramp
NECK_H = 16;         // mm neck height
SKIRT_Z = 4;         // mm cap open rim elevation
TOP_Z = 17;          // mm cap roof underside
TOP_T = 2;           // mm cap roof thickness
LUG_D = 1.5;         // mm radial lug depth, chosen from page control range
LUG_T = 3;           // mm lug axial thickness
LUG_W = 6;           // mm lug tangential width
LAND = 0.7;          // mm flat bearing land radial width, chosen: keeps the ramp >= CLR off the bead corner
PAD_W = 10;          // mm pad width
PAD_H = 1.2;         // mm pad radial projection
PAD_Z0 = 7;          // mm pad bottom
PAD_Z1 = 14;         // mm pad top
SQUEEZE = 0.75;      // mm inward travel per thumb, chosen to avoid bead collision
SQUEEZE_END = 0.6;   // fraction of stroke at full squeeze
LIFT = 8;            // mm withdrawal after release
CLR = 0.20;          // mm per face, UNVERIFIED
FACETS = 96;         // count, circle tessellation
PART = "all";        // neck | cap | all | none
POSE = 0;            // fraction 0 held, 0.6 squeezed, 1 lifted

module ovalising_cr_cap(ri=RI, wall=WALL, neck_in=NECK_IN, neck_r=NECK_R,
    bead_r=BEAD_R, bead_z0=BEAD_Z0, bead_z1=BEAD_Z1, chamfer=CHAMFER,
    neck_h=NECK_H, skirt_z=SKIRT_Z, top_z=TOP_Z, top_t=TOP_T,
    lug_d=LUG_D, lug_t=LUG_T, lug_w=LUG_W, land=LAND,
    pad_w=PAD_W, pad_h=PAD_H, pad_z0=PAD_Z0, pad_z1=PAD_Z1,
    squeeze=SQUEEZE, squeeze_end=SQUEEZE_END, lift=LIFT, clr=CLR,
    facets=FACETS, PART=PART, POSE=POSE, EMIT=false) {
    ov = squeeze * min(1, POSE/squeeze_end);
    dz = lift * max(0, (POSE-squeeze_end)/(1-squeeze_end));
    a = ri+ov;
    b = ri-ov;
    face = ri-lug_d+ov;
    lug_top = bead_z0-clr;
    lug_bottom = lug_top-lug_t;
    overlap = bead_r-(ri-lug_d);
    eps = 0.02;
    assert(POSE>=0 && POSE<=1 && squeeze_end>0 && squeeze_end<1);
    assert(PART=="neck" || PART=="cap" || PART=="all" || PART=="none");
    assert(clr>0 && neck_in>0 && neck_in<neck_r && wall>0);
    assert(overlap>0 && squeeze>=overlap+clr, "lugs do not release");
    assert(ri-squeeze>=bead_r+clr, "squeezed hoop hits bead");
    assert(ri-lug_d>=neck_r+clr, "lug hits neck");
    assert(chamfer>=bead_r-neck_r && bead_z1-chamfer>bead_z0);
    assert(lug_bottom>skirt_z && land>0 && land<lug_d);
    assert(top_z>=neck_h+clr && pad_z1<top_z && pad_z0>skirt_z);
    assert(lug_bottom+lift>bead_z1+clr);
    assert((face+land-lug_top) - (bead_r-bead_z0) >= clr*sqrt(2), "the lug ramp passes under CLR from the bead corner");

    module ellipse(rx, ry) scale([rx,ry]) circle(r=1,$fn=facets);
    module neck() difference() {
        union() {
            cylinder(r=neck_r,h=neck_h,$fn=facets);
            translate([0,0,bead_z0]) cylinder(r=bead_r,h=bead_z1-chamfer-bead_z0,$fn=facets);
            translate([0,0,bead_z1-chamfer]) cylinder(r1=bead_r,r2=neck_r,h=chamfer,$fn=facets);
        }
        translate([0,0,-eps]) cylinder(r=neck_in,h=neck_h+2*eps,$fn=facets);
    }
    module cap() translate([0,0,dz]) union() {
        difference() {
            translate([0,0,skirt_z]) linear_extrude(top_z+top_t-skirt_z) ellipse(a+wall,b+wall);
            translate([0,0,skirt_z-eps]) linear_extrude(top_z-skirt_z+eps) ellipse(a,b);
        }
        // Ramps grow from the wall when printed roof-down. Inner lands carry pull load.
        for (sgn=[-1,1]) scale([sgn,1,1])
            translate([0,lug_w/2,0]) rotate([90,0,0]) linear_extrude(lug_w)
                polygon([[face,lug_bottom],[a+wall/2,lug_bottom],
                    [a+wall/2,lug_top+lug_d-land+wall/2],
                    [face+land,lug_top],[face,lug_top]]);
        // Clip pads to the curved outer wall so their full width is integral.
        for (sgn=[-1,1]) scale([1,sgn,1]) intersection() {
            translate([-pad_w/2,0,pad_z0]) cube([pad_w,b+wall+pad_h,pad_z1-pad_z0]);
            translate([0,0,pad_z0]) linear_extrude(pad_z1-pad_z0) difference() {
                ellipse(a+wall+pad_h,b+wall+pad_h);
                ellipse(a+wall/2,b+wall/2);
            }
        }
    }
    if (PART=="neck" || PART=="all") neck();
    if (PART=="cap" || PART=="all") cap();
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"neck\",\"cap\"],\"bear\":[[\"neck\",\"cap\"]],\"moves\":[\"cap\"],\"stays\":[\"neck\"],\"clr\":",clr,",\"print\":{\"neck\":\"-z\",\"cap\":\"-z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED",str("neck_OD=",2*neck_r," bead_OD=",2*bead_r,
        " cap_OD=",2*(ri+wall)," cap_height=",top_z+top_t-skirt_z,
        " seated_overlap=",overlap," axial_gap=",clr," lug_neck_gap=",ri-lug_d-neck_r,
        " minimum_squeezed_bead_gap=",ri-squeeze-bead_r," release_margin=",squeeze-overlap,
        " inner_axes=",2*a,"x",2*b," radial_engagement=",bead_r-face,
        " ramp_to_bead_corner=",((face+land-lug_top)-(bead_r-bead_z0))/sqrt(2),
        " squeeze=",ov," lift=",dz," fit_verified=0 force_modelled=0"));
}
ovalising_cr_cap(EMIT=true);
