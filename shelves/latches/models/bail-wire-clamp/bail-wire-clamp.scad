// L4-24 bail-wire clamp, swing-top coupon. mm.
// Load +Z on the stopper: seal on the neck rim, cap ear on the lever trunnion, lever
// wire-boss on the bail, bail in the lug bore. Past centre holds the cap down.
// No library. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Seal drawn DRAW_CLR off each face.
// Bought: seal, rubber flat ring 27.2 OD x 20 ID x 2.4 (page); bail, 2.6 mm steel wire bent to this
// drawing (a one-sided L/Z, not a stock bail). Nothing holds the bail in +Y: hold it, or bend its leg ends.
// FIXED 2026-10-21, stored energy: the closed wire is long enough to squeeze the seal SQUEEZE after the three
// joints' slack (3 x CLR) is taken up, and the lug pivot moves from the page's (19, 18) to (19.5, 19) for
// overtravel, so the cap dips DIP_MIN or more through centre. The seal is drawn squeezed to its gap at each pose.
// Page joints at rest; its stroke lengthens the wire on a half-ring; this one keeps the closed wire length.
// Assembly: seal onto the plug; lever trunnion into the ear (-Y); cap and lever down onto the neck; bail
// pushed -Y into the lug bore and the lever boss together.
// Print PETG: neck +z (cheek on the bed, steep gusset under the lug plate); lever -y (+Y face on the bed,
// trunnion up); cap +z (plug on the bed). The flange underside (r 8.8 to 18.3, widened to cover the ear) is
// a 9.5 mm ledge with nothing under it. Accepted (print_accept, Jacob 2026-10-21): slicer supports under the
// flange; the seal land comes off them a little rough, which the rubber seal covers.
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought seal drawn under nominal on each flat seated face
RO = 12;             // mm neck outside radius (page ro)
RI = 9;              // mm neck bore radius (page ri)
RIM = 22;            // mm neck height to the rim (page rim)
AX = 19.5;           // mm lug / bail pivot x (page ax 19; moved out for overtravel)
AZ = 19;             // mm lug / bail pivot z (page az 18; moved up for overtravel)
CX = 14;             // mm cap / lever pivot x (page cx)
ARM = 8;             // mm lever, hub radius to the leg's outer face (page arm)
B_JOIN = 25;         // mm lever, pivot down to the wire joint (page bJoin)
HUB_R = 2.6;         // mm lever trunnion radius (page hubR)
WIRE_HUB_R = 3.4;    // mm lever wire-boss outside radius (page wireHubR)
EAR_T = 3;           // mm cap ear thickness along y (page earT)
EAR_R = 4;           // mm cap ear half-width and height past the bore (page earR)
LEV_T = 4.2;         // mm lever plate thickness in its own plane (page levT)
LEV_W = 5.2;         // mm lever plate width along y (page levW)
Y_LEV = 1.2;         // mm lever -Y face (page yLev)
CAP_T = 3.2;         // mm cap disc thickness (page capT)
CAP_R = 14;          // mm page cap radius; the printed flange is wider (derived)
PLUG_H = 7;          // mm plug below the disc (page plugH)
SEAL_T = 2.4;        // mm rubber seal thickness (page sealT)
SEAL_RO = 13.6;      // mm seal outside radius (page sealRo)
SEAL_RI = 10;        // mm seal inside radius (page sealRi)
WIRE_R = 1.3;        // mm bail wire radius, a 2.6 mm swing-top wire (page wireR)
LUG_D = 5;           // mm lug thickness along y (page lugD)
LUG_PAST = 11;       // mm lug outer face past the neck OD (page ro+11)
LUG_BELOW = 4.5;     // mm page lug plate underside is az minus this
SQUEEZE = 0.5;       // mm seal squeeze at rest once the joint slack is taken up, chosen (21 % of 2.4)
DIP_MIN = 0.3;       // mm least cap dip through centre: the snap and the hold, chosen
STEEP = 1.50;        // rise/run of the lug gusset; >1 stays inside 45 deg
FACETS = 64;         // facets per full circle
PART = "all";        // neck | lever | cap | seal | bail | all | none
POSE = 0;            // 0 seated past centre; 1 lever out, plug clear of the bore

// Composition API: explicit arguments; every derived value is local. `use` skips the call below.
module bail_wire_clamp(clr=CLR, draw_clr=DRAW_CLR, ro=RO, ri=RI, rim=RIM, ax=AX, az=AZ, cx=CX,
        arm=ARM, b_join=B_JOIN, hub_r=HUB_R, wire_hub_r=WIRE_HUB_R, ear_t=EAR_T, ear_r=EAR_R,
        lev_t=LEV_T, lev_w=LEV_W, y_lev=Y_LEV, cap_t=CAP_T, cap_r=CAP_R, plug_h=PLUG_H,
        seal_t=SEAL_T, seal_ro=SEAL_RO, seal_ri=SEAL_RI, wire_r=WIRE_R, lug_d=LUG_D,
        lug_past=LUG_PAST, lug_below=LUG_BELOW, squeeze=SQUEEZE, dip_min=DIP_MIN,
        steep=STEEP, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS;
    c = max(0.05, clr);
    bx = hub_r + arm - lev_t / 2;                              // page: hubR + arm - levT/2
    slack = 3 * c;                                             // trunnion, crossbar and lug bore play, taken up by the seal's push
    sq_drawn = squeeze + slack;                                // squeeze at the drawn (centred) joints
    cap_z0 = rim + seal_t - sq_drawn;                          // disc underside at rest
    cz0 = cap_z0 + cap_t + hub_r;
    L2 = (cx + bx - ax) * (cx + bx - ax) + (cz0 - b_join - az) * (cz0 - b_join - az);
    L = sqrt(L2);                                              // closed bail length, A to B; held fixed

    function disc(phi) = let (Bx = cx + bx * cos(phi) + b_join * sin(phi))
        L2 - (Bx - ax) * (Bx - ax);
    // Largest lever angle at which the fixed wire still reaches. Margin keeps sqrt off zero.
    function phi_hi(lo, hi, n) = n <= 0 ? lo :
        disc((lo + hi) / 2) > 0.02 ? phi_hi((lo + hi) / 2, hi, n - 1)
                                   : phi_hi(lo, (lo + hi) / 2, n - 1);
    function pose_at(phi) = let (
        Bx = cx + bx * cos(phi) + b_join * sin(phi),
        Bz = az - sqrt(disc(phi)),
        Cz = Bz - bx * sin(phi) + b_join * cos(phi)
    ) [Bx, Bz, Cz, Cz - cap_t - hub_r];
    function past_at(phi) = let (
        p = pose_at(phi), ACx = cx - ax, ACz = p[2] - az, ABx = p[0] - ax, ABz = p[1] - az
    ) (ACx * ABz - ACz * ABx) / sqrt(ACx * ACx + ACz * ACz);
    function root_between(lo, hi, n, pos) = n <= 0 ? (lo + hi) / 2 :
        (pos((lo + hi) / 2) ? root_between((lo + hi) / 2, hi, n - 1, pos)
                            : root_between(lo, (lo + hi) / 2, n - 1, pos));

    phi_open = phi_hi(0, 80, 28);
    phi = max(0, min(1, POSE)) * phi_open;
    here = pose_at(phi);
    Bx = here[0]; Bz = here[1]; Cz = here[2]; cap_z = here[3];
    click_phi = root_between(0, phi_open, 28, function (q) past_at(q) > 0);
    over_phi = root_between(0, phi_open, 28, function (q) pose_at(q)[3] < rim + plug_h);
    dip = cap_z0 - pose_at(click_phi)[3];                     // cap drop from rest to dead centre
    closed_past = past_at(0);
    engage = rim - (cap_z - plug_h);                          // plug still inside the bore, mm
    engage0 = rim - (cap_z0 - plug_h);

    ear_y0 = y_lev - c - ear_t;
    ear_y1 = ear_y0 + ear_t;
    lev_y0 = y_lev;
    lev_y1 = y_lev + lev_w;
    lug_y0 = lev_y1 + c;
    lug_y1 = lug_y0 + lug_d;
    wire_y = lug_y1 + wire_r + c;                             // bail plane; CLR off the lug's +Y face
    hr = wire_r + c;
    plug_r = ri - c;
    // Ear is a tab past the page cap radius. The flange covers its outer corners.
    flange_r = sqrt((cx + ear_r) * (cx + ear_r) + max(abs(ear_y0), abs(ear_y1)) * max(abs(ear_y0), abs(ear_y1))) + 0.2;
    // Closed crossbar sits beside the cheek. The plate beyond it is a steep gusset, not a ledge.
    cheek_x = (cx + bx) - wire_r - c;
    lug_x1 = ro + lug_past;
    plate_z = az - lug_below;
    gusset_run = lug_x1 - cheek_x;
    gusset_z = plate_z - gusset_run * steep;
    // Rubber: rides on the cap, squeezed to the cap-to-rim gap, free height once the cap lifts off.
    seal_h = min(seal_t, cap_z - rim) - 2 * draw_clr;
    seal_z0 = cap_z - draw_clr - seal_h;
    seal_h_centre = pose_at(click_phi)[3] - rim - 2 * draw_clr;
    bore_x = ax + hr;                                          // lug bore's outer edge
    gusset_at = function(x) x <= cheek_x ? 0 : gusset_z + (x - cheek_x) * steep;
    bore_gap = 0.05;                                          // lever leg stops this short of the wire bore

    assert(POSE >= 0 && POSE <= 1, "POSE");
    assert(PART == "all" || PART == "none" || PART == "neck" || PART == "lever" || PART == "cap"
        || PART == "seal" || PART == "bail", "PART");
    assert(disc(phi_open) > 0.01 && disc(phi) > 0, "wire cannot reach this angle");
    assert(abs(sqrt((Bx - ax) * (Bx - ax) + (Bz - az) * (Bz - az)) - L) < 1e-3, "wire length drifted");
    assert(closed_past > 0.5, "closed pose is not past centre");
    assert(click_phi < over_phi, "slap before the plug is in the bore");
    assert(pose_at(phi_open)[3] - plug_h > rim, "open pose does not clear the plug");
    assert(dip >= dip_min && seal_h_centre > 0.5, "toggle dip");
    assert(squeeze + dip < 0.4 * seal_t, "loaded seal squeezed past 40 % at centre");
    assert(cheek_x + c + wire_r <= cx + bx + 1e-6, "cheek meets the closed crossbar");
    assert(gusset_z > cz0 - b_join + wire_r + c, "gusset meets the closed crossbar");
    assert(gusset_z > 0 && cheek_x < lug_x1 - 0.4, "lug gusset");
    assert(plate_z + 1 < az - hr && az + hr + 1 < rim, "lug bore breaks out of the plate");
    assert(bore_x + 1 <= lug_x1 && az - hr - 1 > gusset_at(bore_x), "lug bore breaks out of the gusset");
    assert(flange_r > cap_r && flange_r > seal_ro + c, "flange does not cover the ear or the seal");
    assert(pose_at(click_phi)[3] > rim + c, "cap flange meets the lug plate at dead centre");
    assert(plug_r + c <= seal_ri - 0.4, "plug meets the seal");

    module extrude_y(y0, y1) translate([0, y1, 0]) rotate([90, 0, 0]) linear_extrude(y1 - y0) children();

    module neck() difference() {
        union() {
            cylinder(r=ro, h=rim);
            // Page lug is a plate from z = az-4.5 to the rim. The cheek runs that plate down to
            // the bed inboard of the closed crossbar; the outer  bit is a steep underside.
            extrude_y(lug_y0, lug_y1) polygon([
                [0, 0], [cheek_x, 0], [cheek_x, gusset_z], [lug_x1, plate_z], [lug_x1, rim], [0, rim]
            ]);
        }
        translate([0, 0, -1]) cylinder(r=ri, h=rim + 2);
        translate([ax, lug_y0 - 1, az]) rotate([-90, 0, 0]) cylinder(r=hr, h=lug_d + 2);
    }

    module lever() translate([cx, 0, Cz]) rotate([0, -phi, 0]) {
        // One simple L in the plate's plane, unioned in 2D with both bosses so the +Y bed
        // face is a single cap. The page outline crosses itself and splits under CGAL.
        extrude_y(lev_y0, lev_y1) difference() {
            union() {
                polygon([
                    [hub_r / 2, lev_t / 2],
                    [hub_r + arm, lev_t / 2],
                    [hub_r + arm, -b_join + hr + bore_gap],
                    [hub_r + arm - lev_t, -b_join + hr + bore_gap],
                    [hub_r + arm - lev_t, -lev_t / 2],
                    [hub_r / 2, -lev_t / 2]
                ]);
                circle(r=hub_r + 0.05);                       // pivot boss, 0.05 over the pin
                translate([bx, -b_join]) circle(r=wire_hub_r);
            }
            translate([bx, -b_join]) circle(r=hr);
        }
        // Trunnion reaches CLR past the ear's -Y face and stops 0.4 mm inside the plate.
        translate([0, ear_y0 - c, 0]) rotate([-90, 0, 0])
            cylinder(r=hub_r, h=(lev_y0 + 0.4) - (ear_y0 - c));
    }

    module cap() difference() {
        union() {
            translate([0, 0, cap_z - plug_h]) cylinder(r=plug_r, h=plug_h + 0.6);
            translate([0, 0, cap_z]) cylinder(r=flange_r, h=cap_t);   // disc, widened to carry the ear
            extrude_y(ear_y0, ear_y1) polygon([
                [cx - ear_r, cap_z + cap_t / 2],
                [cx + ear_r, cap_z + cap_t / 2],
                [cx + ear_r, Cz + ear_r],
                [cx - ear_r, Cz + ear_r]
            ]);
        }
        // Round bore for the trunnion, and the same cut as a CLR groove in the disc top.
        translate([cx, ear_y0 - 1, Cz]) rotate([-90, 0, 0]) cylinder(r=hub_r + c, h=lev_y1 - ear_y0 + 2);
    }

    module seal() translate([0, 0, seal_z0]) difference() {
        cylinder(r=seal_ro, h=seal_h);
        translate([0, 0, -1]) cylinder(r=seal_ri, h=seal_h + 2);
    }

    module bail() {
        dz = Bz - az; dx = Bx - ax;
        span = sqrt(dx * dx + dz * dz);
        // Pivot leg through the lug, span A to B, crossbar through the lever boss. Spheres overlap the corners.
        translate([ax, lug_y0, az]) rotate([-90, 0, 0]) cylinder(r=wire_r, h=wire_y + wire_r - lug_y0);
        translate([ax, wire_y, az]) rotate([0, atan2(dx, dz), 0]) cylinder(r=wire_r, h=span);
        translate([Bx, lev_y0 - 2 * wire_r, Bz]) rotate([-90, 0, 0])
            cylinder(r=wire_r, h=wire_y + wire_r - (lev_y0 - 2 * wire_r));
        translate([ax, wire_y, az]) sphere(r=wire_r);
        translate([Bx, wire_y, Bz]) sphere(r=wire_r);
    }

    if (PART == "neck" || PART == "all") neck();
    if (PART == "lever" || PART == "all") lever();
    if (PART == "cap" || PART == "all") cap();
    if (PART == "seal" || PART == "all") seal();
    if (PART == "bail" || PART == "all") bail();

    if (EMIT) echo("MANIFEST", str(
        "{\"parts\":[\"neck\",\"lever\",\"cap\",\"seal\",\"bail\"],",
        "\"bear\":[[\"bail\",\"neck\"],[\"bail\",\"lever\"],[\"lever\",\"cap\"],[\"seal\",\"cap\"],[\"seal\",\"neck\"]],",
        "\"moves\":[\"lever\",\"cap\",\"seal\",\"bail\"],\"stays\":[\"neck\"],",
        "\"print\":{\"neck\":\"+z\",\"lever\":\"-y\",\"cap\":\"+z\"},",
        "\"print_accept\":{\"cap\":{\"kind\":\"ledge\",\"upto\":9.51,\"by\":\"Jacob\",\"date\":\"2026-11-01\",",
        "\"why\":\"slicer supports under the flange; the seal land comes off a little rough, which the rubber seal covers\"}},",
        "\"bought\":[\"seal\",\"bail\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str(
        "clr=", c, " draw_clr=", draw_clr, " wire_len=", L, " closed_past=", closed_past,
        " open_deg=", phi_open, " phi_deg=", phi, " cap_z=", cap_z, " lift=", cap_z - cap_z0,
        " plug_engage_rest=", engage0, " plug_engage=", engage,
        " click_at=", click_phi / phi_open, " overlap_at=", over_phi / phi_open,
        " false_click=", (click_phi >= over_phi || closed_past <= 0.05) ? 1 : 0,
        " dip=", dip, " squeeze_loaded=", squeeze, " joint_slack=", slack, " squeeze_drawn=", sq_drawn,
        " seal_strain_rest=", squeeze / seal_t, " seal_strain_centre=", (squeeze + dip) / seal_t,
        " seal_h=", seal_h, " seal_h_centre=", seal_h_centre, " seal_rim_gap=", seal_z0 - rim,
        " flange_r=", flange_r, " page_cap_r=", cap_r, " cheek_x=", cheek_x, " gusset_z=", gusset_z,
        " fit_verified=0 force=unknown"));
}
bail_wire_clamp(EMIT=true);
