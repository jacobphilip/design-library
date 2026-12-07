// A6-38 Wind brace in the roof plane: three unpegged timber coupons, mm.
// Load: ridge racking compresses the diagonal; its end shoulders bear on principal/purlin sides.
// Tenons locate only: no tension or uplift lock. No library; plain prismatic router geometry.
// MEASURED: nothing. Dimensions/proportions from web/model.js; CLR is UNVERIFIED.
// That page interprets stub tenons not detailed in HABS CONN,5-GUIL,18- sheet 4.
// Frame: the roof plane, without the page's roof pitch: principal along x, purlin along y, brace on the diagonal.
// CNC setup 1: principal +y face, both blind mortises; purlin +x face, brace mortise.
// CNC setup 2: purlin -y end upright, its tenon; brace ends upright, each tenon/shoulder.
// 1/8 in bit: a 1/4 in bit can't enter the 6.4 mm brace mortise; its dogbones leave 1.9 mm of that mortise's
// end walls flat (DERIVED). Dogbones run normal to each mortise mouth, in the cut-away; tenons unchanged.
// Print PETG: principal +y (mortise mouths up). Purlin -y, stood on its far end, tenon up; the brace mortise's
// end wall is then a 6.4 mm roof open at the mouth (12.2 mm ledge). Brace +z, flat: its two stub tenons start 3 mm
// up (cheek shoulders) and hang 12 mm (12.2 mm ledge). Both accepted (print_accept, Jacob 2026-10-21): slicer
// supports under the mortise roof and the stubs.
// Inspect small roots, reliefs and fit; this is a fit coupon, not a structural roof rating.
// POSE reverses raising: first principal withdraws along ridge, then brace withdraws upslope.
STOCK = 30;          // mm CHOSEN past the page's 16..24 so the 1/8 in bit's dogbones leave 1.9 mm of the brace mortise's ends
CLR = 0.20;          // mm per mating face, absolute at every STOCK; UNVERIFIED
BIT_D = 3.175;       // mm router bit (1/8 in); does not scale
DOGBONE = true;      // boolean; false gives square hand-cut mortises
PART = "all";        // principal | purlin | brace | all | none
POSE = 0;            // fraction 0..1; 0 assembled, 1 both disassembly stages complete
FACETS = 32;         // count, relief-cylinder resolution
EPS = 0.01;          // mm Boolean overshoot

// Rectangular blind pocket cut along local +y; x/z corners relieved in its mouth plane.
module roof_wind_mortise(width, thick, depth, bit_d, dogbone, facets, eps) {
    translate([-width/2, 0, -thick/2]) cube([width, depth+eps, thick]);
    r = bit_d/2;
    inset = (r-0.05)/sqrt(2);
    if (dogbone) for (sx=[-1,1], sz=[-1,1])
        translate([sx*(width/2-inset), 0, sz*(thick/2-inset)])
            rotate([-90,0,0]) cylinder(r=r, h=depth+eps, $fn=facets);
}

module roof_wind_brace(stock=STOCK, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, facets=FACETS, eps=EPS, EMIT=false) {
    s=stock; h=s/2; L=4*s; pl=3.6*s; K=3*s;
    b=0.375*s/sqrt(2); t=0.4*s; tw=0.4*s; tt=0.2*s; main=0.4*s;
    e=h+clr; q=K-e; back=h-0.4*s;
    depth=h-back+clr; travel=1.5*s;
    principal_travel=travel*min(1,2*POSE);
    brace_travel=travel*max(0,2*POSE-1);
    assert(POSE>=0 && POSE<=1);
    assert(PART=="all" || PART=="none" || PART=="principal" || PART=="purlin" || PART=="brace");
    assert(s>0 && clr>=0 && bit_d>0 && facets>=16 && eps>0);
    assert(tw+2*clr<2*b, "tenon exceeds brace shoulder width");
    assert(back-clr+h>1.2 && (t-tt)/2>1.2, "insufficient wall/shoulder");
    r=bit_d/2; ins=(r-0.05)/sqrt(2); bite=ins+sqrt(r*r-ins*ins);   // dogbone reach along each wall
    flat=tt+2*clr-(dogbone ? 2*bite : 0);                             // brace mortise end wall left flat
    assert(bit_d<=tt+2*clr, "the bit does not fit the brace mortise; reduce BIT_D or increase STOCK");
    assert(flat>=1.5, "dogbones leave under 1.5 mm of the brace mortise's end walls");
    // The source shoulder polygon and both tenons share e exactly, avoiding sliver seams.
    module principal() difference() {
        translate([-L/4,-h,-h]) cube([L,s,s]);
        for (i=[0,1]) translate([i==0 ? 0 : q, back-clr, 0])
            roof_wind_mortise(tw+2*clr,(i==0 ? main : tt)+2*clr,
                depth,bit_d,dogbone,facets,eps);
    }
    module purlin() union() {
        difference() {
            translate([-h,e,-h]) cube([s,pl-e,s]);
            translate([back-clr,q,0]) rotate([0,0,-90])
                roof_wind_mortise(tw+2*clr,tt+2*clr,depth,bit_d,dogbone,facets,eps);
        }
        translate([-tw/2,back,-main/2]) cube([tw,e-back+eps,main]);
    }
    module brace() union() {
        translate([0,0,-t/2]) linear_extrude(t)
            polygon([[e,K-e-b],[K-e-b,e],[K-e+b,e],[e,K-e+b]]);
        translate([q-tw/2,back,-tt/2]) cube([tw,e-back+eps,tt]);
        translate([back,q-tw/2,-tt/2]) cube([e-back+eps,tw,tt]);
    }
    if (PART=="principal" || PART=="all") translate([0,-principal_travel,0]) principal();
    if (PART=="purlin" || PART=="all") purlin();
    if (PART=="brace" || PART=="all") translate([brace_travel,0,0]) brace();
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"principal\",\"purlin\",\"brace\"],\"bear\":[[\"principal\",\"purlin\"],[\"principal\",\"brace\"],[\"purlin\",\"brace\"]],\"moves\":[\"principal\",\"brace\"],\"stays\":[\"purlin\"],\"clr\":",clr,",\"print\":{\"principal\":\"+y\",\"purlin\":\"-y\",\"brace\":\"+z\"},",
        "\"print_accept\":{\"purlin\":{\"kind\":\"ledge\",\"upto\":12.2,\"by\":\"Jacob\",\"date\":\"2026-11-01\",",
        "\"why\":\"slicer supports under the brace mortise roof\"},",
        "\"brace\":{\"kind\":\"ledge\",\"upto\":12.2,\"by\":\"Jacob\",\"date\":\"2026-11-01\",",
        "\"why\":\"slicer supports under the stub tenons\"}},\"bought\":[]}"));
    if (EMIT) echo("DERIVED",str("principal_length=",L," purlin_length=",pl-e,
        " reach=",K," brace_thickness=",t," tenon_width=",tw," tenon_thickness=",tt,
        " main_tenon_thickness=",main," seated_engagement=",h-back," end_gap=",clr,
        " shoulder_gap=",clr," back_wall=",back-clr+h," tenon_cheek_shoulder=",(t-tt)/2,
        " below_commons=",h-t/2," travel_each=",travel," principal_travel=",principal_travel,
        " brace_travel=",brace_travel," dogbone_bite=",dogbone ? bite : 0," brace_mortise_end_flat=",flat," fit_verified=0"));
    if (EMIT) echo("CNC",str("{\"setups\":2,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
roof_wind_brace(EMIT=true);
