// swirl.scad: C6-26's swirl stage, the one copy, cut into any body that feeds it a round bore (2026-10-31). `include` it AFTER
// defining D0 LO EXIT SWIRL_N SLOT_W SLOT_H DS HS CONV FEED_N FEED_D GALLERY RING TIP_WALL and eps (hose-nozzle.scad lists them,
// with units); BOSL2 std must be included first. Used by C6-26 hose-nozzle and C6-27 teejet-cap-tip.
// Drawn as it prints, water rising in +z: from a bore of radius r at height z1, SWIRL_N > 0 closes the bore in a 45 deg cone; FEED_N
// axial holes lift the water to a gallery round the chamber; SWIRL_N tangential slots throw it into the chamber; a roof of CONV
// included angle funnels it to the orifice (D0 x LO) and a 90 deg countersink (EXIT deep). SWIRL_N = 0: the bore's roof runs straight
// to the orifice, a plain jet. Every roof is a 45 deg cone, a vertical hole, or a bridge of SLOT_W or GALLERY: no supports at CONV 90.
SW_FLOOR = 1.2;                             // mm solid between the inlet cone and the chamber floor
SLOT_IN = 0.45;                             // mm the slot's outer side runs inside the chamber wall. Exactly tangent, it leaves a knife-edge of
                                            // ring that won't print; at 0.4 its inner edge met a facet corner of the ring: a zero-volume sliver
R_CH = DS / 2;
R_GI = R_CH + RING;                         // gallery inner radius
R_GO = R_GI + GALLERY;                      // gallery outer radius
R_FEED = (R_GI + R_GO) / 2;                 // feed holes' circle
T_CONV = tan(CONV / 2);
Y_OUT = R_CH - SLOT_IN;                     // the slot's outer side; its centre line is the swirl's arm, Y_OUT - SLOT_W/2
// a slot breaches the ring over its whole width and stops inside the gallery: its end lies between these two
SLOT_X0 = sqrt(R_GI * R_GI - (Y_OUT - SLOT_W) * (Y_OUT - SLOT_W)); SLOT_X1 = sqrt(R_GO * R_GO - Y_OUT * Y_OUT); SLOT_X = (SLOT_X0 + SLOT_X1) / 2;
R_TIP = D0 / 2 + EXIT + TIP_WALL;
SWIRL_AP = SWIRL_N * SLOT_W * SLOT_H;       // mm² of slot: the inlet area the correlations call Ap
SWIRL_ARM = SWIRL_N > 0 ? Y_OUT - SLOT_W / 2 : 0;
assert(SWIRL_N >= 0 && SWIRL_N <= 6 && D0 >= 0.8 && D0 < DS - 2 && CONV >= 60 && CONV <= 150);
assert(SWIRL_N == 0 || (SLOT_W < R_CH && FEED_D <= GALLERY - 0.3 && SLOT_H < HS && SLOT_X0 < SLOT_X1 - 0.2));

// heights from a bore of radius r at z1
function swirl_zg(z1, r) = SWIRL_N > 0 ? z1 + r + SW_FLOOR : z1;        // chamber and gallery floor (the cone's apex is at z1 + r)
function swirl_zroof(z1, r) = SWIRL_N > 0 ? swirl_zg(z1, r) + HS : z1;  // where the roof to the orifice starts
function swirl_rroof(r) = SWIRL_N > 0 ? R_CH : r;                       // the radius it starts from
function swirl_zorif(z1, r) = swirl_zroof(z1, r) + (swirl_rroof(r) - D0 / 2) / T_CONV;
function swirl_ztop(z1, r) = swirl_zorif(z1, r) + LO + EXIT;

// the outside from z1 up: a cylinder of r_body to the roof, then a cone to the tip
module swirl_hull(z1, r, r_body) {
  up(z1 - eps) hull() {
    cyl(r=r_body, h=swirl_zroof(z1, r) - z1 + eps, anchor=BOTTOM);
    up(swirl_ztop(z1, r) - z1 - 0.01) cyl(r=R_TIP, h=0.01 + eps, anchor=BOTTOM);
  }
}

// every cavity from the bore at z1 to the exit: subtract it
module swirl_cut(z1, r) {
  zg = swirl_zg(z1, r);
  zr = swirl_zroof(z1, r);
  zo = swirl_zorif(z1, r);
  if (SWIRL_N > 0) {
    up(z1 - eps) cyl(r1=r, r2=0, h=r, anchor=BOTTOM);                                   // inlet: a 45 deg cone that closes
    for (i = [0:FEED_N - 1]) zrot(i * 360 / FEED_N + 180 / FEED_N)                     // feed holes, between the slots
      right(R_FEED) up(z1 + r - R_FEED - FEED_D / 2 - 0.3) cyl(d=FEED_D, h=zg - z1 - r + R_FEED + FEED_D / 2 + 0.3 + eps, anchor=BOTTOM);
    up(zg) tube(ir=R_GI, or=R_GO, h=HS, anchor=BOTTOM);                                 // gallery
    up(zg) cyl(r=R_CH, h=HS + eps, anchor=BOTTOM);                                       // chamber
    for (i = [0:SWIRL_N - 1]) zrot(i * 360 / SWIRL_N)                                  // tangential slots, CCW swirl from above
      up(zg) back(Y_OUT - SLOT_W / 2) left(SLOT_W) cuboid([SLOT_X + SLOT_W, SLOT_W, SLOT_H], anchor=BOTTOM+LEFT);   // starts inside the chamber
  } else {
    up(z1 - eps) cyl(r=r, h=eps * 2, anchor=BOTTOM);
  }
  up(zr - eps) cyl(r1=swirl_rroof(r), r2=D0 / 2, h=zo - zr + eps, anchor=BOTTOM);       // roof converging at CONV
  up(zo - eps) cyl(d=D0, h=LO + EXIT + 1, anchor=BOTTOM);                                // the orifice
  up(zo + LO) cyl(r1=D0 / 2, r2=D0 / 2 + EXIT + eps, h=EXIT + eps, anchor=BOTTOM);      // exit countersink
}
