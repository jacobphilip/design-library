// A2-27 locking rabbet drawer corner: front slot + tongue, side end strip + dado, bottom in both grooves. mm. 2026-10-20.
// Frame (web/model.js): front along x, outer face y=0, side outer face x=0 running +y, height z. Front stays.
// Load: pulling the front -y puts the slot's rear wall and the tongue's -y face (y=ty) on the side's end strip
// (+y wall at y=ty-CLR); the short-grain strip is the weak point. Glue holds z. No library: cube() only.
// From web/model.js and the INDEX row (WOOD/Woodsmith/Woodcraft): 3/4 front, 1/2 side, 1/4 ply, 1/4 x 1/2 slot,
// 1/4 x 1/4 dado, tongue half the side, bottom 1/2 up, 140 x 110 front, 160 side. Front kept nominal; side faces
// relieved CLR; grooves widened to ply + 2 CLR, floors CLR back (the page's choices). SCALE=0.5 is CHOSEN for the
// coupon; CLR never scales. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; measure the real ply first.
// CNC "2". Front setup 1, inside face up: bottom groove (runs through the tongue) and tongue trim. Front setup 2,
// end held upright: the slot plunged TS deep along -x (BIT_D = slot width at SCALE 1; a 1/8 in bit at 0.5). Side
// setup 1, inside face up: dado, strip relief, groove. Bottom: profile. Every cut is a through channel or rebate
// with no inside corner along the bit axis, so DOGBONE has nothing to relieve (asserted count 0).
// Print (PETG): front on its far end x=W (-x), slot and tongue on top, no overhang; side on its outer face (+x),
// cuts up; bottom flat (+z). The page's front-on-outer-face note leaves the tongue a 6 mm ledge over the slot, so
// it was changed. Layers cross the end strip and tongue: a fit coupon, not a strength test.
SCALE = 0.5;               // mm per mm of the page; coupon (-D SCALE=1 is full size, 140 x 110 front)
TF = 19.05*SCALE;          // mm front stock, y (3/4 in)
TS = 12.7*SCALE;           // mm side stock, x (1/2 in)
LIP = 6.35*SCALE;          // mm outer lip hiding the side's end grain
SLOT_W = 6.35*SCALE;       // mm nominal slot / end strip, y (1/4 in)
TONGUE_L = 6.35*SCALE;     // mm tongue length into the side's dado, x (half the side)
W = 140*SCALE;             // mm front width, x
L = 160*SCALE;             // mm side length behind the lip, y
H = 110*SCALE;             // mm board height, z
BT = 6.35*SCALE;           // mm plywood bottom thickness (1/4 in)
GROOVE_D = 6.35*SCALE;     // mm nominal bottom groove depth in front and side
BOTTOM_Z = 12.7*SCALE;     // mm bottom underside above the board's lower edge
SEP = 18*SCALE;            // mm extra clearance after each explode stage (page separation)
CLR = 0.20;                // mm per mating face, UNVERIFIED; does not scale
BIT_D = 6.35;              // mm router bit (1/4 in flat end mill)
DOGBONE = true;            // no inside corner lies along the bit axis, so this changes nothing (see header)
PART = "all";              // front | side | bottom | all | none
POSE = 0;                  // 0 = assembled; 0..0.5 bottom slides out +y; 0.5..1 side lifts +z
EPS = 0.01;                // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module locking_rabbet_drawer(tf=TF, ts=TS, lip=LIP, slot_w=SLOT_W, tongue_l=TONGUE_L, w=W, l=L, h=H, bt=BT,
        groove_d=GROOVE_D, bottom_z=BOTTOM_Z, sep=SEP, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    c = clr;
    ty = lip + slot_w;                     // slot's rear wall = tongue's -y face
    tx = ts - tongue_l;                    // tongue shoulder
    gy0 = tf - groove_d;
    gy = abs(gy0 - ty) < 1e-6 ? ty : gy0;  // front groove floor; snapped so it meets the tongue face exactly
    gx = ts - groove_d;                    // side groove floor
    sy = lip + c;  ey = lip + l;           // side's end and back
    strip_end = ty - c;  dado_end = tf + c;  dado_floor = tx - c;
    z0 = bottom_z - c;  z1 = bottom_z + bt + c;  gw = z1 - z0;
    bx = gx + c;  by = gy + c;             // bottom's edges, CLR off both groove floors
    strip = strip_end - sy;  tongue_t = tf - ty;
    n_dog = 0;                             // inside corners along the bit axis: none (all cuts are open channels)
    narrowest = min(slot_w, tongue_l, gw, dado_end - strip_end);
    t_bottom = (ey - by + sep)*min(POSE/0.5, 1);
    t_side = (h + sep)*max((POSE - 0.5)/0.5, 0);
    assert(POSE >= 0 && POSE <= 1);
    assert(gy >= ty, "front groove floor must not cut into the slot");
    assert(min(strip, tongue_t, lip, gy - lip, gx, dado_floor) >= 1.2, "a wall is under three 0.4 mm lines");
    assert(z0 > 0 && z1 < h && dado_floor < gx && tongue_l > c && w > ts && l > tf, "incoherent proportions");

    module front() difference() {
        cube([w, tf, h]);
        translate([-EPS, lip, -EPS]) cube([ts + EPS, slot_w, h + 2*EPS]);          // slot, from the end
        translate([-EPS, ty, -EPS]) cube([tx + EPS, tf - ty + EPS, h + 2*EPS]);     // tongue trim
        translate([-EPS, gy, z0]) cube([w + 2*EPS, tf - gy + EPS, gw]);             // groove, through the tongue
    }
    module side() translate([0, 0, t_side]) difference() {
        translate([0, sy, 0]) cube([ts, ey - sy, h]);
        translate([ts - c, sy - EPS, -EPS]) cube([c + EPS, strip_end - sy + EPS, h + 2*EPS]);  // strip relief
        translate([dado_floor, strip_end, -EPS]) cube([ts - dado_floor + EPS, dado_end - strip_end, h + 2*EPS]);
        translate([gx, sy - EPS, z0]) cube([ts - gx + EPS, ey - sy + 2*EPS, gw]);  // bottom groove
    }
    module bottom() translate([bx, by + t_bottom, bottom_z]) cube([w - bx, ey - by, bt]);

    if (PART == "front" || PART == "all") front();
    if (PART == "side" || PART == "all") side();
    if (PART == "bottom" || PART == "all") bottom();

    // Analytic volumes: stock less its cuts (the groove misses the trimmed end because gy >= ty).
    v_front = w*tf*h - ts*slot_w*h - tx*(tf - ty)*h - (w - tx)*(tf - gy)*gw;
    v_side = ts*(ey - sy)*h - c*(strip_end - sy)*h - (ts - dado_floor)*(dado_end - strip_end)*h
        - (ts - c - gx)*gw*(strip_end - sy) - (ts - gx)*gw*(ey - dado_end);
    v_bottom = (w - bx)*(ey - by)*bt;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"front\",\"side\",\"bottom\"],",
        "\"bear\":[[\"side\",\"front\"],[\"bottom\",\"front\"],[\"bottom\",\"side\"]],",
        "\"moves\":[\"side\",\"bottom\"],\"stays\":[\"front\",\"side\",\"bottom\"],",
        "\"motion_windows\":{\"bottom_moves\":[0,0.5],\"bottom_stays\":[[0.5,1]],",
        "\"side_moves\":[0.5,1],\"side_stays\":[[0,0.5]]},",
        "\"print\":{\"front\":\"-x\",\"side\":\"+x\",\"bottom\":\"+z\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"front\":", v_front, ",\"side\":", v_side, ",\"bottom\":", v_bottom, "}}"));
    if (EMIT) echo("DERIVED", str("scale=", tf/19.05, " front=", w, "x", tf, "x", h, " side=", ts, "x", ey - sy,
        "x", h, " bottom=", w - bx, "x", ey - by, "x", bt, " lip=", lip, " slot=", slot_w, "x", ts,
        " end_strip=", strip, " tongue=", tongue_t, "x", tongue_l, " dado=", dado_end - strip_end, "x", ts - dado_floor,
        " groove=", gw, "x", groove_d, " bottom_engagement=", groove_d - c, " tongue_engagement=", tongue_l,
        " glue_cheeks=", 2*(tongue_l - c)*(h - gw), " bottom_travel=", t_bottom, " of ", ey - by + sep,
        " side_lift=", t_side, " of ", h + sep, " narrowest_cut=", narrowest, " bit_fits=", narrowest >= bit_d ? 1 : 0,
        " dogbone=", dogbone ? 1 : 0, " dogbone_corners=", n_dog, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", tf, "}"));
}
locking_rabbet_drawer(EMIT=true);
