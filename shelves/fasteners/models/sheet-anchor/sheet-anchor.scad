// F5-18 / F5-15 / F5-19 sheet anchor — SOLID-SPEC. mm. 2026-10-19. A printed L-bracket fastened to steel sheet.
// KIND "rivnut" (F5-18): M6 flat-head rivnut set in a Ø9 hole, ISO 4762 M6x16 into it; the foot's underside has a
// counterbore that houses the flange. "clip" (F5-15): Tinnerman U-nut over the sheet edge, ST4.2x16 pan head into
// its far (tab) leg; the foot has a slot for the near leg. "screw" (F5-19): ISO 1478 ST4.2x13 into a Ø3.5 pilot.
// Load: tension +Z. Head -> foot top -> foot underside onto the steel face; the bulb / tab leg / formed thread holds.
// The recess is the flange (leg) + CLR deep, so the foot lands on the steel, not on the anchor (a choice; the page
// draws it flange-deep). BOSL2 screw_info() gives the ISO 4762 head; ST4.2 heads are the page's (ISO 7049 ⚠).
// Dimensions are web/model.js's; rivnut, clip, pilot and set-bulb Ø14 are makers' numbers ⚠ the rows leave open.
// Chosen here: bracket 30 wide centred on the bolt, foot to x=10 (page 8: leaves 1.3 mm past the counterbore),
// 4 mm inner-corner chamfer, sheet scrap 52 x 40. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// Bought envelopes sit DRAW_CLR off the faces they seat on; the sheet is drawn DRAW_CLR thin on both faces.
// No threads drawn: shanks at the root (ST4.2) or nominal (M6), anchor bores at that + CLR. Pull-out unknown.
// POSE 0 fastened; 0-.6 the fastener backs out; .6-.75 the bracket lifts, .75-1 slides off -X. The set rivnut and
// the clip stay: setting is not reversible. Print PETG on its side (+y: the L profile on the bed) so the bend has
// unbroken perimeters and the recess is a wall, not a ceiling; foot-down leaves a 3.4 mm ledge in the counterbore.
// Holes print horizontal (round tops, small). Foot 5 = 12.5 / 8.3 lines on 0.4 / 0.6; counterbore floor 3.3.
include <BOSL2/std.scad>
include <BOSL2/screws.scad>
KIND = "rivnut";    // rivnut (F5-18) | clip (F5-15) | screw (F5-19)
CLR = 0.20;         // mm clearance per face (recess, slot, anchor bore), UNVERIFIED
DRAW_CLR = 0.05;    // mm a bought envelope is drawn under nominal where it seats
T_SHEET = 1.52;     // mm steel sheet, 16 ga (MSG table ⚠)
SHEET_X0 = -40;     // mm sheet scrap's far edge (page x0)
EDGE_X = 12;        // mm sheet's free edge from the axis, where the clip goes on (page e) ⚠
SHEET_W = 40;       // mm sheet scrap along y (chosen)
FOOT_T = 5;         // mm foot thickness (page ft)
FOOT_X1 = 10;       // mm foot's free end from the axis (page 8; chosen 10 for the counterbore wall)
WALL_X = 20;        // mm upright's inner face from the axis (page wall_x)
UP_T = 4;           // mm upright thickness (page up_t)
UP_H = 52;          // mm upright top above the sheet face (page up_h)
WIDTH = 30;         // mm bracket along y, centred on the axis (page D, chosen centred)
GUSSET = 4;         // mm inner-corner chamfer leg (chosen)
M6_HOLE_D = 6.6;    // mm bracket hole for M6, ISO 273 normal (page hole_r 3.3)
ST_HOLE_D = 4.6;    // mm bracket hole for ST4.2 (page hole_r 2.3)
RN_HOLE_D = 9.0;    // mm sheet hole for the rivnut, maker's Ø9.0 +0.1 ⚠
RN_BODY_D = 9;      // mm rivnut body (page rn_ro 4.5) ⚠
RN_BORE_D = 6.4;    // mm rivnut bore drawn, M6 + 2 CLR (page rn_ri 3.2)
RN_FL_D = 13;       // mm rivnut flange (page rn_fl 6.5) ⚠
RN_FL_T = 1.5;      // mm rivnut flange thickness (page rn_ft) ⚠
RN_LEN = 15.5;      // mm rivnut unset length under the flange top's plane (page rn_len) ⚠
RN_ZONE = 6;        // mm collapse zone unset (page rn_zone) ⚠
RN_STROKE = 3;      // mm the set shortens the zone by (page rn_stroke) ⚠
RN_BULB_D = 14;     // mm set bulb, body + 2 x page rn_bulge 2.5 ⚠
BOLT = "M6,16";     // ISO 4762 socket head cap screw, BOSL2 spec
ST_D = 3.1;         // mm ST4.2 root, drawn shank (ISO 1478 d2 3.10)
ST_HEAD_D = 8;      // mm ST4.2 pan head (page head_r 4) ⚠
ST_HEAD_H = 2.8;    // mm ST4.2 pan head height (page head_h) ⚠
CLIP_L = 16;        // mm ST4.2 length with the clip (page f_len)
SCREW_L = 13;       // mm ISO 1478 ST4.2 length (page f_len)
SHEET_CLR_D = 5;    // mm sheet hole under the clip, clearance (page sh_r 2.5) ⚠
PILOT_D = 3.5;      // mm pilot for ST4.2 in 1.5 mm steel, maker's table ⚠
CL_W = 12;          // mm clip width (page cl_w) ⚠
CL_T = 1.5;         // mm clip leg, drawn thick so it reads (real ~0.8) ⚠
CL_BACK = 7;        // mm clip near leg's reach past the axis (page cl_back) ⚠
CL_HOLE_D = 5;      // mm clip near-leg hole (page cl_hole 2.5) ⚠
SLOT_BACK = 2;      // mm foot slot beyond the clip leg's end (page xs = -cl_back - 2)
BR_LIFT = 8;        // mm bracket lift before it slides (page br_lift)
BR_SLIDE = 40;      // mm bracket slide -X (page br_slide)
PART = "all";       // bracket | bolt | screw | rivnut | clip | sheet | all | none
POSE = 0;           // 0 fastened; .6 fastener out; 1 bracket lifted and slid off
$fn = 64;

module sheet_anchor(kind=KIND, clr=CLR, draw_clr=DRAW_CLR, t=T_SHEET, sheet_x0=SHEET_X0, edge_x=EDGE_X,
        sheet_w=SHEET_W, foot_t=FOOT_T, foot_x1=FOOT_X1, wall_x=WALL_X, up_t=UP_T, up_h=UP_H, width=WIDTH,
        gusset=GUSSET, m6_hole_d=M6_HOLE_D, st_hole_d=ST_HOLE_D, rn_hole_d=RN_HOLE_D, rn_body_d=RN_BODY_D,
        rn_bore_d=RN_BORE_D, rn_fl_d=RN_FL_D, rn_fl_t=RN_FL_T, rn_len=RN_LEN, rn_zone=RN_ZONE,
        rn_stroke=RN_STROKE, rn_bulb_d=RN_BULB_D, bolt=BOLT, st_d=ST_D, st_head_d=ST_HEAD_D,
        st_head_h=ST_HEAD_H, clip_l=CLIP_L, screw_l=SCREW_L, sheet_clr_d=SHEET_CLR_D, pilot_d=PILOT_D,
        cl_w=CL_W, cl_t=CL_T, cl_back=CL_BACK, cl_hole_d=CL_HOLE_D, slot_back=SLOT_BACK, br_lift=BR_LIFT,
        br_slide=BR_SLIDE, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;  eps = 0.01;
    rn = kind == "rivnut";  cl = kind == "clip";
    scr = screw_info(bolt, head="socket", drive="hex");
    m_d = struct_val(scr, "diameter");  m_head_d = struct_val(scr, "head_size");
    m_head_h = struct_val(scr, "head_height");  key = struct_val(scr, "drive_size");
    key_d = struct_val(scr, "drive_depth");  m_len = struct_val(scr, "length");
    f_d = rn ? m_d : st_d;  head_d = rn ? m_head_d : st_head_d;  head_h = rn ? m_head_h : st_head_h;
    f_len = rn ? m_len : cl ? clip_l : screw_l;
    hole_d = rn ? m6_hole_d : st_hole_d;
    rec_h = rn ? rn_fl_t + clr : cl ? cl_t + clr : 0;   // underside recess depth; the foot lands on the steel
    sheet_hole = rn ? rn_hole_d : cl ? sheet_clr_d : pilot_d;
    tab_hole = st_d + 2*clr;                            // the clip's tab leg, drawn as root + CLR
    xb = -wall_x - up_t;
    tip = foot_t - f_len;
    // set rivnut, the page's derive(): zone shortened by the stroke, threaded tail below it
    lz = rn_zone - rn_stroke;  zone_b = -t - lz;  rn_bot = zone_b - (rn_len - t - rn_zone);
    engage = rn ? min(zone_b - rn_bot, zone_b - tip) : cl ? cl_t : t;
    win = function(a, b) max(0, min(1, (POSE - a)/(b - a)));
    out = (f_len + br_lift + 6)*win(0, 0.6);
    lift = br_lift*win(0.6, 0.75);  slide = -br_slide*win(0.75, 1);
    floor_t = foot_t - rec_h;
    cb_wall = foot_x1 - (rn_fl_d/2 + clr);
    assert(POSE >= 0 && POSE <= 1);
    assert(kind == "rivnut" || kind == "clip" || kind == "screw", "KIND is rivnut, clip or screw");
    assert(floor_t >= 1.2, "recess floor under three 0.4 mm lines");
    assert(!rn || cb_wall >= 1.2, "counterbore wall at the foot's end under three lines");
    assert(!rn || tip > rn_bot, "bolt runs out of the rivnut's tail");
    assert(!rn || tip < zone_b, "bolt does not reach the rivnut's thread");
    assert(!cl || tip < -t - cl_t, "screw does not pass the clip's tab leg");
    assert(!cl || foot_x1 < edge_x, "foot covers the clip's bend");
    assert(br_lift > max(rn_fl_t, cl_t), "bracket slides into the anchor");
    assert(f_len + 6 > foot_t, "fastener not clear of the lifted bracket");

    module bracket() translate([slide, 0, lift]) difference() {
        union() {
            translate([xb, -width/2, 0]) cube([foot_x1 - xb, width, foot_t]);
            translate([xb, -width/2, foot_t - eps]) cube([up_t, width, up_h - foot_t + eps]);
            // inner-corner chamfer, overlapping foot and upright
            translate([0, width/2, 0]) rotate([90, 0, 0]) linear_extrude(width)
                polygon([[-wall_x - eps, foot_t - eps], [-wall_x + gusset, foot_t - eps], [-wall_x - eps, foot_t + gusset + eps]]);
        }
        translate([0, 0, -eps]) cylinder(d=hole_d, h=foot_t + 2*eps);
        if (rn) translate([0, 0, -eps]) cylinder(d=rn_fl_d + 2*clr, h=rec_h + eps);
        if (cl) translate([-cl_back - slot_back, -cl_w/2 - clr, -eps])
            cube([foot_x1 + cl_back + slot_back + eps, cl_w + 2*clr, rec_h + eps]);
    }
    module fastener() translate([0, 0, out]) {
        if (rn) difference() {
            union() {
                translate([0, 0, foot_t + draw_clr]) cylinder(d=head_d, h=head_h);
                translate([0, 0, tip]) cylinder(d=f_d, h=f_len + draw_clr + eps);
            }
            translate([0, 0, foot_t + draw_clr + head_h - key_d]) linear_extrude(key_d + eps)
                hexagon(id=key);
        } else union() {
            translate([0, 0, foot_t + draw_clr]) cylinder(d=head_d, h=head_h);
            translate([0, 0, tip]) cylinder(d=f_d, h=f_len + draw_clr + eps);
        }
    }
    module rivnut() {
        ri = rn_bore_d/2;  ro = rn_body_d/2 - draw_clr;  rb = rn_bulb_d/2;
        rotate_extrude() polygon([[ri, rn_bot], [ro, rn_bot], [ro, zone_b], [rb, -t - 1], [rb, -t], [ro, -t],
            [ro, 0], [rn_fl_d/2, 0], [rn_fl_d/2, rn_fl_t], [ri, rn_fl_t]]);
    }
    module clip() difference() {
        union() {
            translate([-cl_back, -cl_w/2, 0]) cube([edge_x + cl_t + cl_back, cl_w, cl_t]);
            translate([edge_x, -cl_w/2, -t - cl_t]) cube([cl_t, cl_w, t + 2*cl_t]);
            translate([-cl_back + 2, -cl_w/2, -t - cl_t]) cube([edge_x + cl_t + cl_back - 2, cl_w, cl_t]);
        }
        translate([0, 0, -eps]) cylinder(d=cl_hole_d, h=cl_t + 2*eps);
        translate([0, 0, -t - cl_t - eps]) cylinder(d=tab_hole, h=cl_t + 2*eps);
    }
    module sheet() difference() {
        translate([sheet_x0, -sheet_w/2, -t + draw_clr]) cube([edge_x - draw_clr - sheet_x0, sheet_w, t - 2*draw_clr]);
        translate([0, 0, -t]) cylinder(d=sheet_hole, h=t + eps);
    }
    fname = rn ? "bolt" : "screw";
    if (PART == "bracket" || PART == "all") bracket();
    if (PART == fname || PART == "all") fastener();
    if (rn && (PART == "rivnut" || PART == "all")) rivnut();
    if (cl && (PART == "clip" || PART == "all")) clip();
    if (PART == "sheet" || PART == "all") sheet();

    anchor = rn ? "rivnut" : cl ? "clip" : "";
    q = function(s) str("\"", s, "\"");
    parts = str("[\"bracket\",", q(fname), anchor == "" ? "" : str(",", q(anchor)), ",\"sheet\"]");
    bear = rn ? "[[\"bolt\",\"bracket\"],[\"bolt\",\"rivnut\"],[\"rivnut\",\"sheet\"],[\"bracket\",\"rivnut\"],[\"bracket\",\"sheet\"]]"
         : cl ? "[[\"screw\",\"bracket\"],[\"screw\",\"clip\"],[\"clip\",\"sheet\"],[\"bracket\",\"clip\"],[\"bracket\",\"sheet\"]]"
         : "[[\"screw\",\"bracket\"],[\"screw\",\"sheet\"],[\"bracket\",\"sheet\"]]";
    stays = str("[\"sheet\",\"bracket\"", anchor == "" ? "" : str(",", q(anchor)), "]");
    bought = str("[", q(fname), anchor == "" ? "" : str(",", q(anchor)), ",\"sheet\"]");
    if (EMIT) echo("MANIFEST", str("{\"parts\":", parts, ",\"bear\":", bear,
        ",\"moves\":[", q(fname), ",\"bracket\"],\"stays\":", stays,
        ",\"motion_windows\":{\"bracket_stays\":[0,0.6],\"bracket_moves\":[0.6,1]}",
        ",\"print\":{\"bracket\":\"+y\"},\"bought\":", bought, ",\"clr\":", clr, "}"));
    if (EMIT) echo("DERIVED", str("kind=", kind, " fastener=", rn ? str("ISO 4762 M", m_d, "x", m_len) :
        cl ? str("ST4.2x", clip_l, " pan head into a U-nut") : str("ISO 1478 ST4.2x", screw_l),
        " sheet_t=", t, " sheet_hole=", sheet_hole, " bracket_hole=", hole_d, " recess_d=", rn ? rn_fl_d + 2*clr : 0,
        " recess_h=", rec_h, " recess_floor=", floor_t, " floor_lines_0.4=", floor_t/0.4, " floor_lines_0.6=", floor_t/0.6,
        " counterbore_wall=", rn ? cb_wall : 0, " anchor_to_recess_roof=", rec_h > 0 ? clr : 0,
        " engagement=", engage, rn ? "" : str(" turns_1.41=", engage/1.41),
        " rivnut_set_bottom=", rn ? rn_bot : 0, " bulb_d=", rn ? rn_bulb_d : 0,
        " grip_range=", rn ? "0.5-3.0" : cl ? "0.6-2.0" : "n/a", " tip_z=", tip,
        " driver_access_cone30=", wall_x - 15, " fastener_out=", out, " bracket_lift=", lift,
        " bracket_slide=", slide, " fit_verified=0"));
}
sheet_anchor(EMIT=true, FACETS=$fn);
