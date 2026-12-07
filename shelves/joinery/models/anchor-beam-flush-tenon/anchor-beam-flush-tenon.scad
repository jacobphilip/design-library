// A6-87: anchor-beam through-tenon cut flush, pinned; four printed coupon parts.
// Load -z: tenon underside to mortise floor; outward +y: pins in shear at bores;
// inward -y: beam shoulders to post inner face. No external library.
// Source proportions: web/model.js and INDEX.md, 9 in post, 10 x 12 in beam.
// MEASURED: nothing. Tenon 3 in and two 1 in pins are the page's assumptions.
// Choice: aligned bores, no drawbore (rigid printed pins); CLR is UNVERIFIED.
// POSE: 0 assembled; first half withdraws pins +x, second withdraws beam -y.
// CNC setups: post inner y face, through mortise; post x face, cross bores (drilled);
// beam z face, shoulder/tenon profile; beam x face, cross bores (drilled); pin stock end, profile.
// Five setups across the separate workpieces; DOGBONE=false is hand-cut geometry.
// 1/8 in bit: a 1/4 in bit's dogbones (4.49 mm along each wall) would remove the 7.07 mm mortise floor at coupon size.
// The mortise roof (it bears nothing) is a 45° gable, its apex the bit's radius, so the post prints standing.
// Print PETG: post +z (on its foot end; inner face down leaves a 5.4 mm ledge), beam +z
// (broad outline flat), pins +x (ends down). Watch the small bores and elephant foot.
// Default 20 mm stock is a fit coupon, not a structural strength test.
STOCK = 20; // mm post width; full-size 9 in post: -D STOCK=228.6
CLR = 0.20; // mm per face, UNVERIFIED; never scales
BIT_D = 3.175; // mm router bit diameter (1/8 in), never scales
DOGBONE = true; // boolean CNC corner relief
PART = "all"; // post | beam | pin_a | pin_b | all | none
POSE = 0; // fraction 0..1: staged disassembly
FACETS = 64; // count cylindrical facets

module anchor_beam_flush_tenon(stock=STOCK, clr=CLR, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, facets=FACETS, EMIT=false) {
    k=stock/9;
    bw=10*k; bd=12*k; t=3*k; pd=k;
    bl=16*k; lo=-10*k; hi=bd+12*k;
    r=bit_d/2; a=(r-0.05)/sqrt(2);
    pin_pull=(stock+2*clr)*min(1,2*POSE);
    beam_pull=(stock+bl/2)*max(0,2*POSE-1);
    eps=0.01;
    assert(POSE>=0 && POSE<=1);
    assert(clr>0 && bit_d>0.1 && facets>=32);
    assert(stock/2-t/2-clr>1.2 && pd>=1.2, "coupon too small");
    assert(!dogbone || (r<5*k && r<t+2*clr), "bit too large for coupon");
    assert(!dogbone || t/2+clr >= r*sqrt(2), "mortise too narrow for the gabled roof");
    assert(PART=="all" || PART=="none" || PART=="post" || PART=="beam" || PART=="pin_a" || PART=="pin_b");
    module x_bore(z) translate([-stock,stock/2,z]) rotate([0,90,0])
        cylinder(d=pd+2*clr,h=2*stock,$fn=facets);
    module post() difference() {
        translate([-stock/2,0,lo]) cube([stock,stock,hi-lo]);
        translate([-t/2-clr,-eps,-clr]) cube([t+2*clr,stock+2*eps,bd+2*clr]);
        // Bit centers lie inside the rectangular cut-away, on its corner bisectors.
        if (dogbone) for (sx=[-1,1], sz=[-1,1])
            translate([sx*(t/2+clr-a),-eps,sz<0 ? -clr+a : bd+clr-a])
                rotate([-90,0,0]) cylinder(r=r,h=stock+2*eps,$fn=facets);
        for (z=[bd/3,2*bd/3]) x_bore(z);
        // Non-bearing roof: 45° gable over the mortise, apex rounded to the bit, so standing it has no flat ceiling.
        if (dogbone) translate([0,stock+eps,0]) rotate([90,0,0]) linear_extrude(stock+2*eps) hull() {
            translate([-t/2-clr,bd+clr-eps]) square([t+2*clr,eps]);
            translate([0,bd+clr+t/2+clr-r*sqrt(2)]) circle(r=r,$fn=facets);
        }
    }
    module beam() difference() {
        // Deliberate overlap inside body: one connected solid at tenon root.
        union() {
            translate([-bw/2,-bl,0]) cube([bw,bl-clr,bd]);
            translate([-t/2,-bl/2,0]) cube([t,stock+bl/2,bd]);
        }
        for (z=[bd/3,2*bd/3]) x_bore(z);
        // Reentrant shoulder corners: centers in the open space outside the tenon.
        if (dogbone) for (sx=[-1,1])
            translate([sx*(t/2+a),-clr+a,-eps]) cylinder(r=r,h=bd+2*eps,$fn=facets);
    }
    module pin(z) translate([-stock/2+pin_pull,stock/2,z]) rotate([0,90,0])
        cylinder(d=pd,h=stock,$fn=facets);
    if (PART=="post" || PART=="all") post();
    if (PART=="beam" || PART=="all") translate([0,-beam_pull,0]) beam();
    if (PART=="pin_a" || PART=="all") pin(bd/3);
    if (PART=="pin_b" || PART=="all") pin(2*bd/3);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"beam\",\"pin_a\",\"pin_b\"],\"bear\":[[\"post\",\"beam\"],[\"pin_a\",\"post\"],[\"pin_a\",\"beam\"],[\"pin_b\",\"post\"],[\"pin_b\",\"beam\"]],\"moves\":[\"pin_a\",\"pin_b\",\"beam\"],\"stays\":[\"post\",\"beam\"],\"motion_windows\":{\"beam_stays\":[[0,0.5]],\"beam_moves\":[0.5,1]},\"clr\":",clr,",\"print\":{\"post\":\"+z\",\"beam\":\"+z\",\"pin_a\":\"+x\",\"pin_b\":\"+x\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED",str("stock=",stock," post_height=",hi-lo," beam_width=",bw," beam_depth=",bd," beam_body_length=",bl-clr," tenon_thickness=",t," mortise_width=",t+2*clr," mortise_height=",bd+2*clr," mortise_floor_flat=",t+2*clr-(dogbone ? 2*(a+sqrt(r*r-a*a)) : 0)," engagement=",stock," end_proud=0 pin_d=",pd," bore_d=",pd+2*clr," pin_length=",stock," pin_levels=",[bd/3,2*bd/3]," shoulder_gap=",clr," pin_pull=",pin_pull," beam_pull=",beam_pull," fit_verified=0"));
    if (EMIT) echo("CNC",str("{\"setups\":5,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
anchor_beam_flush_tenon(EMIT=true);
