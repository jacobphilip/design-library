// L1-18 retractable-reel lock (Flexi leash, badge reel): a toothed spool on a hub, a bought clock spring in its bore,
// and one printed slider that is both the lock button and the pawl. mm. 2026-10-20. No library: cube/cylinder/polygon.
// Load: the clock spring winds the spool CCW from +Z. A tooth's radial (steep) face, on y=0 at rest, bears on the
// slider's -y face (CLR off); the slider's tab carries it into the floor slot's +y wall, its button into the rim jamb.
// Press to lock: POSE 0 the button is flush with the rim and the pawl is in a gullet. POSE 0-SLIDE_END pulls the
// slider out TRAVEL until its nose clears the tooth tips; SLIDE_END-1 the spool rewinds one tooth pitch, free.
// From web/model.js (2026-09-19): R, WALL, FLOOR, HUB_R, SPOOL_R, SPOOL_T, N, TH, tooth shape, spring envelope, pawl
// and button sizes, TRAVEL. Departures, chosen here: whole housing, not the page's half section (it guides the
// slider; its open top shows the works); H 10 not 16, no roof rim; spool web and hub bore (the page's drum floats);
// the pawl has a square nose whose -y face is parallel to the steep face, so the steep face bears flat; the spool is
// clocked so that face lies on y=0; a stop tab in a floor slot sets both ends of the stroke; hub and drum notches.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (hub bore, floor, pawl to tooth, slots, stop tab).
// Bought: a badge-reel clock spring, drawn as the page's flat envelope (OD 22.2, ID 11.2, 2 wide), rate unknown.
// Assembly: spring into the spool bore (outer end in the drum notch), spool onto the hub (inner end in the hub slot),
// slider dropped in from above pulled out (tab into the floor slot, button into the open rim slot), then pressed in.
// Print (PETG): housing, spool on their floors (+z); slider on its -y side (+y). Gravity alone keeps spool, slider in.
R = 24;              // mm housing outside radius
WALL = 3;            // mm housing wall
FLOOR = 2.4;         // mm housing floor
H = 10;              // mm housing height (chosen; the page's 16 houses nothing above the spool)
HUB_R = 3.6;         // mm hub post radius
HUB_SLOT = 1.0;      // mm slot across the hub for the spring's inner end (chosen)
SPOOL_R = 14;        // mm spool drum radius (tooth root)
SPOOL_T = 3.2;       // mm spool and tooth height
WEB = 1.0;           // mm spool web under the spring (chosen)
N = 8;               // ratchet teeth
TH = 3.2;            // mm tooth height
NOTCH_W = 1.2;       // mm drum notch for the spring's outer end, width (chosen)
NOTCH_D = 1.0;       // mm drum notch depth past the bore (chosen)
SPRING_RI = 5.6;     // mm clock spring envelope inner radius
SPRING_RO = 11.1;    // mm clock spring envelope outer radius
SPRING_T = 2;        // mm clock spring width (axial)
PAWL_W = 3.2;        // mm pawl bar width (y)
PAWL_T = 3.2;        // mm pawl bar height (z)
BTN_W = 3.0;         // mm button length (x), flush with the rim at rest
BTN_D = 5;           // mm button width (y)
BTN_H = 5.2;         // mm button height (z)
TAB_X = 15.0;        // mm stop tab's inner face from the axis at rest (chosen)
TAB_L = 1.6;         // mm stop tab length (x) (chosen)
TAB_D = 2.0;         // mm stop tab depth below the slider (chosen)
TRAVEL = 3.5;        // mm slider stroke
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on a face it seats on
SLIDE_END = 0.6;     // POSE where the slider is out and the spool starts to run
FACETS = 96;         // facets on a full circle
PART = "all";        // housing | spool | slider | spring | all | none
POSE = 0;            // 0 locked, button flush; SLIDE_END released, button proud TRAVEL; 1 spool rewound one pitch

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module retractable_reel_lock(r=R, wall=WALL, floor_t=FLOOR, h=H, hub_r=HUB_R, hub_slot=HUB_SLOT, spool_r=SPOOL_R,
        spool_t=SPOOL_T, web=WEB, n=N, th=TH, notch_w=NOTCH_W, notch_d=NOTCH_D, spring_ri=SPRING_RI,
        spring_ro=SPRING_RO, spring_t=SPRING_T, pawl_w=PAWL_W, pawl_t=PAWL_T, btn_w=BTN_W, btn_d=BTN_D, btn_h=BTN_H,
        tab_x=TAB_X, tab_l=TAB_L, tab_d=TAB_D, travel=TRAVEL, clr=CLR, draw_clr=DRAW_CLR, slide_end=SLIDE_END,
        PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    dx = travel * clamp(POSE / slide_end);
    pitch = 360 / n;
    spin = pitch * clamp((POSE - slide_end) / (1 - slide_end));    // deg, CCW from +Z
    hw = pitch * 0.36;                                              // deg, the page's tooth half-width
    z0 = floor_t + c;                       // spool and slider undersides
    web_top = z0 + web;
    top = z0 + spool_t;                     // spool top, hub top
    bore = hub_r + c;
    spool_ri = spring_ro + c;               // the page's spring-bore fit
    x_tip = spool_r + c;                    // pawl nose at rest
    x_bi = r - btn_w;                       // button inner face at rest; outer face flush at r
    y0 = c;                                 // slider's -y face, CLR off the steep face on y=0
    tip_r = spool_r + th;
    // The next tooth's sloped face, against the pawl's +y nose corner.
    p1 = [spool_r * cos(pitch - 2 * hw), spool_r * sin(pitch - 2 * hw)];
    p2 = [tip_r * cos(pitch - 1.22 * hw), tip_r * sin(pitch - 1.22 * hw)];
    q = [x_tip, y0 + pawl_w];
    e = p2 - p1;
    side_gap = -(e[0] * (q[1] - p1[1]) - e[1] * (q[0] - p1[0])) / norm(e);
    clear = x_tip + travel - tip_r;         // nose past the tooth tips at full stroke
    slot_x0 = tab_x - c;  slot_x1 = tab_x + tab_l + travel + c;
    assert(POSE >= 0 && POSE <= 1);
    assert(th > c, "tooth under clearance: false click");
    assert(clear >= c, "nose does not clear the tooth tips at full stroke");
    assert(side_gap >= c, "pawl nose meets the next tooth's back");
    assert(tab_x >= x_tip, "stop tab ahead of the nose");
    assert(slot_x1 <= r - wall - 0.6, "floor slot runs under the wall");
    assert(x_bi > tab_x + tab_l, "button over the stop tab");
    assert(z0 - tab_d > 0.4, "stop tab reaches the bed");
    assert(spring_ri > bore + 1 && web_top + draw_clr + spring_t < top, "spring envelope out of the spool");
    assert(btn_h < h - floor_t, "button above the rim");

    // One outer cylinder, one cavity cutter (bore and rim slot together, from the floor top up), so no wall face is
    // drawn twice: the wall over the floor had left near-coincident outer faces and a non-watertight export.
    module housing() difference() {
        union() {
            difference() {
                cylinder(r=r, h=h);
                translate([0, 0, floor_t]) linear_extrude(h) union() {
                    circle(r=r - wall);
                    translate([r - wall - 1, y0 - c]) square([wall + 2, btn_d + 2 * c]);
                }
            }
            difference() {
                translate([0, 0, floor_t - 0.5]) cylinder(r=hub_r, h=top - floor_t + 0.5);
                translate([-hub_r - 1, -hub_slot / 2, web_top]) cube([2 * hub_r + 2, hub_slot, top]);
            }
        }
        translate([slot_x0, y0 - c, -0.01]) cube([slot_x1 - slot_x0, pawl_w + 2 * c, floor_t + 0.02]);
    }
    module tooth(a) rotate(a) polygon([
        [(spool_r - 0.5) * cos(-2 * hw), (spool_r - 0.5) * sin(-2 * hw)],
        [tip_r * cos(-1.22 * hw), tip_r * sin(-1.22 * hw)], [tip_r, 0], [spool_r - 0.5, 0]]);
    module spool() rotate(spin) translate([0, 0, z0]) difference() {
        linear_extrude(spool_t) union() {
            circle(r=spool_r);
            for (i = [0 : n - 1]) tooth(i * pitch);       // tooth 0's steep face on y=0
        }
        translate([0, 0, -0.01]) cylinder(r=bore, h=spool_t + 0.02);
        translate([0, 0, web]) cylinder(r=spool_ri, h=spool_t);
        translate([-spool_ri - notch_d, -notch_w / 2, web]) cube([notch_d + 0.5, notch_w, spool_t]);
    }
    // One body, every solid a prism in y from y0, so it prints on its -y face.
    module slider() translate([dx, 0, 0]) union() {
        translate([x_tip, y0, z0]) cube([x_bi - x_tip + 0.5, pawl_w, pawl_t]);
        translate([x_bi, y0, z0]) cube([btn_w, btn_d, btn_h]);
        translate([tab_x, y0, z0 - tab_d]) cube([tab_l, pawl_w, tab_d + 0.5]);
    }
    module spring() translate([0, 0, web_top + draw_clr]) difference() {
        cylinder(r=spring_ro, h=spring_t);
        translate([0, 0, -0.01]) cylinder(r=spring_ri, h=spring_t + 0.02);
    }
    if (PART == "housing" || PART == "all") housing();
    if (PART == "spool" || PART == "all") spool();
    if (PART == "slider" || PART == "all") slider();
    if (PART == "spring" || PART == "all") spring();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"spool\",\"slider\",\"spring\"],",
        "\"bear\":[[\"housing\",\"spool\"],[\"housing\",\"slider\"],[\"spool\",\"slider\"],[\"spool\",\"spring\"]],",
        "\"moves\":[\"slider\",\"spool\"],\"stays\":[\"housing\",\"spring\",\"slider\",\"spool\"],",
        "\"motion_windows\":{\"slider_moves\":[0,", slide_end, "],\"slider_stays\":[[", slide_end, ",1]],",
        "\"spool_stays\":[[0,", slide_end, "]],\"spool_moves\":[", slide_end, ",1]},",
        "\"print\":{\"housing\":\"+z\",\"spool\":\"+z\",\"slider\":\"+y\"},\"bought\":[\"spring\"],",
        "\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " engagement=", tip_r - x_tip, " travel=", travel,
        " nose_past_tips=", clear, " side_gap_next_tooth=", side_gap, " overlap_at=", slide_end * (th - c) / travel,
        " click_at=0 button_proud=", dx, " channel_outside_teeth=", r - wall - tip_r, " spin_deg=", spin,
        " pitch_deg=", pitch, " floor_slot=", slot_x1 - slot_x0, "x", pawl_w + 2 * c,
        " rim_slot=", btn_d + 2 * c, " fit_verified=0 force_modelled=0 spring_rate_known=0"));
}
retractable_reel_lock(EMIT=true);
