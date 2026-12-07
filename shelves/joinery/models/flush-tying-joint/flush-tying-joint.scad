// A6-54 flush tying joint under glass: the tie's dovetailed end dropped into the plate's inner half, flush on top. mm. 2026-10-20.
// Frame: x along the wall, y inward (the tie's run), z up from the plate's top. Load: the roof's thrust pulls the tie +y and the
// dovetail's flared cheeks bear on the housing's flanks; the tie's end weight bears -z on the jowl through its underside, the
// teazle locating it, its peg holding it down; the plate bears -z on the post's shaft top, its peg across the post's tenon.
// The glazing bar only sits on the plate's outer half at 30 deg, clear of the tie. No library: cube/cylinder/polygon only.
// Proportions are web/model.js's (a 1:8 coupon at STOCK 25.4: 8x8 plate, 8x10 tie); every length follows STOCK, CLR does not.
// MEASURED: nothing. Assumed: the dovetail, tenons and pegs are the page's reading (no historic source); POST_L is chosen here.
// CNC "2" (setups = the most any one piece needs). Post: end upright (both tenons, the plate and tie seats); on its side (jowl
// taper profile, teazle peg drilled along x); on its outer face (plate peg drilled along y). Plate: underside up (the mortise,
// 4 dogbones); top up (the housing, 2 dogbones at the tail); on its inner face (peg drilled). Tie: underside up (teazle mortise,
// 4 dogbones; the rebate under the dovetail); top up (the dovetail's profile, 2 dogbones at the neck); on its side (peg drilled).
// The shaft-to-taper corner of the post (146 deg, nothing mates there) is left to the bit's radius. DOGBONE=false is hand-cut.
// Print (PETG): post standing (+z); plate on its underside (+z, the mortise's ceiling a closed bridge); tie on its top (-z, the
// dovetail on the bed, the teazle mortise open up); pegs standing on an end; glazing bar on its side (+x). Peg holes print as
// horizontal 3.6 mm round holes in post, plate and tie: watch their crowns. POSE: bar lifts, teazle peg draws, tie lifts out.
// CLR 0.20 per face is UNVERIFIED; the coupon tests the drop-in fit of the dovetail and the two pegged tenons, not a load.
STOCK = 25.4;        // mm post and plate section (page 25.4 at 1:8; -D STOCK=203.2 is the full 8x8)
K = STOCK/25.4;      // scale of every page dimension below
JOWL = 12.7*K;       // mm jowl inward of the post's shaft, y (page 12.7)
PLATE_D = 25.4*K;    // mm plate depth, z (page 25.4)
TIE_D = 31.75*K;     // mm tie depth, z, its top flush with the plate's (page 31.75)
PLATE_L = 60*K;      // mm plate half-length along the wall, x (page 60)
TIE_L = 100*K;       // mm the tie's far end, y from the post's axis (page 100)
POST_L = 3.5*STOCK;  // mm post below the plate's underside (chosen here; the page draws 124.6)
NECK = 4.75*K;       // mm dovetail half-width at the neck (page 4.75; 9.5 wide)
TAIL = 7.95*K;       // mm dovetail half-width at the tail (page 7.95; 15.9 wide)
DV = 9.5*K;          // mm dovetail's reach into the plate, y (page 9.5)
DD = 12.7*K;         // mm housing depth, half the plate (page 12.7)
PT_X = 6.35*K;       // mm post tenon half-width along the wall (page 6.35)
PT_Y = 4*K;          // mm post tenon half-thickness across the wall (page 4)
PT_H = 10.4*K;       // mm post tenon length up into the plate (page 10.4)
TT_X = 6.35*K;       // mm teazle tenon half-width, x (page 6.35)
TT_Y0 = 15.9*K;      // mm teazle tenon's outer face, y (page 15.9)
TT_Y1 = 22.25*K;     // mm teazle tenon's inner face, y (page 22.25)
TT_H = 12.7*K;       // mm teazle tenon length up into the tie (page 12.7)
TAPER_Z0 = 44.45*K;  // mm below the tie's underside where the jowl's taper starts (page 44.45)
TAPER_Z1 = 25.4*K;   // mm below the tie's underside where the jowl reaches full width (page 25.4)
PEG = 3.2*K;         // mm peg diameter (page 3.2, 1 in full size)
PEG_PROUD = 3*K;     // mm peg standing past the timber's face (page 3)
BAR_W = 9.5*K;       // mm glazing bar width, x (page 9.5)
BAR_D = 19*K;        // mm glazing bar depth square to its slope (page 19)
BAR_Y = 70*K;        // mm the bar stub's top end, y (page 70)
DEG = 30;            // deg glazing bar pitch (the greenhouse's glass)
CLR = 0.20;          // mm per face at every fit, UNVERIFIED
BAR_LIFT = 120*K;    // mm glazing bar lift (page explode)
PEG_DRAW = 70*K;     // mm teazle peg draw along +x (page explode)
TIE_LIFT = 90*K;     // mm tie lift out of the housing (page explode)
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone every inside vertical corner of a pocket; false: square, hand-cut
PART = "all";        // post | plate | tie | plate_peg | teazle_peg | glazing_bar | all | none
POSE = 0;            // 0 = assembled; 0-1/3 the bar lifts, 1/3-2/3 the teazle peg draws, 2/3-1 the tie lifts
EPS = 0.01;          // mm cut overshoot
$fn = 32;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module flush_tying_joint(stock=STOCK, jowl=JOWL, plate_d=PLATE_D, tie_d=TIE_D, plate_l=PLATE_L, tie_l=TIE_L,
        post_l=POST_L, neck=NECK, tail=TAIL, dv=DV, dd=DD, pt_x=PT_X, pt_y=PT_Y, pt_h=PT_H, tt_x=TT_X,
        tt_y0=TT_Y0, tt_y1=TT_Y1, tt_h=TT_H, taper_z0=TAPER_Z0, taper_z1=TAPER_Z1, peg=PEG, peg_proud=PEG_PROUD,
        bar_w=BAR_W, bar_d=BAR_D, bar_y=BAR_Y, deg=DEG, clr=CLR, bar_lift=BAR_LIFT, peg_draw=PEG_DRAW,
        tie_lift=TIE_LIFT, bit_d=BIT_D, dogbone=DOGBONE, PART=PART, POSE=POSE, EMIT=false) {
    c = clr;  h = stock/2;
    zp = -plate_d;  zt = -tie_d;  zpt = zp + pt_h;          // plate underside, tie underside, post tenon top
    zpeg1 = (zp + zpt)/2;                                   // plate peg axis, along y at x=0
    ypeg2 = (tt_y0 + tt_y1)/2;  zpeg2 = zt + tt_h/2;        // teazle peg axis, along x
    t = tan(deg);  pr = peg/2;  hr = pr + c;                // peg and its bore radii
    y0 = h + c;  yt = h - dv;                               // tie's end face; dovetail's tail end
    s = (tail - neck)/(yt - y0);                            // flank dx/dy (negative: it flares toward the plate's outside)
    hw = function(y) neck + (y - y0)*s + c*sqrt(1 + s*s);   // housing half-width: the flank offset c square to itself
    yh = yt - c;                                            // housing's tail end
    mx = pt_x + c;  my = pt_y + c;                          // plate mortise half-sizes
    tx = tt_x + c;                                          // tie mortise half-width
    r = bit_d/2;  dr = r - 0.05;                            // dogbone radius; its centre's distance from the corner
    clamp = function(v) min(1, max(0, v));
    a_bar = bar_lift*clamp(3*POSE);  a_peg = peg_draw*clamp(3*POSE - 1);  a_tie = tie_lift*clamp(3*POSE - 2);
    unit = function(v) v/norm(v);
    bone = function(C, u1, u2) C + unit(unit(u1) + unit(u2))*dr;   // centre in the cut-away, on the bisector
    flank = [tail - neck, yt - y0];                         // right flank, neck to tail
    neck_bones = [for (m = [-1, 1]) let (b = bone([neck, y0], [1, 0], flank)) [m*b[0], b[1]]];
    tail_bones = [for (m = [-1, 1]) let (b = bone([hw(yh), yh], [-1, 0], [s, 1])) [m*b[0], b[1]]];
    box_bones = function(x0, x1, y0_, y1_) [for (X = [[x0, 1], [x1, -1]], Y = [[y0_, 1], [y1_, -1]])
        bone([X[0], Y[0]], [X[1], 0], [0, Y[1]])];
    plate_bones = box_bones(-mx, mx, -my, my);
    tie_bones = box_bones(-tx, tx, tt_y0 - c, tt_y1 + c);
    bar_bd = bar_d/cos(deg);                                // the bar's depth measured plumb
    assert(POSE >= 0 && POSE <= 1);
    assert(zpt < -dd - 1, "under 1 mm between the housing's floor and the mortise");
    assert(tt_y1 < h + jowl && tt_y0 > y0, "the teazle must stand on the jowl, inside the tie");
    assert(tail < h && dv < plate_d && yh - r > -h, "the dovetail leaves the plate");
    assert(min(zpeg2 - hr - zt, ypeg2 - hr - tt_y0, pt_y - hr) >= 1.2, "wood round a peg bore is under three lines");
    assert(peg_draw > 2*h + peg_proud && tie_lift > max(dd, tt_h + c), "the explode does not clear");

    // (u,v) profile -> (y,z), extruded along x from x0 to x1
    module yz(pts, x0, x1) translate([x0, 0, 0]) multmatrix([[0, 0, 1, 0], [1, 0, 0, 0], [0, 1, 0, 0]])
        linear_extrude(x1 - x0) polygon(pts);
    module bore_y(z, x=0) translate([x, -h - 1, z]) rotate([-90, 0, 0]) cylinder(r=hr, h=stock + 2);
    module bore_x(y, z) translate([-h - 1, y, z]) rotate([0, 90, 0]) cylinder(r=hr, h=stock + 2);
    module bones(pts, z0, z1) if (dogbone) for (p = pts) translate([p[0], p[1], z0]) cylinder(r=r, h=z1 - z0);

    module post() {
        zb = zp - post_l;
        yz([[-h, zb], [h, zb], [h, zt - taper_z0], [h + jowl, zt - taper_z1], [h + jowl, zt - c], [h, zt - c],
            [h, zp - c], [-h, zp - c]], -h, h);
        difference() {                                      // the tenon up into the plate, its peg bore across
            translate([-pt_x, -pt_y, zp - c - 1]) cube([2*pt_x, 2*pt_y, zpt - zp + c + 1]);
            bore_y(zpeg1);
        }
        difference() {                                      // the teazle up into the tie, its peg bore along the wall
            translate([-tt_x, tt_y0, zt - c - 1]) cube([2*tt_x, tt_y1 - tt_y0, tt_h + c + 1]);
            bore_x(ypeg2, zpeg2);
        }
    }
    module plate() difference() {
        translate([-plate_l, -h, zp]) cube([2*plate_l, stock, plate_d]);
        translate([-mx, -my, zp - EPS]) cube([2*mx, 2*my, zpt + c - zp + EPS]);
        bones(plate_bones, zp - EPS, zpt + c);
        bore_y(zpeg1);
        translate([0, 0, -dd]) linear_extrude(dd + EPS)
            polygon([[-hw(yh), yh], [hw(yh), yh], [hw(h + 1), h + 1], [-hw(h + 1), h + 1]]);
        bones(tail_bones, -dd, EPS);
    }
    module tie() translate([0, 0, a_tie]) difference() {
        union() {
            translate([-h, y0, zt]) cube([stock, tie_l - y0, tie_d]);
            translate([0, 0, -dd + c]) linear_extrude(dd - c)   // the dovetail, run 1 mm into the body
                polygon([[-tail, yt], [tail, yt], [neck, y0], [neck, y0 + 1], [-neck, y0 + 1], [-neck, y0]]);
        }
        translate([-tx, tt_y0 - c, zt - EPS]) cube([2*tx, tt_y1 - tt_y0 + 2*c, tt_h + c + EPS]);
        bones(tie_bones, zt - EPS, zt + tt_h + c);
        bones(neck_bones, -dd + c - EPS, EPS);
        bore_x(ypeg2, zpeg2);
    }
    module plate_peg() translate([0, -h - peg_proud, zpeg1]) rotate([-90, 0, 0]) cylinder(r=pr, h=2*h + peg_proud - c);
    module teazle_peg() translate([-h - peg_proud + a_peg, ypeg2, zpeg2]) rotate([0, 90, 0])
        cylinder(r=pr, h=stock + 2*peg_proud);
    module glazing_bar() translate([0, 0, a_bar])
        yz([[-h, c], [c/t, c], [bar_y, bar_y*t], [bar_y, bar_y*t + bar_bd], [-h, -h*t + bar_bd]], -bar_w/2, bar_w/2);

    if (PART == "post" || PART == "all") post();
    if (PART == "plate" || PART == "all") plate();
    if (PART == "tie" || PART == "all") tie();
    if (PART == "plate_peg" || PART == "all") plate_peg();
    if (PART == "teazle_peg" || PART == "all") teazle_peg();
    if (PART == "glazing_bar" || PART == "all") glazing_bar();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"plate\",\"tie\",\"plate_peg\",\"teazle_peg\",\"glazing_bar\"],",
        "\"bear\":[[\"plate\",\"post\"],[\"tie\",\"plate\"],[\"tie\",\"post\"],[\"plate_peg\",\"plate\"],[\"plate_peg\",\"post\"],",
        "[\"teazle_peg\",\"tie\"],[\"teazle_peg\",\"post\"],[\"glazing_bar\",\"plate\"]],",
        "\"moves\":[\"glazing_bar\",\"teazle_peg\",\"tie\"],\"stays\":[\"post\",\"plate\",\"plate_peg\"],\"clr\":", c, ",",
        "\"print\":{\"post\":\"+z\",\"plate\":\"+z\",\"tie\":\"-z\",\"plate_peg\":\"+y\",\"teazle_peg\":\"+x\",",
        "\"glazing_bar\":\"+x\"},\"bought\":[]}"));
    if (EMIT) echo("DERIVED", str("scale=1:", 203.2/stock, " neck=", 2*neck, " tail=", 2*tail, " flare_deg=",
        atan(-s), " housing_neck=", 2*hw(h), " housing_tail=", 2*hw(yh), " dovetail_engagement=", dd - c,
        " flank_gap=", c, " post_tenon=", 2*pt_x, "x", 2*pt_y, "x", pt_h, " mortise=", 2*mx, "x", 2*my, "x", pt_h + c,
        " teazle=", 2*tt_x, "x", tt_y1 - tt_y0, "x", tt_h, " peg=", peg, " bore=", 2*hr,
        " floor_over_mortise=", -dd - (zpt + c), " glass_over_tie_at_plate=", h*t, " tie_below_plate=", tie_d - plate_d,
        " dogbones=", dogbone ? 12 : 0, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 3, ",\"bit\":", bit_d, ",\"stock\":", stock, "}"));
}
flush_tying_joint(EMIT=true);
