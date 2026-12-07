// A4-15 Schwalbenschwanzzapfen (de.; svalestjärt, se.): a tie beam dovetailed into a post, dropped from above. mm. 2026-10-20.
// Post along z, its face at x=STOCK/2; the housing is a dovetail in plan (neck at the face, head at the back), open
// from the seat to the top. Load: the beam's weight bears -z on the housing floor (the seat); withdrawal +x is stopped
// by the tail flanks on the housing flanks. Uplift is free: that is how it goes together. No library: cube/polygon.
// From web/model.js: stock 20, post 80, beam 70, housing 10, neck 8, 14 deg, seat 40, one CLR on flanks (in y), back,
// seat. MEASURED: nothing. CLR 0.20 per face is UNVERIFIED. Every length follows STOCK; CLR and BIT_D do not scale.
// CHOSEN: the tail runs out as a straight NECK for NECK_OUT past the face before the beam's shoulders (page: shoulder
// at the face), so the shoulder dogbones nick the neck outside the post, not the bearing flank; the shoulders sit off.
// CNC "2", BIT_D flat end mill. Setup 1: post held upright, top end up; the housing pocketed down to the seat, its two
// acute (76 deg) head corners dogboned. Setup 2: beam lying top face up; the tail, neck and shoulders cut as one
// through profile, its two shoulder corners dogboned. The 166 deg bend from flank to neck is not relieved: a BIT_D bit
// leaves 0.02 mm there. The post dogbones take the back 4.8 mm of each housing flank, so the flanks bear over the
// front half only (DERIVED flank_bear); DOGBONE=false is the square hand-cut joint with full flanks.
// Print (PETG): post standing (+z), housing up, so each layer carries the horns' pull in its own plane; beam on its
// underside (+z), the flanks are walls. No bridge, no overhang. Horns under 3 mm peel (DERIVED horn).
// The coupon proves the drop-in fit and that the tail will not pull out along x, not a load rating.
STOCK = 20;          // mm square section of post and beam (page 20; -D STOCK=88.9 is a 4x4)
POST_H = 4*STOCK;    // mm post height (page 80)
BEAM_L = 3.5*STOCK;  // mm beam length out from the post face (page 70)
HOUSE = 0.5*STOCK;   // mm housing depth into the post from its face (page 10)
NECK = 0.4*STOCK;    // mm tail width at the post face (page 8)
ANG = 14;            // deg dovetail flank angle, pine (page 14)
SEAT = 2*STOCK;      // mm housing floor above the post foot (page 40)
NECK_OUT = 0.35*STOCK; // mm straight neck from the post face to the beam's shoulders (CHOSEN, see header)
CLR = 0.20;          // mm per face: flanks (in y), back and seat, UNVERIFIED
LIFT = POST_H - SEAT + 0.25*STOCK; // mm beam lift at POSE 1, clear of the post top
BIT_D = 6.35;        // mm router bit (1/4 in)
DOGBONE = true;      // true: dogbone the four inside corners; false: square, hand-cut
PART = "all";        // post | beam | all | none
POSE = 0;            // 0 = beam seated in the housing, 1 = lifted LIFT straight up
EPS = 0.01;          // mm cut overshoot
$fn = 48;

// Composition API: explicit arguments; every derived value is local. `use` skips the standalone call.
module schwalbenschwanzzapfen(stock=STOCK, post_h=POST_H, beam_l=BEAM_L, house=HOUSE, neck=NECK, ang=ANG,
        seat=SEAT, neck_out=NECK_OUT, clr=CLR, lift=LIFT, bit_d=BIT_D, dogbone=DOGBONE,
        PART=PART, POSE=POSE, EMIT=false) {
    s = stock;  c = clr;  t = tan(ang);
    xF = s/2;  xH = xF - house;            // post face, housing back
    nF = neck + 2*c;                       // housing width at the face
    hF = nF + 2*house*t;                   // housing width at the back
    head = neck + 2*(house - c)*t;         // tail width at its back face (x = xH + c)
    xS = xF + neck_out;  xE = xF + beam_l; // beam shoulders, beam end
    z0 = seat + c;  th = s - c;            // beam underside, beam depth
    rem = s/2 + xH;  horn = (s - hF)/2;  open_h = post_h - seat;
    r = bit_d/2;  d = r - 0.05;            // dogbone centre d from the corner, so its edge is 0.05 past it
    a2 = (90 - ang)/2;                     // half the 76 deg head corner
    hp = d*sin(a2);                        // post dogbone centre to each wall
    k = d/sqrt(2);                         // beam (90 deg) dogbone centre to each wall
    seg = function(h) r*r*acos(h/r)*PI/180 - h*sqrt(r*r - h*h);
    // Post head corner (xH, hF/2): bisector of (0,-1) and (cos ang, -sin ang).
    L = sqrt(2 + 2*sin(ang));  bx = cos(ang)/L;  by = (1 + sin(ang))/L;
    pdx = xH + d*bx;  pdy = hF/2 - d*by;
    flank_lost = dogbone ? d*cos(a2) + sqrt(r*r - hp*hp) : 0;     // along the housing flank from the back corner
    flank_len = (house - c)/cos(ang);                             // tail flank inside the post
    flank_bear = flank_len - max(0, flank_lost - c/cos(ang));
    neck_nick = dogbone ? r - k : 0;
    up = lift*POSE;
    assert(POSE >= 0 && POSE <= 1);
    assert(rem >= 3 && horn >= 3, "back wall or horn under 3 mm");
    assert(seat >= 8 && open_h > s, "post below the seat under 8 mm, or no room for the beam");
    assert(neck > 0 && house > c && th > 0);
    assert(!dogbone || bit_d <= nF, "the bit does not fit the housing neck");
    assert(!dogbone || pdy + r < s/2 - 1.2 && pdx - r > -s/2 + 1.2, "a post dogbone breaks out");
    assert(!dogbone || neck/2 + k + r < s/2, "a beam dogbone breaks out of the beam side");
    assert(!dogbone || xS - k - sqrt(r*r - k*k) > xF + c, "a beam dogbone reaches the post");
    assert(neck - 2*neck_nick >= 4, "the nicked neck is under 4 mm");
    assert(lift > open_h - c, "LIFT does not clear the post top");

    module post() difference() {
        translate([-s/2, -s/2, 0]) cube([s, s, post_h]);
        translate([0, 0, seat]) linear_extrude(open_h + EPS) {
            polygon([[xH, -hF/2], [xF + EPS, -(nF/2 - EPS*t)], [xF + EPS, nF/2 - EPS*t], [xH, hF/2]]);
            if (dogbone) for (m = [-1, 1]) translate([pdx, m*pdy]) circle(r=r);
        }
    }
    module beam() translate([0, 0, z0 + up]) linear_extrude(th) difference() {
        polygon([[xH + c, -head/2], [xF, -neck/2], [xS, -neck/2], [xS, -s/2], [xE, -s/2],
                 [xE, s/2], [xS, s/2], [xS, neck/2], [xF, neck/2], [xH + c, head/2]]);
        if (dogbone) for (m = [-1, 1]) translate([xS - k, m*(neck/2 + k)]) circle(r=r);
    }
    if (PART == "post" || PART == "all") post();
    if (PART == "beam" || PART == "all") beam();

    // Analytic volumes: stock less its cuts. A dogbone removes the two circular segments past its walls, less the
    // sliver past the apex (0.05 mm deep, under 0.01 mm^2, ignored).
    n_dog = dogbone ? 2 : 0;
    v_post = s*s*post_h - ((nF + hF)/2*house + n_dog*2*seg(hp))*open_h;
    v_beam = th*((xE - xS)*s + neck*(xS - xF) + (head + neck)/2*(house - c) - n_dog*2*seg(k));
    if (EMIT) echo("MANIFEST", str("{\"parts\":[\"post\",\"beam\"],\"bear\":[[\"post\",\"beam\"]],",
        "\"moves\":[\"beam\"],\"stays\":[\"post\"],",
        "\"print\":{\"post\":\"+z\",\"beam\":\"+z\"},\"bought\":[],\"clr\":", c,
        ",\"analytic\":{\"post\":", v_post, ",\"beam\":", v_beam, "}}"));
    if (EMIT) echo("DERIVED", str("stock=", s, " neck=", neck, " in ", nF, " head=", head, " in ", hF,
        " house=", house, " tail_depth=", house - c, " flank_gap_normal=", c*cos(ang), " seat_gap=", c,
        " back_gap=", c, " shoulder_gap=", neck_out, " rem=", rem, " horn=", horn,
        " horn_at_dogbone=", dogbone ? s/2 - pdy - r : horn, " flank_len=", flank_len, " flank_bear=", flank_bear,
        " neck_nick=", neck_nick, " neck_min=", neck - 2*neck_nick, " withdraw_play=", c/t,
        " engagement_z=", th, " lift=", up, " of ", lift, " dogbone_corners=", 2*n_dog, " fit_verified=0"));
    if (EMIT) echo("CNC", str("{\"setups\":", 2, ",\"bit\":", bit_d, ",\"stock\":", s, "}"));
}
schwalbenschwanzzapfen(EMIT=true);
