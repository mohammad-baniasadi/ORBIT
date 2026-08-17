/**
 * Space Navigator chat service.
 *
 * Provider-agnostic: the UI never talks to an LLM directly.
 * - If VITE_CHAT_API_URL is set, the client POSTs a chat payload to a backend
 *   endpoint that owns the LLM keys (OpenAI, open-source, etc.). The endpoint
 *   must return `{ reply: string }`.
 * - Otherwise it answers from the built-in mock knowledge base so the UI works
 *   without any backend.
 *
 * The mock answers are intentionally concise, factual and lightly cinematic to
 * match the ORBIT voice.
 */

const API_URL = import.meta.env.VITE_CHAT_API_URL || ''
const MOCK_DELAY_MS = 550

export const CHAT_MODE = API_URL ? 'live' : 'demo'

const WELCOME_MESSAGE =
  'Comm link open. I’m the Navigator — ask me about planets, moons, missions, stars, or anything in the solar system.'

const FALLBACK_REPLY =
  'That signal is out of my charts for now — I’m tuned to the solar system. Try asking about a planet, a moon, a mission, or how far something really is.'

const RULES = [
  {
    keys: ['hello', 'hi ', ' hey', 'greetings', 'good morning', 'good evening'],
    reply:
      'Hello, traveler. We’re clear of the gravity well — ask me anything about the worlds out here.',
  },
  {
    keys: ['who are you', 'what are you', 'your name', 'help'],
    reply:
      'I’m the Navigator, your onboard guide for ORBIT. Planets, moons, missions, distances — if it’s in the solar system, I can chart it.',
  },
  {
    keys: ['mars', 'red planet'],
    reply:
      'Mars is a cold desert of rusted iron — its soil is oxidised like a planet-sized scrapyard. Olympus Mons rises 21 km above the plains, and a day there is 24.6 hours, almost a twin of Earth’s.',
  },
  {
    keys: ['moon', 'lunar'],
    reply:
      'Earth’s Moon is the only place off-world humans have walked. It drifts 3.8 cm farther away every year, and it steadies our planet’s tilt — without it, our seasons would swing wildly.',
  },
  {
    keys: ['jupiter'],
    reply:
      'Jupiter outweighs every other planet combined — 317.8 Earth masses of hydrogen and helium. Its Great Red Spot is a hurricane centuries old, and its magnetic field is 20,000× stronger than ours.',
  },
  {
    keys: ['saturn', 'ring'],
    reply:
      'Saturn’s rings span 280,000 km but are only about 10 m thick in places — an ice disk a thousand times wider than deep. The planet itself is less dense than water; it would float.',
  },
  {
    keys: ['uranus'],
    reply:
      'Uranus rolls around the Sun on its side, knocked over by an ancient collision. Its rings stand vertical and its day is 17.2 hours. It was the first planet discovered by telescope, in 1781.',
  },
  {
    keys: ['neptune'],
    reply:
      'Neptune is the blue abyss at the edge — supersonic winds top 2,100 km/h, the fastest in the solar system. It was found by mathematics before any telescope ever saw it.',
  },
  {
    keys: ['venus'],
    reply:
      'Venus is a runaway greenhouse: 92× Earth’s pressure and a surface hot enough to melt lead at 464°C. A day there is longer than its year, and it spins backwards.',
  },
  {
    keys: ['mercury'],
    reply:
      'Mercury hugs the Sun on an extreme schedule — one day lasts as long as two Mercury years. Yet shadowed polar craters hide water ice that never melts.',
  },
  {
    keys: ['pluto', 'dwarf'],
    reply:
      'Pluto is the edge of the map — a heart-shaped world in the Kuiper Belt with a nitrogen sky that only exists for part of its orbit. It was reclassified in 2006 and is loved regardless.',
  },
  {
    keys: ['europa'],
    reply:
      'Europa wears a cracked shell of ice over a global saltwater ocean that may hold twice the water of all Earth’s seas — a prime hunting ground for life beyond Earth.',
  },
  {
    keys: ['titan'],
    reply:
      'Titan is the only moon with a thick atmosphere — a nitrogen smog over rivers and lakes of liquid methane. It’s like Earth, but with the water swapped for hydrocarbons at −179°C.',
  },
  {
    keys: ['earth', 'our planet'],
    reply:
      'Earth is the densest planet in the solar system and the only known harbour of life — a pale blue dot kept alive by its own biology.',
  },
  {
    keys: ['sun', 'star'],
    reply:
      'The Sun holds 99.8% of the solar system’s mass. Every second it fuses about 600 million tonnes of hydrogen into helium — sunlight is 8 minutes old by the time it reaches you.',
  },
  {
    keys: ['black hole'],
    reply:
      'A black hole is a region where gravity wins — nothing, not even light, escapes. The one at our galaxy’s centre, Sagittarius A*, has about 4 million solar masses and we’ve imaged its shadow.',
  },
  {
    keys: ['gravity'],
    reply:
      'Gravity is the architect of the cosmos — it sculpted the solar system from a spinning cloud of dust 4.6 billion years ago. On Earth it pulls at 9.81 m/s²; on Mars you’d weigh barely a third as much.',
  },
  {
    keys: ['voyager'],
    reply:
      'Voyager 1 and 2 launched in 1977 on a grand tour. Both have crossed into interstellar space, carrying the Golden Record — humanity’s message in a bottle, still travelling at 17 km/s.',
  },
  {
    keys: ['apollo', 'landing'],
    reply:
      'Apollo 11 landed humans on the Moon in July 1969 — the first footprints off Earth. Twelve people have walked there since, the last in 1972. Artemis aims to bring us back to the south pole.',
  },
  {
    keys: ['artemis'],
    reply:
      'Artemis is the programme to return humans to the Moon — this time to the permanently shadowed south pole, where water ice hides in the craters. It’s the stepping stone for Mars.',
  },
  {
    keys: ['perseverance', 'rover', 'mars 2020'],
    reply:
      'Perseverance has been caching sealed Mars samples since 2021, including cores from Jezero crater — an ancient lakebed. A future sample-return mission is meant to bring them home to Earth labs.',
  },
  {
    keys: ['webb', 'jwst', 'telescope'],
    reply:
      'The James Webb Space Telescope sees the early universe in infrared — first light after the Big Bang, newborn planets clearing their nurseries, atmospheres of exoplanets. It’s our deepest window yet.',
  },
  {
    keys: ['iss', 'space station', 'station'],
    reply:
      'The ISS orbits Earth every 90 minutes at about 28,000 km/h, with crews living in zero gravity. It’s been continuously inhabited since November 2000 — longer than many people have been alive.',
  },
  {
    keys: ['asteroid', 'comet', 'meteor', 'impact'],
    reply:
      'Asteroids are the leftover building blocks of planet formation. One hit wiped out the dinosaurs 66 million years ago; today telescopes watch the skies, and missions like DART have proven we can nudge one off course.',
  },
  {
    keys: ['exoplanet', 'another earth', 'life beyond', 'aliens'],
    reply:
      'We’ve confirmed thousands of exoplanets around other stars. The search for another Earth is really a search for biosignatures — chemical fingerprints in the air of distant worlds. No answer yet, but the instruments are getting sharper.',
  },
  {
    keys: ['distance', 'far away', 'how far', 'light year'],
    reply:
      'Space is measured in light-years — one is about 9.46 trillion km, the distance light travels in a year. Neptune sits 4.5 billion km out; the nearest star, Proxima Centauri, is 4.24 light-years away.',
  },
  {
    keys: ['launch', 'rocket', 'how do rockets'],
    reply:
      'Rockets don’t push against the air — Newton’s first law does the work. Exhaust is thrown backwards, and the rocket gains equal momentum forwards. It brings its own reaction mass, so it works in vacuum.',
  },
  {
    keys: ['how old', 'age', 'billions'],
    reply:
      'The universe is about 13.8 billion years old. Our solar system formed 4.6 billion years ago from a collapsing cloud of gas and dust — the Sun ignited at its centre, and the planets grew from the leftover disk.',
  },
]

function pickReply(text, replies, fallback) {
  const lower = text.toLowerCase()
  for (let i = 0; i < RULES.length; i++) {
    if (RULES[i].keys.some((key) => lower.includes(key))) {
      return (replies && replies[i]) || RULES[i].reply
    }
  }
  return fallback || FALLBACK_REPLY
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Ask the navigator for a reply to the latest user message.
 * @param {{ role: 'user' | 'assistant', content: string }[]} messages
 * @param {{ replies?: string[], fallback?: string }} [options] localized strings (28 replies in RULES order)
 * @returns {Promise<string>}
 */
export async function getChatReply(messages, options = {}) {
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')
  const prompt = lastUser ? lastUser.content : ''

  if (API_URL) {
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messages.map(({ role, content }) => ({ role, content })),
          prompt,
        }),
      })
      if (!response.ok) throw new Error(`Chat endpoint returned ${response.status}`)
      const data = await response.json()
      if (typeof data?.reply === 'string' && data.reply.trim()) return data.reply
      throw new Error('Chat endpoint returned no reply')
    } catch (error) {
      console.error('[chatService] Live chat failed, falling back to demo:', error)
      return pickReply(prompt, options.replies, options.fallback)
    }
  }

  await delay(MOCK_DELAY_MS)
  return pickReply(prompt, options.replies, options.fallback)
}

export { WELCOME_MESSAGE }