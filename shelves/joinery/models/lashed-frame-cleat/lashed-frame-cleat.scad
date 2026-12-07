// A4-18 lashed frame to plank cleat (Oseberg, Gokstad), the print + cord coupon. mm. 2026-10-19.
// Parts: plank with its integral cleat (printed), rib (printed), and two lashings of real cord (bought).
// Load: rib uplift (+z) pulls each cord loop tight over the rib top; the cord's run through the cleat bears
// up on the tunnel ROOF, the wood above each bore. Rib pressed down (-z) bears on the cleat's top face.
// Proportions are web/model.js's (2026-10-19) as multiples of STOCK. CHOSEN here, not on the page: round
// drilled tunnels CORD + 2*CLR across (the page draws square ones around square bars); cord drawn tight.
// No library: cube(), cylinder(), sphere() and hull() only. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// POSE: the lashings slackened, the rib is drawn out along its length (+y) through both loops. POSE 0 = lashed.
// CNC 2 setups: (1) blank face up, pocket STOCK*3 down leaving the cleat, profile the plank; no inside vertical
// corner exists, so no dogbone (DOGBONE has nothing to relieve). (2) plank held on its end, the tunnels bored
// along x through the cleat; that is a long-reach drill past the plank end, or a hand drill. The rib is a bar.
// Print (PETG): plank exterior face down (+z): each tunnel is a round bore with a vertex at its crown, no flat
// ceiling. Rib broad face down (+z). Thread 3 mm cord (or waxed twine) through each tunnel, over the rib, tie.
// Watch elephant foot on the cleat's base and stringing in the bores; ream with a 3.5 mm drill if tight.
STOCK = 4;              // mm plank thickness; every default below is a proportion of it (full size not on the page)
PLANK_L = 17.5*STOCK;   // mm plank length, x (grain)
PLANK_W = 10*STOCK;     // mm plank width, y
CLEAT_W = 2*STOCK;      // mm cleat thickness along x
CLEAT_L = 7*STOCK;      // mm cleat length along y
CLEAT_H = 3*STOCK;      // mm cleat rise above the plank face
RIB_W = 4*STOCK;        // mm rib width, x
RIB_L = 16*STOCK;       // mm rib length, y (grain)
RIB_H = 2*STOCK;        // mm rib depth, z
CORD = 0.75*STOCK;      // mm cord diameter (bought; 3 mm at the default)
PITCH = 3.5*STOCK;      // mm between the two tunnels, y
CLR = 0.20;             // mm clearance per face, UNVERIFIED: tunnel bore, rib on the cleat
DRAW_CLR = 0.05;        // mm the cord envelope is held off the rib and the tunnel roof it bears on
BIT_D = 6.35;           // mm router bit
DOGBONE = true;         // true: dogbone inside vertical corners (this part has none)
TRAVEL = RIB_L/2 + CLEAT_L/2 + 4;  // mm rib drawn out along +y at POSE 1
FACETS = 32;            // facets on a tunnel bore (a multiple of 4 puts a vertex at the crown)
PART = "all";           // plank | rib | cord_a | cord_b | all | none
POSE = 0;               // 0 = lashed and working, 1 = rib drawn out TRAVEL along +y

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module lashed_frame_cleat(stock=STOCK, plank_l=PLANK_L, plank_w=PLANK_W, cleat_w=CLEAT_W, cleat_l=CLEAT_L,
        cleat_h=CLEAT_H, rib_w=RIB_W, rib_l=RIB_L, rib_h=RIB_H, cord=CORD, pitch=PITCH, clr=CLR,
        draw_clr=DRAW_CLR, bit_d=BIT_D, dogbone=DOGBONE, travel=TRAVEL, FACETS=FACETS,
        PART=PART, POSE=POSE, EMIT=false) {
    hole = cord + 2*clr;                         // tunnel diameter
    cz = stock + cleat_h/2;                      // tunnel axis height
    base = stock + cleat_h + clr;                // rib underside
    top = base + rib_h;                          // rib top
    wall = (cleat_h - hole)/2;                   // wood above (roof) and below (floor) each tunnel
    edge = (cleat_l - pitch - hole)/2;           // cleat end ligament, y
    web = pitch - hole;                          // wood between the tunnels
    ys = [-pitch/2, pitch/2];
    // Cord centreline: tight against the rib's sides and top and the tunnel roof.
    cx = rib_w/2 + cord/2;
    z_low = cz + hole/2 - cord/2;
    z_top = top + cord/2;
    cr = cord/2 - draw_clr;                      // drawn cord radius
    slide = travel*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(rib_w >= cleat_w, "the cord legs must pass outside the cleat");
    assert(web >= 2 && edge >= 2, "under 2 mm of wood beside a tunnel");
    assert(wall >= 2, "under 2 mm of wood above or below a tunnel");
    assert(z_low - cord/2 > stock, "the cord would cut into the plank face");
    assert(rib_l > cleat_l + 2*cord, "the rib must reach past both loops");
    assert(travel >= rib_l/2 + cleat_l/2, "TRAVEL leaves the rib on the cleat");

    module plank() difference() {
        union() {
            translate([-plank_l/2, -plank_w/2, 0]) cube([plank_l, plank_w, stock]);
            // Integral cleat: overlaps the plank 0.01 so the union is one body, not a face contact.
            translate([-cleat_w/2, -cleat_l/2, stock - 0.01]) cube([cleat_w, cleat_l, cleat_h + 0.01]);
        }
        for (y = ys) translate([-cleat_w/2 - 1, y, cz]) rotate([0, 90, 0])
            cylinder(d=hole, h=cleat_w + 2, $fn=FACETS);
    }
    module rib() translate([-rib_w/2, -rib_l/2 + slide, base]) cube([rib_w, rib_l, rib_h]);
    module seg(a, b) hull() { translate(a) sphere(r=cr, $fn=16); translate(b) sphere(r=cr, $fn=16); }
    module cord_loop(y) {
        // One closed lashing: through the tunnel, up both rib sides, over the top. A bought envelope.
        p = [[-cx, y, z_low], [cx, y, z_low], [cx, y, z_top], [-cx, y, z_top]];
        for (i = [0:3]) seg(p[i], p[(i + 1) % 4]);
    }

    if (PART == "plank" || PART == "all") plank();
    if (PART == "rib" || PART == "all") rib();
    if (PART == "cord_a" || PART == "all") cord_loop(ys[0]);
    if (PART == "cord_b" || PART == "all") cord_loop(ys[1]);

    // Analytic volumes: stock less its bores; a bore is the FACETS-gon's area times the cleat thickness.
    v_bore = FACETS/2 * (hole/2)^2 * sin(360/FACETS) * cleat_w;
    v_plank = plank_l*plank_w*stock + cleat_w*cleat_l*cleat_h - 2*v_bore;
    v_rib = rib_w*rib_l*rib_h;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plank\",\"rib\",\"cord_a\",\"cord_b\"],",
        "\"bear\":[[\"rib\",\"plank\"],[\"cord_a\",\"rib\"],[\"cord_a\",\"plank\"],[\"cord_b\",\"rib\"],[\"cord_b\",\"plank\"]],",
        "\"moves\":[\"rib\"],\"stays\":[\"plank\",\"cord_a\",\"cord_b\"],",
        "\"print\":{\"plank\":\"+z\",\"rib\":\"+z\"},\"bought\":[\"cord_a\",\"cord_b\"],\"clr\":", clr, ",",
        "\"analytic\":{\"plank\":", v_plank, ",\"rib\":", v_rib, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " tunnel_d=", hole, " cord=", cord, " tunnel_z=", cz,
        " roof=floor=", wall, " web=", web, " end_ligament=", edge, " rib_seat=", cleat_w*cleat_l,
        " rib_gap=", clr, " leg_space=", (rib_w - cleat_w)/2, " cord_loop=", 2*(2*cx) + 2*(z_top - z_low),
        " travel=", travel, " dogbones=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock + cleat_h, "}"));
}
lashed_frame_cleat(EMIT=true);
