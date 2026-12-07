// A6-37 laminated arch rib and radiating prince post (HABS NY-3254 sheets 8-9, via web/model.js). mm. 2026-10-21.
// Frame (page): x along the tie, z up, y across; arch centre at the origin, post axis u tilted ANG from plumb.
// LOAD -u down the post: lam_1's soffit bears on the post's shoulders (CLR at the corners). Tenon and pegs only
// locate the head; the tie takes the thrust, its housings stop the post along it, the bolts clamp tie and rafter.
// MEASURED: nothing. Sizes are the page's at SCALE mm/in; radius 100 and the post's length shortened as the page does.
// CHOSEN: bolts are M3 (3/4 in scales to 1.9 mm): ISO 4762 M3x40 (check stock) and M3x20, ISO 4032 nuts, no
// washers. ROOF: a 43.6 deg gable over the +y side of each lamination mortise so the print has no open-ended
// bridge; it leaves 3.2 mm of the +y peg bore in lams 1-3. ROOF=false is the router's flat end. CLR 0.20 UNVERIFIED.
// CNC "2", BIT_D 3.175: a 1/4 in bit's dogbones would eat every flat of the 7.9 x 10.4 mortise's short walls.
// Set-up 1, each part on its side: profiles, housings (through dados), bores drilled. The post's two shoulder-tenon
// corners are chiselled square: the bit's r 1.59 fillet would hold the shoulders ~0.3 off lam_1, and a bone would
// leave 0.26 of each 2.5 mm shoulder. Set-up 2: each lamination fixtured u vertical, mortise plunged, dogboned.
// Assembly: ties, post down between them along u, tie bolt, lams 1-4 down over the tenon along u, pegs (+y),
// rafter on the post's -y side, its bolt. POSE 0 assembled; to 1 the page's explode in four stages of 0.25:
// pegs and bolts out, rafter -y, arch out along u, post out along u. The ties stay.
// Print (PETG): lams, post, rafter and south tie +y, north tie -y (every bore stands); pegs lying down, +z.
SCALE = 2.5;          // mm per inch; every member section follows it (-D SCALE=25.4 is full size)
ANG = 12;             // deg the post radiates from plumb (page default)
R0 = 40*SCALE;        // mm soffit radius of the arch (page 100 mm; the sheet's arch is far larger)
LAM = 2.5*SCALE;      // mm lamination thickness, radial (2-1/2 in)
AW = 10*SCALE;        // mm arch width, y (10 in)
PP_T = 4*SCALE;       // mm prince post thickness, y (4 in)
PP_W = 5*SCALE;       // mm prince post width in the arch plane (5 in)
TEN_F = 0.6;          // tenon width as a fraction of PP_W (page)
TIE_W = 6*SCALE;      // mm each tie half's width, y (6 in)
TIE_H = 12*SCALE;     // mm tie depth, z (12 in)
TIE_GAP = 2*SCALE;    // mm between the tie halves (2 in); each is housed to PP_T/2 + CLR for the post
STUB = 12;            // mm post between tie top and shoulder (page)
SPAN = 20;            // deg half-arc of the coupon's laminations (page)
CR_T = 2.5*SCALE;     // mm ceiling rafter thickness, y (2-1/2 in)
CR_D = 10*SCALE;      // mm ceiling rafter depth, radial (10 in)
PEG = 0.75*SCALE;     // mm peg diameter (3/4 in)
PROUD = 1.4;          // mm peg proud of each arch face (page)
BOLT = 3;             // mm bolt nominal, M3 (chosen)
TIE_BOLT_L = 40;      // mm tie bolt length under the head, M3x40
CR_BOLT_L = 20;       // mm rafter bolt length under the head, M3x20
HEAD_D = 5.5;         // mm socket head diameter, ISO 4762 M3
HEAD_K = 3;           // mm socket head height, ISO 4762 M3
NUT_S = 5.5;          // mm nut across flats, ISO 4032 M3
NUT_M = 2.4;          // mm nut height, ISO 4032 M3
DRAW_CLR = 0.05;      // mm a bought envelope is drawn under nominal where it seats face on face
CLR = 0.20;           // mm per face: shoulders, mortises, housings, laminations, bores. UNVERIFIED; never scales
BIT_D = 3.175;        // mm router bit, 1/8 in (see header); never scales
DOGBONE = true;       // false: square-cornered hand-cut mortises
ROOF = true;          // print-only gable over each mortise's +y end; false is the router's flat end
PART = "all";         // lam_1..lam_4 | post | tie_s | tie_n | rafter | peg_1..peg_3 | tie_bolt | tie_nut |
                      // rafter_bolt | rafter_nut | all | none
POSE = 0;             // 0 = assembled; 1 = exploded (four stages, see header)
FACETS = 24;          // count, round bores, pegs and bolts
EPS = 0.01;           // mm cutter overshoot

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module laminated_arch_prince_post(scale=SCALE, ang=ANG, r0=R0, lam=LAM, aw=AW, pp_t=PP_T, pp_w=PP_W, ten_f=TEN_F,
        tie_w=TIE_W, tie_h=TIE_H, tie_gap=TIE_GAP, stub=STUB, span=SPAN, cr_t=CR_T, cr_d=CR_D, peg=PEG, proud=PROUD,
        bolt=BOLT, tie_bolt_l=TIE_BOLT_L, cr_bolt_l=CR_BOLT_L, head_d=HEAD_D, head_k=HEAD_K, nut_s=NUT_S,
        nut_m=NUT_M, draw_clr=DRAW_CLR, clr=CLR, bit_d=BIT_D, dogbone=DOGBONE, roof=ROOF,
        PART=PART, POSE=POSE, facets=FACETS, EMIT=false) {
    c = clr;  co = cos(ang);  si = sin(ang);
    ten_w = pp_w*ten_f;
    lams = [for (i = [0:3]) [r0 + i*(lam + c), r0 + i*(lam + c) + lam]];
    s_sh = sqrt((r0 - c)^2 - (pp_w/2)^2);            // shoulder: its corners CLR inside the soffit
    r3 = lams[3][0];
    s_tip = sqrt((r3 - c)^2 - (ten_w/2)^2);           // tenon end: its corners CLR under lam_4
    z_sh = s_sh*co - (pp_w/2)*si;
    z1 = z_sh - stub;  z0 = z1 - tie_h;  hh = pp_w/2 + c;
    xs = [for (t = [hh, -hh], z = [z0, z1]) let(s = (z + t*si)/co) s*si + t*co];
    x_a = min(xs) - 12;  x_b = max(xs) + 12;          // tie ends, 12 past the housing (page)
    a0 = ang - span;  a1 = ang + span;
    rs = min(span, 9);  ac0 = ang - rs;  ac1 = ang + rs;
    a_near = (ac0 <= 0 && ac1 >= 0) ? 0 : (abs(ac0) < abs(ac1) ? ac0 : ac1);
    r_out = (z0 - 2.5)/cos(a_near);  r_in = r_out - cr_d;  s_foot = r_in;
    peg_s = [for (i = [0:2]) (lams[i][0] + lams[i][1])/2];
    z_b = (z0 + z1)/2;  s_b = z_b/co;  s_c = (r_in + r_out)/2;
    y_out = tie_gap/2 + tie_w;  y_m = pp_t/2 + c;     // tie outer face; mortise and housing floor
    y_r1 = -y_m;  y_r0 = y_r1 - cr_t;                 // ceiling rafter faces
    rp = peg/2;  rpb = rp + c;  rb = bolt/2 + c;
    peg_l = aw + 2*proud;
    r = bit_d/2;  db = (r - 0.05)/sqrt(2);
    rise = 1.05*(ten_w/2 + c);                        // gable rise: roof faces 43.6 deg from vertical
    shoulder = (pp_w - ten_w)/2;
    // Bolts: head seats DRAW_CLR off its face, the nut DRAW_CLR off the other.
    tb_head = -y_out - draw_clr;  tb_tip = tb_head + tie_bolt_l;  tb_nut = y_out + draw_clr;
    rb_head = y_r0 - draw_clr;  rb_tip = rb_head + cr_bolt_l;  rb_nut = pp_t/2 + draw_clr;
    // Explode travels: each part clears what is still assembled.
    peg_ex = peg_l + 10;  nut_ex = 8;  tb_ex = tie_bolt_l + head_k + 5;  cr_ex = cr_t + 14;
    rb_ex = (rb_tip - y_r0) + cr_ex + 4;
    z_low = s_foot*co - (pp_w/2)*si;
    post_ex = (z1 + 2 - z_low)/co + 4;  arch_ex = post_ex + (s_tip - s_sh) + 8;
    st = function(i) min(1, max(0, POSE*4 - i));
    u = [si, 0, co];
    n_seg = function(deg) 2*ceil(max(4, deg/1.25)/2) + 1;   // odd: no vertex on the post axis (gate 1)

    assert(POSE >= 0 && POSE <= 1);
    assert(shoulder >= 2, "post shoulders under 2 mm");
    assert(s_tip > lams[2][0] + 2, "tenon does not reach into the third lamination");
    assert(peg_s[2] + rpb + 1.2 < s_tip, "under three lines of tenon past the last peg bore");
    assert(lam/2 - rpb >= 1.2, "lamination wall beside a peg bore under three lines");
    assert(r_in > 8 && x_b > x_a, "ceiling rafter or tie collapsed");
    assert(tb_nut + nut_m <= tb_tip && rb_nut + nut_m <= rb_tip, "a bolt is too short for its grip and nut");
    assert(2*r <= ten_w + 2*c && 2*r <= pp_t + 2*c, "bit wider than the mortise");
    assert(ten_w + 2*c - 2*r*sqrt(2) >= 1.5, "dogbones leave under 1.5 mm of a mortise wall flat");
    assert(y_m + rise + 1 < aw/2, "mortise roof breaks through the arch face");
    assert(z_b + 3.2 < z1 && s_c*co + nut_s/sqrt(3) < z0, "a bolt or nut leaves its member");

    // An x-z profile (2D x, z) extruded over y0..y1.
    module xz(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(height=y1 - y0) children();
    // The post frame: local x = t (in plane, across the post), y = y, z = s (along u).
    module in_post() rotate([0, ang, 0]) children();
    // An annular sector, inner chords tangent to ri (they never cut inside it), outer vertices on ro.
    module sector(ri, ro, b0, b1) {
        n = n_seg(b1 - b0);  h = (b1 - b0)/n/2;  rc = ri/cos(h);
        polygon(concat([for (i = [0:n]) let(t = b0 + (b1 - b0)*i/n) [ro*sin(t), ro*cos(t)]],
                       [for (i = [n:-1:0]) let(t = b0 + (b1 - b0)*i/n) [rc*sin(t), rc*cos(t)]]));
    }
    // A round bore or pin along +y at (x, z).
    // Turned half a facet so no edge lies at t = 0, where the mortise roof's ridge runs (gate 1).
    module along_y(x, z, y0, len, rad) translate([x, y0, z]) rotate([-90, 0, 0]) rotate([0, 0, 180/facets])
        cylinder(h=len, r=rad, $fn=facets);
    // The lamination mortise in the (t, y) plane: CLR round the tenon, dogbones centred in the cut-away,
    // and for the print a gable over the +y end and teardrop dogbones, so nothing hangs past 45 deg.
    module mortise_2d() {
        w = ten_w/2 + c;
        translate([-w, -y_m]) square([2*w, 2*y_m]);
        if (roof) polygon([[-w, y_m - EPS], [w, y_m - EPS], [0, y_m + rise]]);
        if (dogbone) for (a = [-1, 1], b = [-1, 1]) let(p = [a*(w - db), b*(y_m - db)])
            if (roof) hull() { translate(p) circle(r=r, $fn=facets); translate(p + [0, 1.5*r]) square(0.01, center=true); }
            else translate(p) circle(r=r, $fn=facets);
    }
    module lamination(i) difference() {
        xz(-aw/2, aw/2) sector(lams[i][0], lams[i][1], a0, a1);
        if (i < 3) {
            in_post() translate([0, 0, s_sh - 2]) linear_extrude(height=s_tip - s_sh + 4) mortise_2d();
            in_post() along_y(0, peg_s[i], -aw/2 - 1, aw + 2, rpb);
        }
    }
    module post() in_post() difference() {
        union() {
            translate([-pp_w/2, -pp_t/2, s_foot]) cube([pp_w, pp_t, s_sh - s_foot]);
            translate([-ten_w/2, -pp_t/2, s_sh - 0.4]) cube([ten_w, pp_t, s_tip - s_sh + 0.4]);
        }
        for (s = peg_s) along_y(0, s, -pp_t/2 - 1, pp_t + 2, rpb);
        for (s = [s_b, s_c]) along_y(0, s, -pp_t/2 - 1, pp_t + 2, rb);
    }
    // A tie half: sg -1 south (y < 0), +1 north. Housed CLR off the post's face and edges.
    module tie(sg) difference() {
        translate([x_a, sg < 0 ? -y_out : tie_gap/2, z0]) cube([x_b - x_a, tie_w, tie_h]);
        in_post() translate([-hh, sg < 0 ? -y_m : tie_gap/2 - 1, s_foot - 30])
            cube([2*hh, y_m - tie_gap/2 + 1, r0 + 70 - s_foot]);
        along_y(s_b*si, z_b, -y_out - 1, 2*y_out + 2, rb);
    }
    module rafter() difference() {
        xz(y_r0, y_r1) sector(r_in, r_out, ac0, ac1);
        along_y(s_c*si, s_c*co, y_r0 - 1, cr_t + 2, rb);
    }
    // Bought envelopes: shank at nominal in a CLR bore; head and nut seat DRAW_CLR off their faces.
    module boltp(x, z, y_head, len) {
        along_y(x, z, y_head, len, bolt/2);
        along_y(x, z, y_head - head_k, head_k + 0.01, head_d/2 - draw_clr);
    }
    module nutp(x, z, y0) translate([x, y0, z]) rotate([-90, 0, 0]) difference() {
        rotate([0, 0, 30]) cylinder(h=nut_m, r=(nut_s - 2*draw_clr)/sqrt(3), $fn=6);
        translate([0, 0, -1]) rotate([0, 0, 180/facets]) cylinder(h=nut_m + 2, r=bolt/2 + draw_clr, $fn=facets);
    }

    for (i = [0:3]) if (PART == str("lam_", i + 1) || PART == "all")
        translate(u*arch_ex*st(2)) lamination(i);
    if (PART == "post" || PART == "all") translate(u*post_ex*st(3)) post();
    if (PART == "tie_s" || PART == "all") tie(-1);
    if (PART == "tie_n" || PART == "all") tie(1);
    if (PART == "rafter" || PART == "all") translate([0, -cr_ex*st(1), 0]) rafter();
    for (i = [0:2]) if (PART == str("peg_", i + 1) || PART == "all")
        translate([0, -peg_ex*st(0), 0]) in_post() along_y(0, peg_s[i], -peg_l/2, peg_l, rp);
    if (PART == "tie_bolt" || PART == "all")
        translate([0, -tb_ex*st(0), 0]) boltp(s_b*si, z_b, tb_head, tie_bolt_l);
    if (PART == "tie_nut" || PART == "all") translate([0, nut_ex*st(0), 0]) nutp(s_b*si, z_b, tb_nut);
    if (PART == "rafter_bolt" || PART == "all")
        translate([0, -rb_ex*st(0), 0]) boltp(s_c*si, s_c*co, rb_head, cr_bolt_l);
    if (PART == "rafter_nut" || PART == "all") translate([0, nut_ex*st(0), 0]) nutp(s_c*si, s_c*co, rb_nut);

    w0 = "[[0,0.25],[0.25,1]]";
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"lam_1\",\"lam_2\",\"lam_3\",\"lam_4\",\"post\",\"tie_s\",\"tie_n\",",
        "\"rafter\",\"peg_1\",\"peg_2\",\"peg_3\",\"tie_bolt\",\"tie_nut\",\"rafter_bolt\",\"rafter_nut\"],",
        "\"bear\":[[\"post\",\"lam_1\"],[\"lam_1\",\"lam_2\"],[\"lam_2\",\"lam_3\"],[\"lam_3\",\"lam_4\"],",
        "[\"post\",\"tie_s\"],[\"post\",\"tie_n\"],[\"post\",\"rafter\"],",
        "[\"peg_1\",\"lam_1\"],[\"peg_2\",\"lam_2\"],[\"peg_3\",\"lam_3\"],[\"peg_1\",\"post\"],[\"peg_2\",\"post\"],[\"peg_3\",\"post\"],",
        "[\"tie_bolt\",\"tie_s\"],[\"tie_nut\",\"tie_n\"],[\"rafter_bolt\",\"rafter\"],[\"rafter_nut\",\"post\"]],",
        "\"moves\":[\"lam_1\",\"lam_2\",\"lam_3\",\"lam_4\",\"post\",\"rafter\",\"peg_1\",\"peg_2\",\"peg_3\",",
        "\"tie_bolt\",\"tie_nut\",\"rafter_bolt\",\"rafter_nut\"],",
        "\"stays\":[\"tie_s\",\"tie_n\",\"lam_1\",\"lam_2\",\"lam_3\",\"lam_4\",\"post\",\"rafter\",\"peg_1\",\"peg_2\",\"peg_3\",",
        "\"tie_bolt\",\"tie_nut\",\"rafter_bolt\",\"rafter_nut\"],",
        "\"motion_windows\":{",
        "\"peg_1_moves\":[0,0.25],\"peg_1_stays\":[[0.25,1]],\"peg_2_moves\":[0,0.25],\"peg_2_stays\":[[0.25,1]],",
        "\"peg_3_moves\":[0,0.25],\"peg_3_stays\":[[0.25,1]],\"tie_bolt_moves\":[0,0.25],\"tie_bolt_stays\":[[0.25,1]],",
        "\"tie_nut_moves\":[0,0.25],\"tie_nut_stays\":[[0.25,1]],\"rafter_bolt_moves\":[0,0.25],\"rafter_bolt_stays\":[[0.25,1]],",
        "\"rafter_nut_moves\":[0,0.25],\"rafter_nut_stays\":[[0.25,1]],",
        "\"rafter_moves\":[0.25,0.5],\"rafter_stays\":[[0,0.25],[0.5,1]],",
        "\"lam_1_moves\":[0.5,0.75],\"lam_1_stays\":[[0,0.5],[0.75,1]],\"lam_2_moves\":[0.5,0.75],\"lam_2_stays\":[[0,0.5],[0.75,1]],",
        "\"lam_3_moves\":[0.5,0.75],\"lam_3_stays\":[[0,0.5],[0.75,1]],\"lam_4_moves\":[0.5,0.75],\"lam_4_stays\":[[0,0.5],[0.75,1]],",
        "\"post_moves\":[0.75,1],\"post_stays\":[[0,0.75]]},",
        "\"clr\":", c, ",\"print\":{\"lam_1\":\"+y\",\"lam_2\":\"+y\",\"lam_3\":\"+y\",\"lam_4\":\"+y\",\"post\":\"+y\",",
        "\"tie_s\":\"+y\",\"tie_n\":\"-y\",\"rafter\":\"+y\",\"peg_1\":\"+z\",\"peg_2\":\"+z\",\"peg_3\":\"+z\"},",
        "\"bought\":[\"tie_bolt\",\"tie_nut\",\"rafter_bolt\",\"rafter_nut\"]}"));
    if (EMIT) echo("DERIVED", str("scale=", scale, " lams=", lams, " shoulder_s=", s_sh, " tenon=", ten_w, "x", pp_t,
        " tenon_tip_s=", s_tip, " tenon_into_lam_3=", s_tip - lams[2][0], " tip_to_lam_4_axis=", r3 - s_tip,
        " shoulder_each_side=", shoulder, " mortise=", ten_w + 2*c, "x", 2*y_m, " roof_rise=", roof ? rise : 0,
        " peg_bore_d=", 2*rpb, " peg_len=", peg_l, " peg_s=", peg_s,
        " plus_y_peg_bore_in_lam=", roof ? aw/2 - y_m - rise : aw/2 - y_m,
        " tie_x=", [x_a, x_b], " tie_z=", [z0, z1], " housing_depth=", y_m - tie_gap/2,
        " rafter_r=", [r_in, r_out], " rafter_deg=", [ac0, ac1], " arch_deg=", [a0, a1],
        " tie_bolt_grip=", tb_nut - tb_head, " past_nut=", tb_tip - tb_nut - nut_m,
        " rafter_bolt_grip=", rb_nut - rb_head, " past_nut=", rb_tip - rb_nut - nut_m,
        " explode=", [peg_ex, tb_ex, rb_ex, cr_ex, arch_ex, post_ex], " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", pp_w, "}"));
}
laminated_arch_prince_post(EMIT=true);
