// L6-11 Belleville stack: a seat cup with an integral guide pin, and a load plate. mm. 2026-10-20.
// Load: -Z on the plate's boss top; the plate's underside bears on the top disc's land, each cone on the next
// disc's land (OD or ID), disc 1's ID land on the seat floor's top face (z=FLOOR). The pin only locates.
// Radial fits only (pin to disc ID and plate bore, plate rim to cup bore) carry CLR; bearing lands carry none.
// Dimensions are web/model.js's P (2026-10-20): RI 7, RO 18, T 2.2, H 4, floor, plate and wall 2.4, cup 28,
// 4 discs, ARR 0 series / 1 parallel / 2 two parallel pairs in series. CHOSEN here, not on the page: the
// seat is one body (floor, wall and pin), the plate's closed boss over the pin (BORE_MARGIN, CAP, 50 deg bore
// roof) so a load can push it while the pin stays inside at full stroke. No library: rotate_extrude only.
// MEASURED: nothing. CLR 0.20 per face UNVERIFIED. Force, rate and set are unknown; the page says so too.
// Bought: 4 disc springs (DIN 2093 / EN 16983 form), drawn at the page's 36 x 14 x 2.2, h0 4.0; that is not
// a checked catalogue size, so set RI/RO/T/H from the springs' datasheet. Drawn DRAW_CLR thin on each land.
// POSE flattens every cone (0 free, 1 flat) at constant axial thickness: drawn states, not elasticity.
// Print (PETG): seat floor down (+z), pin and wall stand; plate flange down (+z), the bore opens on the bed
// and its roof is a 50 deg cone, no bridge. Watch elephant foot at the plate rim (CLR there is per face).
RI = 7;              // mm disc inner radius (ID 14)
RO = 18;             // mm disc outer radius (OD 36)
T = 2.2;             // mm disc thickness, measured axially as the page draws it
H = 4;               // mm free cone height of one disc, above its thickness
N = 4;               // discs in the stack (ARR 2 needs an even N)
ARR = 0;             // 0 series (travel x N), 1 parallel (force x N), 2 parallel pairs in series
FLOOR = 2.4;         // mm seat floor under the stack
CUP = 28;            // mm cup wall height above the floor
WALL = 2.4;          // mm cup wall and plate boss wall
RIM_GAP = 0.6;       // mm extra radial room between disc OD and cup bore (page's 0.6)
PLATE = 2.4;         // mm load plate flange thickness
BORE_MARGIN = 1;     // mm plate bore depth beyond the pin at full stroke (chosen)
CAP = 2.4;           // mm boss roof above the bore cone's apex (chosen)
ROOF_DEG = 50;       // deg bore roof cone from horizontal, over 45 so it prints unsupported (chosen)
CLR = 0.20;          // mm clearance per face, radial fits, UNVERIFIED
DRAW_CLR = 0.05;     // mm a bought disc is drawn thin on each bearing land
PART = "all";        // seat | plate | disc_1 .. disc_4 | all | none
POSE = 0;            // 0 free cones, plate at rest; 1 every cone flat
$fn = 96;

// Comma-joins a list of strings, for the MANIFEST.
function jn(l, i=0) = i >= len(l) ? "" : str(i > 0 ? "," : "", l[i], jn(l, i + 1));

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module belleville_stack(ri=RI, ro=RO, t=T, h=H, n=N, arr=ARR, floor_t=FLOOR, cup=CUP, wall=WALL,
        rim_gap=RIM_GAP, plate=PLATE, bore_margin=BORE_MARGIN, cap=CAP, roof_deg=ROOF_DEG, clr=CLR,
        draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=96) {
    $fn = FACETS;
    c = max(0.05, clr);
    h_now = h * (1 - POSE);
    r_pin = ri - c;
    r_wall = ro + c + rim_gap;                     // cup bore
    r_out = r_wall + wall;
    r_plate = r_wall - c;                          // plate rim
    r_boss = ri + wall;
    pin_top = floor_t + cup + plate;               // the page's pin length
    // Each disc as [z of its ID land's underside, z of its OD land's underside], the page's place().
    zs = arr == 1 ? [for (i = [0:n-1]) [floor_t + i*t, floor_t + i*t + h_now]]
       : arr == 2 ? [for (i = [0:n-1]) let(p = floor(i/2), k = i % 2, z = floor_t + p*(2*t + h_now) + k*t)
                         p % 2 == 0 ? [z, z + h_now] : [z + h_now, z]]
       : [for (i = [0:n-1]) let(z = floor_t + i*(h_now + t)) i % 2 == 0 ? [z, z + h_now] : [z + h_now, z]];
    plate_z = max([for (q = zs) max(q[0], q[1]) + t]);
    mult = arr == 1 ? 1 : arr == 2 ? 2 : n;
    travel = (h - h_now) * mult;
    z_free = arr == 1 ? floor_t + (n - 1)*t + h + t : arr == 2 ? floor_t + (n/2)*(2*t + h) : floor_t + n*(h + t);
    engage_max = pin_top - (floor_t + n*t);        // pin inside the plate bore when every cone is flat
    bore = engage_max + bore_margin;
    roof = ri * tan(roof_deg);
    boss_h = bore + roof + cap;
    assert(POSE >= 0 && POSE <= 1);
    assert(arr != 2 || n % 2 == 0, "ARR 2 needs an even N");
    assert(z_free + plate <= floor_t + cup, "the free stack lifts the plate rim out of the cup bore");
    assert(pin_top > z_free, "the pin does not reach the plate bore at rest");
    assert(bore > plate, "plate bore shallower than its flange");
    assert(r_pin > 0 && ri < ro);

    module revolve(pts) intersection() { rotate_extrude() polygon(pts); cube(1e4, center=true); }
    module seat() revolve([[0, 0], [r_out, 0], [r_out, floor_t + cup], [r_wall, floor_t + cup],
        [r_wall, floor_t], [r_pin, floor_t], [r_pin, pin_top], [0, pin_top]]);
    module plate_part() translate([0, 0, plate_z]) revolve([[ri, 0], [r_plate, 0], [r_plate, plate],
        [r_boss, plate], [r_boss, boss_h], [0, boss_h], [0, bore + roof], [ri, bore]]);
    module disc(q) rotate_extrude() polygon([[ri, q[0] + draw_clr], [ro, q[1] + draw_clr],
        [ro, q[1] + t - draw_clr], [ri, q[0] + t - draw_clr]]);

    if (PART == "seat" || PART == "all") seat();
    if (PART == "plate" || PART == "all") plate_part();
    for (i = [0:n-1]) if (PART == str("disc_", i + 1) || PART == "all") disc(zs[i]);

    discs = [for (i = [0:n-1]) str("disc_", i + 1)];
    names = jn([for (d = discs) str("\"", d, "\"")]);
    bear = jn(concat(["[\"seat\",\"plate\"]", "[\"disc_1\",\"seat\"]"],
        [for (i = [1:n-1]) str("[\"disc_", i, "\",\"disc_", i + 1, "\"]")], [str("[\"disc_", n, "\",\"plate\"]")]));
    v_seat = PI * (r_out^2*floor_t + (r_out^2 - r_wall^2)*cup + r_pin^2*(pin_top - floor_t));
    v_plate = PI * (r_plate^2*plate + r_boss^2*(boss_h - plate) - ri^2*bore - ri^2*roof/3);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"seat\",\"plate\",", names, "],\"bear\":[", bear, "],",
        "\"moves\":[\"plate\",", names, "],\"stays\":[\"seat\"],\"clr\":", c, ",",
        "\"print\":{\"seat\":\"+z\",\"plate\":\"+z\"},\"bought\":[", names, "],",
        "\"analytic\":{\"seat\":", v_seat, ",\"plate\":", v_plate, "}}"));
    if (EMIT) echo("DERIVED", str("arrangement=", arr == 1 ? "parallel" : arr == 2 ? "2x2" : "series",
        " travel_x=", mult, " force_x=", n / mult, " cone_now=", h_now, " stack_travel=", travel,
        " stack_free=", z_free - floor_t, " stack_flat=", n*t, " plate_z=", plate_z,
        " plate_rim_below_cup=", floor_t + cup - plate_z - plate, " pin_r=", r_pin, " cup_bore_r=", r_wall,
        " plate_rim_r=", r_plate, " fit_per_face=", c, " land_gap_drawn=", draw_clr,
        " pin_engage_rest=", pin_top - z_free, " pin_engage_flat=", engage_max, " plate_bore=", bore,
        " boss_top_rest=", z_free + boss_h, " seat_h=", floor_t + cup, " seat_od=", 2*r_out,
        " h_over_t=", h / t, " force_modelled=0 fit_verified=0"));
}
belleville_stack(EMIT=true, FACETS=$fn);
