// @lib ../cycloidal-drive.mesh.js
// T1-07: four exported solids; fixed pin ring, eccentric input, reverse disc/output.
// CHOICE: page sweeps 2.25 input turns (810 degrees), output -81 degrees.
// SCAD's POSE=s sweeps one input turn; page extends that same law with theta=810*s.
// cycloidal_input(theta): Rz(theta); cyc_center(theta)=e*[cos(theta),sin(theta)].
// cycloidal_disc(theta): T(cyc_center(theta))*Rz(cyc_alpha(theta)); alpha=-theta/lobes.
// Undo the exported disc's POSE=0 centre [e,0] before spinning and replacing it.
// cycloidal_output(theta) uses the same alpha about the origin; cycloidal_ring() stays.
// The partial final input turn and real witness cuts distinguish s=0,0.5,1.
// Print disc/ring/output flat; input flange down. Elevation is a diagram, not verification.
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis;
  const MESH = G.ATLAS_MESH, cache = {}, rad = Math.PI / 180;
  const GATE = ['121 poses, no overlap; disc on the pins 0.198 mm, eccentric and output pins 0.200 mm', 'ok'];   // solid.sh 2026-09-23
  function variant(P) { return MESH.data.variants[P.variant || 'default']; }
  function derive(P) {
    const D = {}, text = variant(P).derived;
    for (const m of text.matchAll(/(?:^|\s)(\w+)=(\[[^\n]*?\](?=\s+\w+=|$)|[^\s]+)/g)) {
      D[m[1]] = m[2][0] === '[' ? JSON.parse(m[2]) : Number.isFinite(+m[2]) ? +m[2] : m[2];
    }
    return D;
  }
  function part(P, name) {
    const key = (P.variant || 'default') + '/' + name;
    return cache[key] || (cache[key] = MESH.geo(variant(P).parts[name]));
  }
  function piece(n, tag, geo, explode) {
    return { part: n, tag, geos: [geo], at: [0, 0, 0], explode };
  }
  const params = { s: 0, focus: 'all', clr: MESH.data.variants.default.manifest.clr };
  function motion(P, D) {
    const theta = P.s * 810 * rad;
    // Direct translations of cyc_center() and cyc_alpha(); no profile reconstruction.
    return { theta, alpha: -theta / D.lobes,
      x: D.e * Math.cos(theta), y: D.e * Math.sin(theta) };
  }
  function pieces(P, D) {
    const q = motion(P, D);
    return [piece(1, 'input', part(P, 'input').clone().rotateZ(q.theta), [0, 0, 36]),
      piece(2, 'disc', part(P, 'disc').clone().translate(-D.e, 0, 0)
        .rotateZ(q.alpha).translate(q.x, q.y, 0), [0, 0, 18]),
      piece(3, 'ring', part(P, 'ring').clone(), [0, 0, 0]),
      piece(4, 'output', part(P, 'output').clone().rotateZ(q.alpha), [0, 0, -24])];
  }
  Atlas.run({
    title: 'Cycloidal drive', eyebrow: 'Transmission / T1-07',
    blurb: 'A robot-joint reducer: the disc orbits quickly while the output turns slowly in the opposite direction.',
    how: [
      '<b>Two motions together.</b> The eccentric carries the disc centre around a small circle. At the same time, the disc turns backwards against the stationary ring pins.',
      '<b>Follow the output.</b> Pins on the output plate engage the enlarged disc holes. The plate follows the disc’s backward spin about the fixed shaft axis, without following its orbit.',
      '<b>The sweep.</b> Drive covers two and a quarter input turns, giving a visible backward output turn. The source’s single-turn motion law is continued unchanged.',
      '<b>Making.</b> Print disc, ring and output flat; print the input flange down. The pins are integral printed features. Add shaft support and retention and check fits; torque, efficiency and wear remain unverified.',
    ],
    public: {
      title: 'Cycloidal drive', eyebrow: 'Transmission / robot joint',
      blurb: 'An eccentric input drives a slow output in the opposite direction inside a fixed ring.',
      how: [
        '<b>Watch the wobble and turn.</b> The disc centre orbits the input axis while its lobes turn backwards against the fixed pins. The close view shows the lobes meeting the pins.',
        '<b>Output.</b> The pins beneath the disc collect its slow backward rotation. Their enlarged holes accommodate the orbit, so the output shaft stays centred.',
        '<b>Drive.</b> Two and a quarter input turns make the reverse output motion easy to follow. The marks and holes belong to the actual solids.',
        '<b>Making.</b> Print the disc, ring and output flat, with the input flange down. Check printed fits and provide shaft support and retention before use.',
      ],
    },
    params, derive, pieces, controls: [
      { type: 'choice', key: 'focus', label: 'Focus', affects: 'all',
        options: [{ label: 'whole', set: { focus: 'all' } },
          { label: 'lobes on the pins', set: { focus: 'detail' } }], note: 'Camera only.' },
      { key: 's', label: 'Drive — 2¼ input turns', min: 0, max: 1, step: 0.005, affects: 'all',
        note: '810° input and −81° output; the disc both orbits and spins backwards, while the ring stays fixed.' },
    ],
    readouts: (P, D) => [
      ['Reduction', D.ratio + ':1 — ten input turns for one output turn', 'ok'],
      ['Output direction', D.direction === -1 ? 'Opposite the input' : 'Same as the input', 'ok'],
      ['Eccentricity e', D.e + ' mm — disc centre orbit radius', 'ok'],
      ['Ring pins / disc lobes', D.N + ' pins / ' + D.lobes + ' lobes', 'ok'],
      ['Maximum pressure angle', D.pressure_angle_max.toFixed(1) + '°', 'ok'],
      ['Output per input revolution', D.output_per_input_deg + '°', 'ok'],
      ['Mesh verification', GATE[0], GATE[1]],
    ],
    parts: ['input', 'disc', 'ring', 'output'].map((name, i) =>
      ({ n: i + 1, name, tok: '--p' + (i + 3), status: 'print' })),
    works: { touch: MESH.data.variants.default.manifest.bear,
      moves: ['input', 'disc', 'output'], stays: ['ring'] },
    at: [0, 0, 0],
    view: (P, D) => P.focus === 'detail'
      ? { center: [D.R - D.Rr, 0, 4], span: D.R * 0.95, theta: 0, phi: 0.14 }
      : { center: [0, 0, 4], span: D.ring_r * 2.6, theta: -0.7, phi: 0.42 },
    elevationBox: '-43 -43 86 98',
    elevation: (svg, P, D) => {
      const q = motion(P, D);
      let out = `<circle r="${D.R}" fill="none" stroke="var(--p5)" stroke-dasharray="2 2"/>
        <circle r="${D.e}" fill="none" stroke="var(--p3)"/>`;
      for (let k = 0; k < D.N; k++) {
        const a = k * 2 * Math.PI / D.N;
        out += `<circle cx="${D.R * Math.cos(a)}" cy="${-D.R * Math.sin(a)}" r="${D.Rr}" fill="none" stroke="var(--p5)"/>`;
      }
      for (let k = 0; k < D.out_pins; k++) {
        const a = k * 2 * Math.PI / D.out_pins + q.alpha;
        const x = D.R_o * Math.cos(a), y = D.R_o * Math.sin(a);
        out += `<circle cx="${q.x + x}" cy="${-q.y - y}" r="${D.hole_r}" fill="none" stroke="var(--p4)"/>
          <circle cx="${x}" cy="${-y}" r="${D.out_pin_r}" fill="none" stroke="var(--p6)"/>`;
      }
      svg.innerHTML = out + `<path d="M 0 0 L ${q.x} ${-q.y}" stroke="var(--p3)"/>
        <path d="M 0 0 L ${D.R_o * Math.cos(q.alpha)} ${-D.R_o * Math.sin(q.alpha)}" stroke="var(--p6)"/>
        <text x="-41" y="44" font-size="3" fill="var(--ink)">Orbit / output diagram, not a section.</text>
        <text x="-41" y="50" font-size="3" fill="var(--ink)">Not mesh verification.</text>`;
    },
  });
})();
