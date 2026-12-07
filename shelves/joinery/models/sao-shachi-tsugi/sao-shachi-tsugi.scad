// A3-10 竿車知継 sao-shachi-tsugi (keyed straight rod, not the round splice), keys A3-26 車知栓 shachi-sen. mm. 2026-10-20.
// Load: weight bears -Z of the rod's underside on the channel floor; a pull along X goes rod hole wall -> key -> cheek
// hole wall; uplift goes rod hole floor -> key -> cheek hole roof. Shoulder stubs locate in their pockets. No library.
// From web/model.js at STOCK 20 (len 60, rod 8 x 40, keys 4 at x 12/28, proud 4, stubs 3x3x6); the grade prints it at
// 2x, STOCK 40, so the pierced rod keeps 3.8 mm ligaments. CLR does not scale. OPEN is the page's slider max, scaled.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Rod and keys are square, as on the page; key taper not modelled.
// CNC "2", each half: rod, setup 1 from the BOTTOM face, 2.5D: under-rod rabbet, side rebates, stubs; channel, setup 1
// from the TOP face: channel and stub pockets. Setup 2, each half on its +Y face: both key mortises through.
// Dogbones (DOGBONE) at the channel end, the pocket ends, the rod's three shoulder corners and all key-mortise corners.
// 1/8 in bit: a 1/4 in bit's bones would remove the 8.4 key holes' bearing walls at coupon size; 3.9 mm stay flat.
// Print (PETG): rod on its top face (-z: body, rod and stubs all sit on the bed); channel on its bottom (+z); keys flat.
// Watch: each key hole's print ceiling (rod: hole floor, channel: hole roof) is a bearing land between two dogbone
// troughs and prints in air: rod 16.0 mm ledge, channel 11.8 mm ledge, each a 3.9 mm island. Accepted (print_accept,
// Jacob 2026-10-21): slicer supports in the key holes. Layers run across the rod ligaments: a fit test only.
STOCK = 40;              // mm square section of both members (page 20, printed at 2x; -D STOCK=88.9 is a 4x4)
LEN = 3*STOCK;           // mm joint length, rod body end to channel end (page 60)
ROD = 0.4*STOCK;         // mm square rod section (page 8)
ROD_L = 2*STOCK;         // mm rod length past the body shoulder (page 40)
KEY = 0.2*STOCK;         // mm square key section (page 4)
KEY_X1 = 0.6*STOCK;      // mm first key centre from the shoulder (page 12)
KEY_X2 = 1.4*STOCK;      // mm second key centre from the shoulder (page 28)
PROUD = 0.2*STOCK;       // mm key standing past each outer face (page 4)
STUB_L = 0.15*STOCK;     // mm shoulder stub along the rod (page 3)
STUB_W = 0.15*STOCK;     // mm shoulder stub out from each rod side (page 3)
STUB_H = 0.3*STOCK;      // mm shoulder stub height down from the top (page 6)
CLR = 0.20;              // mm per face: channel, floor, ends, stub pockets, key holes, UNVERIFIED
OPEN = 1.6*STOCK;        // mm keys withdraw -Y at POSE 1 (page slider max 32, scaled; clears both halves)
BIT_D = 3.175;           // mm router bit (1/8 in; see header)
DOGBONE = true;          // false: square-cornered hand-cut version
PART = "all";            // rod | channel | key_a | key_b | all | none
POSE = 0;                // 0 = assembled and keyed, 1 = both keys withdrawn OPEN along -Y
EPS = 0.01;              // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module sao_shachi_tsugi(stock=STOCK, len=LEN, rod=ROD, rod_l=ROD_L, key=KEY, key_x=[KEY_X1, KEY_X2], proud=PROUD,
        stub_l=STUB_L, stub_w=STUB_W, stub_h=STUB_H, clr=CLR, open=OPEN, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    w = stock;  h = stock;  big = 4*stock;
    bottom = h - rod;                            // rod underside
    kz = h - rod/2;                              // key axis height
    q = key/2 + clr;                             // key hole half-size
    ch = rod/2 + clr;                            // channel half-width
    floor = bottom - clr;                        // channel floor
    pz = h - stub_h - clr;                       // stub pocket floor
    wall = w/2 - ch - stub_w;                    // cheek outside the stub pockets
    lig = rod/2 - q;                             // rod above and below a key hole
    roof = h - (kz + q);                         // cheek above a key hole
    key_len = w + 2*proud;
    r = bit_d/2;  dd = (r - 0.05)/sqrt(2);       // dogbone centre, per axis, into the cut-away
    a_dog = dogbone ? r*r*(PI/2 - 1) : 0;        // wood area one dogbone removes
    slide = open*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(min(wall, lig, roof, floor) >= 2, "a wall, ligament or floor under 2 mm");
    assert(min(key_x) - q > stub_l + clr && max(key_x) + q < rod_l, "a key hole runs into a stub or off the rod");
    assert(open >= w/2 + key_len/2, "keys do not clear the halves at POSE 1");
    assert(clr >= 0 && bit_d > 0 && (dogbone == true || dogbone == false));

    // A vertical dogbone at corner (x, y), cut-away toward (sx, sy), from z0 to z1.
    module dog_z(x, y, sx, sy, z0, z1) if (dogbone)
        translate([x + sx*dd, y + sy*dd, z0]) cylinder(r=r, h=z1 - z0, $fn=32);
    // The four corners of a key mortise through Y, at x.
    module hole(x) {
        translate([x - q, -big/2, kz - q]) cube([2*q, big, 2*q]);
        if (dogbone) for (sx = [-1, 1], sz = [-1, 1])
            translate([x + sx*(q - dd), 0, kz + sz*(q - dd)]) rotate([90, 0, 0]) cylinder(r=r, h=big, center=true, $fn=32);
    }

    module rod_half() difference() {             // full stock, body at x < 0, rod cut from x 0 to rod_l
        translate([-(len - rod_l), -w/2, 0]) cube([len, w, h]);
        translate([0, -big/2, -EPS]) cube([big, big, bottom + EPS]);                       // under the rod
        for (s = [-1, 1]) mirror([0, s < 0 ? 1 : 0, 0]) {
            translate([stub_l, rod/2, bottom - EPS]) cube([big, big, h]);                   // beside the rod
            translate([0, rod/2 + stub_w, bottom - EPS]) cube([big, big, h]);               // beside the stub
            translate([0, rod/2, bottom - EPS]) cube([big, big, h - stub_h - bottom + EPS]); // under the stub
            dog_z(0, rod/2 + stub_w, 1, 1, h - stub_h - EPS, h + EPS);
            dog_z(stub_l, rod/2, 1, 1, h - stub_h - EPS, h + EPS);
            dog_z(0, rod/2, 1, 1, bottom - EPS, h - stub_h);
        }
        for (x = key_x) hole(x);
    }
    module channel_half() difference() {         // full stock from x clr to len, open channel on top
        translate([clr, -w/2, 0]) cube([len - clr, w, h]);
        translate([clr - EPS, -ch, floor]) cube([rod_l + EPS, 2*ch, h]);
        translate([clr - EPS, -(ch + stub_w), pz]) cube([stub_l + EPS, 2*(ch + stub_w), h]);
        for (s = [-1, 1]) {
            dog_z(rod_l + clr, s*ch, -1, -s, floor, h + EPS);
            dog_z(stub_l + clr, s*(ch + stub_w), -1, -s, pz, h + EPS);
        }
        for (x = key_x) hole(x);
    }
    module key_at(x) translate([x - key/2, -key_len/2 - slide, kz - key/2]) cube([key, key_len, key]);

    if (PART == "rod" || PART == "all") rod_half();
    if (PART == "channel" || PART == "all") channel_half();
    if (PART == "key_a" || PART == "all") key_at(key_x[0]);
    if (PART == "key_b" || PART == "all") key_at(key_x[1]);

    // Analytic volumes (gate 5, 2 %): stock less its cuts, by hand. Overlapping dogbone bites are ignored.
    nk = len(key_x);
    v_rod = (len - rod_l)*w*h + rod*rod*rod_l + 2*stub_l*stub_w*stub_h - nk*4*q*q*rod
        - 2*a_dog*(2*stub_h + (h - stub_h - bottom)) - nk*4*a_dog*rod;
    v_chan = (len - clr)*w*h - rod_l*2*ch*(h - floor) - stub_l*2*stub_w*(h - pz)
        - nk*4*q*q*2*(w/2 - ch) - 2*a_dog*((h - floor) + (h - pz)) - nk*4*a_dog*2*(w/2 - ch);
    v_key = key*key*key_len;
    acc = "\"by\":\"Jacob\",\"date\":\"2026-11-01\",\"why\":\"slicer supports in the key holes\"}";
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"rod\",\"channel\",\"key_a\",\"key_b\"],",
        "\"bear\":[[\"rod\",\"channel\"],[\"key_a\",\"rod\"],[\"key_a\",\"channel\"],[\"key_b\",\"rod\"],[\"key_b\",\"channel\"]],",
        "\"moves\":[\"key_a\",\"key_b\"],\"stays\":[\"rod\",\"channel\"],",
        "\"print\":{\"rod\":\"-z\",\"channel\":\"+z\",\"key_a\":\"+z\",\"key_b\":\"+z\"},",
        "\"print_accept\":{\"rod\":[{\"kind\":\"ledge\",\"upto\":16.0,", acc,
        ",{\"kind\":\"island\",\"upto\":3.93,", acc, "],",
        "\"channel\":[{\"kind\":\"ledge\",\"upto\":11.8,", acc,
        ",{\"kind\":\"island\",\"upto\":3.93,", acc, "]},",
        "\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"rod\":", v_rod, ",\"channel\":", v_chan, ",\"key_a\":", v_key, ",\"key_b\":", v_key, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " len=", len, " rod=", rod, "x", rod_l, " channel=", 2*ch,
        " floor=", floor, " key=", key, " key_hole=", 2*q, " key_x=", key_x, " key_len=", key_len,
        " rod_ligament=", lig, " cheek_roof=", roof, " cheek_wall=", wall, " cheek=", w/2 - ch,
        " key_bearing_mm2=", key*rod, "+", key*2*(w/2 - ch), " rod_seat_mm2=", rod*rod_l, " travel=", slide,
        " open=", open, " dogbone=", dogbone ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
sao_shachi_tsugi(EMIT=true);
