// A8-02 · 楔钉榫 xiēdīng sǔn: three-piece curved chair-rail splice, mm.
// Load: tangential pull +/-x seats the opposed vertical hook abutments; the key
// bears on both square bores to prevent the transverse y slide that releases them.
// Source: web/model.js proportions (20 section, 80 radius, 16 half-lap, 4 bite, 6 key).
// MEASURED: nothing. Square key and stepped hooks are the page's teaching choices.
// Chosen here: consistent CLR gaps on all hook faces, router bore relief, staged travel.
// CNC: one setup per piece; lower rail machined from +z, upper from -z, key profiled flat.
// Step pockets run completely across the rail: no enclosed plan corners to relieve.
// Bore dogbones are centred INSIDE the cut-away; tenon/key corners remain square. 1/8 in bit:
// a 1/4 in bit's dogbones would remove the 6.4 mm bore's key-bearing walls at coupon size.
// No library required: polygon, linear_extrude and Boolean primitives only.
// PETG: lower rail bottom down (+z), upper rail top down (-z), key side down (+y).
// Outer rail faces are flat; pockets face up. Key prints lengthwise, not standing.
// Fit and strength UNVERIFIED; watch elephant foot, hook-root peel and short grain.
// POSE 0 locked; first withdraw key +z, then slide rails apart +/-y; no tensile release.
STOCK = 20;          // mm rail section; all proportions scale (88.9 for a nominal 4x4 section)
CLR = 0.20;          // mm per fitted face, absolute and UNVERIFIED
BIT_D = 3.175;       // mm router bit (1/8 in), absolute: leaves 1.9 mm of each bore wall flat
DOGBONE = true;      // boolean; false gives square hand-cut bore corners
SEGMENTS = 32;       // count, curve sampling across the complete coupon
PART = "all";        // lower_rail | upper_rail | key | all | none
POSE = 0;            // fraction 0..1: key extraction followed by transverse separation

module xieding_sun(stock=STOCK, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
                   segments=SEGMENTS, PART=PART, POSE=POSE, EMIT=false) {
    s=stock; c=clr; L=2.3*s; R=4*s; t=0.8*s; k=0.25*s; d=0.2*s;
    p=0.3*s; m=s/2; h=p/2+c; r=bit_d/2; eps=0.01;
    a=-t; b=-t+k; q=t-k+c; e=t-c;
    low=m-d-c/2; mid=m-c/2; high=m+d-c/2;
    key_travel=2*s; slide=1.5*s;
    lift=key_travel*min(1,POSE/0.5);
    shift=slide*max(0,(POSE-0.5)/0.5);
    arc=function(x) sqrt(R*R-x*x)-R;
    assert(s>0 && c>0 && POSE>=0 && POSE<=1);
    assert(segments>=16 && segments==floor(segments));
    assert(bit_d>0.1 && bit_d<=2*h, "cutter must fit the square bore");
    assert(low>=1.2 && k>2*c && p>1.2);
    assert(h + (dogbone ? r : 0) < s/2-1.2, "bore relief leaves insufficient cheek");

    module band() linear_extrude(s)
        polygon(concat(
            [for(i=[0:segments]) let(x=-L+2*L*i/segments) [x,arc(x)-m]],
            [for(i=[segments:-1:0]) let(x=-L+2*L*i/segments) [x,arc(x)+m]]));

    // A single stepped XZ polygon avoids merely touching unions at the hook roots.
    module lower_blank() intersection() {
        band();
        translate([0,2*s,0]) rotate([90,0,0]) linear_extrude(4*s)
            polygon([[-L,0],[e,0],[e,high],[q,high],[q,mid],
                     [b,mid],[b,low],[a,low],[a,s],[-L,s]]);
    }
    module bore() translate([0,0,-eps]) linear_extrude(s+2*eps) union() {
        square([2*h,2*h],center=true);
        // Offset toward the hole interior along each bisector; edge clears corner by .05.
        if(dogbone) for(sx=[-1,1],sy=[-1,1])
            translate([sx*(h-(r-0.05)/sqrt(2)),sy*(h-(r-0.05)/sqrt(2))])
                circle(r=r,$fn=48);
    }
    module lower() difference() { lower_blank(); bore(); }
    module upper() translate([0,0,s]) mirror([1,0,0]) mirror([0,0,1]) lower();

    if(PART=="all" || PART=="lower_rail") translate([0,-shift,0]) lower();
    if(PART=="all" || PART=="upper_rail") translate([0,shift,0]) upper();
    if(PART=="all" || PART=="key")
        translate([-p/2,-p/2,-0.2*s+lift]) cube([p,p,1.4*s]);

    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"lower_rail\",\"upper_rail\",\"key\"],\"bear\":[[\"lower_rail\",\"upper_rail\"],[\"key\",\"lower_rail\"],[\"key\",\"upper_rail\"]],\"moves\":[\"key\",\"lower_rail\",\"upper_rail\"],\"stays\":[\"lower_rail\",\"upper_rail\"],\"motion_windows\":{\"lower_rail_moves\":[0.5,1],\"lower_rail_stays\":[[0,0.5]],\"upper_rail_moves\":[0.5,1],\"upper_rail_stays\":[[0,0.5]]},\"clr\":",c,",\"print\":{\"lower_rail\":\"+z\",\"upper_rail\":\"-z\",\"key\":\"+y\"},\"bought\":[]}"));
    if(EMIT) echo("DERIVED",str("stock=",s," radius=",R," assembled_length=",2*L,
        " lap_length=",2*t," hook_bite=",d," hook_engagement=",2*d-c,
        " key=",p," key_length=",1.4*s," bore=",2*h," hook_face_gap=",c,
        " key_travel=",key_travel," key_lift=",lift," rail_side_travel=",shift,
        " release_stage=0.5 fit_verified=0 strength_verified=0"));
    if(EMIT) echo("CNC",str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",s,"}"));
}
xieding_sun(EMIT=true);
