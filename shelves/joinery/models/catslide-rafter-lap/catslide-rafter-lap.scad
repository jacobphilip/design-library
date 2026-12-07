// A6-51 Catslide rafter halved onto the house rafter over the plate; mm.
// Load: both horizontal birdsmouth seats bear down on the plate top; lap cheeks
// locate the rafters, and two transverse pegs resist sliding along the roof slope.
// Source: web/model.js and INDEX.md; library framing proposal, no historical drawing.
// MEASURED: nothing. Source proportions retained; chosen STOCK=8 reduces its 13 mm
// coupon thickness. Nominal source scale is 1:8; this default is about 1:13.
// CLR=0.20 mm per face UNVERIFIED, never scaled. No library required.
// CNC: one broad-face setup per rafter, half-depth open lap, through profile and bores;
// Assumed tool change: drill bores at peg+2*CLR; router profiles plate and pegs.
// Birdsmouth relieved into cut-away; open lap shoulders have no inside corners.
// POSE withdraws both pegs +x (source's first disassembly stage); seated rafters stay.
// PETG: plate bottom down (+z), house outer cheek down (+x), catslide outer cheek
// down (-x), pegs end down (+x). No supports; watch lap elephant foot and peg fit.
// Five separate bodies: the source's grouped 'pegs' becomes peg_a and peg_b.
STOCK = 8;          // mm rafter thickness; source 13 at 1:8, full-size nominal 104
BIT_D = 6.35;       // mm router diameter, absolute and unscaled
DOGBONE = true;     // bool false gives square hand-cut birdsmouth
CLR = 0.20;         // mm per face UNVERIFIED, absolute and unscaled
PART = "all";       // plate | house | catslide | peg_a | peg_b | all | none
POSE = 0;           // fraction 0 seated and pegged, 1 both pegs withdrawn

module catslide_rafter_lap(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE,
        clr=CLR, PART=PART, POSE=POSE, EMIT=false) {
    s=stock/13;
    pw=25*s;
    ph=32*s;
    rh=22*s;
    up=64*s;
    down=38*s;
    seat=16*s;
    peg=4*s;
    pitch=9/12;
    depth=rh*sqrt(1+pitch*pitch);
    ya=-seat-clr/pitch;
    yheel=clr;
    zseat=ph+clr;
    r=bit_d/2;
    // A bisector centre in the removed quadrant, edge 0.05 past the vertex.
    off=(r-0.05)/sqrt(2);
    bottom=function(y) ph-pitch*(seat+y);
    peg_y=[-up+14*s,down/2];
    peg_z=[for(y=peg_y) bottom(y)+depth/2];
    travel=stock+6*s+clr;
    assert(stock>0 && clr>0 && bit_d>0.1);
    assert(POSE>=0 && POSE<=1);
    assert(stock/2-clr/2>1.2, "lap cheek too thin");
    assert(peg>=2 && peg+2*clr<depth/2, "peg or ligament too small");
    assert(!dogbone || r<seat/2, "router bit too large for seat");
    assert(PART=="all" || PART=="none" || PART=="plate" || PART=="house" ||
           PART=="catslide" || PART=="peg_a" || PART=="peg_b");

    // Local 2D coordinates are (y,z); extrusion is along model +x.
    module yz(x,h) multmatrix([[0,0,1,x],[1,0,0,0],[0,1,0,0],[0,0,0,1]])
        linear_extrude(height=h) children();
    module profile(a,b) polygon([
        [a,bottom(a)], [ya,zseat], [yheel,zseat],
        [yheel,bottom(yheel)], [b,bottom(b)],
        [b,bottom(b)+depth], [a,bottom(a)+depth]]);
    module rafter(house=true) {
        a=house ? -up-40*s : -up+clr;
        b=house ? down-clr : down+45*s;
        difference() {
            yz(-stock/2,stock) profile(a,b);
            // Open half-depth rebates, from the same face as all other cuts.
            if(house) translate([-clr/2,-up,-1000])
                cube([stock,1000,2000]);
            else translate([-stock, -1000, -1000])
                cube([stock+clr/2,1000+down,2000]);
            for(i=[0:1]) yz(-stock,2*stock)
                translate([peg_y[i],peg_z[i]]) circle(r=peg/2+clr,$fn=48);
            if(dogbone) yz(-stock,2*stock)
                translate([yheel-off,zseat-off]) circle(r=r,$fn=64);
        }
    }
    module pin(i) yz(-stock/2-3*s+travel*POSE,stock+6*s)
        translate([peg_y[i],peg_z[i]]) circle(d=peg,$fn=48);
    if(PART=="plate" || PART=="all")
        translate([-30*s,-pw,0]) cube([60*s,pw,ph]);
    if(PART=="house" || PART=="all") rafter(true);
    if(PART=="catslide" || PART=="all") rafter(false);
    if(PART=="peg_a" || PART=="all") pin(0);
    if(PART=="peg_b" || PART=="all") pin(1);
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"plate\",\"house\",\"catslide\",\"peg_a\",\"peg_b\"],\"bear\":[[\"plate\",\"house\"],[\"plate\",\"catslide\"],[\"house\",\"catslide\"],[\"peg_a\",\"house\"],[\"peg_a\",\"catslide\"],[\"peg_b\",\"house\"],[\"peg_b\",\"catslide\"]],\"moves\":[\"peg_a\",\"peg_b\"],\"stays\":[\"plate\",\"house\",\"catslide\"],\"clr\":",clr,",\"print\":{\"plate\":\"+z\",\"house\":\"+x\",\"catslide\":\"-x\",\"peg_a\":\"+x\",\"peg_b\":\"+x\"},\"bought\":[]}"));
    if(EMIT) echo("DERIVED",str("stock=",stock," source_scale=",s," lap=",up+down-clr," cheek=",stock/2-clr/2," seat=",seat," seat_gap=",clr," peg_d=",peg," bore_d=",peg+2*clr," peg_length=",stock+6*s," withdrawal=",travel," fit_verified=0"));
    if(EMIT) echo("CNC",str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
catslide_rafter_lap(EMIT=true);
