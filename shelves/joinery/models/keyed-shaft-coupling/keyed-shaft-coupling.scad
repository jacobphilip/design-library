// A1-19 / A5-29 D-shaft keyed coupling: printed D-bore hub on a printed Ø12 D-shaft with a shoulder. mm. 2026-10-20.
// Load: torque about +z goes from the shaft's flat (x=FLAT) across CLR to the hub's bore flat (x=FLAT+CLR); the
// asymmetric D lets the hub go on one way only. Axial: the hub rests on an M3 set screw whose tip stands on the
// shoulder's top face (z=0); the screw sets the hub's height and carries no torque. Nothing retains a lift-off.
// Geometry and defaults are web/model.js's (2026-09-17): shaft r 6, flat at x=4, hub Ø26 x 20, screw at x=8.5,
// shoulder Ø26 x 4, CLR 0.20 on the bore, the flat and the tip gap. No library: circle/square/cylinder only.
// CHOSEN here, not on the page: the screw is a bought ISO 4026 M3x16 flat-point set screw (the page's 19 mm
// headless screw is no stock length), so it sits 4 mm down its hole; the hole is the Ø2.5 ISO tap drill, tapped
// M3x0.5 by hand after printing (the page's Ø3.4 smooth bore could not hold a screw). The screw is drawn as a
// Ø2.4 core envelope (tap drill less DRAW_CLR), no thread, no hex socket.
// MEASURED: nothing. CLR 0.20 per face is the page's figure, UNVERIFIED in print; a PETG tapped hole is untested.
// POSE: 0 assembled; 0-0.5 the screw backs out along +z clear of the hub; 0.5-1 hub and screw lift off the shaft.
// Print (PETG): hub end down (+z), the D-bore and tap hole vertical, nothing overhangs. Shaft shoulder down (+z),
// the D profile in the bed plane; layers cross the shaft, so it is a fit test, not a bending or torque test.
// Watch elephant foot at both bore ends and the seam on the flats: put the seam on the round, not the flat.
SHAFT_D = 12;        // mm round diameter of the D-shaft
FLAT = 4;            // mm shaft flat's distance from the axis (+x)
SHAFT_L = 60;        // mm shaft above the shoulder
SHOULDER_H = 4;      // mm integral shoulder thickness, below z=0
OUTER_R = 13;        // mm hub and shoulder outside radius
HUB_H = 20;          // mm hub length (the flat's bearing length)
SCREW_X = 8.5;       // mm axial screw's offset from the shaft axis (+x, behind the flat)
SCREW_L = 16;        // mm ISO 4026 M3 set screw length, CHOSEN (a stock length)
TAP_D = 2.5;         // mm ISO tap drill for M3x0.5, tapped after printing
CLR = 0.20;          // mm clearance per face: bore, flat, hub-to-shoulder and screw tip gaps; page's figure, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought envelope is drawn under nominal on the face it seats on
PART = "all";        // hub | shaft | screw | all | none
POSE = 0;            // 0 assembled; 0.5 screw out; 1 hub off the shaft
$fn = 96;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module keyed_shaft_coupling(shaft_d=SHAFT_D, flat=FLAT, shaft_l=SHAFT_L, shoulder_h=SHOULDER_H, outer_r=OUTER_R,
        hub_h=HUB_H, screw_x=SCREW_X, screw_l=SCREW_L, tap_d=TAP_D, clr=CLR, draw_clr=DRAW_CLR,
        PART=PART, POSE=POSE, EMIT=false, FACETS=96) {
    $fn = FACETS;
    r = shaft_d / 2;
    bore = r + clr;                        // hub bore round radius
    bore_flat = flat + clr;                // hub bore flat from the axis
    hub_z = clr;                           // hub underside, CLR above the shoulder
    screw_d = tap_d - 2 * draw_clr;        // drawn screw envelope
    recess = hub_h - screw_l;              // screw top below the hub top
    out = hub_h + 2;                       // screw back-out: tip 2 mm above the hub top
    lift = shaft_l - hub_z + 2;            // hub lift: underside 2 mm above the shaft top
    win = function(a, b) max(0, min(1, (POSE - a) / (b - a)));
    hub_up = lift * win(0.5, 1);
    screw_up = out * win(0, 0.5) + hub_up;
    flat_wall = screw_x - tap_d / 2 - bore_flat;
    out_wall = outer_r - screw_x - tap_d / 2;
    round_wall = outer_r - bore;
    flat_w = 2 * sqrt(r * r - flat * flat);
    assert(POSE >= 0 && POSE <= 1);
    assert(flat > 0 && flat < r, "the flat must cut the shaft");
    assert(min(flat_wall, out_wall, round_wall) >= 2, "a hub wall is under 2 mm");
    assert(recess >= 0, "the set screw is longer than the hub");
    assert(shaft_l > hub_z + hub_h, "the shaft ends inside the hub");

    // A D section: a circle clipped at x = f.
    module d2(rr, f) intersection() {
        circle(r=rr);
        translate([-rr - 1, -rr - 1]) square([rr + 1 + f, 2 * rr + 2]);
    }
    module hub() translate([0, 0, hub_z + hub_up]) difference() {
        cylinder(r=outer_r, h=hub_h);
        translate([0, 0, -1]) linear_extrude(hub_h + 2) d2(bore, bore_flat);
        translate([screw_x, 0, -1]) cylinder(d=tap_d, h=hub_h + 2);
    }
    module shaft() union() {
        translate([0, 0, -shoulder_h]) cylinder(r=outer_r, h=shoulder_h);
        translate([0, 0, -shoulder_h / 2]) linear_extrude(shaft_l + shoulder_h / 2) d2(r, flat);
    }
    module screw() translate([screw_x, 0, hub_z + screw_up]) cylinder(d=screw_d, h=screw_l);

    if (PART == "hub" || PART == "all") hub();
    if (PART == "shaft" || PART == "all") shaft();
    if (PART == "screw" || PART == "all") screw();

    d_area = function(rr, f) PI * rr * rr - (rr * rr * acos(f / rr) * PI / 180 - f * sqrt(rr * rr - f * f));
    v_hub = (PI * outer_r * outer_r - d_area(bore, bore_flat) - PI * tap_d * tap_d / 4) * hub_h;
    v_shaft = PI * outer_r * outer_r * shoulder_h + d_area(r, flat) * shaft_l;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"hub\",\"shaft\",\"screw\"],",
        "\"bear\":[[\"hub\",\"shaft\"],[\"screw\",\"shaft\"],[\"screw\",\"hub\"]],",
        "\"moves\":[\"hub\",\"screw\"],\"stays\":[\"shaft\"],\"clr\":", clr, ",",
        "\"print\":{\"hub\":\"+z\",\"shaft\":\"+z\"},\"bought\":[\"screw\"],",
        "\"analytic\":{\"hub\":", v_hub, ",\"shaft\":", v_shaft, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", clr, " shaft_d=", shaft_d, " bore_d=", 2 * bore,
        " flat=", flat, " bore_flat=", bore_flat, " flat_width=", flat_w, " flat_bearing_mm2=", flat_w * hub_h,
        " walls_round_flat_out=", round_wall, "/", flat_wall, "/", out_wall,
        " screw=ISO4026_M3x", screw_l, " tap_d=", tap_d, " screw_recess=", recess, " tip_gap=", clr,
        " screw_out=", out, " hub_lift=", lift, " hub_up=", hub_up, " screw_up=", screw_up,
        " fit_verified=0 tapped_hole_verified=0 torque_modelled=0"));
}
keyed_shaft_coupling(EMIT=true, FACETS=$fn);
