// A10-07 built-up girder with ledger strips; NLMA 1929 plate XI H, flush-top form.
// Load -z: joist notch ceiling -> ledger top -> glued ledger side -> girder plies.
// Glue the three plies and both ledgers across CLR seams; leave joists loose for the fit test.
// This coupon uses glue instead of the original nails; no hardware or glue envelope is drawn.
// Source dimensions: web/model.js, typical assumed 1929 sections, not measured originals.
// MEASURED: nothing. Chosen: H only, glue assembly, staged joist removal, router reliefs.
// SCALE defaults to 4 mm/in (1:6.35); all member proportions follow STOCK=1.625*SCALE.
// CLR is absolute, UNVERIFIED. Glue strength and printed load capacity are unverified.
// CNC: one setup per member, broad face down; joist notches cut through from a broad face.
// Dogbone centres lie in the notch cut-away; DOGBONE=false is the hand-cut square version.
// No library: boxes and an extruded difference profile only.
// PETG: plies/ledgers broad yz face down (grow +x); joists broad xz face down (grow +y).
// Orient each exported part and drop to bed; no supports. Watch notch roots and glue seams.
SCALE = 4; // mm per source inch; full size 25.4
STOCK = 1.625*SCALE; // mm member thickness; full size 41.275
CLR = 0.20; // mm per face, UNVERIFIED; never scales
BIT_D = 6.35; // mm router bit diameter
DOGBONE = true; // boolean router reliefs enabled
PART = "all"; // ply_1 | ply_2 | ply_3 | ledger_left | ledger_right | joist_left | joist_right | all | none
POSE = 0; // fraction 0 seated, 1 joists lifted clear; glued girder/ledgers stay

// Reusable joist cut, local coordinates: x points toward girder, z up, extrusion axis y.
module girder_ledger_notch_cut(heel, edge, seat, thickness, bit_d, dogbone, eps=0.01) {
    translate([0, thickness+eps, 0]) rotate([90,0,0]) linear_extrude(thickness+2*eps) {
        translate([heel,-eps]) square([edge-heel+eps,seat+eps]);
        if (dogbone) {
            r=bit_d/2;
            d=(r-0.05)/sqrt(2);
            translate([heel+d,seat-d]) circle(r=r,$fn=64);
        }
    }
}

module built_up_girder_ledgers(stock=STOCK, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
                              PART=PART, POSE=POSE, EMIT=false) {
    inch=stock/1.625;
    h=9.5*inch;
    lh=3.625*inch;
    len=20*inch;
    reach=16*inch;
    w=3*stock+2*clr;
    edge=-w/2-clr;
    heel=edge-stock-clr;
    seat=lh+clr;
    travel=12*inch;
    lift=travel*POSE;
    names=["ply_1","ply_2","ply_3","ledger_left","ledger_right","joist_left","joist_right"];
    assert(stock>0 && clr>0 && POSE>=0 && POSE<=1);
    assert(PART=="all" || PART=="none" || len(search([PART],names))==1 && search([PART],names)[0]!=[]);
    assert(reach>-heel && seat<h && travel>lh);
    assert(!dogbone || (bit_d>0.1 && bit_d/2<min(stock,h-seat,seat)), "Bit too large for notch");

    module joist() difference() {
        translate([-reach,0,0]) cube([reach+edge,stock,h]);
        girder_ledger_notch_cut(heel,edge,seat,stock,bit_d,dogbone);
    }
    for (i=[0:2]) if (PART=="all" || PART==names[i])
        translate([-w/2+i*(stock+clr),-len/2,0]) cube([stock,len,h]);
    if (PART=="all" || PART=="ledger_left")
        translate([-w/2-clr-stock,-len/2,0]) cube([stock,len,lh]);
    if (PART=="all" || PART=="ledger_right")
        translate([w/2+clr,-len/2,0]) cube([stock,len,lh]);
    if (PART=="all" || PART=="joist_left")
        translate([0,-stock-clr/2,lift]) joist();
    if (PART=="all" || PART=="joist_right")
        translate([0,clr/2,lift]) mirror([1,0,0]) joist();

    if (EMIT) echo("MANIFEST",str("{\"parts\":[\"ply_1\",\"ply_2\",\"ply_3\",\"ledger_left\",\"ledger_right\",\"joist_left\",\"joist_right\"],",
        "\"bear\":[[\"ply_1\",\"ply_2\"],[\"ply_2\",\"ply_3\"],[\"ledger_left\",\"ply_1\"],[\"ledger_right\",\"ply_3\"],[\"joist_left\",\"ledger_left\"],[\"joist_right\",\"ledger_right\"]],",
        "\"moves\":[\"joist_left\",\"joist_right\"],\"stays\":[\"ply_1\",\"ply_2\",\"ply_3\",\"ledger_left\",\"ledger_right\"],",
        "\"clr\":",clr,",\"print\":{\"ply_1\":\"+x\",\"ply_2\":\"+x\",\"ply_3\":\"+x\",\"ledger_left\":\"+x\",\"ledger_right\":\"+x\",\"joist_left\":\"+y\",\"joist_right\":\"+y\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED",str("mm_per_in=",inch," stock=",stock," girder_width=",w," girder_length=",len,
        " member_height=",h," ledger_height=",lh," seat_gap=",clr," notch_height=",seat,
        " seat_overlap=",stock," remaining_end_depth=",h-seat," joist_reach=",reach," lift=",lift,
        " travel=",travel," dogbone=",dogbone," fit_verified=0 glue_strength_verified=0"));
    if (EMIT) echo("CNC",str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
built_up_girder_ledgers(EMIT=true);
