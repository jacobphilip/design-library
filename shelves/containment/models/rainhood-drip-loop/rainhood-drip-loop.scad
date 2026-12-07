// C3-11 rainhood with drip-loop entry, IEC 60529 context. mm. Splash coupon; no ingress rating.
// Leak path: film runs down the bought cable and leaves at the loop's low point. The open port is
// uphill of that point, so the break is gravity, not a gasket. Adverse pressure can drive film back
// up the cable. The hood's outer roof and front skirt take the splash; the skirt lip sheds it.
// The rear rim only locates the hood CLR off the panel face (Lift/R). No ledge, hook or fastener
// is drawn, so the seated height is the pose. No library: cube(), cylinder() and sphere() only.
// MEASURED: nothing. Sizes are the page's trial choices (web/model.js). CLR 0.20 per face is UNVERIFIED.
// The page sections one side; both cheeks and both bay walls are here. The port is round so CLR
// is on every face -- the page's cubes left the sill tangent. Cable diameter is a choice, not a standard.
// Print PETG, W06 (0.6 nozzle, 4 x 0.65 mm roads = 2.6 wall): panel floor down (+z), hood roof on
// the bed (-z). The port is a short horizontal bore. The loop curve is illustrative, not a bend rating.
// POSE 0 is seated and looped (page Close = 1): 0-0.4 straightens the cable, 0.4-1 lifts the hood.
CABLE = 4;        // mm bought round cable diameter (page choice; no standard named)
ENTRY = 12;       // mm port axis height above the bay floor
HEIGHT = 30;      // mm panel height
BREADTH = 20;     // mm panel and hood outside width
BAY = 12;         // mm bay depth, outer face to the open back
REACH = 30;       // mm cable start, outboard of the panel face
SUPPLY = 26;      // mm cable start height
SAG = 28;         // mm drip-loop sag below the straight chord, at POSE 0
OVERLAP = 6;      // mm hood overlap, INDEX trial 6 mm: skirt drop and projection past the wall
CROWN = 5;        // mm skirt lip above the cable crown at the port
LIFT = 8;         // mm hood rise at POSE 1
WALL = 2.6;       // mm printed wall (W06: 4 x 0.65 mm roads)
CLR = 0.20;       // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;  // mm bought-envelope inset; not applied, the cable does not seat face on face
SEGMENTS = 24;    // steps in the loop polyline (the page's segments)
PART = "all";     // panel | hood | cable | all | none
POSE = 0;         // 0 seated and looped, 1 hood up and cable straight into the port
FACETS = 32;      // port bore and cable envelope
EPS = 0.02;       // mm boolean overshoot

function list_min(v, i = 0, m = 1e99) = i >= len(v) ? m : list_min(v, i + 1, min(m, v[i]));

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module rainhood_drip_loop(cable = CABLE, entry = ENTRY, height = HEIGHT, breadth = BREADTH, bay = BAY,
        reach = REACH, supply = SUPPLY, sag = SAG, overlap = OVERLAP, crown = CROWN, lift = LIFT,
        wall = WALL, clr = CLR, draw_clr = DRAW_CLR, segments = SEGMENTS, PART = PART, POSE = POSE,
        FACETS = FACETS, EPS = EPS, EMIT = false) {
    c = max(0.05, clr);
    s = 1 - POSE;                                          // the page's Close
    t = max(0, min(1, (s - 0.6) / 0.4));                   // loop forms after the hood has seated
    dz = lift * (1 - max(0, min(1, s / 0.6)));             // hood rise, done by Close 0.6
    roof = entry + cable / 2 + overlap + crown;           // skirt lip is `crown` above the cable crown
    r = cable / 2;
    port_r = r + c;                                        // inscribed bore radius: CLR on every face
    // cylinder() r is to the vertices, so the flats sit inside it. Size the bore so its flats,
    // the surface the cable can touch, are at port_r and the mesh gap is never under CLR.
    hole_r = port_r / cos(180 / FACETS);
    // Nominal cable. DRAW_CLR is for a face-on-face seat; this cable clears the bore by CLR.
    cable_r = r;
    cable_xyz = function(u, sag_now)
        [-reach + (reach - overlap) * u,
         0,
         supply + (entry - supply) * u - sag * sag_now * sin(180 * u) * sin(180 * u)];
    pts = concat(
        [for (i = [0:segments]) cable_xyz(i / segments, t)],
        [[bay, 0, entry]]);
    low_z = list_min([for (i = [0:64]) cable_xyz(i / 64, t)[2]]);
    rise = entry - low_z;
    // Straight cable (sag 0) is the high case. Its crown must clear the skirt along the whole brow.
    u_brow = (reach - overlap - wall) / (reach - overlap);
    z_brow = supply + (entry - supply) * u_brow;
    assert(POSE >= 0 && POSE <= 1);
    assert(breadth > 2 * wall, "hood cheeks meet");
    assert(bay > wall && reach > overlap + wall, "bay or reach shorter than the wall");
    assert(entry - hole_r > wall, "port breaks the bay floor");
    assert(entry + hole_r < height, "port breaks the panel top");
    assert(hole_r < breadth / 2 - wall, "port breaks a side wall");
    assert(overlap > c, "hood overlap shorter than the seating gap");
    assert(z_brow + r < entry + r + crown, "straight cable meets the skirt");
    assert(POSE > 0 || low_z < entry - r, "drip loop does not fall below the port");

    module panel() {
        difference() {
            union() {
                translate([0, -breadth / 2, 0]) cube([bay, breadth, wall]);
                translate([0, -breadth / 2, 0]) cube([wall, breadth, height]);
                translate([0, -breadth / 2, 0]) cube([bay, wall, height]);
                translate([0, breadth / 2 - wall, 0]) cube([bay, wall, height]);
            }
            translate([-EPS, 0, entry]) rotate([0, 90, 0])
                cylinder(h = wall + 2 * EPS, r = hole_r, $fn = FACETS);
        }
    }
    module hood() {
        translate([0, 0, dz]) difference() {
            translate([-(overlap + wall), -breadth / 2, roof - overlap])
                cube([overlap + wall - c, breadth, overlap + wall]);
            // Open down and open toward the panel, so the rear rim is the only seat.
            translate([-overlap, -(breadth / 2 - wall), roof - overlap - EPS])
                cube([overlap - c + EPS, breadth - 2 * wall, overlap + EPS]);
        }
    }
    // Ball sweep: the mesh stays inside the true capsule, so a tight bend cannot fold through itself.
    // 16 facets keeps the union manifold and the render short; vertices lie on the cable radius.
    module cable() for (i = [0:len(pts) - 2]) hull() {
        translate(pts[i]) sphere(r = cable_r, $fn = 16);
        translate(pts[i + 1]) sphere(r = cable_r, $fn = 16);
    }

    if (PART == "panel" || PART == "all") panel();
    if (PART == "hood" || PART == "all") hood();
    if (PART == "cable" || PART == "all") cable();

    // Union volume, by hand: channel minus the round bore; hood shell minus its open cavity.
    v_panel = bay * breadth * wall + wall * breadth * (height - wall)
        + 2 * (bay - wall) * wall * (height - wall)
        - FACETS * hole_r * hole_r * sin(360 / FACETS) / 2 * wall;
    v_hood = (overlap + wall - c) * breadth * (overlap + wall)
        - (overlap - c) * (breadth - 2 * wall) * overlap;
    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"panel\",\"hood\",\"cable\"],",
        "\"bear\":[[\"hood\",\"panel\"],[\"cable\",\"panel\"]],",
        "\"moves\":[\"hood\",\"cable\"],\"stays\":[\"panel\",\"hood\",\"cable\"],",
        "\"motion_windows\":{\"hood_moves\":[0.4,1],\"hood_stays\":[0,0.4],",
        "\"cable_moves\":[0,0.4],\"cable_stays\":[0.4,1]},",
        "\"clr\":", c, ",\"print\":{\"panel\":\"+z\",\"hood\":\"-z\"},\"bought\":[\"cable\"],",
        "\"analytic\":{\"panel\":", v_panel, ",\"hood\":", v_hood, "}}"));
    if (EMIT) echo("DERIVED", str(
        "overlap=", overlap, " crown=", crown, " skirt_above_cable=", crown,
        " port_d=", 2 * port_r, " rise=", rise, " low_z=", low_z,
        " sag=", t, " lift=", dz, " roads_on_0.65=", wall / 0.65,
        " film=", (rise > r ? "cut" : "open"),
        " draw_clr=", draw_clr, " draw_clr_applied=0 fit_verified=0 pressure_tested=0"));
}
rainhood_drip_loop(EMIT = true);
