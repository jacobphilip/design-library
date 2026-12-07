// L6-09 magnetic return, the latches shelf's spring-free return. mm. 2026-10-20.
// Two prints: socket housing (blind bore, a keeper pocket at its foot) and plug (body, nose pocket for the magnet,
// pull plate). Load: +Y pull on the plug; nothing hooks, no land. The hold is the field across the magnet face and
// the keeper face; the bore only guides the plug (CLR per face). The magnet stands PROUD of the nose so polymer
// never sits between magnet and steel (INDEX L6-09 note). No library: cube() only.
// Geometry and defaults are web/model.js's derive(), 2026-09-24, made whole: no section cut, roof and +X wall kept.
// CHOSEN here, not on the page: the keeper pocket (bore stepped to keeper + CLR, KT deep); the magnet pocket floor at
// the magnet's nominal back face (page: CLR behind it); GRIP_W 20 (page 14) so the plate holds the whole plug section.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Pull force and return reach are unknown: a magnet has no
// rate, so neither is modelled; measure how far off the keeper it still pulls home before trusting TRAVEL.
// Bought: NdFeB block magnet 10x5x4 (grade unrecorded), glued in the nose pocket, poles along Y; low-carbon steel
// keeper 15.4x8.8x3 cut from 3 mm flat bar, glued in its pocket. Both drawn DRAW_CLR under on their seat faces.
// Print (PETG): housing on its back wall, mouth up (+y): every face is a wall and the keeper step faces up.
// Plug on its pull plate, nose up (-y): the magnet pocket opens up, nothing overhangs. Watch elephant foot at the
// housing mouth's bed end (it is the keeper pocket) and the plug's plate edge; deburr the bore if the plug drags.
// POSE 0 = seated, magnet GAP0 off its keeper; POSE 1 = plug pulled TRAVEL out along +Y, still in the bore.
CLR = 0.20;          // mm clearance per face (plug in bore, magnet and keeper in pockets), UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on the face it seats on
T = 2.5;             // mm housing wall, floor, roof and back
W = 22;              // mm housing outside width (x)
D = 26;              // mm housing outside depth (y), mouth at y=0
H = 15;              // mm housing outside height (z)
KW = 15.4;           // mm steel keeper width (x)
KH = 8.8;            // mm steel keeper height (z)
KT = 3;              // mm steel keeper thickness (y), also the keeper pocket depth
MW = 10;             // mm magnet width (x)
MH = 5;              // mm magnet height (z)
MT = 4;              // mm magnet thickness (y), along the pull
PROUD = 0.8;         // mm magnet face proud of the plug nose
GAP0 = 0.05;         // mm magnet-to-keeper display gap when seated
TRAVEL = 12;         // mm plug pull at POSE 1
BODY_L = 20;         // mm plug body behind the magnet pocket
GRIP_W = 20;         // mm pull plate width (x), chosen >= plug width so the plug prints on it
GRIP_T = 2.5;        // mm pull plate thickness (y)
GRIP_H = 12;         // mm pull plate height (z)
PART = "all";        // housing | plug | magnet | keeper | all | none
POSE = 0;            // 0 seated on the keeper, 1 pulled TRAVEL off it

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module magnetic_return(clr=CLR, draw_clr=DRAW_CLR, t=T, w=W, d=D, h=H, kw=KW, kh=KH, kt=KT, mw=MW, mh=MH, mt=MT,
        proud=PROUD, gap0=GAP0, travel=TRAVEL, body_l=BODY_L, grip_w=GRIP_W, grip_t=GRIP_T, grip_h=GRIP_H,
        PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    bw = w - 2 * t;  bh = h - 2 * t;  zc = t + bh / 2;     // bore section and its centre height
    y_back = -d + t;                                       // keeper pocket floor
    k_face = y_back + kt;                                  // keeper face = the step where the bore widens
    pw = bw - 2 * c;  ph = bh - 2 * c;                     // plug section
    gap = gap0 + POSE * travel;
    y_mag = k_face + gap;                                  // magnet face
    y_nose = y_mag + proud;
    y_pf = y_mag + mt;                                     // magnet pocket floor
    y_rear = y_pf + c + body_l;                            // plug rear face, the pull plate's front
    guided = -(k_face + gap0 + proud + travel);            // plug length still in the bore at POSE 1
    assert(POSE >= 0 && POSE <= 1);
    assert(kw + 2 * c < bw && kh + 2 * c < bh, "keeper pocket is not inside the bore");
    assert(mw + 2 * c <= pw - 2.4 && mh + 2 * c <= ph - 2.4, "magnet pocket wall under three 0.4 mm lines");
    assert(proud > 0 && proud < mt, "magnet must stand proud of the nose and still sit in its pocket");
    assert(guided >= 5, "plug leaves the bore guide at full travel");
    assert(grip_w >= pw && grip_h >= ph, "pull plate must hold the whole plug section to print on it");
    assert(y_rear > 0, "pull plate inside the mouth");

    module housing() difference() {
        translate([-w / 2, -d, 0]) cube([w, d, h]);
        translate([-bw / 2, k_face, t]) cube([bw, d, bh]);                             // bore, out through the mouth
        translate([-(kw / 2 + c), y_back, zc - kh / 2 - c]) cube([kw + 2 * c, kt + 0.01, kh + 2 * c]);   // keeper pocket
    }
    module plug() translate([0, gap - gap0, 0]) difference() {
        n = k_face + gap0 + proud;  pf = k_face + gap0 + mt;  r = pf + c + body_l;
        union() {
            translate([-pw / 2, n, t + c]) cube([pw, r - n + 0.01, ph]);                // body, 0.01 into the plate
            translate([-grip_w / 2, r, zc - grip_h / 2]) cube([grip_w, grip_t, grip_h]);                 // pull plate
        }
        translate([-(mw / 2 + c), n - 0.01, zc - mh / 2 - c]) cube([mw + 2 * c, pf - n + 0.01, mh + 2 * c]);   // magnet pocket
    }
    module magnet() translate([-mw / 2, y_mag, zc - mh / 2]) cube([mw, mt - draw_clr, mh]);
    module keeper() translate([-kw / 2, y_back + draw_clr, zc - kh / 2]) cube([kw, kt - draw_clr, kh]);
    if (PART == "housing" || PART == "all") housing();
    if (PART == "plug" || PART == "all") plug();
    if (PART == "magnet" || PART == "all") magnet();
    if (PART == "keeper" || PART == "all") keeper();

    v_housing = w * d * h - bw * bh * (d - t - kt) - (kw + 2 * c) * (kh + 2 * c) * kt;
    v_plug = pw * ph * (mt - proud + c + body_l) + grip_w * grip_t * grip_h - (mw + 2 * c) * (mh + 2 * c) * (mt - proud);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"plug\",\"magnet\",\"keeper\"],",
        "\"bear\":[[\"magnet\",\"keeper\"],[\"plug\",\"housing\"]],",
        "\"moves\":[\"plug\",\"magnet\"],\"stays\":[\"housing\",\"keeper\"],\"clr\":", c,
        ",\"print\":{\"housing\":\"+y\",\"plug\":\"-y\"},\"bought\":[\"magnet\",\"keeper\"],",
        "\"analytic\":{\"housing\":", v_housing, ",\"plug\":", v_plug, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " bore=", bw, "x", bh, " plug=", pw, "x", ph,
        " keeper_pocket=", kw + 2 * c, "x", kh + 2 * c, "x", kt, " magnet_pocket=", mw + 2 * c, "x", mh + 2 * c, "x", mt - proud,
        " proud=", proud, " air_gap=", gap, " travel=", POSE * travel, " guided_at_full_travel=", guided,
        " plug_length=", y_rear + grip_t - y_nose, " nose_to_step=", y_nose - k_face,
        " force_modelled=0 return_reach=unknown fit_verified=0"));
}
magnetic_return(EMIT=true);
