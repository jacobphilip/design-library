// A5-34 mortise routing jig (cuts the A2-07/10 loose-tenon mortise). mm. 2026-10-19.
// One printed part, the jig: a slotted plate on the rail's top face and one face fence on its +x face.
// Load: the router's weight bears -z through the plate's underside onto the rail top; the hand pushing the
// router sideways puts the 18 mm guide bush on the capsule slot's wall, and the fence's inner face, clamped
// to the rail, carries that into the rail. The bush and bit are steel and bought; they do the cutting.
// No library: cube(), cylinder() and hull() only. Every dimension is web/model.js (M90), full size, not a
// scale: 20 mm rail stock, 30 mm face, 18 mm bush, 8 mm bit, 20 mm centre travel, 12 mm cut depth.
// CHOSEN here: the bush's tube runs up to its flange (the page leaves a CLR gap between them); the bit
// stands DRAW_CLR above the mortise floor and BIT_ABOVE over the flange. The router and clamps are omitted.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (bush in slot, fence to rail, plate on rail).
// POSE 0 is the router at the -y end of its stroke, bush and bit CLR off the slot and mortise ends;
// POSE 1 traverses them +y by TRAVEL to the other end. The jig and the clamped rail stay.
// The router sets the depth, not the jig. Guide bush ID is the page's 10 mm stand-in, not a standard size.
// Print PETG, jig -z: its top face on the bed, the fence rising from it; no overhangs, no supports.
// Watch elephant foot on the slot's top edge (it narrows the bush fit) and wear of the slot walls in use.
// Rail (pine board), bush and bit are bought, drawn as envelopes.
W = 30;              // mm rail face width, the face the mortise is cut in (x)
STOCK = 20;          // mm rail thickness (z)
LEN = 70;            // mm rail stub length (y)
DEPTH = 12;          // mm mortise depth below the rail top, set on the router
TRAVEL = 20;         // mm centre travel of bush and bit, slot and mortise alike (y)
CUTTER_D = 8;        // mm straight router bit, the mortise and loose-tenon width
GUIDE_D = 18;        // mm guide bush tube OD
GUIDE_ID = 10;       // mm guide bush bore, the page's stand-in
FLANGE_R = 13;       // mm guide bush flange radius
FLANGE_T = 2;        // mm guide bush flange thickness
JIG_W = 46;          // mm jig plate width (x)
JIG_L = 80;          // mm jig plate length (y)
JIG_T = 5;           // mm jig plate thickness
FENCE_T = 4;         // mm face fence thickness (x)
FENCE_H = 10;        // mm face fence reach down the rail face
BIT_ABOVE = 20;      // mm bit shank drawn above the bush flange
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought envelope under nominal where it would touch
EPS = 0.01;          // mm cut overshoot
PART = "all";        // jig | rail | bush | bit | all | none
POSE = 0;            // 0 router at the -y end of the slot, 1 traversed +y by TRAVEL

$fn = 64;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module mortise_routing_jig(w=W, stock=STOCK, len=LEN, depth=DEPTH, travel=TRAVEL, cutter_d=CUTTER_D,
        guide_d=GUIDE_D, guide_id=GUIDE_ID, flange_r=FLANGE_R, flange_t=FLANGE_T, jig_w=JIG_W, jig_l=JIG_L,
        jig_t=JIG_T, fence_t=FENCE_T, fence_h=FENCE_H, bit_above=BIT_ABOVE, clr=CLR, draw_clr=DRAW_CLR,
        eps=EPS, PART=PART, POSE=POSE, EMIT=false) {
    mort = cutter_d / 2 + clr;                       // mortise radius
    slot = guide_d / 2 + clr;                        // slot radius
    floor_z = stock - depth;
    jig_z = stock + clr;                             // plate underside
    top_z = jig_z + jig_t;                           // plate top, the router's datum
    head_z = top_z + clr;                            // bush flange underside
    fence_x = w / 2 + clr;                           // fence inner face
    y = -travel / 2 + travel * POSE;                 // bush and bit centre
    offset = (guide_d - cutter_d) / 2;
    land = min(jig_w / 2 - slot, jig_l / 2 - travel / 2 - slot);
    tube_h = head_z - (jig_z + clr);
    bit_z = floor_z + draw_clr;
    bit_h = head_z + flange_t + bit_above - bit_z;
    assert(POSE >= 0 && POSE <= 1);
    assert(land >= 2 && floor_z >= 2, "a slot land or the mortise floor is under 2 mm");
    assert(guide_id > cutter_d, "the bit does not pass the bush");
    assert(fence_x + fence_t <= jig_w / 2, "the fence overhangs the plate");
    assert(fence_h < stock, "the fence reaches past the rail");

    module capsule(r, h) hull() for (s = [-1, 1]) translate([0, s * travel / 2, 0]) cylinder(r=r, h=h);

    module jig() union() {
        difference() {
            translate([-jig_w / 2, -jig_l / 2, jig_z]) cube([jig_w, jig_l, jig_t]);
            translate([0, 0, jig_z - eps]) capsule(slot, jig_t + 2 * eps);
        }
        translate([fence_x, -jig_l / 2, stock - fence_h]) cube([fence_t, jig_l, top_z - (stock - fence_h)]);
    }
    module rail() difference() {
        translate([-w / 2, -len / 2, 0]) cube([w, len, stock]);
        translate([0, 0, floor_z]) capsule(mort, depth + eps);
    }
    module bush() translate([0, y, 0]) difference() {
        union() {
            translate([0, 0, jig_z + clr]) cylinder(d=guide_d, h=tube_h + eps);
            translate([0, 0, head_z]) cylinder(r=flange_r, h=flange_t);
        }
        translate([0, 0, jig_z]) cylinder(d=guide_id, h=head_z + flange_t - jig_z + eps);
    }
    module bit() translate([0, y, bit_z]) cylinder(d=cutter_d, h=bit_h);

    if (PART == "jig" || PART == "all") jig();
    if (PART == "rail" || PART == "all") rail();
    if (PART == "bush" || PART == "all") bush();
    if (PART == "bit" || PART == "all") bit();

    cap = function(r) PI * r * r + 2 * r * travel;   // capsule area
    v_jig = (jig_w * jig_l - cap(slot)) * jig_t + fence_t * jig_l * (jig_z - (stock - fence_h));
    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"jig\",\"rail\",\"bush\",\"bit\"],",
        "\"bear\":[[\"jig\",\"rail\"],[\"jig\",\"bush\"]],",
        "\"moves\":[\"bush\",\"bit\"],\"stays\":[\"jig\",\"rail\"],",
        "\"print\":{\"jig\":\"-z\"},",
        "\"bought\":[\"rail\",\"bush\",\"bit\"],\"clr\":", clr,
        ",\"analytic\":{\"jig\":", v_jig, "}}"));
    if (EMIT) echo("DERIVED", str(
        "slot=", 2 * slot, "x", 2 * slot + travel, " mortise=", 2 * mort, "x", 2 * mort + travel,
        " travel=", travel, " traversed=", travel * POSE, " guide_offset=", offset,
        " bush_gap=", slot - guide_d / 2, " bit_gap=", mort - cutter_d / 2, " fence_gap=", clr,
        " plate_gap=", clr, " fence_to_slot=", fence_x, " depth=", depth, " floor=", floor_z,
        " min_land=", land, " fence_h=", fence_h, " fit_verified=0"));
}
mortise_routing_jig(EMIT=true);
