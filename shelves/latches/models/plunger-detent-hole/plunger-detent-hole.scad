// L5-04 spring plunger into a hole — SOLID-SPEC. mm. 2026-10-20. Printed body and slide plate; the plunger is bought.
// Body: a bridge over a channel, its roof tapped for the plunger, legs either side guide the plate. Plate: index hole.
// Load +X on the plate: the hole's -X wall bears on the plunger nose; the nose shank shears into the plunger's own
// bore, and the plunger's thread carries it into the roof's tapped hole. An index detent, not a positive lock.
// Wraps BOSL2 threaded_rod(internal=true) for the tapped hole; nothing else is a library job. THREADS=false gives the
// tap-drill hole (Ø THREAD_D - PITCH) to tap by hand.
// From web/model.js (2026-10): nose Ø6.4, stick 3.2 (45° cone), travel 14, plate 36 x 22 x 5, tab 6, hex AF 20 x 4,
// threaded length 22. CHOSEN here: M18x1.5 (ISO 261 fine; the page draws Ø18.4, p1.6, no standard), body 30 long,
// legs 6, nose shank 10. The plunger is a plain envelope: threaded body at the thread's basic minor, DRAW_CLR under,
// with a blind bore; its spring is inside it and not drawn. The bench under body and plate is the plate's floor.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (channel, plate hole, tapped hole via $slop = CLR/2).
// Plunger force, spring rate and wear are unknown; the page says so too. For a lasting click, eyelet the hole.
// POSE 0 = nose seated; the plate slides +X, the hole edge cams the 45° nose up, and it rides the plate from POSE
// overlap_at. Returning is the click. Print (PETG): body upside down (-z), roof's top face on the bed, so the channel
// opens upward and nothing bridges; the thread prints on its axis. Plate flat (+z). Watch elephant foot at the
// thread's start and the hole's bottom edge.
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
THREAD_D = 18;      // mm plunger thread major diameter (M18x1.5, chosen)
PITCH = 1.5;        // mm thread pitch
THREAD_L = 22;      // mm plunger threaded length = the body roof's thickness (page bodyH)
THREADS = true;     // true: BOSL2 internal thread; false: tap-drill hole
HEX_AF = 20;        // mm plunger hex collar across flats (page hexAf)
HEX_H = 4;          // mm plunger hex collar height (page hexH)
NOSE_R = 3.2;       // mm plunger nose radius (page noseR)
STICK = 3.2;        // mm nose engagement below the plate top at rest (page stick); with NOSE_R gives a 45° cone
SHANK_L = 10;       // mm nose shank above the cone, inside the plunger (chosen)
TRAVEL = 14;        // mm plate travel at POSE 1 (page travel)
PLATE_L = 36;       // mm plate length along x (page plateL)
PLATE_W = 22;       // mm plate width along y (page plateW)
PLATE_T = 5;        // mm plate thickness (page plateT)
TAB = 6;            // mm finger tab on the plate's +X end, square (page tab)
BODY_L = 30;        // mm body length along x (chosen; clears the hex's 23.1 mm corners)
LEG = 6;            // mm leg (channel side wall) thickness (chosen)
CLR = 0.20;         // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal where it seats
PART = "all";       // body | plate | plunger_body | plunger_nose | all | none
POSE = 0;           // 0 nose seated in the hole; 1 plate slid +X by TRAVEL, nose riding the plate
$fn = 48;

module plunger_detent_hole(thread_d=THREAD_D, pitch=PITCH, thread_l=THREAD_L, threads=THREADS, hex_af=HEX_AF,
        hex_h=HEX_H, nose_r=NOSE_R, stick=STICK, shank_l=SHANK_L, travel=TRAVEL, plate_l=PLATE_L,
        plate_w=PLATE_W, plate_t=PLATE_T, tab=TAB, body_l=BODY_L, leg=LEG, clr=CLR, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false, FACETS=48) {
    $fn = FACETS;
    c = max(0.05, clr);
    hole_r = nose_r + c;                                   // plate's index hole
    shift = travel * POSE;
    // The hole's -X top edge, at hole_r - shift from the axis, touches the cone where its radius is that; 0.02 clear.
    lift = min(stick + c, max(0, stick - (hole_r - shift) * stick / nose_r + 0.02));
    depth = max(0, stick - lift);                          // nose still in the hole
    overlap_at = hole_r / travel;                          // POSE where the tip leaves the hole
    click_at = 0;
    roof_z = c;                                            // channel ceiling, CLR over the plate top (z 0)
    top_z = roof_z + thread_l;
    chan_y = plate_w / 2 + c;
    body_w = 2 * (chan_y + leg);
    thread_depth = cos(30) * 5 / 8 * pitch;                // ISO basic, as BOSL2 threaded_rod draws it
    env_r = thread_d / 2 - thread_depth - draw_clr;        // plunger envelope: basic minor, DRAW_CLR under
    drill_d = thread_d - pitch;                            // tap drill for THREADS=false
    bore_r = nose_r + draw_clr;
    bore_top = shank_l + stick + c + 1;                    // room for the full lift, 1 mm spare (chosen)
    assert(POSE >= 0 && POSE <= 1);
    assert(stick < plate_t, "nose deeper than the plate");
    assert(overlap_at < 1, "travel too short: the nose never leaves the hole");
    assert(hex_af / sqrt(3) < body_l / 2 && hex_af / sqrt(3) < body_w / 2, "hex collar overhangs the body");
    assert(travel + nose_r < plate_l / 2, "the nose runs off the plate's -X end");
    assert(env_r < drill_d / 2, "plunger envelope is larger than the tap drill");
    assert(bore_top < top_z + hex_h - 2, "plunger bore runs out of its hex");

    module body() difference() {
        translate([-body_l / 2, -body_w / 2, -plate_t]) cube([body_l, body_w, top_z + plate_t]);
        translate([-body_l / 2 - 1, -chan_y, -plate_t - 1]) cube([body_l + 2, 2 * chan_y, roof_z + plate_t + 1]);
        if (threads)
            translate([0, 0, roof_z + thread_l / 2])
                threaded_rod(d=thread_d, l=thread_l + 0.02, pitch=pitch, internal=true, bevel=true, $slop=c / 2);
        else
            translate([0, 0, roof_z - 0.01]) cylinder(d=drill_d, h=thread_l + 0.02);
    }
    module plate() translate([shift, 0, 0]) difference() {
        union() {
            translate([-plate_l / 2, -plate_w / 2, -plate_t]) cube([plate_l, plate_w, plate_t]);
            translate([plate_l / 2 - 0.01, -tab / 2, -plate_t]) cube([tab + 0.01, tab, plate_t]);
        }
        translate([0, 0, -plate_t - 0.01]) cylinder(r=hole_r, h=plate_t + 0.02);
    }
    module plunger_body() difference() {
        union() {
            translate([0, 0, roof_z]) cylinder(r=env_r, h=thread_l + draw_clr + 0.01);
            translate([0, 0, top_z + draw_clr]) linear_extrude(hex_h) circle(r=hex_af / sqrt(3), $fn=6);
        }
        translate([0, 0, roof_z - 0.01]) cylinder(r=bore_r, h=bore_top - roof_z + 0.01);
    }
    module plunger_nose() translate([0, 0, lift]) intersection() {
        rotate_extrude() polygon([[0, -stick], [nose_r, 0], [nose_r, shank_l], [0, shank_l]]);
        cube(1e4, center=true);
    }
    if (PART == "body" || PART == "all") body();
    if (PART == "plate" || PART == "all") plate();
    if (PART == "plunger_body" || PART == "all") plunger_body();
    if (PART == "plunger_nose" || PART == "all") plunger_nose();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"body\",\"plate\",\"plunger_body\",\"plunger_nose\"],",
        "\"bear\":[[\"body\",\"plunger_body\"],[\"plate\",\"plunger_nose\"],[\"plunger_body\",\"plunger_nose\"],",
        "[\"body\",\"plate\"]],\"moves\":[\"plate\",\"plunger_nose\"],\"stays\":[\"body\",\"plunger_body\"],",
        "\"print\":{\"body\":\"-z\",\"plate\":\"+z\"},\"bought\":[\"plunger_body\",\"plunger_nose\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("thread=M", thread_d, "x", pitch, " threads_drawn=", threads ? 1 : 0,
        " thread_engagement=", thread_l, " tapped_slop_per_face=", c, " tap_drill=", drill_d,
        " plunger_envelope_d=", 2 * env_r, " hole_d=", 2 * hole_r, " nose_d=", 2 * nose_r,
        " seated_engagement=", stick, " engagement_now=", depth, " lift=", lift, " shift=", shift,
        " overlap_at=", overlap_at, " click_at=", click_at, " ride_after_camout=", travel - overlap_at * travel,
        " channel=", 2 * chan_y, "x", plate_t + c, " body=", body_l, "x", body_w, "x", top_z + plate_t,
        " shallow=", stick < 1 ? 1 : 0, " fit_verified=0 force_modelled=0"));
}
plunger_detent_hole(EMIT=true, FACETS=$fn);
