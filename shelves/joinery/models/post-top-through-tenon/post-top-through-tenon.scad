// A6-02 post-top through tenon, drawbored peg — the first SOLID-SPEC joint. mm. 2026-09-30.
// DELIVERABLE: `use` this file and cut timbers with a6_02_post_cut() and a6_02_tie_cut() (Jacob, 2026-09-30:
// "all our wood joints that the homes were built off should be scad"). Joint frame: post axis +z, shoulder
// plane z=0 with the post below, tie running along x on the shoulders, peg driven along +y.
// Load: the tie's weight bears -z on the post's shoulders (z=0 outside the tenon); the peg, on the tenon
// bore's lower face, resists the tie lifting off. The tenon cheeks only locate the tie sideways.
// No library: cube() and difference() only, so the file evaluates in milliseconds and can run live on a page.
// DRAWBORE: the tenon bore sits DRAWBORE lower than the tie bore. A rigid peg cannot pass (0.36 mm offset
// against 0.2 mm clearance at the coupon); in wood the peg bends and pulls the shoulders tight. So the peg is
// UNDRIVEN, nose at the tenon mouth, and POSE only withdraws it. DRAWBORE=0 gives a peg that slides through.
// Proportions are the teaching page's (web/model.js, 2026-09-21); the offset is 1/16 in at a 4x4, scaled.
// MEASURED: nothing yet. CLR 0.2 per face is UNVERIFIED; the coupon's three ties (1/2/3 dots = CLR, CLR-0.1,
// CLR+0.1) turn it into a number. The printed peg is full length, so it can be driven through the coupon.
// Printing (PETG): post standing (+z, tenon up, its bore a PEG+2*CLR bridge), ties flat (+z), peg flat (+z)
// with its nose tapered in plan so nothing overhangs. Layers cross the tenon root: fine for a fit coupon,
// not a strength test.
STOCK = 20;          // mm square section of the post; every default below is a proportion of it (-D STOCK=88.9 is a 4x4)
POST_L = 2.5*STOCK;  // mm post below the shoulder
TIE_L = 3.5*STOCK;   // mm tie length along x
TIE_W = STOCK;       // mm tie width, y
TIE_D = STOCK;       // mm tie depth, z
TENON_X = 0.4*STOCK; // mm tenon along the tie
TENON_Y = 0.6*STOCK; // mm tenon across the tie
PROUD = 0.4*STOCK;   // mm tenon standing above the tie
PEG = 0.15*STOCK;    // mm square peg side
PEG_LEVEL = 0.72;    // peg axis height as a fraction of TIE_D above the shoulder
DRAWBORE = 25.4/16 * STOCK/88.9;   // mm tenon bore below the tie bore: 1/16 in at a 4x4 (88.9 mm), scaled
PEG_TIP = 0.2*STOCK; // mm tapered nose
PEG_TAIL = 0.35*STOCK; // mm peg left proud of each tie face when driven
CLR = 0.2;           // mm clearance per face: mortise and bores
WITHDRAW = STOCK;    // mm peg travel at POSE=1
COUPON = false;      // true: the print-plate layout — post, three dotted ties, peg
PART = "all";        // post | tie | peg | all | none; coupon mode: post | tie1 | tie2 | tie3 | peg | all
POSE = 0;            // 0 = peg undriven at the tenon mouth, 1 = withdrawn WITHDRAW
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module a6_02_post_cut(tenon_x=TENON_X, tenon_y=TENON_Y, tie_d=TIE_D, proud=PROUD, peg=PEG,
                      peg_level=PEG_LEVEL, drawbore=DRAWBORE, clr=CLR, big=1000) {
    // Everything above the shoulder except the tenon, plus the tenon's (drawbored) peg bore.
    h = tie_d + proud;  pz = tie_d*peg_level - drawbore;  b = peg + 2*clr;
    difference() {
        translate([-big/2, -big/2, 0]) cube([big, big, big]);
        translate([-tenon_x/2, -tenon_y/2, -EPS]) cube([tenon_x, tenon_y, h + EPS]);
    }
    translate([-b/2, -big/2, pz - b/2]) cube([b, big, b]);
}
module a6_02_tie_cut(tenon_x=TENON_X, tenon_y=TENON_Y, tie_d=TIE_D, peg=PEG, peg_level=PEG_LEVEL,
                     clr=CLR, big=1000) {
    // The through mortise and the tie's peg bore, in the joint frame (tie underside on z=0).
    b = peg + 2*clr;
    translate([-tenon_x/2 - clr, -tenon_y/2 - clr, -big/2]) cube([tenon_x + 2*clr, tenon_y + 2*clr, big]);
    translate([-b/2, -big/2, tie_d*peg_level - b/2]) cube([b, big, b]);
}
module a6_02_peg(tie_w=TIE_W, tenon_y=TENON_Y, tie_d=TIE_D, peg=PEG, peg_level=PEG_LEVEL, peg_tip=PEG_TIP,
                 peg_tail=PEG_TAIL, clr=CLR, withdraw=0) {
    // Square peg along +y, full printed length, nose tapered in plan to half width.
    len = tie_w + 2*peg_tail;  tip = -tenon_y/2 - clr - withdraw;  y0 = tip - len;
    translate([0, 0, tie_d*peg_level - peg/2]) linear_extrude(peg)
        polygon([[-peg/2, y0], [peg/2, y0], [peg/2, tip - peg_tip], [peg/4, tip], [-peg/4, tip], [-peg/2, tip - peg_tip]]);
}

module post_top_through_tenon(stock=STOCK, post_l=POST_L, tie_l=TIE_L, tie_w=TIE_W, tie_d=TIE_D,
        tenon_x=TENON_X, tenon_y=TENON_Y, proud=PROUD, peg=PEG, peg_level=PEG_LEVEL, drawbore=DRAWBORE,
        peg_tip=PEG_TIP, peg_tail=PEG_TAIL, clr=CLR, withdraw=WITHDRAW,
        COUPON=COUPON, PART=PART, POSE=POSE, EMIT=false) {
    b = peg + 2*clr;  pz = tie_d*peg_level;  cheek_y = tie_w/2 - tenon_y/2 - clr;
    shoulder_x = stock/2 - tenon_x/2;  shoulder_y = stock/2 - tenon_y/2;
    relish = tie_d + proud - (pz - drawbore + b/2);             // tenon above its bore
    peg_len = tie_w + 2*peg_tail;
    assert(POSE >= 0 && POSE <= 1);
    assert(min(shoulder_x, shoulder_y) >= 2, "post shoulders under 2 mm");
    assert(cheek_y >= 1.2 && tie_l/2 - tenon_x/2 - clr >= 1.2, "a tie cheek is under three 0.4 mm lines");
    assert(pz + b/2 < tie_d && pz - drawbore - b/2 > 0, "peg bore leaves the tie or the tenon");
    assert(relish >= peg, "tenon has less than one peg of wood above its bore");
    assert(drawbore >= 0 && drawbore < b, "drawbore must be under the bore size");
    clrs = [clr, clr - 0.1, clr + 0.1];                          // 1, 2, 3 dots

    module post() difference() {
        translate([-stock/2, -stock/2, -post_l]) cube([stock, stock, post_l + tie_d + proud + stock]);
        a6_02_post_cut(tenon_x, tenon_y, tie_d, proud, peg, peg_level, drawbore, clr);
    }
    module tie(c=clr, dots=0) difference() {
        translate([-tie_l/2, -tie_w/2, 0]) cube([tie_l, tie_w, tie_d]);
        a6_02_tie_cut(tenon_x, tenon_y, tie_d, peg, peg_level, c);
        for (j = [0:1:dots - 1]) translate([tie_l/2 - 6, (j - (dots - 1)/2)*3, tie_d - 0.6])
            cylinder(d=1.6, h=1, $fn=16);
    }
    module pegp(w=0) a6_02_peg(tie_w, tenon_y, tie_d, peg, peg_level, peg_tip, peg_tail, clr, w);

    if (!COUPON) {
        if (PART == "post" || PART == "all") post();
        if (PART == "tie" || PART == "all") tie();
        if (PART == "peg" || PART == "all") pegp(withdraw*POSE);
    } else {
        // The plate: everything on z=0, apart. Ties flat, post standing, peg flat.
        if (PART == "post" || PART == "all") translate([0, 0, post_l]) post();
        for (i = [0:2]) if (PART == str("tie", i + 1) || PART == "all")
            translate([stock/2 + 8 + tie_l/2, (i - 1)*(tie_w + 6), 0]) tie(clrs[i], i + 1);
        if (PART == "peg" || PART == "all")
            translate([-stock/2 - 8 - peg/2, tenon_y/2 + clr + peg_len/2, -(pz - peg/2)]) pegp(0);
    }

    // Analytic volumes (the gate checks them to 2 %): stock less its cuts, by hand.
    v_post = stock*stock*post_l + tenon_x*tenon_y*(tie_d + proud) - b*b*tenon_y;
    v_tie = function(c) tie_l*tie_w*tie_d - (tenon_x + 2*c)*(tenon_y + 2*c)*tie_d - 2*(peg + 2*c)^2*(tie_w/2 - tenon_y/2 - c);
    v_peg = peg*peg*(peg_len - peg_tip) + 0.75*peg*peg*peg_tip;
    if (EMIT) echo("MANIFEST", COUPON
        ? str("{\"parts\":[\"post\",\"tie1\",\"tie2\",\"tie3\",\"peg\"],\"bear\":[],\"moves\":[],",
              "\"stays\":[\"post\",\"tie1\",\"tie2\",\"tie3\",\"peg\"],",
              "\"print\":{\"post\":\"+z\",\"tie1\":\"+z\",\"tie2\":\"+z\",\"tie3\":\"+z\",\"peg\":\"+z\"},\"bought\":[],",
              "\"clr\":", clr, "}")
        : str("{\"parts\":[\"post\",\"tie\",\"peg\"],\"bear\":[[\"post\",\"tie\"],[\"peg\",\"tie\"]],",
              "\"moves\":[\"peg\"],\"stays\":[\"post\",\"tie\"],",
              "\"print\":{\"post\":\"+z\",\"tie\":\"+z\",\"peg\":\"+z\"},\"bought\":[],\"clr\":", clr, ",",
              "\"analytic\":{\"post\":", v_post, ",\"tie\":", v_tie(clr), ",\"peg\":", v_peg, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", stock, " tenon=", tenon_x, "x", tenon_y, " mortise=", tenon_x + 2*clr, "x",
        tenon_y + 2*clr, " proud=", proud, " peg=", peg, " peg_len=", peg_len, " peg_z=", pz, " drawbore=", drawbore,
        " shoulder_x=", shoulder_x, " shoulder_y=", shoulder_y, " cheek_y=", cheek_y, " relish=", relish,
        " coupon_clr=", clrs, " fit_verified=0"));
}
// Coupon plate, all parts: one top-level call per part, so `--enable=lazy-union` writes them as separate 3MF objects.
if (COUPON && PART == "all") {
    post_top_through_tenon(PART="post", EMIT=true);
    post_top_through_tenon(PART="tie1");  post_top_through_tenon(PART="tie2");
    post_top_through_tenon(PART="tie3");  post_top_through_tenon(PART="peg");
} else post_top_through_tenon(EMIT=true);
