// ---------------------------------------------------------------------------
// Full stories behind the most significant myths. Each: title, culture, art (a constellation
// code from CONSTELLATION_LINES, or a list of star names to draw), paragraphs, where (how to
// find it in the sky) and note (where the retelling comes from).
// ---------------------------------------------------------------------------
const STORIES = {
  orion: {
    title: "Orion and the Scorpion", culture: "Ancient Greece", art: "Ori",
    body: [
      "Orion was a giant among hunters, a son of the sea god Poseidon, so tall and strong that he could wade through the deepest ocean with his head and shoulders above the waves. He hunted on the island of Chios and later in Crete, where he became the companion of Artemis, goddess of the hunt.",
      "But Orion was as proud as he was strong. He boasted that he would kill every beast on Earth. Gaia, the Earth herself, heard the threat to her creatures and answered it with a scorpion. It was small enough to slip unseen through the grass and deadly enough to bring down a giant. The scorpion found Orion, and with one sting the great hunter fell.",
      "The gods placed both of them among the stars, but on opposite sides of the sky, so that the quarrel could never begin again. When Scorpius rises in the east, Orion sinks below the western horizon, still fleeing. When Orion returns in winter, the Scorpion has gone.",
      "Some tellers add a healer to the story. Asclepius, the god of medicine, tried to bring Orion back to life, and he stands in the sky as Ophiuchus, the serpent-bearer, with one foot planted on the Scorpion to hold it down.",
    ],
    where: "Orion rules winter evenings in the northern hemisphere (summer in the southern). Look for the three stars of his belt in a short straight line. Scorpius, with red Antares at its heart, is high on summer evenings, and the two are never above the horizon together.",
    note: "Retold from the versions in Aratus's Phaenomena, Ovid's Fasti and the Roman mythographer Hyginus. Other versions blame Artemis or Apollo for Orion's death.",
  },
  maui: {
    title: "Māui Fishes Up the Land", culture: "Māori and Polynesia", art: "Sco",
    body: [
      "Māui was the youngest of his brothers, and the cleverest. He was a demigod and a trickster, who slowed the Sun so the days would be long enough to work and brought fire to people. His brothers did not want him on their fishing trip, so before dawn he hid beneath the floorboards of their waka, their canoe, and stayed hidden until they were far out at sea.",
      "Māui had made a fishhook from the enchanted jawbone of his grandmother, Murirangawhenua. When his brothers refused him bait, he struck his own nose and smeared the hook with his blood, then let it down into the deep.",
      "Something enormous took the hook. Māui hauled and chanted, and out of the sea rose a fish so vast it became land: Te Ika-a-Māui, the fish of Māui, the North Island of Aotearoa New Zealand. While Māui went to make offerings to the gods, his brothers began to cut up the fish. Its struggles and their knives left the mountains and valleys we see today. The South Island is Te Waka-a-Māui, his canoe, and Stewart Island is Te Punga-a-Māui, its anchor stone.",
      "The great hook was cast into the sky. The curve of stars we call Scorpius is Te Matau-a-Māui, the fishhook of Māui, still hanging over the Pacific. Across Polynesia the story is told in many forms; in Hawaiʻi, Māui fished up the islands with his hook Manaiakalani.",
    ],
    where: "Scorpius is high in the sky on winter evenings in the southern hemisphere (summer in the north). Follow the curved line of stars from red Antares down to the hook-shaped tail.",
    note: "Retold from widely published Māori and Polynesian tradition. Details differ between iwi (tribes) and islands.",
  },
  pleiades: {
    title: "The Seven Sisters", culture: "Ancient Greece", art: ["Alcyone", "Atlas", "Electra", "Maia", "Merope", "Taygeta", "Pleione", "Celaeno", "Asterope"],
    body: [
      "The Pleiades were the seven daughters of the Titan Atlas and the sea nymph Pleione: Maia, Electra, Taygete, Alcyone, Celaeno, Sterope and Merope. They were companions of Artemis and roamed the woods of Boeotia.",
      "The hunter Orion saw them and pursued them, and for seven years he followed wherever they ran. At last Zeus took pity on the sisters, turned them into doves, and set them among the stars. Orion was placed in the sky too, and he still chases them across the heavens every night, never quite catching up.",
      "Most people can see only six of the sisters. Greek writers explained the missing one in two ways. Some said it was Merope, who alone married a mortal, the cunning king Sisyphus, and hides her face in shame. Others said it was Electra, mother of the founder of Troy, who covered her eyes in grief when Troy fell.",
      "The sisters mattered to farmers as well as poets. The poet Hesiod told farmers to start the harvest when the Pleiades rose before dawn in early summer, and to start ploughing when they set at dawn in late autumn.",
    ],
    where: "A tiny, misty dipper-shaped cluster in Taurus, best on autumn and winter evenings in the northern hemisphere. Orion follows it up from the east.",
    note: "Retold from Hesiod's Works and Days, Hyginus and Ovid's Fasti. The sisters' list and the identity of the lost Pleiad vary between ancient sources.",
  },
  matariki: {
    title: "Matariki, the Eyes of the God", culture: "Māori", art: ["Alcyone", "Atlas", "Electra", "Maia", "Merope", "Taygeta", "Pleione", "Celaeno", "Asterope"],
    body: [
      "In the beginning, Ranginui the sky father and Papatūānuku the earth mother lay locked together, and their children lived cramped in the darkness between them. The children argued over what to do, and at last Tāne pushed their parents apart, letting light into the world.",
      "One brother had refused: Tāwhirimātea, god of the winds and storms. He was so furious at the separation of his parents that he tore out his own eyes, crushed them, and flung them into the heavens. They became the cluster of stars called Matariki, which many translate as 'the eyes of the god' (mata ariki). Others read the name as 'little eyes' (mata riki).",
      "Matariki is also told as a mother with her children, the stars Pōhutukawa, Tupuānuku, Tupuārangi, Waitī, Waitā, Waipuna-ā-rangi, Ururangi and Hiwa-i-te-rangi. Each is linked to something in the natural world: the dead, food grown in the ground and food from the trees, fresh water and the sea, rain, the winds, and hopes for the year ahead.",
      "When Matariki reappears in the dawn sky in midwinter, around late June or early July, it marks the Māori New Year. It is a time to remember those who died in the past year, to gather and share food, and to plan for the seasons to come. Since 2022 Matariki has been a public holiday in Aotearoa New Zealand.",
    ],
    where: "The Pleiades, a small misty cluster near Taurus. In New Zealand look low in the north-east just before dawn in late June or early July, when Matariki rises.",
    note: "Retold from published Māori tradition and the explanations shared for the Matariki public holiday. Iwi tell the story and count the stars in different ways.",
  },
  qixi: {
    title: "The Cowherd and the Weaver Girl", culture: "China, Korea and Japan", art: ["Vega", "Altair", "Deneb", "Tarazed", "Alshain"],
    body: [
      "Zhinü, the Weaver Girl, wove the clouds and the colours of the sunset on her loom in heaven. Niulang was a poor, honest cowherd on Earth whose only friend was an old ox. The ox, who had once been a god, told him that heavenly maidens came down to bathe in a certain river.",
      "Niulang hid the Weaver Girl's robe so she could not fly home, and when they met, they fell in love. They married and had two children, and for a while they lived happily on Earth. But in heaven the looms stood still, and the Queen Mother of the West came to take her granddaughter back.",
      "Niulang followed, flying after them wrapped in the hide of his faithful ox, carrying his children in two baskets on a shoulder pole. He had almost reached his wife when the Queen Mother drew her hairpin across the sky and cut a wide, shining river between them. That river is the Milky Way. Zhinü became the star Vega, on one bank, and Niulang became Altair, on the other, with the two small stars beside Altair as their children.",
      "Moved by their grief, the magpies of the world fly up once a year, on the seventh night of the seventh lunar month, and make a bridge with their wings so the lovers can meet. If it rains that night, people say it is their tears. The meeting is celebrated as Qixi in China, Chilseok in Korea and Tanabata in Japan, where people write wishes on strips of paper and hang them on bamboo.",
    ],
    where: "On summer evenings, look high overhead for the Summer Triangle. Vega is the brightest corner and Altair is the corner with a small star on each side. The faint band of the Milky Way runs between them.",
    note: "Retold from the traditional folktale, one of China's Four Great Folktales. Who separates the lovers (the Queen Mother or the Jade Emperor) varies between versions.",
  },
  sopdet: {
    title: "Sopdet and the Rising Nile", culture: "Ancient Egypt", art: "CMa",
    body: [
      "For about seventy days each year, Sirius vanished from Egypt's sky, lost in the glare of the Sun. Then one summer morning it reappeared, a brilliant point low in the east just before sunrise. The Egyptians called the star Sopdet, and they watched for her return more closely than for any other star.",
      "Her return came just before the Nile began to rise. The yearly flood spread fertile black silt across the fields and made farming possible, so Sopdet's reappearance marked the start of the new year and the promise of food. Sopdet was linked with Isis, the great mother goddess. Her husband in the sky was Sah, the constellation we call Orion, linked with Isis's husband Osiris.",
      "In the myth, Osiris was murdered by his brother Set. Isis searched the land for him, mourning, and by her magic brought him back long enough to conceive their son Horus. Long after the pharaohs, people in Egypt still said the Nile rose because of the tears of Isis falling for Osiris, and they celebrated a 'Night of the Drop' each June.",
      "Sopdet also taught astronomers something about time. Egypt's official calendar had exactly 365 days, so it slowly drifted against the real year, and the star's return arrived a little later each year by that calendar. It took about 1,460 years for the two to line up again, a span later called the Sothic cycle.",
    ],
    where: "Sirius is the brightest star in the night sky, low in the south on winter evenings in the northern hemisphere. Follow the line of Orion's belt down and to the left to find it.",
    note: "Based on Egyptian sources including the Pyramid Texts, and on the Osiris myth as told by Plutarch.",
  },
  perseus: {
    title: "Perseus, Medusa and Andromeda", culture: "Ancient Greece", art: "Per",
    body: [
      "King Acrisius of Argos was warned that his daughter's son would kill him, so when Danaë bore Zeus's child, Perseus, he locked mother and baby in a chest and cast it into the sea. They washed up on the island of Seriphos. Years later its king, who wanted Danaë for himself, sent the young Perseus away on a quest meant to kill him: bring back the head of Medusa, the Gorgon whose gaze turned people to stone.",
      "The gods helped him. Hermes lent him winged sandals and a curved sword, Athena a polished shield, and nymphs gave him a cap of invisibility and a bag to hold the head. Looking only at Medusa's reflection in the shield, Perseus cut off her head while she slept. From her neck sprang the winged horse Pegasus.",
      "Flying home, Perseus saw a young woman chained to a rock by the sea. She was Andromeda, princess of Aethiopia. Her mother, Queen Cassiopeia, had boasted that she was more beautiful than the sea nymphs. Poseidon punished the boast by sending the sea monster Cetus to ravage the coast, and an oracle declared that only Andromeda's sacrifice would end it. Perseus killed the monster, some say by showing it Medusa's face, and married Andromeda.",
      "Athena placed the whole family in the sky. Perseus holds up Medusa's head; its eye is the star Algol, whose regular winking made Arab astronomers call it the demon's head. Andromeda lies chained beside him, King Cepheus stands nearby, and Cassiopeia sits on her throne, condemned to circle the pole and hang upside down for part of each night. Cetus and Pegasus are there too.",
    ],
    where: "On autumn evenings in the northern hemisphere, find the W of Cassiopeia. Perseus lies below it toward the Pleiades, and Andromeda's chain of stars runs from the corner of the Great Square of Pegasus. The Andromeda Galaxy sits just off that chain.",
    note: "Retold from Ovid's Metamorphoses, the Library of Pseudo-Apollodorus and Aratus.",
  },
  callisto: {
    title: "Callisto, the Great Bear", culture: "Ancient Greece", art: "UMa",
    body: [
      "Callisto was a huntress and a companion of Artemis, sworn like all of them never to marry. Zeus desired her and, disguised as Artemis herself, came close enough to seduce her. When Artemis later discovered Callisto was pregnant, she banished her from the band of huntresses.",
      "Callisto gave birth to a son, Arcas. Then she was turned into a bear. Some say it was jealous Hera's doing, some Artemis's, and some say Zeus did it to hide her. For years she wandered the forests, unable to speak, while her son grew up to be a hunter.",
      "One day Arcas met a bear in the woods that would not run from him. It was his mother, trying to reach him. He raised his spear, but before he could strike, Zeus swept them both into the sky: Callisto as the Great Bear and Arcas as the Little Bear, or in some versions as the herdsman Boötes, who follows her around the pole.",
      "Hera was not satisfied. She persuaded the ocean gods never to let the two bears bathe in their waters. That is why, from Greece and much of the north, the bears never set below the horizon, but circle the pole star all night and all year. Some joked that the bears' tails are so long because Zeus swung them into the sky by them.",
    ],
    where: "The seven bright stars of the Big Dipper form the Great Bear's back and tail. They are visible all year from mid-northern latitudes, circling Polaris.",
    note: "Retold from Ovid's Metamorphoses and Fasti, and Hyginus. Versions differ on who transformed Callisto.",
  },
  muin: {
    title: "Muin the Bear and the Seven Hunters", culture: "Mi'kmaq", art: "UMa",
    body: [
      "In the Mi'kmaq tradition of the north-east of North America, the four stars of the Big Dipper's bowl are Muin, the bear. Behind her come seven hunters, who are birds: the three stars of the handle and four fainter stars beyond. Robin is closest to the bear, then Chickadee, then Moose Bird (the gray jay), and farther back Pigeon, Blue Jay and two owls.",
      "Chickadee carries a cooking pot for the meat to come, and that pot is the tiny star Alcor, right beside Mizar in the handle. The bear's den is the curved ring of stars we call Corona Borealis.",
      "In spring the bear leaves her den, and the hunt begins. All summer the hunters chase her across the northern sky. As autumn arrives, the hunters at the back, the owls, the jay and the pigeon, sink below the horizon one by one and lose the trail. Only Robin, Chickadee and Moose Bird keep up.",
      "In mid-autumn Robin's arrow finds the bear. Robin is splashed with her blood, which is why robins have red breasts, and blood dripping from the sky turns the autumn leaves red. Through the winter the bear's skeleton lies on its back in the sky. But in spring a new bear leaves the den, and the hunt begins again, as it has every year.",
    ],
    where: "Watch the Big Dipper over a year from the northern hemisphere: high and climbing on spring evenings, swinging around the pole through summer, and lower in the north on autumn evenings, when the hunters at the back dip below the horizon.",
    note: "Based on the Mi'kmaq account recorded by Stansbury Hagar in 1900. Communities may tell it differently today.",
  },
  hokulea: {
    title: "Hōkūleʻa, the Star of Gladness", culture: "Hawaiʻi and Polynesia", art: "Boo",
    body: [
      "Long before Europeans crossed the Pacific, Polynesian navigators sailed thousands of kilometres of open ocean in double-hulled canoes and found nearly every island in it. They had no compass or charts. They read the swells, the winds, the birds and above all the stars, memorising where hundreds of them rose and set.",
      "Hawaiians call the star Arcturus Hōkūleʻa, the 'star of gladness'. It passes almost straight overhead at the latitude of Hawaiʻi. A navigator sailing north from Tahiti watched it climb a little higher each night. When Hōkūleʻa crossed the sky directly over the canoe, they had reached Hawaiʻi's latitude and could turn east or west to find the islands. Its arrival overhead was gladness indeed: home was near.",
      "Much of this knowledge was nearly lost. In 1976 a new double-hulled voyaging canoe, named Hōkūleʻa, set out from Hawaiʻi for Tahiti. Its navigator, Mau Piailug from Satawal in Micronesia, guided it more than 4,000 kilometres without instruments, proving that the ancient voyages had been deliberate feats of navigation, not lucky drifts.",
      "Hōkūleʻa has since sailed hundreds of thousands of kilometres. Between 2013 and 2017 she circled the globe, guided by navigators Mau trained, including Nainoa Thompson. The star and the canoe share a name and a purpose: finding the way by the sky.",
    ],
    where: "Arcturus is the bright orange star high on spring and early-summer evenings in the northern hemisphere. Follow the curve of the Big Dipper's handle: 'arc to Arcturus'.",
    note: "Based on accounts from the Polynesian Voyaging Society and published histories of the 1976 voyage.",
  },
  change: {
    title: "Chang'e Flies to the Moon", culture: "China", art: null,
    body: [
      "Long ago, ten suns rose into the sky together and scorched the Earth. Crops withered and rivers dried. The great archer Hou Yi drew his bow and shot down nine of them, leaving the one Sun we have today, and the people honoured him as a hero.",
      "For his deed Hou Yi received an elixir of immortality from the Queen Mother of the West. He did not drink it, because he did not want to live forever without his wife, Chang'e, so he hid it at home.",
      "In one telling, Hou Yi's apprentice Fengmeng broke in to steal the elixir while Hou Yi was away. To keep it from him, Chang'e swallowed it herself. At once she grew weightless and floated up and away, past the clouds, until she came to rest on the Moon, the place in the sky closest to her husband. In other tellings she drank it out of curiosity or fear.",
      "She lives there still, in the cold Palace of Vast Cold, with the Jade Rabbit, who pounds the elixir of life with a pestle, and the woodcutter Wu Gang, who is forever chopping down an osmanthus tree that heals as fast as he cuts. At the Mid-Autumn Festival, when the Moon is full and brightest, families gather, share mooncakes and look up for her. China named its Moon missions Chang'e and its lunar rovers Yutu, 'Jade Rabbit'.",
    ],
    where: "Look at the full Moon. The dark seas on its face form the shape many people in East Asia see as the Jade Rabbit with its pestle.",
    note: "Retold from Chinese folk tradition; the oldest versions appear in texts from the Han dynasty. Accounts of why Chang'e drank the elixir differ.",
  },
  moonrabbit: {
    title: "The Rabbit in the Moon", culture: "India, East Asia and Mesoamerica", art: null,
    body: [
      "People in many parts of the world look at the full Moon and see a rabbit. The dark seas form its ears, its body and, in Asia, the pestle it holds. Several cultures have stories about how it got there.",
      "In a Buddhist Jātaka tale from India, a hare, a monkey, a jackal and an otter decided to do a good deed on the holy day. An old beggar came to them, and the monkey gathered fruit, the jackal stole a lizard and some milk, and the otter caught fish. The hare could gather only grass, which humans cannot eat. So it asked the beggar to build a fire and leapt into it, offering its own body as food. The beggar was the god Śakra in disguise. The flames did not burn the hare, and Śakra drew its picture on the face of the Moon so that its kindness would be remembered for ever.",
      "In China and Japan the rabbit is busy. It pounds the elixir of life for the goddess Chang'e, or in Japan pounds rice to make mochi cakes.",
      "The Aztecs told a different story. When the gods met at Teotihuacan to create a new Sun, one of them had to leap into a sacred fire. Proud Tecciztecatl hesitated; humble Nanahuatzin jumped first and became the Sun. Tecciztecatl followed and rose as a second Sun, just as bright. To stop the world being too bright, one of the gods threw a rabbit into his face. Dimmed, he became the Moon, and the rabbit's shape is still there.",
    ],
    where: "Look at the full Moon from the northern hemisphere: the rabbit's ears are toward the upper left, formed by the dark seas of Fecunditatis and Nectaris, and its body by Tranquillitatis and Serenitatis.",
    note: "Retold from the Śaśa Jātaka, East Asian folk tradition and the Aztec creation story recorded in the Florentine Codex.",
  },
  milkyway: {
    title: "How the Milky Way Was Made", culture: "Ancient Greece", art: null,
    body: [
      "Zeus had a son, Heracles, with a mortal woman, Alcmene. Zeus wanted the child to be immortal like the gods, and only one thing could make him so: a drink of milk from Hera, queen of the gods. But Hera was Zeus's wife and hated the children of his affairs.",
      "So Zeus, or in some versions the messenger god Hermes, waited until Hera was asleep and laid the baby at her breast. Heracles was already so strong that he sucked hard enough to wake her. Hera tore him away, and her milk sprayed out across the darkness. The spray became a band of pale light stretching from one side of the sky to the other: the Milky Way, which the Greeks called galaxias kyklos, the milky circle. Our word galaxy comes from it.",
      "Drops that fell to the earth, some said, grew into white lilies. Heracles kept his gift of strength, though not Hera's goodwill: she spent the rest of his life making trouble for him, which is how he came to perform his twelve labours.",
      "Other peoples saw other things in the band. In China, Korea and Japan it is the Silver River that separates the Weaver Girl and the Cowherd. The Cherokee called it the Way the Dog Ran, a trail of cornmeal spilled by a fleeing dog. Many Aboriginal Australian peoples see an emu in its dark dust lanes.",
    ],
    where: "From a dark site, on a moonless summer night, look for a faint band of light running from horizon to horizon through Cygnus and Sagittarius. City lights hide it completely.",
    note: "Retold from the version given by the Greek writer Eratosthenes and later Roman sources. Painters from Tintoretto to Rubens depicted the scene.",
  },
  dioscuri: {
    title: "Castor and Pollux, the Twins", culture: "Ancient Greece and Rome", art: "Gem",
    body: [
      "Queen Leda of Sparta was visited by Zeus in the form of a swan, and on the same night lay with her husband, King Tyndareus. She gave birth to two pairs of twins from two eggs, and among them were the brothers Castor and Pollux. Pollux was the son of Zeus and immortal; Castor was the son of Tyndareus and mortal. Yet the two were inseparable: Castor famous as a horseman, Pollux as a boxer.",
      "They sailed with Jason on the Argo in search of the Golden Fleece. When storms struck, lights flickered at the mastheads, and the sailors took them as a sign that the twins were watching over them. Sailors kept calling the glow, which we now know as St Elmo's fire, by the twins' name.",
      "The brothers quarrelled with their cousins Idas and Lynceus over stolen cattle. In the fight Castor was killed. Pollux, unable to die, begged his father Zeus to let him share his immortality with his brother. Zeus agreed: the twins would spend one day among the gods on Olympus and the next in the underworld, always together.",
      "Zeus set them side by side in the sky as Gemini. The Romans honoured them too, believing the twins had fought for Rome at the Battle of Lake Regillus. Their temple still stands in ruins in the Roman Forum.",
    ],
    where: "Gemini is high on winter evenings in the northern hemisphere, above and to the left of Orion. The two bright stars at the twins' heads are Castor (white) and Pollux (orange).",
    note: "Retold from Pindar, Ovid's Fasti and the Library of Pseudo-Apollodorus.",
  },
  phaethon: {
    title: "Phaethon and the Chariot of the Sun", culture: "Ancient Greece", art: "Cyg",
    body: [
      "Phaethon was the son of Helios, the Sun, who drove his blazing chariot across the sky every day. When other boys mocked Phaethon and said his father was not really the Sun, he travelled east to Helios's shining palace to ask for proof.",
      "Helios embraced him and, without thinking, swore by the river Styx, the oath even the gods cannot break, to grant him anything he asked. Phaethon asked to drive the chariot of the Sun for one day. Helios begged him to choose anything else, but an oath is an oath.",
      "The four fiery horses knew at once that their driver was weak. They bolted from their path, climbing so high that the earth froze, then diving so low that fields burned, rivers boiled and the land cracked. To save the world, Zeus struck Phaethon with a thunderbolt. He fell, burning like a shooting star, into the river Eridanus.",
      "His sisters, the Heliades, wept on the riverbank until they turned into poplar trees, and their tears hardened into amber. His friend Cycnus dived again and again into the river searching for his body, until the gods changed him into a swan, Cygnus, who still flies along the Milky Way. The river Eridanus itself winds across the sky as a long, faint constellation, ending at the bright star Achernar.",
    ],
    where: "Cygnus, the swan, is a large cross of stars high on summer evenings in the northern hemisphere, with Deneb at its tail. Eridanus starts beside Rigel in Orion and meanders far to the south.",
    note: "Retold from Ovid's Metamorphoses, Book II.",
  },
  ariadne: {
    title: "Ariadne's Crown", culture: "Ancient Greece", art: ["ι CrB", "ε CrB", "δ CrB", "γ CrB", "Alphecca", "β CrB", "θ CrB"], artLine: true,
    body: [
      "King Minos of Crete kept the Minotaur, a monster half man and half bull, in a maze called the Labyrinth. Every few years Athens had to send young men and women as tribute, to be sent into the maze and devoured. The Athenian prince Theseus volunteered to go, meaning to kill the beast.",
      "Ariadne, the daughter of Minos, fell in love with Theseus. She gave him a sword and a ball of thread, telling him to tie one end at the entrance and unwind it as he went. Theseus found the Minotaur at the heart of the Labyrinth, killed it, and followed the thread back out. He fled Crete with Ariadne.",
      "But on the island of Naxos, Theseus left Ariadne asleep on the shore and sailed away without her. She woke alone. There the god Dionysus found her, comforted her and married her.",
      "As a wedding gift Dionysus gave her a crown of gold and jewels, made by Hephaestus, the smith of the gods. In some tellings he threw it into the sky when they married, and in others after Ariadne died, so that she would never be forgotten. Its jewels became the half-circle of stars called Corona Borealis, the Northern Crown, with Alphecca as the brightest gem.",
    ],
    where: "A small semicircle of stars between Arcturus and Vega, high on late-spring and summer evenings in the northern hemisphere.",
    note: "Retold from Ovid's Metamorphoses and Fasti, Hyginus and Catullus.",
  },
  berenice: {
    title: "The Lock of Berenice", culture: "Ptolemaic Egypt and Greece", art: null,
    body: [
      "This story is about a real queen. Berenice II ruled Egypt with her husband, Ptolemy III, in the third century BCE. In 246 BCE Ptolemy marched off to war against the Seleucid kingdom in Syria, and Berenice made a vow to the goddess Aphrodite: if he came home safely, she would give the goddess her long, beautiful hair, which was famous across the Greek world.",
      "Ptolemy returned victorious, and Berenice kept her word. She cut off her hair and laid it in the temple. The next day it was gone.",
      "The king was furious, and the priests were in danger. The court astronomer, Conon of Samos, saved them. He pointed to a faint, hazy scatter of stars near the tail of Leo and declared that the goddess had been so pleased with the gift that she had placed the lock of hair among the stars.",
      "The court poet Callimachus wrote a poem, the Lock of Berenice, in which the hair itself speaks; the Roman poet Catullus later translated it. The name stuck. Coma Berenices, Berenice's Hair, is one of the few constellations named after a historical person. The scatter of stars that Conon pointed to is a real star cluster about 280 light years away.",
    ],
    where: "A faint, sparkling patch between Leo's tail (the star Denebola) and Arcturus, on spring evenings. It needs a dark sky; binoculars show dozens of stars.",
    note: "Based on Callimachus's poem as preserved by Catullus, and the account by Hyginus.",
  },
  crab1054: {
    title: "The Guest Star of 1054", culture: "China, Japan and the Americas", art: "Tau",
    body: [
      "On 4 July 1054, astronomers of the Song dynasty in China recorded a 'guest star' that had suddenly appeared near the star we call Zeta Tauri, at the tip of the bull's horn. It was so bright that for 23 days it could be seen in daylight, and it stayed visible at night for nearly two years before fading away.",
      "Japanese records also describe it. Across the world, in Chaco Canyon in what is now New Mexico, a painting on a rock overhang shows a crescent Moon, a star and a hand. On the morning of 5 July 1054 the crescent Moon rose close to the new star, and many think the Ancestral Puebloans recorded the sight.",
      "Centuries passed. In 1731 the English astronomer John Bevis noticed a faint nebula in Taurus, and in 1758 Charles Messier came across it while hunting for a comet. It annoyed him so much that he started a list of fuzzy things that were not comets, and he made it the first entry: M1. In the 1840s Lord Rosse sketched its tangled filaments and it became known as the Crab Nebula.",
      "In the twentieth century astronomers measured the nebula expanding and traced it back to an explosion about 900 years earlier: the guest star of 1054 was a supernova. In 1968 they found at its heart a pulsar, the collapsed core of the star, now a city-sized neutron star spinning 30 times a second.",
    ],
    where: "Near the tip of Taurus's lower horn, the star Zeta Tauri, on winter evenings. The nebula itself needs a telescope.",
    note: "Based on the Song dynasty records, the Chaco Canyon pictograph studies and the history of the nebula's discovery.",
  },
  inanna: {
    title: "Inanna's Descent to the Underworld", culture: "Ancient Mesopotamia", art: null,
    body: [
      "Inanna, queen of heaven, was the Sumerian goddess of love and war, and her star was the brilliant planet Venus. One day she decided to descend into the underworld, the land of no return ruled by her sister Ereshkigal. Before leaving, she told her faithful minister Ninshubur to raise the alarm if she did not come back.",
      "The underworld had seven gates. At each gate the gatekeeper made Inanna give up something of her power: her crown, her necklace, her jewels, her robes. She came before her sister naked and powerless. Ereshkigal fixed her with the eye of death, and Inanna's body was hung on a hook.",
      "After three days Ninshubur went for help. Only Enki, god of wisdom and fresh water, answered. He made two small beings from the dirt under his fingernails, who slipped into the underworld, won Ereshkigal's favour, and sprinkled Inanna's body with the food and water of life. Inanna rose again.",
      "But no one leaves the underworld without a substitute. Returning, Inanna found her husband Dumuzi not mourning but celebrating on his throne, and she let the demons take him. His sister Geshtinanna offered to share his fate, so each spends half the year below. Many scholars connect Inanna's disappearance and return with Venus, which vanishes near the Sun before reappearing on the other side as the morning or evening star.",
    ],
    where: "Venus is the brightest point in the sky after the Moon, seen low in the west after sunset or low in the east before sunrise, never far from the Sun.",
    note: "Retold from the Sumerian poem known as Inanna's Descent to the Netherworld, written on clay tablets about 4,000 years ago.",
  },
  nemean: {
    title: "Heracles and the Nemean Lion", culture: "Ancient Greece", art: "Leo",
    body: [
      "Driven mad by the goddess Hera, the hero Heracles killed his own wife and children. When the madness lifted, he went to the oracle at Delphi to ask how he could atone. He was told to serve his cousin, King Eurystheus, for twelve years and to perform whatever labours the king set him.",
      "The first labour was to kill the lion of Nemea. The beast had terrorised the countryside, and its golden hide could not be pierced by any weapon. Heracles shot arrows at it, which bounced off. He struck it with his great olive-wood club, which only stunned it.",
      "So Heracles followed the lion into its cave, which had two entrances. He blocked one, cornered the lion, and wrestled it with his bare hands until he had choked it to death. Then he found he could not skin it either, until he used one of the lion's own claws to cut its hide.",
      "From then on Heracles wore the lion's skin as armour and its head as a helmet, and that is how he appears in Greek art. Hera, who had sent the lion against him, set it among the stars as the constellation Leo, with the bright star Regulus marking its heart.",
    ],
    where: "Leo crouches high on spring evenings in the northern hemisphere. Look for a backward question mark of stars, the Sickle, which forms the lion's head and mane, with Regulus at its base.",
    note: "Retold from the Library of Pseudo-Apollodorus and Hyginus.",
  },
  orpheus: {
    title: "Orpheus and the Lyre", culture: "Ancient Greece", art: "Lyr",
    body: [
      "The first lyre was made by the god Hermes when he was only a day old. He stretched strings across the shell of a tortoise and played so beautifully that his brother Apollo accepted it in exchange for a herd of cattle. Apollo gave the lyre to Orpheus, the greatest musician who ever lived. When Orpheus played, wild animals lay down to listen, trees leaned closer and rivers paused.",
      "Orpheus married Eurydice, but on their wedding day she stepped on a snake and died. Heartbroken, Orpheus went down into the underworld itself. His music charmed the ferryman Charon, quietened the three-headed dog Cerberus, and made even the dead weep. Hades and Persephone, rulers of the underworld, agreed to let Eurydice go, on one condition: Orpheus must walk ahead of her and not look back until they had both reached the daylight.",
      "Orpheus climbed the long, dark path, hearing nothing behind him. At the very threshold, unable to bear it, he turned to make sure she was there. He saw her for an instant before she slipped back into the dark for ever.",
      "Orpheus never sang of love again. In the end he was torn apart by the Maenads, followers of Dionysus, and his lyre floated down a river, still playing. The Muses recovered it, and Zeus placed it in the sky as the constellation Lyra. Its brightest star, Vega, shines where the lyre's arm would be.",
    ],
    where: "Vega, one of the brightest stars in the sky, is nearly overhead on summer evenings in the northern hemisphere. The small parallelogram of stars beside it is the body of the lyre.",
    note: "Retold from Virgil's Georgics, Ovid's Metamorphoses and Eratosthenes.",
  },
  emu: {
    title: "The Emu in the Sky", culture: "Aboriginal Australia", art: "Cru",
    body: [
      "Many constellations are made by joining bright stars. The Emu in the Sky is made of darkness. Many Aboriginal peoples across Australia see a great emu in the dark clouds of dust that lie along the Milky Way. Its head is the dark Coalsack beside the Southern Cross, its long neck stretches through Centaurus, and its body and legs lie along the Milky Way toward Scorpius.",
      "The Emu is more than a picture. Its position in the evening sky changes through the year, and its changes match what emus are doing on the ground. Among the Kamilaroi and Euahlayi peoples of New South Wales, where it is called Gawarrgay, in autumn the emu appears in the evening sky with legs outstretched as if running. That is when emus are running and breeding.",
      "As the winter months go on, the Emu's legs fade from view and it appears to sit on its nest. That is the season when emus sit on their eggs, and a time to collect some of them. The law is to take only a few, so that the emus will continue. Later in the year, as the sky figure changes again, people know that the eggs have hatched and the season has moved on.",
      "In this way the sky works as a calendar and a reminder of how to care for Country. The Emu in the Sky is one of the oldest astronomical traditions in the world, and it appears in rock engravings as well as stories. Different peoples tell its story in different ways, and some parts belong only to particular communities.",
    ],
    where: "From the southern hemisphere on a dark autumn or winter evening, find the Southern Cross, then the dark Coalsack just beside it. That is the Emu's head; follow the dark lanes along the Milky Way to trace the neck and body.",
    note: "Based on published accounts shared by Aboriginal knowledge holders and Aboriginal astronomy researchers. Stories, names and laws differ between peoples, and Nightglass shares only what has been made public.",
  },
};

// Which myth cards get a "Learn more" button: object (catalog id or name) and culture label.
const STORY_LINKS = {
  "Betelgeuse|Greece": "orion", "Antares|Māori & Polynesia": "maui", "Antares|Greece": "orion",
  "M45|Greece": "pleiades", "M45|Māori": "matariki", "Alcyone|Greece": "pleiades", "Atlas|Greece": "pleiades", "Pleione|Greece": "pleiades",
  "Electra|Greece": "pleiades", "Maia|Greece": "pleiades", "Merope|Greece": "pleiades", "Taygeta|Greece": "pleiades", "Celaeno|Greece": "pleiades", "Asterope|Greece": "pleiades",
  "Vega|China & Japan": "qixi", "Altair|China & Japan": "qixi", "Sirius|Ancient Egypt": "sopdet",
  "Algol|Greece": "perseus", "M31|Greece": "perseus", "Mirfak|Greece": "perseus", "Alpheratz|Greece": "perseus",
  "Dubhe|Greece": "callisto", "Arcturus|Greece": "callisto", "Mizar|Mi'kmaq": "muin", "Arcturus|Hawaiʻi": "hokulea",
  "Moon|China": "change", "Moon|Aztec": "moonrabbit", "Castor|Greece": "dioscuri", "Pollux|Greece": "dioscuri",
  "Achernar|Greece": "phaethon", "Deneb|Greece": "phaethon", "Mel 111|Egypt & Greece": "berenice", "M1|China": "crab1054",
  "M1|Ancestral Puebloans": "crab1054", "Venus|Mesopotamia": "inanna", "Regulus|Rome": "nemean", "Acrux|Aboriginal Australia": "emu",
  "MilkyWay|Greece": "milkyway", "MilkyWay|China & Japan": "qixi", "MilkyWay|Aboriginal Australia": "emu",
  "feature|East Asia & Mesoamerica": "moonrabbit",
};
// Constellation-level myths (shown on stars without their own stories).
const CON_STORY = { Ori: "orion", Sco: "orion", Per: "perseus", And: "perseus", Cas: "perseus", Cep: "perseus", Cet: "perseus", Peg: "perseus",
  UMa: "callisto", UMi: "callisto", Gem: "dioscuri", Eri: "phaethon", Cyg: "phaethon", CrB: "ariadne", Leo: "nemean", Lyr: "orpheus", Boo: "callisto" };
