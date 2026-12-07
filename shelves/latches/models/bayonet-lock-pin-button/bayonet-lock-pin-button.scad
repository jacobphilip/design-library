// L1-07 bayonet lock-pin button, Canon EF / Nikon F, a printed coupon. mm. 2026-10-20.
// Three prints: sectioned mount (ring, pin well, link slot), release button and link, notched flange.
// Load is reverse torque: a notch flank, through the steel pin, into the mount cheek beside it.
// Axial lens load is the bayonet lugs (L3-03), not drawn: on the coupon the flange is held down on its pads by
// hand, and only then does the pin stop on the notch roof (its ~3 g alone would lift off the pads under the
// spring). The spring returns the pin. Press the button -Z. POSE 0 is clicked home; 1 is the pin TRAVEL below.
// Defaults are web/model.js P and derive(), 2026-10. No library: cube, cylinder, linear_extrude.
// CHOSEN: ring skirt to the bed; web into the 25° sector; notch closed and roofed (the page is a section);
// neck 1.6 wide through a 2.0 slot so the Ø4 pin cannot pass the 1.2 lips; three pads locate the flange.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Spring rate unknown. Bought: ISO 2338 Ø4×12 dowel;
// compression spring (DIN EN 13906-1) OD 2.8 x free 12 x solid ≤ 3, wire 0.4, in the pin well: 10 at rest, 4 pressed.
// Assembly: spring, button from the top, hold it down, pin in, flange on the pads, release. Pin-up, the
// plain dowel follows the seat. Print (PETG): all three +z, bottoms on the bed. The flange bridges its
// 4.4 mm notch roof. Watch elephant foot on the well cheeks and the notch.
RO = 30;             // mm mount and flange outside radius
RI = 22;             // mm mount and flange inside radius
RING_H = 14;         // mm page ring top, above the floor
A0 = 25;             // deg section start (page start)
A1 = 180;            // deg section end
PX = 27.5;           // mm pin axis x
PY = 4.5;            // mm pin axis y
PIN_R = 2;           // mm pin radius (ISO 2338 Ø4)
PIN_BOT = 8;         // mm pin bottom at rest
PIN_TOP = 20;        // mm pin top at rest, on the notch roof
FLANGE_Z = 16;       // mm flange underside
FLANGE_T = 4;        // mm flange thickness, the pin's engagement
TRAVEL = 6;          // mm button stroke at POSE 1
GUIDE_W = 10;        // mm guide block width (x)
GUIDE_D = 10.7;      // mm guide block depth (y)
FLOOR_Z = -7;        // mm guide floor underside, the bed
FLOOR_T = 2;         // mm guide floor thickness
LINK_T = 3;          // mm link and head thickness
BUTTON_X = 36;       // mm button's inner face
BUTTON_W = 7;        // mm button length (x)
BUTTON_D = 8;        // mm button width (y)
BUTTON_T = 4;        // mm button thickness (z)
SPRING_R = 1.4;      // mm spring envelope radius (Ø2.8)
SPRING_FREE = 12;    // mm spring free length, chosen: 2 mm preload at rest
SPRING_SOLID = 3;    // mm spring solid length, most, chosen
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on a face it seats on
NECK_W = 1.6;        // mm link width through the slot, CHOSEN so the lips stay 1.2
SLOT_W = 2.0;        // mm slot width (y); narrower than the Ø4 pin
ROOF = 1.2;          // mm blind-notch roof above the flange top, CHOSEN
PAD_R = 2;           // mm stand-off radius, CHOSEN
PART = "all";        // mount | button | flange | pin | spring | all | none
POSE = 0;            // 0 pin clicked home; 1 pressed TRAVEL, pin clear of the flange
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module bayonet_lock_pin_button(ro=RO, ri=RI, ring_h=RING_H, a0=A0, a1=A1, px=PX, py=PY, pin_r=PIN_R,
        pin_bot=PIN_BOT, pin_top=PIN_TOP, flange_z=FLANGE_Z, flange_t=FLANGE_T, travel=TRAVEL,
        guide_w=GUIDE_W, guide_d=GUIDE_D, floor_z=FLOOR_Z, floor_t=FLOOR_T, link_t=LINK_T,
        button_x=BUTTON_X, button_w=BUTTON_W, button_d=BUTTON_D, button_t=BUTTON_T, spring_r=SPRING_R,
        spring_free=SPRING_FREE, spring_solid=SPRING_SOLID,
        clr=CLR, draw_clr=DRAW_CLR, neck_w=NECK_W, slot_w=SLOT_W, roof=ROOF, pad_r=PAD_R,
        PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    join = 0.4;                                          // wall overlap; a shared face is not a joint
    press = travel * POSE;
    // Page cheek faces. The pin, the head and the notch are all drawn from these.
    x0 = px - pin_r - c;                                 // 25.3 well -X
    x1 = px + pin_r + c;                                 // 29.7 well +X
    y0 = py - pin_r - c;                                 // 2.3 well -Y
    y1 = py + pin_r + c;                                 // 6.7 well +Y
    gx0 = px - guide_w / 2;                              // 22.5 guide -X
    gx1 = px + guide_w / 2;                              // 32.5 guide +X
    gy0 = 0;
    gy1 = guide_d;                                       // 10.7
    wall_x = 1.6;                                        // +X cheek, the slot's ledge depth, CHOSEN
    z_link = pin_bot - link_t;                           // 5, link underside at rest
    slot_z0 = z_link - travel - c;                       // neck's lowest underside, minus CLR
    sy0 = py - slot_w / 2;                               // slot -Y
    sy1 = py + slot_w / 2;
    ny0 = py - neck_w / 2;
    ny1 = py + neck_w / 2;
    lip = (y1 - y0 - slot_w) / 2;                        // cheek left beside the slot
    pin_z0 = pin_bot + draw_clr - press;
    pin_z1 = pin_top - draw_clr - press;
    spr_nom = pin_bot - link_t - press - floor_z - floor_t;
    spr_h = spr_nom - 2 * draw_clr;
    spr_z = floor_z + floor_t + draw_clr;
    pad_top = flange_z - c;                              // flange sits CLR above the pads
    eng0 = pin_top - flange_z;                           // 4 mm in the notch at rest
    overlap = pin_top - press - flange_z;
    overlap_at = eng0 / travel;                          // 0.667, the page's overlapAt
    margin = travel - eng0;                              // 2 mm still clear at full stroke
    bite = 0.01;                                         // cutter overlap; a shared face is not a cut
    assert(POSE >= 0 && POSE <= 1);
    assert(overlap_at < 1, "stroke never clears the flange");
    assert(abs(pin_top - (flange_z + flange_t)) < 1e-6, "pin top is not the flange top");
    assert(slot_w + 0.01 < 2 * pin_r, "the slot can pass the pin");
    assert(lip >= 1.2, "slot lips under 1.2 mm");
    assert(neck_w + 2 * c <= slot_w + 1e-9, "neck binds in the slot");
    assert(spr_h > 1, "spring crushed solid");
    assert(spring_free > spr_nom + press + 1, "spring not preloaded at rest");
    assert(spring_solid + 0.5 <= spr_nom + press - travel, "full press runs the spring solid");

    module sector(z0, z1) {
        n = 12;
        translate([0, 0, z0]) linear_extrude(z1 - z0) intersection() {
            difference() { circle(ro, $fn=96); circle(ri, $fn=96); }
            polygon(concat([[0, 0]], [for (i = [0:n]) let(a = a0 + (a1 - a0) * i / n)
                (ro + 2) / cos((a1 - a0) / n / 2) * [cos(a), sin(a)]]));
        }
    }
    module web(z0, z1) translate([21, 9.2, z0]) cube([6, 5, z1 - z0]);   // into the 25° cut, CHOSEN

    module mount() difference() {
        union() {
            sector(floor_z, ring_h);
            web(floor_z, ring_h);
            translate([gx0, gy0, floor_z]) cube([gx1 - gx0, gy1 - gy0, floor_t]);             // bed floor
            translate([gx0, gy0, floor_z]) cube([x0 - gx0, gy1 - gy0, ring_h - floor_z]);       // -X cheek, face at x0
            translate([x0 - join, y1, floor_z]) cube([gx1 - x0 + join, gy1 - y1, ring_h - floor_z]); // +Y cheek, face at y1
            translate([gx0, gy0, floor_z]) cube([x1 + wall_x - gx0, y0 - gy0, ring_h - floor_z]); // -Y cheek, face at y0
            translate([x1, y0 - join, floor_z])                                              // +X cheek, face at x1, slotted
                cube([wall_x, y1 - y0 + 2 * join, ring_h - floor_z]);
            translate([x1, gy0, floor_z]) cube([gx1 - x1, y0 - gy0, ring_h - floor_z]);       // page front-right
            for (th = [50, 110, 165])                                                            // flange pads, position angle on the kept sector
                translate([cos(th) * (ri + ro) / 2, sin(th) * (ri + ro) / 2, ring_h - join])
                    cylinder(r=pad_r, h=pad_top - ring_h + join);
        }
        translate([x1 - 0.01, sy0, slot_z0]) cube([wall_x + 0.02, slot_w, ring_h - slot_z0 + 1]);
    }
    module button() translate([0, 0, -press]) union() {
        translate([px - pin_r, py - pin_r, z_link]) cube([2 * pin_r, 2 * pin_r, link_t]);     // head under the pin
        translate([x1 - c - join, ny0, z_link])                                              // neck, into the head and the link
            cube([(x1 + wall_x + c + join) - (x1 - c - join), neck_w, link_t]);
        translate([x1 + wall_x + c, py - pin_r, z_link])                                      // page link, outside the cheek
            cube([button_x - (x1 + wall_x + c), 2 * pin_r, link_t]);
        translate([button_x - join, py - button_d / 2, z_link]) cube([button_w + join, button_d, button_t]);
    }
    module flange() difference() {
        union() {
            sector(flange_z, flange_z + flange_t);
            web(flange_z, flange_z + flange_t);
            translate([gx0, gy0, flange_z]) cube([x0 + bite - gx0, gy1 - gy0, flange_t]);    // into the notch, face ends at x0
            translate([x0 - join, y1 - bite, flange_z]) cube([gx1 - x0 + join, gy1 - y1 + bite, flange_t]);
            translate([gx0, gy0, flange_z]) cube([gx1 - gx0, y0 + bite - gy0, flange_t]);     // closes the page's open front
            translate([x1 - bite, y0 - join, flange_z]) cube([gx1 - x1 + bite, y1 - y0 + 2 * join + bite, flange_t]);
            translate([x0 - 0.8, y0 - 0.8, pin_top - 0.4])                                    // roof, into the cheeks
                cube([x1 - x0 + 1.6, y1 - y0 + 1.6, roof + 0.4]);
        }
        translate([x0, y0, flange_z - bite]) cube([x1 - x0, y1 - y0, pin_top - (flange_z - bite)]);
    }
    module pin() translate([px, py, pin_z0]) cylinder(r=pin_r - draw_clr, h=pin_z1 - pin_z0);
    module spring() translate([px, py, spr_z]) cylinder(r=spring_r - draw_clr, h=spr_h);

    if (PART == "mount" || PART == "all") mount();
    if (PART == "button" || PART == "all") button();
    if (PART == "flange" || PART == "all") flange();
    if (PART == "pin" || PART == "all") pin();
    if (PART == "spring" || PART == "all") spring();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"mount\",\"button\",\"flange\",\"pin\",\"spring\"],",
        "\"bear\":[[\"flange\",\"pin\"],[\"mount\",\"pin\"],[\"button\",\"pin\"],[\"mount\",\"spring\"],",
        "[\"button\",\"spring\"],[\"mount\",\"button\"],[\"mount\",\"flange\"]],",
        "\"moves\":[\"button\",\"pin\",\"spring\"],\"stays\":[\"mount\",\"flange\"],",
        "\"print\":{\"mount\":\"+z\",\"button\":\"+z\",\"flange\":\"+z\"},",
        "\"bought\":[\"pin\",\"spring\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " pin_d=4 pin_len=", pin_top - pin_bot,
        " engagement=", eng0, " overlap_now=", overlap, " overlap_at=", overlap_at, " click_at=0",
        " stroke_margin=", margin, " press=", press, " spring_installed=", spr_nom, " spring_drawn=", spr_h, " spring_free=", spring_free,
        " spring_preload_mm=", spring_free - (spr_nom + press), " spring_pressed=", spr_nom + press - travel,
        " spring_solid_max=", spring_solid,
        " spring_od=", 2 * spring_r, " slot=", slot_w, " lips=", lip, " neck=", neck_w,
        " well=", x1 - x0, "x", y1 - y0, " pad_gap=", c, " roof_z=", pin_top,
        " fit_verified=0 force_modelled=0 spring_rate=unknown"));
}
bayonet_lock_pin_button(EMIT=true);
