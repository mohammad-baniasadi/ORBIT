export const featuredMission = {
  id: 'artemis-iii',
  code: 'ART-03',
  name: 'Artemis III',
  destination: 'Lunar South Pole',
  destinationId: 'moon',
  craft: 'SLS / Orion',
  year: '2027',
  status: 'In Development',
  tagline:
    'Two astronauts set down near Shackleton crater — the first crewed return to the Moon in over half a century.',
  accent: '#42C8FF',
}

export const MISSION_TYPES = {
  crewed: 'CREWED',
  rover: 'ROVER',
  orbiter: 'ORBITER',
  flyby: 'FLYBY',
  lander: 'LANDER',
  probe: 'PROBE',
  telescope: 'TELESCOPE',
}

export const missions = [
  {
    id: 'sputnik-1',
    code: 'SPK-01',
    name: 'Sputnik 1',
    agency: 'USSR',
    year: 1957,
    status: 'Complete',
    type: 'probe',
    destination: 'earth',
    craft: 'R-7 rocket',
    tagline: 'A polished sphere beeps Earth into the space age.',
    summary:
      'The first artificial satellite — a metal ball the size of a beach ball that orbited Earth for three weeks, broadcasting a pulse any radio amateur could hear. It did not carry a single scientific instrument beyond temperature and battery sensors; its payload was a culture.',
    highlights: [
      'Launched 4 October 1957, the opening shot of the space age',
      'Circled Earth every 96 minutes at roughly 29,000 km/h',
      'Its beep became the most famous sound in history',
    ],
    outcome:
      'Sputnik proved a satellite could survive the launch and stay aloft, and it triggered the space race — including the creation of NASA a year later.',
  },
  {
    id: 'vostok-1',
    code: 'VST-01',
    name: 'Vostok 1',
    agency: 'USSR',
    year: 1961,
    status: 'Complete',
    type: 'crewed',
    destination: 'earth',
    craft: 'Vostok 3KA',
    tagline: 'Yuri Gagarin becomes the first human in orbit.',
    summary:
      'On 12 April 1961, cosmonaut Yuri Gagarin completed a single 108-minute orbit of Earth. The capsule was almost entirely automatic — Gagarin’s flight was proof that a human being could survive the trip and work in weightlessness.',
    highlights: [
      'First human spaceflight in history',
      '108 minutes, one full orbit, speeds past 27,000 km/h',
      'Gagarin ejected and parachuted separately on landing',
    ],
    outcome:
      'Vostok 1 answered the fundamental question of the era: a person could survive spaceflight. Gagarin became a global icon.',
  },
  {
    id: 'apollo-11',
    code: 'APL-11',
    name: 'Apollo 11',
    agency: 'NASA',
    year: 1969,
    status: 'Complete',
    type: 'crewed',
    destination: 'moon',
    craft: 'Saturn V · Columbia + Eagle',
    tagline: 'Humanity leaves footprints on the Moon.',
    summary:
      'Neil Armstrong and Buzz Aldrin set down the lunar module Eagle in the Sea of Tranquility while Michael Collins orbited above. For 21 hours the surface crew walked, photographed and collected 21 kg of lunar rock before rejoining Columbia.',
    highlights: [
      'First crewed lunar landing — 20 July 1969',
      '21 hours and 36 minutes on the surface',
      'A flag, a plaque, and 21 kg of Moon rock brought home',
    ],
    outcome:
      'Six landings would follow in three years. Apollo 11 remains the hinge point of human exploration — the moment a species left its home world.',
  },
  {
    id: 'voyager-1',
    code: 'VGR-01',
    name: 'Voyager 1',
    agency: 'NASA',
    year: 1977,
    status: 'Active',
    type: 'flyby',
    destination: 'jupiter',
    craft: 'Voyager 77A',
    tagline: 'The fastest human object, heading for the stars.',
    summary:
      'Launched in September 1977 on a rare planetary alignment, Voyager 1 swept past Jupiter and Saturn, photographed their moons in stunning detail, and kept going. In 2012 it crossed the heliopause to become the first spacecraft to enter interstellar space.',
    highlights: [
      'Discovered volcanic plumes erupting on Jupiter’s moon Io',
      'Revealed the fine structure of Saturn’s rings',
      'Crossed into interstellar space in 2012 — first object ever to do so',
    ],
    outcome:
      'Still radioing home from more than 24 billion km away, Voyager 1 carries the Golden Record — a greeting from Earth to whoever finds it.',
  },
  {
    id: 'voyager-2',
    code: 'VGR-02',
    name: 'Voyager 2',
    agency: 'NASA',
    year: 1977,
    status: 'Active',
    type: 'flyby',
    destination: 'neptune',
    craft: 'Voyager 77B',
    tagline: 'The only spacecraft to visit all four gas giants.',
    summary:
      'Voyager 2 took the slow scenic route, using each planet’s gravity to slingshot to the next: Jupiter, Saturn, Uranus and Neptune. It remains the only probe to have flown past Uranus and Neptune, giving us our first real look at the ice giants.',
    highlights: [
      '1979 · Jupiter → 1981 · Saturn → 1986 · Uranus → 1989 · Neptune',
      'Found geysers erupting on Neptune’s moon Triton',
      'First spacecraft beyond 18 billion km, still transmitting',
    ],
    outcome:
      'The four-planet grand tour made Uranus and Neptune real places for the first time — it remains the deepest survey of the outer system ever flown.',
  },
  {
    id: 'hubble',
    name: 'Hubble',
    code: 'HST-90',
    agency: 'NASA / ESA',
    year: 1990,
    status: 'Active',
    type: 'telescope',
    destination: 'earth',
    craft: 'NSTS-31 · Discovery',
    tagline: 'An orbiting eye that rewrote cosmology.',
    summary:
      'Placed in low Earth orbit by space shuttle Discovery, Hubble escaped the blur of the atmosphere and opened a clear window on the universe. Over three decades it has measured the expansion of the cosmos, watched a comet smash into Jupiter, and photographed galaxies billions of years away.',
    highlights: [
      '1995 · The Pillars of Creation — the decade’s signature image',
      'Helped measure the accelerating expansion of the universe',
      'Serviced and upgraded five times by shuttle crews',
    ],
    outcome:
      'Hubble transformed astronomy from a patchy craft into a census of the whole visible universe — and sold the idea of space itself to the public.',
  },
  {
    id: 'cassini-huygens',
    name: 'Cassini–Huygens',
    code: 'CAS-97',
    agency: 'NASA / ESA / ASI',
    year: 1997,
    status: 'Complete',
    type: 'orbiter',
    destination: 'saturn',
    craft: 'Cassini orbiter + Huygens probe',
    tagline: 'Thirteen years in the rings of Saturn.',
    summary:
      'The most ambitious planetary mission ever flown. Cassini orbited Saturn for 13 years while the Huygens probe parachuted onto Titan — the first and only landing on a moon of an outer planet. The mission ended in glory, diving into Saturn’s atmosphere until the signal died.',
    highlights: [
      '2004 · Arrival; 2005 · Huygens lands on Titan',
      'Confirmed geysers of water ice erupting on Enceladus',
      'Cassini’s fallen on 15 September 2017 after 294 orbits',
    ],
    outcome:
      'Cassini found two potential habitats for life under the ice of Enceladus and Titan, redrawing the map of where biology might exist.',
  },
  {
    id: 'curiosity',
    name: 'Curiosity',
    code: 'MSL-CUR',
    agency: 'NASA',
    year: 2012,
    status: 'Active',
    type: 'rover',
    destination: 'mars',
    craft: 'Curiosity · MSL',
    tagline: 'A rover drinking in the dust of Gale Crater.',
    summary:
      'Delivered by an audacious sky-crane that lowered it on cables, Curiosity landed in Gale Crater on 6 August 2012. A full chemistry laboratory on wheels, it set out to ask whether ancient Mars ever had the conditions for microbial life.',
    highlights: [
      'Landed intact after the now-famous “seven minutes of terror”',
      'Found an ancient freshwater lake — the first habitable environment ever confirmed off Earth',
      'Climbed the 5 km-high sedimentary mound, Mount Sharp',
    ],
    outcome:
      'Curiosity proved Mars was once warm and wet enough to host life. It is still driving, a decade and a half on.',
  },
  {
    id: 'perseverance',
    name: 'Perseverance',
    code: 'PER-20',
    agency: 'NASA',
    year: 2021,
    status: 'Active',
    type: 'rover',
    destination: 'mars',
    craft: 'Perseverance + Ingenuity helicopter',
    tagline: 'The search for ancient life — and the first flying machine on Mars.',
    summary:
      'Perseverance landed in Jezero Crater, once the site of a river delta, in February 2021 — with a stowaway. Its small helicopter Ingenuity made the first powered flight on another world, while the rover began drilling samples for a future return to Earth.',
    highlights: [
      'Ingenuity flew 72 times — the first powered flight off Earth',
      'Drilling pristine cores to be returned by a future mission',
      'Testing MOXIE, an experiment that made oxygen from Martian air',
    ],
    outcome:
      'The samples Perseverance is caching could hold the first direct evidence of life beyond Earth — Martian rocks are scheduled to be brought home this decade.',
  },
  {
    id: 'james-webb',
    name: 'James Webb',
    code: 'JWST-21',
    agency: 'NASA / ESA / CSA',
    year: 2021,
    status: 'Active',
    type: 'telescope',
    destination: 'earth',
    craft: 'Ariane 5 + 21 m deployable mirror',
    tagline: 'The deepest, sharpest views of the universe.',
    summary:
      'Webb unfolded in space to become the largest telescope ever flown — 6.5 m of golden mirror parked 1.5 million km away at the L2 point. It sees in infrared, letting it look through dust to watch the first galaxies ignite and dissect the atmospheres of alien worlds.',
    highlights: [
      'Launched Christmas Day 2021; deployed over 29 nail-biting days',
      'Revealed thousands of galaxies in the early universe within weeks',
      'Detected carbon dioxide — and possibly ocean worlds — in exoplanet skies',
    ],
    outcome:
      'Webb is rewriting the first chapter of cosmic history and opening the era of exoplanet atmospheric studies.',
  },
  {
    id: 'new-horizons',
    name: 'New Horizons',
    code: 'NH-06',
    agency: 'NASA',
    year: 2015,
    status: 'Active',
    type: 'flyby',
    destination: 'pluto',
    craft: 'New Horizons · Pluto',
    tagline: 'The fastest spacecraft ever launched — straight at Pluto.',
    summary:
      'Launched at the record speed of 58,000 km/h in 2006, New Horizons reached Pluto in July 2015, turning a fuzzy dot into a world of ice mountains and a gleaming nitrogen heart before racing on into the Kuiper Belt.',
    highlights: [
      'July 2015 · first flyby of Pluto — the door of the solar system',
      'Photographed the heart-shaped glacier Sputnik Planitia',
      'In 2019 flew past the Kuiper Belt object Arrokoth, the most distant world ever visited',
    ],
    outcome:
      'New Horizons showed the “edge of the map” is crowded with strange little worlds — and that the solar system’s story doesn’t end at Neptune.',
  },
  {
    id: 'juno',
    name: 'Juno',
    code: 'JNO-11',
    agency: 'NASA',
    year: 2016,
    status: 'Active',
    type: 'orbiter',
    destination: 'jupiter',
    craft: 'Juno · Jupiter polar orbiter',
    tagline: 'Studying the king of planets from pole to pole.',
    summary:
      'Juno entered a wild polar orbit around Jupiter in July 2016, passing over the cloud tops every 53 days to see what lies beneath. Its radiation-proof instruments map the giant’s gravity, magnetic field and interior structure.',
    highlights: [
      'First polar views of Jupiter, revealing deep jet streams',
      'Measured the depth of the Great Red Spot — far deeper than expected',
      'Broke one radiation record after another surviving Jupiter’s belts',
    ],
    outcome:
      'Juno is writing the interior biography of the largest planet — and of the storms, fields and strange cyclones that cover it.',
  },
  {
    id: 'europa-clipper',
    name: 'Europa Clipper',
    code: 'ECL-24',
    agency: 'NASA',
    year: 2024,
    status: 'En Route',
    type: 'flyby',
    destination: 'europa',
    craft: 'Europa Clipper coast by 2030',
    tagline: 'The best look yet at the ocean hiding under Europa’s ice.',
    summary:
      'Launched in October 2024, Europa Clipper will begin flying past Europa in 2030, skimming 25 km above the ice to measure the ocean beneath with radar, magnetometers and spectrometers. It is NASA’s largest planetary spacecraft ever built.',
    highlights: [
      'Nearly 50 flybys planned, down to just 25 km altitude',
      'Ice-penetrating radar to measure ocean depth',
      'Arrives at Jupiter in 2030 after a 2.9 billion km cruise',
    ],
    outcome:
      'No landing is planned, but Clipper’s data will tell us how deep Europa’s ocean is and whether it might be habitable — steering where the next probe goes.',
  },
  {
    id: 'artemis-iii',
    code: 'ART-03',
    name: 'Artemis III',
    agency: 'NASA',
    year: 2027,
    status: 'In Development',
    type: 'crewed',
    destination: 'moon',
    craft: 'SLS / Orion + Starship HLS',
    tagline: 'Crew boots on the lunar South Pole.',
    summary:
      'Two astronauts will descend to the lunar South Pole aboard a lander derived from SpaceX’s Starship, targeting the eternally shadowed craters near Shackleton that hold water ice — laying groundwork for a permanent lunar base.',
    highlights: [
      'First crewed landing since Apollo 17 in 1972',
      'First landing near the lunar South Pole',
      'Feeds Artemis Base Camp — the planned long-term habitat',
    ],
    outcome:
      'Should it fly, Artemis III closes a 55-year gap and opens the era of sustained, not souvenir, exploration of the Moon.',
  },
]

/** Missions that visited a given world, newest first. */
export function missionsForWorld(worldId) {
  return missions
    .filter((mission) => mission.destination === worldId)
    .slice()
    .reverse()
}

export function getMissionById(id) {
  return missions.find((mission) => mission.id === id) || null
}