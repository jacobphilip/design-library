eps = 0.01; // mm: every cut overshoots; every union overlaps.
// C6-27 teejet-cap-tip: a spray tip and its cap printed as ONE piece, twisted onto a Quick TeeJet nozzle body (QJ363C) over a rubber
// seat gasket (2026-10-31). Drawn as it prints, mouth on the bed (MANIFEST print +z). The body's two lugs pass the gaps between the
// cap's two inner TABS, then a turn of TURN degrees runs them up the tabs' ramps (RAMP mm), which pulls the cap down onto the gasket,
// and they come to rest on a flat LOCK seat against a stop. Load: the gasket's push and the pressure on the roofs go cap -> tabs ->
// lugs -> body; the gasket ring between the body's face and the cap's seat is the only seal. The swirl stage and orifice are C6-26's,
// the one copy in ../hose-nozzle/swirl.scad. THE BODY SIDE IS MEASURED on TeeJet's own STEP of the QJ363C-1 (boss, bead, lugs; see
// the BODY block); the gasket is resellers' CP19438 figures (the shelf's research notes on the TeeJet body). ⚠ ASSUMED: the turn, the ramp,
// the clearances and how a printed cap holds; TeeJet's lugs drop into locking notches, this holds by the gasket's push and a stop (⬜ a
// detent). Print a fit coupon on the boom before trusting it. Nothing printed or tested; the spray is C6-26's correlations, ESTIMATED.
// POSE 0..1: locked at 0; turned back to the gaps by 0.7; lifted clear by 1.
include <BOSL2/std.scad>
// the spray (C6-26's names and meanings)
D0 = 1.2;          // mm orifice diameter: a TXVK-6 is 1.19 (TeeJet DS 36393)
LO = 0.6;          // mm orifice land
EXIT = 0.6;        // mm exit countersink depth (90 deg included)
SWIRL_N = 3;       // tangential slots; 0 = plain jet
SLOT_W = 1.0;      // mm slot width
SLOT_H = 1.0;      // mm slot height
DS = 7;            // mm swirl chamber diameter
HS = 3;            // mm swirl chamber height
CONV = 90;         // deg included roof angle to the orifice; 90 is the print limit
FEED_N = 3;        // axial feed holes, bore to gallery
FEED_D = 1.4;      // mm feed hole diameter, at least 0.3 narrower than GALLERY
GALLERY = 1.8;     // mm radial width of the gallery round the chamber
RING = 1.0;        // mm wall between gallery and chamber
TIP_WALL = 1.4;    // mm wall round the exit at the tip
// the body (Quick TeeJet outlet), MEASURED 2026-10-31 on TeeJet's own STEP of the QJ363C-1 (teejet.com 3D CAD models; read for its
// sizes in FreeCAD and deleted, never committed: vendor CAD is measured, not copied). Inch values: 0.740, 0.950 and 0.612 in, etc.
NIP_D = 18.796;    // mm the boss the cap goes over (r 9.398)
OUT_D = 15.544;    // mm the recess inside the end face, 1.63 deep (r 7.772); in the model its floor is closed
BEAD_R = 9.36;     // mm the sealing bead's centre circle on the end face: a half-round 0.81 high (r 8.55 to 10.17)
BEAD_H = 0.81;     // mm
BOSS_L = 12.18;    // mm the boss from its end face back to a 25.65 mm step (then a 31 mm collar)
LUG_D = 24.13;     // mm across both lugs (r 12.065)
LUG_W = 31;        // deg each lug's width: 6.36 mm at its tip, 5.36 at the boss; one side radial, the other tapered 18 deg
LUG_T = 5.54;      // mm each lug's length along the axis
LUG_DZ = 2.13;     // mm from the end face (not the bead) back to the lugs' near face
G_OD = 19;         // mm the seat gasket (CP19438) outside diameter: 19 by three resellers (not TeeJet)
G_ID = 10;         // mm its inside diameter: 10 (EPDM listing; one Viton listing says 9)
G_T = 3.2;         // mm its free thickness: 3.2 (EPDM listing; others 3 and 3.4)
SQUEEZE = 0.25;    // the gasket is drawn squeezed by this fraction when locked (elastomers are drawn deformed)
// the cap
TURN = 60;         // deg from the gaps to locked
RAMP = 1.0;        // mm the ramp lifts over the turn: the gasket's extra squeeze from first touch to locked
SEAT_W = 36;       // deg the flat lock seat (wider than LUG_W, so the lug rests flat)
TAB_T = 2.4;       // mm the tabs' thickness at the lock seat
CLR = 0.3;         // mm radial and axial clearance to the body (a printed cap on a moulded body)
WALL = 2.0;        // mm skirt wall outside the lug circle
GRIP = true;       // ribs on the skirt
PART = "all";      // cap | gasket | body | all | none, or water: the water inside (drawn, not gated)
POSE = 0;          // 0..1: 0 locked, 0.7 turned back to the gaps, 1 lifted clear
DRAW_CLR = 0.05;   // mm the gasket and lugs are drawn short of the surfaces they press
$fn = 96;

include <../hose-nozzle/swirl.scad>
R_SK = LUG_D / 2 + CLR;                     // skirt bore: the lugs swing in it
R_TABI = BEAD_R + BEAD_H + CLR;             // tabs reach in to the bead (r 10.17, wider than the boss): it has to pass them
R_BODY = max(R_SK + WALL, R_GO + WALL);
G_SQ = G_T * (1 - SQUEEZE);                 // the gasket, locked
R_GS = G_OD / 2 + CLR;                      // the gasket's pocket
R_IN = R_GS - 1.95;                         // the bore through the seat: the ledge the gasket sits under is 1.95 mm (print gate: 2)
// heights, locked, from the mouth (z = 0) up
Z_LUGB = TAB_T + DRAW_CLR + 0.0;            // the lugs' underside rests DRAW_CLR above the lock seat (the seat's top is TAB_T)
Z_LUGT = Z_LUGB + LUG_T;
Z_FACE = Z_LUGT + LUG_DZ;                   // the body's end face
Z_SEAT = Z_FACE + BEAD_H + DRAW_CLR + G_SQ + DRAW_CLR;   // the cap's gasket seat (its ceiling), the gasket squeezed on the bead
Z_TOP = swirl_ztop(Z_SEAT, R_IN);
// the layout round the axis, from a tab's start (angle 0, then 180): a lug enters just clear of it (its centre at -ENTRY), turns TURN,
// riding the ramp up, and rests centred on the flat seat; a 4 deg stop closes the seat. The rest of the circle is open: a lug can go
// in anywhere there and turn until it stops. Drawn locked: the lug's leading side CLR short of the stop.
ENTRY = LUG_W / 2 + CLR / R_SK * 180 / PI + 2;  // deg from a lug's centre to the tab's start when it just clears it
LOCK = TURN - ENTRY;                        // deg the lug's centre rests at, locked, from the tab's start
RAMP_A = LOCK - SEAT_W / 2;                 // deg the ramp runs, from the tab's start to the seat
STOP_A = LOCK + LUG_W / 2 + CLR / R_SK * 180 / PI;   // deg the stop's face, CLR past the locked lug's leading side
TAB_SPAN = STOP_A + 4;                      // deg each tab, its 4 deg stop included
assert(RAMP_A > 5, "TURN is too short for the lug to ride a ramp onto the seat");
assert(SEAT_W > LUG_W + 2, "the seat must be wider than the lug, so it rests flat");
assert(180 - TAB_SPAN > LUG_W + 4, "the open gap must pass a lug");
// the bead's crest presses the gasket near its rim (US 4,527,745: the bead rolls the rim into the cap), so the crest must lie under the
// gasket, and the cap's seat over the crest
assert(G_OD / 2 > BEAD_R + 0.1 && R_IN < BEAD_R && BEAD_R < R_GS && R_IN > G_ID / 2,
  "the bead's crest must lie under the gasket, and the cap's seat over the crest");
assert(min(G_OD / 2, BEAD_R + BEAD_H) - OUT_D / 2 >= 1, "the body's face must press >= 1 mm of the gasket, recess to bead");
assert(LUG_D > NIP_D + 2 && G_OD <= LUG_D, "lugs must stand proud of the boss");
assert(Z_FACE - BOSS_L < -0.5, "the cap's mouth must stop short of the step behind the boss (its near face)");
assert(POSE >= 0 && POSE <= 1);

// one tab, from angle a0 through TAB_SPAN: top at TAB_T - RAMP at its start, rising linearly to TAB_T over RAMP_A, then flat for the
// seat. A tab is the skirt's own wall left standing down to the mouth (the bore is cut round it): it prints on the bed, nothing hangs.
function tab_top(u) = u >= RAMP_A ? TAB_T : TAB_T - RAMP * (1 - max(0, u) / RAMP_A);
module tab_keep(a0) {   // the volume the bore cut must spare, from below the mouth to the tab's top
  n = 48;
  rows = [for (i = [0:n]) let(u = TAB_SPAN * i / n, a = a0 + u, zt = tab_top(u), c = cos(a), s = sin(a))
          [[R_TABI * c, R_TABI * s, zt], [(R_SK + 1) * c, (R_SK + 1) * s, zt], [(R_SK + 1) * c, (R_SK + 1) * s, -1], [R_TABI * c, R_TABI * s, -1]]];
  vnf_polyhedron(vnf_vertex_array(rows, caps=true, col_wrap=true, reverse=true));   // (the profile runs clockwise: reversed, or it is inside out)
}
// the stop: a wall across each tab's far end, from the mouth up to the body's face, that the lug turns against
module stop_keep(a0) {
  zrot(a0 + STOP_A) rotate_extrude(angle=TAB_SPAN - STOP_A) right(R_TABI) translate([0, -1]) square([R_SK + 1 - R_TABI, Z_FACE + 1 - eps]);
}

module cap() {
  difference() {
    union() {
      if (GRIP) cyl(r=R_BODY, h=Z_SEAT, anchor=BOTTOM, texture="trunc_ribs", tex_size=[3, 3], style="min_edge");
      else cyl(r=R_BODY, h=Z_SEAT, anchor=BOTTOM);
      swirl_hull(Z_SEAT, R_IN, R_BODY);
    }
    difference() {                                                                    // the skirt's bore, mouth to face, round the tabs
      down(eps) cyl(r=R_SK, h=Z_FACE + eps, anchor=BOTTOM);
      for (a0 = [0, 180]) { tab_keep(a0); stop_keep(a0); }
    }
    // the gasket pocket: up from the face at R_SK, a 45 deg chamfer in to the gasket, then the seat
    up(Z_FACE - eps) cyl(r1=R_SK, r2=R_GS, h=R_SK - R_GS, anchor=BOTTOM);
    up(Z_FACE - eps) cyl(r=R_GS, h=Z_SEAT - Z_FACE + eps, anchor=BOTTOM);
    up(Z_SEAT - eps) cyl(r=R_IN, h=2 * eps, anchor=BOTTOM);
    swirl_cut(Z_SEAT, R_IN);
  }
}

// the Quick TeeJet outlet, drawn from the numbers measured on TeeJet's model: boss, bead, recess, two lugs (as sectors), the step
LOCK_A = LOCK;                              // deg where a lug's centre rests, locked: the middle of the seat
module body() {
  difference() {
    union() {
      up(Z_FACE - BOSS_L) cyl(d=NIP_D, h=BOSS_L, anchor=BOTTOM);
      up(Z_FACE) top_half(s=60) rotate_extrude() right(BEAD_R) circle(r=BEAD_H, $fn=24);   // the sealing bead, a half-round on the face
      up(Z_FACE - BOSS_L - 1.1) cyl(d=25.654, h=1.1 + eps, anchor=BOTTOM);              // the step, then the turret's collar
      up(Z_FACE - BOSS_L - 1.1 - 6) cyl(d=30.988, h=6 + eps, anchor=BOTTOM);
      for (a = [LOCK_A, LOCK_A + 180]) zrot(a - LUG_W / 2)
        up(Z_LUGB) rotate_extrude(angle=LUG_W) right(NIP_D / 2 - 0.5) square([LUG_D / 2 - NIP_D / 2 + 0.5, LUG_T]);
    }
    up(Z_FACE - 1.63) cyl(d=OUT_D, h=1.63 + BEAD_H + 1, anchor=BOTTOM);               // the end recess (its floor closed, as in TeeJet's model)
  }
}
module gasket() up(Z_FACE + BEAD_H + DRAW_CLR) tube(od=G_OD, id=G_ID, h=G_SQ, anchor=BOTTOM);   // squeezed on the bead

// the body's path relative to the cap: turn back from locked to the gaps (riding the ramp's top under the lug), then out
// (the lug rests on the highest point of the tab under it: the ramp under its leading edge, which is LUG_W/2 ahead of its centre)
function pose_turn(s) = s <= 0.7 ? -TURN * s / 0.7 : -TURN;
function pose_drop(s) = let(lead = LOCK + pose_turn(s) + LUG_W / 2)
  (lead < 0 ? RAMP : TAB_T - tab_top(lead)) + (s <= 0.7 ? 0 : (s - 0.7) / 0.3 * (Z_FACE + 2));
// the water inside: the column through the gasket's hole from the body's recess, and everything inside the cap above its seat
// (the outer shape shrunk 0.5 mm, less the cap). 0.02 above the seat: at 0.01 it met the top of the seat-bore cut (a sliver).
module water() {
  up(Z_FACE - 1.63) cyl(d=G_ID, h=Z_SEAT + 0.1 - (Z_FACE - 1.63), anchor=BOTTOM);
  difference() {
    hull() {
      up(Z_SEAT + 0.02) cyl(r=R_BODY - 0.5, h=max(swirl_zroof(Z_SEAT, R_IN) - Z_SEAT - 0.02, 0.01), anchor=BOTTOM);
      up(Z_TOP - 0.01) cyl(r=R_TIP - 0.5, h=0.01, anchor=BOTTOM);
    }
    cap();
  }
}

module teejet_cap_tip(PART=PART, POSE=POSE, EMIT=false) {
  if (PART == "cap" || PART == "all") cap();
  if (PART == "water") water();
  if (PART == "gasket" || PART == "all") gasket();
  if (PART == "body" || PART == "all") down(pose_drop(POSE)) zrot(pose_turn(POSE)) body();
  if (EMIT) {
    echo("MANIFEST", str("{\"parts\":[\"cap\",\"gasket\",\"body\"],\"bear\":[[\"cap\",\"gasket\"],[\"gasket\",\"body\"],[\"cap\",\"body\"]],",
      "\"moves\":[\"body\"],\"stays\":[\"cap\",\"gasket\"],\"print\":{\"cap\":\"+z\"},\"bought\":[\"gasket\",\"body\"],\"clr\":", CLR, "}"));
    echo("DERIVED", str("d0=", D0, " lo=", LO, " swirl_n=", SWIRL_N, " slot_w=", SLOT_W, " slot_h=", SLOT_H, " ds=", DS, " hs=", HS, " conv=", CONV,
      " ap=", round(SWIRL_AP * 1000) / 1000, " arm=", round(SWIRL_ARM * 1000) / 1000,
      " k=", SWIRL_N > 0 ? round(SWIRL_AP / (DS * D0) * 10000) / 10000 : 0,
      " height=", round(Z_TOP * 100) / 100, " body_d=", round(2 * R_BODY * 100) / 100, " seat_bore=", round(2 * R_IN * 100) / 100,
      " seat_ledge=", round((R_GS - R_IN) * 100) / 100, " gasket_squeeze=", round(G_T * SQUEEZE * 100) / 100, " turn=", TURN, " ramp=", RAMP,
      " lock=", LOCK, " tab_span=", round(TAB_SPAN * 10) / 10,
      // the page moves the body along pose_turn/pose_drop itself, from these (unrounded: its path must match the SCAD's)
      " ramp_a=", RAMP_A, " tab_t=", TAB_T, " lug_w=", LUG_W, " z_face=", Z_FACE));
  }
}
teejet_cap_tip(EMIT=true);
