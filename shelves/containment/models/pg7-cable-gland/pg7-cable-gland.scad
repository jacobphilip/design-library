// C4-01 PG-7 panel coupon. mm. 2026-10-19.
// Printed panel; bought DIN 40430 PG7 gland (body and locknut) and the cable. Load: outside
// pressure seats the flange on the panel's outer (+Z) face; the locknut reacts on the inner face.
// No library: the hole is a clearance bore, not a cut thread. MEASURED: nothing.
// Ø12.5, pitch 1.27 and the 15 mm wrench are DIN 40430 and the usual catalog, not calipered.
// The page's Ø12 shank will not pass that thread, so the hole is 12.5 + 2*CLR, not the page's.
// Panel Ø28 × 1.8, flange Ø20.8 × 2, bore 5 and cable Ø3.6 are the page's figures. Thread
// length 8 is catalog-typical. Nut thickness 4 and the 11 mm hex are choices, not in the row.
// CLR 0.20 per face is UNVERIFIED. The insert's squeeze is vendor-set and is not drawn.
// POSE 0 is clamped, cable through. To 0.5 the nut backs to the thread end; to 1 the cable
// withdraws 16 mm. The body stays seated. Print PETG flat, sealing face on the bed (-z).
// Elephant foot shrinks the hole: the bore is only CLR over the 12.5 thread.
THREAD_D = 12.5;     // mm DIN 40430 PG7 major diameter
PITCH = 1.27;        // mm DIN 40430 pitch; the nut travels along it, the thread is not drawn
THREAD_L = 8;        // mm thread under the flange; catalog typical, not measured
AF = 15;             // mm wrench across flats, catalog typical for PG7
FLANGE_D = 20.8;     // mm flange OD, the page's flangeR * 2
FLANGE_H = 2;        // mm flange thickness, the page's flangeH
HEX_H = 11;          // mm body hex above the flange; a choice, not in the row
NUT_H = 4;           // mm locknut thickness; a choice (the page's skirt), not a catalog figure
BORE = 5;            // mm through bore, the page's chosen bore
CABLE_D = 3.6;       // mm cable OD, the page's choice inside the INDEX 3.0–4.3 range
CABLE_L = 30;        // mm cable envelope length, the page's cableL
CABLE_LIFT = 16;     // mm cable withdrawal at POSE 1, the page's cableLift
CABLE_PROUD = 3;     // mm cable left past the thread end on the dry side; a choice
PANEL_D = 28;        // mm panel OD, the page's panelR * 2
PANEL_T = 1.8;       // mm panel thickness, the page's wall (4 × 0.45 roads on a 0.4 nozzle)
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought face that seats on the panel is drawn short of that face
PART = "all";        // panel | body | nut | cable | all | none
POSE = 0;            // 0 clamped, cable through; 0.5 nut at the thread end; 1 cable withdrawn
FACETS = 96;
EPS = 0.01;          // mm union overlap and cutter overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module pg7_cable_gland(thread_d=THREAD_D, pitch=PITCH, thread_l=THREAD_L, af=AF, flange_d=FLANGE_D,
        flange_h=FLANGE_H, hex_h=HEX_H, nut_h=NUT_H, bore=BORE, cable_d=CABLE_D, cable_l=CABLE_L,
        cable_lift=CABLE_LIFT, cable_proud=CABLE_PROUD, panel_d=PANEL_D, panel_t=PANEL_T, clr=CLR,
        draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS, eps=EPS) {
    c = max(0.05, clr);
    seat = panel_t + draw_clr;                              // flange underside, DRAW_CLR off the outer face
    thread_end = seat - thread_l;                           // dry end of the thread
    // Back the nut off until its dry face is DRAW_CLR short of the thread end, still fully on it.
    nut_travel = thread_l - panel_t - nut_h - 3*draw_clr;
    nut_u = min(1, max(0, POSE/0.5));
    cable_u = min(1, max(0, (POSE - 0.5)/0.5));
    nut_top = -draw_clr - nut_travel*nut_u;                 // inner face is z=0; the nut bears just under it
    cable_z = thread_end - cable_proud + cable_lift*cable_u;
    hole_d = thread_d + 2*c;                                // printed hole: CLR per face over the nominal thread
    thread_drawn = thread_d - 2*draw_clr;                   // bought thread envelope, under nominal
    nut_bore = thread_d + 2*c;                              // locknut bore clears the nominal thread
    across = af/cos(30);                                    // hex across corners; $fn=6 puts the flats at AF
    assert(POSE >= 0 && POSE <= 1);
    assert(nut_travel > c, "locknut travel is under CLR; the gate would call it still");
    assert(thread_l > panel_t + nut_h, "thread shorter than the panel plus the nut");
    assert(flange_d > hole_d, "flange does not land on the panel");
    assert(panel_d > flange_d && panel_d > across, "flange or nut overhangs the panel");
    assert(bore > cable_d, "cable does not clear the bore");
    assert(panel_t >= 1.2, "panel under three 0.4 mm lines");
    $fn = FACETS;

    module panel() difference() {
        cylinder(h=panel_t, d=panel_d);
        translate([0, 0, -eps]) cylinder(h=panel_t + 2*eps, d=hole_d);
    }
    module body() difference() {
        union() {
            translate([0, 0, thread_end]) cylinder(h=thread_l + eps, d=thread_drawn);
            translate([0, 0, seat]) cylinder(h=flange_h, d=flange_d);
            translate([0, 0, seat + flange_h - eps]) cylinder(h=hex_h + eps, d=across, $fn=6);
        }
        translate([0, 0, thread_end - eps]) cylinder(h=thread_l + flange_h + hex_h + 3*eps, d=bore);
    }
    module nut() difference() {
        translate([0, 0, nut_top - nut_h]) cylinder(h=nut_h, d=across, $fn=6);
        translate([0, 0, nut_top - nut_h - eps]) cylinder(h=nut_h + 2*eps, d=nut_bore);
    }
    module cable() translate([0, 0, cable_z]) cylinder(h=cable_l, d=cable_d);

    if (PART == "panel" || PART == "all") panel();
    if (PART == "body" || PART == "all") body();
    if (PART == "nut" || PART == "all") nut();
    if (PART == "cable" || PART == "all") cable();

    v_panel = PI/4*(panel_d*panel_d - hole_d*hole_d)*panel_t;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"panel\",\"body\",\"nut\",\"cable\"],",
        "\"bear\":[[\"body\",\"panel\"],[\"nut\",\"panel\"]],",
        "\"moves\":[\"nut\",\"cable\"],\"stays\":[\"panel\",\"body\"],",
        "\"print\":{\"panel\":\"-z\"},\"bought\":[\"body\",\"nut\",\"cable\"],\"clr\":", c, ",",
        "\"analytic\":{\"panel\":", v_panel, "}}"));
    if (EMIT) echo("DERIVED", str("thread_d=", thread_d, " pitch=", pitch, " hole_d=", hole_d,
        " thread_drawn_d=", thread_drawn, " radial_gap=", (hole_d - thread_drawn)/2,
        " seat_gap=", draw_clr, " thread_past_panel=", thread_l - panel_t, " nut_travel=", nut_travel,
        " nut_turns=", nut_travel/pitch, " nut_af=", af, " flange_d=", flange_d, " bore=", bore,
        " cable_d=", cable_d, " cable_range=3.0-4.3", " cable_radial_gap=", (bore - cable_d)/2,
        " cable_withdraw=", cable_lift*cable_u, " panel_t=", panel_t, " panel_roads_0.45=", panel_t/0.45,
        " fit_verified=0 compression_modelled=0"));
}
pg7_cable_gland(EMIT=true);
