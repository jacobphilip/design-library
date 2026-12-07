eps = 0.01; // mm: every cut overshoots; every union overlaps.
// C6-28 impact-nozzle: printed stream nozzles for a 3/4 in brass impact sprinkler (2026-10-31): the MAIN nozzle (11/64 in bore on a
// 1/4 NPT male thread) and the SPREADER (1/8 in bore on 1/8 NPT), the pair these heads carry (an economy 30H-pattern head,
// 27 deg trajectory, sold with "11/64 x 1/8" nozzles; Rain Bird's 30H takes a 1/4 NPT nozzle and a 1/8 NPT spreader). NOZZLE picks
// which one is drawn. Drawn as it prints: inlet (the thread's small end) on the bed, the orifice up, so the bore's last stretch is a
// vertical hole and the exit a clean top edge (on the bed, the first layer's squish would close the orifice). Water enters at the
// thread, passes optional straightening VANES, is narrowed by a cone of CONV (included) and leaves a straight LAND of LAND x D.
// SEAL: the tapered pipe thread itself, with PTFE tape; nothing else. Load: pressure on the cone and the
// thread flanks. The port is a stand-in for the head's nozzle port: a female NPT drawn from the same standard, not measured.
// ⚠ ASSUMED, check on the real head before trusting: the thread sizes (the head's seller states none; 1/4 and 1/8 NPT are the 30H's),
// the hex sizes, and TIP_L: how far the tip stands out, which must leave the impact arm's spoon where the brass nozzle left it.
// Measure a brass nozzle's length past the port and its hex before printing. Nothing printed or tested.
// VIEW "nozzle" (the gate's default): one nozzle, NOZZLE, in its port. VIEW "head": both nozzles on a stand-in impact head, drawn to
// place them (a body on a 3/4 in bearing, the range tube at TRAJ, the spreader port under it, the arm and its spoon in front of the
// main nozzle): every size on it is ASSUMED, not measured, and it is there so the gate checks the nozzles clear the head and the spoon.
// POSE 0..1: hand-tight in the port at 0, unscrewed clear at 1 (both nozzles, in VIEW "head").
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
NOZZLE = "main";   // main | spreader
// the main nozzle
M_D = 4.366;       // mm bore: 11/64 in (the head's main nozzle; 9/64 3.572, 5/32 3.969, 3/16 4.763, 13/64 5.159)
M_NPT = 1/4;       // in, the pipe thread
M_INLET_D = 8.6;   // mm bore through the thread, before the cone: wide enough that its three vanes pass a 3.35 mm ball, more than the
                   // strainer's fine holes may be (under 3.175). At 7 mm a 2.7 mm pebble that passed the strainer stuck in 1.2 mm vanes;
                   // at 8 mm (3.07) a strainer allowed 3.16 mm holes (reviews found both)
M_HEX = 14.288;    // mm hex across flats: 9/16 in (ASSUMED: measure the brass one)
M_TIP_L = 4;       // mm from the hex's top to the orifice (ASSUMED: set it so the tip stands where the brass one did)
M_VANES = 3;       // straightening vanes in the inlet bore; 0 = none
// the spreader
S_D = 3.175;       // mm bore: 1/8 in
S_NPT = 1/8;       // in
S_INLET_D = 5;     // mm
S_HEX = 11.113;    // mm hex across flats: 7/16 in (ASSUMED)
S_TIP_L = 3;       // mm (ASSUMED)
S_VANES = 0;       // none: the spreader's job is to pass sand (below)
S_DEFLECT = 20;    // deg the open deflector turns the jet, down and out into a fan; 0 = a plain jet
// ⭐ THE SPREADER IS BUILT NOT TO CLOG (the owner, 2026-10-31: "we typically only run with the primary nozzle because the secondary
// nozzle is too small and plugs up with sand because it has a weird spreader ... it could be built better to have same output but
// not clog"). Same output: the same 1/8 in round bore. The head's chart matches an 11/64 and a 1/8 in orifice at Cd 0.96
// (tools/test_impact_nozzle.py), so a printed bore that discharges like the brass one flows the same; a printed bore's Cd is not
// known until a catch-can test. Not clog: nothing inside is narrower than the orifice (no vanes, no pin, the inlet 5 mm), and the
// spread is made OUTSIDE it, by an open ramp the jet strikes after it has left the hole (a flood nozzle's idea), set back so the gap
// between the ramp and the far lip is the bore plus GRIT: a grain that passes the hole passes the ramp. Untested against sand. NPT
// stops wherever it is tight: snug it, then turn on (within the wrench turns) until the ramp sits on top and the fan goes down.
DEF_W = 5;         // mm the deflector's width across the fan
DEF_T = 1.6;       // mm its thickness
GRIT = 0.3;        // mm the gap from the ramp to the orifice's far lip exceeds the bore by this (the ramp's foot is set back to give it)
// both
LAND = 2;          // straight bore length, in bore diameters (L/D)
CONV = 30;         // deg included angle of the cone into the land (about 30 is best, Li & Kawano); 90 is the print limit
VANE_T = 1.2;      // mm vane thickness (two lines of a 0.6 mm nozzle)
// ⭐ PRINTED WITH A 0.6 mm NOZZLE (the owner, 2026-10-31): nothing thinner than two of its lines; screen with prints.py --nozzle 0.6
LINE = 0.6;        // mm the nozzle these sizes are drawn for
HEX_H = 5;         // mm hex height
NECK = 3.5;        // mm the thread runs on past the standard's L2 to the hex: room for the wrench turns after the clearance is taken up
TIP_WALL = 1.4;    // mm wall round the orifice at the tip
CLR = 0.1;         // mm the male thread is drawn under the standard, all round (room for the tape; a print runs fat)
// the stand-in head (VIEW "head"), mm, ASSUMED: drawn to place the nozzles, not measured on a head
TRAJ = 27;         // deg the range tube's trajectory above level (the head's chart: 27)
S_PORT = 27;       // deg the spreader port's axis above level (unknown; with the ramp at 20 its fan leaves at 7, as the 30H's LAN-1-7 does)
// ⭐ the spreader faces AWAY from the main nozzle, on the back of the head (the owner, 2026-10-31: "Primary and secondary nozzles
// should face opposite directions"): its port is drawn along -x.
BARREL = 55;       // mm from the bearing's axis to the main port's face, along the tube
S_REACH = 34;      // mm from the axis to the spreader port's face, along its axis
Z_TUBE = 50;       // mm the tube's axis crosses the bearing's axis above the riser's top
Z_SPORT = 30;      // mm the spreader port's axis crosses it
SPOON_GAP = 8;     // mm from the main nozzle's exit to the spoon, at rest beside the stream (the brass nozzle's spoon gap is unknown)
VIEW = "nozzle";   // nozzle | head
PART = "all";      // VIEW nozzle: nozzle | port | water | all | none. VIEW head: main | spreader | head | arm | all | none
POSE = 0;          // 0..1: 0 hand-tight, 1 unscrewed clear
// ⭐ PRINTED, THEN FINISHED BY HAND (the owner, 2026-10-31: "I can clean the threads with a die and drill the nozzle for precision").
// BLANK = true draws the part as it is PRINTED: the LAND (the straight bore) DRILL_STOCK under size, a pilot for a fractional drill of
// the bore's own size (11/64 and 1/8 in); the cone is printed to its finished size, so the drill meets it exactly and the land comes out
// LAND x D long. The main is drilled from the orifice (its vanes block the inlet); the spreader from its thread end, through the 5 mm
// inlet (its ramp stands over the orifice). And where the thread goes, a PLAIN TAPER at the thread's major
// diameter plus DIE_STOCK, with a 45 deg lead for the die: a 1/4 or 1/8 NPT die cuts the whole thread. (Printed teeth were finer
// than two 0.4 mm lines on the 1/8 NPT, 27 to the inch; a die cuts a better thread in PETG than the printer lays one.) That is what the printer gets and what prints.py screens. BLANK = false (the default) is the FINISHED part, drilled
// and chased, and what the gates check in its port.
BLANK = false;
DRILL_STOCK = 0.4; // mm the printed bore is under the drill
DIE_STOCK = 0.1;   // mm the printed taper stands over the thread's major diameter, all round
$fn = 64;

// every nozzle size is a function of m: true = the main nozzle, false = the spreader
function nd(m) = m ? M_D : S_D;
function nnpt(m) = m ? M_NPT : S_NPT;
function ninlet(m) = m ? M_INLET_D : S_INLET_D;
function nhex(m) = m ? M_HEX : S_HEX;
function ntip(m) = m ? M_TIP_L : S_TIP_L;
function nvanes(m) = m ? M_VANES : S_VANES;
function ndefl(m) = m ? 0 : S_DEFLECT;

// the pipe thread: ../npt.scad, the shelf's one copy (ASME B1.20.1 on BOSL2's rod, with BOSL2's undersize corrected: see there)
include <../npt.scad>
function trow(m) = npt_row(nnpt(m));
function pitch(m) = npt_pitch(nnpt(m));
function l4(m) = npt_l4(nnpt(m));                     // BOSL2's rod length
function rbig(m) = npt_rbig(nnpt(m));                 // its major radius at the large end
function l1(m) = npt_l1(nnpt(m));                     // hand-tight engagement: the port's face lies this far up the male thread
function thl(m) = npt_l2(nnpt(m));                    // the male thread drawn: the standard's effective length from the small end
function depth(m) = npt_depth(nnpt(m));               // BOSL2's external thread depth
function npt_fixm(m) = npt_fix(nnpt(m));              // mm on the diameter
function rmaj0(m) = rbig(m) + npt_fixm(m) / 2 - l4(m) / 32 - CLR;   // the male's major radius at the small end (the bed)
function rroot0(m) = rmaj0(m) - depth(m);              // and its root: the thinnest the inlet wall gets
function rneck(m) = rmaj0(m) + zhex(m) / 32;           // the thread's major radius at the hex, where it ends
function zhex(m) = thl(m) + NECK;
function zexit(m) = zhex(m) + HEX_H + ntip(m);
// the ramp's foot, from the axis: far enough out that the gap square to the ramp, from it to the orifice's far lip, is D + GRIT
function defx(m) = (nd(m) + GRIT) / cos(ndefl(m)) - nd(m) / 2;
function defh(m) = ndefl(m) > 0 ? (defx(m) + nd(m) / 2) / tan(ndefl(m)) + 1 : 0;   // the ramp tall enough to cross the whole jet
function rtip(m) = ndefl(m) > 0 ? max(nd(m) / 2 + TIP_WALL, norm([DEF_W / 2, defx(m) + DEF_T]) + 0.3)
                                : nd(m) / 2 + TIP_WALL;                             // the ramp stands on the tip
function coneh(m) = (ninlet(m) - nd(m)) / 2 / tan(CONV / 2);
function zland(m) = zexit(m) - LAND * nd(m);           // the land's foot
function zconv(m) = zland(m) - coneh(m);               // the cone's foot: the inlet bore ends here
function vanetop(m) = zconv(m) - 1;
function turns(m) = (l1(m) + 0.5) / pitch(m);          // unscrewed: the small end clears the port's face by 0.5 mm
// turns past hand-tight before the hex meets the port's face, after the taper has taken up CLR (16 x 2 CLR of travel)
function wrench(m) = (zhex(m) - depth(m) - l1(m) - 32 * CLR) / pitch(m);   // to the 45 deg fill under the hex

assert(POSE >= 0 && POSE <= 1 && (VIEW == "nozzle" || VIEW == "head") && (NOZZLE == "main" || NOZZLE == "spreader"));
assert(CONV >= 15 && CONV <= 90 && LAND >= 0.5 && LAND <= 6, "CONV 15-90 (90 is the print limit), LAND 0.5-6");
assert(TIP_WALL >= 2 * LINE && VANE_T >= 2 * LINE && DEF_T >= 2 * LINE && GRIT >= 0, "tip wall, vanes and ramp at least two of the nozzle's lines");
for (m = [true, false]) {
  assert(!is_undef(trow(m)), "NPT must be 1/8, 1/4 or 3/8");
  assert(nd(m) >= 1 && nd(m) < ninlet(m) - 0.8, "the bore must be at least 1 mm and 0.8 mm narrower than the inlet");
  assert(ninlet(m) / 2 + 1.2 <= rroot0(m), "the inlet bore leaves less than 1.2 mm of wall under the thread's root");
  assert(zconv(m) >= 1, "the cone and land don't fit: lengthen TIP_L, or shorten LAND, or open CONV");
  assert(rtip(m) <= nhex(m) / 2 - 0.5, "the tip is wider than the hex");
  assert(nhex(m) / 2 >= rneck(m) + 0.2, "the hex flats must stand proud of the thread, or a wrench cannot pass it on");
  assert(wrench(m) >= 2, "fewer than two turns past hand-tight before the hex meets the port: lengthen NECK");
  assert(ndefl(m) == 0 || (ndefl(m) >= 5 && ndefl(m) <= 30), "the deflector's ramp leans 5-30 deg (past that its foot leaves the tip)");
  assert(nvanes(m) == 0 || (vanetop(m) > 3 && VANE_T >= 2 * LINE &&
         nvanes(m) * VANE_T * ninlet(m) / 2 < 0.35 * PI * ninlet(m) * ninlet(m) / 4), "vanes need 3 mm of inlet bore and must leave 65 % of it open");
}

// the male thread: the rod turned end for end (a rotation, so it stays right-handed), small end on the bed, cut at the effective length.
// The port is cut with the same rod at full size, so the two match in taper and phase and differ by CLR all round. (BOSL2's
// internal=true mask tapers the other way in the rod's own frame, for a fitting's mouth at its top: turned over, it crossed the male.)
// npt_threaded_rod's own geometry (BOSL2 f1493a8: its external profile, length and taper), built on generic_threaded_rod with the
// standard's diameter: npt_threaded_rod has no `undersize` in an older BOSL2 (9c94017, still pinned by some CAD installs), where it was dropped with only a
// warning and the male fused with its port. generic_threaded_rod takes the same arguments in both.
module rod(m, under) npt_rod(nnpt(m), under);
function rmajn(m) = npt_rmajn(nnpt(m));               // the standard major radius at the small end
// the thread runs all the way up to the hex: a plain neck at the thread's major diameter would stop the port's face at L2, and
// leave the wrench turns counted below (to the hex) unreachable (a review of C6-29 found the same neck there)
module male(m) {
  if (BLANK) {                                                  // the plain taper for the die, its small end chamfered 45 deg
    r0 = rmajn(m) + DIE_STOCK;
    up(eps) cyl(r1=r0 + depth(m) / 32 - depth(m), r2=r0 + depth(m) / 32, h=depth(m), anchor=BOTTOM);   // 45 deg, meeting the taper
    up(depth(m)) cyl(r1=r0 + depth(m) / 32, r2=r0 + zhex(m) / 32, h=zhex(m) - depth(m) + eps, anchor=BOTTOM);
  } else intersection() {
    rod(m, 2 * CLR);
    up(eps) cyl(r=rbig(m) + 1, h=zhex(m), anchor=BOTTOM);
  }
}

module nozzle(m) {
  d = nd(m);
  land = d - (BLANK ? DRILL_STOCK : 0);          // the printed land: the drill's pilot in a blank
  inlet = ninlet(m);
  difference() {
    union() {
      male(m);
      up(zhex(m) - depth(m)) cyl(r1=rneck(m) - depth(m), r2=rneck(m), h=depth(m) + eps, anchor=BOTTOM);   // 45 deg over the last groove, under the hex
      intersection() {                                                             // the hex, its underside chamfered 45 deg
        up(zhex(m)) cyl(d=nhex(m) / cos(30), h=HEX_H, $fn=6, anchor=BOTTOM);
        up(zhex(m) - eps) cyl(r1=rneck(m), r2=rneck(m) + HEX_H + eps, h=HEX_H + eps, anchor=BOTTOM);
      }
      hull() {                                                                     // the tip, narrowing to the orifice
        up(zhex(m) + HEX_H - eps) cyl(d=nhex(m), h=eps, anchor=BOTTOM);
        up(zexit(m) - eps) cyl(r=rtip(m), h=eps, anchor=BOTTOM);
      }
    }
    difference() {                                                                 // the bore, less the vanes
      union() {
        down(eps) cyl(d=inlet, h=zconv(m) + 2 * eps, anchor=BOTTOM);
        up(zconv(m)) cyl(d1=inlet, d2=d, h=coneh(m) + eps, anchor=BOTTOM);
        up(zland(m)) cyl(d=land, h=zexit(m) - zland(m) + 2 * eps, anchor=BOTTOM);
      }
      if (nvanes(m) > 0) for (i = [0:nvanes(m) - 1]) zrot(i * 360 / nvanes(m))
        down(1) cuboid([inlet / 2 + 0.5, VANE_T, vanetop(m) + 1], anchor=BOTTOM+LEFT);
    }
  }
  if (ndefl(m) > 0) deflector(m);   // outside the bore's difference(): nothing is cut into the hole
}

// the spreader's open ramp: a wall standing on the tip beside the orifice (+x), its face leaning DEFLECT over the jet, so the jet runs
// up it and leaves toward -x as a fan. It leans DEFLECT from vertical as printed: no support.
module deflector(m) {
  x0 = defx(m);
  hull() {
    translate([x0, -DEF_W / 2, zexit(m) - eps]) cube([DEF_T, DEF_W, eps]);
    translate([x0 - defh(m) * tan(ndefl(m)), -DEF_W / 2, zexit(m) + defh(m) - eps]) cube([DEF_T, DEF_W, eps]);
  }
}

// a nozzle port (bought, a stand-in): female NPT from the same standard, its face at L1 up the male (hand-tight); below the thread,
// the tube's bore. `len` long from its face back.
module port(m, len=12) {
  difference() {
    up(l1(m) - len) cyl(r=rbig(m) + 3, h=len, anchor=BOTTOM);
    rod(m, 0);
    up(l1(m) - len - eps) cyl(r=rmaj0(m) + CLR, h=len - l1(m) + eps, anchor=BOTTOM);   // the bore under the thread's small end
  }
}

// the water in the nozzle: a solid of revolution inside the walls everywhere, less the nozzle; leaves the bore round the vanes
module water(m) {
  difference() {
    hull() {
      up(0.02) cyl(d=ninlet(m) + 1, h=max(zconv(m) - 0.02, 0.01), anchor=BOTTOM);
      up(zexit(m) - 0.03) cyl(d=nd(m) + 1, h=0.01, anchor=BOTTOM);
    }
    nozzle(m);
  }
}

// ---- the stand-in head (VIEW "head"): the riser's top at z = 0, both nozzles pointing +x
function dir(a) = [cos(a), 0, sin(a)];
P_MAIN = [0, 0, Z_TUBE] + BARREL * dir(TRAJ);          // the main port's face
P_SPR = [0, 0, Z_SPORT] + S_REACH * dir(S_PORT);       // the spreader port's face, in its own half-plane (+x); the head turns it to -x
P_EXIT = P_MAIN + (zexit(true) - l1(true)) * dir(TRAJ);        // the main nozzle's orifice
P_SEXIT = P_SPR + (zexit(false) - l1(false)) * dir(S_PORT);    // the spreader's
// a nozzle-frame object (axis +z, the port's face at z = L1) placed on its port: its axis along `a`, the face at p. The spreader's
// frame is turned half round its axis, port and nozzle together (their threads stay in phase), so its ramp is on top and the fan goes
// down; and the whole of it is turned half round the bearing's axis, so it faces back
module on_port(p, a, m) zrot(m ? 0 : 180) translate(p) yrot(90 - a) zrot(m ? 0 : 180) down(l1(m)) children();

module head() {
  down(14) cyl(d=26.67, h=14 + eps, anchor=BOTTOM);                                 // the 3/4 in riser's top (drawn plain)
  up(0) cyl(d=32, h=20, anchor=BOTTOM);                                            // the bearing
  difference() {
    union() {
      up(20 - eps) cyl(d1=30, d2=24, h=Z_TUBE - 20 + 8, anchor=BOTTOM);             // the body
      hull() {                                                                      // the range tube, to the main port
        translate([0, 0, Z_TUBE]) yrot(90 - TRAJ) cyl(d=18, h=1, anchor=BOTTOM);
        translate(P_MAIN - 12 * dir(TRAJ)) yrot(90 - TRAJ) cyl(d=18, h=1, anchor=BOTTOM);
      }
      zrot(180) hull() {                                                            // the spreader's boss, on the back
        translate([0, 0, Z_SPORT]) yrot(90 - S_PORT) cyl(d=14, h=1, anchor=BOTTOM);
        translate(P_SPR - 10 * dir(S_PORT)) yrot(90 - S_PORT) cyl(d=14, h=1, anchor=BOTTOM);
      }
    }
    on_port(P_MAIN, TRAJ, true) up(l1(true) - 12 - eps) cyl(r=rbig(true) + 1, h=14, anchor=BOTTOM);
    on_port(P_SPR, S_PORT, false) up(l1(false) - 10 - eps) cyl(r=rbig(false) + 1, h=12, anchor=BOTTOM);   // (on_port turns it back)
  }
  on_port(P_MAIN, TRAJ, true) port(true, 12);
  on_port(P_SPR, S_PORT, false) port(false, 10);
  up(Z_TUBE + 8 - eps) cyl(d=6, h=Z_ARM + 8 - Z_TUBE - 8, anchor=BOTTOM);          // the arm's pivot pin
}

// the arm, at rest: from the pin out over the main nozzle to a spoon SPOON_GAP past its exit, beside the stream (+y), and a
// counterweight behind. The arm swings about the pin: with POSE it swings 60 deg aside, or the main nozzle unscrews into the spoon.
Z_ARM = Z_TUBE + 50;           // above the main nozzle's hex
module arm() {
  x_sp = P_EXIT[0] + SPOON_GAP * cos(TRAJ);
  difference() {
    union() {
      translate([0, 0, Z_ARM]) cyl(d=12, h=8, anchor=BOTTOM);                       // the hub, round the pin
      translate([-28, -4, Z_ARM]) cube([x_sp + 28 + 4, 8, 6]);                      // the bar
      translate([x_sp, 4, P_EXIT[2] + SPOON_GAP * sin(TRAJ) - 6]) cube([4, 3, Z_ARM + 6 - P_EXIT[2] - SPOON_GAP * sin(TRAJ) + 6]);   // the leg
      translate([x_sp - 2, 2.5, P_EXIT[2] + SPOON_GAP * sin(TRAJ) - 8]) cube([10, 4, 10]);          // the spoon, beside the stream
      translate([-34, -6, Z_ARM - 4]) cube([10, 12, 12]);                           // the counterweight
    }
    up(Z_ARM - 1) cyl(d=6.4, h=12, anchor=BOTTOM);
  }
}

module impact_nozzle(PART=PART, POSE=POSE, EMIT=false) {
  if (VIEW == "nozzle") {
    m = NOZZLE == "main";
    if (PART == "nozzle" || PART == "all") up(pitch(m) * turns(m) * POSE) zrot(360 * turns(m) * POSE) nozzle(m);   // unscrewing a right-hand thread
    if (PART == "water") water(m);
    if (PART == "port" || PART == "all") port(m);
  } else {
    for (m = [true, false]) if (PART == (m ? "main" : "spreader") || PART == "all")
      on_port(m ? P_MAIN : P_SPR, m ? TRAJ : S_PORT, m) up(pitch(m) * turns(m) * POSE) zrot(360 * turns(m) * POSE) nozzle(m);
    if (PART == "head" || PART == "all") head();
    if (PART == "arm" || PART == "all") zrot(60 * POSE) arm();   // swung aside to take the nozzles out, as on a real head
  }
  if (EMIT) {
    m = NOZZLE == "main";
    if (VIEW == "nozzle")
      echo("MANIFEST", str("{\"parts\":[\"nozzle\",\"port\"],\"bear\":[[\"nozzle\",\"port\"]],\"moves\":[\"nozzle\"],\"stays\":[\"port\"],",
        "\"print\":{\"nozzle\":\"+z\"},\"bought\":[\"port\"],\"clr\":", CLR, "}"));
    else
      echo("MANIFEST", str("{\"parts\":[\"main\",\"spreader\",\"head\",\"arm\"],\"bear\":[[\"main\",\"head\"],[\"spreader\",\"head\"]],",
        "\"moves\":[\"main\",\"spreader\",\"arm\"],\"stays\":[\"head\"],\"bought\":[\"head\",\"arm\"],\"clr\":", CLR, "}"));
    echo("DERIVED", str("nozzle=", NOZZLE, " d0=", nd(m), " npt=", nnpt(m), " pitch=", pitch(m), " inlet_d=", ninlet(m), " land=", LAND * nd(m),
      " conv=", CONV, " vanes=", nvanes(m), " deflect=", ndefl(m), " height=", zexit(m), " hex=", nhex(m), " proud=", zexit(m) - l1(m),
      " l1=", l1(m), " thread_l=", thl(m), " wrench_turns=", round(wrench(m) * 10) / 10, " turns=", turns(m),
      " wall=", round((rroot0(m) - ninlet(m) / 2) * 100) / 100,
      // the head view: both nozzles' sizes and where they leave the head (mm, the riser's top at 0), for the page's water
      " m_d=", M_D, " s_d=", S_D, " traj=", TRAJ, " s_port=", S_PORT, " s_deflect=", S_DEFLECT,
      // the spreader's exit is given in its own half-plane: on the head it is at -sexit_x, facing back
      " exit_x=", P_EXIT[0], " exit_z=", P_EXIT[2], " sexit_x=", P_SEXIT[0], " sexit_z=", P_SEXIT[2], " spreader_faces=back",
      " blank=", BLANK, " drill_main=", M_D, " drill_spreader=", S_D, " pilot_main=", M_D - DRILL_STOCK, " pilot_spreader=", S_D - DRILL_STOCK));
  }
}
impact_nozzle(EMIT=true);
