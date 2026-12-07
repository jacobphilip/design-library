// A2-11 half-blind dovetail, drawer corner: a drawer front with two half-blind sockets, a drawer side with two tails. mm.
// Frame (web/model.js): front along x, thick in y, show face y=0; side along y, thick in x, outer face flush at x=0.
// Load: the drawer pull, +y on the side. The pin flanks carry it: each tail's head (toward the show) is wider than
// its neck at the inside face. Assembly is +x onto the front's end; the show wall (y<WALL) is never cut through.
// From web/model.js: front 20 thick x 40 high x 60 long, side 12 thick x 48 long, two tails, neck 6 at the inside face,
// 14 deg, show wall 6. Every proportion follows STOCK; CLR and BIT_D do not scale. No library: cube/polygon/circle only.
// Chosen here: sockets are the tails offset CLR square to each flank (the page widens them by CLR at each end instead),
// and the side's shoulder sits CLR off the pin ends, so every fitted face is CLR apart. OPEN is the page's explode.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// CNC "hand" (grade): the socket flanks are pared to the line with a chisel and the acute corners where they meet the
// show wall squared (DOGBONE=false is that true joint). A router could waste them in two setups: front upright on its
// end, bit along x (4 dogboned corners at the show-wall floor); side flat on its face, tails profiled (4 dogboned
// corners at the shoulder). The dogbones are in the cut-away only; neither mate is changed to suit.
// Print (PETG): front show face on the bed (+y), sockets up; pins grow out 14 deg, no bridge. Side outer face on the bed
// (+x), so the tail flanks are walls, not layers. Watch the half-pins at the head: under 3 mm they peel.
STOCK = 20;          // mm drawer-front thickness; every default below is a proportion of it (-D STOCK=19.05 is a 3/4 in front)
H = 2*STOCK;         // mm height of both pieces, z (page 40)
W = 3*STOCK;         // mm front length, x (page 60)
SIDE_T = 0.6*STOCK;  // mm side thickness, x, and socket depth into the front's end (page 12)
SIDE_L = 2.4*STOCK;  // mm side length behind the front's inside face, y (page 48)
WALL = 0.3*STOCK;    // mm show wall left in front of the sockets (page 6)
NECK = 0.3*STOCK;    // mm tail width at the front's inside face (page 6)
ANG = 14;            // deg dovetail flank angle (page 14, pine)
N_TAILS = 2;         // tails (page 2)
CLR = 0.20;          // mm per face on flanks, tail tips, socket floors and shoulder, UNVERIFIED
OPEN = STOCK;        // mm side slid off along -x at POSE 1 (page explode)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone the 8 inside corners a router leaves round; false: square, hand-cut
PART = "all";        // front | side | all | none
POSE = 0;            // 0 = side seated in the sockets, 1 = slid OPEN off the front's end along -x
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// (y, z) profile extruded along x from x0 to x1.
module yz_extrude(x0, x1) translate([x0, 0, 0])
    multmatrix([[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1]]) linear_extrude(x1 - x0) children();
// Dogbone: a circle in the cut-away on the bisector of the corner's two walls (unit vectors u1, u2), edge 0.05 past it.
module dogbone_2d(p, u1, u2, r) {
    b = (u1 + u2)/norm(u1 + u2);
    translate(p + (r - 0.05)*b) circle(r=r);
}

// Composition API: explicit arguments; every derived value is local.
module half_blind_dovetail(stock=STOCK, h=H, w=W, side_t=SIDE_T, side_l=SIDE_L, wall=WALL, neck=NECK, ang=ANG,
        n_tails=N_TAILS, clr=CLR, open=OPEN, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    ft = stock;                         // front thickness, y
    t = tan(ang);
    ys = ft + clr;                      // side's shoulder
    ytip = wall + clr;                  // tail tips
    sock_x = side_t + clr;              // socket floor, x
    pitch = h/n_tails;
    tail_hw = function(y) neck/2 + (ft - y)*t;          // tail half-width at y
    sock_hw = function(y) tail_hw(y) + clr/cos(ang);   // socket half-width: tail offset clr square to the flank
    head = 2*tail_hw(ytip);
    half_pin = pitch/2 - sock_hw(wall);                // narrowest pin wood, at the show wall
    r = bit_d/2;
    fl = [cos(ang), sin(ang)];                         // flank direction, +y and away from the tail axis -> toward +z below
    assert(POSE >= 0 && POSE <= 1);
    assert(wall >= 3, "show wall under 3 mm blows out");
    assert(ytip < ft && neck > 0, "tails must reach into the front");
    assert(half_pin >= 1.2, "a pin is under three 0.4 mm lines at the show wall");
    assert(sock_x < w - 2, "sockets leave under 2 mm of front past them");
    assert(open > sock_x, "OPEN does not clear the sockets");
    assert(!dogbone || r - (r - 0.05)*sin(90 - ang/2 - 45) < wall - 1.2, "dogbones break toward the show face");

    module front() difference() {
        cube([w, ft, h]);
        yz_extrude(-1, sock_x) for (i = [0:n_tails - 1]) {
            cz = (i + 0.5)*pitch;  y1 = ft + 1;
            polygon([[wall, cz - sock_hw(wall)], [y1, cz - sock_hw(y1)], [y1, cz + sock_hw(y1)], [wall, cz + sock_hw(wall)]]);
            if (dogbone) for (m = [-1, 1])
                dogbone_2d([wall, cz + m*sock_hw(wall)], [0, -m], [fl[0], -m*fl[1]], r);
        }
    }
    module side() translate([-open*POSE, 0, 0]) difference() {
        union() {
            translate([0, ys, 0]) cube([side_t, ft + side_l - ys, h]);
            yz_extrude(0, side_t) for (i = [0:n_tails - 1]) {
                cz = (i + 0.5)*pitch;  y1 = ys + 1;
                polygon([[ytip, cz - tail_hw(ytip)], [y1, cz - tail_hw(y1)], [y1, cz + tail_hw(y1)], [ytip, cz + tail_hw(ytip)]]);
            }
        }
        if (dogbone) yz_extrude(-EPS, side_t + EPS) for (i = [0:n_tails - 1], m = [-1, 1]) {
            cz = (i + 0.5)*pitch;
            dogbone_2d([ys, cz + m*tail_hw(ys)], [0, m], [-fl[0], m*fl[1]], r);
        }
    }
    if (PART == "front" || PART == "all") front();
    if (PART == "side" || PART == "all") side();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"front\",\"side\"],\"bear\":[[\"front\",\"side\"]],",
        "\"moves\":[\"side\"],\"stays\":[\"front\"],",
        "\"print\":{\"front\":\"+y\",\"side\":\"+x\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " tails=", n_tails, " ang=", ang, " neck=", neck,
        " neck_at_shoulder=", 2*tail_hw(ys), " head=", head, " socket_at_inside=", 2*sock_hw(ft),
        " socket_at_wall=", 2*sock_hw(wall), " tail_length=", ys - ytip, " engagement_y=", ft - ytip,
        " socket_depth_x=", sock_x, " show_wall=", wall, " half_pin=", half_pin, " mid_pin=", 2*half_pin,
        " flare_per_side=", tail_hw(ytip) - tail_hw(ft), " slide=", open*POSE, " of ", open,
        " dogbone_corners=", dogbone ? 8 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
half_blind_dovetail(EMIT=true);
