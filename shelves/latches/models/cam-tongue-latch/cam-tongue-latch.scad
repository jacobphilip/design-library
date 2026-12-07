// L3-18 cam tongue, quarter-turn cabinet latch, no detent (L3-07 is the detent sibling). mm. 2026-10-20.
// Four prints: door panel (bore, boss), wing handle with its shaft, a separate cam tongue, frame keeper.
// Load: the door opens +Z. The countersink in the panel boss lifts the handle's conical head; the shaft, in
// tension, lifts the tongue by its two snap barbs; the tongue's TOP face bears on the frame plate's BACK.
// Geometry and defaults are web/model.js's P and derive(), 2026-10-18. No library: cube/cylinder/polygon/rotate_extrude.
// CHOSEN here, not on the page (the page says only "keyed or screwed", nothing bought): a K square key drives
// the tongue; the key is split by a gabled slot into two prongs whose barbs snap under the tongue and hold it.
// The page's flat head underside is a 45 deg cone in a matching countersink, so the handle prints with no ledge.
// MEASURED: nothing. CLR 0.20 per face is UNVERIFIED (bore, key, countersink, barb, tongue-to-frame gaps).
// Holding force, prong strain and the snap force are not modelled; force is unknown on the page too.
// POSE 0 latched (tongue behind the frame), 1 turned 90 deg clear; overlap is lost at overlap_at (~0.73).
// Print (PETG), all "+z" as modelled: panel flat, boss up; handle shaft end down, barb ramps 34 deg from
// vertical, the head's cone underside self-supporting, wing on top; tongue flat; frame plate down, return up.
// Watch: the prong slot (1.2 mm) must print open; elephant foot on the barbs' bed layer stiffens the snap.
// Assembly: shaft down through the panel bore, tongue pushed up over the barbs from below until they click.
// Every part not printed: none (bought is empty).
CLR = 0.20;          // mm clearance per face, UNVERIFIED
SHAFT_R = 3.6;       // mm shaft radius
HEAD_R = 8;          // mm wing head radius
HEAD_H = 4.8;        // mm head height (cone + cylinder)
WING = 16;           // mm wing length
WING_W = 4;          // mm wing width
WING_T = 3.2;        // mm wing height
T_PANEL = 4;         // mm door panel thickness
BOSS_H = 2.4;        // mm boss height above the panel
BOSS_R = 7.2;        // mm boss radius
TONGUE = 20;         // mm tongue reach from the shaft axis
TONGUE_W = 8;        // mm tongue width
TONGUE_T = 3.2;      // mm tongue thickness
HUB_R = 5.5;         // mm tongue hub radius
FRAME_T = 4.5;       // mm frame thickness trapped
FRAME_Y = 12;        // mm frame edge, from the shaft axis (y)
FRAME_W = 8;         // mm frame plate width (y)
FRAME_L = 54;        // mm frame length (x)
RET = 3.4;           // mm frame return thickness (y)
RETURN_H = 10;       // mm frame return height above the frame plate
PW = 46;             // mm panel width (x)
PD = 34;             // mm panel depth (y)
OFFSET = 4.5;        // mm panel underside to tongue top, before CLR
SINK = 1.4;          // mm the head cone sinks below the boss top (chosen)
KEY = 5;             // mm square key across flats (chosen; corners stay inside SHAFT_R)
BARB = 0.6;          // mm barb lip past the key face (chosen)
BARB_H = 1.2;        // mm barb height, ramp included (chosen)
SLOT = 1.2;          // mm prong slot width (chosen; lets each prong close BARB)
SLOT_TOP = -0.8;     // mm z where the slot's gable starts (chosen; below the panel)
PART = "all";        // panel | handle | tongue | frame | all | none
POSE = 0;            // 0 latched, 1 turned 90 deg, tongue clear of the frame
$fn = 96;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module cam_tongue_latch(clr=CLR, shaft_r=SHAFT_R, head_r=HEAD_R, head_h=HEAD_H, wing=WING, wing_w=WING_W,
        wing_t=WING_T, t_panel=T_PANEL, boss_h=BOSS_H, boss_r=BOSS_R, tongue=TONGUE, tongue_w=TONGUE_W,
        tongue_t=TONGUE_T, hub_r=HUB_R, frame_t=FRAME_T, frame_y=FRAME_Y, frame_w=FRAME_W, frame_l=FRAME_L,
        ret=RET, return_h=RETURN_H, pw=PW, pd=PD, offset=OFFSET, sink=SINK, key=KEY, barb=BARB,
        barb_h=BARB_H, slot=SLOT, slot_top=SLOT_TOP, PART=PART, POSE=POSE, EMIT=false) {
    c = max(0.05, clr);
    th = 90 * POSE;                                   // deg, the handle and tongue turn -Z together
    half = tongue_w / 2;
    reach = tongue * cos(th) + half * sin(th);
    remain = reach - frame_y;
    radius = sqrt(tongue * tongue + half * half);
    overlap_at = radius <= frame_y ? -1 : (atan2(half, tongue) + acos(min(1, frame_y / radius))) / 90;
    throat = offset + c;
    behind = throat - frame_t;
    grip = remain > 1e-9 && behind >= -1e-9 ? frame_t : 0;
    z_head = t_panel + boss_h;                        // boss top
    z_tt = -throat;                                   // tongue top
    z_t = z_tt - tongue_t;                            // tongue underside
    hole = shaft_r + c;                               // panel bore radius
    return_y = max(frame_y + frame_w, pd / 2 + c);
    z_cone = z_head - sink;                           // head cone apex ring, r = shaft_r
    cone_h = head_r - shaft_r;                        // 45 deg cone
    z_cyl = z_cone + cone_h;
    z_top = z_head + head_h;
    cs = c * sqrt(2);                                 // radial offset that is c normal to a 45 deg cone
    z_cs0 = z_cone + c - cs;                          // countersink meets the bore
    z_bt = z_t - c;                                   // barb top face
    z_end = z_bt - barb_h;                            // shaft end
    z_key = z_tt + c;                                 // key-to-round transition starts
    hk = key / 2 + c;                                 // tongue hole half-width
    ramp = barb_h - 0.3;
    assert(POSE >= 0 && POSE <= 1);
    assert(z_cyl < z_top, "head cone taller than the head");
    assert(sqrt(2) * key / 2 < shaft_r, "key corners outside the shaft");
    assert(key / 2 + barb < hole, "barbs cannot pass the panel bore");
    assert(slot / 2 >= barb - c, "slot too narrow to let the barbs pass the tongue hole");
    assert(z_cs0 > t_panel, "countersink runs through the panel");
    assert(behind >= 0, "frame thicker than the throat");

    module handle() rotate([0, 0, -th]) difference() {
        union() {
            // Key flare, shaft, head cone and head: ONE revolved profile, so no two round solids meet face to face.
            // The flare starts 0.05 inside the key (45 deg); turned half a facet so no rim vertex lands on the
            // wing's end faces (x = +-head_r). The panel's bore and countersink turn with it.
            rotate([0, 0, 180 / $fn]) rotate_extrude() polygon([[0, z_key - 0.05], [key / 2 - 0.05, z_key - 0.05],
                [shaft_r, z_key - 0.05 + shaft_r - key / 2 + 0.05], [shaft_r, z_cone], [head_r, z_cyl],
                [head_r, z_top], [0, z_top]]);
            translate([-wing / 2, -wing_w / 2, z_top - 0.01]) cube([wing, wing_w, wing_t + 0.01]);
            translate([-key / 2, -key / 2, z_end]) cube([key, key, z_key + 0.5 - z_end]);
            // Barbs 0.05 inside the key's side and end faces, so no barb face is coplanar with a key face.
            for (s = [1, -1]) mirror([s < 0 ? 1 : 0, 0, 0])
                translate([0, key / 2 - 0.05, 0]) rotate([90, 0, 0]) linear_extrude(key - 0.1)
                    polygon([[key / 2 - 0.1, z_end + 0.05], [key / 2, z_end + 0.05],
                        [key / 2 + barb, z_end + 0.05 + ramp], [key / 2 + barb, z_bt], [key / 2 - 0.1, z_bt]]);
        }
        translate([0, shaft_r + 1, 0]) rotate([90, 0, 0]) linear_extrude(2 * shaft_r + 2)
            polygon([[-slot / 2, z_end - 1], [slot / 2, z_end - 1], [slot / 2, slot_top],
                [0, slot_top + slot / 2], [-slot / 2, slot_top]]);
    }
    module tongue_part() rotate([0, 0, -th]) difference() {
        union() {
            translate([0, 0, z_t]) cylinder(h=tongue_t, r=hub_r);
            translate([-half, 0, z_t]) cube([tongue_w, tongue, tongue_t]);
        }
        translate([-hk, -hk, z_t - 1]) cube([2 * hk, 2 * hk, tongue_t + 2]);
    }
    module panel() difference() {
        union() {
            translate([-pw / 2, -pd / 2, 0]) cube([pw, pd, t_panel]);
            translate([0, 0, t_panel - 0.01]) cylinder(h=boss_h + 0.01, r=boss_r);
        }
        rotate([0, 0, 180 / $fn]) {
            translate([0, 0, -1]) cylinder(h=z_head + 2, r=hole);
            translate([0, 0, z_cone - cs]) cylinder(h=cone_h, r1=shaft_r, r2=head_r);
        }
    }
    module frame() union() {
        translate([-frame_l / 2, frame_y, -frame_t]) cube([frame_l, return_y + ret - frame_y, frame_t]);
        translate([-frame_l / 2, return_y, -frame_t]) cube([frame_l, ret, frame_t + return_h]);
    }
    if (PART == "panel" || PART == "all") panel();
    if (PART == "handle" || PART == "all") handle();
    if (PART == "tongue" || PART == "all") tongue_part();
    if (PART == "frame" || PART == "all") frame();

    // Analytic volumes at rest for the two plain parts; the handle and tongue are left to the mesh.
    r_cs = shaft_r + (z_head - z_cone + cs);          // countersink radius at the boss top
    v_panel = pw * pd * t_panel + PI * boss_r * boss_r * boss_h - PI * hole * hole * (z_cs0 - 0)
        - PI * (z_head - z_cs0) / 3 * (hole * hole + hole * r_cs + r_cs * r_cs);
    v_frame = frame_l * (return_y - frame_y) * frame_t + frame_l * ret * (frame_t + return_h);
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"panel\",\"handle\",\"tongue\",\"frame\"],",
        "\"bear\":[[\"handle\",\"panel\"],[\"tongue\",\"frame\"],[\"tongue\",\"handle\"]],",
        "\"moves\":[\"handle\",\"tongue\"],\"stays\":[\"panel\",\"frame\"],",
        "\"print\":{\"panel\":\"+z\",\"handle\":\"+z\",\"tongue\":\"+z\",\"frame\":\"+z\"},",
        "\"bought\":[],\"clr\":", c, ",\"analytic\":{\"panel\":", v_panel, ",\"frame\":", v_frame, "}}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " theta_deg=", th, " throat=", throat,
        " axial_gap_behind_frame=", behind, " tongue_overlap=", remain, " overlap_at=", overlap_at,
        " grip=", grip, " click_at=none", " bore=", 2 * hole, " key=", key, " key_hole=", 2 * hk,
        " barb_engagement=", barb - c, " prong_t=", key / 2 - slot / 2, " prong_l=", slot_top - z_bt,
        " countersink_normal_gap=", c, " total_axial_play=", c + cs + c,
        " fit_verified=0 force_modelled=0"));
}
cam_tongue_latch(EMIT=true);
