// A6-10 Butt / tenoned purlin ends: five whole printed parts; no library.
// Load -z: housing floors and tenon undersides carry roof reaction into principal.
// MEASURED: nothing. Ratios from web/model.js; generic teaching joint, not surveyed timber.
// Choice: roof-square local frame (x upslope, y ridge, z roof normal); omit display pitch.
// Choice: round pegs/drilled bores replace square teaching pins; diameter retains page's .12 STOCK.
// CLR is absolute, UNVERIFIED; no drawbore, press fit, strength or friction claim.
// CNC setup 1: principal -y face, housed mortise; near/far purlin broad face, tenon profile.
// CNC setup 2: principal +y face, second housed mortise; purlin flip, opposite tenon shoulder.
// Peg bores drilled along z in principal and ends with PEG_D+2*CLR drill, not BIT_D router.
// Dogbones run along y at x/z pocket corners; outside tenon corners stay square. 1/8 in bit:
// a 1/4 in bit's dogbones would remove the 8.4 mm mortise's walls, the tenon's seat with them.
// PETG: principal +y (near housing opens on the bed; its back round the mortise mouth: a 4 mm ledge
// 2 mm up, accepted: print_accept, Jacob 2026-10-21, slicer supports under the housing back); ends tip-up,
// near +y, far -y: outer end on bed, tenon on top. Small transverse bores bridge.
// Pegs +z upright; watch slender pegs, mortise bridges, elephant foot and tenon layer splitting.
// POSE withdraws both pegs; ends stay seated. Seated pegs mechanically retain ends.
STOCK = 20; // mm principal width; all timber ratios scale (88.9 mm is a 4x4 width)
CLR = 0.20; // mm per face, UNVERIFIED; never scales
BIT_D = 3.175; // mm router diameter for mortises/housings (1/8 in, see header)
DOGBONE = true; // bool; false is square hand-cut pockets
PEG_D = 0.12*STOCK; // mm chosen round peg diameter from page's square side
OFFSET = 0; // STOCK fraction; 0 aligned, .6 staggered upslope (page variants)
PART = "all"; // principal | near | far | peg_near | peg_far | all | none
POSE = 0; // unit interval; 0 assembled, 1 pegs withdrawn; ends remain seated
EPS = 0.01; // mm boolean overshoot
FACETS = 48; // segments per circular bore/peg

// Rectangular pocket in x/z, extruded along +y, including cutter-access corner relief.
module purlin_pocket(w, h, depth, bit, dogbone, eps) {
    r=bit/2;
    q=(r-0.05)/sqrt(2);
    union() {
        translate([-w/2,-eps,-h/2]) cube([w,depth+2*eps,h]);
        if(dogbone) for(x=[-1,1],z=[-1,1])
            translate([x*(w/2-q),-eps,z*(h/2-q)]) rotate([-90,0,0])
                cylinder(r=r,h=depth+2*eps,$fn=48);
    }
}

module tenoned_purlin(stock=STOCK, clr=CLR, bit=BIT_D, dogbone=DOGBONE,
        peg=PEG_D, offset=OFFSET, PART=PART, POSE=POSE, eps=EPS, facets=FACETS, EMIT=false) {
    h=1.4*stock; len=4*stock; pl=2*stock;
    pw=.7*stock; ph=.8*stock; tw=.4*stock; th=.4*stock;
    inner=.4*stock; tip=.1*stock; n=-h/2;
    yp=(tip+inner)/2+clr; proud=.15*stock;
    // Circumscribed bore polygon keeps at least CLR radial gap to the peg polygon.
    bore_r=(peg/2+clr)/cos(180/facets);
    pin_l=h+2*proud;
    lift=(h+2*proud)*POSE;
    pull=0; // ends retained/seated throughout peg withdrawal
    assert(stock>0 && clr>0 && bit>0 && peg>0);
    assert(POSE>=0 && POSE<=1 && facets>=24);
    assert(abs(offset)*stock+pw/2+clr<len/2);
    assert(yp-bore_r>tip+clr && yp+bore_r<inner, "peg bore leaves tenon depth");
    assert(bore_r<tw/2 && h/2-ph/2-clr>1.2);
    assert(!dogbone || (bit/2>0.05 && (bit/2-0.05)/sqrt(2)<min(tw+2*clr,th+2*clr)/2),
        "cutter relief centers must remain in cut-away");
    module drill(x,y) translate([x,y,-h-proud-eps])
        cylinder(r=bore_r,h=h+2*proud+2*eps,$fn=facets);
    module principal() difference() {
        translate([-len/2,-stock/2,-h]) cube([len,stock,h]);
        for(s=[-1,1]) {
            x=s<0?0:offset*stock;
            translate([x,s*tip,n]) rotate([0,0,s<0?180:0])
                purlin_pocket(tw+2*clr,th+2*clr,inner-tip,bit,dogbone,eps);
            translate([x,s*inner,n]) rotate([0,0,s<0?180:0])
                purlin_pocket(pw+2*clr,ph+2*clr,stock/2-inner+eps,bit,dogbone,eps);
            drill(x,s*yp);
        }
    }
    module end(s) {
        x=s<0?0:offset*stock;
        translate([0,s*pull,0]) difference() {
            translate([x,0,n]) rotate([0,0,s<0?180:0]) union() {
                translate([-pw/2,inner+clr,-ph/2]) cube([pw,pl-inner-clr,ph]);
                // Overlap shoulder by eps, so the tenon and body are one solid.
                translate([-tw/2,tip+clr,-th/2]) cube([tw,inner-tip+eps,th]);
            }
            drill(x,s*yp);
        }
    }
    module pin(s) translate([s<0?0:offset*stock,s*yp,-h-proud+lift])
        cylinder(d=peg,h=pin_l,$fn=facets);
    if(PART=="principal" || PART=="all") principal();
    if(PART=="near" || PART=="all") end(-1);
    if(PART=="far" || PART=="all") end(1);
    if(PART=="peg_near" || PART=="all") pin(-1);
    if(PART=="peg_far" || PART=="all") pin(1);
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"principal\",\"near\",\"far\",\"peg_near\",\"peg_far\"],\"bear\":[[\"principal\",\"near\"],[\"principal\",\"far\"],[\"peg_near\",\"near\"],[\"peg_far\",\"far\"]],\"moves\":[\"peg_near\",\"peg_far\"],\"stays\":[\"principal\",\"near\",\"far\"],\"clr\":",clr,",\"print\":{\"principal\":\"+y\",\"near\":\"+y\",\"far\":\"-y\",\"peg_near\":\"+z\",\"peg_far\":\"+z\"},",
        "\"print_accept\":{\"principal\":{\"kind\":\"ledge\",\"upto\":4.0,\"by\":\"Jacob\",\"date\":\"2026-10-21\",",
        "\"why\":\"slicer supports under the housing back\"}},\"bought\":[]}"));
    if(EMIT) echo("DERIVED",str("principal=",len,"x",stock,"x",h," web=",2*tip,
        " housing_depth=",stock/2-inner," tenon_depth=",inner-tip-clr,
        " mortise=",tw+2*clr,"x",th+2*clr," peg_d=",peg," bore_drill_d=",2*bore_r,
        " peg_length=",pin_l," peg_lift=",lift," end_travel=",pull," fit_verified=0"));
    if(EMIT) echo("CNC",str("{\"setups\":2,\"bit\":",bit,",\"stock\":",stock,"}"));
}
tenoned_purlin(EMIT=true);
