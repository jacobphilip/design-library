// A2-16 / A4-13 hooked scarf (gerades Hakenblatt): a halved scarf ending in a straight hook. mm. 2026-10-19.
// Beam along x, thickness z, profile constant in y. Half A keeps its lower half over the lap and ends in a hook
// rising into B's socket; half B is A turned 180° about y through the lap centre. B drops onto A along +z.
// Load: tension along x bears on the hook faces (A's hook inner face against B's lap end face, and the mirror),
// over hook_d - 2*CLR of height each; compression on the tip and tail faces; shear in the lap. Bending is not taken.
// From web/model.js: 20 square, half 70, lap 40, hook 8 long, bite 4 above/below mid, CLR on hook faces, tip and
// each lap floor (seam 2*CLR). Proportions follow STOCK; CLR does not scale. LIFT = STOCK is my choice. No library.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (the page's 0.20).
// CNC "1", one setup per half, from its lap face (A: top, B: bottom): three floors cut across the full width.
// Every cut runs out both sides in y, so there is no vertical inside corner and no dogbone; the floor-to-wall
// corners lie along y and a flat-end bit leaves them square. The socket must take the bit: HOOK >= BIT_D.
// GAP chisels only for a hand-cut version. DOGBONE is kept for the brief; it has no corner to relieve here.
// Print (PETG): each half on its side (+y, the -y face on the bed), so every layer holds the whole hook profile and
// the hook root is not a layer line. No bridge, no overhang. Watch the socket wall (STOCK/2 - HOOK_D) under 3 mm.
// The coupon proves the drop-on fit and that the halves will not draw apart along x, not a load rating.
STOCK = 20;          // mm square section of the beam (page 20; -D STOCK=88.9 is a 4x4)
LEN = 3.5*STOCK;     // mm each half, including its share of the lap (page 70)
LAP = 2*STOCK;       // mm overlap along x (page 40)
HOOK = 0.4*STOCK;    // mm female socket length along x; the male hook is HOOK - 2*CLR (page 8)
HOOK_D = 0.2*STOCK;  // mm hook bite above/below mid-thickness (page 4)
CLR = 0.20;          // mm per face on hook faces, hook tip and each lap floor, UNVERIFIED
LIFT = STOCK;        // mm half B lifted at POSE 1 (my choice: clears the hooks, 2*HOOK_D, with room)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // no vertical inside corners exist on this joint; kept for the CNC brief
PART = "all";        // half_a | half_b | all | none
POSE = 0;            // 0 = B seated on A, hooks engaged; 1 = B lifted LIFT straight up (the assembly drop reversed)

// Composition API: explicit arguments; every derived value is local.
function hooked_scarf_profile(stock, len, lap, hook, hook_d, clr) = let(
        t = stock, mid = t/2, m = len - lap, L = lap, k = hook, c = clr,
        h_top = mid + hook_d - c, lap_top = mid - c, sock_top = mid - hook_d)
    // Half A in XZ: tail, socket, lap, hook (tip gap c at both ends of the hook).
    [[-m, 0], [L - c, 0], [L - c, h_top], [L - k + c, h_top], [L - k + c, lap_top], [k, lap_top],
     [k, sock_top], [0, sock_top], [0, t], [-m, t]];

module hooked_scarf_half(stock=STOCK, len=LEN, lap=LAP, hook=HOOK, hook_d=HOOK_D, clr=CLR, b=false) {
    pts = hooked_scarf_profile(stock, len, lap, hook, hook_d, clr);
    q = b ? [for (p = pts) [lap - p[0], stock - p[1]]] : pts;   // B: A turned 180 deg about y at (lap/2, stock/2)
    translate([0, stock/2, 0]) rotate([90, 0, 0]) linear_extrude(stock) polygon(q);
}

module hooked_scarf(stock=STOCK, len=LEN, lap=LAP, hook=HOOK, hook_d=HOOK_D, clr=CLR, lift=LIFT, bit_d=BIT_D,
        dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    t = stock;  w = stock;  mid = t/2;  m = len - lap;  k = hook;  c = clr;
    h_top = mid + hook_d - c;  lap_top = mid - c;  sock_top = mid - hook_d;  male = k - 2*c;
    mid_lap = lap - 2*k;  bearing = hook_d - 2*c;
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(m >= 2, "no tail past the lap");
    assert(mid_lap >= 2, "the hooks meet: LAP under 2*HOOK + 2");
    assert(hook_d > 2*c && hook_d < mid, "hook bite must exceed 2*CLR and stay under mid-thickness");
    assert(min(sock_top, lap_top, male) >= 1.2, "a wall is under three 0.4 mm lines");
    assert(k >= bit_d, "the socket is narrower than the router bit");
    assert(lift > 2*hook_d - 2*c, "LIFT does not clear the hooks");

    if (PART == "half_a" || PART == "all") hooked_scarf_half(stock, len, lap, hook, hook_d, clr, false);
    if (PART == "half_b" || PART == "all") translate([0, 0, up]) hooked_scarf_half(stock, len, lap, hook, hook_d, clr, true);

    // Analytic volume of either half: the profile's area times the width.
    v_half = w*(m*t + k*sock_top + (mid_lap + c)*lap_top + male*h_top);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"half_a\",\"half_b\"],\"bear\":[[\"half_a\",\"half_b\"]],",
        "\"moves\":[\"half_b\"],\"stays\":[\"half_a\"],",
        "\"print\":{\"half_a\":\"+y\",\"half_b\":\"+y\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"half_a\":", v_half, ",\"half_b\":", v_half, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", t, " len=", len, " lap=", lap, " tail=", m, " hook_male=", male,
        " socket=", k, " hook_bite=", hook_d, " tension_bearing=", bearing, "x", w, " tip_gap=", c,
        " lap_seam=", 2*c, " socket_wall=", sock_top, " lap_cheek=", lap_top, " middle_lap=", mid_lap,
        " glue_area=", mid_lap*w + 2*(hook_d - c)*w, " overall=", 2*len - lap, " lift=", up, " of ", lift,
        " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", t, "}"));
}
hooked_scarf(EMIT=true);
