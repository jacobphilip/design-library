// L3-04 push-and-turn child-resistant cap, Rx vial: vial with threaded neck, inner threaded cap, outer cap with drive lugs, and
// a bought compression spring between the roofs (OD 11, wire 1.5, free length over 12.5; no catalogue size picked). mm.
// Load +Z (pulling the closure off): the inner cap's thread flanks bear on the neck thread's upper flanks; the vial carries it.
// The outer cap carries no closure load: it drives the inner cap only while pressed (lugs mesh after GAP), else spins free.
// 2026-10-20. Dimensions are web/model.js's P unless marked CHOSEN. Thread: BOSL2 generic_threaded_rod (threading.scad),
//   24 x 7 RH single start, 2 mm rib, flanks 40 deg from vertical (no standard size); the cap's: that rod grown CLR, same phase.
// CHOSEN (not in model.js): the vial FLOOR and its 50 deg shoulder cone inside; the thread runs from the shoulder (z 3) to z 17,
//   not a 1.25-turn rib from z 6, so its start sits on the shoulder; CREST 0.6; the relief and 50 deg countersink at the cap
//   thread's top; the snap (BEAD on the inner skirt, LIP on the outer, 4 SLITS) bears flat on flat: no pull cams it off.
// MEASURED: nothing; CLR 0.20 UNVERIFIED; spring rate, push force unknown. No closing ratchet: the lugs sit GAP apart at
//   rest, so an unpressed turn either way touches nothing; close it pressed too. POSE 0 closed at rest; 0-S_PUSH presses
//   the outer cap PUSH, then it turns TURN deg CCW and the inner cap follows after BACKLASH and rises lead x turn / 360.
// Print, PETG: vial upright (+z); inner cap open end down (+z), roof a 20.5 mm bridge, bead a 0.8 mm ledge; outer cap roof
//   down (-z), lugs and skirt grow up, the lip a 0.8 mm ledge at the top. Watch the lip fingers' elephant foot.
// Assembly: screw the inner cap on, drop the spring on its roof inside the lugs, push the outer cap down until the lip snaps
//   over the bead; it snaps in from above rest, so the lugs never meet and need no aligning.
include <BOSL2/std.scad>
include <BOSL2/threading.scad>
CLR = 0.20;          // mm clearance per face, UNVERIFIED: thread flanks, cap to cap, lip on bead, lug faces
S_PUSH = 0.3;        // POSE where the press ends and the turn starts
PUSH = 6;            // mm outer cap press travel
GAP = 2.5;           // mm lug gap at rest
TURN = 45;           // deg outer cap turn at POSE 1, one lug pitch
LUG_N = 8;           // lugs on each cap
LUG_SPAN = 15;       // deg lug width at its root
LUG_TIP = 6;         // deg lug width at its tip; the back is the closing ramp
BACKLASH = 12;       // deg between an outer drive face and the inner one it meets
LUG_H = 5;           // mm lug height
LUG_RI = 6;          // mm lug inner radius
LUG_RO = 12.5;       // mm lug outer radius
ROOF_T = 2.5;        // mm roof thickness, both caps
BODY_RO = 14;        // mm vial body outside radius
BODY_RI = 11.5;      // mm vial body inside radius
BODY_H = 14;         // mm vial body height below the shoulder
FLOOR = 2;           // mm vial floor, CHOSEN
SHOULDER_T = 3;      // mm shoulder thickness; its top is z 3
NECK_RO = 10;        // mm neck outside (thread root) radius
NECK_RI = 7.5;       // mm neck bore radius
NECK_TOP = 22;       // mm neck top
RIB_H = 2;           // mm thread depth, root to crest
LEAD = 7;            // mm thread lead = pitch, single start RH
CREST = 0.6;         // mm thread crest width, CHOSEN
FLANK = 1.2;         // mm axial run per mm of depth on each flank (40 deg from vertical), CHOSEN
THREAD_TOP = 17;     // mm top of the neck thread, CHOSEN (model.js 17.35)
CAP_RO = 14.5;       // mm inner cap outside radius
CAP_BOT = 4;         // mm inner cap skirt bottom
OUT_RO = 17;         // mm outer cap outside radius
OUT_BOT = 10;        // mm outer cap skirt bottom at rest
BEAD = 0.8;          // mm bead height on the inner skirt = snap interference + CLR, CHOSEN
BEAD_BAND = 0.5;     // mm bead flat, CHOSEN
SNAP_SLOPE = 1.2;    // rise per mm run of the bead's lead-in cone on top (50 deg from flat), CHOSEN; its underside is flat
LIP_H = 1;           // mm lip bore height on the outer skirt, CHOSEN
SLITS = 4;           // slits in the outer skirt so the lip snaps over the bead, CHOSEN
SLIT_W = 1.5;        // mm slit width, CHOSEN
SLIT_H = 8;          // mm slit height from the skirt bottom, CHOSEN
SPRING_RO = 5.5;     // mm spring envelope outside radius (OD 11)
SPRING_RI = 4;       // mm spring envelope inside radius (wire 1.5)
WIRE = 1.5;          // mm spring wire
COILS = 3;           // spring coils, for the solid length
DRAW_CLR = 0.05;     // mm a bought part is drawn under nominal on its seats
PART = "all";        // vial | inner_cap | outer_cap | spring | all | none
POSE = 0;            // 0 closed at rest, S_PUSH pressed, 1 pressed and turned TURN
FACETS = 96;         // $fn

// The thread profile in pitch units (BOSL2 convention), and the same profile pushed k pitches out along every edge's normal
// and dropped k, as twist-friction-collar.scad and printed-thread.scad do.
function crc_profile(depth, crest, flank) = let(ch=crest/2, rh=ch+flank*depth)
  [[-1/2,-depth],[-rh,-depth],[-ch,0],[ch,0],[rh,-depth],[1/2,-depth]];
function _crc_oline(a,b,k) = let(d=unit(b-a)) [a+k*[-d.y,d.x], d];
function _crc_lx(L1,L2) = let(p=L1[0],d=L1[1],q=L2[0],e=L2[1],den=d.x*e.y-d.y*e.x) abs(den)<1e-12 ? p : p+d*((q.x-p.x)*e.y-(q.y-p.y)*e.x)/den;
function crc_offset(pr,k) = let(n=len(pr), L=[for(i=[0:n-2]) _crc_oline(pr[i],pr[i+1],k)])
  [for(i=[0:n-1]) let(v = i==0 ? _crc_lx(L[0],[[-1/2,0],[0,1]]) : i==n-1 ? _crc_lx(L[n-2],[[1/2,0],[0,1]]) : _crc_lx(L[i-1],L[i])) [v.x, v.y-k]];

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module child_resistant_cap(clr=CLR, s_push=S_PUSH, push=PUSH, gap=GAP, turn=TURN, lug_n=LUG_N, lug_span=LUG_SPAN,
        lug_tip=LUG_TIP, backlash=BACKLASH, lug_h=LUG_H, lug_ri=LUG_RI, lug_ro=LUG_RO, roof_t=ROOF_T, body_ro=BODY_RO,
        body_ri=BODY_RI, body_h=BODY_H, floor_t=FLOOR, shoulder_t=SHOULDER_T, neck_ro=NECK_RO, neck_ri=NECK_RI,
        neck_top=NECK_TOP, rib_h=RIB_H, lead=LEAD, crest=CREST, flank=FLANK, thread_top=THREAD_TOP, cap_ro=CAP_RO,
        cap_bot=CAP_BOT, out_ro=OUT_RO, out_bot=OUT_BOT, bead=BEAD, bead_band=BEAD_BAND, snap_slope=SNAP_SLOPE, lip_h=LIP_H,
        slits=SLITS, slit_w=SLIT_W, slit_h=SLIT_H, spring_ro=SPRING_RO, spring_ri=SPRING_RI, wire=WIRE, coils=COILS,
        draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=FACETS) {
    $fn = FACETS; $slop = 0;
    c = max(0.05, clr);
    clamp = function(x) max(0, min(1, x));
    half = 180 / FACETS;                                   // half a facet: revolves turned off the threads' edges
    // thread: the rod's root sits 0.02 inside the neck so the two never share a face
    r_maj = neck_ro + rib_h;                               // neck crest radius
    dep = (rib_h + 0.02) / lead;                           // profile depth, pitch units
    prof = crc_profile(dep, crest / lead, flank);
    t0 = shoulder_t - 0.01; t1 = thread_top;               // neck rod, its start buried in the shoulder
    r_bore = neck_ro + c + 0.05;                           // inner cap's tooth crests; the grown rod's root (10.18) lies inside
    r_rel = r_maj + c + 0.05;                              // relief over the neck thread's top end
    z_r0 = thread_top + c + 0.1;                           // relief floor = top of the cap's thread
    z_r1 = z_r0 + 1.5;                                     // countersink foot
    z_cs = z_r1 + (r_rel - r_bore) * snap_slope;           // countersink top, then the plain bore to the roof
    c0 = cap_bot - 1 - lead; c1 = z_r0 + 0.5;              // grown rod, both ends in open space; a pitch spare below, as its
                                                           // last 1-2 mm cut short and clashed at POSE 1 when it began at 3
    dz = c0 - t0;                                          // BOSL2 phases a rod from its bottom: turn 360 dz / lead to match
    // caps
    roof_bot = neck_top + c;
    roof_top = roof_bot + roof_t;
    lug_tip_in = roof_top + lug_h;
    orb0 = lug_tip_in + gap + lug_h;                       // outer roof underside at rest
    // snap: bead on the inner skirt, flat underside; the lip's flat top sits CLR under it, so a pull cannot cam it out
    zb0 = out_bot + lip_h + c;                             // bead underside on the inner skirt
    bead_ro = cap_ro + bead;
    r_lip = cap_ro + c;                                    // lip bore
    r_obore = bead_ro + c;                                 // outer skirt bore over the bead
    // motion
    mesh = push - gap;
    push_now = push * clamp(POSE / s_push);
    phi_out = turn * clamp((POSE - s_push) / (1 - s_push));
    contact = backlash - (c / lug_ro) * 180 / PI;          // deg: the drive faces stop CLR apart at the lug's outer radius
    engaged = push_now > gap;
    phi_in = engaged ? max(0, phi_out - contact) : 0;
    rise = lead * phi_in / 360;
    engage_at = s_push * gap / push;
    drive_at = s_push + (1 - s_push) * contact / turn;
    spring_len = orb0 - push_now - roof_top - rise - 2 * draw_clr;
    solid = coils * wire;
    skirt_spare = out_bot - push - (shoulder_t + c);
    tip_spare = (orb0 - push - lug_h) - (roof_top + lead * (turn - contact) / 360);
    lug_pitch = 360 / lug_n;
    lug_a = function(k) 4 + lug_pitch * k;                 // inner lug drive face (its -angle side)
    lug_b = function(k) lug_a(k) + lug_pitch - lug_span - backlash;   // outer lug root start; drive face at lug_b + lug_span
    assert(POSE >= 0 && POSE <= 1);
    assert(mesh > 0, "the lugs never mesh");
    assert(gap > 0, "lugs meshed at rest: not child-resistant");
    assert(skirt_spare > 0, "outer skirt bottoms on the shoulder");
    assert(tip_spare > c, "outer lug tips hit the inner roof");
    assert(z_cs < roof_bot - 0.3, "no room for the countersink under the roof");
    assert(spring_len > solid, "spring pressed solid");
    assert(lug_ri > spring_ro + 0.3, "lugs on the spring");
    assert(zb0 + bead * snap_slope + bead_band < roof_top, "bead off the skirt");

    module rod(d, pr, z0, z1) translate([0, 0, z0])
        generic_threaded_rod(d=d, l=z1 - z0, pitch=lead, profile=pr, blunt_start=false, anchor=BOT);
    module revolve(pts) rotate([0, 0, half]) rotate_extrude() polygon(pts);
    // a lug: an annular-sector quad lofted from footprint (a0, span0) at z0 to (a1, span1) at z1, z0 < z1
    module lug(a0, s0, z0, a1, s1, z1) {
        q = function(a, s, z) [[lug_ri*cos(a), lug_ri*sin(a), z], [lug_ro*cos(a), lug_ro*sin(a), z],
            [lug_ro*cos(a+s), lug_ro*sin(a+s), z], [lug_ri*cos(a+s), lug_ri*sin(a+s), z]];
        polyhedron(concat(q(a0, s0, z0), q(a1, s1, z1)), concat([[0,1,2,3], [7,6,5,4]],
            [for (i = [0:3]) let(j = (i + 1) % 4) each [[i+4, j+4, j], [i+4, j, i]]]));
    }
    module vial() difference() {
        union() {
            revolve([[0, -body_h], [body_ro, -body_h], [body_ro, shoulder_t], [neck_ro, shoulder_t], [neck_ro, neck_top], [0, neck_top]]);
            rod(2 * r_maj, prof, t0, t1);
        }
        revolve([[0, -body_h + floor_t], [body_ri, -body_h + floor_t], [body_ri, -(body_ri - neck_ri) * snap_slope],
            [neck_ri, 0], [neck_ri, neck_top + 1], [0, neck_top + 1]]);
    }
    module inner_home() difference() {
        union() {
            revolve([[r_bore, cap_bot], [cap_ro, cap_bot], [cap_ro, zb0], [bead_ro, zb0],
                [bead_ro, zb0 + bead_band], [cap_ro, zb0 + bead * snap_slope + bead_band],
                [cap_ro, roof_top], [0, roof_top], [0, roof_bot], [r_bore, roof_bot], [r_bore, z_cs], [r_rel, z_r1],
                [r_rel, z_r0], [r_bore, z_r0]]);
            for (k = [0:lug_n-1]) lug(lug_a(k), lug_span, roof_top - 0.01, lug_a(k), lug_tip, lug_tip_in);
        }
        rotate([0, 0, 360 * dz / lead]) rod(2 * (r_maj + c), crc_offset(prof, c / lead), c0, c1);
    }
    module outer_home() difference() {
        union() {
            revolve([[r_lip, out_bot], [out_ro, out_bot], [out_ro, orb0 + roof_t], [0, orb0 + roof_t], [0, orb0],
                [r_obore, orb0], [r_obore, zb0 - c], [r_lip, zb0 - c]]);
            for (k = [0:lug_n-1])
                lug(lug_b(k) + lug_span - lug_tip, lug_tip, orb0 - lug_h, lug_b(k), lug_span, orb0 + 0.01);
        }
        for (i = [0:slits-1]) rotate([0, 0, 360 / lug_n / 2 + i * 360 / slits])
            translate([r_lip - 1, -slit_w / 2, out_bot - 0.01]) cube([out_ro - r_lip + 2, slit_w, slit_h + 0.01]);
    }
    module spring() translate([0, 0, roof_top + rise + draw_clr])
        tube(h=spring_len, or=spring_ro - draw_clr, ir=spring_ri + draw_clr, anchor=BOT);
    if (PART == "vial" || PART == "all") vial();
    if (PART == "inner_cap" || PART == "all") translate([0, 0, rise]) rotate([0, 0, phi_in]) inner_home();
    if (PART == "outer_cap" || PART == "all") translate([0, 0, -push_now]) rotate([0, 0, phi_out]) outer_home();
    if (PART == "spring" || PART == "all") spring();

    engaged_len = min(thread_top, z_r0 + rise) - max(t0, cap_bot + rise);   // mm of cap thread on the neck thread
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"vial\",\"inner_cap\",\"outer_cap\",\"spring\"],",
        "\"bear\":[[\"inner_cap\",\"vial\"],[\"outer_cap\",\"inner_cap\"],[\"spring\",\"inner_cap\"],[\"spring\",\"outer_cap\"]],",
        "\"moves\":[\"outer_cap\",\"inner_cap\",\"spring\"],\"stays\":[\"vial\",\"inner_cap\"],",
        "\"motion_windows\":{\"inner_cap_stays\":[[0,", drive_at, "]],\"inner_cap_moves\":[", drive_at, ",1]},",
        "\"print\":{\"vial\":\"+z\",\"inner_cap\":\"+z\",\"outer_cap\":\"-z\"},",
        "\"bought\":[\"spring\"],\"clr\":", c, "}"));
    if (EMIT) echo("DERIVED", str("fit_per_face=", c, " thread=BOSL2_generic_", 2 * r_maj, "x", lead, "_RH depth=", rib_h,
        " push=", push_now, " phi_out=", phi_out, " phi_in=", phi_in, " rise=", rise, " lug_gap_rest=", gap,
        " lug_mesh_pressed=", mesh, " contact_deg=", contact, " engage_at=", engage_at, " drive_at=", drive_at,
        " engaged=", engaged ? 1 : 0, " thread_engaged=", engaged_len, " turns_to_free=", engaged_len / lead,
        " skirt_spare=", skirt_spare, " tip_spare=", tip_spare, " spring_len=", spring_len, " spring_solid=", solid,
        " spring=OD", 2 * spring_ro, "_wire", wire, "_free_min", orb0 - roof_top, " snap_interference=", bead_ro - r_lip, " snap_return=flat",
        " click_at_open=null fit_verified=0 force_modelled=0"));
}
child_resistant_cap(EMIT=true);
