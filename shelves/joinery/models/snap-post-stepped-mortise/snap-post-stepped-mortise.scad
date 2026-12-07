// A5-03 Snap Post / Stepped Mortise: two printed PETG parts; dimensions in mm.
// Load: shoulder top carries plate compression; barb undersides catch the pocket step in tension.
// Post cheeks locate shear. No library; plain polygon extrusions and a stepped through-cut.
// Source: web/model.js seed: 10 post, 4 slot, 20 flex, 1.2 barbs, 6 plate, 3 guide.
// MEASURED: nothing. All defaults are source nominal dimensions; CLR is UNVERIFIED.
// Choice: shoulder is 10 x 20 instead of the page's 20 square, keeping the entire post
// on one flat x face for support-free printing; total member length remains 60.
// Print post with -x face down (+x build), slot and arm length in the bed plane;
// plate bottom down (+z build), narrow throat below the open wider pocket.
// Watch elephant foot on fits and arm-root cracks; no strength or fatigue rating.
// POSE demonstrates deliberate squeeze then withdrawal, NOT rigid pull-out under load.
// Release deformation is a piecewise-linear illustration, not a beam/force simulation.
STOCK = 20;          // mm shoulder width in y
MEMBER = 60;         // mm post total length and plate length
WIDTH = 40;          // mm plate breadth
PLATE = 6;           // mm plate thickness
GUIDE = 3;           // mm narrow throat depth
POST = 10;           // mm post square and shoulder x thickness
SLOT = 4;            // mm split between relaxed arms
FLEX = 20;           // mm root to tip
BARB = 1.2;          // mm projection per arm
LEDGE = 0.6;         // mm barb's full-width axial land
SUNK = 0.3;          // mm tip recess below plate top
POCKET_EXTRA = 0.2;  // mm additional pocket relief per face, source seed
CLR = 0.20;          // mm clearance per face, UNVERIFIED; never scales
TRAVEL = 32;         // mm deliberate release withdrawal, source explode distance
PART = "all";        // post | plate | all | none
POSE = 0;            // 0 retained, first 1/4 squeeze in place, then withdraw

module snap_post_stepped_mortise(stock=STOCK, member=MEMBER, width=WIDTH, plate=PLATE,
        guide=GUIDE, post=POST, slot=SLOT, flex=FLEX, barb=BARB, ledge=LEDGE,
        sunk=SUNK, pocket_extra=POCKET_EXTRA, clr=CLR, travel=TRAVEL,
        PART=PART, POSE=POSE, EMIT=false) {
    tip = plate-sunk;
    root = tip-flex;
    bottom = tip-member;
    latch = guide+clr;
    throat = post+2*clr;
    pocket = post+2*(barb+clr+pocket_extra);
    pull = travel*max(0,(POSE-0.25)/0.75);
    squeeze = min(1,POSE/0.25)*barb;
    // Hold squeeze throughout withdrawal; user can release after removal.
    function bent(y,z) = y-sign(y)*squeeze*max(0,min(1,(z-root)/(latch-root)));
    module yz_section(points) translate([-post/2,0,-pull])
        rotate([90,0,90]) linear_extrude(height=post)
            polygon([for (p=points) [bent(p[0],p[1]),p[1]]]);
    assert(POSE>=0 && POSE<=1);
    assert(PART=="post" || PART=="plate" || PART=="all" || PART=="none");
    assert(clr>0 && pocket_extra>=0 && post>slot && slot>2*barb);
    assert(stock>post && root < -clr && bottom<root);
    assert(latch+ledge<tip && guide>0 && guide<plate);
    assert(min(width,member)>pocket+2.4 && travel>tip+clr);
    module post_part() union() {
        // One profile per arm includes the shoulder and barb: no edge-only unions.
        translate([-post/2,-stock/2,bottom-pull]) cube([post,stock,root-bottom+0.01]);
        for (s=[-1,1]) yz_section([for (p=[
            [slot/2,root], [stock/2,root], [stock/2,-clr],
            [post/2,-clr], [post/2,latch], [post/2+barb,latch],
            [post/2+barb,latch+ledge], [post/2,tip], [slot/2,tip]
        ]) [s*p[0],p[1]]]);
    }
    module plate_part() difference() {
        translate([-width/2,-member/2,0]) cube([width,member,plate]);
        translate([-throat/2,-throat/2,-0.01]) cube([throat,throat,plate+0.02]);
        translate([-pocket/2,-pocket/2,guide]) cube([pocket,pocket,plate-guide+0.01]);
    }
    // The common root is not deformed and translates with the two arms.
    if (PART=="post" || PART=="all") post_part();
    if (PART=="plate" || PART=="all") plate_part();
    if (EMIT) echo("MANIFEST",str("{\"parts\":[\"post\",\"plate\"],\"bear\":[[\"post\",\"plate\"]],\"moves\":[\"post\"],\"stays\":[\"plate\"],\"clr\":",clr,",\"print\":{\"post\":\"+x\",\"plate\":\"+z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED",str("throat=",throat," pocket=",pocket," arm=",(post-slot)/2,
        " retaining_overlap=",barb-clr," latch_gap=",clr," shoulder_gap=",clr,
        " pocket_gap=",clr+pocket_extra," tip_recess=",sunk," flex=",flex,
        " squeezed_slot=",slot-2*barb," squeeze_per_arm=",squeeze," withdrawal=",pull,
        " release_start_pose=0.25 travel=",travel," fitted_post=",post," fit_verified=0 force_modelled=0"));
}
snap_post_stepped_mortise(EMIT=true);
