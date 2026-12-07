// A1-17 adhesive socket / A5-04 spigot + glue relief — SOLID-SPEC. mm. 2026-10-19. A hollow Ø20 spigot, two 1 x 1 glue grooves.
// Load: tension +z goes spigot lands -> adhesive film in SHEAR -> socket bore wall; nothing mechanical holds it. Compression -z
// closes the .40 shoulder gap and the collar's underside bears on the socket rim. The fit only locates; glue is the tension member.
// No library: cylinder() only. Geometry and defaults are web/model.js's (Ø20 x 20 spigot, Ø14 bore, Ø24 x 40 collar, Ø28 socket,
// floor 4, grooves at 1/3 and 2/3 of the engagement). Full rings, not the page's half section; the page draws no glue, this does.
// MEASURED: nothing. CLR .40 per side is the page's stated bond gap (the seed downcomer's), UNVERIFIED as printed; the tip-to-floor
// and shoulder-to-rim gaps are CLR too, as the page draws them. No bond strength is claimed; adhesive and prep need a real coupon.
// The adhesive is bought: a film drawn DRAW_CLR off the spigot and off the bore, and a ring in each groove at POSE 0 only.
// POSE 0 = seated and bonded. POSE 0 -> 1 lifts the spigot TRAVEL +z: read 1 -> 0 as the assembly (coat, insert -z). After cure
// it is not a service release. The film stays in the socket; the groove rings go with the spigot's grooves (not drawn lifted).
// Print (PETG/PLA, no supports): spigot collar-down, grooved tip up (-z): the collar shoulder faces up and each groove's roof is a
// 1 mm ledge. Socket on its floor (+z): the bore steps out, nothing overhangs. Groove wall 2 mm, socket wall 3.6, floor 4 (>= 5 lines
// on 0.4). Watch the seam blob and elephant foot on the spigot lands: either eats the .40 gap; put the seam at the back, don't sand.
OD = 20;            // mm spigot land diameter
BORE = 14;          // mm flow bore through the spigot
ENGAGE = 20;        // mm spigot engagement in the socket
BODY = 40;          // mm collar (member) length above the shoulder
COLLAR_OD = 24;     // mm collar diameter
SOCKET_OD = 28;     // mm socket outside diameter
FLOOR = 4;          // mm socket floor under the spigot tip
GROOVE_W = 1;       // mm glue groove width (z)
GROOVE_D = 1;       // mm glue groove depth (radial)
GROOVE_AT = [1/3, 2/3];  // fraction of ENGAGE from the spigot tip, each groove's centre
CLR = 0.40;         // mm per face, radial bond gap (page-stated, UNVERIFIED); also tip-to-floor and shoulder-to-rim
DRAW_CLR = 0.05;    // mm the adhesive film is drawn off each face it wets
TRAVEL = 30;        // mm spigot withdrawal at POSE 1 (the page's Withdraw-before-bonding max)
PART = "all";       // spigot | socket | adhesive | all | none
POSE = 0;           // 0 seated and bonded; 1 spigot withdrawn TRAVEL +z
$fn = 64;

module spigot_glue_relief(od=OD, bore=BORE, engage=ENGAGE, body=BODY, collar_od=COLLAR_OD, socket_od=SOCKET_OD,
        floor_t=FLOOR, groove_w=GROOVE_W, groove_d=GROOVE_D, groove_at=GROOVE_AT, clr=CLR, draw_clr=DRAW_CLR,
        travel=TRAVEL, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    g = draw_clr;
    r = od/2;  ri = bore/2;  rs = r + clr;                 // land, bore, socket bore radii
    bottom = floor_t + clr;  top = bottom + engage;        // spigot tip and shoulder at rest
    rim = floor_t + engage;                                // socket top
    lift = travel*POSE;
    grooves = [for (f = groove_at) bottom + engage*f];     // groove centres at rest
    wall = r - groove_d - ri;  shell = socket_od/2 - rs;
    assert(POSE >= 0 && POSE <= 1);
    assert(min(wall, shell, floor_t) >= 2, "a wall under 2 mm (five 0.4 lines)");
    assert(collar_od/2 < socket_od/2 && collar_od/2 > rs, "collar must land on the socket rim");
    assert(clr > 2*g + 0.05, "bond gap too thin to draw the film");
    assert(travel > engage + clr, "spigot does not clear the socket at POSE 1");

    module ring(ro, rin, z, h) translate([0, 0, z]) difference() {
        cylinder(r=ro, h=h);
        translate([0, 0, -0.01]) cylinder(r=rin, h=h + 0.02);
    }
    module spigot() translate([0, 0, bottom + lift]) difference() {
        union() {
            cylinder(r=r, h=engage + 0.01);
            translate([0, 0, engage]) cylinder(r=collar_od/2, h=body);
        }
        translate([0, 0, -0.01]) cylinder(r=ri, h=engage + body + 0.02);
        for (z = grooves) ring(r + 0.01, r - groove_d, z - bottom - groove_w/2, groove_w);
    }
    module socket() difference() {
        cylinder(r=socket_od/2, h=rim);
        translate([0, 0, -0.01]) cylinder(r=ri + clr, h=floor_t + 0.02);
        translate([0, 0, floor_t]) cylinder(r=rs, h=engage + 0.01);
    }
    module adhesive() {
        ring(rs - g, r + g, floor_t + g, rim - floor_t - g);           // film in the radial gap, socket floor to rim
        if (POSE == 0) for (z = grooves)                                 // glue keyed in each relief groove
            ring(r + g + 0.01, r - groove_d + g, z - groove_w/2 + g, groove_w - 2*g);
    }
    if (PART == "spigot" || PART == "all") spigot();
    if (PART == "socket" || PART == "all") socket();
    if (PART == "adhesive" || PART == "all") adhesive();

    A = function(rr) FACETS/2*rr*rr*sin(360/FACETS);   // area of the n-gon cylinder() draws
    n = len(groove_at);
    v_spigot = A(r)*engage + A(collar_od/2)*body - A(ri)*(engage + body) - n*(A(r) - A(r - groove_d))*groove_w;
    v_socket = A(socket_od/2)*rim - A(ri + clr)*floor_t - A(rs)*engage;
    land = engage - n*groove_w;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"spigot\",\"socket\",\"adhesive\"],",
        "\"bear\":[[\"spigot\",\"socket\"],[\"spigot\",\"adhesive\"],[\"adhesive\",\"socket\"]],",
        "\"moves\":[\"spigot\"],\"stays\":[\"socket\"],",
        "\"print\":{\"spigot\":\"-z\",\"socket\":\"+z\"},\"bought\":[\"adhesive\"],\"clr\":", clr, ",",
        "\"analytic\":{\"spigot\":", v_spigot, ",\"socket\":", v_socket, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", clr, " spigot_d=", od, " socket_bore_d=", 2*rs,
        " flat_gap=", clr*cos(180/FACETS), " engagement=", engage, " shoulder_gap=", top - rim, " tip_gap=", bottom - floor_t,
        " groove_z=", grooves, " groove_wall=", wall, " socket_wall=", shell, " floor=", floor_t,
        " land_mm=", land, " land_area_mm2=", PI*od*land,
        " relief_mm3=", n*PI*(r*r - (r - groove_d)*(r - groove_d))*groove_w, " film_drawn=", clr - 2*g,
        " lift=", lift, " strength=unknown fit_verified=0"));
}
spigot_glue_relief(EMIT=true, FACETS=$fn);
