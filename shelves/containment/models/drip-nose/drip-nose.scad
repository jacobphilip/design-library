// C3-01 detachable drip nose: wall section and the hood that seats above the door seam. mm.
// Load: splash on the hood's top face runs out to the drip edge and leaves. The open gap under the lip
// stops a return film short of the wall's outer face, which would carry it down across the door seam.
// No library. Solids follow web/model.js; its film route is an annotation and is not drawn here.
// MEASURED: nothing. INDEX gives the 3 mm projection only; the other sizes are the page's trial choices.
// CLR 0.20 per face is UNVERIFIED. The page seats the hood coincident; this seat is held CLR above the wall.
// The door leaf is in the wall print. Its seam is the page's CLR gap. The leaf is full coupon width so its
// end sits on the bed; the page stops it one wall short of the cheek. The open seam is unchanged.
// Clips on by the page's countersink seat (12 mm approach, then 2 mm), not a sprung finger; none is drawn.
// Print PETG, W06 (0.6 nozzle, 4 x 0.65 roads): +Y end on the bed, growing -Y, so the relief is vertical.
// A rounded or stringed drip edge can bridge the break. A 0.6 nozzle will not keep the 0.2 mm seam open.
HEIGHT = 20;         // mm wall top above the floor underside; page trial
SEAM = 10;           // mm door-seam height; page trial
DEPTH = 16;          // mm enclosure depth, outer face to inner end; page trial
WIDTH = 24;          // mm coupon width (Y); page trial
PROJECTION = 3;      // mm drip edge past the outer face; INDEX trial, the only stated size
LIP = 2;             // mm drip-lip thickness; page trial
DROP = 2;            // mm lip bottom below the wall top at a coincident seat; page trial
RISE = 2;            // mm outer roof crown above the wall top; page trial
WALL = 2.6;          // mm wall, 4 x 0.65 roads on a 0.6 nozzle; page trial
LIFT = 12;           // mm approach, after the hood has unseated
SEAT = 2;            // mm seating travel at the end of Close
CLR = 0.20;          // mm clearance per face, UNVERIFIED
PART = "all";        // wall | hood | all | none
POSE = 0;            // 0 seated and shedding (page Close = 1); 1 hood raised by SEAT + LIFT

function dn_win(t, a, b) = max(0, min(1, (t - a)/(b - a)));
function dn_ring(p, i=0) = i >= len(p) ? 0 :
    let(a = p[i], b = p[(i + 1) % len(p)]) (a[0]*b[1] - b[0]*a[1]) + dn_ring(p, i + 1);

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module drip_nose(height=HEIGHT, seam=SEAM, depth=DEPTH, width=WIDTH, projection=PROJECTION, lip=LIP,
        drop=DROP, rise=RISE, wall=WALL, lift=LIFT, seat=SEAT, clr=CLR, PART=PART, POSE=POSE, EMIT=false) {
    seat_at = 0.4; // POSE where the 2 mm unseat ends; the page's Close does that in its last 0.4
    edge = height - drop;
    hood_z = clr + seat*dn_win(POSE, 0, seat_at) + lift*dn_win(POSE, seat_at, 1);
    // XZ profile in the page's coincident seat. hood_z holds that seat CLR above the wall top.
    profile = [
        [-projection, edge],
        [-projection, height + rise],
        [wall, height + wall],
        [wall, height],
        [-projection + lip, height],
        [-projection + lip, edge]
    ];
    assert(POSE >= 0 && POSE <= 1);
    assert(projection > lip, "lip reaches the wall; the underside break closes");
    assert(drop > clr, "drip edge does not hang below the wall top once seated");
    assert(seam > wall + clr, "door leaf has no height");
    assert(height > seam && depth > wall && width > wall, "section smaller than its wall");

    // Polygon is drawn in XY as (x, z); rotate so the extrusion runs along Y, from 0 to w.
    module y_extrude(w) translate([0, w, 0]) rotate([90, 0, 0]) linear_extrude(w, convexity=4) children();

    module wall_part() union() {
        cube([depth, width, wall]);                                          // floor
        translate([0, 0, seam]) cube([wall, width, height - seam]);          // front wall above the seam
        translate([0, 0, wall]) cube([wall, width, seam - clr - wall]);      // door leaf; seam gap = clr
        translate([wall, width - wall, wall])
            cube([depth - wall, wall, height - wall]);                        // cheek; open section at -Y
    }
    module hood_part() translate([0, 0, hood_z]) y_extrude(width) polygon(profile);

    if (PART == "wall" || PART == "all") wall_part();
    if (PART == "hood" || PART == "all") hood_part();

    v_wall = depth*width*wall + wall*width*(height - seam) + wall*width*(seam - clr - wall)
        + (depth - wall)*wall*(height - wall);
    v_hood = abs(dn_ring(profile))/2*width;
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"wall\",\"hood\"],\"bear\":[[\"wall\",\"hood\"]],",
        "\"moves\":[\"hood\"],\"stays\":[\"wall\"],\"print\":{\"wall\":\"-y\",\"hood\":\"-y\"},",
        "\"bought\":[],\"clr\":", clr, ",\"analytic\":{\"wall\":", v_wall, ",\"hood\":", v_hood, "}}"));
    if (EMIT) echo("DERIVED", str("projection=", projection, " lip=", lip, " air_gap=", projection - lip,
        " page_drop=", drop, " edge_below_wall=", drop - clr, " seat_gap=", clr, " seam_gap=", clr,
        " seam_z=", seam, " edge_z_rest=", edge + clr, " hood_z=", hood_z, " travel=", seat + lift,
        " seat_x=", wall, " door_y=", width, " page_door_y=", width - wall,
        " wall_roads_0.65=", wall/0.65, " fit_verified=0 splash_tested=0"));
}
drip_nose(EMIT=true);
