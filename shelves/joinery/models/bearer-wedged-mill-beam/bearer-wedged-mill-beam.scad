// A6-75 bed-stone bearer wedged into a mill-beam side pocket. Dimensions in mm.
// Load -z: bearer underside bears on pocket floor; wedge thrust -x seats bearer at x=0 wall.
// Sources: local web/model.js and INDEX.md; HAER PA-64 dimensions transcribed there, not remeasured.
// MEASURED here: nothing. Source beam 11x18 in, bearer 16.5x5.5, pocket 19.75x5 deep.
// Assumed in source: 1:6 taper and matching end wall; coupon lengths 40/28 in, wedge tail 3 in.
// Chosen: SCALE=2.5 mm/in, nominal CLR gaps on all fitted faces; fit and friction UNVERIFIED.
// POSE 0 seated nominal fit; POSE 1 wedge withdrawn. Bearer stays; no decorative bearer explosion.
// Driving beyond nominal fit takes up clearance; elastic preload/withdrawal resistance not simulated.
// CNC one setup per piece: beam +y from side face y=0; bearer/wedge profiles from +z.
// The pocket's 1:6 end wall leans 9.5 deg off the bit axis y, so a straight bit only steps it:
// rough it in depth passes, then pare that wall and its two dogbones true with a chisel (or a 9.5 deg tapered bit).
// No library; elementary solids only. DOGBONE=false is the square-cornered hand-cut version.
// PETG: beam rear face y=mw down (growth -y), pocket up; bearer/wedge underside down (+z).
// Reorient individual exports onto bed; watch elephant foot, wedge friction and floor layer adhesion.
// This is a fit coupon, not a rated millstone support; no hardware required.
SCALE = 2.5;          // mm/in; full size -D SCALE=25.4; source coupon scale 2.5
STOCK = 11*SCALE;     // mm beam width; all timber proportions follow STOCK (full size 279.4)
BIT_D = 6.35;         // mm router diameter, not scaled
DOGBONE = true;       // boolean inside-corner relief
CLR = 0.20;           // mm per face, UNVERIFIED, never scaled
TAPER = 1/6;          // mm/mm estimated source wedge slope
PART = "all";        // beam | bearer | wedge | all | none
POSE = 0;             // fraction 0 seated, 1 wedge withdrawn along -y
FACETS = 48;          // count dogbone circle facets
EPS = 0.01;           // mm cutter overshoot

module bearer_wedged_mill_beam(stock=STOCK, bit_d=BIT_D, dogbone=DOGBONE, clr=CLR,
        taper=TAPER, PART=PART, POSE=POSE, facets=FACETS, eps=EPS, EMIT=false) {
    k = stock/11;
    bw = 16.5*k;
    bh = 5.5*k;
    md = 18*k;
    dp = 5*k;
    mouth = 19.75*k;
    beam_l = 40*k;
    bearer_l = 28*k;
    tail = 3*k;
    floor_z = 7*k;
    roof_z = floor_z+bh+2*clr;
    x0 = -(beam_l-mouth)/2;
    right_back = mouth-dp*taper;
    normal_gap_x = clr*sqrt(1+taper*taper);
    wedge_left = bw+2*clr;
    wedge_tip_y = dp-clr;
    travel = dp+tail;
    r = bit_d/2;
    inset = (r-0.05)/sqrt(2);
    assert(POSE >= 0 && POSE <= 1, "POSE must be 0..1");
    assert(PART == "all" || PART == "none" || PART == "beam" || PART == "bearer" || PART == "wedge");
    assert(clr > 0 && bit_d > 0.1 && taper > 0);
    assert(wedge_tip_y > 0 && right_back-normal_gap_x > wedge_left, "wedge tip disappears");
    assert(stock > dp && md > roof_z && floor_z > 0);
    assert(2*inset < min(bh+2*clr, right_back), "router too large for pocket");
    assert(x0 < -r && x0+beam_l > mouth+r, "dogbones break beam ends");
    assert(floor_z > r && md-roof_z > r, "dogbones break beam faces");

    // Tool cuts from y=0 into +y. In xz each circle's center lies on the inward
    // corner bisector at radius-0.05; its edge reaches 0.05 beyond the corner.
    // Shear along y tracks the right wall x=mouth-y*taper without an undercut.
    module corner_relief(right=false, upper=false) {
        cx = right ? mouth-inset : inset;
        cz = upper ? roof_z-inset : floor_z+inset;
        multmatrix([[1,right ? -taper : 0,0,0],[0,1,0,0],[0,0,1,0],[0,0,0,1]])
            translate([cx,-eps,cz]) rotate([-90,0,0])
                cylinder(r=r, h=dp+eps, $fn=facets);
    }
    module pocket_cut() {
        translate([0,0,floor_z]) linear_extrude(bh+2*clr)
            polygon([[0,-eps],[mouth+eps*taper,-eps],[right_back,dp],[0,dp]]);
        if (dogbone) for (a=[false,true], b=[false,true]) corner_relief(a,b);
    }
    module beam() difference() {
        translate([x0,0,0]) cube([beam_l,stock,md]);
        pocket_cut();
    }
    module bearer() translate([clr,-bearer_l,floor_z+clr])
        cube([bw,bearer_l+dp-clr,bh]);
    module wedge() translate([0,-travel*POSE,floor_z+clr]) linear_extrude(bh)
        polygon([[wedge_left,-tail],
                 [mouth+tail*taper-normal_gap_x,-tail],
                 [mouth-wedge_tip_y*taper-normal_gap_x,wedge_tip_y],
                 [wedge_left,wedge_tip_y]]);

    if (PART == "all" || PART == "beam") beam();
    if (PART == "all" || PART == "bearer") bearer();
    if (PART == "all" || PART == "wedge") wedge();
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"beam\",\"bearer\",\"wedge\"],\"bear\":[[\"beam\",\"bearer\"],[\"bearer\",\"wedge\"],[\"beam\",\"wedge\"]],\"moves\":[\"wedge\"],\"stays\":[\"beam\",\"bearer\"],\"clr\":",clr,",\"print\":{\"beam\":\"-y\",\"bearer\":\"+z\",\"wedge\":\"+z\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("mm_per_in=",k," beam=",[beam_l,stock,md],
        " bearer=",[bw,bearer_l+dp-clr,bh]," pocket_mouth=",mouth," pocket_depth=",dp,
        " floor=",floor_z," roof=",md-roof_z," rear_wall=",stock-dp,
        " engagement=",dp-clr," wedge_width_mouth=",mouth-normal_gap_x-wedge_left,
        " wedge_width_tip=",mouth-wedge_tip_y*taper-normal_gap_x-wedge_left,
        " taper=",taper," normal_gap=",clr," wedge_travel=",travel,
        " clearance_takeup_drive=",(clr+normal_gap_x)/taper," fit_verified=0 friction_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":1,\"bit\":",bit_d,",\"stock\":",stock,"}"));
}
bearer_wedged_mill_beam(EMIT=true);
