// A6-79: cog mortised through the rim, pinned behind. Units mm; no library needed.
// Tangential +/-x load: shank cheeks into mortise walls; -z: head shoulders onto rim face.
// Extraction +z: tail bore into pin, pin onto rim back. This is a fit coupon, not a rated gear.
// MEASURED: nothing. Proportions from web/model.js and INDEX.md; head size and pin are ESTIMATED there.
// Chosen STOCK=60 (6-in rim at 10 mm/in) lets the 6.35-mm router cut the pin bore; full size STOCK=152.4.
// Rim coupon is the page's rectangular 9 x 10 in window, not a complete curved wheel segment.
// CNC 1: rim front up, through mortise. CNC 2: cog +y up, outline/bevels and half shank rebate.
// CNC 3: cog -y up, remaining shank rebate. CNC 4: cog x-face up, tail bore; pin is round stock.
// Mortise dogbones are cutter circles centred inside the cut, 0.05 mm beyond each corner.
// PETG: rim back face down (+z); cog head tip down (-z), taper grows safely, bore bridges its diameter.
// Pin end down (+x); use a brim for the slender pin. Watch bore sag, elephant foot and shoulder fit.
// CLR is UNVERIFIED; no strength, wear, or friction-retention test has been performed.
// POSE withdraws only the pin along +x; cog remains seated, showing the retained joint's load position.
STOCK = 60; // mm rim thickness; 152.4 mm full size, all proportions follow this
BIT_D = 6.35; // mm router cutter diameter
DOGBONE = true; // bool; false for square hand-cut mortise
CLR = 0.20; // mm per face, UNVERIFIED; never scales
PART = "all"; // rim | cog | pin | all | none
POSE = 0; // fraction 0..1; 0 assembled, 1 pin withdrawn
FACETS = 48; // count; circular bore and pin tessellation

module mortised_cog(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR,
                    PART=PART, POSE=POSE, facets=FACETS, EMIT=false) {
    k=stock/6;
    sx=2*k; sy=3*k; hx=2.5*k; hy=4*k; hp=3*k; tip=1.5*k;
    tail=2.5*k; pd=0.75*k; pl=2*sx+2*clr;
    rx=9*k; ry=10*k; mx=sx+2*clr; my=sy+2*clr;
    pz=-stock-clr-pd/2;
    bore=pd+2*clr;
    travel=pl/2+sx/2+2*clr;
    r=bit_d/2; inset=(r-0.05)/sqrt(2);
    eps=0.01;
    assert(stock>0 && clr>0 && bit_d>0.1 && facets>=16);
    assert(POSE>=0 && POSE<=1);
    assert(PART=="all" || PART=="none" || PART=="rim" || PART=="cog" || PART=="pin");
    assert(!dogbone || (2*inset<min(mx,my) && bit_d<=bore), "Cutter too large for mortise or pin bore");
    assert(tail-2*clr-pd>pd, "Insufficient tail behind pin bore");

    module rim() difference() {
        translate([-rx/2,-ry/2,-stock]) cube([rx,ry,stock]);
        translate([-mx/2,-my/2,-stock-eps]) cube([mx,my,stock+2*eps]);
        if (dogbone) for (a=[-1,1], b=[-1,1])
            translate([a*(mx/2-inset),b*(my/2-inset),-stock-eps])
                cylinder(r=r,h=stock+2*eps,$fn=facets);
    }
    // One overlapping union: the shank extends eps inside the head, never just an edge contact.
    module cog() difference() {
        union() {
            translate([0,hy/2,0]) rotate([90,0,0]) linear_extrude(hy)
                polygon([[-hx/2,clr],[hx/2,clr],[tip/2,clr+hp],[-tip/2,clr+hp]]);
            translate([-sx/2,-sy/2,-stock-tail]) cube([sx,sy,stock+tail+clr+eps]);
        }
        // Reentrant shoulder corners of the cog outline, cut from its y faces.
        if (dogbone) for (a=[-1,1])
            translate([a*(sx/2+inset),hy/2+eps,clr-inset]) rotate([90,0,0])
                cylinder(r=r,h=hy+2*eps,$fn=facets);
        translate([-sx/2-eps,0,pz]) rotate([0,90,0])
            cylinder(d=bore,h=sx+2*eps,$fn=facets);
    }
    module pin() translate([-pl/2+travel*POSE,0,pz]) rotate([0,90,0])
        cylinder(d=pd,h=pl,$fn=facets);
    if (PART=="all" || PART=="rim") rim();
    if (PART=="all" || PART=="cog") cog();
    if (PART=="all" || PART=="pin") pin();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rim\",\"cog\",\"pin\"],\"bear\":[[\"rim\",\"cog\"],[\"rim\",\"pin\"],[\"cog\",\"pin\"]],\"moves\":[\"pin\"],\"stays\":[\"rim\",\"cog\"],\"clr\":",clr,",\"print\":{\"rim\":\"+z\",\"cog\":\"-z\",\"pin\":\"+x\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED",str("scale_mm_per_in=",k," rim=",rx,"x",ry,"x",stock,
        " mortise=",mx,"x",my," shank=",sx,"x",sy," head=",hx,"x",hy,"x",hp,
        " shoulder_x=",(hx-sx)/2," shoulder_y=",(hy-sy)/2," tail=",tail,
        " pin_d=",pd," pin_length=",pl," bore_d=",bore," pin_z=",pz,
        " tail_wall=",tail-2*clr-pd," travel=",travel," withdrawal=",travel*POSE,
        " shoulder_gap=",clr," pin_back_gap=",clr," fit_verified=0"));
    if (EMIT) echo("CNC",str("{\"setups\":4,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
mortised_cog(EMIT=true);
