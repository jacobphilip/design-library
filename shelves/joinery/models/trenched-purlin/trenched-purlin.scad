// A6-09 trenched-purlin crossing: a continuous, unnotched purlin let into an open trench across a principal. mm. 2026-10-19.
// Roof frame: principal along x (up the slope), its back the roof plane, +z the roof normal; purlin along y.
// Load: the purlin's reaction bears on the trench floor; the downslope share (RISE/12 pitch) on the lower trench
// wall. Only the principal is cut (not a reciprocal cog, A6-15). Lift is free: uplift needs a separate fixing.
// From web/model.js: principal section 20 x 20, 4 sections long; purlin 0.6 x 0.35 of the section, 4 sections long,
// top flush with the principal's back; trench 0.35 deep plus CLR on floor and both walls; pitch 9.47/12.
// The pitch tilts the whole joint and changes no cut, so it only sets the load split in DERIVED.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. LIFT = LEN/2 is the page's explode distance.
// CNC "1", one setup: principal back up, one through trench across its width. The trench has no vertical inside
// corner (its walls run out both side faces; the floor edges are horizontal), so DOGBONE has nothing to relieve.
// The purlin is plain stock cut to length.
// Print (PETG): principal on a side face (+y), so the trench is a vertical slot with no bridge; watch the
// remaining section under the trench for layer splitting. Purlin on its broad face (+z), no overhang.
// The coupon proves the drop-in fit and the downslope stop, not a load rating.
STOCK = 20;          // mm square section of the principal (page 20; -D STOCK=88.9 is a 4x4)
LEN = 4*STOCK;       // mm principal length along x (page 4 sections)
PURLIN_L = 4*STOCK;  // mm purlin length along y (page 4 sections)
PURLIN_W = 0.6*STOCK;  // mm purlin width along the principal, x (page 0.6)
PURLIN_H = 0.35*STOCK; // mm purlin depth, roof normal z (page 0.35)
TRENCH = 0.35*STOCK; // mm purlin let into the principal below its back, before CLR (page 0.35)
RISE = 9.47;         // in per 12 roof pitch (page); sets the load split only
CLR = 0.20;          // mm per face on trench floor and both walls, UNVERIFIED
LIFT = LEN/2;        // mm purlin lift along the roof normal at POSE 1 (page explode)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // no vertical inside corner in this joint: true and false cut the same trench
PART = "all";        // principal | purlin | all | none
POSE = 0;            // 0 = purlin seated in the trench, 1 = lifted LIFT out along the roof normal
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module trenched_purlin(stock=STOCK, len=LEN, purlin_l=PURLIN_L, purlin_w=PURLIN_W, purlin_h=PURLIN_H,
        trench=TRENCH, rise=RISE, clr=CLR, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  half = s/2;
    m = purlin_w/2 + clr;              // trench walls, x
    floor_z = s - trench - clr;        // trench floor
    rem = floor_z;                     // principal left under the trench
    z0 = s - trench;                   // purlin underside
    z1 = z0 + purlin_h;                // purlin top
    end = len/2 - m;                   // principal past each trench wall
    a = atan(rise/12);
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(trench > 0 && trench < s, "the trench must leave wood");
    assert(rem >= 1.2, "remaining principal under three 0.4 mm lines");
    assert(end >= 2, "no principal past the trench");
    assert(purlin_h >= trench, "purlin sits below the principal's back");
    assert(lift > trench + clr, "LIFT does not clear the trench");

    module principal() difference() {
        translate([-len/2, -half, 0]) cube([len, s, s]);
        translate([-m, -half - EPS, floor_z]) cube([2*m, s + 2*EPS, trench + clr + EPS]);
    }
    module purlin() translate([0, 0, up])
        translate([-purlin_w/2, -purlin_l/2, z0]) cube([purlin_w, purlin_l, purlin_h]);
    if (PART == "principal" || PART == "all") principal();
    if (PART == "purlin" || PART == "all") purlin();

    v_principal = len*s*s - 2*m*s*(trench + clr);
    v_purlin = purlin_w*purlin_l*purlin_h;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"principal\",\"purlin\"],\"bear\":[[\"purlin\",\"principal\"]],",
        "\"moves\":[\"purlin\"],\"stays\":[\"principal\"],",
        "\"print\":{\"principal\":\"+y\",\"purlin\":\"+z\"},\"bought\":[],\"clr\":", clr,
        ",\"analytic\":{\"principal\":", v_principal, ",\"purlin\":", v_purlin, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " len=", len, " purlin=", purlin_w, "x", purlin_h, "x", purlin_l,
        " trench=", 2*m, "x", trench + clr, " remaining=", rem, " engagement=", trench,
        " purlin_above_back=", z1 - s, " end=", end, " pitch_deg=", a, " downslope_share=", sin(a),
        " lift=", up, " of ", lift, " dogbone_corners=0 fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
trenched_purlin(EMIT=true);
