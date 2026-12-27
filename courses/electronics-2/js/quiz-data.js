/* Electronics 2 · quiz-data.js (generated from build/content/electronics-2/exam.py) */
window.E2_QUIZ = {
  lectures: {
    poly: 'Polyphase systems',
    tr: 'Transient analysis',
    fs: 'Fourier series',
    tp: 'Two-port networks',
    tl: 'Transmission lines'
  },
  questions: [
    {
      l: 'poly',
      q: 'A Y generator has a phase voltage of 230 V. What is the line voltage?',
      o: ['230 V', '325 V', '398 V', '690 V'],
      a: 2,
      why: '\\(E_L=\\sqrt3E_\\varphi=1.732\\cdot230=398\\) V.'
    },
    {
      l: 'poly',
      q: 'In a balanced Y system \\(\\mathbf E_{AN}=230\\angle0^\\circ\\). What is the angle of \\(\\mathbf E_{AB}\\) (sequence ABC)?',
      o: ['0°', '+30°', '−30°', '+120°'],
      a: 1,
      why: 'The line voltage leads the phase voltage by 30°: \\(\\mathbf E_{AB}=398\\angle30^\\circ\\).'
    },
    {
      l: 'poly',
      q: 'A balanced Δ load draws 10 A per phase. What is the line current?',
      o: ['10 A', '5.77 A', '17.3 A', '30 A'],
      a: 2,
      why: '\\(I_L=\\sqrt3I_\\varphi=17.3\\) A.'
    },
    {
      l: 'poly',
      q: 'What is the neutral current of a balanced four-wire Y load?',
      o: ['Equal to one line current', 'Three times a line current', 'Zero', '√3 times a line current'],
      a: 2,
      why: 'Three equal currents 120° apart add to zero.'
    },
    {
      l: 'poly',
      q: 'The same three impedances are reconnected from Y to Δ on the same supply. The total power…',
      o: ['stays the same', 'doubles', 'triples', 'drops to a third'],
      a: 2,
      why: 'Each impedance gets \\(\\sqrt3\\) times the voltage, so \\(3\\times\\) the power: \\(P_\\Delta=3P_Y\\).'
    },
    {
      l: 'poly',
      q: 'What does swapping two supply phases do to a three-phase motor?',
      o: ['Nothing', 'Halves its speed', 'Reverses its rotation', 'Stops it'],
      a: 2,
      why: 'It reverses the phase sequence, and with it the direction of the rotating field.'
    },
    {
      l: 'poly',
      q: 'Balanced load: \\(E_L=400\\) V, \\(I_L=10\\) A, \\(\\cos\\theta=0.8\\). Total active power?',
      o: ['3.2 kW', '5.5 kW', '6.9 kW', '9.6 kW'],
      a: 1,
      why: '\\(P=\\sqrt3\\cdot400\\cdot10\\cdot0.8=5543\\) W.'
    },
    {
      l: 'tr',
      q: '\\(\\mathcal L[e^{-3t}\\sin2t]=\\,?\\)',
      o: [
        '\\(\\frac{2}{(s+3)^2+4}\\)',
        '\\(\\frac{s+3}{(s+3)^2+4}\\)',
        '\\(\\frac{2}{(s-3)^2+4}\\)',
        '\\(\\frac{2}{s^2+4}\\cdot\\frac1{s+3}\\)'
      ],
      a: 0,
      why: 'Frequency shift: \\(\\sin2t\\to\\frac2{s^2+4}\\), then \\(s\\to s+3\\).'
    },
    {
      l: 'tr',
      q: 'The s-domain model of an inductor with initial current \\(i(0)\\) (series form) is…',
      o: [
        '\\(sL\\) with a source \\(Li(0)\\)',
        '\\(sL\\) with a source \\(i(0)/s\\) in series',
        '\\(1/sL\\) with a source \\(Li(0)\\)',
        '\\(sL\\) alone'
      ],
      a: 0,
      why: '\\(\\mathbf V=sL\\mathbf I-Li(0)\\): impedance \\(sL\\) in series with a voltage source \\(Li(0)\\).'
    },
    {
      l: 'tr',
      q: '\\(\\mathbf F(s)=\\frac{5}{s(s+2)}\\). What is \\(f(\\infty)\\)?',
      o: ['0', '2.5', '5', '∞'],
      a: 1,
      why: '\\(\\lim_{s\\to0}s\\mathbf F=\\frac52\\). All poles of \\(s\\mathbf F\\) are in the left half-plane, so the theorem applies.'
    },
    {
      l: 'tr',
      q: '\\(\\mathbf F(s)=\\frac{2s+1}{s^2+4s+13}\\). What is \\(f(0^+)\\)?',
      o: ['0', '1/13', '2', '∞'],
      a: 2,
      why: '\\(\\lim_{s\\to\\infty}s\\mathbf F=\\lim\\frac{2s^2+s}{s^2+4s+13}=2\\).'
    },
    {
      l: 'tr',
      q: 'A second-order network has \\(\\zeta=0.3\\). Its step response…',
      o: [
        'rises slowly without overshoot',
        'overshoots and oscillates',
        'is the fastest without overshoot',
        'grows without bound'
      ],
      a: 1,
      why: '\\(\\zeta&lt;1\\): complex poles, underdamped.'
    },
    {
      l: 'tr',
      q: 'Which transfer function is BIBO stable?',
      o: [
        '\\(\\frac{1}{s^2-s+4}\\)',
        '\\(\\frac{s^3}{s^2+2s+1}\\)',
        '\\(\\frac{s+1}{s^2+3s+2}\\)',
        '\\(\\frac{1}{s(s-1)}\\)'
      ],
      a: 2,
      why: 'Poles \\(-1,-2\\), and \\(n\\ge m\\). The first has poles at \\(0.5\\pm j1.94\\); the second has \\(m&gt;n\\); the fourth has a pole at +1.'
    },
    {
      l: 'tr',
      q: 'Series RLC, L = 10 mH, C = 25 µF. Which R gives critical damping?',
      o: ['10 Ω', '20 Ω', '40 Ω', '80 Ω'],
      a: 2,
      why: '\\(\\zeta=\\frac R2\\sqrt{C/L}=1\\Rightarrow R=2\\sqrt{L/C}=40\\ \\Omega\\).'
    },
    {
      l: 'tr',
      q: 'The convolution \\(h*x\\) in time corresponds in the s-domain to…',
      o: [
        '\\(\\mathbf H+\\mathbf X\\)',
        '\\(\\mathbf H\\mathbf X\\)',
        '\\(\\mathbf H/\\mathbf X\\)',
        '\\(s\\mathbf H\\mathbf X\\)'
      ],
      a: 1,
      why: 'Convolution in time is multiplication in s.'
    },
    {
      l: 'fs',
      q: 'Which harmonics does a waveform with half-wave symmetry contain?',
      o: ['Only even', 'Only odd', 'All', 'Only the DC term'],
      a: 1,
      why: '\\(f(t)=-f(t-T/2)\\) cancels the DC term and every even harmonic.'
    },
    {
      l: 'fs',
      q: 'An odd function’s Fourier series contains…',
      o: ['only cosines', 'only sines', 'DC and cosines', 'DC and sines'],
      a: 1,
      why: '\\(f(t)=-f(-t)\\): \\(a_0=a_n=0\\).'
    },
    {
      l: 'fs',
      q: '\\(a_n=3\\), \\(b_n=4\\). What is \\(D_n\\angle\\theta_n\\)?',
      o: [
        '\\(5\\angle53.1^\\circ\\)',
        '\\(5\\angle{-53.1^\\circ}\\)',
        '\\(7\\angle0^\\circ\\)',
        '\\(5\\angle36.9^\\circ\\)'
      ],
      a: 1,
      why: '\\(D_n\\angle\\theta_n=a_n-jb_n=3-j4=5\\angle{-53.1^\\circ}\\).'
    },
    {
      l: 'fs',
      q: 'v = 3 + 4√2 sin ωt V. Its rms value is…',
      o: ['3 V', '4 V', '5 V', '7 V'],
      a: 2,
      why: '\\(\\sqrt{3^2+4^2}=5\\) V (the sine has rms 4 V).'
    },
    {
      l: 'fs',
      q: 'Voltage at ω and current at 3ω (no DC). Their average power is…',
      o: ['the product of the rms values', 'half the product of the peaks', 'zero', 'negative'],
      a: 2,
      why: 'Different frequencies integrate to zero over a period.'
    },
    {
      l: 'fs',
      q: 'Delaying a periodic signal by T/4 changes harmonic n by…',
      o: ['nothing', 'a phase of −n·90°', 'a factor 1/n', 'a phase of −90° for all n'],
      a: 1,
      why: '\\(e^{-jn\\omega_0T/4}=e^{-jn90^\\circ}\\).'
    },
    {
      l: 'tp',
      q: '\\(z_{11}\\) is measured with…',
      o: ['port 2 shorted', 'port 2 open', 'port 1 open', 'both ports shorted'],
      a: 1,
      why: '\\(z_{11}=V_1/I_1|_{I_2=0}\\): output open.'
    },
    {
      l: 'tp',
      q: 'A reciprocal two-port satisfies…',
      o: ['\\(z_{11}=z_{22}\\)', '\\(y_{12}=y_{21}\\)', '\\(A=D\\)', '\\(h_{12}=h_{21}\\)'],
      a: 1,
      why: 'Reciprocity: \\(z_{12}=z_{21}\\), \\(y_{12}=y_{21}\\), \\(h_{12}=-h_{21}\\), \\(\\Delta_T=1\\). \\(z_{11}=z_{22}\\) and \\(A=D\\) are symmetry.'
    },
    {
      l: 'tp',
      q: 'For a cascade connection you…',
      o: ['add the Z matrices', 'add the Y matrices', 'multiply the T matrices', 'multiply the H matrices'],
      a: 2,
      why: '\\(\\mathbf T=\\mathbf T_a\\mathbf T_b\\), in that order.'
    },
    {
      l: 'tp',
      q: 'A gyrator with R = 1 kΩ is loaded with C = 1 µF. The input looks like…',
      o: ['a 1 µF capacitor', 'a 1 H inductor', 'a 1 kΩ resistor', 'an open circuit'],
      a: 1,
      why: '\\(L=CR^2=10^{-6}\\cdot10^6=1\\) H.'
    },
    {
      l: 'tp',
      q: 'An ideal 10:1 transformer (n = 10) is loaded with 8 Ω. The input impedance is…',
      o: ['0.08 Ω', '80 Ω', '800 Ω', '8 Ω'],
      a: 2,
      why: '\\(Z_{in}=n^2Z_0=100\\cdot8=800\\ \\Omega\\).'
    },
    {
      l: 'tl',
      q: 'A lossless line has L = 250 nH/m and C = 100 pF/m. Z₀ = ?',
      o: ['25 Ω', '50 Ω', '75 Ω', '2500 Ω'],
      a: 1,
      why: '\\(Z_0=\\sqrt{L/C}=\\sqrt{2500}=50\\ \\Omega\\).'
    },
    {
      l: 'tl',
      q: 'A 50 Ω line ends in a 150 Ω resistor. Γ and VSWR?',
      o: ['0.5 and 3', '0.33 and 2', '0.5 and 2', '−0.5 and 3'],
      a: 0,
      why: '\\(\\Gamma=\\frac{150-50}{150+50}=0.5\\), VSWR \\(=\\frac{1.5}{0.5}=3\\).'
    },
    {
      l: 'tl',
      q: 'A short-circuited lossless line shorter than λ/4 behaves like…',
      o: ['a capacitor', 'an inductor', 'a resistor', 'an open circuit'],
      a: 1,
      why: '\\(Z_{in}=jZ_0\\tan\\beta l\\) with \\(\\tan&gt;0\\): inductive.'
    },
    {
      l: 'tl',
      q: 'A λ/4 line of Z₀ = 50 Ω is loaded with 25 Ω. Z<sub>in</sub> = ?',
      o: ['25 Ω', '50 Ω', '100 Ω', '12.5 Ω'],
      a: 2,
      why: '\\(Z_{in}=Z_0^2/Z_L=2500/25=100\\ \\Omega\\).'
    },
    {
      l: 'tl',
      q: 'The input impedance of a lossless line repeats every…',
      o: ['λ/8', 'λ/4', 'λ/2', 'λ'],
      a: 2,
      why: '\\(\\tan\\beta y\\) has period \\(\\pi\\): \\(\\beta y=\\pi\\Rightarrow y=\\lambda/2\\).'
    }
  ]
};
