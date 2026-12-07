// L5-14 flexure striker, snap-lid container: the catch and the click are separate parts. mm. 2026-10-20.
// Four printed parts: container (keeper, striker wall socket), lid (cocking finger), hook, striker. Load +Z on the lid:
// hook head on its lid pocket floor, foot's upper face on the keeper's lower face; the striker carries none. Geometry
// and defaults are web/model.js P and derive(), 2026-10-18. CHOSEN here: the hook's head/pocket and lid slot, the
// striker's T root in a wall socket open at the rim (the shut lid caps it), the corner pad, tabs, keeper 45° gusset,
// every rest gap = CLR (lid on rim too). No library. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED.
// Flexures turn about their roots as CHORDS, as the page draws them; PHI_MAX 28° is the page's and far past what
// PETG takes: release needs only release_phi, at ~4.3 % root strain. DEPARTURE: finger RIB_W 2.0 deep (page 5), so the
// tongue held cocked while shut is at ~1.8 % (was ~4.2 %, it would creep), ~7.7 N, ~8.5 mJ stored. Sound unmodelled.
// POSE: 0 shut, hook engaged, tongue cocked; to FLEX_END the hook flexes out (silent release at overlap_at); the lid
// lifts LIFT_MAX; the finger's corner rides the toe's lead-in and the tongue is back on the wall at click_at (drawn
// as a step: the cocked tongue pushes the free lid up the 45° lead-in, ~3 N at mu 0.4, and the toe slaps the wall).
// ADDED lead-ins (not on the page), so it now snaps shut: a 45° LEAD chamfer on the toe's inner top edge the finger
// cams out, a 45° ramp under the hook foot the keeper cams out. Assembly: striker into its socket; hook slid +y, dropped.
// Print PETG: container +z (keeper underside 45° then a 1.8 flat); lid top down (-z); hook on its -y end (+y); striker
// flat (+z) exported -D PRINT=true, relaxed: POSE 0 draws it cocked and so would never click. Watch the roots for cracks.
L = 32;              // mm container length (x), page
W = 48;              // mm container width (y), page
H = 24;              // mm container height, page
WALL = 2.5;          // mm wall, page
FLOOR = 2.4;         // mm floor, page
LID_T = 2.6;         // mm lid plate, page
SKIRT = 3.2;         // mm skirt depth, page
SK_T = 1.6;          // mm skirt thickness, page
OV = 1.6;            // mm hook overlap under the keeper, page
HOOK_W = 10;         // mm hook width (y), page
HOOK_Y = -12;        // mm hook centre (y), page
DROP = 10;           // mm hook drop below the lid underside, page
HT = 1.5;            // mm hook foot height, page
BEAM_T = 1.6;        // mm hook beam thickness, page
LIP_W = 3.2;         // mm keeper projection from the front wall, page
LIP_H = 2.4;         // mm keeper height, page
STR_L = 20;          // mm striker length, root to toe end, page
STR_T = 1.6;         // mm striker leaf thickness, page
STR_H = 8;           // mm striker height (z), page
STR_DROP = 6.4;      // mm striker top below the rim, page
ROOT_Y = 20;         // mm striker root (y), page
STR_OFFSET = 2.8;    // mm leaf offset from the wall, page
NECK_L = 4;          // mm neck length, page
HEAD_L = 5;          // mm hammer toe length, page
ROOT_PAD = 2.5;      // mm root pad length (y), page
RIB_W = 2.0;         // mm cocking finger depth (x), page 5: 2.0 holds the tongue under 2 % strain
RIB_Y = 2.4;         // mm cocking finger width (y), page
CONTACT_FRAC = 0.85; // finger contact along the striker, page
STRIKE = 2.8;        // mm finger engagement below the lead-in, page (below the top there)
LEAD = 2.6;          // mm toe lead-in, 45°, run = rise, CHOSEN (> RIB_W + CLR so the finger lands on it)
E_PETG = 2100;       // MPa PETG modulus, for the click force estimate, UNVERIFIED
MU = 0.4;            // PETG on PETG friction, for the pop estimate, UNVERIFIED
PHI_MAX = 28;        // deg hook chord rotation at full flex, page
FLEX_END = 0.4;      // POSE where the flex ends and the lift starts, page
LIFT_MAX = 8;        // mm lid lift at POSE 1, page
HEAD_X = 1.4;        // mm hook head reach inward past the beam, CHOSEN (pocket floor ledge under 2 mm)
POCKET = 1.2;        // mm hook head and lid pocket depth, CHOSEN
TAB_SIDE = 2;        // mm lid hook tab beyond the hook each side (y), CHOSEN
TAB_WALL = 2;        // mm lid hook tab wall outside the slot (x), CHOSEN
NECK_D = 1.2;        // mm striker T neck depth into the wall, CHOSEN
NECK_W = 1.2;        // mm striker T neck width (y), CHOSEN
NECK_Y = 0.3;        // mm striker T neck start past ROOT_Y, CHOSEN
T_HEAD_D = 1.6;      // mm striker T head depth (x), CHOSEN
T_HEAD_W = 3.6;      // mm striker T head width (y), CHOSEN
PAD_IN = 1.5;        // mm inside corner pad behind the socket, CHOSEN
CLR = 0.20;          // mm clearance per face, UNVERIFIED
PART = "all";        // container | lid | hook | striker | all | none
POSE = 0;            // 0 closed and cocked, FLEX_END hook clear, click_at striker fires, 1 lid lifted LIFT_MAX
PRINT = false;       // true: each part as printed (the striker relaxed); export the striker this way

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module flexure_striker_click(l=L, w=W, h=H, wall=WALL, floor_t=FLOOR, lid_t=LID_T, skirt=SKIRT, sk_t=SK_T, ov=OV,
        hook_w=HOOK_W, hook_y=HOOK_Y, drop=DROP, ht=HT, beam_t=BEAM_T, lip_w=LIP_W, lip_h=LIP_H, str_l=STR_L,
        str_t=STR_T, str_h=STR_H, str_drop=STR_DROP, root_y=ROOT_Y, str_offset=STR_OFFSET, neck_l=NECK_L,
        head_l=HEAD_L, root_pad=ROOT_PAD, rib_w=RIB_W, rib_y=RIB_Y, contact_frac=CONTACT_FRAC, strike=STRIKE,
        phi_max=PHI_MAX, flex_end=FLEX_END, lift_max=LIFT_MAX, head_x=HEAD_X, pocket=POCKET, tab_side=TAB_SIDE,
        tab_wall=TAB_WALL, neck_d=NECK_D, neck_w=NECK_W, neck_y=NECK_Y, t_head_d=T_HEAD_D, t_head_w=T_HEAD_W,
        pad_in=PAD_IN, lead=LEAD, e_petg=E_PETG, mu=MU, clr=CLR, PART=PART, POSE=POSE, PRINT=PRINT, EMIT=false) {
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    zl = h + c;                                                    // lid underside, CLR over the rim
    root_x = l + lip_w + c + beam_t;                               // hook beam's outer face and pivot
    tip_x = -beam_t - c - ov;                                      // foot tip, from the pivot
    tip_z = -drop + ht;                                            // foot's upper (bearing) face, from the pivot
    lip_z = zl + tip_z + c;                                        // keeper's lower (bearing) face
    xf = l + lip_w - ov - c;                                       // keeper flat starts; 45° gusset inboard
    release_phi = asin(-(c + beam_t) / sqrt(tip_x * tip_x + tip_z * tip_z)) - atan2(tip_x, -tip_z);
    overlap_at = flex_end * release_phi / phi_max;
    phi = phi_max * clamp(POSE / flex_end);
    lift = lift_max * clamp((POSE - flex_end) / (1 - flex_end));
    click_lift = strike + rib_w + c;                               // finger CLR over the relaxed toe's lead-in
    click_at = flex_end + (1 - flex_end) * click_lift / lift_max;
    fired = lift >= click_lift;
    false_click = click_at < overlap_at;
    full_margin = root_x + tip_x * cos(phi_max) - tip_z * sin(phi_max) - (l + lip_w);
    str_top = h - str_drop;
    str_bot = str_top - str_h;
    pc = l + c;                                                    // striker pivot (x), CLR off the wall
    cy = -str_l * contact_frac;                                    // finger's contact corner, from ROOT_Y
    rr = sqrt(rib_w * rib_w + cy * cy);
    cock = acos(-c / rr) - atan2(-cy, rib_w);                      // tongue angle leaving CLR at the finger
    ang = (fired || PRINT) ? 0 : cock;
    toe_swing = (str_l - head_l) * sin(cock);
    hyb = root_y + neck_y + neck_w / 2 - t_head_w / 2;             // T head's -y face
    sx0 = l - neck_d - t_head_d - c;                               // socket chamber's -x face
    tab_y0 = hook_y - hook_w / 2 - tab_side;
    strain_hook_release = 3 * beam_t * (ov + c) / (2 * drop * drop);
    strain_hook_full = 3 * beam_t * drop * sin(phi_max) / (2 * drop * drop);
    cl = str_l * contact_frac;                                     // tongue lever to the finger
    defl_tongue = rib_w + c;                                       // tongue deflection at the finger, cocked
    strain_tongue = 3 * str_t * defl_tongue / (2 * cl * cl);
    click_force = 3 * e_petg * (str_h * pow(str_t, 3) / 12) * defl_tongue / pow(cl, 3);   // N
    click_energy = click_force * defl_tongue / 2;                  // mJ
    pop_lift = click_force * (1 - mu) / (1 + mu);                  // N on the lid up the 45° lead-in
    fz = str_top - lead - strike;                                  // finger's underside, shut
    ramp = ov + c;                                                 // hook foot ramp run = rise, 45°
    assert(POSE >= 0 && POSE <= 1);
    assert(!false_click, "striker fires before the catch releases");
    assert(full_margin > c, "hook foot does not clear the keeper at full flex");
    assert(sx0 - (l - wall - pad_in) >= 0.8, "socket breaks through the inside pad");
    assert(w / 2 - (hyb + t_head_w + c) >= 0.8, "socket breaks through the side wall");
    assert(xf - l > 0 && ov + c < 2, "keeper flat is a ledge over 2 mm");
    assert(lead >= rib_w + c + 0.2 && lead <= str_offset + str_t - 1, "toe lead-in misses the finger or eats the toe");
    assert(strain_tongue < 0.02, "tongue held over 2 % strain");
    assert(click_lift < lift_max, "finger never clears the tongue");

    // XZ sections extruded in y, centred on yc.
    module xz(width, yc) translate([0, yc + width / 2, 0]) rotate([90, 0, 0]) linear_extrude(width) children();

    module container() difference() {
        union() {
            translate([0, -w / 2, 0]) cube([l, w, floor_t]);
            for (x = [0, l - wall]) translate([x, -w / 2, 0]) cube([wall, w, h]);
            for (y = [-w / 2, w / 2 - wall]) translate([0, y, 0]) cube([l, wall, h]);
            // Inside corner pad, so the striker's socket has wall behind it.
            translate([l - wall - pad_in, hyb - c - 1, 0]) cube([pad_in + 0.5, w / 2 - wall + 0.5 - (hyb - c - 1), h]);
            // Keeper: 45° gusset from the wall, then the flat bearing face at lip_z.
            xz(hook_w, hook_y) polygon([[l - 0.5, lip_z - (xf - l) - 0.5], [xf, lip_z], [l + lip_w, lip_z],
                [l + lip_w, lip_z + lip_h], [l - 0.5, lip_z + lip_h]]);
        }
        // Striker socket: T chamber and throat, open at the rim, floor CLR under the striker.
        translate([sx0, hyb - c, str_bot - c]) cube([t_head_d + 2 * c, t_head_w + 2 * c, h - str_bot + c + 0.01]);
        translate([l - neck_d, root_y + neck_y - c, str_bot - c])
            cube([neck_d + 0.01, neck_w + 2 * c, h - str_bot + c + 0.01]);
    }

    module lid() translate([0, 0, lift]) difference() {
        union() {
            translate([-c - sk_t, -w / 2 - c - sk_t, zl]) cube([l + 2 * (c + sk_t), w + 2 * (c + sk_t), lid_t]);
            for (y = [w / 2 + c, -w / 2 - c - sk_t]) translate([-c - sk_t, y, zl - skirt])
                cube([l + c + sk_t, sk_t, skirt + 0.01]);
            translate([-c - sk_t, -w / 2 - c, zl - skirt]) cube([sk_t, w + 2 * c, skirt + 0.01]);
            translate([l, tab_y0, zl]) cube([root_x + c + tab_wall - l, hook_w + 2 * tab_side, lid_t]);   // hook tab
            translate([l, root_y + cy - rib_y, zl]) cube([pc + rib_w - l, rib_y, lid_t]);                // finger tab
            translate([pc, root_y + cy - rib_y, fz]) cube([rib_w, rib_y, zl - fz + 0.01]);                // finger
        }
        // Hook slot, open at the tab's -y end, and the head's pocket in the top face. Both are drawn back from
        // root_x + c, so their shared +x face is one number.
        translate([root_x + c, tab_y0 - 0.01, zl - 0.01]) mirror([1, 0, 0])
            cube([beam_t + 2 * c, hook_y + hook_w / 2 + c - tab_y0 + 0.01, lid_t + 0.02]);
        translate([root_x + c, hook_y - hook_w / 2 - c, zl + lid_t - pocket]) mirror([1, 0, 0])
            cube([beam_t + head_x + 2 * c, hook_w + 2 * c, pocket + 0.01]);
    }

    module hook() translate([root_x, 0, zl + lift]) {
        zb = lid_t - pocket + c;                                   // head underside, CLR over the pocket floor
        // One section, unioned in 2-D before the one extrude (three extrudes left a non-manifold seam).
        xz(hook_w, hook_y) union() {
            polygon([[-beam_t, -0.01], [0, -0.01], [0, zb + pocket], [-beam_t - head_x, zb + pocket],
                [-beam_t - head_x, zb], [-beam_t, zb]]);
            hull() {                                               // root: fixed slice to the turned beam
                translate([-beam_t, -0.01]) square([beam_t, 0.02]);
                rotate(phi) translate([-beam_t, -0.01]) square([beam_t, 0.02]);
            }
            // rotate() in the xz() section turns +x toward +z; the beam swings outward as the page's rotateY(-phi).
            // The foot's underside is a 45° ramp from its tip out to the beam: the keeper's edge cams it on closing.
            rotate(phi) polygon([[-beam_t, 0], [0, 0], [0, -drop - ramp], [-beam_t, -drop - ramp], [tip_x, -drop],
                [tip_x, tip_z], [-beam_t, tip_z]]);
        }
    }

    module striker() {
        top = h - c;                                               // root's top, 2*CLR under the lid: it caps it
        // 2026-11-12: ONE outline (root and tongue) extruded to the root's height, then the tongue cut down to its
        // own. It was three cubes and the tongue's extrude, sides and bottoms flush; with the tongue straight
        // (ang = 0) the tongue's corner sat exactly on the pad's corner and the mesh came out with a doubled corner
        // and edges with four and six faces (not watertight). Stacking two extrudes did the same at their seam.
        module root2d() {
            translate([pc, root_y]) square([str_t, root_pad]);                                           // pad
            translate([l - neck_d - 0.1, root_y + neck_y]) square([neck_d + c + 0.2, neck_w]);
            translate([l - neck_d - t_head_d, hyb]) square([t_head_d, t_head_w]);                        // T head
        }
        difference() {
            translate([0, 0, str_bot]) linear_extrude(top - str_bot) union() {
                root2d();
                // Root slice hull + tongue, drawn in the tongue's turned frame; nothing of it beside the pad.
                difference() {
                    translate([pc, root_y]) rotate(ang) {
                        hull() {
                            rotate(-ang) square([str_t, 0.01]);
                            square([str_t, 0.01]);
                        }
                        polygon([[0, 0], [str_t, 0], [str_offset + str_t, -neck_l], [str_offset + str_t, -str_l],
                            [0, -str_l], [0, -str_l + head_l], [str_offset, -str_l + head_l], [str_offset, -neck_l]]);
                    }
                    translate([pc + str_t, root_y]) square([str_l, str_l]);
                }
            }
            // Everything below the root line is tongue: STR_H tall.
            translate([pc - 0.5, root_y - 2 * str_l, str_bot + str_h]) cube([3 * str_l, 2 * str_l, top - str_bot]);
            // Toe lead-in: 45° off its inner top edge, LEAD run and rise (the beam beside it starts outboard).
            translate([pc, root_y, str_bot]) rotate([0, 0, ang])
                xz(head_l + 2, -str_l + head_l / 2) polygon([[-1, str_h - lead - 1], [lead + 1, str_h + 1], [-1, str_h + 1]]);
        }
    }
    if (PART == "container" || PART == "all") container();
    if (PART == "lid" || PART == "all") lid();
    if (PART == "hook" || PART == "all") hook();
    if (PART == "striker" || PART == "all") striker();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"container\",\"lid\",\"hook\",\"striker\"],",
        "\"bear\":[[\"container\",\"lid\"],[\"container\",\"hook\"],[\"lid\",\"hook\"],[\"container\",\"striker\"],",
        "[\"lid\",\"striker\"]],\"moves\":[\"lid\",\"hook\",\"striker\"],\"stays\":[\"container\",\"lid\",\"striker\"],",
        "\"motion_windows\":{\"lid_stays\":[[0,", flex_end, "]],\"lid_moves\":[", flex_end, ",1],",
        "\"striker_stays\":[[0,", click_at - 0.001, "],[", click_at + 0.001, ",1]],\"striker_moves\":[0,1]},",
        "\"print\":{\"container\":\"+z\",\"lid\":\"-z\",\"hook\":\"+y\",\"striker\":\"+z\"},",
        "\"bought\":[],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " overlap=", ov, " release_phi_deg=", release_phi,
        " overlap_at=", overlap_at, " click_at=", click_at, " false_click=", false_click ? 1 : 0,
        " full_release_margin=", full_margin, " phi_deg=", phi, " lift=", lift, " fired=", fired ? 1 : 0,
        " cock_deg=", cock, " click_lift=", click_lift, " lead=", lead, " hook_ramp=", ramp, " toe_swing=", toe_swing, " finger_gap=", c, " lip_z=", lip_z, " root_x=", root_x,
        " keeper_flat=", l + lip_w - xf, " root_strain_est_hook_release=", strain_hook_release,
        " root_strain_est_hook_full=", strain_hook_full, " root_strain_est_tongue=", strain_tongue,
        " tongue_defl=", defl_tongue, " click_force_N_est=", click_force, " click_energy_mJ_est=", click_energy,
        " pop_lift_N_est=", pop_lift,
        " print_striker_relaxed=", PRINT ? 1 : 0, " fit_verified=0 sound_modelled=0"));
}
flexure_striker_click(EMIT=true);
