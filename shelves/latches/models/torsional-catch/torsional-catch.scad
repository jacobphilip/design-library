// L2-06 torsional catch (fuse-box / printer access door). mm. 2026-10-20. Two prints: door and box rim.
// Door: ONE flat print. A cover plate (a U: front rail and two anchors), a uniform bar 70 x 4.5 x 3.5 clamped in
// both anchors, two hook arms and a press pad on the run between them. Load: door pull-off -Y; each tooth's square
// back face bears on the box wall's outer face below its window (the sill). Pressing the pad -Z turns the run about
// the bar axis; the two 12 mm end segments (anchor to arm) twist, and both teeth lift together. The bar is the spring.
// Proportions and the stroke are web/model.js's (2026-10-19): s 0-0.65 twists to 14 deg, then the door withdraws 18.
// CHANGED from the page so it prints: the arms hang 2 mm BELOW the bar (page: stand above it), the pad has no rib,
// and the door is a plate in the bar's plane (page: an edge strip and anchor posts), so every top face is one plane.
// CHOSEN (not on the page): SLIT 1, RAIL 6, ROOT_IN 1, plate thickness = bar thickness. No library: cube, polygon,
// polyhedron. The door DEFORMS with POSE (the end segments are drawn as ruled twists): export it as keyframes.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Force, click and fatigue are not modelled; the end segments'
// shear strain (DERIVED shear_strain, ~7 % at 14 deg) is a thin-bar estimate and at PETG's limit: print one and
// twist it before trusting it. Insertion needs the pad pressed: the 1.5 mm lead-in is half the 3 mm overlap.
// Print (PETG): door outside face down (-z): bar, plate, pad and arm tops share the bed, the teeth grow up, and the
// bar lies in the bed plane so it twists across roads. Box on its window face (+y): windows become vertical holes
// with no bridged head. Watch elephant foot on the door's bed face closing the 1 mm slit round the pad.
BAR_L = 70;          // mm bar length, anchor to anchor (x)
SPRING = 12;         // mm twist length per end, anchor to arm
BAR_Y = 4.5;         // mm bar section along y
BAR_Z = 3.5;         // mm bar section along z, also the plate thickness
ARM_T = 6;           // mm hook arm width (x)
ARM_H = 5.5;         // mm hook arm depth (z), from the bar's top face down
REACH = 9;           // mm bar's +y face to the window wall
TW = 4;              // mm tooth length behind the wall (y)
OV = 3;              // mm tooth overlap below the arm's underside
CH = 1.5;            // mm lead-in chamfer on the tooth tip
WALL = 3.2;          // mm box wall and end thickness
FLOOR = 2.4;         // mm box floor stub thickness
BACK = 6;            // mm floor stub and ends behind the wall's outer face
PAD_L = 14;          // mm press pad length off the bar (-y)
PAD_W = 12;          // mm press pad width (x)
ANC_W = 6;           // mm anchor width past each bar end (x)
Z_B = 14;            // mm bar underside above the box floor's underside
TRAVEL = 18;         // mm door withdrawal at POSE 1
TH_MAX = 14;         // deg run rotation at full press
FLEX = 0.65;         // POSE where the twist ends and the withdrawal starts
HEADROOM = 1;        // mm window head above the lifted arm top
WALL_ABOVE = 2.5;    // mm wall above the windows
SLIT = 1;            // mm slit between the pad and the plate, CHOSEN
RAIL = 6;            // mm front rail of the door plate (y), CHOSEN
ROOT_IN = 1;         // mm arm and pad roots overlap into the bar, CHOSEN
TWIST_N = 8;         // slices per twisted end segment
CLR = 0.20;          // mm clearance per face, UNVERIFIED
MIN_OVERLAP = 0.3;   // mm seated overlap below which the catch is a false click
PART = "all";        // door | box | all | none
POSE = 0;            // 0 latched, FLEX teeth clear, 1 door withdrawn TRAVEL

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module torsional_catch(bar_l=BAR_L, spring=SPRING, bar_y=BAR_Y, bar_z=BAR_Z, arm_t=ARM_T, arm_h=ARM_H,
        reach=REACH, tw=TW, ov=OV, ch=CH, wall=WALL, floor_t=FLOOR, back=BACK, pad_l=PAD_L, pad_w=PAD_W,
        anc_w=ANC_W, z_b=Z_B, travel=TRAVEL, th_max=TH_MAX, flex=FLEX, headroom=HEADROOM,
        wall_above=WALL_ABOVE, slit=SLIT, rail=RAIL, root_in=ROOT_IN, twist_n=TWIST_N, clr=CLR,
        min_overlap=MIN_OVERLAP, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    xA = bar_l / 2;  xo = xA - spring;  xD = xA + anc_w;  xArm = xo - arm_t / 2;  aw = arm_t / 2 + c;
    yBar = bar_y / 2;  yR = yBar - root_in;  yWall = yBar + reach;  yOuter = yWall + wall;
    yBack = yOuter + c;  yTip = yBack + tw;  yCut = -yBar - pad_l - slit;  yF = yCut - rail;  yE = yOuter + back;
    zT = z_b + bar_z;  zC = z_b + bar_z / 2;  zA = zT - arm_h;  zTooth = zA - ov;  zSill = zA - c;
    W = xD + c + wall;
    theta = th_max * clamp(POSE / flex);
    pull = travel * clamp((POSE - flex) / (1 - flex));
    // About the bar axis (y=0, z=zC). At a=0 it returns its input exactly, so the anchors meet the bar face on face.
    rot = function(y, z, a) [y * cos(a) - (z - zC) * sin(a), zC + y * sin(a) + (z - zC) * cos(a)];
    win_top = rot(yTip, zT, th_max)[1] + headroom;
    H = win_top + wall_above;
    z_bot = rot(yBack, zTooth, theta)[1];
    remain = zSill - z_bot;
    R = sqrt(yBack * yBack + (zTooth - zC) * (zTooth - zC));
    th_clear = asin((zSill - zC) / R) - atan2(zTooth - zC, yBack);
    overlap_at = flex * min(1, th_clear / th_max);
    false_click = ov - c < min_overlap;
    shear = (th_max * PI / 180) * min(bar_y, bar_z) / spring;
    assert(POSE >= 0 && POSE <= 1);
    assert(th_clear < th_max, "full press leaves the teeth on the sills");
    assert(ch < ov && ch < tw, "lead-in bigger than the tooth");
    assert(xo - pad_w > -xo + arm_t, "pad runs into the far arm");

    // A YZ section extruded along x from x0 to x1, exactly (no rotation of the polygon's numbers).
    module along_x(x0, x1) multmatrix([[0, 0, 1, x0], [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 0, 1]])
        linear_extrude(x1 - x0) children();
    // The whole bar, anchor stub to anchor stub, as one loft: sections at angle 0 inside each anchor, a linear
    // twist over each end segment, the run at theta. One polyhedron, so the run and the twists share numbers.
    module bar() {
        n = twist_n;
        xs = concat([[-xA - 1, 0], [-xA, 0]], [for (i = [1:n]) [-xA + spring * i / n, theta * i / n]],
            [for (i = [0:n - 1]) [xo + spring * i / n, theta * (1 - i / n)]], [[xA, 0], [xA + 1, 0]]);
        uv = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
        pts = [for (s = xs) for (q = uv) let(p = rot(q[0] * yBar, zC + q[1] * bar_z / 2, s[1])) [s[0], p[0], p[1]]];
        m = len(xs);
        sides = [for (i = [0:m - 2]) for (k = [0:3]) for (t = [0, 1]) let(a = 4 * i + k, b = 4 * (i + 1) + k,
            b1 = 4 * (i + 1) + (k + 1) % 4, a1 = 4 * i + (k + 1) % 4) t == 0 ? [a, b, b1] : [a, b1, a1]];
        polyhedron(pts, concat([[0, 1, 2, 3]], sides, [[4 * m - 1, 4 * m - 2, 4 * m - 3, 4 * m - 4]]));
    }
    arm_pts = [[yR, zT], [yTip, zT], [yTip, zTooth + ch], [yTip - ch, zTooth], [yBack, zTooth], [yBack, zA], [yR, zA]];
    pad_pts = [[-yBar - pad_l, z_b], [-yBar + root_in, z_b], [-yBar + root_in, zT], [-yBar - pad_l, zT]];
    module door() translate([0, -pull, 0]) union() {
        translate([0, 0, z_b]) linear_extrude(bar_z) difference() {          // plate: front rail and two anchors
            translate([-xD, yF]) square([2 * xD, yBar - yF]);
            translate([-xA, yCut]) square([2 * xA, yBar - yCut + 1]);
        }
        bar();
        translate([0, 0, zC]) rotate([theta, 0, 0]) translate([0, 0, -zC]) {  // the run's riders turn with it
            along_x(xo - arm_t, xo) polygon(arm_pts);
            along_x(-xo, -xo + arm_t) polygon(arm_pts);
            along_x(xo - pad_w, xo) polygon(pad_pts);
        }
    }
    module box() difference() {
        union() {
            translate([-W, yWall, 0]) cube([2 * W, wall, H]);                 // window wall
            translate([-W, yWall, 0]) cube([2 * W, yE - yWall, floor_t]);     // floor stub behind it
            for (x = [-W, W - wall]) translate([x, yWall, 0]) cube([wall, yE - yWall, H]);   // ends
        }
        for (s = [-1, 1]) translate([s * xArm - aw, yWall - 1, zSill]) cube([2 * aw, wall + 2, win_top - zSill]);
    }
    if (PART == "door" || PART == "all") door();
    if (PART == "box" || PART == "all") box();

    // Analytic volumes at rest: the box's solids without their overlaps; the door's, less the roots inside the bar.
    v_box = 2 * W * wall * H - 2 * (2 * aw) * wall * (win_top - zSill) + 2 * W * (yE - yOuter) * floor_t
        + 2 * wall * (yE - yOuter) * (H - floor_t);
    v_door = (2 * xD * (yBar - yF) - 2 * xA * (yBar - yCut)) * bar_z + 2 * xA * bar_y * bar_z
        + pad_w * pad_l * bar_z + 2 * arm_t * ((yTip - yR) * arm_h - root_in * bar_z + tw * ov - ch * ch / 2);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"door\",\"box\"],\"bear\":[[\"door\",\"box\"]],",
        "\"moves\":[\"door\"],\"stays\":[\"box\"],\"print\":{\"door\":\"-z\",\"box\":\"+y\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"door\":", v_door, ",\"box\":", v_box, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " bar=", bar_l, "x", bar_y, "x", bar_z,
        " run=", 2 * xo, " twist_len=", spring, " theta_max_deg=", th_max, " theta_deg=", theta, " pull=", pull,
        " twist_rate_deg_per_mm=", th_max / spring, " shear_strain=", shear, " seated_overlap=", ov - c,
        " remain=", remain, " theta_clear_deg=", th_clear, " overlap_at=", overlap_at, " click_at=0",
        " false_click=", false_click ? 1 : 0, " lead_in=", ch, " window=", 2 * aw, "x", win_top - zSill,
        " door=", 2 * xD, "x", yTip - yF, " box=", 2 * W, "x", yE - yWall, "x", H,
        " fit_verified=0 force_modelled=0"));
}
torsional_catch(EMIT=true);
