export const articles = [
  {
    id: 'black-holes',
    title: 'Black holes — where gravity wins',
    kicker: 'Gravity’s dead end',
    category: 'PHYSICS',
    readTime: '6 min',
    date: '2026-03-14',
    summary:
      'Gravity is the feeblest force in the universe — until it isn’t. A black hole is the point where it stops negotiating and takes over entirely.',
    intro:
      'Every object has a speed you would need to escape it. For Earth, that’s about 11 km/s. For a black hole, the escape velocity becomes faster than light itself — which is why nothing, not even light, can get out.',
    sections: [
      {
        heading: 'What actually collapses',
        body: [
          'A black hole forms when a very massive star runs out of nuclear fuel at the end of its life. The outward pressure of fusion switches off, and gravity compresses the core inward until there is nothing left to stop it. For a star of about 20 solar masses, that collapse overshoots into a singularity — a point of essentially infinite density.',
          'Everything within a boundary called the event horizon is permanently cut off from the rest of the universe. Astronomers never see the hole itself; they see its shadow against glowing matter, and the way it bends light and flings stars around.',
        ],
      },
      {
        heading: 'They are not vacuums',
        body: [
          'Despite the name, black holes are messy eaters. Gas falling in swirls into an accretion disk, heated by friction to millions of degrees until it glows brilliantly. The supermassive black hole at the Milky Way’s centre, Sagittarius A*, outshines nothing most of the time — but lights up when a snack drifts past.',
          'The nearest known black holes are more than a thousand light-years away. None are close enough to threaten Earth, and gravitational physics means they only pull on whatever enters their event horizon.',
        ],
      },
      {
        heading: 'The observations that ruled',
        body: [
          'For decades black holes were a mathematical curiosity. Then the Event Horizon Telescope photographed the shadow of the one in galaxy M87 in 2019, and LIGO detected gravitational waves — ripples of spacetime itself — from two holes spiralling into each other. In 2022, humanity published the first image of Sagittarius A*, the 4-million-solar-mass behemoth at our own galaxy’s core.',
        ],
      },
    ],
    takeaways: [
      'A black hole is matter crushed until its escape velocity exceeds the speed of light',
      'Nothing crosses the event horizon and ever comes back',
      'We have now photographed two of them directly and heard their collisions',
    ],
    related: ['mars-rovers', 'telescopes'],
  },
  {
    id: 'mars-rovers',
    title: 'How a Mars rover survives the desert',
    kicker: 'Field robots, road-tripping',
    category: 'ENGINEERING',
    readTime: '7 min',
    date: '2026-04-02',
    summary:
      'Rovers arrived on Mars by rocket, survived a sky-crane, and now drive around a world with a minutes-long delay between “you” and “them”. How?',
    intro:
      'Mars is a one-way trip for any rover. Nobody can fix it once it’s there. So the machines are designed to be their own geologists, drivers and paramedics — operating on commands sent from 300 million km away.',
    sections: [
      {
        heading: 'Getting down in one piece',
        body: [
          'Landing on Mars is the hardest engineering step. The atmosphere is too thin for parachutes to finish the job but thick enough to matter. Curiosity and Perseverance solved it with a “sky crane” — a rocket-powered platform that hovered above the ground and lowered the rover on cables, then flew clear of the touchdown site.',
          'The “seven minutes of terror” from entry to touchdown are fully automated. By the time the signal confirming entry arrives on Earth — travelling at the speed of light — the rover has already lived its whole life in those seven minutes.',
        ],
      },
      {
        heading: 'Driving in slow motion',
        body: [
          'Commands are sent once or twice a day, during a narrow window when Mars is above the horizon from Earth. The rover plans its own path between those commands, scanning for rocks and slopes with cameras and deciding when to stop and investigate.',
          'The remote driver’s routine is dictated by signals that take 4 to 24 minutes to arrive, one way. You cannot steer; you send a bundle of waypoints and trust software to avoid the craters in between.',
        ],
      },
      {
        heading: 'Power and clean rooms',
        body: [
          'Curiosity and Perseverance run on radioactive decay — a plutonium-238 power source that has kept them alive for over a decade by warming and electrifying them through Martian winters. Every bolt, wire and seal is baked and scrubbed so a single stray Earth microbe does not get a ride to an alien planet, and so the instruments do not mistake our own bacteria for a sign of life.',
        ],
      },
    ],
    takeaways: [
      'Landing uses a rocket sky-crane and several minutes of blind automation',
      'Driving is a once-a-day conversation with minutes-long signal delays',
      'Rovers run on plutonium heat and sterile-room discipline',
    ],
    related: ['black-holes', 'moons'],
  },
  {
    id: 'telescopes',
    title: 'Telescopes 101 — catching photons from the past',
    kicker: 'Staring backwards in time',
    category: 'OBSERVATION',
    readTime: '5 min',
    date: '2026-05-11',
    summary:
      'Every telescope is a time machine. Light travels at 300,000 km per second, so looking farther into space is always looking further into the past.',
    intro:
      'The Moon appears as it was 1.3 seconds ago, the Sun 8 minutes ago, the nearest star 4 years ago. The most distant galaxy photographed by the James Webb telescope appears as it was 13.5 billion years ago — near the beginning of time itself.',
    sections: [
      {
        heading: 'Mirrors instead of telescopes',
        body: [
          'Big telescopes are all reflectors: a curved mirror collects thousands of times more light than the human eye and focuses it onto a detector. Hubble’s mirror is 2.4 m across; Webb’s is 6.5 m, folded like origami for launch, then unfolded in space to catch infrared light travelling from the first galaxies.',
          'Where you build it matters. Hubble orbits above the blurring atmosphere; Webb sits 1.5 million km from Earth, hiding behind the planet from the Sun’s warmth so its infrared detectors stay near absolute zero.',
        ],
      },
      {
        heading: 'Different wavelengths, different stories',
        body: [
          'Visible light is only a narrow window. The same object looks entirely different in radio waves (cold gas), ultraviolet (hot young stars) or X-rays (planets shredding around dead stars). Astronomers stitch views across the spectrum together to decode what an object actually is.',
          'This is why observatories fly as constellations: Chandra sees X-rays, Web sees infrared, and ground-based radio arrays like ALMA see the cold clouds where stars are born.',
        ],
      },
    ],
    takeaways: [
      'Looking farther in space = looking further back in time',
      'Reflector mirrors collect more light than the eye ever could',
      'Wavelengths reveal different secrets; no single telescope sees everything',
    ],
    related: ['black-holes'],
  },
  {
    id: 'rings',
    title: 'Why do planets have rings?',
    kicker: 'Promotion and demolition',
    category: 'PLANETARY SCIENCE',
    readTime: '5 min',
    date: '2026-06-08',
    summary:
      'Saturn keeps them and Mars never had them. Rings are not decoration — they are the wreckage, and occasionally the debris-delivery system, of gravity’s messy work.',
    intro:
      'A planetary ring is a disk of material orbiting too close to the planet to pull itself together into a moon. Every giant planet in the solar system has one — Saturn’s are just the albed-covered, dazzling ones.',
    sections: [
      {
        heading: 'Where the rings come from',
        body: [
          'Most rings are short-lived scrapyard jewellery. A moon that drifts inside the Roche limit — where tidal forces from the parent planet overwhelm its own gravity — is torn apart, its rubble spreading into a disk. Some rings are also leftover material from the formation of the planet, never managing to accrete.',
          'Saturn’s rings are young on a cosmic scale, perhaps only a few hundred million years old, and mostly water ice that sparkles at the Sun. Uranus and Neptune have darker, dustier systems, and even Jupiter wears a faint ring of dust kicked up by its inner moons.',
        ],
      },
      {
        heading: 'Why the Moon is safe',
        body: [
          'Earth’s Moon orbits far outside the Roche limit, so it stays intact. The rubble that would become rings is constantly pulled together into moons or swept up — ring systems that took shape from thin leftovers are continually being destroyed and replenished.',
          'Watch closely and you can see the mechanism in action: moons orbiting within Saturn’s rings carve gap after gap, “shepherding” the ice into narrow lanes. The rings are less a decoration than an active construction site.',
        ],
      },
    ],
    takeaways: [
      'Rings form inside the Roche limit, where moons can’t hold together',
      'All four giant planets have rings — Saturn’s are just brightest',
      'Rings are young, recycled and constantly shaped by shepherding moons',
    ],
    related: ['telescopes', 'moons'],
  },
  {
    id: 'moons',
    title: 'Moons — little worlds in the dark',
    kicker: 'The population boom',
    category: 'PLANETARY SCIENCE',
    readTime: '6 min',
    date: '2026-07-01',
    summary:
      'There are moons with geysers, moons with atmospheres thicker than Earth’s and moons with more water than all our oceans. The solar system’s most interesting real estate isn’t on planets.',
    intro:
      'A moon is simply a natural object that orbits a planet or dwarf planet — and the definition has been bending ever since Pluto’s five companions joined the party. More than 280 are confirmed, and the census keeps climbing as survey telescopes sharpen.',
    sections: [
      {
        heading: 'Astronomical actors',
        body: [
          'The Moon locked its face to us by tidal forces, which is why we only ever see the same hemisphere as it loops the Earth. The same tidal embrace is universal — almost every sizeable moon in the solar system rotates in sync with its orbit, always showing its planet the same moonlit smile.',
          'Other moons won the lottery in stranger ways: Titan wears a thick nitrogen atmosphere shot through with methane rain; Io is so bent by Jupiter’s tides it is the most volcanically active place in the solar system; Europe hides a global salt-water ocean under 20 km of cracked ice.',
        ],
      },
      {
        heading: 'The smoking gun for life',
        body: [
          'Enceladus, a small Saturnian moon, sprays geysers of water from its south pole — samples that Cassini flew straight through. Europa’s ocean may hold more than twice the water of all Earth’s seas. These ocean-moons are where astrobiologists now think the most plausible places for life, beyond Earth itself, actually are.',
          'That is why mission planning has shifted so sharply outward: Europa Clipper flies by Europa from 2030, and Dragonfly plans to land a rotorcraft on Titan next decade.',
        ],
      },
    ],
    takeaways: [
      'Over 280 moons are confirmed, with more found every year',
      'Many are geologically alive — volcanoes, geysers, hydrocarbon rain',
      'Ice-covered ocean moons are the most promising places to look for life',
    ],
    related: ['mars-rovers', 'rings'],
  },
]

export function getArticleById(id) {
  return articles.find((article) => article.id === id) || null
}