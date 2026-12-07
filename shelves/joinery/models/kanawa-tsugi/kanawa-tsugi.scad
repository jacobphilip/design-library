// A3-03 金輪継 kanawa-tsugi. JAANUS: oblique housed rabbeted half-blind T-scarf; the T is
// inserted lengthwise, then one komisen. Photo: reference/joinery/kanawa-tsugi/Kanawa-tsugi.JPG.
// Load: B on the lap faces outside the rabbet (-z); uplift on the T-flange underside; the pin
// stops ±x. Proportions follow web/model.js at STOCK 20. No library. MEASURED: nothing.
// CLR 0.20 per face, UNVERIFIED, does not scale. Tongue stops at the flange; the page lane
// shared y = flange/2+CLR, which left that face at zero gap.
// Exit: rabbet runs the whole lap and B's mouth is open, so after the pin is out a slide along
// the seam clears the T and the tongues. A pure axial pull still hits the oblique face.
// CNC hand: a chisel cuts B's blind undercut T-slot, A's rail lanes under the flange (|y| 2.0-5.2,
// RISE tall), the oblique seam and the square pin hole. BIT_D 6.35 fits none, so DOGBONE cuts nothing.
// Print PETG, thick tail down: half_a +x, half_b -x, komisen on a long side (+x). The T is a
// vertical wall. Rabbet floor at A's thin end is 0.025*STOCK (the page's recess). Coupon only.
// half_a's square pin hole face is a 3.3 mm ledge: accepted, printed with no support (print_accept, Jacob 2026-10-21).
STOCK = 20;            // mm square section; page coupon (-D STOCK=88.9 scales like a 4x4)
LAP = 2*STOCK;         // mm overlap along x (page 40)
TAIL = STOCK;          // mm full section past each shoulder (page length 60)
STEP = STOCK/4;        // mm vertical step at each end of the scarf (page 5)
STEM = STOCK/5;        // mm T stem width (page 4)
RISE = STOCK/5;        // mm stem height off the rabbet floor (page 4)
FLANGE = STOCK/2;      // mm T flange width (page 10)
CAP = 3*STOCK/20;      // mm T flange thickness (page 3)
RECESS = 4.5*STOCK/20; // mm rabbet depth below the seam (page 4.5)
STOP = 6*STOCK/20;     // mm blind slot stops short of B's shoulder (page 6)
PIN = STOCK/4;         // mm square komisen side (page 5)
PROUD = 6*STOCK/20;    // mm pin left above the top when driven (page 6)
CLR = 0.20;            // mm clearance per face, UNVERIFIED; does not scale
BIT_D = 6.35;          // mm router bit; wider than the pin hole and the T throat
DOGBONE = true;        // no inside corner takes this bit; true and false are the same square joint
PIN_END = 0.5;         // POSE where the pin is fully out and the scarf starts to slide
PART = "all";          // half_a | half_b | komisen | all | none
POSE = 0;              // 0 assembled and pinned; PIN_END pin out; 1 scarf slid clear along the seam
EPS = 0.05;            // mm internal overlap so mating faces of one part fuse; never crosses a fit face

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module kanawa_tsugi(stock=STOCK, lap=LAP, tail=TAIL, step=STEP, stem=STEM, rise=RISE, flange=FLANGE,
        cap=CAP, recess=RECESS, stop=STOP, pin=PIN, proud=PROUD, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE,
        pin_end=PIN_END, PART=PART, POSE=POSE, eps=EPS, EMIT=false) {
    h = stock;  w = stock;
    a = -lap/2;  b = lap/2;                       // shoulders of A, x
    slope = (h - 2*step)/lap;                     // seam drops toward +x
    function seam(x) = h/2 - slope*x;             // oblique lap, z
    function zf(x) = seam(x) - recess;            // rabbet floor
    function zs(x) = zf(x) + rise;                // stem top = flange underside
    function zft(x) = zs(x) + cap;                // flange top
    gv = clr*sqrt(1 + slope*slope);               // vertical offset whose perpendicular is CLR
    ry = flange/2 + clr;                          // rabbet wall, y
    sy = stem/2 + clr;                            // tongue inner face, y
    mouth = a + clr;                              // B's open end
    stop_x = b - stop;                            // blind end of the slot
    rail_end = stop_x - clr;                      // A's T stops CLR short of that face
    shoulder_b = b + clr;                         // B's thick shoulder
    x0 = a - tail;                                // A's tail end
    q = pin/2 + clr;                              // pin-hole half side
    roof = h - (zft(mouth) + gv);                 // wood over the flange at the mouth
    root = zf(rail_end);                          // wood under the rabbet where the T ends
    tip = zf(b);                                  // rabbet floor at A's thin end
    wall = w/2 - ry;                              // cheek outside the rabbet
    tongue_w = flange/2 - sy;
    rail_len = rail_end - a;
    t_clear = rail_end - mouth;                   // slide at which the T leaves the slot
    exit_mm = lap;                                // slide at which B's mouth passes A's thin end
    tpin = min(POSE, pin_end)/pin_end;
    tsl = max(POSE - pin_end, 0)/(1 - pin_end);
    pin_z = (h + proud)*tpin;
    dx = exit_mm*tsl;
    dz = -slope*exit_mm*tsl;
    assert(POSE >= 0 && POSE <= 1);
    assert(pin_end > 0 && pin_end < 1);
    assert(dogbone == true || dogbone == false);
    assert(min(roof, root, wall, tongue_w, cap, rise) >= 1.2, "a wall is under three 0.4 mm lines");
    assert(tip > 0, "the rabbet runs out through the bottom");
    assert(sy < flange/2 && ry < w/2 && rail_end > mouth && stop_x > rail_end, "the T has no throat");
    assert(flange/2 > q, "the pin hole erases the flange");

    module xz(y0, y1) {
        translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0, convexity=6) children();
    }
    module pin_hole() {
        translate([-q, -q, -1]) cube([2*q, 2*q, h + proud + 2]);
    }
    module half_a() difference() {
        union() {
            // Rabbet first, then the T, or the rabbet void eats the rail.
            difference() {
                union() {
                    translate([x0, -w/2, 0]) cube([a - x0, w, h]);
                    xz(-w/2, w/2) polygon([
                        [a - eps, 0], [b, 0], [b, seam(b)], [a, seam(a)], [a, h], [a - eps, h]]);
                }
                xz(-ry, ry) polygon([
                    [a, zf(a)], [b + eps, zf(b + eps)], [b + eps, h + 1], [a, h + 1]]);
            }
            // Buried in the tail and in each other. The ears stay up at zs so the undercut remains.
            xz(-stem/2, stem/2) polygon([
                [a - eps, zf(a - eps) - eps], [rail_end, zf(rail_end) - eps],
                [rail_end, zs(rail_end) + eps], [a - eps, zs(a - eps) + eps]]);
            xz(-flange/2, flange/2) polygon([
                [a - eps, zs(a - eps)], [rail_end, zs(rail_end)],
                [rail_end, zft(rail_end)], [a - eps, zft(a - eps)]]);
        }
        pin_hole();
    }
    module half_b() {
        // Two bodies, each one polygon, so no two sloped faces are drawn from different end points (that left
        // near-coplanar slivers and a non-watertight export). Upper: the full-width lap above the seam, its
        // slot for A's flange cut out. Lower: the plug and both tongues, A's stem and flange channels cut out.
        module upper() difference() {
            xz(-w/2, w/2) polygon([
                [mouth, seam(mouth) + gv], [shoulder_b + eps, seam(shoulder_b + eps) + gv],
                [shoulder_b + eps, h], [mouth, h]]);
            xz(-ry, ry) polygon([
                [mouth - 1, seam(mouth - 1) + gv - 1], [stop_x, seam(stop_x) + gv - 1],
                [stop_x, zft(stop_x) + gv], [mouth - 1, zft(mouth - 1) + gv]]);
        }
        module lower() difference() {
            xz(-flange/2, flange/2) polygon([
                [mouth, zf(mouth) + gv], [shoulder_b + eps, zf(shoulder_b + eps) + gv],
                [shoulder_b + eps, seam(shoulder_b + eps) + gv + eps], [mouth, seam(mouth) + gv + eps]]);
            translate([mouth - 1, -sy, -1]) cube([stop_x - mouth + 1, 2*sy, h + 2]);        // A's stem
            xz(-flange/2 - 1, flange/2 + 1) polygon([                                      // A's flange
                [mouth - 1, zs(mouth - 1) - gv], [stop_x, zs(stop_x) - gv], [stop_x, h + 1], [mouth - 1, h + 1]]);
        }
        difference() {
            union() {
                translate([shoulder_b, -w/2, 0]) cube([tail, w, h]);
                upper();
                lower();
            }
            pin_hole();
        }
    }
    module komisen() {
        translate([-pin/2, -pin/2, 0]) cube([pin, pin, h + proud]);
    }

    if (PART == "half_a" || PART == "all") half_a();
    if (PART == "half_b" || PART == "all") translate([dx, 0, dz]) half_b();
    if (PART == "komisen" || PART == "all") translate([0, 0, pin_z]) komisen();

    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"half_a\",\"half_b\",\"komisen\"],",
        "\"bear\":[[\"half_b\",\"half_a\"],[\"komisen\",\"half_a\"],[\"komisen\",\"half_b\"]],",
        "\"moves\":[\"komisen\",\"half_b\"],\"stays\":[\"half_a\",\"komisen\",\"half_b\"],",
        "\"motion_windows\":{\"komisen_moves\":[0,", pin_end, "],\"komisen_stays\":[[", pin_end, ",1]],",
        "\"half_b_moves\":[", pin_end, ",1],\"half_b_stays\":[[0,", pin_end, "]]},",
        "\"print\":{\"half_a\":\"+x\",\"half_b\":\"-x\",\"komisen\":\"+x\"},",
        "\"print_accept\":{\"half_a\":{\"kind\":\"ledge\",\"upto\":3.28,\"by\":\"Jacob\",\"date\":\"2026-11-01\",",
        "\"why\":\"no support needed: the square pin hole face\"}},",
        "\"bought\":[],\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str(
        "stock=", stock, " lap=", lap, " slope=", slope, " step=", step, " recess=", recess,
        " stem=", stem, " rise=", rise, " flange=", flange, " cap=", cap, " pin=", pin,
        " proud=", proud, " gv=", gv, " ry=", ry, " mouth=", mouth, " stop_x=", stop_x,
        " rail_end=", rail_end, " rail_len=", rail_len, " roof=", roof, " root=", root,
        " tip_floor=", tip, " side_wall=", wall, " tongue_w=", tongue_w,
        " t_clear=", t_clear, " exit=", exit_mm, " pin_z=", pin_z, " slide=", dx,
        " dogbone_corners=0 bit=", bit_d, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 0, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
kanawa_tsugi(EMIT=true);
