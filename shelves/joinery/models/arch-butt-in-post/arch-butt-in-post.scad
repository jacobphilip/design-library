// A10-61: arch butted inside the purlin post; printable fish-plate splice coupon. mm.
// Load: compression along the arch crosses its square end faces; two bolts in double shear
// transfer alignment forces into the two post planks. Tighten nuts gently: PETG creeps.
// Source: web/model.js and INDEX.md: 2x8 post, 2 in space, 2x6 arch, 36 in post,
// 20 in arch each side, 29 degree crossing, bolts 3.5 in either side of the butt.
// MEASURED: nothing. STOCK=4 is 2 mm/in; STOCK=50.8 restores nominal inch dimensions.
// Chosen: M3x16 coupon hardware (page suggests M3), not the scaled 1 mm half-inch bolts;
// holes enlarged accordingly; arch thickness reduced by CLR on each face, butt gap CLR.
// BOSL2 screw_hole supplies unthreaded bores; bought ISO 4762 bolts / ISO 4032 nuts
// are plain envelopes without threads, drawn DRAW_CLR under on seating faces.
// CNC: one broad-face setup per piece, profile and through holes. No inside corners,
// so DOGBONE has no effect. Use a hole-sized drill if BIT_D exceeds the bore diameter.
// POSE withdraws nuts then bolts for service; printed members stay in their working positions.
// PETG: all four pieces broad face down, layers grow +x; rotate -90 about y in slicer.
// Watch elephant foot at the butt and holes. Fit, bolt torque and strength UNVERIFIED.
STOCK = 4;          // mm nominal 2-inch plank thickness; full size 50.8 mm
CLR = 0.20;         // mm per-face clearance, UNVERIFIED; never scales
BIT_D = 6.35;       // mm router cutter diameter; drill coupon holes separately
DOGBONE = true;     // boolean; no internal corners to relieve in this joint
CROSS = 29;         // degrees arch axis from the post axis
BOLT_D = 3;         // mm chosen M3 coupon bolt nominal diameter
BOLT_L = 16;        // mm chosen ISO 4762 M3x16 under-head length
DRAW_CLR = 0.05;    // mm bought envelopes under nominal on seating faces
PART = "all";       // post_far | post_near | arch_foot | arch_head | bolt_1 | bolt_2 | nut_1 | nut_2 | all | none
POSE = 0;           // fraction 0 assembled; 1 nuts and bolts withdrawn, planks held in place
FACETS = 48;        // count circular facets
include <BOSL2/std.scad>
include <BOSL2/screws.scad>

module arch_butt_in_post(stock=STOCK, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        cross=CROSS, bolt_d=BOLT_D, bolt_l=BOLT_L, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false, facets=FACETS) {
    $fn=facets;
    w=4*stock; h=18*stock; depth=3*stock; len=10*stock; bo=1.75*stock;
    arch_t=stock-2*clr; outer=1.5*stock; eps=0.01;
    axis=[sin(cross),cos(cross)]; normal=[-cos(cross),sin(cross)];
    centre=[w/2,h/2];
    point=function(s,n) centre+s*axis+n*normal;
    bp=[point(-bo,0),point(bo,0)];
    ni=nut_info(str("M",bolt_d));
    si=screw_info(str("M",bolt_d,",",bolt_l),head="socket",drive="hex");
    nut_h=struct_val(ni,"thickness"); af=struct_val(ni,"width");
    head_d=struct_val(si,"head_size"); head_h=struct_val(si,"head_height");
    grip=3*stock;
    nut_pull=(bolt_l+nut_h+stock)*min(1,POSE*2);
    bolt_pull=(bolt_l+stock)*max(0,POSE*2-1);
    edge=min([for(p=bp) min(p[0],w-p[0])])-(bolt_d/2+clr);
    assert(POSE>=0 && POSE<=1 && clr>0 && draw_clr>0);
    assert(arch_t>=1.2 && edge>=1.2,"stock or bolt edge ligament too small");
    assert(bo>clr/2+bolt_d/2+clr && len>bo+bolt_d/2+clr);
    assert(bolt_l>=grip+nut_h+2*draw_clr,"select a longer bolt for this STOCK");
    assert(bit_d>0 && cross>0 && cross<90);

    // Local xy section maps to model yz; local z thickness maps to model +x.
    module slab(x,t) multmatrix([[0,0,1,x],[1,0,0,0],[0,1,0,0],[0,0,0,1]])
        linear_extrude(t) children();
    module holes(x,t,indices) for(i=indices)
        translate([x-eps,bp[i][0],bp[i][1]]) rotate([0,90,0])
            screw_hole(str("M",bolt_d),l=t+2*eps,thread=false,
                hole_oversize=2*clr,anchor=BOTTOM,$slop=0);
    module post(x) difference() {
        slab(x,stock) square([w,h]);
        holes(x,stock,[0,1]);
    }
    module arch(s0,s1,i) difference() {
        slab(-arch_t/2,arch_t)
            polygon([point(s0,-depth/2),point(s1,-depth/2),
                     point(s1,depth/2),point(s0,depth/2)]);
        holes(-arch_t/2,arch_t,[i]);
    }
    module bolt(i) translate([outer+draw_clr+bolt_pull,bp[i][0],bp[i][1]])
        rotate([0,-90,0]) union() {
            cylinder(d=bolt_d-2*draw_clr,h=bolt_l);
            translate([0,0,-head_h]) cylinder(d=head_d-2*draw_clr,h=head_h+eps);
        }
    module nutp(i) translate([-outer-draw_clr-nut_h-nut_pull,bp[i][0],bp[i][1]])
        rotate([0,90,0]) difference() {
            cylinder(d=(af-2*draw_clr)/cos(30),h=nut_h,$fn=6);
            translate([0,0,-eps]) cylinder(d=bolt_d+2*draw_clr,h=nut_h+2*eps);
        }
    if(PART=="post_far" || PART=="all") post(-outer);
    if(PART=="post_near" || PART=="all") post(stock/2);
    if(PART=="arch_foot" || PART=="all") arch(-len,-clr/2,0);
    if(PART=="arch_head" || PART=="all") arch(clr/2,len,1);
    for(i=[0:1]) {
        if(PART==str("bolt_",i+1) || PART=="all") bolt(i);
        if(PART==str("nut_",i+1) || PART=="all") nutp(i);
    }
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"post_far\",\"post_near\",\"arch_foot\",\"arch_head\",\"bolt_1\",\"bolt_2\",\"nut_1\",\"nut_2\"],",
        "\"bear\":[[\"arch_foot\",\"arch_head\"],[\"post_far\",\"arch_foot\"],[\"post_near\",\"arch_head\"],[\"bolt_1\",\"arch_foot\"],[\"bolt_2\",\"arch_head\"],[\"bolt_1\",\"post_near\"],[\"nut_1\",\"post_far\"]],",
        "\"moves\":[\"bolt_1\",\"bolt_2\",\"nut_1\",\"nut_2\"],\"stays\":[\"post_far\",\"post_near\",\"arch_foot\",\"arch_head\"],",
        "\"print\":{\"post_far\":\"+x\",\"post_near\":\"+x\",\"arch_foot\":\"+x\",\"arch_head\":\"+x\"},",
        "\"bought\":[\"bolt_1\",\"bolt_2\",\"nut_1\",\"nut_2\"],\"clr\":",clr,"}"));
    if(EMIT) echo("DERIVED",str("scale_mm_per_in=",stock/2," post=",stock,"x",w,"x",h,
        " arch_thickness=",arch_t," arch_width=",depth," arch_length=",len-clr/2,
        " butt_gap=",clr," cheek_gap=",clr," hole_d=",bolt_d+2*clr,
        " bolt_spacing=",2*bo," centreline_overlap=",w/sin(cross)," hole_edge_ligament=",edge,
        " grip=",grip," bolt_protrusion=",bolt_l-grip-nut_h-2*draw_clr,
        " hardware=ISO 4762 M",bolt_d,"x",bolt_l," + ISO 4032 M",bolt_d,
        " drill_required=",bit_d>bolt_d+2*clr," dogbones_required=0 fit_verified=0"));
    if(EMIT) echo("CNC",str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
arch_butt_in_post(EMIT=true);
