// A2-19 coped / scribed inside corner of a quarter-round cove moulding. mm. 2026-10-19.
// Frame: walls are the planes x=0 and y=0, floor z=0. The through moulding runs along +y on the x=0 wall;
// the coped moulding runs along +x on the y=0 wall and butts the through piece's room face (x=STOCK).
// Load: none structural (trim). The coped end's flat face bears on the through piece's room face, and its
// nose seats in the cove with CLR all round, so the corner reads closed. Insertion -x (web/model.js).
// The nose is the TRUE cope: the coped piece's own profile extended into the cove, cut by a cylinder of
// r-CLR, so under its own cove it feathers out as a sawn cope does. CHOSEN, not from the page: the page
// keeps the nose to the back (t-r); here it runs on until its root is FEATHER thick, then stops.
// Proportions are web/model.js's (20 x 20, cove r 12, 70 mm legs) as fractions of STOCK. No library.
// CNC "hand": one setup runs the cove along each length (core-box bit); the cope across the coped piece's
// end grain is a coping-saw cut, filed to the line. No inside vertical corner, so DOGBONE cuts nothing.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (end face and cove). A print does not shrink, so
// this coupon shows the nest, not why a cope beats a mitre.
// Print (PETG): each on its wall face, so every section is a prism and the cove is a valley, no bridge:
// through +x (x=0 face down), coped +y (y=0 face down, nose on the bed). Watch elephant foot at the nose;
// its feathered edges come out ragged at two lines, as a sawn cope does.
STOCK = 20;          // mm moulding section, width off the wall = height; the page's coupon
COVE_R = 0.6*STOCK;  // mm quarter-round cove radius, in the room-side top corner
LEN_A = 3.5*STOCK;   // mm through moulding along y, corner included
LEN_B = 3.5*STOCK;   // mm coped moulding along x, from the wall x=0
FEATHER = 0.8;       // mm nose root thickness below which the nose stops (chosen: two 0.4 mm lines)
CLR = 0.20;          // mm clearance per face, UNVERIFIED; never scales with STOCK
TRAVEL = 1.8*STOCK;  // mm coped piece withdrawn +x at POSE 1 (the page's explode, 36)
BIT_D = 6.35;        // mm router bit; the cove is a profile run, the cope is sawn
DOGBONE = true;      // no pocket, mortise, slot or notch, so this changes no cut
FN = 64;             // segments per full circle on the cove and nose arcs
PART = "all";        // through | coped | all | none
POSE = 0;            // 0 = assembled, nose seated; 1 = coped piece slid out +x by TRAVEL
EPS = 0.01;          // mm cut overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
function coped_moulding_profile(t, h, r, fn=FN) =      // section: (off the wall, up), cove at (t, h)
    concat([[0, 0], [t, 0], [t, h - r]],
           [for (i = [1:fn/4 - 1]) let(a = -90 - i*360/fn) [t + r*cos(a), h + r*sin(a)]],
           [[t - r, h], [0, h]]);

function coped_moulding_sum(v, i=0) = i >= len(v) ? 0 : v[i] + coped_moulding_sum(v, i + 1);

module coped_moulding(stock=STOCK, cove_r=COVE_R, len_a=LEN_A, len_b=LEN_B, feather=FEATHER, clr=CLR,
        travel=TRAVEL, bit_d=BIT_D, dogbone=DOGBONE, fn=FN, PART=PART, POSE=POSE, EMIT=false) {
    t = stock;  h = stock;  r = cove_r;
    nose = r - clr;                                  // nose radius
    back = t - r;                                    // full-height back, where the page's nose lives
    v_min = sqrt(max(0, r*r - (nose - feather)^2));  // distance from the room face where the root = feather
    run = t - v_min;                                 // nose length along y, from the wall
    x_end = t + clr;                                 // coped end face
    pull = travel*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(back >= 3, "back of the moulding under 3 mm: a horn that snaps");
    assert(nose - feather > 0 && run > back, "FEATHER leaves no nose past the back");
    assert(len_a >= t + 10 && len_b >= x_end + 10, "a leg is too short to hold");
    assert(travel > r + clr, "TRAVEL does not clear the nose out of the cove");
    prof = coped_moulding_profile(t, h, r, fn);

    module along_y(len) translate([0, len, 0]) rotate([90, 0, 0]) linear_extrude(len) children();
    module along_x(x0, len) translate([x0, 0, 0]) multmatrix([[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0]])
        linear_extrude(len) children();

    module through() along_y(len_a) polygon(prof);
    module coped() translate([pull, 0, 0]) union() {
        along_x(x_end, len_b - x_end) polygon(prof);
        // The cope: own profile, carried back into the cove, inside a quarter cylinder of r-CLR about the
        // cove's axis (x=t, z=h), with a CLR-long neck to the end face. Stops where its root is FEATHER.
        intersection() {
            along_x(t - r - 1, r + clr + 2) polygon(prof);
            along_y(run) polygon(concat([[x_end + 1, h + 1], [t - nose, h + 1]],
                [for (i = [0:fn/4]) let(a = 180 + i*360/fn) [t + nose*cos(a), h + nose*sin(a)]],
                [[x_end + 1, h - nose]]));
        }
    }
    if (PART == "through" || PART == "all") through();
    if (PART == "coped" || PART == "all") coped();

    // Analytic volume of the through piece: its section (polygonal cove) times its length.
    area = function(p) 0.5*abs(coped_moulding_sum([for (i = [0:len(p) - 1]) let(q = p[(i + 1) % len(p)])
        p[i][0]*q[1] - q[0]*p[i][1]]));
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"through\",\"coped\"],\"bear\":[[\"through\",\"coped\"]],",
        "\"moves\":[\"coped\"],\"stays\":[\"through\"],\"print\":{\"through\":\"+x\",\"coped\":\"+y\"},",
        "\"bought\":[],\"clr\":", clr, ",\"analytic\":{\"through\":", area(prof)*len_a, "}}"));
    if (EMIT) echo("DERIVED", str("section=", t, "x", h, " cove_r=", r, " nose_r=", nose, " back=", back,
        " nose_run=", run, " feather=", feather, " end_gap=", clr, " cove_gap=", clr, " pull=", pull,
        " travel=", travel, " clear_at_pose=", (r + clr)/travel, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 1, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
coped_moulding(EMIT=true);
