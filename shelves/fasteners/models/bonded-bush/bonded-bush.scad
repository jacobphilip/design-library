// F2-14 bonded threaded bush — SOLID-SPEC. mm. 2026-10-19. A grooved M6 bush Ø10 x 12 set in epoxy in a printed boss.
// Load: bolt tension +Z; head -> plate -> boss top; thread -> bush only; bush -> epoxy film in SHEAR -> bore wall. The bore
// wall carries it and the joint fails by debond: the thread never bites the print. The floor only holds the bead.
// No library: cylinder() and rotate_extrude() only; threads are smooth envelopes (bolt Ø5.9 in the bush's Ø6 bore).
// Geometry and defaults are web/model.js's (bush, bands, boss R 12 x 14, floor 4, bead 2, GAP .5 per side, plate, bolt 12).
// MEASURED: nothing. GAP is the page's default bond line, to be set from the adhesive's datasheet; CLR 0.20 is UNVERIFIED
// and here only sets the bear tolerance (the bore is cut at bush + GAP, as the page cuts it). No bond strength is claimed.
// Bush, epoxy, bolt and plate are bought or the work: bush, bolt and plate are envelopes; the epoxy is a bead on the floor
// and a film drawn .05 off the bush and .05 off the bore (and .05 off each groove step), so it touches both and overlaps neither.
// POSE 0 = bonded and bolted. Read 1 -> 0 as the assembly: bush lowers onto the bead and the film climbs the gap,
// plate on, bolt in. Backwards: 0-.3 bolt backs out, .3-.5 plate lifts, .5-1 bush rises (the film falls back to the bead).
// Departure from the page: whole bodies, not half sections; the 5 mm hex driver is not drawn (straight down the axis).
// Printing: boss bore-up (+z) on the bed, PETG/PLA, no supports; a straight blind bore, nothing bridges. Rim 6.5 = 16 lines
// on 0.4, floor 4 = 10. Print the bore plain: the grooves key the film on the metal; don't sand the bore smooth, abrade it.
GAP = 0.5;          // mm bond gap per side, bore radius over bush radius (page .2-1.0; per the adhesive datasheet)
CLR = 0.20;         // mm per face, UNVERIFIED: the bear tolerance for the drawn faces
DRAW_CLR = 0.05;    // mm a bought envelope (and the film) is drawn off the face it seats on
R = 12;             // mm boss radius
HOST_H = 14;        // mm bore depth below the boss top
FLOOR_T = 4;        // mm floor under the bore
BUSH_R = 5;         // mm bush outer radius (Ø10)
GROOVE_R = 4.5;     // mm bush groove root radius
BUSH_ID = 3;        // mm bush bore radius (M6 thread envelope)
BUSH_L = 12;        // mm bush length; seated flush with the boss top
BEAD = 2;           // mm epoxy bead on the bore floor under the bush
PLATE_R = 10;       // mm clamped plate radius
PLATE_T = 4;        // mm clamped plate thickness
HOLE_R = 3.3;       // mm plate clearance hole radius (ISO 273 medium, Ø6.6)
BOLT_R = 2.95;      // mm M6 bolt envelope radius
BOLT_L = 12;        // mm ISO 4762 M6 x 12 length under the head
HEAD_R = 5;         // mm ISO 4762 M6 head radius (Ø10)
HEAD_H = 6;         // mm ISO 4762 M6 head height
SOCK_AF = 5;        // mm hex socket across flats
SOCK_D = 3;         // mm hex socket depth
PLATE_LIFT = 30;    // mm plate rise in its window
BUSH_LIFT = 16;     // mm bush rise in its window (clears the mouth by 4)
PART = "all";       // host | bush | epoxy | bolt | plate | all | none
POSE = 0;           // 0 bonded and bolted; 1 bush, plate and bolt clear above (see header)
$fn = 64;

// [z from bush bottom, height, groove?] — the page's BANDS
BANDS = [[0, 3, false], [3, 2, true], [5, 3, false], [8, 2, true], [10, 2, false]];

module bonded_bush(gap=GAP, clr=CLR, draw_clr=DRAW_CLR, r=R, host_h=HOST_H, floor_t=FLOOR_T, bush_r=BUSH_R,
        groove_r=GROOVE_R, bush_id=BUSH_ID, bush_l=BUSH_L, bead=BEAD, plate_r=PLATE_R, plate_t=PLATE_T,
        hole_r=HOLE_R, bolt_r=BOLT_R, bolt_l=BOLT_L, head_r=HEAD_R, head_h=HEAD_H, sock_af=SOCK_AF, sock_d=SOCK_D,
        plate_lift=PLATE_LIFT, bush_lift=BUSH_LIFT, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    g = draw_clr;  bore_r = bush_r + gap;  floor_z = -host_h;  seat = floor_z + bead;
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    ub = win(0, 0.3);  up_ = win(0.3, 0.5);  us = win(0.5, 1);
    plate_z = g + plate_lift*up_;
    tip0 = plate_t + g - bolt_l;                        // bolt tip seated, head on the plate top
    bolt_z = tip0 + (bolt_l + 2)*ub + plate_lift*up_;   // backs out 2 past the plate, then rides up with it
    bush_z = seat + bush_lift*us;
    film_h = bush_l*(1 - us);                           // the film falls back to the bead as the bush rises
    engage = min(bolt_l - plate_t - g, bush_l);  tip_clear = tip0 - seat;
    rim = r - bore_r;  film = gap - 2*g;
    assert(POSE >= 0 && POSE <= 1);
    assert(gap > 2*g + 0.05, "bond gap too thin to draw the film");
    assert(rim >= 1.2 && floor_t >= 1.2, "rim or floor under two 0.6 mm lines");
    assert(seat + bush_l <= 0 + 1e-6, "bush stands proud of the boss");
    assert(tip_clear > 0, "bolt tip reaches the bead; shorten BOLT_L");
    assert(bolt_r < bush_id && hole_r > bolt_r && groove_r > bush_id);
    assert(bush_lift >= bush_l + 1 && plate_lift > bush_lift + 1, "bush or plate does not clear in its window");

    // bush profile in (r, z from bush bottom): bore at bush_id, outside stepped by BANDS
    bush_pts = concat([[bush_id, 0]],
        [for (b = BANDS) each [[b[2] ? groove_r : bush_r, b[0]], [b[2] ? groove_r : bush_r, b[0] + b[1]]]],
        [[bush_id, bush_l]]);
    module host() difference() {
        translate([0, 0, floor_z - floor_t]) cylinder(r=r, h=host_h + floor_t);
        translate([0, 0, floor_z]) cylinder(r=bore_r, h=host_h + 0.01);
    }
    module bush() translate([0, 0, bush_z]) rotate_extrude() polygon(bush_pts);
    module epoxy() {
        translate([0, 0, floor_z]) cylinder(r=bore_r - g, h=bead);
        if (film_h > 0.02) translate([0, 0, seat]) difference() {
            cylinder(r=bore_r - g, h=film_h);
            translate([0, 0, -0.01]) cylinder(r=bush_r + g, h=film_h + 0.02);
        }
        // the film keyed into each groove, only while the bush is seated
        if (us == 0) for (b = BANDS) if (b[2]) translate([0, 0, seat + b[0] + g]) difference() {
            cylinder(r=bush_r + g + 0.01, h=b[1] - 2*g);
            translate([0, 0, -0.01]) cylinder(r=groove_r + g, h=b[1] - 2*g + 0.02);
        }
    }
    module plate() translate([0, 0, plate_z]) difference() {
        cylinder(r=plate_r, h=plate_t);
        translate([0, 0, -0.01]) cylinder(r=hole_r, h=plate_t + 0.02);
    }
    module bolt() translate([0, 0, bolt_z]) difference() {
        union() {
            cylinder(r=bolt_r, h=bolt_l + 0.01);
            translate([0, 0, bolt_l]) cylinder(r=head_r, h=head_h);
        }
        translate([0, 0, bolt_l + head_h - sock_d]) cylinder(r=sock_af/sqrt(3), h=sock_d + 0.01, $fn=6);
    }
    if (PART == "host" || PART == "all") host();
    if (PART == "bush" || PART == "all") bush();
    if (PART == "epoxy" || PART == "all") epoxy();
    if (PART == "plate" || PART == "all") plate();
    if (PART == "bolt" || PART == "all") bolt();

    A = function(rr) FACETS/2*rr*rr*sin(360/FACETS);   // area of the n-gon cylinder() draws
    v_host = A(r)*(host_h + floor_t) - A(bore_r)*host_h;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"host\",\"bush\",\"epoxy\",\"plate\",\"bolt\"],",
        "\"bear\":[[\"epoxy\",\"host\"],[\"bush\",\"epoxy\"],[\"bolt\",\"bush\"],[\"bolt\",\"plate\"],[\"plate\",\"host\"]],",
        "\"moves\":[\"bolt\",\"plate\",\"bush\"],\"stays\":[\"host\"],",
        "\"print\":{\"host\":\"+z\"},\"bought\":[\"bush\",\"epoxy\",\"bolt\",\"plate\"],\"clr\":", clr, ",",
        "\"analytic\":{\"host\":", v_host, "}}"));
    if (EMIT) echo("DERIVED", str("bond_gap=", gap, " bore_d=", 2*bore_r, " bush_d=", 2*bush_r, " film_drawn=", film,
        " bore_depth=", host_h, " boss_d=", 2*r, " boss_h=", host_h + floor_t, " bead=", bead,
        " rim=", rim, " rim_lines_04=", rim/0.4, " rim_lines_06=", rim/0.6,
        " floor_lines_04=", floor_t/0.4, " floor_lines_06=", floor_t/0.6, " bond_area_mm2=", 2*PI*bore_r*bush_l,
        " engagement=", engage, " tip_above_bead=", tip_clear, " bolt=M6x", bolt_l, " hole_d=", 2*hole_r,
        " strength=unknown fit_verified=0"));
}
bonded_bush(EMIT=true, FACETS=$fn);
