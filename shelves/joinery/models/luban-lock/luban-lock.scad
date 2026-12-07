// A8-10 鲁班锁 Lǔbān suǒ, six-stick burr: notched square sticks, the KEY marked by its end rebate. mm. 2026-10-21.
// Frame: X sticks at y=±STOCK/2, Y sticks at z=±STOCK/2, Z sticks at x=±STOCK/2, all crossing at the origin.
// Load: a push along any stick but the key bears on the notch shoulders of the sticks crossing it; no glue, no
// hardware. The key slides free both ways along x, so only its friction holds the lock, as in any six-piece burr.
// Take-apart (POSE 0→1, one stick per sixth): key +x, Y− +y, Z− +z, Z+ −z, X+ +x, Y+ +y.
// Geometry is web/model.js's box table (2026-10), with ONE change: its Z+ top block ended at STOCK/2+c and sat
// face-on on Y+'s notch floor with no gap; here it ends at STOCK/2−c and a bridge on its far half joins it.
// CLR is the gap between neighbouring faces (each stick is CLR/2 under nominal on every notched face), UNVERIFIED.
// MEASURED: nothing. Lengths, notch depths and key rebate are model.js proportions of STOCK; none invented.
// CNC (2 setups, the stick turned once). Every cut is a dado or rebate open on two faces, so there is no
// inside vertical corner and DOGBONE has nothing to relieve. Setups: key +z (end rebate); Y− +z; Y+ −z;
// X+ −y (wide half-depth dado) then −z (centre dado); Z− +x (long rebate) then −y (centre dado);
// Z+ −x (rebates either side of the island) then −y (centre dado). Narrowest cut 0.5·STOCK, wider than BIT_D.
// Print (PETG) each stick on its one unnotched long face, notches up or through: no overhang, no bridge.
// Assembly is the take-apart reversed: Y+, X+, Z+, Z−, Y−, then the key slid in along x last.
STOCK = 20;          // mm square section of every stick (model.js default; 18–24 on the page)
LEN = 3.5*STOCK;     // mm stick length
KEY_REBATE = 0.5*STOCK; // mm length of the key's end rebate (half the stick deep)
CLR = 0.20;          // mm gap between neighbouring faces, UNVERIFIED
BIT_D = 6.35;        // mm router bit, 1/4 in; drawn nowhere, every cut is open on two faces
DOGBONE = true;      // no inside vertical corners exist, so true and false draw the same sticks
OUT = LEN + STOCK/2; // mm each stick's slide at the end of its window, clear of the crossing
PART = "all";        // key | y_minus | z_minus | x_plus | y_plus | z_plus | all | none
POSE = 0;            // 0 = assembled, 1 = all six slid apart in sequence

NAMES = ["key", "y_minus", "z_minus", "x_plus", "y_plus", "z_plus"];
AXES = [[1,0,0], [0,1,0], [0,0,1], [0,0,-1], [1,0,0], [0,1,0]];   // take-apart direction, in order
ORDER = [0, 1, 2, 4, 5, 3];          // NAMES index → slot in the take-apart (z_plus goes fourth)

module bx(x, X, y, Y, z, Z) translate([x, y, z]) cube([X - x, Y - y, Z - z]);

// One stick of the burr, in place, assembled. clr is the gap between neighbours.
module luban_stick(name, stock=STOCK, len=LEN, key_rebate=KEY_REBATE, clr=CLR) {
    a = stock/2;  b = stock;  c = clr/2;  L = len/2;  lo = -a + c;  hi = a - c;
    if (name == "key") {             // plain stick, top half rebated off its +x end
        bx(-L, L - key_rebate, -b + c, -c, lo, hi);
        bx(L - key_rebate, L, -b + c, -c, lo, 0);
    }
    if (name == "y_minus") {         // dado 2·STOCK long, half deep, on its +z face
        bx(lo, hi, -L, -b - c, -b + c, -c);
        bx(lo, hi, -b - c, b + c, -b + c, -a - c);
        bx(lo, hi, b + c, L, -b + c, -c);
    }
    if (name == "z_minus") difference() {   // +x half rebated from the −z end to the far shoulder; −y centre dado
        e = 0.01;                    // one stick less two cutters that overshoot every face they open
        bx(-b + c, -c, lo, hi, -L, L);
        bx(-a - c, -c + e, lo - e, hi + e, -L - e, b + c);
        bx(-b + c - e, -c + e, lo - e, c, -a - c, a + c);
    }
    if (name == "x_plus") {          // −y dado 2·STOCK long; centre quadrant left at +y, +z
        bx(-L, -b - c, c, b - c, lo, hi);
        bx(-b - c, -a - c, a + c, b - c, lo, hi);
        bx(-a - c, a + c, a + c, b - c, c, hi);
        bx(a + c, b + c, a + c, b - c, lo, hi);
        bx(b + c, L, c, b - c, lo, hi);
    }
    if (name == "y_plus") {          // dado 2·STOCK long, half deep, on its −z face
        bx(lo, hi, -L, -b - c, c, b - c);
        bx(lo, hi, -b - c, b + c, a + c, b - c);
        bx(lo, hi, b + c, L, c, b - c);
    }
    if (name == "z_plus") {          // −x half rebated either side of an island; −y centre dado
        bx(c, b - c, lo, hi, -L, -b - c);
        bx(a + c, b - c, lo, hi, -b - c, -a - c);
        bx(a + c, b - c, c, hi, -a - c, a + c);   // runs to a+c: the bridge to the top block
        bx(c, b - c, c, hi, c, a - c);            // the island, a−c under Y+'s notch floor
        bx(a + c, b - c, lo, hi, a + c, L);
    }
}

module luban_lock(stock=STOCK, len=LEN, key_rebate=KEY_REBATE, clr=CLR, bit_d=BIT_D, out=OUT,
                  PART=PART, POSE=POSE, EMIT=false) {
    assert(POSE >= 0 && POSE <= 1);
    assert(clr >= 0 && clr < stock/4, "CLR must stay under a quarter of STOCK");
    assert(len >= 2*stock + 2*key_rebate, "sticks too short for the crossing and the key rebate");
    assert(out >= len, "OUT must carry each stick clear of the crossing");
    assert(stock/2 >= bit_d, "a half-STOCK dado is narrower than the bit");
    for (i = [0:5]) if (PART == "all" || PART == NAMES[i]) {
        k = ORDER[i];  f = min(1, max(0, 6*POSE - k));
        translate(out*f*AXES[k]) luban_stick(NAMES[i], stock, len, key_rebate, clr);
    }
    w = function(k) [k/6, (k + 1)/6];
    st = function(k) k == 0 ? [[1/6, 1]] : k == 5 ? [[0, 5/6]] : [[0, k/6], [(k + 1)/6, 1]];
    win = [for (i = [0:5]) let(k = ORDER[i])
        str("\"", NAMES[i], "_moves\":", w(k), ",\"", NAMES[i], "_stays\":", st(k))];
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"key\",\"y_minus\",\"z_minus\",\"x_plus\",\"y_plus\",\"z_plus\"],",
        "\"bear\":[[\"key\",\"y_minus\"],[\"key\",\"z_minus\"],[\"key\",\"y_plus\"],[\"key\",\"z_plus\"],",
        "[\"y_minus\",\"x_plus\"],[\"y_minus\",\"z_plus\"],[\"x_plus\",\"y_plus\"],[\"x_plus\",\"z_plus\"]],",
        "\"moves\":[\"key\",\"y_minus\",\"z_minus\",\"x_plus\",\"y_plus\",\"z_plus\"],",
        "\"stays\":[\"key\",\"y_minus\",\"z_minus\",\"x_plus\",\"y_plus\",\"z_plus\"],",
        "\"motion_windows\":{", win[0], ",", win[1], ",", win[2], ",", win[3], ",", win[4], ",", win[5], "},",
        "\"clr\":", clr, ",\"print\":{\"key\":\"+z\",\"y_minus\":\"+z\",\"z_minus\":\"+x\",\"x_plus\":\"-y\",",
        "\"y_plus\":\"-z\",\"z_plus\":\"-x\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " len=", len, " key_rebate=", key_rebate,
        " notch_depth=", stock/2, " dado_long=", 2*stock + clr, " centre_web=", stock/2 - clr, "x", stock/2 - clr,
        " gap=", clr, " slide=", out, " order=key,y_minus,z_minus,z_plus,x_plus,y_plus dogbones=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}

luban_lock(EMIT=true);
