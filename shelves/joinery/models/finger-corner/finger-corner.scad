// A1-09 / A2-13 finger (box) corner: two boards, through fingers, the corner of a box. mm. 2026-10-19.
// Board A runs along +x, board B along +y; both stand THICK thick, H = N*PITCH tall, the outer faces x=0, y=0.
// Load: dry, it only locates; glued, the finger cheeks (the z faces between bands) carry tension along both boards.
// From web/model.js: 12 mm boards, 40 mm deep, 6 mm pitch x 13 bands, A owns both end fingers, CLR 0.20.
// CHOICE: the page's code takes CLR off the fingers of BOTH boards, which opens 2*CLR per face. Here A's fingers
// fill their band (the 6.00 socket of its self-check) and B's are PITCH - 2*CLR (its 5.60 male), so every cheek
// gap is CLR. Each socket is THICK + CLR deep (my choice), so the finger ends stand flush and the roots clear CLR.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. TRAVEL 36 is the page's explode distance. No library.
// CNC "1", one setup per board, each lying on its outer face: the sockets are through notches cut from that face.
// BIT_D 3.175 (my choice): a 6.35 bit cannot cut a 6.00 socket. Dogbones on every socket-bottom corner (A 12,
// B 12) are centred in the socket; the fingers are not changed to suit. DOGBONE=false is the saw-and-jig version.
// Print (PETG): each board flat on its outer face (A "+y", B "+x"), so the fingers lie across the layers and the
// cheeks are perimeters; every wall is vertical, no overhang. Watch elephant foot on that outer face at the corner.
// The coupon proves the slide-together fit, not the glue line.
THICK = 12;          // mm board thickness, both boards (page 12; -D THICK=18 is 18 mm ply)
DEPTH = 40;          // mm each board's run from the corner's outer face (page 40)
PITCH = 6;           // mm finger band (page 6)
N = 13;              // bands, odd so board A has a finger at both ends (page 13)
CLR = 0.20;          // mm per face, finger cheeks and socket roots, UNVERIFIED
TRAVEL = 36;         // mm board A slides out along +x at POSE 1 (page explode)
BIT_D = 3.175;       // mm router bit (1/8 in); must fit the PITCH socket
DOGBONE = true;      // true: dogbone each socket-bottom corner; false: square, saw and jig
PART = "all";        // board_a | board_b | all | none
POSE = 0;            // 0 = assembled, 1 = board A withdrawn TRAVEL along its length
EPS = 0.01;          // mm cut overshoot
$fn = 32;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module finger_corner(thick=THICK, depth=DEPTH, pitch=PITCH, n=N, clr=CLR, travel=TRAVEL, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    t = thick;  p = pitch;  c = clr;  H = n*p;
    root = t + c;                      // socket bottom, in from the outer face
    male = p - 2*c;                    // B's finger
    r = bit_d/2;  e = (r - 0.05)/sqrt(2);   // dogbone centre: on the bisector, in the cut-away, edge 0.05 past
    bite = e + r;                      // reach of a dogbone back from its corner, into the wall
    a_sock = [for (i = [1:2:n - 2]) [i*p, (i + 1)*p]];                      // A's sockets, z
    b_sock = [for (i = [0:2:n - 1]) [i == 0 ? -EPS : i*p - c, i == n - 1 ? H + EPS : (i + 1)*p + c]];
    dx = travel*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(n % 2 == 1 && n >= 3, "N must be odd so A owns both end fingers");
    assert(male >= 3, "B's finger is under 3 mm and snaps (page)");
    assert(depth - root >= 2*t/3, "board body behind the sockets is too short");
    assert(bit_d <= p, "the bit does not fit A's socket");
    assert(!dogbone || p - 2*e > 2*r, "the two dogbones in one socket meet");
    assert(!dogbone || (r - e) + c < p/2, "a dogbone eats past half a finger");

    // One socket cut into flat stock, in the board's own frame: u from the outer end, v along z, through w.
    // Corners at (root, z0) and (root, z1); an end socket (z0 or z1 past the board) has only the other one.
    module socket(z0, z1, thru) {
        translate([-EPS, z0, -EPS]) cube([root + EPS, z1 - z0, thru + 2*EPS]);
        if (dogbone) for (s = [[z0, 1], [z1, -1]]) if (s[0] > 0 && s[0] < H)
            translate([root - e, s[0] + s[1]*e, -EPS]) cylinder(r=r, h=thru + 2*EPS);
    }
    // Board frame -> model frame: A's u is x, v is z, w is y; B's u is y, v is z, w is x.
    module board_a() translate([dx, 0, 0]) difference() {
        cube([depth, t, H]);
        for (s = a_sock) multmatrix([[1, 0, 0, 0], [0, 0, 1, 0], [0, 1, 0, 0]]) socket(s[0], s[1], t);
    }
    module board_b() difference() {
        cube([t, depth, H]);
        for (s = b_sock) multmatrix([[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0]]) socket(s[0], s[1], t);
    }
    if (PART == "board_a" || PART == "all") board_a();
    if (PART == "board_b" || PART == "all") board_b();

    // Analytic volumes: stock less its sockets. A dogbone removes two circular segments of wood (the sliver
    // past the corner, under 0.01 mm^2, is ignored).
    seg = r*r*acos(e/r)*PI/180 - e*sqrt(r*r - e*e);
    na = len(a_sock);  nb = len(b_sock);
    dog_a = dogbone ? 2*na : 0;  dog_b = dogbone ? 2*(nb - 2) + 2 : 0;
    v_a = depth*t*H - na*root*p*t - dog_a*2*seg*t;
    v_b = depth*t*H - root*t*((nb - 2)*(p + 2*c) + 2*(p + c)) - dog_b*2*seg*t;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"board_a\",\"board_b\"],\"bear\":[[\"board_a\",\"board_b\"]],",
        "\"moves\":[\"board_a\"],\"stays\":[\"board_b\"],",
        "\"print\":{\"board_a\":\"+y\",\"board_b\":\"+x\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"board_a\":", v_a, ",\"board_b\":", v_b, "}}"));
    if (EMIT) echo("DERIVED", str("thick=", t, " depth=", depth, " H=", H, " pitch=", p, " fingers_a=", na + 1,
        " fingers_b=", nb - 1, " finger_a=", p, " finger_b=", male, " socket_a=", p, " socket_b=", p + 2*c,
        " socket_depth=", root, " cheek_gap=", c, " root_gap=", c, " glue_cheeks=", n - 1, " glue_area=",
        (n - 1)*t*t, " dogbones=", dog_a + dog_b, " dogbone_bite=", dogbone ? r - e : 0,
        " travel=", dx, " of ", travel, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", t, "}"));
}
finger_corner(EMIT=true);
