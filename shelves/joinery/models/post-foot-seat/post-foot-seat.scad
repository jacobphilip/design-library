// A6-13 king-post / queen-post foot seat, the pegged (retained) version: tie, post, peg. mm. 2026-10-20.
// Tie along x, its top face housed full width (y) for the post's foot, a mortise below; the post's deep tenon
// drops in and a square peg runs along y through the tie's cheeks and the tenon. Load: the post HANGS the tie;
// uplift on the tie goes through the bore faces into the peg in double shear and up the post. The seat (shoulder
// on the housing floor, at 0) only locates, and bears only where a post is pushed down. No library.
// From web/model.js (retain=1): tie 4.5x1x2 sections, post 2 above the seat, housing 0.15, tenon 0.4x0.7 and
// 1.0 deep, peg 0.2 square at 45 % of the tenon depth, 0.2 proud each face. The page draws no drawbore: none here.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED; the shoulder sits on the seat at 0 as the page has it.
// CNC "2". Tie: setup 1 top face up, housing (a through dado, no inside corner) and mortise (4 dogbones);
// setup 2 on its side face, the peg bore through both cheeks. Post: setup 1 end held upright, the shoulders
// round the tenon (outside corners only); setup 2 on its face, the bore through the tenon. A bore narrower than
// BIT_D (4.4 mm at STOCK 20) is not routed and gets no dogbone: a chisel squares it in wood (my choice).
// POSE: 0 assembled; 0 to 0.5 the peg withdraws -y, 0.5 to 1 the freed post lifts +z (the page's explode).
// Print (PETG): tie on its bottom (+z), mortise up; post on its top end (-z), tenon up; peg flat (+z). Watch the
// tie's 2.8 mm cheek walls and the 1.8 mm tenon walls beside its bore. The tie's bore gets a 45 deg roof to print
// (ROOF; uplift bears on its floor, never the roof; false: square, as in wood). A coupon of the fit, not a rating.
STOCK = 20;          // mm post section and tie width (page 20; -D STOCK=88.9 is a 4x4, 139.7 a 6x6, too big to print)
TIE_L = 4.5*STOCK;   // mm tie length along x (page 4.5 sections)
TIE_H = 2*STOCK;     // mm tie depth, z (page 2)
POST_H = 2*STOCK;    // mm post above the seat (page 2)
HOUSE = 0.15*STOCK;  // mm housing (seat) depth below the tie's top face (page 0.15)
TENON_X = 0.4*STOCK; // mm tenon along the tie (page 0.4)
TENON_Y = 0.7*STOCK; // mm tenon across the tie (page 0.7)
TENON_L = 1.0*STOCK; // mm tenon below the shoulder (page 1.0 for the pegged tenon)
PEG = 0.2*STOCK;     // mm square peg side (page 0.2)
PEG_AT = 0.45;       // peg axis below the shoulder as a fraction of TENON_L (page 45 %)
PEG_PROUD = 0.2*STOCK; // mm peg left proud of each tie face (page 0.2)
CLR = 0.20;          // mm clearance per face: housing walls, mortise, bores, UNVERIFIED
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone the mortise (and any bore the bit fits); false: square, hand-cut
ROOF = true;         // true: the tie's peg bore has a 45 deg pointed roof for printing; false: square, the wood bore
PART = "all";        // tie | post | peg | all | none
POSE = 0;            // 0 = assembled and pegged, 0.5 = peg out, 1 = post lifted clear
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module post_foot_seat(stock=STOCK, tie_l=TIE_L, tie_h=TIE_H, post_h=POST_H, house=HOUSE, tenon_x=TENON_X,
        tenon_y=TENON_Y, tenon_l=TENON_L, peg=PEG, peg_at=PEG_AT, peg_proud=PEG_PROUD, clr=CLR,
        bit_d=BIT_D, dogbone=DOGBONE, roof=ROOF, PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  w = stock;  c = clr;
    zhf = tie_h - house;               // housing floor = the post's shoulder
    zmf = zhf - tenon_l - c;           // mortise floor
    hx = s/2 + c;                      // housing walls, x
    mx = tenon_x/2 + c;  my = tenon_y/2 + c;   // mortise walls
    b = peg + 2*c;                     // square bore side
    zp = zhf - peg_at*tenon_l;         // peg axis
    peg_len = w + 2*peg_proud;
    cheek = w/2 - my;                  // tie wall beside the mortise, y
    tenon_wall = (tenon_x - b)/2;      // tenon wall beside its bore, x
    relish = tenon_l - peg_at*tenon_l - b/2;   // tenon below its bore
    lift = tenon_l + house + 0.8*s;    // page explode: post
    pull = w + 2*peg_proud + s;        // page explode: peg
    r = bit_d/2;  k = (r - 0.05)/sqrt(2);  // dogbone centre: in the cut, on the bisector, edge 0.05 past the corner
    dog_m = dogbone;                   // mortise: the bit fits (asserted)
    dog_b = dogbone && bit_d < b;      // bore: only where the bit fits in it
    t_peg = min(2*POSE, 1);  t_post = max(2*POSE - 1, 0);
    assert(POSE >= 0 && POSE <= 1);
    assert(min(cheek, tenon_wall, (s - tenon_x)/2, (s - tenon_y)/2) >= 1.2, "a wall or shoulder is under three 0.4 mm lines");
    assert(zmf >= 1.2 && house > 0, "no wood under the mortise, or no seat");
    assert(zp + b/2 + (dog_b ? r - k : 0) < zhf, "peg bore reaches the shoulder");
    assert(!roof || zp + b < zhf, "the bore's roof reaches the housing floor");
    assert(relish >= peg, "tenon has less than one peg of wood below its bore");
    assert(!dog_m || bit_d < min(2*mx, 2*my), "the bit does not fit the mortise");
    assert(!dog_m || w/2 - (my - k + r) >= 1.2, "mortise dogbones leave a cheek under three 0.4 mm lines");

    // Four dogbones at the inside corners of a rectangle [-ax,ax] x [-ay,ay] in the cutting plane.
    module dogs(ax, ay) for (sx = [-1, 1], sy = [-1, 1]) translate([sx*(ax - k), sy*(ay - k)]) circle(r=r);
    module bore(peak=false) {          // the square peg bore along y, full width; peak: with a 45 deg roof
        if (peak) multmatrix([[1, 0, 0, 0], [0, 0, -1, w/2 + 1], [0, 1, 0, 0], [0, 0, 0, 1]]) linear_extrude(w + 2)
            polygon([[-b/2, zp - b/2], [b/2, zp - b/2], [b/2, zp + b/2], [0, zp + b], [-b/2, zp + b/2]]);
        else translate([-b/2, -w/2 - 1, zp - b/2]) cube([b, w + 2, b]);
        if (dog_b) translate([0, w/2 + 1, zp]) rotate([90, 0, 0]) linear_extrude(w + 2) dogs(b/2, b/2);
    }
    module tie() difference() {
        translate([-tie_l/2, -w/2, 0]) cube([tie_l, w, tie_h]);
        translate([-hx, -w/2 - 1, zhf]) cube([2*hx, w + 2, house + 1]);
        translate([-mx, -my, zmf]) cube([2*mx, 2*my, zhf - zmf + EPS]);
        if (dog_m) translate([0, 0, zmf]) linear_extrude(zhf - zmf + EPS) dogs(mx, my);
        bore(roof);
    }
    module post() translate([0, 0, lift*t_post]) difference() {
        union() {
            translate([-s/2, -s/2, zhf]) cube([s, s, post_h]);
            translate([-tenon_x/2, -tenon_y/2, zhf - tenon_l]) cube([tenon_x, tenon_y, tenon_l + EPS]);
        }
        bore();
    }
    module pegp() translate([0, -pull*t_peg, 0])
        translate([-peg/2, -peg_len/2, zp - peg/2]) cube([peg, peg_len, peg]);

    if (PART == "tie" || PART == "all") tie();
    if (PART == "post" || PART == "all") post();
    if (PART == "peg" || PART == "all") pegp();

    // Analytic volumes: stock less its cuts; each dogbone adds about r^2*(pi/2 - 1) of area.
    seg = r*r*(PI/2 - 1);
    v_tie = tie_l*w*tie_h - 2*hx*w*house - 2*mx*2*my*(zhf - zmf) - (dog_m ? 4*seg*(zhf - zmf) : 0)
        - (b*b + (roof ? b*b/4 : 0) + (dog_b ? 4*seg : 0))*2*cheek;
    v_post = s*s*post_h + tenon_x*tenon_y*tenon_l - (b*b + (dog_b ? 4*seg : 0))*tenon_y;
    v_peg = peg*peg*peg_len;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"tie\",\"post\",\"peg\"],",
        "\"bear\":[[\"post\",\"tie\"],[\"peg\",\"tie\"],[\"peg\",\"post\"]],",
        "\"moves\":[\"peg\",\"post\"],\"stays\":[\"tie\"],",
        "\"print\":{\"tie\":\"+z\",\"post\":\"-z\",\"peg\":\"+z\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"tie\":", v_tie, ",\"post\":", v_post, ",\"peg\":", v_peg, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " tie=", tie_l, "x", w, "x", tie_h, " seat_depth=", house,
        " housing_x=", 2*hx, " tenon=", tenon_x, "x", tenon_y, "x", tenon_l, " mortise=", 2*mx, "x", 2*my, "x",
        zhf - zmf, " cheek=", cheek, " tenon_wall=", tenon_wall, " peg=", peg, " bore=", b, " peg_len=", peg_len,
        " peg_z=", zp, " relish=", relish, " shear_planes=2 peg_pull=", pull*t_peg, " of ", pull,
        " post_lift=", lift*t_post, " of ", lift, " dogbone_corners=", (dog_m ? 4 : 0) + (dog_b ? 12 : 0),
        " bore_routed=", dog_b ? 1 : 0, " tie_bore_roof=", roof ? 1 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
post_foot_seat(EMIT=true);
