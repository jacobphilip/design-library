// A3-06 Ari-tsugi: two end-to-end dovetail splice coupons; dimensions from web/model.js.
// Load: axial tension +/-X passes through the flared tail's side faces into socket cheeks.
// Through socket has no floor: no vertical bearing or uplift retention; POSE lifts tail +Z.
// MEASURED: nothing. Source: 20 square stock, 60 half length, 12 tail, 10 neck, 8 deg.
// Chosen: normal flank clearance (rather than page's Y clearance), shoulder gap CLR,
// and CNC dogbones at socket head and tail-root inside corners; outside tips stay square.
// CNC: one +Z setup per half, through profile cuts; BIT_D stays absolute when STOCK changes.
// Relief centres lie in cut-away on corner bisectors, circle edge 0.05 mm past corner.
// No library: planar polygons/circles extruded through stock. No bought parts.
// Print PETG: both -Z faces down (+z build); all profiles are vertical, no supports.
// Chosen flat orientation keeps flanks as walls; watch elephant foot, root peel and cheek strength.
// This is a fit coupon, not a rated structural joint. CLR and strength are UNVERIFIED.
STOCK = 20;       // mm square member section; source size 20, -D STOCK=88.9 for a 4x4
BIT_D = 6.35;     // mm router diameter, absolute (does not scale)
DOGBONE = true;   // boolean; false is square-cornered hand-cut version
CLR = 0.20;       // mm per fitted face, absolute, UNVERIFIED
PART = "all";    // tail | socket | all | none
POSE = 0;         // fraction: 0 assembled, 1 tail lifted clear

module ari_tsugi(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR,
                 PART=PART, POSE=POSE, EMIT=false) {
    len = 3*stock;
    tail = 0.6*stock;
    neck = 0.5*stock;
    angle = 8;
    slope = tan(angle);
    head = neck + 2*tail*slope;
    dy = clr/cos(angle); // exact perpendicular gap between sloped faces
    root = -clr;
    tip = tail-clr;
    nr = neck/2 + root*slope;
    ht = neck/2 + tip*slope;
    nf = neck/2 + dy;
    hf = head/2 + dy;
    radius = bit_d/2;
    travel = 2*stock; // source explode: lift, scaled to section and fully clear
    eps = 0.01;
    unit = function(v) v/norm(v);
    // Directions from a corner along the two walls, pointing into the cut-away wedge.
    bisector = function(a,b) unit(unit(a)+unit(b));
    socket_dir = bisector([-1,-slope],[0,-1]);
    tail_dir = bisector([0,1],[1,slope]);
    socket_c = [tail,hf] + (radius-0.05)*socket_dir;
    tail_c = [root,nr] + (radius-0.05)*tail_dir;
    cheek_min = stock/2 - (dogbone ? max(hf,socket_c[1]+radius) : hf);
    root_min = dogbone ? 2*min(nr,tail_c[1]-radius) : 2*nr;
    assert(stock > 0 && clr >= 0 && bit_d > 0.1);
    assert(POSE >= 0 && POSE <= 1);
    assert(PART == "all" || PART == "none" || PART == "tail" || PART == "socket");
    assert(tip > 0 && nr > 0 && head < stock);
    assert(cheek_min >= 1.2 && root_min >= 1.2, "bit/stock combination leaves too little material");
    assert(!dogbone || socket_c[0]-radius > root,
           "socket relief reaches the mouth; reduce bit or increase stock");

    module relief(c) {
        for (side=[-1,1]) translate([c[0],side*c[1]]) circle(r=radius,$fn=96);
    }
    module tail_half() translate([0,0,POSE*travel]) linear_extrude(stock)
        difference() {
            // One outline avoids a coincident seam between body and tongue.
            polygon([[-(len-tail),-stock/2],[root,-stock/2],[root,-nr],
                     [tip,-ht],[tip,ht],[root,nr],[root,stock/2],[-(len-tail),stock/2]]);
            if (dogbone) relief(tail_c);
        }
    module socket_half() linear_extrude(stock) difference() {
        translate([0,-stock/2]) square([len,stock]);
        // Extend beyond the mouth; socket rear is exactly x=tail.
        polygon([[-eps,-nf+eps*slope],[tail,-hf],[tail,hf],[-eps,nf-eps*slope]]);
        if (dogbone) relief(socket_c);
    }
    if (PART == "tail" || PART == "all") tail_half();
    if (PART == "socket" || PART == "all") socket_half();
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tail\",\"socket\"],\"bear\":[[\"tail\",\"socket\"]],\"moves\":[\"tail\"],\"stays\":[\"socket\"],\"clr\":",clr,",\"print\":{\"tail\":\"+z\",\"socket\":\"+z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED",str("stock=",stock," half_length=",len," tail_length=",tip,
        " socket_length=",tail," neck=",neck," socket_neck=",2*nf," nominal_head=",head,
        " fitted_tip_width=",2*ht," socket_head=",2*hf," flank_gap=",clr,
        " shoulder_gap=",clr," tip_gap=",clr," cheek_min=",cheek_min," root_min=",root_min,
        " travel=",travel," lift=",POSE*travel," fit_verified=0 uplift_retention=0"));
    if (EMIT) echo("CNC",str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
ari_tsugi(EMIT=true);
