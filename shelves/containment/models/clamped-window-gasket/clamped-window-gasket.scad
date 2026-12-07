// C4-06 clamped window gasket: complete circular coupon, not the teaching cutaway.
// Load -Z: frame underside -> clear disc -> sheet gasket -> groove floor at z=3.6.
// Integral frame skirt bottoms on body flange; four bolts/nuts close the load loop.
// Source web/model.js: bore R12, wall 1.8, groove 5 x 2.4, body 6, pane 2.5,
// frame 2, sheet 3 x 3 radial, lift 7; compressed sheet width follows constant area.
// MEASURED: nothing. All source dimensions are trial choices; CLR UNVERIFIED.
// Chosen here: four R5 ears at R26, ISO 4762 M3x16 bolts, ISO 4032 M3 nuts.
// Wraps BOSL2 screw_hole() for clearance bores; hardware is plain unthreaded envelopes.
// Bought pane: cut clear sheet disc D37.2 x 2.5; gasket: cut 3 mm sheet ID29.6 OD35.6.
// No material/pressure rating inferred. Sheet hardness, torque, pane strength unverified.
// Nominal limiter fixes 20% squeeze; display lifts frame CLR and shrinks bought seats
// DRAW_CLR so contact envelopes do not overlap. Do not add those display gaps to hardware.
// POSE 0 closed; 1 lifted/released (screws removed before lifting, not a tightening model).
// PETG: body base down (+z); frame top face down (-z), skirt and ears grow upwards.
// Inspect sealing-face flatness/seams, finish lands, deburr pane, tighten evenly; leak test.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
BORE_R = 12;        // mm viewing bore radius
WALL = 1.8;         // mm radial wall and base flange thickness
GROOVE_W = 5;       // mm radial gasket groove width
DEPTH = 2.4;        // mm compressed gasket height
SHEET = 3;          // mm uncompressed sheet thickness
BAND = 3;           // mm uncompressed gasket radial width
BODY_H = 6;         // mm body top
PANE_T = 2.5;       // mm bought clear disc thickness
FRAME_T = 2;        // mm frame face thickness
EAR_R = 5;          // mm chosen bolt ear radius
BOLT_R = 26;        // mm chosen bolt circle radius
BOLT_L = 16;        // mm chosen ISO 4762 M3 under-head length
LIFT = 7;           // mm release travel
CLR = 0.20;         // mm per face, UNVERIFIED
DRAW_CLR = 0.05;    // mm bought envelope seat reduction
PART = "all";       // body | frame | window | gasket | screw_0..3 | nut_0..3 | all | none
POSE = 0;           // fraction: 0 compressed, 1 open; hardware release then lift
$fn = 64;           // count circular facets

module clamped_window_gasket(bore_r=BORE_R, wall=WALL, groove_w=GROOVE_W, depth=DEPTH,
        sheet=SHEET, band=BAND, body_h=BODY_H, pane_t=PANE_T, frame_t=FRAME_T,
        ear_r=EAR_R, bolt_r=BOLT_R, bolt_l=BOLT_L, lift=LIFT, clr=CLR,
        draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn=FACETS;
    eps=0.01;
    gi=bore_r+wall;
    go=gi+groove_w;
    outer=go+wall;
    foot=outer+2*wall;
    floor_z=body_h-depth;
    rc=(gi+go)/2;
    pane_r=go-clr;
    frame_z=body_h+pane_t;
    release=min(1,POSE/0.25);
    opening=max(0,(POSE-0.25)/0.75);
    travel=lift*opening;
    gh=depth+(sheet-depth)*opening;
    gw=band*sheet/gh;
    dz=travel+gh-depth;
    screw_up=(bolt_l+frame_t+3)*release;
    scr=screw_info("M3,16",head="socket",drive="hex");
    nut=nut_info("M3");
    hd=struct_val(scr,"head_size");
    hh=struct_val(scr,"head_height");
    af=struct_val(nut,"width");
    nh=struct_val(nut,"thickness");
    assert(POSE>=0 && POSE<=1);
    assert(clr>=2*draw_clr && draw_clr>0);
    assert(depth<sheet && depth>2*draw_clr && floor_z>=wall);
    assert(gw+2*draw_clr<groove_w, "sheet overfills groove");
    assert(bolt_r-ear_r<foot && bolt_r-ear_r>outer+clr, "ears must join rim and clear body wall");
    assert(ear_r>hd/2+clr && ear_r>af/sqrt(3)+clr);
    assert(bolt_l>frame_z+frame_t+clr+nh, "bolt must pass nut");
    assert(2*(bolt_r+ear_r)<120 && frame_z+frame_t<256);

    module ring(ro,ri,h,z) translate([0,0,z]) difference() {
        cylinder(r=ro,h=h);
        translate([0,0,-eps]) cylinder(r=ri,h=h+2*eps);
    }
    module at_bolt(i) rotate([0,0,90*i]) translate([bolt_r,0,0]) children();
    module holes(z,h) for(i=[0:3]) at_bolt(i) translate([0,0,z-eps])
        screw_hole("M3",l=h+2*eps,anchor=BOTTOM,$slop=0);
    module body() difference() {
        union() {
            ring(foot,bore_r,wall,0);
            ring(outer,bore_r,body_h,0);
            for(i=[0:3]) at_bolt(i) cylinder(r=ear_r,h=wall);
        }
        ring(go,gi,depth+eps,floor_z);
        holes(0,wall);
    }
    module frame() translate([0,0,clr+dz]) difference() {
        union() {
            ring(foot,bore_r-wall,frame_t,frame_z);
            // Overlap skirt into the face, never an edge-only union.
            ring(foot,outer+clr,frame_z-wall+eps,wall);
            for(i=[0:3]) at_bolt(i) translate([0,0,wall])
                cylinder(r=ear_r,h=frame_z+frame_t-wall);
        }
        holes(wall,frame_z+frame_t-wall);
    }
    module window() translate([0,0,floor_z+gh+travel+draw_clr])
        cylinder(r=pane_r-draw_clr,h=pane_t-2*draw_clr);
    module gasket() ring(rc+gw/2-draw_clr,rc-gw/2+draw_clr,
        gh-2*draw_clr,floor_z+draw_clr);
    module screw(i) at_bolt(i) translate([0,0,frame_z+frame_t+clr+draw_clr+screw_up]) union() {
        cylinder(d=hd-2*draw_clr,h=hh-draw_clr);
        translate([0,0,-bolt_l]) cylinder(d=3-2*draw_clr,h=bolt_l+eps);
    }
    module nutp(i) at_bolt(i) translate([0,0,-nh-draw_clr]) difference() {
        cylinder(d=(af-2*draw_clr)/cos(30),h=nh,$fn=6);
        translate([0,0,-eps]) cylinder(d=3+2*draw_clr,h=nh+2*eps);
    }
    if(PART=="body" || PART=="all") body();
    if(PART=="frame" || PART=="all") frame();
    if(PART=="window" || PART=="all") window();
    if(PART=="gasket" || PART=="all") gasket();
    for(i=[0:3]) {
        if(PART==str("screw_",i) || PART=="all") screw(i);
        if(PART==str("nut_",i) || PART=="all") nutp(i);
    }
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"body\",\"frame\",\"window\",\"gasket\",\"screw_0\",\"screw_1\",\"screw_2\",\"screw_3\",\"nut_0\",\"nut_1\",\"nut_2\",\"nut_3\"],\"bear\":[[\"body\",\"frame\"],[\"body\",\"gasket\"],[\"gasket\",\"window\"],[\"window\",\"frame\"],[\"screw_0\",\"frame\"],[\"screw_1\",\"frame\"],[\"screw_2\",\"frame\"],[\"screw_3\",\"frame\"],[\"nut_0\",\"body\"],[\"nut_1\",\"body\"],[\"nut_2\",\"body\"],[\"nut_3\",\"body\"]],\"moves\":[\"frame\",\"window\",\"gasket\",\"screw_0\",\"screw_1\",\"screw_2\",\"screw_3\"],\"stays\":[\"body\",\"nut_0\",\"nut_1\",\"nut_2\",\"nut_3\"],\"clr\":",clr,",\"print\":{\"body\":\"+z\",\"frame\":\"-z\"},\"bought\":[\"window\",\"gasket\",\"screw_0\",\"screw_1\",\"screw_2\",\"screw_3\",\"nut_0\",\"nut_1\",\"nut_2\",\"nut_3\"]}"));
    if(EMIT) echo("DERIVED",str("bore_d=",2*bore_r," overall_xy=",2*(bolt_r+ear_r),
        " pane_d=",2*pane_r," pane_t=",pane_t," gasket_cut_id=",2*rc-band,
        " gasket_cut_od=",2*rc+band," gasket_sheet=",sheet," compressed_height=",depth,
        " squeeze_percent=",100*(1-depth/sheet)," gland_fill_percent=",100*band*sheet/(groove_w*depth),
        " gasket_width_at_pose=",gw," groove_floor_z=",floor_z," nominal_stop_z=",wall,
        " nominal_frame_seat_z=",frame_z," displayed_frame_gap=",clr," bolt_circle_d=",2*bolt_r,
        " bolts=4x_ISO4762_M3x",bolt_l," nuts=4x_ISO4032_M3 clearance_bore_d=3.3",
        " lift=",travel," screw_withdrawal=",screw_up," fit_verified=0 pressure_verified=0"));
}
clamped_window_gasket(EMIT=true,FACETS=$fn);
