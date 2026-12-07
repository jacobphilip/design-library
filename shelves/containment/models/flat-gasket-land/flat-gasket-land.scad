// C2-09 Flat gasket and compression limiter: full working two-bolt coupon.
// Load: screw heads push lid -Z onto sheet gasket / raised land and steel sleeve stops;
// nuts react on the body's -Z ear faces. The continuous annular land carries the seal.
// Source: web/model.js bore24, OD40, height12, land1/width6, lid2, pitch46,
// sheet2 at trial 20% compression, sleeve OD6/ID3.4. MEASURED: nothing.
// Chosen: full-height annular flange and radius5 ears (no floating flange), .8 sleeve
// locating recesses, ISO 4762 M3x20 through screws and ISO 4032 M3 nuts, no printed threads.
// Sleeve length3.4 includes recess; have steel tube cut square to this trial length.
// BOSL2 screw_hole owns screw clearances; hardware is plain unthreaded envelopes.
// DRAW_CLR shrinks bought seating faces for display only; actual hardware seats in contact.
// POSE 0 clamped; 1 lid/screws lifted12 and sheet relaxed. Undo nuts before lifting.
// PETG: body bottom down (+z), lid sealing face down (+z); no supports. Inspect land flatness,
// seams, scratches and lid bow between bolts. Gasket supplier squeeze and leak rating unknown.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
BORE = 24;          // mm wet bore diameter
OD = 40;            // mm flange outside diameter
HEIGHT = 12;        // mm land top from body bottom
LAND = 1;           // mm raised land height
LAND_W = 6;         // mm radial land width
WALL = 1.8;         // mm page's bore wall, sets gasket centre radius
LID = 2;            // mm lid thickness
PITCH = 46;         // mm opposing screw centre distance
EAR_R = 5;          // mm chosen bolt ear radius
SHEET = 2;          // mm free gasket thickness
GASKET_W = 4;       // mm free gasket radial width
SQUEEZE = 0.20;     // fraction trial compression, UNVERIFIED supplier value
SLEEVE_OD = 6;      // mm steel compression limiter outside diameter
SLEEVE_ID = 3.4;    // mm steel compression limiter inside diameter
RECESS = 0.8;       // mm chosen sleeve locating pocket depth
SCREW_L = 20;       // mm chosen ISO 4762 M3 under-head length
NUT_H = 2.4;        // mm ISO 4032 M3 nut nominal thickness
NUT_AF = 5.5;       // mm ISO 4032 M3 across flats
LIFT = 12;          // mm lid withdrawal at POSE 1
CLR = 0.20;        // mm per face sleeve pocket clearance, UNVERIFIED
DRAW_CLR = 0.05;    // mm bought envelope seating face reduction
PART = "all";      // body | lid | gasket | sleeve_a/b | screw_a/b | nut_a/b | all | none
POSE = 0;          // fraction: 0 clamped, 1 opened and gasket relaxed
$fn = 48;          // facets

module flat_gasket_land(bore=BORE, od=OD, height=HEIGHT, land=LAND, land_w=LAND_W,
        wall=WALL, lid=LID, pitch=PITCH, ear_r=EAR_R, sheet=SHEET, gasket_w=GASKET_W,
        squeeze=SQUEEZE, sleeve_od=SLEEVE_OD, sleeve_id=SLEEVE_ID, recess=RECESS,
        screw_l=SCREW_L, nut_h=NUT_H, nut_af=NUT_AF, lift=LIFT, clr=CLR,
        draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    $fn=FACETS;
    base=height-land;
    rc=(bore/2+wall+od/2)/2;
    closed=sheet*(1-squeeze);
    gasket_h=closed+(sheet-closed)*POSE;
    gasket_width=gasket_w*sheet/gasket_h;
    sleeve_l=land+closed+recess;
    lid_z=height+closed+lift*POSE;
    assert(POSE>=0 && POSE<=1);
    assert(clr>0 && draw_clr>0 && closed>2*draw_clr);
    assert(recess>0 && recess<base && sleeve_id>3);
    assert(rc-land_w/2>bore/2 && rc+land_w/2<od/2);
    assert(gasket_w/(1-squeeze)<=land_w, "compressed gasket overhangs land");
    assert(ear_r>sleeve_od/2+clr+1.2 && pitch/2-ear_r<od/2);
    assert(screw_l>height+closed+lid+nut_h, "screw cannot reach through nut");
    assert(lift>=sheet-closed, "opening intersects relaxed gasket");
    module ring(ro,ri,h) difference() {
        cylinder(r=ro,h=h);
        translate([0,0,-0.01]) cylinder(r=ri,h=h+0.02);
    }
    module outline(h) union() {
        cylinder(d=od,h=h);
        for (s=[-1,1]) hull() {
            translate([s*pitch/2,0,0]) cylinder(r=ear_r,h=h);
            translate([s*(od/2-ear_r),0,0]) cylinder(r=ear_r,h=h);
        }
    }
    module screw_bores(h) for (s=[-1,1]) translate([s*pitch/2,0,-0.01])
        screw_hole("M3",l=h+0.02,anchor=BOTTOM,$slop=0.025); // 3.4 mm bore
    module body() difference() {
        union() {
            difference() {
                outline(base);
                translate([0,0,-0.01]) cylinder(d=bore,h=base+0.02);
            }
            translate([0,0,base-0.01]) ring(rc+land_w/2,rc-land_w/2,land+0.01);
        }
        screw_bores(base);
        for (s=[-1,1]) translate([s*pitch/2,0,base-recess])
            cylinder(d=sleeve_od+2*clr,h=recess+0.01);
    }
    module lidp() translate([0,0,lid_z]) difference() {
        outline(lid);
        screw_bores(lid);
    }
    if (PART=="body" || PART=="all") body();
    if (PART=="lid" || PART=="all") lidp();
    if (PART=="gasket" || PART=="all") translate([0,0,height+draw_clr])
        ring(rc+gasket_width/2-draw_clr,rc-gasket_width/2+draw_clr,gasket_h-2*draw_clr);
    for (i=[0:1]) let(s=i==0?-1:1, tag=i==0?"a":"b") {
        if (PART==str("sleeve_",tag) || PART=="all")
            translate([s*pitch/2,0,base-recess+draw_clr])
                ring(sleeve_od/2-draw_clr,sleeve_id/2+draw_clr,sleeve_l-2*draw_clr);
        // ISO 4762 M3x20: nominal head diameter5.5, head height3, plain shank envelope.
        if (PART==str("screw_",tag) || PART=="all")
            translate([s*pitch/2,0,lid_z+lid+draw_clr]) union() {
                cylinder(d=5.5-2*draw_clr,h=3-draw_clr);
                translate([0,0,-screw_l]) cylinder(d=3-2*draw_clr,h=screw_l+0.01);
            }
        // ISO 4032 M3 bought nuts stay below accessible body ears; no captive pocket.
        if (PART==str("nut_",tag) || PART=="all")
            translate([s*pitch/2,0,-nut_h-draw_clr]) difference() {
                cylinder(d=(nut_af-2*draw_clr)/cos(30),h=nut_h,$fn=6);
                translate([0,0,-0.01]) cylinder(d=3+2*draw_clr,h=nut_h+0.02);
            }
    }
    if (EMIT) echo("MANIFEST",str("{\"parts\":[\"body\",\"lid\",\"gasket\",\"sleeve_a\",\"sleeve_b\",\"screw_a\",\"screw_b\",\"nut_a\",\"nut_b\"],\"bear\":[[\"body\",\"gasket\"],[\"lid\",\"gasket\"],[\"body\",\"sleeve_a\"],[\"body\",\"sleeve_b\"],[\"lid\",\"sleeve_a\"],[\"lid\",\"sleeve_b\"],[\"lid\",\"screw_a\"],[\"lid\",\"screw_b\"],[\"body\",\"nut_a\"],[\"body\",\"nut_b\"]],\"moves\":[\"lid\",\"gasket\",\"screw_a\",\"screw_b\"],\"stays\":[\"body\",\"sleeve_a\",\"sleeve_b\",\"nut_a\",\"nut_b\"],\"clr\":",clr,",\"print\":{\"body\":\"+z\",\"lid\":\"+z\"},\"bought\":[\"gasket\",\"sleeve_a\",\"sleeve_b\",\"screw_a\",\"screw_b\",\"nut_a\",\"nut_b\"]}"));
    if (EMIT) echo("DERIVED",str("bore=",bore," footprint=",pitch+2*ear_r,"x",od,
        " gasket_ID_closed=",2*rc-gasket_w/(1-squeeze)," gasket_OD_closed=",2*rc+gasket_w/(1-squeeze),
        " compressed_sheet=",closed," squeeze_percent=",100*squeeze," sleeve_length=",sleeve_l,
        " sleeve_pocket_d=",sleeve_od+2*clr," land_edge_margin=",(land_w-gasket_w/(1-squeeze))/2,
        " screw=M3x",screw_l," nut=ISO4032_M3 sleeve=steel_tube_OD",sleeve_od,"_ID",sleeve_id,
        " lid_travel=",lift*POSE," gasket_h=",gasket_h," fit_verified=0 pressure_verified=0"));
}
flat_gasket_land(EMIT=true,FACETS=$fn);
