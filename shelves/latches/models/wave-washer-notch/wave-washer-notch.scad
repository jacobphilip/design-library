// L5-16 wave washer into a notch, the BNC coupling-ring snick. mm. 2026-10-21.
// Three mouldings: housing (floor, bore, dovetail way), coupling ring (disc, detent tab, knob) and notched flange
// (a dovetail plate). Load: the bought wave washer bears on the housing floor and pushes the ring +Z; the tab's
// side faces carry the turning torque into the notch walls, the flange's bevels carry the preload into the way.
// The page's stack (washer, ring, tab, notch) is kept but drawn floor-down: the washer seat is the housing floor,
// the flange is the top plate. CHOSEN here, not on the page: the flange slides into a 40 deg dovetail from +Y
// (keyed against turning, held against the washer), the knob rises through a slot in the flange (R 5), the
// notch faces +X and the ring turns clockwise off it, the bore guides the ring, the housing is square.
// From web/model.js P: CLR .2, ring R 10.6 x 5.2, flange 3.6 thick, notch 2.4 deep, tab 4 wide,
// washer ID 12.4 (OD 21.2 chosen), the page's 7.8 working span, lift 0.32 of the stroke, turn 50 deg. No library.
// MEASURED: nothing. CLR 0.20 UNVERIFIED; preload, click force, loudness unknown. Bought (FIXED 2026-10-21; a
// DIN 137 B washer travels ~1.5 and would float ~5 mm loose): a multi-turn crest-to-crest wave spring, by envelope
// (no ISO/DIN part): ID >= 12.4, OD <= 21.2, free 12, solid <= 4, works 7.8 to 5.4. Uncatalogued; DRAW_CLR off faces.
// Assembly: washer in, ring on it knob up, push the knob down a notch depth, slide the flange in from +Y over the
// knob, release, turn till it snicks. POSE 0 seated; to LIFT_END pushed down out of the notch; then turned off.
// Print (PETG): housing floor down (+z), lips lean 40 deg; ring washer face down (+z); flange top down (-z).
RING_R = 10.6;       // mm coupling ring outer radius
RING_H = 5.2;        // mm coupling ring disc thickness
KNOB_R = 5;          // mm knob radius, through the flange slot (chosen)
KNOB_UP = 6;         // mm knob above the flange top at rest (chosen)
TAB_W = 4;           // mm detent tab width
TAB_RO = 10.4;       // mm detent tab outer end radius, its corners inside the ring (chosen; page 10.6)
NOTCH_D = 2.4;       // mm notch depth, also the tab's height
FL_T = 3.6;          // mm flange plate thickness
DOVE = 40;           // deg dovetail flank from vertical, under 45 so it prints (chosen)
W_ID = 12.4;         // mm wave washer inner diameter (page)
W_OD = 21.2;         // mm wave washer outer diameter (chosen to clear the bore; page 21.6)
W_GAP = 7.8;         // mm washer working height when seated (page's span)
W_FREE = 12;         // mm wave spring free height, chosen (preload at W_GAP)
W_SOLID = 4;         // mm wave spring solid height, most, chosen (page washer 2.2 thick)
FLOOR = 2.4;         // mm housing floor under the washer
WALL = 2.4;          // mm housing walls, and the flange's land outside the bore
ROT_MAX = 50;        // deg ring turn off the notch
LIFT_END = 0.32;     // POSE where the push-down ends and the turn starts
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm the bought washer is drawn off each face it seats on
PART = "all";        // housing | ring | flange | washer | all | none
POSE = 0;            // 0 seated in the notch, LIFT_END pushed clear, 1 turned ROT_MAX off it

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module wave_washer_notch(ring_r=RING_R, ring_h=RING_H, knob_r=KNOB_R, knob_up=KNOB_UP, tab_w=TAB_W,
        tab_ro=TAB_RO, notch_d=NOTCH_D, fl_t=FL_T, dove=DOVE, w_id=W_ID, w_od=W_OD, w_gap=W_GAP, w_free=W_FREE, w_solid=W_SOLID,
        floor_t=FLOOR, wall=WALL, rot_max=ROT_MAX, lift_end=LIFT_END, clr=CLR, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false, FACETS=96) {
    $fn = FACETS;
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    lift = notch_d * clamp(POSE / lift_end);
    rot = -rot_max * clamp((POSE - lift_end) / (1 - lift_end));
    bore = ring_r + c;
    z_ring = floor_t + w_gap - lift;              // ring underside, on the washer
    z_f = floor_t + w_gap + ring_h + c;           // flange underside
    z_top = z_f + fl_t;                           // housing and flange top
    wb = 2 * (bore + wall);                       // flange width at its underside
    tn = tan(dove);
    // Half-width of the flange's flank at height z, and of the way's flank (offset c normal to the flank).
    xf = function(z) wb / 2 - (z - z_f) * tn;
    xw = function(z) xf(z) + c / cos(dove);
    y0 = -(bore + wall);                          // flange back end, against the way's stop
    y1 = bore + wall;                             // housing front face, flange front end
    hx = xw(z_f - c) + wall;
    hy0 = y0 - c - wall;
    knob_top = z_top + knob_up;
    span_rest = w_gap;
    span_push = w_gap - notch_d;
    assert(POSE >= 0 && POSE <= 1);
    assert(w_od / 2 < bore && w_id / 2 > 0, "washer does not fit the bore");
    assert(span_push >= w_solid + 1, "wave spring pushed near solid before the tab clears the notch");
    assert(w_free >= span_rest + 2, "wave spring not preloaded at rest");
    assert(notch_d < fl_t - 0.8, "notch leaves under two lines of flange over it");
    assert(knob_up > notch_d + 1, "knob sinks into the flange when pushed down");
    assert(sqrt(tab_ro * tab_ro + tab_w * tab_w / 4) <= ring_r && tab_w / 2 + c < knob_r, "tab runs out of the ring");

    // A YZ-section extruded along X between x0 and x1, and the dovetail as an XZ section along Y.
    module along_y(ya, yb) translate([0, yb, 0]) rotate([90, 0, 0]) linear_extrude(yb - ya) children();
    module housing() difference() {
        translate([-hx, hy0, 0]) cube([2 * hx, y1 - hy0, z_top]);
        translate([0, 0, floor_t]) cylinder(r=bore, h=z_f - floor_t);
        along_y(y0 - c, y1 + 1) polygon([[-xw(z_f - c), z_f - c], [xw(z_f - c), z_f - c],
            [xw(z_top + 0.01), z_top + 0.01], [-xw(z_top + 0.01), z_top + 0.01]]);
    }
    module flange() difference() {
        along_y(y0, y1) polygon([[-xf(z_f), z_f], [xf(z_f), z_f], [xf(z_top), z_top], [-xf(z_top), z_top]]);
        translate([0, 0, z_f - 0.01]) cylinder(r=knob_r + c, h=fl_t + 0.02);                   // knob bore
        translate([-knob_r - c, 0, z_f - 0.01]) cube([2 * (knob_r + c), y1 + 1, fl_t + 0.02]);  // knob slot
        translate([0, -tab_w / 2 - c, z_f - 0.01]) cube([tab_ro + c, tab_w + 2 * c, notch_d + 0.01]);  // notch
    }
    module ring() translate([0, 0, z_ring]) rotate([0, 0, rot]) union() {
        cylinder(r=ring_r, h=ring_h);
        cylinder(r=knob_r, h=knob_top - z_ring);
        translate([knob_r - 0.5, -tab_w / 2, ring_h - 0.01]) cube([tab_ro - knob_r + 0.5, tab_w, notch_d + 0.01]);
        translate([0, -1, knob_top - z_ring - 0.01]) cube([knob_r - 0.6, 2, 1.61]);          // pointer, on the tab
    }
    module washer() translate([0, 0, floor_t + draw_clr]) difference() {
        cylinder(r=w_od / 2, h=z_ring - floor_t - 2 * draw_clr);
        translate([0, 0, -0.01]) cylinder(r=w_id / 2, h=z_ring - floor_t + 0.02);
    }
    if (PART == "housing" || PART == "all") housing();
    if (PART == "ring" || PART == "all") ring();
    if (PART == "flange" || PART == "all") flange();
    if (PART == "washer" || PART == "all") washer();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"housing\",\"ring\",\"flange\",\"washer\"],",
        "\"bear\":[[\"ring\",\"flange\"],[\"housing\",\"flange\"],[\"ring\",\"housing\"],",
        "[\"washer\",\"housing\"],[\"washer\",\"ring\"]],",
        "\"moves\":[\"ring\",\"washer\"],\"stays\":[\"housing\",\"flange\",\"washer\"],",
        "\"motion_windows\":{\"washer_moves\":[0,", lift_end, "],\"washer_stays\":[", lift_end, ",1]},",
        "\"clr\":", c, ",\"print\":{\"housing\":\"+z\",\"ring\":\"+z\",\"flange\":\"-z\"},",
        "\"bought\":[\"washer\"]}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " notch_depth=", notch_d, " engagement=", notch_d - c,
        " tab_side_gap=", c, " lift=", lift, " turn_deg=", -rot, " overlap_at=", lift_end, " click_at=0",
        " false_click=", notch_d < 2 * c ? 1 : 0, " washer_span_rest=", span_rest, " washer_span_pushed=",
        span_push, " washer_free=", w_free, " washer_solid_max=", w_solid,
        " preload_defl=", w_free - span_rest, " pushed_defl=", w_free - span_push, " margin_to_solid=", span_push - w_solid, " ring_z=", z_ring, " flange_underside_z=", z_f,
        " flange_w=", wb, "/", 2 * xf(z_top), "x", y1 - y0, "x", fl_t, " housing=", 2 * hx, "x", y1 - hy0,
        "x", z_top, " knob_top=", knob_top, " preload_modelled=0 fit_verified=0"));
}
wave_washer_notch(EMIT=true);
