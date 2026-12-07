// A6-76: bridge-tree hinged on a double tenon, Betz's Mill detail D. Units mm.
// Load -z: tenon undersides bear on mortise floors; thrust +x passes through the
// bevelled recess, wedge and post face. Wedge sets x; tall mortises permit z travel.
// Source: web/model.js and INDEX.md. MEASURED: nothing; no library required.
// STOCK=25 is the page's 2.5 mm/in scale of a 10-inch post; full size STOCK=254.
// Page estimates retained: 3-inch tenon length, 3.5-inch blind depth, 1:8 wedge
// taper and bevelled recess. Beam length 30 inches is the page's chosen coupon.
// Chosen fit: CLR on mortise cheeks/floor and wedge faces; clearance never scales.
// POSE raises the tree through its travel, not a fixed-pin rotation. The wedge is held only by being
// driven tight (bevel vs post face): past ~6 mm of lift nothing holds it, so on the bench hold it or rest
// it on a block; "stays" claims that hand. In the mill the tree only rocks, and the wedge stays pinched.
// CNC setups (4 workholdings): post front (-x), blind mortises; tree end (+x),
// tenon shoulders; tree underside (-z), open bevelled recess; wedge bottom (-z), profile.
// PETG: post back down (-x growth), tree plain far end down (+x growth), wedge
// broad bottom down (+z). No supports; tree tenon roots cross layers: fit test only.
// Watch elephant foot, dogbone walls and friction; fit/load capacity UNVERIFIED.
STOCK = 25;         // mm post section; full-size 10-inch post = 254 mm
BIT_D = 6.35;       // mm router bit, absolute diameter
DOGBONE = true;     // boolean; false gives square hand-cut mortise corners
CLR = 0.20;         // mm per face, UNVERIFIED, never scaled
PART = "all";       // post | bridge_tree | wedge | all | none
POSE = 0;           // fraction 0 seated; 1 tenons raised to upper running clearance
FACETS = 40;        // count, relief circle facets

module bridge_tree_hinge_tenon(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE,
        clr=CLR, PART=PART, POSE=POSE, facets=FACETS, EMIT=false) {
    k=stock/10;
    bw=9*k; bd=10*k; len=30*k; ph=30*k;
    tt=2*k; tg=3*k; th=4*k; tl=3*k; hd=3.5*k; hh=12*k;
    gap=k; zb=8*k; seat=zb+bd-th-1.5*k;
    rd=1.5*k; rh=2.5*k; taper=1/8; wl=18*k;
    y0=-bw/2; y1=bw/2;
    sx=function(y) -gap-rd-taper*(y-y0);
    // Offset the wedge's sloping face by a true normal CLR, post face by CLR.
    wc=clr*sqrt(1+taper*taper);
    wy0=-wl/2; wy1=wl/2;
    lift=(hh-th-2*clr)*POSE;
    r=bit_d/2; d=(r-0.05)/sqrt(2);
    eps=0.01;
    assert(POSE>=0 && POSE<=1 && clr>0);
    assert(stock>0 && bit_d>0.1 && facets>=16);
    assert(hh>th+2*clr && tl>gap+clr && hd>tl-gap+clr);
    assert(!dogbone || (2*d<tt+2*clr && r-d<tg/2-clr),
        "bit too large for separated mortises at this scale");
    assert(sx(wy0)+wc < -clr, "wedge narrow end must retain thickness");

    module box(x,X,y,Y,z,Z) translate([x,y,z]) cube([X-x,Y-y,Z-z]);
    module xy(q,z,h) translate([0,0,z]) linear_extrude(h) polygon(q);
    // Mortise tool approaches along +x; circles lie in its YZ cutting plane.
    module mortise(a,b) {
        lo=seat-clr; hi=seat+hh-clr;
        box(-eps,hd,a,b,lo,hi);
        if(dogbone) for(y=[a,b],z=[lo,hi])
            translate([-eps,y+(y==a?d:-d),z+(z==lo?d:-d)])
                rotate([0,90,0]) cylinder(r=r,h=hd+eps,$fn=facets);
    }
    module post() difference() {
        box(0,stock,-stock/2,stock/2,0,ph);
        for(a=[-tg/2-tt,tg/2]) mortise(a-clr,a+tt+clr);
    }
    module tree() translate([0,0,lift]) union() {
        // One continuous beam blank, cut open across its full underside width.
        difference() {
            box(-len,-gap,y0,y1,zb,zb+bd);
            xy([[sx(y0-eps),y0-eps],[eps,y0-eps],[eps,y1+eps],
                [sx(y1+eps),y1+eps]],zb-eps,rh+eps);
        }
        for(a=[-tg/2-tt,tg/2])
            box(-gap-eps,-gap+tl,a,a+tt,seat,seat+th);
    }
    module wedge() xy([[-clr,wy0],[-clr,wy1],
        [sx(wy1)+wc,wy1],[sx(wy0)+wc,wy0]],zb,rh-clr);

    if(PART=="post" || PART=="all") post();
    if(PART=="bridge_tree" || PART=="all") tree();
    if(PART=="wedge" || PART=="all") wedge();
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"post\",\"bridge_tree\",\"wedge\"],\"bear\":[[\"post\",\"bridge_tree\"],[\"post\",\"wedge\"],[\"bridge_tree\",\"wedge\"]],\"moves\":[\"bridge_tree\"],\"stays\":[\"post\",\"wedge\"],\"clr\":",clr,",\"print\":{\"post\":\"-x\",\"bridge_tree\":\"+x\",\"wedge\":\"+z\"},\"bought\":[]}"));
    if(EMIT) echo("DERIVED",str("stock=",stock," scale_mm_per_in=",k,
        " mortise_width=",tt+2*clr," mortise_height=",hh," mortise_depth=",hd,
        " tenon=",tt,"x",th,"x",tl," engagement=",tl-gap,
        " back_clearance=",hd-(tl-gap)," floor_gap=",clr,
        " vertical_travel=",hh-th-2*clr," lift=",lift,
        " wedge_length=",wl," wedge_height=",rh-clr,
        " wedge_normal_gap=",clr," fit_verified=0"));
    if(EMIT) echo("CNC",str("{\"setups\":4,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
bridge_tree_hinge_tenon(EMIT=true);
