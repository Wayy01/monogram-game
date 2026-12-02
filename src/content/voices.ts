/**
 * Each familiar's personality: what it says as your companion, on the map and
 * when petted, the letters it sends, and the real folklore behind it.
 * Keep lines short (they live in small speech bubbles). Every level needs an
 * entry; the tests check it.
 */
export interface Voice {
  /** MIDI note its little chirp starts on (low = big familiar). */
  pitch: number;
  /** When a puzzle starts with it as companion. */
  greet: string;
  /** When a line is finished. */
  cheer: readonly string[];
  /** After a mistake or a hint. */
  oops: string;
  /** When you've been still for a while, and for map chatter. */
  idle: string;
  /** When the puzzle is solved. */
  win: string;
  /** When petted in the Grimoire. */
  pet: readonly string[];
  /** Notes it leaves while you're away (two or more). */
  letters: readonly string[];
  /** A true fact about the folklore or nature it comes from. */
  folklore: string;
}

export const VOICES: Record<string, Voice> = {
  sproutling: {
    pitch: 79,
    greet: "Found you! Let's find the picture too.",
    cheer: ["Found a line!", "Ooh, that one was hiding."],
    oops: "Hmm, that one's lost. We'll find it.",
    idle: "zzz… under the moss…",
    win: "I knew it was in there!",
    pet: ["Hehe, that tickles my leaves!", "*happy rustling*"],
    letters: [
      "I found a button under the moss today. It isn't yours, but I'm keeping it safe for whoever lost it. Also, the owl hid a snack in the birch again.",
      "Someone in the wood lost a whistle. I found it in a puddle. I can't whistle, so I'm holding it until you visit.",
    ],
    folklore:
      "Sproutling is our own invention, but Japanese folklore has kodama: spirits that live in old trees. Cutting down a tree with a kodama in it was said to bring bad luck.",
  },
  puffcap: {
    pitch: 76,
    greet: "One, two, hop! Ready to dance?",
    cheer: ["That's the first step!", "Twirl!"],
    oops: "Achoo! …sorry, wrong step.",
    idle: "*hums the old dance*",
    win: "Achoo! That's my happy sneeze!",
    pet: ["Mind the cap, it's sneezy!", "Achoo! Hehehe."],
    letters: [
      "The beetles learned the third step today. They're better at it than the moles. Please don't tell the moles.",
      "I sneezed during practice and the whole ring giggled until moonrise. Best rehearsal we've ever had.",
    ],
    folklore:
      "Fairy rings are real: mushrooms that pop up in a circle as the fungus underground spreads outward. In European folklore they were dance floors for fairies, and stepping inside was risky.",
  },
  emberfox: {
    pitch: 74,
    greet: "Warm paws, sharp eyes. Let's go.",
    cheer: ["Toasty!", "That line's glowing."],
    oops: "Ow, hot coal. Shake it off!",
    idle: "*sniffs for sausages*",
    win: "Now that's a warm camp!",
    pet: ["Careful, the tail's warm.", "*content crackle*"],
    letters: [
      "A traveller shared his rice ball with me tonight without being asked. I made his fire extra cosy. He'll never know why he slept so well.",
      "I found a camp with two sausages and only one person. I took one. Balance is important.",
    ],
    folklore:
      "Emberfox is inspired by kitsune, the foxes of Japanese folklore. They were said to grow more tails as they aged (up to nine), and many carry a glowing 'star ball', the hoshi no tama.",
  },
  moonmoth: {
    pitch: 84,
    greet: "Hush now… let's make something pretty.",
    cheer: ["Silver!", "That line shines."],
    oops: "A cloud passed. Try again.",
    idle: "*collecting moonlight*",
    win: "A new moon for my wings!",
    pet: ["My wings are dusty, sorry!", "*soft flutter*"],
    letters: [
      "Last night's moon was thin and shy. I kept a sliver for you, for a night when you need it.",
      "A little girl dreamed of thunder. I gave her a moon with rain on it. She slept until noon.",
    ],
    folklore: "Real luna moths have no working mouths as adults. They never eat, and live only about a week, just long enough to find each other under the moon.",
  },
  wyrmling: {
    pitch: 72,
    greet: "Ooh, is that shiny? Let's solve it.",
    cheer: ["Sparkly line!", "Mine! I mean… nice!"],
    oops: "Rrr… that's not shiny.",
    idle: "*counting buttons*",
    win: "Into the hoard it goes!",
    pet: ["Do you have any buttons?", "*purring rumble*"],
    letters: [
      "I found a button with four holes AND a crack. It's my second favourite. You are still my favourite shiny thing.",
      "Hoard update: 4,012 buttons. One might be a mint. I licked it to check. It was not a mint.",
    ],
    folklore: "Space rock really does fall on us: tonnes of meteoritic dust land on Earth every day, almost all of it as specks too small to notice.",
  },
  bellytap: {
    pitch: 62,
    greet: "Thump-thump! Let's find the beat.",
    cheer: ["Thump!", "Good rhythm!"],
    oops: "Lost the beat… thump… there.",
    idle: "*taps a slow rhythm*",
    win: "Thump-thump-THUMP!",
    pet: ["Hee, don't tickle the drum!", "*thump of joy*"],
    letters: [
      "The mist came down perfectly today. Nobody told any jokes. It was very safe and a little boring.",
      "I made up a new rhythm for you. It goes thump, thump, pause, giggle. The giggle is the hard part.",
    ],
    folklore:
      "Tanuki are real animals, East Asian raccoon dogs. In folklore they're shape-shifting tricksters said to drum on their round bellies on moonlit nights.",
  },
  puddlehop: {
    pitch: 70,
    greet: "Hello! Please don't bow. Cucumber?",
    cheer: ["Splash!", "Cool and tidy!"],
    oops: "Oh no, a drip! It's fine. It's fine.",
    idle: "*guards the cucumber pile*",
    win: "Not a drop spilled!",
    pet: ["Mind the dish!", "*happy splish*"],
    letters: [
      "A very polite pilgrim almost bowed today. I threw the cucumber so far it landed in the next valley. Worth it.",
      "The spring is clear and cold. I saved you a cucumber. It's in my pocket. It's a bit warm now.",
    ],
    folklore:
      "Kappa are water spirits of Japanese folklore with a water-filled dish on their heads. Their love of cucumbers is why cucumber sushi rolls are called kappa-maki.",
  },
  paperwing: {
    pitch: 88,
    greet: "Shall we fold something together?",
    cheer: ["Crisp fold!", "Neat crease!"],
    oops: "Oops, a crinkle. Flatten it out.",
    idle: "*definitely not reading wishes*",
    win: "Folded perfectly!",
    pet: ["Gently! I crease.", "*rustle rustle*"],
    letters: [
      "I carried three wishes over the pass today and didn't read a single one. The middle one was folded very small. Very hard.",
      "The wind was so strong I flew backwards for an hour. I still got there. Cranes are stubborn.",
    ],
    folklore:
      "Senbazuru is the tradition of folding a thousand paper cranes, which legend says grants a wish. Strings of cranes are left at the Hiroshima Peace Memorial in memory of Sadako Sasaki.",
  },
  inkkoi: {
    pitch: 66,
    greet: "Upstream we go. Again.",
    cheer: ["Almost a dragon!", "Swimmingly!"],
    oops: "Washed back a bit. Keep swimming.",
    idle: "*telling the pond about dragons*",
    win: "Very nearly a dragon!",
    pet: ["Scales are slippery!", "*smug bubbles*"],
    letters: [
      "Reached the falls again. Washed back again. The other fish cheered, which was nice, though one cheered a bit too much.",
      "I've decided to try the falls at night next time. Dragons probably prefer the dark. I'll let you know.",
    ],
    folklore:
      "A Chinese legend says a carp that leaps the great waterfall called the Dragon Gate becomes a dragon. That's why koi stand for perseverance across East Asia.",
  },
  crowmask: {
    pitch: 68,
    greet: "Riddle: what has rows but no oars?",
    cheer: ["Ka! Correct.", "A point to you. Grudgingly."],
    oops: "Ka-ka! One for me.",
    idle: "*updates the scoreboard*",
    win: "Fine. You win. Write it down.",
    pet: ["The feathers are for show!", "*pleased croak*"],
    letters: [
      "Score this week: travellers 2, Crowmask 31. One of the 2 was a goat. I don't want to talk about it.",
      "A riddle: the more you take, the more you leave behind. Bring the answer next time. (Fine. Footsteps.)",
    ],
    folklore:
      "Tengu are mountain spirits of Japanese folklore. The oldest were crow-like karasu-tengu; later ones got long red noses. Both were said to be masters of the sword.",
  },
  lampwick: {
    pitch: 80,
    greet: "Knock knock! …you start.",
    cheer: ["Bright idea!", "Lit!"],
    oops: "Pfft, my flame wobbled.",
    idle: "*thinking of a pun*",
    win: "That's my favourite punchline!",
    pet: ["Don't tickle my wick!", "*crackling giggle*"],
    letters: [
      "New joke: why did the lantern go to school? To get a little brighter. The monks groaned. That counts.",
      "It rained on the shrine steps all night. I kept them lit anyway. A frog sat with me. Frogs are a great audience.",
    ],
    folklore:
      "Chōchin-obake are haunted paper lanterns, a kind of tsukumogami: everyday objects said to come alive after a hundred years of service.",
  },
  beckonpaw: {
    pitch: 78,
    greet: "Come in, come in! Luck's this way.",
    cheer: ["Lucky!", "Paw-fect!"],
    oops: "Unlucky! Wave it off.",
    idle: "*waves at passers-by*",
    win: "Fortune favours you!",
    pet: ["Mind the coin!", "*waves twice as fast*"],
    letters: [
      "A merchant offered me a whole cart of gold for my coin today. I said the cart was lovely, but the story isn't finished yet.",
      "I waved at a sparrow all morning. It finally waved back. I think. It might have been a stretch.",
    ],
    folklore:
      "Maneki-neko, the beckoning cat, is a good-luck charm in Japanese shops. A raised left paw is said to invite customers, a raised right paw to invite money.",
  },
  shishimaru: {
    pitch: 60,
    greet: "AH! …that's how I say hello.",
    cheer: ["ROAR! Good!", "Mighty line!"],
    oops: "Grr, a bad dream. Shoo!",
    idle: "*telling the quiet lion everything*",
    win: "AHHH-UN! We did it!",
    pet: ["Curls are sacred! …okay, one pat.", "*rumbling roar-purr*"],
    letters: [
      "Told the quiet lion all about you today. It said nothing, which means it approves. Loudly. Quietly.",
      "A bad dream tried the steps at midnight. I roared. It rolled all the way back down. Please visit.",
    ],
    folklore:
      "Komainu are the lion-dog guardians of Japanese shrines. One opens its mouth to say 'a', the other closes it on 'un': the first and last sounds, the beginning and end of everything.",
  },
  hopbrella: {
    pitch: 82,
    greet: "Hop! Rain or shine, I'm here.",
    cheer: ["Hop!", "Nicely sheltered!"],
    oops: "Drip! Hop it off.",
    idle: "*hops in a puddle*",
    win: "Hop hop hooray!",
    pet: ["Hee! Mind my ribs.", "*happy hopping*"],
    letters: [
      "Sheltered a mother duck and two ducklings today. They were very wet and very polite.",
      "Still haven't found the boy. Found a lovely old man who laughs at rain, though. I'll keep an eye out. Well. My eye.",
    ],
    folklore:
      "Kasa-obake, the one-eyed hopping umbrella, is another tsukumogami. It turns up again and again in Edo-period pictures and card games, more than in any actual ghost story.",
  },
  mochibun: {
    pitch: 86,
    greet: "Pound, pound! Let's make something sweet.",
    cheer: ["Mochi!", "Soft and sweet!"],
    oops: "Oops, a crumb fell. Look, a star!",
    idle: "*pounding rice*",
    win: "Fresh mochi for everyone!",
    pet: ["Sticky paws, sorry!", "*happy thumping*"],
    letters: [
      "I dropped a whole cake last night. If you saw a very bright star, that was it. Make a wish, it's still warm.",
      "The moon is quiet this week. I'm practising a new pattern with my mallet. It looks a bit like you.",
    ],
    folklore: "In Japan, people see a rabbit pounding mochi in the dark patches of the full moon. In the Chinese version, the moon rabbit pounds the elixir of life instead.",
  },
  sumi: {
    pitch: 64,
    greet: "A blank page! My favourite.",
    cheer: ["Inky!", "Lovely line work."],
    oops: "A blot! Make it a feature.",
    idle: "*doodling in the margins*",
    win: "Signed, sealed, inked!",
    pet: ["Eight arms, eight hugs!", "*blub blub*"],
    letters: [
      "I drew a new familiar in the margin today. It's mostly a hat. Don't tell Crowmask, it'll correct the spelling.",
      "Did you know sumi ink is made from soot? I am mostly soot and opinions.",
    ],
    folklore:
      "Sumi ink is soot mixed with animal glue, pressed into sticks, then ground on a stone with a little water. Old ink sticks are prized, and some are kept for decades before use.",
  },
  grinhorn: {
    pitch: 58,
    greet: "NO peeking at the ending! …go on then.",
    cheer: ["HAH! Good!", "Strong work!"],
    oops: "GRAH! …it's fine. I'm fine.",
    idle: "*guarding the last page*",
    win: "*sniff* …a happy ending.",
    pet: ["Gentle with the horns! …again?", "*big happy rumble*"],
    letters: [
      "Someone tried to read the last page of a mystery first today. I sat on it. They solved it themselves in the end. I cried a bit.",
      "Read a book about a lost duck who found its pond. Flooded the library. Again. They've given me my own towel.",
    ],
    folklore:
      "Oni are the ogres of Japanese folklore. On Setsubun, families throw roasted soybeans out of the door shouting 'Oni wa soto! Fuku wa uchi!': demons out, luck in!",
  },
  cinderplume: {
    pitch: 90,
    greet: "Every picture deserves a second chance.",
    cheer: ["From the ashes!", "Brighter!"],
    oops: "Burnt. Redraw it!",
    idle: "*polishing someone's sketch*",
    win: "Better than the first draft!",
    pet: ["Warm feathers, careful!", "*crackling trill*"],
    letters: [
      "Someone burned a drawing of a horse. I redrew it with the legs the right length. They kept it.",
      "Found a sketch of you in the ashes. Just kidding. Or am I. I'm a little bit kidding.",
    ],
    folklore: "Japan's phoenix is the hō-ō, said to appear in times of peace. A pair stands on the roof of the Phoenix Hall at Byōdō-in, the temple pictured on the ten-yen coin.",
  },
  twintail: {
    pitch: 75,
    greet: "A fresh puzzle. I'll read it twice.",
    cheer: ["Neatly done.", "*approving tail flick*"],
    oops: "A typo. Fix it quietly.",
    idle: "*reading by ghost-fire*",
    win: "A perfect page. I checked twice.",
    pet: ["Behind the ears, please.", "*purrs in stereo*"],
    letters: [
      "Read your last puzzle again. There was nothing to fix. That almost never happens. Well done.",
      "Found a missing comma in the Grimoire and fixed it with my paw. You can see the print if you look closely.",
    ],
    folklore: "In Japanese folklore, a cat that lives long enough becomes a nekomata: its tail splits in two, and it learns to walk on its hind legs and talk.",
  },
  stormcoil: {
    pitch: 55,
    greet: "The inkwell stirs. Let's draw.",
    cheer: ["Thunder!", "Swift as a storm."],
    oops: "Lightning missed. Strike again.",
    idle: "*chasing its pearl (secretly)*",
    win: "A storm of ink!",
    pet: ["…fine. Behind the whiskers.", "*thunder purr*"],
    letters: [
      "The inkwell is calm. I chased my pearl for an hour. Nobody saw. Unless you saw. Did you see?",
      "A small koi tried the falls today. I didn't help. I did, however, make the current a tiny bit slower.",
    ],
    folklore:
      "East Asian dragons are often painted chasing a flaming pearl, a symbol of wisdom. Unlike European dragons they bring the rain, and most of them have no wings at all.",
  },
  scowlshell: {
    pitch: 63,
    greet: "Hmph. …I mean, hello. Let's begin.",
    cheer: ["A worthy line.", "Most honourable!"],
    oops: "A setback. We do not retreat.",
    idle: "*polishing its scowl*",
    win: "Victory! …sorry, was that loud?",
    pet: ["Mind the face, it's for show.", "*happy clicking*"],
    letters: [
      "I helped a hermit crab move house today. The face on my back glared the whole time. The hermit crab was very brave about it.",
      "A wave knocked over my shell collection. I apologised to the wave. It came back and did it again. Waves are like that.",
    ],
    folklore:
      "Heike crabs are real: the ridges on their shells look like scowling faces. Legend says they carry the spirits of Heike samurai who drowned at the Battle of Dan-no-ura in 1185.",
  },
  driftjelly: {
    pitch: 86,
    greet: "Hum something? I'll light the way.",
    cheer: ["Glow!", "Ooh, brighter!"],
    oops: "Flicker… still here!",
    idle: "*bobbing with the waves*",
    win: "All lit up!",
    pet: ["Squishy! Hehe.", "*soft glow*"],
    letters: [
      "A fisherman rowed home very late tonight, humming. He was terrible. I lit him all the way to the pier anyway.",
      "The tide went out and left me in a puddle for an hour. A crab kept me company. He looked grumpy, but he wasn't.",
    ],
    folklore:
      "Some real jellyfish make their own light. The crystal jelly glows green thanks to a protein that scientists later used to light up living cells, work that won a Nobel Prize in 2008.",
  },
  lanternmaw: {
    pitch: 57,
    greet: "Hello! Please don't swim away.",
    cheer: ["Lovely light!", "Bright idea!"],
    oops: "Oh dear. Keep the lantern up.",
    idle: "*polishing its lantern*",
    win: "Ah! Now that's illuminating.",
    pet: ["Watch the teeth! …Thank you.", "*shy rumble*"],
    letters: [
      "A little fish stayed to read by my lantern tonight. It's a long book. I hope it stays for the whole thing.",
      "I practised smiling with my mouth closed. It looks like I'm holding in a sneeze. Progress!",
    ],
    folklore: "Deep-sea anglerfish hunt with a glowing lure on their heads. In many of them the light is made by bacteria living inside the lure, not by the fish itself.",
  },
  kamemaru: {
    pitch: 66,
    greet: "All aboard! And don't open the box.",
    cheer: ["Steady as she goes!", "Smooth sailing!"],
    oops: "A bump in the current. Hold on!",
    idle: "*checking the box is still shut*",
    win: "Arrived! Mind the step.",
    pet: ["Shell scratches! Wonderful.", "*slow happy blink*"],
    letters: [
      "Ferried a family of crabs to the palace today. They asked about the box. I said no. They asked again. I said no in a nicer voice.",
      "The box is still closed. I just wanted you to know. I check it every morning.",
    ],
    folklore:
      "In the tale of Urashima Tarō, a fisherman rides a turtle to the Dragon Palace under the sea. When he comes home and opens the forbidden box, three hundred years catch up with him at once.",
  },
  hollowhale: {
    pitch: 50,
    greet: "Ohhh… a puzzle. Lovely. Slowly now.",
    cheer: ["Mmmm, splendid.", "Whoosh!"],
    oops: "Steady… the village is asleep.",
    idle: "*a deep, happy snore*",
    win: "A song for the moon!",
    pet: ["Mind the lighthouse!", "*rumbling whale song*"],
    letters: [
      "The bakers on my back made a cake for my birthday. I couldn't eat it, but I could smell it, which is almost the same.",
      "Someone on my back is learning the flute. I am trying very hard not to wiggle.",
    ],
    folklore:
      "Sailors' tales from the voyage of Saint Brendan to the Thousand and One Nights tell of travellers who land on an island, light a fire, and discover it's a sleeping whale.",
  },
};

/** A letter's stable id, used to remember which ones have arrived. */
export function letterId(familiarId: string, index: number): string {
  return `${familiarId}:${index}`;
}

export function parseLetterId(id: string): { familiarId: string; index: number } | null {
  const [familiarId, n] = id.split(":");
  const index = Number(n);
  return familiarId && VOICES[familiarId]?.letters[index] ? { familiarId, index } : null;
}
