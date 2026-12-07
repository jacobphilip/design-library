// A10-57 clamp brace (clothes pin), mm. No libraries; whole working three-part coupon.
// Load: racking enters the brace through steel pins in double shear at the leg/plank bores;
// the block's -y face bears against the post edge; the beam underside bears on the post top.
// Source: web/model.js and INDEX.md: 2-in stock, 2x8 post, 2x10 beam, 2x4 legs, 6-in block, 45 deg.
// MEASURED: nothing. STOCK=12.7 is 1:4 of 2-in stock (full size: -D STOCK=50.8).
// Choices: 12-in coupon leg setting (page permits 12..30), cropped post/beam, flat foot trim,
// 2-mm unheaded steel wire pins and bore positions. CLR is UNVERIFIED, absolute, never scaled.
// The brace is fused for printing: block overlaps both legs; its gap is STOCK+2*CLR.
// CNC: one broad-face setup per wooden constituent: profile legs/block and drill pin bores;
// assemble the wooden legs around the block. The fused print is NOT a monolithic router part.
// No internal profile corners on those flat constituents, hence no dogbones to add.
// PETG: post and beam broad face down (+x); brace flat trimmed foot down (+z), 45-deg legs.
// Watch the short horizontal pin-bore bridges; coupon tests fit, not structural timber strength.
// POSE is service disassembly: withdraw pins -x first, then slide brace +y clear of the beam.
// This replaces the page's colliding sideways explode. The brace is held while the pins come out (0..0.3).
STOCK = 12.7;       // mm plank thickness; full-size 2-in stock = 50.8 mm
BIT_D = 6.35;       // mm router bit, for separate wooden constituent profiles
DOGBONE = true;     // boolean; no reentrant corners in constituent profiles
CLR = 0.20;        // mm per-face clearance, UNVERIFIED
PIN_D = 2;         // mm chosen plain steel wire pin diameter, not a measured spike standard
DRAW_CLR = 0.05;   // mm radial reduction of bought pin envelopes
PART = "all";      // post | beam | brace | pin_post | pin_beam | all | none
POSE = 0;          // fraction: 0 pinned/working; 0..0.3 pins out; 0.3..1 brace removed
$fn = 24;          // facets per pin/bore

module clamp_brace(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR,
        pin_d=PIN_D, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, facets=24) {
    $fn=facets;
    t=stock;
    pw=4*t;
    bd=5*t;
    h=18*t;
    lg=6*t;                    // page's 12-in coupon leg setting
    bw=2*t*sqrt(2);            // horizontal intercept width of a 2x4 at 45 deg
    y4=pw/2;
    z0=h-lg-y4;
    b0=y4+clr;
    b1=b0+3*t;
    head=lg+bd+y4;
    beam_end=head+bw+t/2;
    gap=t+2*clr;
    outer=gap/2+t;
    pin_len=2*outer+t/2;
    bore=pin_d+2*clr;
    // Pin centres are in both the leg strip and the respective plank, away from all edges.
    py=1.7*t;
    pz=z0+py-bw/2;
    by=lg+y4+bd/2+bw/2+clr;
    bz=h+bd/2+clr;
    pull=pin_len*min(1,POSE/0.3);
    slide=(beam_end+t)*max(0,(POSE-0.3)/0.7);
    assert(POSE>=0 && POSE<=1);
    assert(stock>0 && clr>0 && bit_d>0);
    assert(pin_d>2*draw_clr && bore<t/2, "pin bore too large for coupon stock");
    assert(b0<bw && b1<head, "block must join the flat foot without reaching the beam");
    assert(z0+b1<h, "block must stay below the beam during +y removal");
    assert(pz-bore/2>z0 && pz+bore/2<h, "post pin leaves post");
    assert(by-bore/2>y4 && by+bore/2<beam_end, "beam pin leaves beam");

    // A yz polygon, extruded in +x. Proper rotation preserves a right-handed frame.
    module yz(x0, depth) multmatrix([[0,0,1,x0],[1,0,0,0],[0,1,0,0],[0,0,0,1]])
        linear_extrude(height=depth) children();
    module bore_at(y,z) translate([-outer-1,y,z]) rotate([0,90,0])
        cylinder(d=bore,h=2*outer+2);
    module post() difference() {
        translate([-t/2,-y4,z0]) cube([t,pw,h-z0]);
        bore_at(py,pz);
    }
    module beam() difference() {
        translate([-t/2,-y4,h+clr]) cube([t,beam_end+y4,bd]);
        bore_at(by,bz);
    }
    module brace() difference() {
        union() {
            for (x=[-outer,gap/2]) yz(x,t)
                polygon([[0,z0],[bw,z0],[head+bw,h+bd],[head,h+bd]]);
            // Clip the page's projecting block to the leg's bottom plane. This creates a
            // common bed face and removes an unsupported ledge, without changing the straddle.
            // 0.1 mm overlap into each leg avoids coincident union faces.
            intersection() {
                yz(-gap/2-0.1,gap+0.2)
                    polygon([[b0,z0+b0-bw],[b1,z0+b1-bw],
                             [b1,z0+b1],[b0,z0+b0]]);
                translate([-outer,-y4,z0]) cube([2*outer,beam_end+2*y4,h+bd-z0]);
            }
        }
        bore_at(py,pz);
        bore_at(by,bz);
    }
    // Bought: plain unheaded round steel wire (ASTM A228 music wire), cut to the echoed length. No thread or head.
    module steel_wire_pin(y,z) translate([-pin_len/2-pull,y,z]) rotate([0,90,0])
        cylinder(d=pin_d-2*draw_clr,h=pin_len);
    if(PART=="all" || PART=="post") post();
    if(PART=="all" || PART=="beam") beam();
    if(PART=="all" || PART=="brace") translate([0,slide,0]) brace();
    if(PART=="all" || PART=="pin_post") steel_wire_pin(py,pz);
    if(PART=="all" || PART=="pin_beam") steel_wire_pin(by,bz);
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"post\",\"beam\",\"brace\",\"pin_post\",\"pin_beam\"],",
        "\"bear\":[[\"post\",\"beam\"],[\"post\",\"brace\"],[\"beam\",\"brace\"],",
        "[\"pin_post\",\"post\"],[\"pin_post\",\"brace\"],[\"pin_beam\",\"beam\"],[\"pin_beam\",\"brace\"]],",
        "\"moves\":[\"pin_post\",\"pin_beam\",\"brace\"],\"stays\":[\"post\",\"beam\",\"brace\"],",
        "\"motion_windows\":{\"brace_stays\":[[0,0.3]],\"brace_moves\":[0.3,1]},",
        "\"print\":{\"post\":\"+x\",\"beam\":\"+x\",\"brace\":\"+z\"},",
        "\"bought\":[\"pin_post\",\"pin_beam\"],\"clr\":",clr,"}"));
    if(EMIT) echo("DERIVED",str("stock=",t," scale=",t/50.8," leg_gap=",gap,
        " leg_thickness=",t," brace_width=",2*t," block_length_y=",3*t,
        " post_height=",h-z0," beam_length=",beam_end+y4," brace_height=",h+bd-z0,
        " pin_nominal_d=",pin_d," pin_cut_length=",pin_len," bore_d=",bore,
        " pin_radial_gap=",clr+draw_clr," block_post_gap=",clr,
        " pin_post_yz=",[py,pz]," pin_beam_yz=",[by,bz],
        " pin_pull=",pull," brace_slide=",slide," fit_verified=0"));
    if(EMIT) echo("CNC",str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
clamp_brace(EMIT=true,facets=$fn);
