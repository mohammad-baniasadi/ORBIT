export const timeline = [
  {
    year: '1957',
    title: 'Sputnik 1',
    kicker: 'The opening signal',
    detail:
      'A 58 cm steel ball rode an R-7 rocket into orbit and beeped for three weeks. The space age began not with a bang but a radio pulse any amateur could tune into.',
    mission: 'sputnik-1',
  },
  {
    year: '1961',
    title: 'Vostok 1',
    kicker: 'A human in orbit',
    detail:
      'Yuri Gagarin completed a single 108-minute revolution of Earth inside an almost fully automatic capsule. The flight settled the era’s biggest question: a person could survive spaceflight.',
    mission: 'vostok-1',
  },
  {
    year: '1965',
    title: 'First spacewalk',
    kicker: 'Out of the airlock',
    detail:
      'Alexei Leonov floated free of his Voskhod capsule for 12 minutes — the first time a human being left a spacecraft. His suit inflated so badly he almost couldn’t get back in.',
  },
  {
    year: '1969',
    title: 'Apollo 11',
    kicker: 'Footprints on the Moon',
    detail:
      'Armstrong and Aldrin spent 21 hours on the lunar surface in the Sea of Tranquility, while Collins orbited overhead. A few steps in grey dust became the iconic moment of the 20th century.',
    mission: 'apollo-11',
    world: 'moon',
  },
  {
    year: '1979',
    title: 'Voyager 1 meets Jupiter',
    kicker: 'The moons come to life',
    detail:
      'Voyager 1 returned the first close look at the king of planets and found volcanoes spewing plumes from its moon Io — the first active volcanism seen anywhere outside Earth.',
    mission: 'voyager-1',
    world: 'jupiter',
  },
  {
    year: '1990',
    title: 'Hubble’s eyes open',
    kicker: 'Rewriting cosmology',
    detail:
      'After a fixable vision defect was repaired by shuttle astronauts, Hubble traded the atmosphere’s blur for clarity. Three decades later it had measured the expansion of the universe itself.',
    mission: 'hubble',
  },
  {
    year: '1998',
    title: 'ISS assembly begins',
    kicker: 'A town in the sky',
    detail:
      'The first modules of the International Space Station docked in low Earth orbit. Sixteen nations would spend two decades building a laboratory the length of a football field — continuously crewed ever since.',
  },
  {
    year: '2012',
    title: 'Curiosity lands on Mars',
    kicker: 'Seven minutes of terror',
    detail:
      'A rocket-powered sky crane lowered a car-sized chemistry lab onto the floor of Gale Crater. Curiosity soon found an ancient freshwater lake — the first confirmed habitable environment beyond Earth.',
    mission: 'curiosity',
    world: 'mars',
  },
  {
    year: '2015',
    title: 'New Horizons reaches Pluto',
    kicker: 'The heart of the edge',
    detail:
      'After a nine-year sprint, the fastest spacecraft ever built turned Pluto from a smudge into a world with nitrogen-glacier heart and mountains kilometres high. The Kuiper Belt had been opened.',
    mission: 'new-horizons',
    world: 'pluto',
  },
  {
    year: '2017',
    title: 'Cassini’s grand finale',
    kicker: 'A deliberate sacrifice',
    detail:
      'Rather than risk contaminating Saturn’s ocean moons, Cassini deliberately dove into the planet’s atmosphere, transmitting until its signal died. Thirteen years of data ended in a controlled blaze for planetary protection.',
    mission: 'cassini-huygens',
    world: 'saturn',
  },
  {
    year: '2021',
    title: 'James Webb launches',
    kicker: 'The golden mirror',
    detail:
      'Webb unfolded a 6.5 m mirror 1.5 million km from Earth and turned its infrared eye on the first galaxies, the birth of stars and the air of distant worlds.',
    mission: 'james-webb',
  },
  {
    year: '2022',
    title: 'Artemis I flies',
    kicker: 'The return road',
    detail:
      'An uncrewed Orion spacecraft circled the Moon and came home, proving the rocket-and-capsule stack that is meant to carry the next astronauts to the lunar surface.',
    mission: 'artemis-iii',
    world: 'moon',
  },
  {
    year: '2024',
    title: 'Europa Clipper launches',
    kicker: 'Chasing a hidden ocean',
    detail:
      'NASA’s largest planetary spacecraft set off for Europa, where a global saltwater ocean sits beneath ice that may hold the ingredients for life. Flybys begin in 2030.',
    mission: 'europa-clipper',
    world: 'europa',
  },
  {
    year: '2027',
    title: 'Artemis III',
    kicker: 'The south pole',
    detail:
      'Two astronauts plan to land near the lunar South Pole — the first crewed return in more than half a century, and the first step toward a permanent Moon base.',
    mission: 'artemis-iii',
    world: 'moon',
  },
]

export function getTimelineEntry(missionId) {
  return timeline.find((entry) => entry.mission === missionId) || null
}