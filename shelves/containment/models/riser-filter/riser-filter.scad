eps = 0.01; // mm: every cut overshoots; every union overlaps.
// C6-29 riser-filter: a printed strainer coupling between an irrigation riser and its impact head (2026-10-31). The owner: "some sort
// of filter that i could print and install in the riser or between the riser and the sprinkler. something coned shaped so if a mouse
// or frog gets in water may still flow around it but it will prevent a rock or pebble from getting into the sprinkler and clog a
// nozzle", then "go ahead with the filter between the riser and sprinkler", then "the riser is female so the bottom of the filter needs
// to be male". So: a 3/4 in NPT MALE nipple at the bottom, into the riser's female fitting, and a 3/4 in NPT FEMALE top that the
// head's bearing (male, RK-32) screws into, with a chamber between. It goes in where the head was: unscrew the head, screw this in,
// screw the head into it.
// Drawn in use, water rising (+z), the riser below. Water comes up the riser into a SUMP, then through round HOLES in a CONE that
// points down into it (apex upstream), into the cone's inside and on up to the head, whose socket hangs down inside the cone. Whatever the water carries into the chamber (a
// pebble, a mouse, a frog) is pushed against the outside of the cone, where it closes only the holes it covers; the rest keep passing
// water. ⭐ AS SHORT AS IT CAN BE (the owner: "make it as short as possible. I already hit enough sprinklers with the spray boom"): a
// 45 deg cone (the print limit) dropped into the flare below the chamber, so there is no sump: with the water off, what the cone held
// falls back down the riser, and the next start brings it back to the cone. Clean it by unscrewing it and rinsing it. ⭐ IT DRAINS (the
// owner, 2026-10-31: "risers need to drain for frost"): every face below the cone falls at 45 deg to the bore, so the riser takes the
// water back, and with it what the screen held (he pulls end plugs and drains the lines, which takes it out). The water left
// standing is the cup inside the cone's solid nose, about a third of a millilitre, open above, so ice rises out of it; and, as in any
// pipe joint, a few drops in the threads, which in a stack sit inside the O-ring (about 0.2 mL a joint, a review found). The holes are
// HOLE_D across, under the smallest nozzle (the spreader's 1/8 in, 3.175 mm): anything that passes a round hole is under HOLE_D
// across in both directions, so it passes a round bore wider than that. (Slots did not: a 5 x 5 x 1 mm flake passes a 2.5 x 8 mm
// slot edge-on and not the nozzle, a review found.) Their open area is OPEN_RATIO times the pipe's bore. ⚠ It protects the head from
// what reaches the chamber: a mouse lodged in the riser itself, below it, blocks the riser. The chamber is a pressure vessel at the
// line's pressure: its wall is checked in DERIVED (Lamé's thick-wall hoop stress).
// SEAL: the two pipe threads, with PTFE tape. Load: the line's pressure on the chamber; the cone sees only the drop across it (all
// of the line's pressure only if it were blocked whole). PRINTED UPSIDE DOWN (MANIFEST print -z): the cone then rises from its base
// at the wall, every roof is 45 deg or steeper, nothing needs support. BLANK prints the threads to be cut by hand, as C6-28's nozzles
// are: the nipple as a plain taper for a 3/4 NPT DIE, the top as a plain bore at the tap drill (59/64 in) for a 3/4 NPT TAP. The
// riser's fitting and the head are stand-ins from the standard.
// ⚠ ASSUMED: the pebble size worth stopping (the spreader's bore), the cone's open area under a mouse, ASA's long-term strength in
// sun and water. ⚠ The threads: print BLANK and cut them with the die and the tap. The threads drawn (BLANK false) are the cut ones
// for the gates; they are made from the same rod the stand-ins are drawn from, which hides any error in it, and a printed female's
// crest clearance against a real male is small (a review found 0.014 mm at L1): a printed thread is not the fit, the die and tap are.
// Nothing printed or tested. POSE 0..1: the head hand-tight at 0, unscrewed clear at 1.
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
include <../npt.scad>
NPT_SIZE = 3/4;    // in, both ends: a male nipple below (into the riser's fitting), a female top (the head's bearing)
CH_D = 68;         // mm chamber bore, round the cone (wide, so a thick cone with a solid nose still has 3 x the pipe's area in holes)
WALL = 4;          // mm chamber wall: Lamé's stress at PSI_MAX under 10 MPa (at the grip grooves' floors, its thinnest)
// LIGHT AND GRIPPED (the owner, 2026-10-31: "reduce material and add vertical grooves to make it easier to screw on and off by hand
// without tools"): the outside follows the inside. The bottom is a NECK as wide as the joint needs, and a 45 deg taper (the print
// limit) runs out from it to the chamber, parallel to the flare; the top tapers in at 45 deg from the chamber to a top face as wide as
// the cone's fill leaves it; where the chamber is round, a grip band of GRIP_N round-bottomed vertical grooves, cut GRIP_D into lands
// standing proud of the wall, so the wall is never under WALL.
GRIP_N = 18;       // vertical grooves round the grip band
GRIP_R = 4;        // mm their radius: about a fingertip's
GRIP_D = 2;        // mm their depth, into lands that stand GRIP_D off the wall
// A STRONG NIPPLE (the owner, 2026-10-31: "Looks too weak at around male end"). The nipple is where a side hit on the head bends it
// hardest, across the print's layers. Its bore is BORE_D, under the pipe's 20.9 mm, so the wall under the thread's roots is thick;
// and the thread's last groove, the notch at the shoulder, is filled with a 45 deg fillet that fits the countersink a fitting's
// mouth has (ASME B1.20.1 countersinks internal threads 90 deg included, to the major diameter at the face; the top here has one)
BORE_D = 15.5;     // mm the bore through the nipple: 0.55 of the pipe's area; the nozzles, far smaller, set the flow. 9.1 gal/min is
                   // 1.67 m/s in 3/4 in Sch 40, and up to 13 m/s while a drained riser fills (the air can only leave through the two
                   // nozzles), so any stone that fits the riser comes up it. The owner's pebbles are pea-size, under 10 mm (2026-10-31):
                   // they pass the bore and stop on the cone. A stone of 15.5 to 20.9 mm (the riser's bore) would stop in the nipple's
                   // mouth and cut off the head. (It was 14 mm, from "0.67 m/s in the riser", an arithmetic error: that jammed 14 to
                   // 20.9 mm.) 15.5 keeps 3.8 mm under the roots a die cuts (the standard's, deeper than BOSL2 draws: at 16 it was 3.56,
                   // a review found), and the nipple's pull under the stone's blow and the surge under SIG_T.
CONE_HALF = 45;    // deg the cone's half-angle from its axis: 45 is the flattest that prints, and the shortest
CONE_T = 5.4;      // mm the cone's wall, nine lines of a 0.6 mm nozzle, so a stone racing up the riser can't break it (the owner,
                   // 2026-10-31: "make the cone thicker/stronger so that a rock or pebble racing up the riser can't damage the screen").
                   // Each mm thicker costs 1.41 mm of height: the head's socket hangs down to the cone's inner face (with the roof it had
                   // cost none, a review found). It can't be thicker at the tip
                   // than at the base: a 45 deg outer face printed apex-up leaves an inner face no flatter than 45 deg.
HOLE_D = 2.8;      // mm hole diameter: what passes a round hole passes the spreader's 3.175 mm bore
WEB = 1.3;         // mm between rows of holes, along the side (a full pitch HOLE_D + WEB apart); round a row WEB_IN at the inner face
                   // governs, where the holes crowd
// ⭐ PRINTED WITH A 0.6 mm NOZZLE (the owner, 2026-10-31: "idealy i want to print with an 0.6mm nozzle"): no wall, web or tip thinner
// than two of its lines. Screen it with prints.py --nozzle 0.6.
LINE = 0.6;        // mm the nozzle these sizes are drawn for
WEB_IN = 2 * LINE; // mm between holes at the cone's INNER face, at least: holes square to the wall crowd together there
// ⭐ STAGES (the owner: "two stacked up. multiple filters with multiple levels of filtration"): the nipple of one screws into the top
// of the one below, so they stack. ROLE "coarse" is a first stage: holes up to 8 mm, to hold what is big (a mouse, a frog, a pebble)
// off the fine stage above it; it does not protect a nozzle by itself. ROLE "fine" (the default) has holes under the smallest nozzle.
ROLE = "fine";     // fine | coarse
TIP = 13;          // mm along the side from the apex left solid, at least: the nose the bore's stones strike lies over no hole (the
                   // rows start further out on a steep cone, see TIP_S)
R_NOSE = 3;        // mm the nose's round: a sphere tangent to the cone, so a hit is taken on a ball, not crushed into a point
STONE_D = 10;      // mm the biggest pebble the owner has found in a head ("pea-size, under 10 mm", 2026-10-31): held on the nose, it
                   // must leave the water THROAT_A round it
THROAT_A = 95;     // mm² the passage round that pebble, held on the nose: 95 % of the head's flow (gap Cd 0.7 and the nozzles' 21.7 mm²
                   // CdA, ASSUMED). A stone of 12 to 16 mm, bigger than any the owner has found, seals more of the bore
P_HIT = 2800;      // N the stone the cone is sized for: the biggest round one that passes the bore (15.5 mm, quartz, 5.2 g), at the
                   // start-up fill's 24 m/s in the bore (13.1 m/s in the riser, the air leaving the nozzles choked, x (20.93/15.5)²), on
                   // the nose: 2.5 kN
                   // fully plastic (ESTIMATED: an estimate, not a bound, since the air ahead also compresses; ASA's hardness ASSUMED
                   // 150 MPa). At the most 50 psi can give water, 26.3 m/s, it is 2.7 kN: tools/test_riser_filter.py checks that
                   // against the sheet's strength unfactored. Every hit dents the nose (a pea-size pebble 0.6-0.7 mm); none reaches a
                   // hole. Not carried: a pebble twice as long as wide (twice the mass, over the factored allowances, under the sheet's
                   // own), and the hammer of a stone over about 11 mm that closes the bore against the nose. The owner's are under 10
SIG_C = 20;        // MPa the plastic's allowance in compression across its layers: the ASA maker's 40 MPa bending across layers, / 2
SIG_T = 15.5;      // MPa and in tension across them, for a blow: the sheet's 31 MPa tensile across layers, / 2
SUMP = 3;          // mm the cone's tip stands above where the flare starts (the bore below it is the way back down the riser)
SOCK_GAP = 4;      // mm the channel between the head's socket, hung down inside the cone, and the cone's inner face, square to them
CLR = 0.1;         // mm the nipple's thread is drawn under the standard, all round
TOP_CLR = 0.15;    // mm the female top's thread is drawn over it: a little looser than the nipple, so two printed stages close face to
                   // face before their threads wedge (printed holes run small)
BLANK = false;     // true: what PRINTS: the nipple a plain taper for the die, the top a plain bore at the tap drill. ⚠ Run the tap
                   // no deeper than TAP_MAX (DERIVED tap_max, 25 mm): past it the tap's tip reaches the cone, sunk under the socket
TAP_DRILL = 23.42; // mm 59/64 in, the 3/4 NPT tap drill
HEAD_TURNS = 1;    // turns past hand-tight for the brass head into the printed top, with tape: a brass taper wedges the printed female's
                   // layers apart for as long as it is in. 1 turn is about 7 MPa round the thread, under the 10 the chamber is held to;
                   // 2 turns (the usual into metal) about 14 (tools/test_riser_filter.py, test 17)
DIE_STOCK = 0.1;   // mm the nipple's printed taper stands over the thread's major diameter, all round
PSI_MAX = 150;     // psi the chamber and the joints are checked at: the start-up surge (the owner, 2026-10-31: "When the irrigation
                   // system first starts up, the pressure at the end of the line gets pretty intense"). ASSUMED 3 x 50 psi running:
                   // no surge was measured. A gauge with a max needle at a line's end would tell.
// ⭐ SOLID JOINTS (the owner: "make sure they can screw tight together and two screw tight together like a solid unit with no space in
// between"): a tapered thread stops wherever it wedges, and left a gap between stages. Now each stage's body has a SHOULDER, SEAT_TURNS
// past hand-tight up the nipple, that comes down on the next stage's top face (or the riser fitting's): the faces meet, and an O-RING
// in a groove in the shoulder seals them face to face, so the joint seals whether the printed threads do or not. At the shoulder the
// threads are snug, not jammed (2 turns of taper is 0.11 mm on the radius, under the 2 x CLR drawn), so the faces always close.
// Two turns past hand-tight is also the usual make-up for a plastic pipe thread into metal (finger-tight plus one to two turns), so on
// the riser's fitting the taper is tight when the shoulder lands. If a print runs fat and two stages wedge before their faces meet,
// raise TOP_CLR (the female top's clearance) or run a 3/4 NPT tap into the top once.
SEAT_TURNS = 2;    // turns past hand-tight where the shoulder lands: a tapered thread's usual wrench make-up
OR_ID = 31.42;     // mm the O-ring: AS568-124 (1.237 x 0.103 in), EPDM 70A for water and sun. (Named -128 at first: that is 1.487 in,
                   // too big for the groove; a review found it, and the AS568 tables agree: -124 1.237, -127 1.424, -128 1.487.)
OR_CS = 2.62;      // mm its cross-section
GROOVE_D = 1.95;   // mm the groove's depth: 26 % squeeze (face seal, 0.103 in cross-section: 0.075-0.080 in deep)
GROOVE_W = 3.6;    // mm the groove's width (0.140-0.145 in for this cross-section)
FLOW_GPM = 9.1;    // gal/min through it (the RK-32's 11/64 x 1/8 pair at 50 psi, its chart)
PART = "all";      // filter | riser | head | oring | all | none (VIEW "stack": lower | upper | oring | all)
VIEW = "one";      // one: a stage on its riser under its head. stack: two stages screwed shoulder to shoulder, the O-ring between
POSE = 0;          // 0..1: the head hand-tight at 0, unscrewed clear at 1
$fn = 96;

P_ = npt_pitch(NPT_SIZE);
L1 = npt_l1(NPT_SIZE);
R_THR = npt_rmajn(NPT_SIZE) + CLR + 3.5 * P_ / 32;   // the female's major radius a little past where a tight male's small end reaches
R_CH = CH_D / 2;
Z_B = L1 + 3 * P_;                          // the top female thread's depth, from the face to past the head's tight small end
// the nipple: its small end at z = 0, threaded all the way up to the body. The riser's fitting is hand-tight with its face L1 up the
// thread; the body stands far enough above that for 2.5 wrench turns after the taper takes up the clearance (32 x CLR of travel).
// (A plain neck at the thread's major diameter above L2 stopped the fitting's face at L2: about 1.1 turns, a review found.)
L2 = npt_l2(NPT_SIZE);
Z_BODY = L1 + SEAT_TURNS * P_;              // the shoulder: where the next stage's (or the fitting's) face lands, SEAT_TURNS past hand-tight
R_GO = (OR_ID + 2 * OR_CS) / 2 + 0.05;      // the groove's outer radius: the O-ring sits against it (pressure from inside pushes it out)
R_GI = R_GO - GROOVE_W;                     // its inner radius
R_NIP = npt_rmajn(NPT_SIZE) - CLR;          // the nipple's major radius at its small end
R_BORE = BORE_D / 2;                        // the bore through it
R_MAJS = R_NIP + Z_BODY / 32;               // the nipple's major radius at the shoulder
FIL = npt_depth(NPT_SIZE);                  // the fillet: 45 deg, from the major radius at the shoulder down to the root
FIL_IN = 0.3;                               // mm the fillet's top kept in from the major diameter: a fitting a turn small, its thread
                                            // truncated to the limit, still clears it (0.016 mm did not, a review found)
R_FIL = R_MAJS - FIL;                       // the thread's root radius where the fillet ends
// the nipple's strength is worked at the roots a 3/4 NPT die cuts (or a fitting's crests press in): the standard's, h = 0.8 p
R_ROOT0 = npt_rroot0(NPT_SIZE);             // the root radius at the small end
R_SEC = R_ROOT0 + (Z_BODY - FIL) / 32;      // the root just under the fillet, up the taper: the nipple's thinnest section in bending
NIP_Z = PI / 4 * (pow(R_SEC, 4) - pow(R_BORE, 4)) / R_SEC;   // mm³ its section modulus there
NIP_Z_WAS = PI / 4 * (pow(R_SEC, 4) - pow(R_NIP - npt_depth(NPT_SIZE) - 2, 4)) / R_SEC;   // with the bore of before (19.45 mm: a
                                                                                           // 2 mm wall under the roots BOSL2 draws)
Z_SUMP = Z_BODY + (R_CH - R_BORE);          // the 45 deg flare to the chamber: the chamber's full width from here
Z_APEX = Z_BODY + SUMP;                     // the cone's (virtual, sharp) apex, down in the flare
H_NOSE = SUMP + R_NOSE * (1 / sin(CONE_HALF) - 1);   // the rounded nose's lowest point, above the bore's top
H_CONE = R_CH / tan(CONE_HALF);
Z_BASE = Z_APEX + H_CONE;                   // the cone's base, where it meets the wall
R_ROOF = R_CH - CONE_T / cos(CONE_HALF);    // where the cone's inner face meets the wall: the cavity's ceiling starts here
// ⭐ THE HEAD'S SOCKET SUNK INTO THE CONE (the owner, 2026-11-01: "i think we could make it shorter by pushing the female threads
// down into the cone"). The female thread hangs down inside the cone as a TUBE whose outside runs parallel to the cone's inner face,
// SOCK_G off it: water from the top rows of holes runs down that channel, round the tube's foot and up into the head; water from the
// rows below it goes straight in. Above the cone's base the top is solid and holds the female thread whole: it is cut only to L1, the
// plain bore past it (R_THR) clearing a male wrenched in further, so the head's whole thread, and its wedge, are in the solid top (about
// 14 MPa at 2 turns past hand-tight, 14.7 in the old 9 mm neck; see HEAD_TURNS). The tube below is a plain bore, WALL thick at its
// foot, and carries no thread load (a review found the wording had it round the thread). The
// tube touches nothing below: a stone's blow on the nose still goes cone, base, wall. The channel's top, under the solid top, is closed,
// so it keeps a little air when the line fills (about 2.7 mL, 0.6 at 50 psi: a band under 1 mm deep at the top of the last row's
// holes; with the pocket outside the cone under the fill, which it always had, about 3.9 mL, 0.9 at 50 psi); everything in it falls to
// the bore when it drains. (A 45 deg roof up to a neck above the cone, before, made the part 17 mm taller.)
Z_I = Z_APEX + CONE_T / sin(CONE_HALF);     // the cone's inner apex
SOCK_G = max(SOCK_GAP, HOLE_D + 1);         // the channel, square to the faces: wider than a hole, so what passes a hole passes it
function r_in(z) = (z - Z_I) * tan(CONE_HALF);              // the cone's inner face, its radius at z
function r_tube(z) = r_in(z) - SOCK_G / cos(CONE_HALF);     // the tube's outside, parallel to it
// the top face: as low as WALL round the thread at the tube's foot allows; never lower than the hand-tight length over the cone's
// base; never higher than the whole socket over it (a coarse stage's wide channel leaves no room for a tube: the socket's foot then
// opens straight into the cavity's ceiling)
Z_TOP = max(Z_BASE + L1, min(Z_I + (R_THR + WALL + SOCK_G / cos(CONE_HALF)) / tan(CONE_HALF) + Z_B, Z_BASE + Z_B));
Z_SB = Z_TOP - Z_B;                         // the socket's foot: the tube's end, open into the cone
TUBE = Z_SB < Z_BASE - LINE;                // whether the socket hangs into the cone (by a line or more: less is a sliver, a review found)
TAP_MAX = Z_TOP - (Z_I + TAP_DRILL / 2 / tan(CONE_HALF));   // mm down from the top face where a tap's tip would meet the cone
CHANNEL_A = PI * (2 * r_tube(Z_SB) + SOCK_G * cos(CONE_HALF)) * SOCK_G;   // mm² the channel at the tube's foot, square to it
R_WALL = R_CH + WALL;                       // the wall's outside: the grooves' floors
R_OUT = R_WALL + GRIP_D;                    // the lands between them
// the NECK at the bottom: the shoulder carrying the O-ring's face (WALL outside its groove) and landing flush on the stage beneath, and
// no narrower than 2 x WALL outside the head's thread at the top face, which the stage above lands on; to 0.5 mm
R_TFACE = npt_rmajn(NPT_SIZE) + TOP_CLR + L1 / 32;    // the female thread's widest: its major radius at the face
R_NECK = ceil(2 * max(R_TFACE + 2 * WALL, R_GO + WALL)) / 2;
NECK_D = 2 * R_NECK;
Z_FILL = Z_BASE - 4;                        // where the fill that joins the cone to the wall starts its 45 deg underside
Z_LO = Z_BODY + (R_OUT - R_NECK);           // the bottom taper, 45 deg from the shoulder's edge, reaches the grip band
// the top taper starts 2 x WALL (radially) outside the 45 deg face inside it, the fill's underside, whose top corner meets the
// chamber wall (WALL x 1.41 square to it, which a 45 deg cone needs for the hoop stress of a cylinder WALL thick), and runs in to the
// top face, or to the neck if it gets that far. (Off the old roof alone, a thicker cone left 3.8 mm at that corner, a review found.)
Z_HI = Z_FILL + R_CH + 0.8 + 2 * WALL - R_OUT;
R_TOPR = max(R_NECK, R_OUT - (Z_TOP - Z_HI));   // the top face's radius: wide enough for the stage above's shoulder to land on
Z_NK = Z_HI + (R_OUT - R_TOPR);             // where the taper meets it
SLANT = R_CH / sin(CONE_HALF);              // the cone's side, apex to base (at its inner face)

// the holes: rows along the cone from the solid nose to its base, a full pitch (HOLE_D + WEB) apart along it, every other row turned
// half a pitch. Round each row as many as leave WEB_IN at the inner face, where they crowd, and leave the row's plastic enough to carry
// P_HIT at SIG_C. (WEB measured on the mid-wall circle left 0.96 mm at the inner face of a thick cone, a review found.)
PITCH_H = HOLE_D + WEB;
ROW_DS = PITCH_H;                           // the rows a full pitch apart: their counts differ, so a stagger drifts and two rows' holes can
                                            // line up diagonally (a review found 0.75 mm webs at 0.866 x the pitch)
TIP_S = max(TIP, (R_BORE + 1) / sin(CONE_HALF));   // the solid slant: TIP, or more on a steep cone, so the nose covers the bore and 1 mm
ROW_END = max(3, CONE_T + LINE);            // a hole's top edge leaves the inner face this far (along the side) short of the base, a line
                                            // below the roof's corner: or the hole runs into the body above and is blind
N_ROWS = floor((SLANT - TIP_S - HOLE_D - ROW_END) / ROW_DS) + 1;
ROW_SHIFT = SLANT - ROW_END - HOLE_D - TIP_S - (N_ROWS - 1) * ROW_DS;   // the slant left over: the rows pushed out by it, toward the base
function row_s(k) = TIP_S + HOLE_D / 2 + ROW_SHIFT + k * ROW_DS;      // distance from the apex along the side, to the row's centre
function row_r(k) = row_s(k) * sin(CONE_HALF) - CONE_T / 2 * cos(CONE_HALF);   // the row's radius at mid-wall
function row_ri(k) = row_r(k) - CONE_T / 2 * cos(CONE_HALF);                     // and at the inner face
LIG = P_HIT / (SIG_C * CONE_T * cos(CONE_HALF));   // mm of plastic a row must keep round its circle to carry P_HIT along the shell
function row_n(k) = min(floor(180 / asin((HOLE_D + WEB_IN) / (2 * row_ri(k)))), floor((2 * PI * row_r(k) - LIG) / HOLE_D));
function row_mpa(k) = P_HIT / (cos(CONE_HALF) * CONE_T * (2 * PI * row_r(k) - row_n(k) * HOLE_D));   // the shell's stress there
function row_web(k) = 2 * row_ri(k) * sin(180 / row_n(k)) - HOLE_D;   // the web between holes at the inner face
N_HOLES = sum([for (k = [0:N_ROWS - 1]) row_n(k)]);
HOLE_FN = 32;                                                         // sides of each hole as drawn, inside the circle
OPEN = N_HOLES * HOLE_FN / 2 * pow(HOLE_D / 2, 2) * sin(360 / HOLE_FN); // mm², open: each hole's drawn polygon, square to the wall
                                                                      // (at 16 sides the circle's area overstated it 2.5 %, a review found)
PIPE_ID = 20.93;                                                      // mm, 3/4 in Sch 40
PIPE_A = PI * PIPE_ID * PIPE_ID / 4;
OPEN_RATIO = OPEN / PIPE_A;
V_HOLE = FLOW_GPM / 15850.32 / (OPEN / 1e6);                          // m/s through the holes, clean
HOOP_MPA = PSI_MAX * 0.006895 * (R_WALL * R_WALL + R_CH * R_CH) / (R_WALL * R_WALL - R_CH * R_CH);   // MPa at the bore (Lamé, thick wall),
                                                                      // at the grooves' floors, where the wall is thinnest
// the passage round a stone of radius a held against the nose, its centre h above the bore's top: the frustum from the stone to the
// nearest wall, the bore's top corner, or once h >= rb the 45 deg flare (a stone wholly in the bore leaves the annulus)
function throat_a(rb, a, h) = h <= 0 ? PI * (rb * rb - a * a)
  : h < rb ? let(d = sqrt(rb * rb + h * h)) PI * (rb + a * rb / d) * (d - a)
  : let(d = (h + rb) / sqrt(2), rw = (h + rb) / 2) PI * (rw + a * rw / d) * (d - a);
THROAT = throat_a(R_BORE, STONE_D / 2, H_NOSE - STONE_D / 2);
NOSE_MPA = P_HIT * pow(cos(CONE_HALF), 2) / (PI * CONE_T * CONE_T);   // the nose's layer section at the inner apex (outer radius
                                                                        // CONE_T / cos(CONE_HALF); a review found the 45 deg form)
NOSE_SOLID = CONE_T / sin(CONE_HALF) - R_NOSE * (1 / sin(CONE_HALF) - 1);   // mm of plastic on the axis, nose to inner apex
// the water left standing when the riser drains: the cup in the cone's inner face below its lowest hole (open above)
CUP_R = (row_s(0) - CONE_T * cos(CONE_HALF) / sin(CONE_HALF) - HOLE_D / 2) * sin(CONE_HALF);
CUP_ML = PI * CUP_R * CUP_R * (CUP_R / tan(CONE_HALF)) / 3 / 1000;

assert(POSE >= 0 && POSE <= 1);
assert(ROLE == "fine" || ROLE == "coarse");
assert(HOLE_D >= 2 * LINE + 0.6 && (ROLE == "coarse" ? HOLE_D <= 8 : HOLE_D < 3.175),
  "a fine stage's holes must be under the smallest nozzle's bore (3.175 mm); a coarse stage's up to 8 mm");
assert(WEB >= 2 * LINE && CONE_T >= 3 * LINE && WALL >= 4 * LINE, "webs, cone and wall must be 2, 3 and 4 of the nozzle's lines");
assert(row_r(0) - 1.5 * CONE_T * cos(CONE_HALF) > 0.3, "the first row's cutters must not reach across the axis (raise TIP)");
assert(CONE_HALF >= 15 && CONE_HALF <= 45, "the cone must be steeper than 45 deg from level to print");
assert(OPEN_RATIO >= 3, "the holes' open area must be at least 3 x the pipe's bore, so half of it blocked still passes the flow");
assert(HOOP_MPA <= 10, "the chamber wall's hoop stress must stay under 10 MPa (ASA's long-term allowance, ASSUMED)");
assert(R_THR + 2 < R_CH, "the chamber must be wider than the threads");
assert(Z_BODY <= npt_l4(NPT_SIZE), "the nipple's thread runs past the rod BOSL2 draws");
assert(Z_BODY <= Z_B, "the next stage's nipple must seat its shoulder before its end reaches past this stage's female thread");
assert(SEAT_TURNS * P_ / 32 < CLR + TOP_CLR + 0.02, "at the shoulder the threads must be snug, not jammed, so the faces close");
assert(R_GI > npt_rbig(NPT_SIZE) + 1.2, "the O-ring groove must sit outside the nipple");
assert(R_NECK - R_BORE >= 2 * WALL, "the bottom taper must stay WALL x 1.41 square to the flare inside it");
assert(Z_LO <= Z_SUMP && Z_HI <= Z_TOP, "the tapers must meet the chamber's wall and the top inside the part");
assert(Z_SB <= Z_BASE + 1e-6, "the head's socket must reach the cone's cavity");
assert(!TUBE || r_tube(Z_SB) - R_THR >= WALL - 1e-6, "the socket's tube must keep WALL round its bore at its foot");
assert(TAP_MAX >= Z_B + 5, "a tap run to the socket's depth and its chamfer must not reach the cone");
assert(Z_TOP - L1 >= Z_BASE - 1e-6, "the head's hand-tight length must lie in the solid top");
assert(!TUBE || CHANNEL_A >= PIPE_A, "the channel round the socket's foot must pass the pipe's flow");
assert(min(Z_TOP, Z_HI + R_OUT - R_ROOF) - Z_BASE >= WALL, "the top must be WALL thick over the cavity's ceiling");
assert(Z_HI - Z_LO >= 12, "the grip band must be at least 12 mm tall, a finger's width");
assert(2 * PI * R_OUT / GRIP_N - 2 * sqrt(GRIP_R * GRIP_R - (GRIP_R - GRIP_D) * (GRIP_R - GRIP_D)) >= 4 * LINE,
  "the lands between the grooves must be at least 4 lines wide");
// the joint's pull: the line's pressure on the area inside the O-ring, carried across the nipple's layers (ASA's weak way)
R_ROOTB = R_ROOT0 + Z_BODY / 32;            // the standard's root at the shoulder
PULL_MPA = PSI_MAX * 0.006895 * PI * R_GO * R_GO / (PI * (R_ROOTB * R_ROOTB - R_BORE * R_BORE));
assert(PULL_MPA <= 10, "the pressure's pull on the nipple, across its layers, must stay under 10 MPa (ASA: 31 MPa across layers)");
// the stone's blow lifts the body off the riser: the nipple takes P_HIT across its layers too, counted here on top of the surge
HIT_PULL_MPA = PULL_MPA + P_HIT / (PI * (R_ROOTB * R_ROOTB - R_BORE * R_BORE));
assert(HIT_PULL_MPA <= SIG_T, "the nipple must carry the stone's blow and the surge's pull across its layers");
assert(R_BORE >= 6.5, "the bore through the nipple must pass the flow (13 mm and up: under 2 psi at 9 gal/min, the page's estimate)");
assert(R_ROOT0 - R_BORE >= 6 * LINE, "the nipple must keep six of the nozzle's lines (3.6 mm) under the roots a die cuts");
assert(THROAT >= THROAT_A, "the owner's biggest pebble, held on the nose, must leave THROAT_A round it: it must not seal the bore");
assert((row_s(0) - HOLE_D / 2) * sin(CONE_HALF) >= R_BORE + 1, "the solid nose must cover the bore's shadow and 1 mm more");
assert(R_NOSE * cos(CONE_HALF) <= TIP_S * sin(CONE_HALF), "the nose's round must end inside the solid tip");
assert(NOSE_SOLID >= 5.5, "the nose must stay solid 5.5 mm deep on its axis (2.5 x the design hit's contact radius)");
assert(NOSE_MPA <= SIG_C, "the nose's layer section must carry P_HIT");
assert(min([for (k = [0:N_ROWS - 1]) row_web(k)]) >= WEB_IN - 1e-6, "the webs at the cone's inner face must be WEB_IN");
assert(max([for (k = [0:N_ROWS - 1]) row_mpa(k)]) <= SIG_C + 1e-6, "every row of holes must leave the shell enough to carry P_HIT");
// the water's way round the cone: the gap from the cone's outer face to the flare's wall, at the flare's top (it is narrowest there
// when the cone is flatter than the flare, and at the tip otherwise)
GAP = min(R_BORE + SUMP * 0, R_CH - (Z_SUMP - Z_APEX) * tan(CONE_HALF), R_BORE + (Z_APEX - Z_BODY));
assert(GAP >= 4, "the cone must leave the water at least 4 mm round it in the flare");
assert(Z_BASE >= Z_SUMP, "the cone's base must reach the chamber's full width");

// the female thread, a fitting's mouth at z = 0 facing down (the riser comes up into it): cut with the riser's own rod, turned to
// point up, its small end L1 in from the face (hand-tight), the standard enlarged by CLR; past the small end, a plain bore
module female_down() {
  // the countersink, 90 deg included, from the major diameter at the face (and 0.25 over it): the next stage's fillet seats in it
  down(eps) cyl(r1=R_TFACE + 0.25 + eps, r2=R_TFACE + 0.25 - FIL - 0.6, h=FIL + 0.6 + eps, anchor=BOTTOM);
  if (BLANK) down(eps) cyl(d=TAP_DRILL, h=Z_B + 2 * eps, anchor=BOTTOM);
  else {
    // the standard's taper, cut from a rod whose small end sits SEAT_TURNS pitches deeper than hand-tight (whole pitches keep the helix
    // in phase; P/16 more on the diameter per pitch keeps it the same tapered surface): its blunt start, where BOSL2 fades the thread
    // out, then lies past where a seated nipple reaches. (Cut at hand-tight, the fade met a stage seated SEAT_TURNS deep: 26 mm³ of
    // overlap, the stack gate found; a second rod over the first left coincident faces, not watertight.)
    up(L1 + SEAT_TURNS * P_) xrot(180) npt_rod(NPT_SIZE, -2 * TOP_CLR + SEAT_TURNS * P_ / 16);
    up(L1 - eps) cyl(r=R_THR, h=Z_B - L1 + 2 * eps, anchor=BOTTOM);
  }
}

// the nipple's thread, small end down at z = 0: cut from the standard less CLR, to L2; or, in a blank, a plain taper for the die with
// a 45 deg lead at its small end
module male_nipple() {
  if (BLANK) {
    r0 = npt_rmajn(NPT_SIZE) + DIE_STOCK;
    dep = npt_depth(NPT_SIZE);
    up(eps) cyl(r1=r0 + dep / 32 - dep, r2=r0 + dep / 32, h=dep, anchor=BOTTOM);
    up(dep) cyl(r1=r0 + dep / 32, r2=r0 + Z_BODY / 32, h=Z_BODY - dep + eps, anchor=BOTTOM);
  } else intersection() {
    npt_rod(NPT_SIZE, 2 * CLR);
    up(eps) cyl(r=R_NIP + 2, h=Z_BODY, anchor=BOTTOM);
  }
  // the fillet that fills the thread's last groove at the shoulder (in a blank, the die's back face meets it)
  rotate_extrude($fn=96) polygon([[R_BORE + 0.5, Z_BODY - FIL + FIL_IN], [R_FIL, Z_BODY - FIL + FIL_IN], [R_MAJS - FIL_IN, Z_BODY + eps],
                                   [R_BORE + 0.5, Z_BODY + eps]]);
}

module filter() {
  difference() {
    union() {
      difference() {
        union() {
          male_nipple();
          // the body: the shoulder (its underside) out to the neck, 45 deg out to the grip band, the band, 45 deg in to the top
          rotate_extrude($fn=144) polygon(concat([[0, Z_BODY], [R_NECK, Z_BODY], [R_OUT, Z_LO], [R_OUT, Z_HI]],
                                                 Z_NK < Z_TOP - 0.01 ? [[R_TOPR, Z_NK], [R_TOPR, Z_TOP]] : [[R_TOPR, Z_TOP]], [[0, Z_TOP]]));
        }
        down(eps) cyl(r=R_BORE, h=Z_BODY + 2 * eps, anchor=BOTTOM);                          // the bore through the nipple
        up(Z_BODY - eps) tube(ir=R_GI, or=R_GO, h=GROOVE_D + eps, anchor=BOTTOM);           // the O-ring's groove in the shoulder
        // the grip grooves, their floors on the wall's outside; each runs on GRIP_D + 1 past the band, so it fades out across the taper
        for (i = [0:GRIP_N - 1]) zrot(i * 360 / GRIP_N) right(R_WALL + GRIP_R)
          up(Z_LO - GRIP_D - 1) cyl(r=GRIP_R, h=Z_HI - Z_LO + 2 * GRIP_D + 2, anchor=BOTTOM, $fn=32);
        up(Z_BODY - eps) cyl(r1=R_BORE, r2=R_CH, h=Z_SUMP - Z_BODY + 2 * eps, anchor=BOTTOM); // flare to the chamber
        up(Z_SUMP - eps) cyl(r=R_CH, h=Z_BASE - Z_SUMP + eps, anchor=BOTTOM);              // the chamber, to the cone's base exactly:
      }                                                                                     // above it the top is solid
      cone();
      // the cone's base fused to the wall: the whole pocket between them filled, from a 45 deg underside up to the base. (A fillet that
      // met the cone low down sealed a thin pocket above it: a closed void, the gate's second "component".) Its underside faces down
      // into the chamber in use, so upside down as printed it is a top surface.
      z_f = Z_FILL; tc = tan(CONE_HALF);
      z_c = (R_CH + 0.5 + z_f + Z_APEX * tc) / (1 + tc);                 // where the 45 deg underside meets the cone's outer face
      rotate_extrude() polygon([[R_CH + 0.5, z_f], [R_CH + 0.5 - (z_c - z_f) - 0.3, z_c], [(Z_BASE + 0.5 - Z_APEX) * tc - 0.5, Z_BASE + 0.5],
                                [R_CH + 0.5, Z_BASE + 0.5]]);
      // the head's socket hung down inside the cone: solid here, its outside parallel to the cone's inner face, SOCK_G off it; bored
      // below. Upside down as printed, its outside faces up and its foot is a top surface
      if (TUBE) rotate_extrude($fn=144) polygon([[0, Z_SB], [r_tube(Z_SB), Z_SB], [r_tube(Z_BASE + 0.5), Z_BASE + 0.5], [0, Z_BASE + 0.5]]);
    }
    up(Z_TOP) xrot(180) female_down();                                  // the head's socket, through the solid top and the tube
  }
}

// the cone: a shell CONE_T thick, apex down at Z_APEX with a round solid nose, its base on the chamber wall at Z_BASE, holed
module cone() {
  difference() {
    intersection() {
      up(Z_APEX) difference() {
        hull() {                                                       // outer: the cone from Z_APEX, its point rounded to R_NOSE (the
          up(R_NOSE / sin(CONE_HALF)) sphere(r=R_NOSE, $fn=48);       // sphere is tangent to it, so the cone's lines are unchanged)
          up((R_CH + 2) / tan(CONE_HALF) - eps) cyl(r=R_CH + 2, h=eps, anchor=BOTTOM);
        }
        up(CONE_T / sin(CONE_HALF)) cyl(r1=0, r2=R_CH + 4, h=(R_CH + 4) / tan(CONE_HALF), anchor=BOTTOM); // inner, CONE_T in
      }
      // up to 0.5 mm past its base and 0.5 mm into the wall, so it overlaps the body and joins it. (Cut flush, the chamber's 0.01 mm
      // overshoot left the cone's top face bare: a 2.3 mm ring printed in air, the print screen found.)
      up(Z_APEX - 1) cyl(r=R_CH + 0.5, h=Z_BASE - Z_APEX + 1.5, anchor=BOTTOM);
    }
    // each hole square to the wall, centred on the mid-wall and 1.5 x CONE_T each way: through both faces whatever the curvature, and
    // never across the axis (slot cutters 8 mm deep cut the tip off; 2.2 x CONE_T from the outer face left the tip row's inner corners
    // blind: reviews found both)
    for (k = [0:N_ROWS - 1]) let(n = row_n(k), s = row_s(k))
      for (i = [0:n - 1]) zrot(i * 360 / n + (k % 2) * 180 / n)
        up(Z_APEX + s * cos(CONE_HALF) + CONE_T / 2 * sin(CONE_HALF)) right(s * sin(CONE_HALF) - CONE_T / 2 * cos(CONE_HALF))
          yrot(CONE_HALF - 90) cyl(d=HOLE_D, h=3 * CONE_T, $fn=HOLE_FN);
  }
}

// stand-ins (bought): the riser's female fitting (its face L1 up the nipple, hand-tight; cut with the nipple's own rod at the standard)
// and the head's bearing (its male end coming down)
module riser() {
  difference() {
    up(L1 - 26) cyl(d=36, h=26, anchor=BOTTOM);
    npt_rod(NPT_SIZE, 0);
    up(L1 + eps) xrot(180) cyl(r1=npt_rmajn(NPT_SIZE) + L1 / 32 + 0.25, r2=npt_rmajn(NPT_SIZE) + L1 / 32 - FIL - 0.35, h=FIL + 0.6, anchor=BOTTOM);   // its countersink
    up(L1 - 27) cyl(r=npt_rmajn(NPT_SIZE), h=27 - L1 + eps, anchor=BOTTOM);              // the bore under the nipple's small end
  }
}
module head() {
  difference() {
    union() {
      up(Z_TOP - L1) npt_rod(NPT_SIZE, 2 * CLR);
      up(Z_TOP - L1 + npt_l4(NPT_SIZE) - eps) cyl(d=34, h=20, anchor=BOTTOM);             // the bearing above its thread
    }
    up(Z_TOP - L1 - 1) cyl(d=PIPE_ID, h=npt_l4(NPT_SIZE) + 22, anchor=BOTTOM);
  }
}

// a list as "a,b,c" (no spaces), for the DERIVED line the page reads word by word
function joinl(v, i=0) = i >= len(v) ? "" : str(v[i], i < len(v) - 1 ? "," : "", joinl(v, i + 1));

// the O-ring in its groove, drawn squeezed to the groove's depth (an elastomer is drawn deformed)
module oring() up(Z_BODY + 0.02) tube(ir=R_GO - OR_CS * 1.1, or=R_GO - 0.03, h=GROOVE_D - 0.04, anchor=BOTTOM);

module riser_filter(PART=PART, POSE=POSE, EMIT=false) {
  turns = (L1 + 0.5) / P_;
  stack_z = Z_TOP - Z_BODY;                                        // the upper stage, seated: its shoulder on the lower's top face
  if (VIEW == "one") {
    if (PART == "filter" || PART == "all") filter();
    if (PART == "riser" || PART == "all") riser();
    if (PART == "head" || PART == "all") up(P_ * turns * POSE) zrot(360 * turns * POSE) head();   // unscrewing a right-hand thread
    if (PART == "oring") oring();
  } else {
    seat = SEAT_TURNS + turns;                                     // unscrewing the upper stage: from seated to clear
    if (PART == "lower" || PART == "all") filter();
    if (PART == "upper" || PART == "all") up(stack_z + P_ * seat * POSE) zrot(360 * seat * POSE) filter();
    if (PART == "oring" || PART == "all") up(stack_z + P_ * seat * POSE) zrot(360 * seat * POSE) oring();
  }
  if (EMIT) {
    if (VIEW == "one")
      echo("MANIFEST", str("{\"parts\":[\"filter\",\"riser\",\"head\"],\"bear\":[[\"filter\",\"riser\"],[\"filter\",\"head\"]],",
        "\"moves\":[\"head\"],\"stays\":[\"filter\",\"riser\"],\"print\":{\"filter\":\"-z\"},\"bought\":[\"riser\",\"head\"],\"clr\":", CLR, "}"));
    else
      echo("MANIFEST", str("{\"parts\":[\"lower\",\"upper\",\"oring\"],\"bear\":[[\"lower\",\"upper\"],[\"lower\",\"oring\"],[\"upper\",\"oring\"]],",
        "\"moves\":[\"upper\",\"oring\"],\"stays\":[\"lower\"],\"bought\":[\"oring\"],\"clr\":", CLR, "}"));
    echo("DERIVED", str("npt=", NPT_SIZE, " role=", ROLE, " line=", LINE, " hole_d=", HOLE_D, " rows=", N_ROWS, " holes=", N_HOLES,
      " open_mm2=", round(OPEN), " pipe_mm2=", round(PIPE_A), " open_ratio=", round(OPEN_RATIO * 100) / 100,
      " v_hole=", round(V_HOLE * 1000) / 1000, " hoop_mpa=", round(HOOP_MPA * 100) / 100, " psi_max=", PSI_MAX,
      " ch_d=", CH_D, " od=", 2 * R_OUT, " neck_d=", NECK_D, " grip_n=", GRIP_N, " length=", round(Z_TOP * 100) / 100, " z_apex=", round(Z_APEX * 100) / 100,
      " z_base=", round(Z_BASE * 100) / 100, " sump=", SUMP, " cone_half=", CONE_HALF, " blank=", BLANK,
      // for the page: the heights, the cone, and each row of holes (its distance from the apex along the side, and its count)
      " z_sump=", Z_SUMP, " z_sb=", round(Z_SB * 100) / 100, " r_tube=", round(r_tube(Z_BASE) * 100) / 100, " r_tube_b=", round(r_tube(Z_SB) * 100) / 100,
      " sock_g=", SOCK_G, " tube=", TUBE, " tap_max=", round(TAP_MAX * 10) / 10, " head_turns=", HEAD_TURNS, " channel_mm2=", TUBE ? round(CHANNEL_A) : 0, " top_d=", round(2 * R_TOPR * 10) / 10, " z_top=", Z_TOP, " r_thr=", R_THR, " cone_t=", CONE_T, " tip=", TIP, " wall=", WALL,
      " z_body=", Z_BODY, " r_bore=", R_BORE, " nip_z=", round(NIP_Z), " nip_z_was=", round(NIP_Z_WAS), " r_nip=", R_NIP, " l1=", L1, " wrench_turns=", SEAT_TURNS, " seat=", Z_BODY,
      " stack_z=", Z_TOP - Z_BODY, " oring=AS568-124", " pull_mpa=", round(PULL_MPA * 100) / 100,
      " nip_wall=", round((R_ROOT0 - R_BORE) * 100) / 100, " r_nose=", R_NOSE, " h_nose=", round(H_NOSE * 100) / 100,
      " tip_r=", round((row_s(0) - HOLE_D / 2) * sin(CONE_HALF) * 100) / 100, " stone_d=", STONE_D, " throat_mm2=", round(THROAT * 10) / 10,
      " p_hit=", P_HIT, " sig_c=", SIG_C, " nose_mpa=", round(NOSE_MPA * 10) / 10, " hit_pull_mpa=", round(HIT_PULL_MPA * 10) / 10,
      " row_mpa=", round(max([for (k = [0:N_ROWS - 1]) row_mpa(k)]) * 10) / 10,
      " web_in=", round(min([for (k = [0:N_ROWS - 1]) row_web(k)]) * 100) / 100, " cup_ml=", round(CUP_ML * 100) / 100,
      " pitch=", P_, " turns=", (L1 + 0.5) / P_, " row_s=", joinl([for (k = [0:N_ROWS - 1]) round(row_s(k) * 100) / 100]),
      " row_n=", joinl([for (k = [0:N_ROWS - 1]) row_n(k)])));
  }
}
riser_filter(EMIT=true);
