// A6-03: full post, 45 degree shoulder-tenoned brace and retaining peg; no library.
// Compression follows brace -z into post's oblique seat; peg retains during reversal.
// Model frame: brace axis +z, transverse v = +x, peg axis +y; post is tilted 45 degrees.
// Source: web/model.js proportions; no cutaway. MEASURED: nothing; fit UNVERIFIED.
// Choices: round peg diameter .2*STOCK replaces the page's .15*STOCK square teaching peg.
// Shoulder gap = CLR for screening. 1/8 in bit: a 1/4 in bit's dogbones would leave
// 1.0 mm of the mortise's 10 mm locating walls flat.
// CNC setups: 1 post seat normal to brace axis, blind mortise; 2 post side, peg bore;
// 3 brace end held upright, shoulder/tenon profile; 4 brace side, peg bore.
// PETG: post seat face down (grow -z; the mortise opens on the bed, its blind end a
// bridge walled all round), brace far end down (grow -z), peg side down (grow +x).
// Brace end-down avoids a floating tenon when printed side-down; watch root layers.
// Coupon only: no timber strength, peg friction or structural tension capacity claimed.
STOCK = 32; // mm post section; -D STOCK=88.9 gives a 4x4, clearance never scales
BIT_D = 3.175; // mm router diameter (1/8 in, see header)
DOGBONE = true; // boolean; false for square-corner hand work
CLR = 0.20; // mm per face, UNVERIFIED
PART = "all"; // post | brace | peg | all | none
POSE = 0; // fraction 0..1: withdraw peg only; brace stays seated
FACETS = 48; // count circular facets

module brace_tenon_peg(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR,
                       PART=PART, POSE=POSE, facets=FACETS, EMIT=false) {
    k = sqrt(0.5);
    l = .6*stock;
    h = .3*stock;
    w = .4*stock;
    bh = .6*stock;
    bw = .8*stock;
    length = 2.3*stock;
    peg_d = .2*stock;
    bore_d = peg_d+2*clr;
    peg_length = 1.5*stock;
    peg_z = -l/2+clr;
    travel = 1.5*stock;
    eps = .01;
    r = bit_d/2;
    d = (r-.05)/sqrt(2);
    // Inverse of the page's uv mapping: page x,z -> model v,u.
    x0 = -.35*stock;
    z0 = 2.35*stock;
    function vu(x,z) = [k*(-(x-x0)+(z-z0)), k*((x-x0)+(z-z0))];
    assert(stock > 0 && clr > 0 && POSE >= 0 && POSE <= 1);
    assert(bore_d >= bit_d, "peg bore smaller than router bit");
    assert((h-bore_d)/2 >= 1.2, "tenon wall around peg under 1.2 mm");
    assert(!dogbone || bit_d < min(w+2*clr,h+2*clr), "bit exceeds mortise width");
    assert(l/2 > bore_d/2+clr, "peg bore breaks tenon end");

    module along_y(depth) rotate([90,0,0]) linear_extrude(depth,center=true) children();
    // Reusable mortise cutter: z=0 seat, axial blind depth l+clr.
    module mortise_cut() translate([0,0,-l-clr])
        linear_extrude(l+clr+eps) union() {
            square([h+2*clr,w+2*clr],center=true);
            if (dogbone) for (sx=[-1,1], sy=[-1,1])
                translate([sx*(h/2+clr-d),sy*(w/2+clr-d)]) circle(d=bit_d,$fn=facets);
        }
    module bore_cut(depth) translate([0,0,peg_z]) along_y(depth)
        circle(d=bore_d,$fn=facets);
    module post() difference() {
        along_y(stock) polygon([
            vu(-stock,0),vu(0,0),vu(0,2*stock),
            vu(-.7*stock,2.7*stock),vu(-stock,2.7*stock)]);
        mortise_cut();
        bore_cut(stock+2*eps);
    }
    module brace() difference() {
        union() {
            translate([-bh/2,-bw/2,clr]) cube([bh,bw,length]);
            translate([-h/2,-w/2,-l+clr]) cube([h,w,l+eps]);
        }
        bore_cut(bw+2*eps);
    }
    module peg() translate([0,-travel*POSE,peg_z]) along_y(peg_length)
        circle(d=peg_d,$fn=facets);

    if (PART == "post" || PART == "all") post();
    if (PART == "brace" || PART == "all") brace();
    if (PART == "peg" || PART == "all") peg();
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"brace\",\"peg\"],\"bear\":[[\"post\",\"brace\"],[\"post\",\"peg\"],[\"brace\",\"peg\"]],\"moves\":[\"peg\"],\"stays\":[\"post\",\"brace\"],\"clr\":",clr,",\"print\":{\"post\":\"-z\",\"brace\":\"-z\",\"peg\":\"+x\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("stock=",stock," tenon=",w,"x",h,"x",l,
        " mortise=",w+2*clr,"x",h+2*clr," depth=",l+clr,
        " engagement=",l-clr," shoulder_gap=",clr," shoulder_area=",bw*bh-w*h,
        " peg_d=",peg_d," bore_d=",bore_d," peg_length=",peg_length,
        " peg_wall=",(h-bore_d)/2," withdrawal=",travel*POSE," fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":4,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
brace_tenon_peg(EMIT=true);
