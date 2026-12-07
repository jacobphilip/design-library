// A6-16 Soffit tenon: unhoused joist, blind girder mortise, removable square peg.
// Load -z: tenon soffit bears on mortise floor; no lower shoulder exists. Peg retains x.
// Source: web/model.js and INDEX A6-16; timber and peg proportions follow that page.
// MEASURED: nothing. CLR is UNVERIFIED; no strength or interference-fit claim.
// Choice: STOCK=20 coupon. 1/8 in bit: a 1/4 in bit's bones would leave 0.42 mm of the 9.4 mortise floor.
// Choice: blind peg bore stops 0.16*STOCK above soffit; peg nose CLR above its bottom.
// The page's box bores become square peg bores (3.6), drilled and chiselled square, not routed: no dogbones.
// CNC setup 1: girder -x face mortise; joist +x end held upright, shoulder/cheek cuts.
// Then both +z faces: aligned blind peg bores drilled and squared; peg ripped from square stock.
// No library: cubes and cylinders. DOGBONE=false is the square hand-cut version.
// PETG: girder +x face down (growth -x), mortise up; joist soffit down (+z).
// Peg lies lengthwise, -y face down (+y). Reorient and drop each selected part to bed.
// Watch peg-bore bridges, elephant foot and tenon root layers; slice before printing.
// POSE reverses assembly: peg lifts fully clear, then joist withdraws along -x.
STOCK = 20; // mm joist thickness; full-size 2x4 thickness is 38.1 mm
BIT_D = 3.175; // mm router cutter diameter (1/8 in; see header), absolute and unscaled
DOGBONE = true; // bool CNC reliefs; false for hand-cut square corners
CLR = 0.20; // mm per mating face, UNVERIFIED; never scales
PART = "all"; // girder | joist | peg | all | none
POSE = 0; // fraction 0 assembled, 1 withdrawn

module soffit_tenon(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR,
                    PART=PART, POSE=POSE, EMIT=false) {
    gw=1.8*stock; gy=1.8*stock; gh=3.15*stock;
    jl=3*stock; jh=2.33*stock; jb=0.4*stock; jt=jb+jh;
    tw=0.45*stock; th=0.4*jh; tl=0.7*stock;
    shoulder=-clr; tip=shoulder+tl; mx1=tip+clr;
    mz0=jb-clr; mz1=jb+th+clr;
    peg=0.16*stock; bore=peg+2*clr; px=tip/2;
    bore_bottom=jb+0.16*stock; nose=bore_bottom+clr;
    peg_top=gh+0.35*stock; peg_l=peg_top-nose;
    lift=gh+clr-nose; pull=tip+stock;
    peg_move=lift*min(1,POSE*2);
    joist_move=pull*max(0,POSE*2-1);
    eps=0.01;
    assert(stock>0 && clr>0 && bit_d>0);
    assert(POSE>=0 && POSE<=1);
    assert(PART=="all" || PART=="none" || PART=="girder" || PART=="joist" || PART=="peg");
    assert(!dogbone || tw+2*clr>=bit_d, "the bit does not fit the mortise");
    assert(bore_bottom<jb+th && bore_bottom>jb);
    assert(tw>bore && px-bore/2>0 && px+bore/2<tip);
    // Rectangular pocket along local +z: circle centre stays inside cut-away.
    // Radius minus 0.05 on bisector gives 0.05 mm relief beyond each corner.
    module pocket(w,h,depth,bones=true) {
        translate([-w/2,-h/2,0]) cube([w,h,depth]);
        if (dogbone && bones) {
            r=bit_d/2; inset=(r-0.05)/sqrt(2);
            for (a=[-1,1], b=[-1,1])
                translate([a*(w/2-inset),b*(h/2-inset),0])
                    cylinder(r=r,h=depth,$fn=48);
        }
    }
    module peg_bore(top) translate([px,0,bore_bottom])
        pocket(bore,bore,top-bore_bottom+eps,false);
    module girder() difference() {
        translate([0,-gy,0]) cube([gw,2*gy,gh]);
        // Local pocket axes map to y,z; depth maps to x, entering from -x.
        translate([-eps,0,(mz0+mz1)/2]) rotate([90,0,90])
            pocket(tw+2*clr,mz1-mz0,mx1+eps);
        peg_bore(gh);
    }
    module joist() difference() {
        union() {
            translate([-jl,-stock/2,jb]) cube([jl+shoulder,stock,jh]);
            // Positive overlap at root makes the tenon and body one solid.
            translate([shoulder-eps,-tw/2,jb]) cube([tl+eps,tw,th]);
        }
        peg_bore(jt);
    }
    if (PART=="girder" || PART=="all") girder();
    if (PART=="joist" || PART=="all") translate([-joist_move,0,0]) joist();
    if (PART=="peg" || PART=="all")
        translate([px-peg/2,-peg/2,nose+peg_move]) cube([peg,peg,peg_l]);
    if (EMIT) echo("MANIFEST",str("{\"parts\":[\"girder\",\"joist\",\"peg\"],\"bear\":[[\"girder\",\"joist\"],[\"joist\",\"peg\"]],\"moves\":[\"peg\",\"joist\"],\"stays\":[\"girder\",\"joist\"],\"motion_windows\":{\"joist_moves\":[0.5,1],\"joist_stays\":[[0,0.5]]},\"clr\":",clr,",\"print\":{\"girder\":\"-x\",\"joist\":\"+z\",\"peg\":\"+y\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED",str("stock=",stock," tenon_w_h_l=",[tw,th,tl],
        " mortise_w_h_depth=",[tw+2*clr,mz1-mz0,mx1]," floor=",mz0,
        " wood_above=",gh-mz1," back_wall=",gw-mx1," lower_shoulder=0",
        " peg_side_length=",[peg,peg_l]," bore=",bore," soffit_below_bore=",bore_bottom-jb,
        " floor_gap=",clr," peg_bottom_gap=",clr," peg_lift=",lift," joist_travel=",pull,
        " peg_offset=",peg_move," joist_offset=",joist_move," fit_verified=0"));
    if (EMIT) echo("CNC",str("{\"setups\":2,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
soffit_tenon(EMIT=true);
