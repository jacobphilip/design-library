// F4-02 bit-holder straight run. mm. 2026-10-19.
// Load: Q about Z at the #8 head, only while the holder stays on axis above the mouth. The head's
// underside bears on the well floor. ENGAGE of shank is the length that would enter wood; the page's
// wood receiver is not in this coupon. No library. The #8 is the page's smooth envelope (shank r
// 2.05, head D8 x 3); threads are not drawn. The 1/4 in bit, holder and handle stub are a tool
// envelope (page nominal), bought, not printed.
// Printed parts: the well (floor, bit bore, chamber) and a mouth plate. The page draws one solid;
// the mouth shoulder is a separate plate so the upright well has no 6 mm inward ledge.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. SPIGOT_H 2 mm is ASSUMED so the plate
// locates in the chamber. Head-to-floor gap is CLR (the page draws 0). Seated bit tip is DRAW_CLR
// above the head. POSE 0 is the seated screw and a parked driver (the page's Service start);
// .3-.7 seats the bit; .7-1 extracts the screw. A short bit holds the holder clear and the screw stays.
// Print PETG: well floor down (+z); mouth plate top face on the bed (-z), spigot up. Watch the
// floor hole. Torque and pull-out are unknown. Full-size coupon, OD 34 mm.
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm seated bit tip is this far above the head (bought face, not coincident)
OUTER_R = 17;        // mm coupon outside radius
FLOOR = 4;           // mm floor under the head
BIT_BORE_R = 7;      // mm lower bore and mouth radius; bit and head pass, holder does not
LOWER_H = 10;        // mm bit-bore height above the floor
CHAMBER_R = 13;      // mm middle chamber radius (larger than the holder; the mouth still blocks it)
CHAMBER_H = 10;      // mm chamber height
MOUTH_H = 4;         // mm mouth-plate flange thickness
SPIGOT_H = 2;        // mm register spigot into the chamber, ASSUMED (page draws the mouth integral)
SHAFT_R = 2.05;      // mm #8 smooth-shank radius, page envelope
HEAD_R = 4;          // mm #8 head radius, page cylinder
HEAD_H = 3;          // mm #8 head height
ENGAGE = 10;         // mm shank below the floor (wood engagement the page draws)
BIT_TIP_R = 1;       // mm bit radius at the head
BIT_R = 3.175;       // mm 1/4 in hex bit, across-flats cylinder radius
BIT_L = 24;          // mm exposed bit length
HOLDER_R = 10;       // mm bit-holder radius, page nominal, unmeasured
HOLDER_L = 10;       // mm bit-holder length, page nominal
HANDLE_R = 12;       // mm handle radius at the free end of the stub
HANDLE_L = 30;       // mm handle stub; the real handle continues past this
PARK = 18;           // mm driver above its seat at POSE 0
TRAVEL = 40;         // mm screw extraction once the bit is seated
PART = "all";        // well | mouth | screw | driver | all | none
POSE = 0;            // 0 parked; .3-.7 bit seats; .7-1 screw and bit extract
$fn = 64;

// Composition API. Geometry and the Service stroke are web/model.js (2026-10-19). Dependent
// sizes are local. The two CLR gaps (head above the floor, plate above the well) cancel, so the
// page's axial access stays head_h + bit_l - recess. The closest the bit comes to the head is
// DRAW_CLR at the seat; the holder is furthest in at that same pose.
module bit_holder_run(clr=CLR, draw_clr=DRAW_CLR, outer_r=OUTER_R, floor=FLOOR,
        bit_bore_r=BIT_BORE_R, lower_h=LOWER_H, chamber_r=CHAMBER_R, chamber_h=CHAMBER_H,
        mouth_h=MOUTH_H, spigot_h=SPIGOT_H, shaft_r=SHAFT_R, head_r=HEAD_R, head_h=HEAD_H,
        engage=ENGAGE, bit_tip_r=BIT_TIP_R, bit_r=BIT_R, bit_l=BIT_L, holder_r=HOLDER_R,
        holder_l=HOLDER_L, handle_r=HANDLE_R, handle_l=HANDLE_L, park=PARK, travel=TRAVEL,
        PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    c = max(0.05, clr);
    hole_r = shaft_r + c;                                 // page hole_r 2.25 at CLR 0.20
    well_top = floor + lower_h + chamber_h;
    z_step = floor + lower_h;
    spigot_r = chamber_r - c;
    // Page axial: top + bit_l - mouth, with top = floor + head_h and mouth = floor + recess.
    page_axial = head_h + bit_l - lower_h - chamber_h - mouth_h;
    radial = bit_bore_r - bit_r;
    access = min(page_axial, radial);
    stop = max(0, -page_axial + c);                       // holder stays out of a bit-only mouth
    approach = max(0, min(1, (POSE - 0.3) / 0.4));
    extract = max(0, min(1, (POSE - 0.7) / 0.3));
    lift = access <= 0 ? 0 : travel * extract;
    tool = max(stop, park * (1 - approach)) + lift;
    mouth_top = well_top + c + mouth_h;
    head_z0 = floor + c + lift;
    head_z1 = head_z0 + head_h;
    shank_z0 = head_z0 - engage - floor;
    // tool is the driver's rise above a seated tip. It already includes lift, so the tip stays
    // draw_clr + (tool - lift) above the head (DRAW_CLR once seated, more while parked or stopped).
    tip_z = floor + c + head_h + draw_clr + tool;
    bit_z1 = tip_z + bit_l;
    hold_z1 = bit_z1 + holder_l;
    hand_z1 = hold_z1 + handle_l;
    holder_above = page_axial + draw_clr + stop;          // mouth top to holder bottom, once the bit has approached
    recess = lower_h + chamber_h + mouth_h;
    straight_run = recess + bit_l + holder_l + handle_l + travel;

    assert(POSE >= 0 && POSE <= 1);
    assert(FACETS >= 32, "facet count lets the spigot vertex cross the chamber flat");
    assert(bit_l > 1 && holder_l > 0 && handle_l > 0 && mouth_h >= 1.2 && spigot_h > 0);
    assert(floor / 0.4 >= 3 && outer_r - chamber_r >= 1.2, "floor or chamber wall under three 0.4 mm lines");
    assert(chamber_r - c - bit_bore_r >= 1.2, "spigot wall under three 0.4 mm lines");
    assert(spigot_h + c < chamber_h, "spigot hits the bit-bore step");
    assert(holder_r > bit_bore_r + c, "holder would enter the mouth");
    assert(bit_r + c < bit_bore_r && head_r + c < bit_bore_r, "bit or head binds in the mouth");
    assert(bit_tip_r > 0 && bit_tip_r < bit_r && head_r > shaft_r && hole_r < bit_bore_r);
    assert(holder_above > 0 && draw_clr > 0 && engage > 0 && travel > 0 && park >= 0);

    module rev(pts) intersection() { rotate_extrude(convexity=8) polygon(pts); cube(1e4, center=true); }  // a lone revolve exports open at the axis (nightly, manifold); intersecting it closes the poles
    module well() rev([
        [hole_r, 0], [outer_r, 0], [outer_r, well_top], [chamber_r, well_top],
        [chamber_r, z_step], [bit_bore_r, z_step], [bit_bore_r, floor], [hole_r, floor]]);
    module mouth() rev([
        [bit_bore_r, mouth_top - mouth_h - spigot_h], [spigot_r, mouth_top - mouth_h - spigot_h],
        [spigot_r, mouth_top - mouth_h], [outer_r, mouth_top - mouth_h],
        [outer_r, mouth_top], [bit_bore_r, mouth_top]]);
    module screw() rev([
        [0, shank_z0], [shaft_r, shank_z0], [shaft_r, head_z0],
        [head_r, head_z0], [head_r, head_z1], [0, head_z1]]);
    module driver() rev([
        [0, tip_z], [bit_tip_r, tip_z], [bit_r, bit_z1], [holder_r, bit_z1],
        [holder_r, hold_z1], [handle_r, hand_z1], [0, hand_z1]]);

    if (PART == "well" || PART == "all") well();
    if (PART == "mouth" || PART == "all") mouth();
    if (PART == "screw" || PART == "all") screw();
    if (PART == "driver" || PART == "all") driver();

    function ann(ro, ri, h) = PI * (ro * ro - ri * ri) * h;
    function frust(r1, r2, h) = PI * h / 3 * (r1 * r1 + r1 * r2 + r2 * r2);
    v_well = ann(outer_r, hole_r, floor) + ann(outer_r, bit_bore_r, lower_h) + ann(outer_r, chamber_r, chamber_h);
    v_mouth = ann(outer_r, bit_bore_r, mouth_h) + ann(spigot_r, bit_bore_r, spigot_h);
    v_screw = frust(shaft_r, shaft_r, engage + floor) + frust(head_r, head_r, head_h);
    v_driver = frust(bit_tip_r, bit_r, bit_l) + frust(holder_r, holder_r, holder_l) + frust(holder_r, handle_r, handle_l);
    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"well\",\"mouth\",\"screw\",\"driver\"],",
        "\"bear\":[[\"screw\",\"well\"],[\"mouth\",\"well\"]],",
        "\"moves\":[\"driver\",\"screw\"],\"stays\":[\"well\",\"mouth\",\"driver\",\"screw\"],",
        "\"motion_windows\":{\"driver_moves\":[0.3,1],\"driver_stays\":[[0,0.3]],",
        "\"screw_moves\":[0.7,1],\"screw_stays\":[[0,0.7]]},",
        "\"print\":{\"well\":\"+z\",\"mouth\":\"-z\"},",
        "\"bought\":[\"screw\",\"driver\"],\"clr\":", c, ",",
        "\"analytic\":{\"well\":", v_well, ",\"mouth\":", v_mouth, ",\"screw\":", v_screw, ",\"driver\":", v_driver, "}}"));
    if (EMIT) echo("DERIVED", str(
        "straight_run=", straight_run, " recess=", recess, " bit_l=", bit_l, " holder_l=", holder_l,
        " handle_l=", handle_l, " travel=", travel, " page_axial=", page_axial, " radial=", radial,
        " access=", access, " holder_above_mouth=", holder_above, " stop=", stop,
        " head_gap=", c, " mouth_gap=", c, " hole_r=", hole_r, " spigot_r=", spigot_r,
        " spigot_h=", spigot_h, " well_top=", well_top, " mouth_top=", mouth_top,
        " floor_lines_0.4=", floor / 0.4, " floor_lines_0.6=", floor / 0.6,
        " chamber_wall=", outer_r - chamber_r, " mouth_wall=", outer_r - bit_bore_r,
        " lift=", lift, " tool=", tool, " fit_verified=0 measured=0"));
}
bit_holder_run(EMIT=true, FACETS=$fn);
