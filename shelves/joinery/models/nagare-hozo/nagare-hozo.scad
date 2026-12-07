// A3-27 Nagare-hozo: beam drops -Z into an open, through sloped slot in the post.
// Load -Z bears on the sloped floor; +X withdrawal requires lifting; shoulders take -X compression.
// Source: web/model.js: stock 20, post 80, beam body 70, tenon 8, indent 7, seat 30 mm.
// MEASURED: nothing. Source proportions retained; no external library, only primitives.
// Choices: shoulder CLR gap; tenon extended CLR to meet it; floor CLR measured normal to slope.
// CLR is absolute, UNVERIFIED. POSE is vertical removal, not a claim of tensile retention.
// CNC hand: saw/chisel finish both sloped floors. No router-only setup can make this joint.
// DOGBONE relieves the beam's two vertical reentrant shoulder corners; slot is through X,
// with no inside vertical plan corners. DOGBONE=false restores the square hand-cut version.
// Print PETG: post foot down (+z); beam flat top down (-z), tenon and body start on bed.
// Watch elephant foot at cheeks, slope fit and layer strength; this is a fit coupon.
// STOCK scales all source proportions, not clearance or cutter; STOCK=88.9 represents a 4x4.
STOCK = 20;          // mm square member section; 88.9 mm full-size 4x4
CLR = 0.20;          // mm per face, UNVERIFIED; does not scale
BIT_D = 6.35;        // mm router bit diameter
DOGBONE = true;      // bool shoulder corner relief; false for square hand work
PART = "all";        // beam | post | all | none
POSE = 0;            // fraction 0 assembled, 1 beam lifted clear
$fn = 48;            // facets per relief circle

module nagare_hozo(stock=STOCK, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
                  PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    s = stock;
    ph = 4*s;
    bl = 3.5*s;
    t = 0.4*s;
    indent = 0.35*s;
    seat = 1.5*s;
    m = indent/s;
    gap_z = clr*sqrt(1 + m*m);
    zb = seat + gap_z;
    zt = zb + s;
    shoulder = s + clr;
    slot = t + 2*clr;
    travel = ph - zb + s*0.2;
    r = bit_d/2;
    // Centre inside the removed cheek, on its 90-degree bisector.
    d = (r - 0.05)/sqrt(2);
    assert(s > 0 && clr >= 0 && bit_d > 0.1);
    assert(POSE >= 0 && POSE <= 1);
    assert(PART == "beam" || PART == "post" || PART == "all" || PART == "none");
    assert((s-slot)/2 >= 1.2, "post cheek too thin");
    assert(!dogbone || (d < s && d + r < (s-t)/2), "cutter too large for shoulder cheek");

    module xz(width) translate([0, width/2, 0]) rotate([90,0,0])
        linear_extrude(height=width) children();
    module post() difference() {
        translate([0,-s/2,0]) cube([s,s,ph]);
        // Extrapolated floor: cutting polygon passes through both post faces.
        xz(slot) polygon([[-s,seat-m*s],[2*s,seat+2*m*s],[2*s,ph+s],[-s,ph+s]]);
    }
    module beam() translate([0,0,travel*POSE]) difference() {
        union() {
            // Both use the same polygon coordinates at their common top and shoulder.
            xz(s) polygon([[shoulder,zb],[shoulder+bl,zb],[shoulder+bl,zt],[shoulder,zt]]);
            xz(t) polygon([[0,zb],[shoulder,zb+m*shoulder],[shoulder,zt],[0,zt]]);
        }
        if (dogbone) for (sign=[-1,1])
            translate([shoulder-d,sign*(t/2+d),zb-s])
                cylinder(r=r,h=3*s,$fn=FACETS);
    }
    if (PART == "post" || PART == "all") post();
    if (PART == "beam" || PART == "all") beam();
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"beam\",\"post\"],\"bear\":[[\"beam\",\"post\"]],\"moves\":[\"beam\"],\"stays\":[\"post\"],\"clr\":",clr,",\"print\":{\"beam\":\"-z\",\"post\":\"+z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("stock=",s," post_height=",ph," beam_body=",bl,
        " tenon_thickness=",t," slot_width=",slot," cheek=",(s-slot)/2," indent=",indent,
        " seat=",seat," slope_deg=",atan(m)," floor_gap_normal=",clr," floor_gap_z=",gap_z,
        " shoulder_gap=",clr," engagement_x=",s," floor_area=",s*sqrt(1+m*m)*t,
        " lift_travel=",travel," lift=",travel*POSE," dogbone=",dogbone," fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":0,\"bit\":",bit_d,",\"stock\":",s,"}"));
}
nagare_hozo(EMIT=true, FACETS=$fn);
