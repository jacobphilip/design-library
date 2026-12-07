// A1-14 pin-and-clevis linkage. mm. Two printed links; purchased pin and retaining clip.
// Load: eye bore -> pin in double shear -> fork cheek bores -> closed back; axial z side
// loads bear on the eye's broad faces and the fork's inner faces. No library; plain primitives.
// Source: web/model.js defaults: 40 x 20 links, 5 cheeks, 8 eye/back, 8 pin, 12 x 3 head,
// 8 tail and 2.5 cross-hole; the page flattens the tail, ISO 2341-B is round, so drawn round.
// MEASURED: nothing. Fits, material strength and purchased hardware dimensions UNVERIFIED.
// Choice: POSE swings eye 0..60 degrees about z (0 assembled), rather than withdrawing pin.
// Choice: ISO 2341 form B clevis pin envelope uses page dimensions, not a verified stock size;
// match actual head, usable grip and cross-hole position before buying. ISO 1234 split pin
// is the chosen retaining clip: nominal 2 x 16 envelope with a simplified solid 4 mm eye.
// DRAW_CLR shrinks bought mating radii only. Bores follow nominal pin + 2*CLR.
// PETG: fork closed back (x=-40) down, build +x; eye broad underside down, build +z.
// Watch cheek-root layer adhesion and horizontal bore roofs; support/clean bores as needed.
// Coupon assembled span 80 x 20 x 29.8 mm; dimensions in mm, no scale factor. Not load-rated.
LEN = 40;            // mm link length from pin axis
WIDTH = 20;          // mm link width
CHEEK = 5;           // mm each fork cheek thickness
EYE_T = 8;           // mm eye thickness
BACK_T = 8;          // mm fork closed back thickness
PIN_D = 8;           // mm nominal purchased pin diameter
HEAD_D = 12;         // mm assumed pin head diameter, from page
HEAD_H = 3;          // mm assumed pin head thickness, from page
TAIL_H = 8;          // mm cross-drilled tail length, from page
CROSS_D = 2.5;       // mm transverse retaining hole, from page
CLIP_D = 2;          // mm chosen ISO 1234 split pin nominal diameter
CLIP_L = 16;         // mm chosen clip shank envelope length
CLIP_HEAD_D = 4;     // mm chosen simplified clip eye envelope diameter
SWING = 60;          // degrees chosen eye swing at POSE 1
CLR = 0.20;          // mm clearance per face, UNVERIFIED
DRAW_CLR = 0.05;     // mm bought mating envelope radial reduction
PART = "all";        // fork | eye | pin | clip | all | none
POSE = 0;            // fraction 0..1, assembled straight to SWING degrees
$fn = 64;            // facets per circle

module pin_and_clevis(len=LEN, width=WIDTH, cheek=CHEEK, eye_t=EYE_T, back_t=BACK_T,
        pin_d=PIN_D, head_d=HEAD_D, head_h=HEAD_H, tail_h=TAIL_H,
        cross_d=CROSS_D, clip_d=CLIP_D, clip_l=CLIP_L, clip_head_d=CLIP_HEAD_D,
        swing=SWING, clr=CLR, draw_clr=DRAW_CLR, PART=PART, POSE=POSE, EMIT=false, FACETS=64) {
    $fn = FACETS;
    eps = 0.01;
    r = width/2;
    bore = pin_d/2 + clr;
    slot = eye_t + 2*clr;
    eye_z = cheek + clr;
    upper_z = cheek + slot;
    top = upper_z + cheek;
    head_z = top + clr;
    tail_z = -clr-tail_h;
    cross_z = -clr-tail_h/2;
    pin_r = pin_d/2-draw_clr;
    angle = swing*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(PART == "all" || PART == "none" || PART == "fork" || PART == "eye" || PART == "pin" || PART == "clip");
    assert(clr > 0 && draw_clr >= 0 && pin_r > cross_d/2);
    assert(min(cheek, eye_t, back_t, r-bore) >= 2);
    assert(len-back_t > r+clr && abs(swing) <= 90, "eye sweep must clear fork back");
    assert(cross_d > clip_d && clip_d > 2*draw_clr);
    assert(tail_h/2 > max(cross_d, clip_head_d)/2 + clr);
    assert(clip_l/2 > pin_r+clip_head_d/2 && head_d/2 > bore);

    // Rectangle with a semicircular nose; a whole circle overlaps the rectangle, never edge-only.
    module outline() union() {
        translate([-len, -r]) square([len, width]);
        circle(r=r);
    }
    module member(z, t) translate([0, 0, z]) linear_extrude(t) difference() {
        outline();
        circle(r=bore);
    }
    module fork() union() {
        member(0, cheek);
        member(upper_z, cheek);
        translate([-len, -r, cheek-eps]) cube([back_t, width, slot+2*eps]);
    }
    module eye() rotate([0, 0, angle+180]) member(eye_z, eye_t);
    // ISO 2341 form B clevis pin, bought envelope: round shank, head, cross-hole in the tail.
    module pin() difference() {
        union() {
            translate([0, 0, tail_z]) cylinder(r=pin_r, h=head_z-tail_z+eps);
            translate([0, 0, head_z]) cylinder(r=head_d/2-draw_clr, h=head_h);
        }
        translate([0, -pin_r-eps, cross_z]) rotate([-90, 0, 0])
            cylinder(d=cross_d, h=2*pin_r+2*eps);
    }
    // ISO 1234 split pin envelope: unsplit shank and solid eye stand in for bent wire.
    // Ends must be bent after insertion in real use; installed envelope is not a printable clip.
    module clip() union() {
        translate([0, -clip_l/2, cross_z]) rotate([-90, 0, 0])
            cylinder(d=clip_d-2*draw_clr, h=clip_l);
        translate([0, -clip_l/2, cross_z]) sphere(d=clip_head_d);
    }
    if (PART == "fork" || PART == "all") fork();
    if (PART == "eye" || PART == "all") eye();
    if (PART == "pin" || PART == "all") pin();
    if (PART == "clip" || PART == "all") clip();

    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"fork\",\"eye\",\"pin\",\"clip\"],\"bear\":[[\"fork\",\"eye\"],[\"fork\",\"pin\"],[\"eye\",\"pin\"],[\"pin\",\"clip\"]],\"moves\":[\"eye\"],\"stays\":[\"fork\",\"pin\",\"clip\"],\"clr\":", clr, ",\"print\":{\"fork\":\"+x\",\"eye\":\"+z\"},\"bought\":[\"pin\",\"clip\"]}"));
    if (EMIT) echo("DERIVED", str("nominal_pin_d=", pin_d, " bore_d=", 2*bore,
        " eye_t=", eye_t, " slot=", slot, " side_gap=", clr, " pin_drawn_radial_gap=", bore-pin_r,
        " cheek_wall=", r-bore, " fork_stack=", top, " head_gap=", clr,
        " head_underside_z=", head_z, " cross_hole_z=", cross_z, " cross_d=", cross_d,
        " clip_drawn_radial_gap=", (cross_d-clip_d)/2+draw_clr,
        " tail_d=", 2*pin_r, " tail_ligament=", (min(2*pin_r,tail_h)-cross_d)/2,
        " limiting_bearing_mm2=", pin_d*min(eye_t,2*cheek), " back_sweep_gap_min=", len-back_t-r,
        " swing_deg=", angle, " fit_verified=0 hardware_dimensions_verified=0"));
}
pin_and_clevis(EMIT=true, FACETS=$fn);
