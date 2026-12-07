// F4-03 stubby-driver well, an overhead coupon. mm. 2026-10-19. One printed host: floor, well, back wall, ceiling.
// Load: tension +Z in the #8 wood screw; its head bears down on the well floor (z=FLOOR), the floor's underside
// on the wood. The ceiling carries nothing: it is the overhead that a stubby PH2 passes under and a 200 mm driver can't.
// Geometry and defaults are web/model.js's (Ø24 x 18 well, 78 overhead, 6 ceiling, wall at 20, handle Ø32 x 45 +
// 25 blade). No library: cube/cylinder/polygon. Choices, not the page's: whole bodies (the page is a half section),
// DEPTH 40 so the teardrop well stays in the host, a square well block for the page's Ø32 ring, the wood a 19 mm
// board (60 x 40), the page's plate tail dropped (the 200 mm driver stands beside, tip level with the stubby's).
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (hole and wood bore). The stubby (Wera Kraftform Stubby /
// Wiha Stubby class, ISO 8764 PH2) and the cabinet driver are nominal envelopes; measure the tool you own.
// The #8 head is drawn as the page's flat Ø8 x 3 envelope; no threads, no PH recess. Torque/cam-out unknown.
// POSE 0 is the stubby seated on the head (working); 0-.4 lifts it to the rim, .4-1 slides it out +X under the
// ceiling to park: the approach, read backwards. The well axis is the screw axis; the stubby only moves.
// Print (PETG): on its side, -y face down (+y): the C-profile lies flat, floor, wall and ceiling are all walls, so
// the 48 mm ceiling is no bridge. The well and the screw hole print as horizontal holes, teardropped to +y (45°
// roofs). Bed footprint 54 x 106, 40 tall. Watch the ceiling's free end for wobble near the top.
WELL_D = 24;        // mm well bore
WELL_H = 18;        // mm well depth, floor to rim
FLOOR = 4;          // mm floor under the head (10 lines on 0.4)
BLOCK = 32;         // mm square well block across x (page outer_r 16)
DEPTH = 40;         // mm host and wood along y
HOLE_D = 4.5;       // mm #8 clearance through the floor (page hole_r 2.25)
SHANK_D = 4.1;      // mm #8 wood screw major, drawn (page shaft_r 2.05)
HEAD_D = 8;         // mm #8 head envelope (page head_r 4)
HEAD_H = 3;         // mm head height
ENGAGE = 10;        // mm thread into the wood
WOOD_T = 19;        // mm wood board thickness (a 1x, chosen)
WOOD_L = 60;        // mm wood board along x (chosen)
OVERHEAD = 78;      // mm well rim to ceiling underside
CEIL_T = 6;         // mm ceiling thickness
CEIL_X = 28;        // mm ceiling reach past the axis (+x)
WALL_X = 20;        // mm back wall inner face from the axis (-x)
WALL_T = 6;         // mm back wall thickness
HANDLE_OD = 32;     // mm stubby handle OD (nominal)
HANDLE_L = 45;      // mm stubby handle length incl. flare (nominal)
BLADE = 25;         // mm stubby blade, tip to flare (nominal)
TIP_R = 1;          // mm PH2 tip envelope radius at the point
BIT_R = 3;          // mm blade radius
NECK_R = 6;         // mm handle neck radius, start of the flare
FLARE = 8;          // mm flare length
STD_BLADE = 100;    // mm cabinet driver blade (nominal)
STD_HANDLE_R = 15;  // mm cabinet driver handle radius (nominal)
STD_HANDLE_L = 100; // mm cabinet driver handle length (nominal)
STD_X = -46;        // mm cabinet driver axis, beside the back wall
GAP = 2;            // mm stubby tip over the rim while it slides
PARK = 50;          // mm stubby axis at POSE 1
CLR = 0.20;         // mm clearance per face, hole and wood bore, UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal on a face it seats on
PART = "all";       // host | screw | wood | stubby | standard | all | none
POSE = 0;           // 0 stubby seated on the head; .4 lifted to the rim; 1 parked outside the overhang
$fn = 64;

module stubby_well(well_d=WELL_D, well_h=WELL_H, floor_t=FLOOR, block=BLOCK, depth=DEPTH, hole_d=HOLE_D,
        shank_d=SHANK_D, head_d=HEAD_D, head_h=HEAD_H, engage=ENGAGE, wood_t=WOOD_T, wood_l=WOOD_L,
        overhead=OVERHEAD, ceil_t=CEIL_T, ceil_x=CEIL_X, wall_x=WALL_X, wall_t=WALL_T, handle_od=HANDLE_OD,
        handle_l=HANDLE_L, blade=BLADE, tip_r=TIP_R, bit_r=BIT_R, neck_r=NECK_R, flare=FLARE,
        std_blade=STD_BLADE, std_handle_r=STD_HANDLE_R, std_handle_l=STD_HANDLE_L, std_x=STD_X, gap=GAP,
        park=PARK, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    rim = floor_t + well_h;  zc = rim + overhead;  hr = handle_od/2;  ls = blade + handle_l;
    head_z = floor_t + draw_clr;  top = head_z + head_h;  seat = top + draw_clr;   // stubby tip at rest
    z_in = rim + gap;  lstd = std_blade + std_handle_l;
    axial = zc - (z_in + ls);  radial = wall_x - hr;  access = min(axial, radial);
    std_short = zc - (z_in + lstd);   // negative: the cabinet driver needs that much more overhead
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    tz = seat + (z_in - seat)*win(0, 0.4);  tx = park*win(0.4, 1);
    x0 = -wall_x - wall_t;
    assert(POSE >= 0 && POSE <= 1);
    assert(axial > 0, "stubby blocked by the ceiling");
    assert(radial > 0, "stubby handle blocked by the back wall");
    assert(block/2 < wall_x, "well block runs into the back wall");
    assert(park - hr > ceil_x, "parked stubby still under the ceiling");
    assert(std_x + std_handle_r < x0, "cabinet driver stands in the back wall");
    assert(well_d/2*sqrt(2) < depth/2 - 1.2, "teardrop well breaks out of the host");

    // a vertical hole whose section is a teardrop pointing +y, so it prints as a 45° roof lying on its side
    module tear(d, h) linear_extrude(h) hull() { circle(d=d); translate([0, d/2*sqrt(2) - 0.005]) square(0.01, center=true); }
    module host() difference() {
        union() {
            translate([x0, -depth/2, 0]) cube([wall_t, depth, zc + ceil_t]);
            translate([-wall_x - 0.01, -depth/2, zc]) cube([wall_x + ceil_x + 0.01, depth, ceil_t]);
            translate([-wall_x - 0.01, -depth/2, 0]) cube([wall_x - block/2 + 0.02, depth, floor_t]);
            translate([-block/2, -depth/2, 0]) cube([block, depth, rim]);
        }
        translate([0, 0, floor_t]) tear(well_d, well_h + 0.01);
        translate([0, 0, -0.01]) tear(hole_d, floor_t + 0.02);
    }
    module wood() difference() {
        translate([-wood_l/2, -depth/2, -wood_t]) cube([wood_l, depth, wood_t - draw_clr]);
        translate([0, 0, -engage - 1]) cylinder(d=shank_d + 2*clr, h=engage + 1);
    }
    module screw() {
        translate([0, 0, head_z]) cylinder(d=head_d, h=head_h);
        translate([0, 0, -engage]) cylinder(d=shank_d, h=engage + head_z + 0.01);
    }
    // a driver envelope standing on its tip at the origin: [r_bottom, r_top, length] rows
    module stack(rows, i=0, z=0) if (i < len(rows)) {
        translate([0, 0, z]) cylinder(r1=rows[i][0], r2=rows[i][1], h=rows[i][2] + (i < len(rows) - 1 ? 0.01 : 0));
        stack(rows, i + 1, z + rows[i][2]);
    }
    module stubby() translate([tx, 0, tz])
        stack([[tip_r, bit_r, 8], [bit_r, bit_r, blade - 8], [neck_r, hr, flare], [hr, hr, handle_l - flare]]);
    module standard() translate([std_x, 0, seat])
        stack([[tip_r, bit_r, 8], [bit_r, bit_r, std_blade - 8], [neck_r, std_handle_r, flare],
               [std_handle_r, std_handle_r, std_handle_l - flare]]);
    if (PART == "host" || PART == "all") host();
    if (PART == "screw" || PART == "all") screw();
    if (PART == "wood" || PART == "all") wood();
    if (PART == "stubby" || PART == "all") stubby();
    if (PART == "standard" || PART == "all") standard();

    tear_a = function(d) 0.75*PI*(d/2)^2 + (d/2)^2;   // a circle hulled to a point at r·√2
    v_host = wall_t*depth*(zc + ceil_t) + (wall_x + ceil_x)*depth*ceil_t + (wall_x - block/2)*depth*floor_t
        + block*depth*rim - tear_a(well_d)*well_h - tear_a(hole_d)*floor_t;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"host\",\"screw\",\"wood\",\"stubby\",\"standard\"],",
        "\"bear\":[[\"screw\",\"host\"],[\"host\",\"wood\"],[\"stubby\",\"screw\"]],",
        "\"moves\":[\"stubby\"],\"stays\":[\"host\",\"screw\",\"wood\",\"standard\"],\"clr\":", clr, ",",
        "\"print\":{\"host\":\"+y\"},\"bought\":[\"screw\",\"wood\",\"stubby\",\"standard\"],",
        "\"analytic\":{\"host\":", v_host, "}}"));
    if (EMIT) echo("DERIVED", str("rim_z=", rim, " ceiling_z=", zc, " overhead=", overhead,
        " stubby_l=", ls, " stubby_handle_od=", handle_od, " axial_margin=", axial, " radial_margin=", radial,
        " access=", access, " seated_top_gap=", zc - (seat + ls), " standard_l=", lstd,
        " standard_short_by=", -std_short, " hole_clr_radial=", (hole_d - shank_d)/2,
        " wood_bore_clr_radial=", clr, " floor_lines_0.4=", floor_t/0.4, " well_wall_x_lines_0.4=",
        (block - well_d)/2/0.4, " teardrop_wall_y=", depth/2 - well_d/2*sqrt(2), " fit_verified=0"));
}
stubby_well(EMIT=true, FACETS=$fn);
