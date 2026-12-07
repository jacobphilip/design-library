// A3-02 鎌継 kama-tsugi, gooseneck splice, no seat: two halves of one beam joined end to end. mm. 2026-10-19.
// Beam along x, joint end at x=0. The gooseneck half (A, x<0) carries a neck and a tapered head in its upper 3/4;
// the pocket half (B, x>CLR) has the matching pocket open +z, floor at 1/4 height. A drops in along -z.
// Load: weight bears -z on B's floor; a pull along x is stopped by the head shoulders on B's cheek faces. Lift
// is free (open +z), as the page says. From web/model.js: 20 square, 70 a half, neck 8x10, head 16->12 over 8.
// Chosen here: the pocket is a true CLR offset of the gooseneck in plan (the page widens it in y only), so every
// fitted face sits CLR apart, and B's end is CLR off A's body. LIFT = STOCK. No library: cube/cylinder/polygon.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Every proportion follows STOCK; CLR and BIT_D do not scale.
// CNC "1", one setup per half: B top face up, one pocket to the floor (4 dogbones: shoulder and tip corners);
// A underside up, the profile round the neck and head cut through plus the relief under the head (4 dogbones:
// neck root and neck-to-head corners). ⚠ At STOCK 20 a 6.35 bit's dogbones eat all of the 4 mm head shoulders
// (DERIVED shoulder_left=0); the head still can't pass the neck, but catches on the scoops after 1.0-1.2 mm. DOGBONE=false
// is the hand-cut fit coupon; dogboned, about half of each shoulder stays flat at -D STOCK=50.
// Print (PETG): B bottom on the bed (+z), pocket up. A upside down (-z), its flush top face on the bed, so the
// head's underside faces up and the flanks are walls. B's cheek beside the head is 1.8 mm (page warns); watch it.
// The coupon proves the drop-in fit and the lengthwise lock, not a load rating.
STOCK = 20;          // mm square section of the beam (page 20; -D STOCK=120 is a sill-sized timber)
LEN = 3.5*STOCK;     // mm each half, gooseneck included (page 70)
NECK = 0.4*STOCK;    // mm neck width, y (page 8)
NECK_L = 0.5*STOCK;  // mm neck length, x (page 10)
HEAD0 = 0.8*STOCK;   // mm head width at the shoulder (page 16)
HEAD1 = 0.6*STOCK;   // mm head width at the tip (page 12)
HEAD_L = 0.4*STOCK;  // mm head length, x (page 8)
FLOOR = 0.25*STOCK;  // mm B's floor under the pocket (page 1/4 of the height)
CLR = 0.20;          // mm per face on neck, head, tip, floor and end, UNVERIFIED
LIFT = STOCK;        // mm A's lift at POSE 1 (chosen: clears the 3/4 tenon)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone every inside vertical corner; false: square, hand-cut
PART = "all";        // gooseneck | pocket | all | none
POSE = 0;            // 0 = A seated in B's pocket, 1 = A lifted LIFT straight up
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Dogbone centre: d along the bisector of unit edges u1, u2 from corner c, into the cut-away.
function dog_at(c, u1, u2, d) = let(b = u1 + u2, n = norm(b)) c + d*b/n;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module kama_tsugi(stock=STOCK, len=LEN, neck=NECK, neck_l=NECK_L, head0=HEAD0, head1=HEAD1, head_l=HEAD_L,
        floor_h=FLOOR, clr=CLR, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    w = stock;  h = stock;  c = clr;
    n2 = neck/2;  t_end = neck_l + head_l;          // gooseneck tip, x
    m = (head1 - head0)/(2*head_l);  s = sqrt(1 + m*m);   // flank slope and its offset factor
    zk = floor_h + c;                               // gooseneck underside
    xa0 = -(len - t_end);                           // A's far end
    // B's pocket in plan, upper half (mirrored): a CLR offset of the gooseneck.
    p_neck = [neck_l - c, n2 + c];
    p_sh = [neck_l - c, head0/2 - m*c + c*s];
    p_tip = [t_end + c, head0/2 + m*(head_l + c) + c*s];
    rem_head = w/2 - p_sh[1];  rem_neck = w/2 - p_neck[1];  rem_tip = w/2 - p_tip[1];
    r = bit_d/2;  d = r - 0.05;  k = d/sqrt(2);     // dogbone edge 0.05 past its corner
    // Dogbone centres, upper half. B: shoulder and tip corners of the pocket. A: neck root and neck-to-head.
    db_sh = dog_at(p_sh, [0, -1], [1, m]/s, d);
    db_tip = dog_at(p_tip, [-1, -m]/s, [0, -1], d);
    da_root = [k, n2 + k];
    da_sh = [neck_l - k, n2 + k];
    // Bearing shoulder left whole (y span) once the dogbones bite: B's face at x = neck_l - c, A's at neck_l.
    bh = sqrt(max(0, r*r - pow(db_sh[0] - p_sh[0], 2)));
    b_left = !dogbone ? p_sh[1] - p_neck[1] : max(0, db_sh[1] - bh - p_neck[1]) + max(0, p_sh[1] - db_sh[1] - bh);
    ah = sqrt(max(0, r*r - k*k));
    a_left = !dogbone ? head0/2 - n2 : max(0, da_sh[1] - ah - n2) + max(0, head0/2 - da_sh[1] - ah);
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(neck < head0 && head1 <= head0 && head1 > neck, "the head must be wider than the neck: no catch");
    assert(min(rem_head, rem_tip, floor_h, h - zk) >= 1.2, "a wall is under three 0.4 mm lines");
    assert(len - t_end >= 2*neck_l, "A's body is shorter than two necks");
    assert(lift > h - zk, "LIFT does not clear the gooseneck");
    assert(!dogbone || (db_sh[1] + r < w/2 - 0.8 && db_tip[1] - r > 0 && da_root[1] - r > 0),
           "a dogbone breaks a cheek or crosses the centreline");

    kama = [[-1, -n2], [neck_l, -n2], [neck_l, -head0/2], [t_end, -head1/2],
            [t_end, head1/2], [neck_l, head0/2], [neck_l, n2], [-1, n2]];
    pocket = [[-1, -p_neck[1]], [p_neck[0], -p_neck[1]], [p_sh[0], -p_sh[1]], [p_tip[0], -p_tip[1]],
              p_tip, p_sh, p_neck, [-1, p_neck[1]]];

    module gooseneck() translate([0, 0, up]) difference() {
        union() {
            translate([xa0, -w/2, 0]) cube([-xa0, w, h]);
            translate([0, 0, zk]) linear_extrude(h - zk) polygon(kama);
        }
        if (dogbone) for (my = [0, 1]) mirror([0, my, 0]) for (p = [da_root, da_sh])
            translate([p[0], p[1], -EPS]) cylinder(r=r, h=h + 2*EPS);
    }
    module pocket_half() difference() {
        translate([c, -w/2, 0]) cube([len, w, h]);
        translate([0, 0, floor_h]) linear_extrude(h - floor_h + EPS) polygon(pocket);
        if (dogbone) for (my = [0, 1]) mirror([0, my, 0]) for (p = [db_sh, db_tip])
            translate([p[0], p[1], floor_h]) cylinder(r=r, h=h - floor_h + EPS);
    }
    if (PART == "gooseneck" || PART == "all") gooseneck();
    if (PART == "pocket" || PART == "all") pocket_half();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"gooseneck\",\"pocket\"],\"bear\":[[\"gooseneck\",\"pocket\"]],",
        "\"moves\":[\"gooseneck\"],\"stays\":[\"pocket\"],",
        "\"print\":{\"gooseneck\":\"-z\",\"pocket\":\"+z\"},\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " len=", len, " neck=", neck, "x", neck_l, " socket=",
        2*p_neck[1], " head=", head0, "->", head1, "x", head_l, " head_socket=", 2*p_sh[1], "->", 2*p_tip[1],
        " floor=", floor_h, " engagement=", h - zk, " rem_head=", rem_head, " rem_neck=", rem_neck,
        " rem_tip=", rem_tip, " catch=", (head0 - neck)/2, " dogbone_corners=", dogbone ? 8 : 0,
        " shoulder_left_pocket=", b_left, " shoulder_left_gooseneck=", a_left,
        " cheek_at_dogbone=", dogbone ? w/2 - db_sh[1] - r : rem_head, " lift=", up, " of ", lift, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
kama_tsugi(EMIT=true);
