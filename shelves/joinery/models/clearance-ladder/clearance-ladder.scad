// A5-06 signed clearance ladder (C-02): the fit coupon every other fit in the catalogue is read from. mm. 2026-10-19.
// Nine prints: one plate with eight Ø(PIN_D + 2*CLR + STEPS[i]) sockets in a row along +x, and eight identical
// headed Ø PIN_D pins, pin1 … pin8, one per station. Station gaps (socket − pin, diameter) at CLR 0.20:
// −0.20, −0.10, 0, +0.10, +0.20, +0.30, +0.40, +0.60. CLR is the baseline: each +0.05 adds +0.10 to every station.
// Load: none rated. A pin's grip is friction on its socket wall; a seated pin's head rests on the plate top.
// Geometry and defaults are web/model.js's derive() and pieces() (2026-09-16): plate 103.20 × 16 × 4, pitch 12.6,
// shaft 10 long, head Ø11.6 × 3. Rigid solids can't be drawn in interference, so as on the page the contact and
// interference pins (gap ≤ 0) are PARKED 2 mm above their mouths; clearance pins sit seated, head CLR above the top.
// POSE 0 = that state; POSE 1 lifts all eight pins out along +z. No library: cylinder() and cube() only.
// CHOSEN here, not on the page: the two −x corners chamfered CHAMFER mm, so station 1 (tightest) is found by touch.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED — this coupon is how it gets measured: the loosest station
// that still holds a pin by friction, and the tightest that slides, bracket the printer's real fit.
// Print (PETG): plate flat (+z), sockets vertical, so each is a printed hole as most fits are. Pins head down (-z),
// shafts upright: the head is the brim, the shaft wall is the fit face. Same profile and orientation as the joint
// you are tuning for. Watch elephant foot on the plate's bottom mouths (test from the top) and the pin seam; let
// parts cool before judging, and don't force a tight pin: it splits across layers.
PIN_D = 10;          // mm nominal pin shaft diameter; all eight pins identical
PIN_L = 10;          // mm pin shaft length below the head
HEAD_EXTRA = 1.6;    // mm head diameter over PIN_D
HEAD_H = 3;          // mm head height
PITCH = 12.6;        // mm station spacing along x
WIDTH = 16;          // mm plate width (y)
THICK = 4;           // mm plate thickness, the socket bearing length
EDGE = 2.2;          // mm plate beyond the largest socket at each end
PARK = 2;            // mm a parked pin's shaft end above the plate top
STEPS = [-0.6, -0.5, -0.4, -0.3, -0.2, -0.1, 0, 0.2];  // mm diameter offsets from 2*CLR, stations 1-8
CLR = 0.20;          // mm baseline clearance per face, UNVERIFIED
CHAMFER = 1.5;       // mm 45° chamfer on the plate's two -x corners (station-1 end), chosen
FN = 96;             // facets on every circle; pins and sockets share it so their gaps stay true
PART = "all";        // plate | pin1 … pin8 | all | none
POSE = 0;            // 0 = clearance pins seated, the rest parked; 1 = all pins lifted clear
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local.
function cl_gap(i, clr=CLR, steps=STEPS) = 2*clr + steps[i];                  // diameter, socket − pin
function cl_x(i, pitch=PITCH, n=len(STEPS)) = (i - (n - 1)/2)*pitch;
function cl_seated(i, clr=CLR, steps=STEPS) = cl_gap(i, clr, steps) > 1e-6;   // a zero gap is contact: parked

module cl_plate(pin_d=PIN_D, pitch=PITCH, width=WIDTH, thick=THICK, edge=EDGE, steps=STEPS, clr=CLR,
                chamfer=CHAMFER, fn=FN) {
    n = len(steps);  big = pin_d + max([for (i = [0:n - 1]) cl_gap(i, clr, steps)]);
    plen = (n - 1)*pitch + big + 2*edge;
    difference() {
        linear_extrude(thick) polygon([[-plen/2 + chamfer, -width/2], [plen/2, -width/2], [plen/2, width/2],
            [-plen/2 + chamfer, width/2], [-plen/2, width/2 - chamfer], [-plen/2, -width/2 + chamfer]]);
        for (i = [0:n - 1]) translate([cl_x(i, pitch, n), 0, -EPS])
            cylinder(d=pin_d + cl_gap(i, clr, steps), h=thick + 2*EPS, $fn=fn);
    }
}
module cl_pin(pin_d=PIN_D, pin_l=PIN_L, head_extra=HEAD_EXTRA, head_h=HEAD_H, fn=FN) {
    // Shaft end on z=0, head on top; one body (the head overlaps the shaft).
    cylinder(d=pin_d, h=pin_l + EPS, $fn=fn);
    translate([0, 0, pin_l]) cylinder(d=pin_d + head_extra, h=head_h, $fn=fn);
}

module clearance_ladder(pin_d=PIN_D, pin_l=PIN_L, head_extra=HEAD_EXTRA, head_h=HEAD_H, pitch=PITCH, width=WIDTH,
        thick=THICK, edge=EDGE, park=PARK, steps=STEPS, clr=CLR, chamfer=CHAMFER, fn=FN,
        PART=PART, POSE=POSE, EMIT=false) {
    n = len(steps);
    gaps = [for (i = [0:n - 1]) cl_gap(i, clr, steps)];
    holes = [for (g = gaps) pin_d + g];
    big = max(holes);  plen = (n - 1)*pitch + big + 2*edge;
    web = min([for (i = [1:n - 1]) pitch - (holes[i] + holes[i - 1])/2]);
    side = (width - big)/2;  head = pin_d + head_extra;
    lift = pin_l + thick + park;                                   // the page's explode distance
    zs = [for (i = [0:n - 1]) cl_seated(i, clr, steps) ? thick + clr - pin_l : thick + park];
    seated = [for (i = [0:n - 1]) if (cl_seated(i, clr, steps)) i];
    assert(POSE >= 0 && POSE <= 1);
    assert(min(web, side, edge, thick) >= 2, "a plate wall or web is under 2 mm");
    assert(head < pitch, "neighbouring pin heads collide");
    assert(head > big, "a pin head falls through the largest socket");
    assert(pin_l > thick + clr, "a seated pin's shaft doesn't reach the plate bottom");
    assert(min(holes) > 0);

    if (PART == "plate" || PART == "all") cl_plate(pin_d, pitch, width, thick, edge, steps, clr, chamfer, fn);
    for (i = [0:n - 1]) if (PART == str("pin", i + 1) || PART == "all")
        translate([cl_x(i, pitch, n), 0, zs[i] + lift*POSE]) cl_pin(pin_d, pin_l, head_extra, head_h, fn);

    // Analytic volumes (FN-gon areas, as drawn).
    ar = function(d) fn/2*(d/2)^2*sin(360/fn);
    v_plate = (plen*width - chamfer*chamfer)*thick - thick*sum_(holes, ar);
    v_pin = ar(pin_d)*pin_l + ar(head)*head_h;
    pins = [for (i = [0:n - 1]) str("pin", i + 1)];
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"plate\"", join_([for (p = pins) str(",\"", p, "\"")]), "],",
        "\"bear\":[", join_([for (k = [0:1:len(seated) - 1]) str(k ? "," : "", "[\"pin", seated[k] + 1, "\",\"plate\"]")]), "],",
        "\"moves\":[", join_([for (k = [0:n - 1]) str(k ? "," : "", "\"", pins[k], "\"")]), "],",
        "\"stays\":[\"plate\"],\"clr\":", clr, ",",
        "\"print\":{\"plate\":\"+z\"", join_([for (p = pins) str(",\"", p, "\":\"-z\"")]), "},\"bought\":[],",
        "\"analytic\":{\"plate\":", v_plate, join_([for (p = pins) str(",\"", p, "\":", v_pin)]), "}}"));
    if (EMIT) echo("DERIVED", str("gaps_dia=", gaps, " sockets=", holes, " per_face=", [for (g = gaps) g/2],
        " seated=", [for (i = seated) i + 1], " parked=", [for (i = [0:n - 1]) if (!cl_seated(i, clr, steps)) i + 1],
        " plate=", plen, "x", width, "x", thick, " min_web=", web, " side_wall=", side,
        " head=", head, " head_gap=", clr, " lift=", lift, " fit_verified=0"));
}
function sum_(v, f, i=0) = i >= len(v) ? 0 : f(v[i]) + sum_(v, f, i + 1);
function join_(v, i=0) = i >= len(v) ? "" : str(v[i], join_(v, i + 1));

clearance_ladder(EMIT=true);
