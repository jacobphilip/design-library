// A3-16 / A3-17: ari-kake housed dovetail coupon (A3-17 is the related ari-hozo row).
// Load: joist withdrawal +y bears on the flared housing cheeks; gravity bears on its floor.
// Open top permits vertical removal: this joint does not resist uplift.
// Dimensions/proportions from web/model.js: 20 square, lengths 80/70, 12 mm tail/neck,
// 14 degree flare, 10 mm housing. MEASURED: nothing; CLR is UNVERIFIED.
// No library. Choices: normal flank fit, shoulder gap CLR, 2*STOCK lift, 64-sided reliefs.
// CNC: one setup per member; girder top up for stopped pocket, joist bottom up for
// tail underside rebate and through-profile. Dogbones relieve pocket and neck roots;
// DOGBONE=false is the square-cornered hand-cut version; tail head stays square.
// PETG: girder bottom down (+z), joist continuous top face down (-z), then place on bed.
// This top-down joist choice avoids the unsupported half-height tail; watch root peel
// and elephant foot on fitted faces. Fit and strength await physical testing.
STOCK = 20; // mm square stock; all proportions scale; -D STOCK=88.9 for 4x4
BIT_D = 6.35; // mm router diameter, absolute and independent of STOCK
DOGBONE = true; // boolean router reliefs enabled
CLR = 0.20; // mm per face, UNVERIFIED; never scales
PART = "all"; // joist | girder | all | none
POSE = 0; // fraction 0 assembled, 1 joist lifted clear

module ari_kake(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR,
                PART=PART, POSE=POSE, EMIT=false) {
    gl = 4*stock;
    jl = 3.5*stock;
    tl = 0.6*stock;
    neck = 0.6*stock;
    angle = 14;
    house = stock/2;
    floor_z = stock-house;
    front = stock/2;
    back = front-tl;
    head = neck+2*tl*tan(angle);
    // Shift inclined walls by clr NORMAL to their planes, rather than in x alone.
    nf = neck/2+clr/cos(angle);
    bf = back-clr;
    hf = nf+(front-bf)*tan(angle);
    pocket = [[-nf,front],[-hf,bf],[hf,bf],[nf,front]];
    outline = [[-stock/2,front+clr],[-neck/2+clr*tan(angle),front+clr],[-head/2,back],
               [head/2,back],[neck/2-clr*tan(angle),front+clr],[stock/2,front+clr],
               [stock/2,front+jl-tl],[-stock/2,front+jl-tl]];
    r = bit_d/2;
    travel = 2*stock;
    eps = 0.01; // mm Boolean overshoot only
    assert(stock>0 && clr>=0 && bit_d>0);
    assert(POSE>=0 && POSE<=1);
    assert(PART=="all" || PART=="none" || PART=="joist" || PART=="girder");
    assert(house>clr && stock-tl-clr> (dogbone ? r : 0), "housing back wall too thin");
    assert(gl/2-hf > (dogbone ? r : 0), "housing runs out of girder");
    assert(!dogbone || neck>bit_d+2*clr, "router too large for neck");

    // At a concave solid corner, a and b point along the two cut-away boundaries.
    // Bisector center stays in the cut-away; circle reaches 0.05 mm past the vertex.
    module relief(v,a,b) {
        u=(a-v)/norm(a-v)+(b-v)/norm(b-v);
        translate(v+u/norm(u)*(r-0.05)) circle(r=r,$fn=64);
    }
    module housing_profile() union() {
        polygon(pocket);
        if (dogbone) {
            relief(pocket[1],pocket[0],pocket[2]);
            relief(pocket[2],pocket[1],pocket[3]);
        }
        // Pocket opens through the front; no inside corners at the open mouth.
        polygon([[-nf,front-eps],[nf,front-eps],
                 [nf-eps*tan(angle),front+eps],[-nf+eps*tan(angle),front+eps]]);
    }
    module girder() difference() {
        translate([-gl/2,-stock/2,0]) cube([gl,stock,stock]);
        translate([0,0,floor_z]) linear_extrude(house+eps) housing_profile();
    }
    module joist() translate([0,0,travel*POSE]) difference() {
        union() {
            translate([0,0,floor_z+clr]) linear_extrude(house-clr) polygon(outline);
            translate([-stock/2,front+clr,0]) cube([stock,jl-tl-clr,stock]);
        }
        // Body shoulder gap clr prevents coincident girder/joist faces.
        // Reliefs cut the FULL height, from the same underside setup: through the tail half they relieve
        // the neck roots; below it they scallop ~1.3 mm into the lower shoulder face, which bears nothing.
        if (dogbone) translate([0,0,-eps]) linear_extrude(stock+2*eps) {
            relief(outline[1],outline[0],outline[2]);
            relief(outline[4],outline[3],outline[5]);
        }
    }
    if (PART=="girder" || PART=="all") girder();
    if (PART=="joist" || PART=="all") joist();
    if (EMIT) echo("MANIFEST",str("{\"parts\":[\"joist\",\"girder\"],\"bear\":[[\"joist\",\"girder\"]],\"moves\":[\"joist\"],\"stays\":[\"girder\"],\"clr\":",clr,",\"print\":{\"joist\":\"-z\",\"girder\":\"+z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED",str("stock=",stock," girder_length=",gl," joist_length=",jl,
        " neck=",neck," head=",head," tail_length=",tl," tail_height=",house-clr,
        " housing_depth=",house," housing_neck=",2*nf," housing_head=",2*hf,
        " floor_remaining=",floor_z," back_wall=",bf+stock/2,
        " floor_gap=",clr," flank_gap=",clr," back_gap=",clr,
        " shoulder_lower_gap=",clr," engagement=",house-clr," lift=",travel*POSE,
        " travel=",travel," fit_verified=0"));
    if (EMIT) echo("CNC",str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
ari_kake(EMIT=true);
