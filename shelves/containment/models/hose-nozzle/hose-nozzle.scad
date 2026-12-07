eps = 0.01; // mm: every cut overshoots; every union overlaps.
// C6-26 hose-nozzle: a printed pressure-swirl spray nozzle that screws onto a garden hose (2026-10-30). Drawn as it prints, thread end
// on the bed (MANIFEST print +z). INLET: BOSL2 garden_hose_female (3/4-11.5 NH, ASME B1.20.7); above the thread the socket is filled
// to the washer (BOSL2 garden_hose_gasket, 25.4 x 15.875 x 3), whose seat ledge is 1.95 mm so it prints flat; the hose's male end
// crushes the washer on that seat: that ring is the only seal. Load: pressure on the seat and the roofs, carried by the thread flanks.
// SWIRL (SWIRL_N > 0): the bore closes in a 45 deg cone; FEED_N axial holes lift the water to a gallery round the swirl chamber and
// SWIRL_N tangential slots throw it in, so it leaves the orifice spinning and opens into a hollow cone. SWIRL_N = 0: a plain jet.
// Every internal roof is a 45 deg cone, a vertical hole, or a bridge of SLOT_W or GALLERY: no supports. NOTHING WAS MEASURED: no part
// printed, no flow or spray tested; the page's flow, cone angle and drop size are published correlations (Rizk & Lefebvre 1985,
// Lefebvre 1987), ESTIMATED. The thread, seat and ribs were first drawn by an open-weights model running offline (Qwen3.8-27B, from
// a one-line request); the swirl stage and this file were written by hand from it. POSE 0..1: hose seated at 0, unscrewed clear at 1.
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
D0 = 2.0;          // mm orifice diameter
LO = 1.0;          // mm orifice land (straight length)
EXIT = 1.0;        // mm exit countersink depth (90 deg included) so the spray leaves a sharp edge
SWIRL_N = 3;       // tangential slots; 0 = plain jet
SLOT_W = 1.5;      // mm slot width (horizontal)
SLOT_H = 1.5;      // mm slot height
DS = 10;           // mm swirl chamber diameter
HS = 4;            // mm swirl chamber height
CONV = 90;         // deg included angle of the roof from chamber (or bore) to orifice; 90 is the print limit (45 deg overhang)
FEED_N = 3;        // axial feed holes, bore to gallery
FEED_D = 2.0;      // mm feed hole diameter, at least 0.3 narrower than GALLERY (a hole tangent to its walls leaves open edges)
GALLERY = 2.4;     // mm radial width of the gallery round the chamber
RING = 1.2;        // mm wall between gallery and chamber
WALL = 2.4;        // mm collar wall round the thread, and the least wall anywhere
TIP_WALL = 1.6;    // mm wall round the exit at the tip
TEXTURE = "ribbed";// collar grip: none | ribbed | sharp_ribbed | knurled | hex_faces
SEAT = 5;          // mm washer seat (BOSL2 gasket_seat)
SEAT_BORE = 21.8;  // mm bore through the seat (BOSL2's is 20.84): the seat ledge is then 1.95 mm, under the print gate's 2
WASHER_CLR = 0.15; // mm radial room round the washer: the socket above the thread is filled down to it, so the seat isn't a 2.9 mm ledge
PART = "all";      // nozzle | washer | hose | all | none, or water: the water inside, from the seat to the exit (drawn, not gated)
POSE = 0;          // 0..1: 0 hose seated on the washer, 1 unscrewed clear
PHASE = 100;       // deg the hose's male thread is turned at the seat: the middle of the 90-110 window with no clash (scanned 2026-10-30)
DRAW_CLR = 0.05;   // mm the bought washer and hose are drawn short of the surface they press
$fn = 64;

INCH_ = 25.4;
PITCH = INCH_ / 11.5;                       // 2.209 mm, 3/4-11.5 NH
COUPLING = 17/32 * INCH_;                   // 13.494: socket depth, thread + washer space (BOSL2)
THREAD_LEN = 3/8 * INCH_;                   // 9.525: threaded length from the mouth
COLLAR_D = (1 + 1/16 + 0.01) * INCH_ + 2 * WALL;   // over the thread, before texture
Z1 = COUPLING + SEAT;                       // top of the seat: the swirl body starts here
WASHER_T = 3;
Z_WASHER = COUPLING - DRAW_CLR - WASHER_T;  // washer bottom
Z_MALE = Z_WASHER - DRAW_CLR;               // the male end's face

R_BORE = SEAT_BORE / 2;
R_DF = (1 + 1/16 + 0.01) * INCH_ / 2;       // 13.621: BOSL2's female thread major radius, the socket above the thread
R_WS = 25.4 / 2 + WASHER_CLR;               // the washer's space
include <swirl.scad>                        // the swirl stage, shared with C6-27: R_CH, R_GO, Y_OUT, R_TIP, SWIRL_AP, SWIRL_ARM come from it
Z_ROOF = swirl_zroof(Z1, R_BORE);
Z_ORIF = swirl_zorif(Z1, R_BORE);
Z_TOP = swirl_ztop(Z1, R_BORE);
R_BODY = max(COLLAR_D / 2, R_GO + WALL);
TURNS = (Z_MALE + 0.5) / PITCH;             // the male end clears the mouth by 0.5 mm at POSE 1

assert(POSE >= 0 && POSE <= 1);
// the seat: a ledge the print gate passes (<= 2 mm), under at least 1 mm of the washer (OD 25.4), and no narrower than BOSL2's bore
assert(R_WS - R_BORE <= 2 && 25.4 / 2 - R_BORE >= 1 && R_BORE > 25/32 * INCH_ / 2 && R_WS < R_DF);

module body() {
  difference() {
    union() {
      up(Z1) garden_hose_female(gasket_seat=SEAT, wall=WALL, texture=TEXTURE, orient=DOWN);
      rotate_extrude() polygon([[R_WS, COUPLING + eps], [R_DF + 0.3, COUPLING + eps], [R_DF + 0.3, THREAD_LEN],
        [R_DF, THREAD_LEN], [R_WS, THREAD_LEN + R_DF - R_WS]]);                // the washer's space, 45 deg under it
      swirl_hull(Z1, R_BORE, R_BODY);
    }
    up(COUPLING - eps) cyl(r=R_BORE, h=SEAT + 2 * eps, anchor=BOTTOM);              // the seat's bore, opened to SEAT_BORE
    swirl_cut(Z1, R_BORE);
  }
}

// the water inside: the outer shape shrunk 0.5 mm, less the nozzle, from the seat up. Every wall is at least TIP_WALL, so the
// shrunk outline lies in solid and what is left is the bore, the feed holes, the gallery, the slots, the chamber and the orifice.
module water() {
  difference() {
    hull() {
      up(COUPLING) cyl(r=R_BODY - 0.5, h=max(Z_ROOF - COUPLING, 0.01), anchor=BOTTOM);
      up(Z_TOP - 0.01) cyl(r=R_TIP - 0.5, h=0.01, anchor=BOTTOM);
    }
    body();
  }
}

module hose_nozzle(PART=PART, POSE=POSE, PHASE=PHASE, EMIT=false) {
  if (PART == "nozzle" || PART == "all") body();
  if (PART == "water") water();
  if (PART == "washer" || PART == "all") up(Z_WASHER) garden_hose_gasket();
  // the hose's male end (bought), its face DRAW_CLR under the washer; unscrewing turns it CW seen from above and drops it
  if (PART == "hose" || PART == "all")
    down(PITCH * TURNS * POSE) zrot(PHASE - 360 * TURNS * POSE) up(Z_MALE) garden_hose_male(anchor=TOP);
  if (EMIT) {
    ap = SWIRL_AP;
    echo("MANIFEST", str("{\"parts\":[\"nozzle\",\"washer\",\"hose\"],\"bear\":[[\"nozzle\",\"washer\"],[\"washer\",\"hose\"],[\"nozzle\",\"hose\"]],",
      "\"moves\":[\"hose\"],\"stays\":[\"nozzle\",\"washer\"],\"print\":{\"nozzle\":\"+z\"},\"bought\":[\"washer\",\"hose\"],\"clr\":0.15}"));
    echo("DERIVED", str("d0=", D0, " lo=", LO, " exit=", EXIT, " swirl_n=", SWIRL_N, " slot_w=", SLOT_W, " slot_h=", SLOT_H, " ds=", DS, " hs=", HS,
      " conv=", CONV, " ap=", round(ap * 1000) / 1000, " arm=", round(SWIRL_ARM * 1000) / 1000, " k=", SWIRL_N > 0 ? round(ap / (DS * D0) * 10000) / 10000 : 0,
      " feed_area=", round(FEED_N * PI * FEED_D * FEED_D / 4 * 100) / 100, " seat_bore=", SEAT_BORE, " seat_ledge=", round((R_WS - R_BORE) * 100) / 100,
      " z_orif=", round(Z_ORIF * 100) / 100, " height=", round(Z_TOP * 100) / 100, " body_d=", round(2 * R_BODY * 100) / 100,
      " pitch=", round(PITCH * 1000) / 1000, " turns=", round(TURNS * 1000) / 1000, " travel=", round(PITCH * TURNS * 100) / 100));
  }
}
hose_nozzle(EMIT=true);
