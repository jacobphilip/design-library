// A2-21 Bed bolt, knock-down: two whole rim coupons, from web/model.js (not its cutaway).
// Load: end-rim tail bears downward on the side-rim lip; bolt tension draws end grain
// to the rabbet floor. Washer bears on counterbore floor; square nut on round pocket wall.
// Source proportions: 38.1 x 184.15 stock, 200 long, 12.7 rabbet and lip; default 1:3.
// MEASURED: nothing. CLR=0.20 mm per face UNVERIFIED. No strength claim for printed rims.
// Choices: full-size ISO 4017 M5x50 bolt, DIN 557 M5 square nut (8 AF x 4),
// ISO 7089 M5 washer (10 OD x 5.3 ID x 1). Hardware availability/fit unverified.
// Choices for M5: 11 mm counterbore, 6 mm deep, 14 mm round pocket, 2 mm bolt projection.
// Pocket belongs in END rim, as source geometry shows (grade prose calls it side rim).
// BOSL2 screw_hole supplies clearance bores; no threads drawn, hardware is plain envelopes.
// CNC setups: side inner face rabbet; side outer face counterbore/bore; end inner face (+y)
// round pocket and through-profile notch; end held upright for the end-grain bore. Four total.
// Rabbet/notch inside corners relieved in cut-away for BIT_D; round bores need no dogbones.
// PETG fit coupon: side bottom down (+z), end outside broad face down (+y), pocket up.
// TEARDROP gives the side counterbore a 45 deg print roof (above the washer, bears nothing).
// POSE withdraws bolt and washer only; both rims and nut remain seated under gravity.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
STOCK = 12.7;       // mm rim thickness; STOCK=38.1 restores full-size 2x8 proportions
BIT_D = 6.35;      // mm router bit, absolute (not scaled)
DOGBONE = true;    // boolean: false for square hand-cut inside corners
CLR = 0.20;        // mm per face, UNVERIFIED; never scales
DRAW_CLR = 0.05;   // mm bought envelope undersize per seating face
BOLT_L = 50;       // mm ISO 4017 M5 length under head; choose longer hardware for larger STOCK
CB_D = 11;         // mm counterbore diameter, chosen for M5 head/washer
CB_DEPTH = 6;      // mm counterbore depth, chosen for M5 hardware
POCKET_D = 14;     // mm round cross-pocket diameter, chosen for DIN 557 M5 nut
TEARDROP = true;   // boolean: print-only 45 deg roof on the side counterbore; false = round, as drilled in wood
PART = "all";      // side_rim | end_rim | bolt | square_nut | washer | all | none
POSE = 0;          // fraction 0 assembled, 1 bolt/washer withdrawn clear of side rim
$fn = 48;          // count circle facets

module bed_bolt(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR, draw_clr=DRAW_CLR,
        bolt_l=BOLT_L, cb_d=CB_D, cb_depth=CB_DEPTH, pocket_d=POCKET_D, teardrop=TEARDROP,
        PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    $fn=FACETS;
    s=stock; h=184.15/38.1*s; len=200/38.1*s; rab=s/3; lip=s/3;
    yb=s/2; zb=h/2; cb_floor=-s+cb_depth;
    af=8; nt=4; wt=1; hd=8; hh=3.5; d=5; wid=5.3; wod=10;
    xu=cb_floor-wt-2*clr; xe=xu+bolt_l; xn=xe-2-nt;
    radius=pocket_d/2;
    // Round pocket's near wall is CLR before the nut's two leading corners.
    pc=xn+sqrt(radius*radius-pow(af/2+clr,2))-clr;
    yf=yb-af/2-clr;
    travel=xe+s+2; delta=travel*POSE;
    relief=(bit_d/2-0.05)/sqrt(2);
    eps=0.01;
    assert(POSE>=0 && POSE<=1 && clr>0 && draw_clr>0);
    assert(radius>af/2+clr && bit_d>0.1);
    assert(s-rab-cb_depth>=2, "counterbore leaves less than 2 mm under washer");
    assert(yf>=1.2 && h/2-radius>=1.2, "nut pocket leaves insufficient rim");
    assert(pc-radius>clr+1.2 && pc+radius<len-1.2, "choose bolt length for STOCK");
    assert(xu-hh>=-s && cb_d>wod+2*clr, "head not recessed or washer cannot enter");
    assert(rab>clr && lip>clr && len>s+clr+bit_d);

    module along_x(x,y,z,l) translate([x,y,z]) rotate([0,90,0]) children();
    module bore(x,l) along_x(x,yb,zb,l)
        screw_hole("M5", head="none", thread=false, l=l, anchor=BOTTOM,
                   hole_oversize=2*clr, $slop=0);
    module side_rim() difference() {
        translate([-s,0,0]) cube([s,len,h]);
        // Stopped rabbet, open on y=0 and z=h. Leave the bearing lip intact.
        translate([-rab,-eps,lip]) cube([rab+eps,s+clr+eps,h-lip+eps]);
        if(dogbone) along_x(-rab-eps,s+clr-relief,lip+relief,rab+2*eps)
            cylinder(d=bit_d,h=rab+2*eps);
        bore(-s-eps,s+2*eps);
        // Counterbore; its teardrop apex points +z, the print's build direction.
        translate([-s-eps,yb,zb]) rotate([90,0,90]) linear_extrude(cb_depth+eps) hull() {
            circle(d=cb_d);
            if(teardrop) translate([0,cb_d/2*sqrt(2)-0.005]) square(0.01,center=true);
        }
    }
    module end_rim() difference() {
        translate([-rab+clr,0,0]) cube([len+rab-clr,s,h]);
        // Tail sits CLR above lip; end grain CLR from rabbet floor and shoulder.
        translate([-rab-eps,-eps,-eps]) cube([rab+clr+eps,s+2*eps,lip+clr+eps]);
        if(dogbone) translate([clr-relief,-eps,lip+clr-relief]) rotate([-90,0,0])
            cylinder(d=bit_d,h=s+2*eps);
        bore(-rab-eps,pc+radius+rab+2*eps);
        // Circular pocket bored from inside (+y), floor captures a flat of square nut.
        translate([pc,yf,zb]) rotate([-90,0,0]) cylinder(d=pocket_d,h=s-yf+eps);
    }
    module washer() translate([-delta,0,0]) along_x(cb_floor-wt-clr+draw_clr,yb,zb,wt)
        difference() {
            cylinder(d=wod-2*draw_clr,h=wt-2*draw_clr);
            translate([0,0,-eps]) cylinder(d=wid+2*draw_clr,h=wt+2*eps);
        }
    module bolt() translate([-delta,0,0]) union() {
        along_x(xu,yb,zb,bolt_l) cylinder(d=d-2*draw_clr,h=bolt_l-draw_clr);
        along_x(xu-hh+draw_clr,yb,zb,hh) rotate([0,0,30])
            cylinder(d=(hd-2*draw_clr)/cos(30),h=hh-draw_clr);
    }
    module square_nut() difference() {
        translate([xn+draw_clr,yb-af/2+draw_clr,zb-af/2+draw_clr])
            cube([nt-2*draw_clr,af-2*draw_clr,af-2*draw_clr]);
        // Thread-free envelope bore clears bolt; a real bought nut supplies the thread.
        along_x(xn-eps,yb,zb,nt+2*eps) cylinder(d=d+2*clr,h=nt+2*eps);
    }
    if(PART=="side_rim" || PART=="all") side_rim();
    if(PART=="end_rim" || PART=="all") end_rim();
    if(PART=="bolt" || PART=="all") bolt();
    if(PART=="square_nut" || PART=="all") square_nut();
    if(PART=="washer" || PART=="all") washer();
    if(EMIT) echo("MANIFEST",str("{\"parts\":[\"side_rim\",\"end_rim\",\"bolt\",\"square_nut\",\"washer\"],\"bear\":[[\"side_rim\",\"end_rim\"],[\"side_rim\",\"washer\"],[\"bolt\",\"washer\"],[\"square_nut\",\"end_rim\"],[\"bolt\",\"square_nut\"]],\"moves\":[\"bolt\",\"washer\"],\"stays\":[\"side_rim\",\"end_rim\",\"square_nut\"],\"clr\":",clr,",\"print\":{\"side_rim\":\"+z\",\"end_rim\":\"+y\"},\"bought\":[\"bolt\",\"square_nut\",\"washer\"]}"));
    if(EMIT) echo("DERIVED",str("scale=",s/38.1," stock=",s," height=",h," length=",len,
        " rabbet_depth=",rab," lip=",lip," tail_overlap=",rab-clr," bore_d=",d+2*clr,
        " counterbore=",cb_d," counterbore_depth=",cb_depth," washer_wall=",s-rab-cb_depth,
        " pocket_d=",pocket_d," pocket_center_x=",pc," pocket_floor_y=",yf,
        " nut_x=",xn," bolt_length=",bolt_l," thread_engagement_nominal=",nt,
        " bolt_projection=",xe-xn-nt," withdrawal=",travel," fit_verified=0 strength_verified=0"));
    if(EMIT) echo("CNC",str("{\"setups\":4,\"bit\":",bit_d,",\"stock\":",s,"}"));
}
bed_bolt(EMIT=true, FACETS=$fn);
