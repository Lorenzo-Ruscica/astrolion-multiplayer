/* ==========================================================================
   ASTROLION — Patch Completa Risposte Ovvie, Alias Italiani & Cultura Internet
   Estende le categorie esistenti senza duplicarle, collega categorie sorelle
   e chiarisce i prompt ambigui su meme, tormentoni, frasi cult e spot web/TV.
   ========================================================================== */
(function () {
  "use strict";

  if (!window.AstroDB || typeof window.AstroDB.patchCategories !== "function") return;

  window.AstroDB.patchCategories({
    // ==================== 1. CULTURA INTERNET, MEME, TORMENTONI & SPOT ====================
    tormentoni_meme_italiani: {
      prompt: "Nomina un meme o tormentone virale del web (es. Coviddi, Povero Gabbiano, Sium, Brainrot...)",
      inheritFrom: [
        { id: "frasi_cult_meme_italia", maxTier: 30 },
        { id: "personaggi_trash_web_italia", maxTier: 15 }
      ],
      add: {
        10: "Non ce n'è Coviddi|Coviddi|Covid, Povero Gabbiano|Gabbiano, Stacca stacca|Stacca, Buongiornissimo Kaffèè|Buongiornissimo|Kaffe, Sium|Siuum|Siu, Pefforza|Pefforzaa, Sdrogo, Italian Brainrot|Brainrot, Tralalero Tralala|Tralalero, Bombardiro Crocodilo|Bombardiro, Tung Tung Tung Sahur|Tung Tung Sahur|Tung Tung, Ballerina Cappuccina, Skibidi Toilet|Skibidi, Chill Guy, Sigma, Ohio, Rizz, Aura, NPC, Pepe the Frog|Pepe, Doge, Cheems, GigaChad, Rickroll|Rick Roll, Stonks, This is Fine, Uno Reverse, Press F|F in Chat|F, Attenti alle Borseggiatrici|Borseggiatrici|Pickpocket, Cicalone, Cornetto alla Nutella|CiccioGamer, Maranza, Malessere, Signora i Limoni|I Limoni Signora|Limoni, Io sono Giorgia, Escile, Bello Figo, Germano Mosconi|Mosconi, Andrea Diprè|Diprè, Zeb89|Zeb",
        15: "Hawk Tuah, 67|Six Seven, Cappuccino Assassino, Brr Brr Patapim, Lirili Larila, Chimpanzini Bananini, Bombardiere Coccodrillo, Mewing, Gyatt, Fanum Tax, Delulu, Cooked, Let Him Cook, Side Eye|Bombastic Side Eye, Pedro Pedro|Pedro, Capybara, Moo Deng, Pesto, Bongo Cat, El Gato, Banana Cat, Maxwell, Grumpy Cat, Harambe, Trollface, Wojak, Nyan Cat, Amogus|Among Us|Sus, Milanese Imbruttito, Dottor Bavaro, C'è Posta per Te, Non Pago Affitto, Pasta col Tonno|Pasta con Tonno, Che fatica la vita da bomber, Mio figlio poteva morire, Un euro di melanzane, Ciao Poveri, Ma è stupendo, Ma che bontà, E invece no, Tutto molto bello, Mi dissocio, Grazie Graziella, Cringe, Boomer, Godo",
        30: "Woman Yelling at Cat, Distracted Boyfriend, Hide the Pain Harold, Success Kid, Coffin Dance, Omae Wa Mou Shindeiru, To Be Continued, Wasted, Mission Passed, Emotional Damage, Directed by Robert B. Weide, Oh No, Chad, Simp, Based, Ratio, L + Ratio, Touch Grass, Main Character, Red Flag, Green Flag, Skibidi Bop, Smudge, Keyboard Cat, Cat Vibing|Vibing Cat, Spider-Man che si indicano|Spiderman Pointing, Pikachu Sorpreso|Surprised Pikachu, Drake Meme, Change My Mind, Galaxy Brain, Leonardo DiCaprio Toast, Always Has Been, Is This a Pigeon, Disaster Girl, Roll Safe, Bad Luck Brian, Scumbag Steve, Salt Bae, Crying Jordan, Shrek, Mike Wazowski, Kermit, Gru Plan, Patrick Bateman, American Psycho, Thomas Shelby, Walter White, Saul Goodman, Better Call Saul, Homelander, Omni-Man, Mr Incredible Uncanny, Backrooms, Slenderman, Herobrine, Steve, Chicken Jockey, FNAF, Freddy Fazbear, Sanremo, Bugo e Morgan|Dov'è Bugo|Che succede, Chiagne e Fotte, Scialla, Palese, Zio Pera, Spitty Cash, Trucebaldazzi, Angela da Mondello, Filippo Champagne, Nevio lo Stirato, Rosario Muniz, Giuseppe Simone, Richard Benson, Matteo Montesi, Franchino Er Criminale, Er Faina, Lambrenedetto"
      }
    },

    frasi_cult_meme_italia: {
      prompt: "Nomina una frase o citazione cult di film, TV o meme (es. Antani, Povero Gabbiano, Stai senza pensieri...)",
      add: {
        10: "Come se fosse antani|Antani|Supercazzola, La corazzata Kotiomkin è una cagata pazzesca|Cagata pazzesca|Corazzata Kotiomkin, Il mio falegname con trentamila lire la faceva meglio|Il mio falegname|Trentamila lire|Falegname, Ma chi è quel mona che sbatte la porta|Quel mona|Chi è quel mona|Sbatte la porta, Ajeje Brazorf|Ajeje, Se ni' mondo esistesse un po' di bene|Se ni mondo|Pacciani, Ragioniere che fa batti lei|Batti lei, Non ce n'è Coviddi|Coviddi, Povero gabbiano|Gabbiano, Stacca stacca|Stacca, Escile, Stai senza pensieri, Ma che ne sanno i 2000|Che ne sanno i 2000, Io sono tuo padre, Che la forza sia con te, Al mio segnale scatenate l'inferno|Scatenate l'inferno, Un'offerta che non potrà rifiutare, Ti spiezzo in due, Hasta la vista baby, Sium, Pefforza, Buongiornissimo|Buongiornissimo Kaffèè, Attenti alle borseggiatrici|Borseggiatrici",
        15: "E invece no, Tutto molto bello, Mi dissocio, Ma che bontà, Non è possibile, Andiamo a comandare, È stato bello, Che Dio ci aiuti, Stai sereno, Non ci posso credere, Houston abbiamo un problema, Elementare Watson, La vita è come una scatola di cioccolatini, Nessuno può mettere Baby in un angolo, Francamente me ne infischio, Io ne ho viste cose, Perché così serio|Why so serious, Dov'è Bugo|Che succede, Ma che cosa stai dicendo, Io sono leggenda, Io sono Iron Man, Avengers Uniti, Tu non puoi passare|You shall not pass, Il mio tesssoro|Il mio tesoro, Mamma mia, Grazie Graziella, Palese, Signora i limoni|I limoni signora, Mio figlio poteva morire, Che fatica la vita da bomber, Un fiorino|Chi siete cosa portate",
        30: "Non si entra qui, Dai cazzo, Fatti non foste a viver come bruti, Lasciate ogne speranza, Nel mezzo del cammin di nostra vita, Essere o non essere, Qui lo dico e qui lo nego, Il lavoro nobilita l'uomo, Non ci sono più le mezze stagioni, Si stava meglio quando si stava peggio, L'importante è la salute, Siamo uomini o caporali, È la somma che fa il totale, Ma mi faccia il piacere, Ricordati che devi morire, Non ci resta che piangere, Che bella giornata, Ho visto cose che voi umani, Carpe Diem|Cogli l'attimo, Capitano mio capitano, Corri Forrest corri|Corri Forrest, Chi dorme non piglia pesci, L'hai voluta la bicicletta, A me me pare na strunzata, Niente popò di meno che, Te c'hanno mai mandato, Io speriamo che me la cavo, Sono solo parole, È tutto un magna magna, Non sono razzista ma, È una trappola|It's a trap, Say my name|Di' il mio nome, Winter is coming|L'inverno sta arrivando, I'll be back|Tornerò, Show me the money, May the force be with you, Hakuna Matata, Verso l'infinito e oltre, Con grandi poteri derivano grandi responsabilità"
      }
    },

    canzoni_meme_web_italia: {
      prompt: "Nomina una canzone o hit virale su TikTok o nei meme (es. Volare, Pedro, Gangnam Style, Pasta col Tonno...)",
      add: {
        10: "Pasta col Tonno|Pasta con Tonno, Tralalero Tralala|Tralalero, Bombardiro Crocodilo|Bombardiro, Pedro|Pedro Pedro|Pedro Raffaella Carrà, Sigma Boy, Chipi Chipi Chapa Chapa|Chipi Chipi, Skibidi|Skibidi Toilet, Never Gonna Give You Up|Rickroll, Coffin Dance|Astronomia, Gangnam Style, Baby Shark, Despacito, Volare, Andiamo a Comandare, Povero Gabbiano, Bellissima, Tuta Gold, Italodisco, Sesso e Samba, La Noia, Sinceramente, Soldi, Zitti e Buoni, Sarà perché ti amo, Felicità, Albachiara, 50 Special, Bella Ciao, Non ce n'è Coviddi",
        15: "Darude Sandstorm|Sandstorm, All Star, Megalovania, Nyan Cat, Numa Numa|Dragostea Din Tei, Blue|I'm Blue, Seven Nation Army, Freed from Desire, L'Amour Toujours, Shooting Stars, We Are Number One, Giorno's Theme|Il Vento d'Oro, Crazy Frog|Axel F, What Does the Fox Say, PPAP|Pen Pineapple Apple Pen, Dame Tu Cosita, Crab Rave, Running in the 90s, Deja Vu, Gas Gas Gas, Take on Me, Africa, Careless Whisper, Old Town Road, Montero, Bad Guy, APT, Espresso, Bling-Bang-Bang-Born, Non Pago Affitto, Vendetta Vera, Caramella|Caramelldansen, Ma il cielo è sempre più blu, Azzurro, L'Italiano, O Sole Mio, Gloria, La Canzone del Sole",
        30: "Wii Sports Theme, Mii Channel Theme, Kahoot Theme, Subway Surfers Theme, Minecraft Sweden, Halo Theme, Imperial March, Duel of the Fates, Curb Your Enthusiasm Theme, Roundabout, Buttercup, Oh No Kreepa, Monkeys Spinning Monkeys, Sneaky Snitch, Kevin MacLeod, Benny Hill Theme, Careless Whisper, My Heart Will Go On Flute, Sad Violin, Evil Morty Theme, Resonance, Sigma Music|Phonk, Metamorphosis, Murder in My Mind, GigaChad Theme|Can You Feel My Heart, Polish Cow, Spinning Rat|Free Bird, Cotton Eye Joe, Macarena, Asereje, Chihuahua, La Gasolina|Gasolina, Danza Kuduro, Waka Waka, Ai Se Eu Te Pego, Bailando, Jerusalema, Mi Gente, Pepas, BZRP Shakira, Inno di Mameli, Romagna Mia, Ricchi e Poveri, Mamma Maria, Cicale, Tuca Tuca, Ma che musica maestro, Occhi di Gatto, Lupin, Dragon Ball, Rossana, Pokemon Theme, Gotta Catch Em All, Digimon, Naruto Silhouette, Cruel Angel's Thesis, Unravel, Gurenge, Idol Yoasobi"
      }
    },

    spot_slogan_tv_italia: {
      prompt: "Nomina uno spot, slogan o personaggio della pubblicità (es. Barilla, Calimero, Poltronesofà, Trivago...)",
      add: {
        10: "Barilla|Dove c'è Barilla c'è casa, Levissima|Altissima Purissima Levissima, Martini|No Martini No Party, Red Bull|Red Bull ti mette le ali, Nike|Just Do It, McDonald's|I'm Lovin' It, Nutella|Che mondo sarebbe senza Nutella, Poltronesofà|Artigiani della Qualità, Hotel Trivago|Trivago, Mondo Convenienza|La nostra forza è il prezzo, Unieuro|Batte forte sempre, Eurospin|La spesa intelligente, Fonzies|Se non ti lecchi le dita|Se non ti lecchi le dita godi solo a metà, Buondì Motta|Buondì|Asteroide Buondì, Amaro Montenegro|Montenegro|Sapore Vero, Calimero, Capitan Findus, Mastro Lindo, Omino Bianco, Mulino Bianco, Carosello, Giorgio Mastrota|Mastrota|Eminflex, Roberto Da Crema|Il Baffo|Baffo",
        15: "Coca-Cola|Coca Cola, Pepsi, L'Oréal|Perché io valgo, Nokia|Connecting People, Apple|Think Different, Ferrero Rocher|Ambrogio, Kinder, Estathé, Girella|La morale è sempre quella, Maxibon|Du gust is megl che uan, Cornetto Algida|Algida, Sammontana, Lavazza|Paradiso Lavazza, Giovanni Rana|Rana, Rio Mare|Così tenero che si taglia con un grissino, Muller|Fate l'amore con il sapore, Dash, Dixan, Ace, Swiffer, Cillit Bang, Chanteclair, Amuchina, Vigorsol|Scoiattolo Vigorsol, Golia, Brooklyn, Baci Perugina, Pocket Coffee, Pan di Stelle, Gocciole, Ringo, Oro Saiwa, Pringles, San Carlo, MediaWorld, Conad, Esselunga, Coop, Lidl, IKEA, Subito, Zalando, Vinted, Glovo, Just Eat, Amazon, TIM, Vodafone, WindTre, Iliad, Fastweb, Sky, DAZN, Fiat Panda|Panda, Alfa Romeo",
        30: "Carmencita, Caballero, Pippo l'Ippopotamo|Lines, Topo Gigio, Linea Osvaldo Cavandoli|La Linea, Uomo del Monte|L'Uomo del Monte ha detto sì, Crodino|Il biondo che fa impazzire il mondo, Cynar|Contro il logorio della vita moderna, Averna, Jägermeister, Campari, Aperol, Braulio, Ramazzotti|Milano da bere, Ferrarelle|Liscia gassata o Ferrarelle, Uliveto, Rocchetta|Acqua della salute, San Benedetto, Sant'Anna, Panna, Acqua Lete, Brioschi, Tachipirina, Moment, Gaviscon, Polase, Supradyn, Multicentrum, Enterogermina, Tantum Verde, Benagol, Borocillina, Oral-B, Colgate, Mentadent, Sensodyne, Gillette, Dove, Nivea, Pantene, Garnier, Head & Shoulders, Bilboa, Lines, Pampers, Chicco, Plasmon, Mellin, Fruttolo, Activia, Yakult, Danone, Galbani, Santa Lucia, Philadelphia, Sottilette, Parmigiano Reggiano, Grana Padano, Mutti, De Cecco, Voiello, Rummo, Star, Knorr, Simmenthal, Manzotin, Negroni, Citterio, Beretta, Rovagnati, AIA, Amadori, Findus, 4 Salti in Padella, Buitoni, Cameo, Paneangeli, Loacker, Pavesini, Haribo, Tic Tac, Mentos, Chupa Chups, Lego, Barbie, Hot Wheels, PlayStation, Nintendo, Samsung, Dyson, Folletto, Bimby, Enel, Eni, Plenitude, Sorgenia, Poste Italiane, Intesa Sanpaolo, UniCredit, Fineco, Buddybank, Segugio, Facile.it, Prima Assicurazioni, UnipolSai, Generali, Alpitour|Ahi ahi ahi no Alpitour, Costa Crociere, MSC Crociere, Ryanair, Trenitalia, Italo"
      }
    },

    emoji_emoticon: {
      prompt: "Nomina un'emoji o emoticon famosa da chat (es. Cuore, Teschio, Fuoco, Ride, Piange, Clown...)",
      add: {
        10: "Faccina che Ride|Ride|Risata|Ridere, Faccina che Piange|Piange|Piangere|Lacrime, Faccina Arrabbiata|Arrabbiato|Rabbia, Faccina Triste|Triste|Tristezza, Faccina Felice|Felice|Sorriso|Sorridente, Faccina con Occhiali da Sole|Occhiali|Occhiali da Sole, Faccina Nerd|Nerd, Faccina che Vomita|Vomito|Vomitare, Pollice in Su|Like|OK|Mi Piace, Pollice in Giù|Dislike|Non mi Piace, Mani che Pregano|Preghiera|Grazie|Per Favore, Mani|Applauso, Cuore Rosso|Cuore Spezzato|Cuore Nero|Cuore Bianco|Cuore Blu|Cuore Verde|Cuore Giallo|Cuore Viola|Cuore Rosa, Fuoco|Fiamma, Pagliaccio|Clown, Cacca|Poop, Diavolo|Diavoletto, Angelo|Angioletto, Robot, Occhi, Dito Medio, Muscolo|Bicipite|Forza, 100|Cento, Bomba, Esplosione, Corona, Razzo, Soldi|Banconote, Pizza, Birra, Gatto, Cane, Scimmia",
        15: "Bacio, Occhiolino, Abbraccio, Innamorato|Cuori negli Occhi, Stelle negli Occhi, Testa che Esplode, Silenzio|Shh, Bugia|Pinocchio, Sbadiglio, Dorme|Sonno|Zzz, Suda|Sudore, Freddo|Congelato|Ghiaccio, Caldo|Accaldato, Malato|Mascherina, Febbre, Starnuto, Nausea, Stordito, Pazzo, Cowboy, Festa|Coriandoli, Torta, Regalo, Palloncino, Gemma|Diamante, Trofeo, Medaglia, Bandiera, Fulmine, Stella Cadente, Nuvola, Pioggia, Neve|Fiocco di Neve, Vento, Tornado, Musica|Nota Musicale, Microfono, Cuffie, Controller|Joystick, Telefono, Computer, Libro, Orologio, Clessidra, Campana, Lucchetto, Chiave, Forbici, Matita, Spunta|Check, Croce, Divieto, Pericolo|Attenzione, Punto Interrogativo|Domanda, Punto Esclamativo, Infinito, Spada, Scudo, Pistola, Teschio e Ossa, Mano che Saluta|Ciao|Saluto, Pace|Vittoria, Corna|Rock, Pugno, Stretta di Mano, Alzata di Spalle, Facepalm, Scimmia che non vede|Scimmia che non sente|Scimmia che non parla",
        30: "Unicorno, Drago, Dinosauro, Farfalla, Ape, Ragno, Serpente, Tartaruga, Polpo, Balena, Delfino, Squalo, Pesce, Pinguino, Aquila, Gufo, Papera, Pollo, Maiale, Mucca, Cavallo, Leone, Tigre, Orso, Panda, Koala, Volpe, Lupo, Coniglio, Topo, Rana, Cammello, Elefante, Giraffa, Zebra, Rosa, Fiore, Girasole, Albero, Cactus, Foglia, Quadrifoglio, Fungo, Mela, Banana, Fragola, Ciliegia, Anguria, Uva, Limone, Arancia, Ananas, Avocado, Patatine, Hamburger, Hot Dog, Taco, Sushi, Pasta, Gelato, Ciambella, Biscotto, Cioccolato, Caramella, Lecca Lecca, Caffè, Tè, Vino, Champagne, Cocktail, Acqua, Latte, Pallone|Calcio, Basket, Tennis, Auto|Macchina, Aereo, Treno, Nave, Bici, Moto, Casa, Castello, Montagna, Vulcano, Spiaggia, Isola, Mondo|Terra, Pianeta, Cervello, Orecchio, Naso, Bocca, Labbra, Lingua, Dente, Osso, Piede, Occhio, Impronta, Sacco di Soldi, Soldi con Ali, Bocca Cucita, Occhi al Cielo, Senza Parole, Sospettoso, Rilassato, Soddisfatto, Preoccupato, Paura|Urlo"
      }
    },

    slang_internet_twitch: {
      prompt: "Nomina una parola di slang web, Twitch, TikTok o giovanile (es. Bro, Cringe, Chill, Sium, Rizz...)",
      add: {
        10: "Rizz, Aura, Brainrot, Delulu, Cooked, No Cap|Cap, Bet, Slay, Sus, Mid, Peak, Goat, Ratio, NPC, Red Flag, Green Flag, Maranza, Malessere, Palese, Scialla, Bomba, Top, Hater, Troll|Trolling, Bait|Ragebait|Clickbait, Shitpost, Lore, Ship|Shippare, POV, AFK, EZ|GG EZ, Lag|Laggare, Ping, Ban|Bannare, Noob|Nabbo, Pro, Camper|Camperare, Cheater, Hacker, Toxic|Tossico, Tryhard, Carry|Carriare, Clip, Live, Stream, Sub, Mod, VIP, Emote, Mi dissocio, Mewing, Gyatt, Skibidi, Sigma, Alpha, Beta, Simp, Incel, Flex, Ghosting, Spoiler, Rosicare, Tilt|Tiltare, Sbroccare, Sclerare, Bug, Glitch, Nerf|Nerfare, Buff|Buffare, OP, Meta, Skin, Loot, Drop, Spawn, Farmare, Grind|Grindare, Scam|Scammare, Fake, Legit, Based, Zoomer, Gen Z, Gen Alpha, Karen, FYP|Per Te, Reel, Story, DM, Follow, Follower, Creator, Influencer, Viral, Trend, Challenge, Prank, ASMR, Cosplay, Otaku, Weeb, Kawaii, UwU, XD, LMAO, ROFL, IDK, TBH, NGL, IMO, FYI, BRB, F",
        15: "Touch Grass, Main Character, Plot Armor, Ick, Gaslighting, Love Bombing, Situationship, Doomscrolling, Clout, Canon, Headcanon, Stan, Fandom, Diff, Feedare, Intare, Smurf, Sweat, Mute, Timeout, Raid, Prime, VOD, Donate, Bits, Kappa, Pog|Poggers, KEKW, LUL, Pepega, Sadge, Copium, Hopium, MonkaS, Omegalul, Clippa, Blastare, Flammare, Stalkerare, Craftare, Trade, Pick Me, Cancel Culture, Shadowban, Doxxare, Bio, Tag|Taggare, Unboxing, Haul, GRWM, OOTD, Mukbang, Furry, Senpai, Waifu, Baka, Nani, OwO, SMH, TLDR, AMA, NSFW, SFW, L, W, Ate, Tea|Spill the Tea, Soft Launch, Hard Launch, Breadcrumbing"
      }
    },

    serie_parodie_youtube_italia: {
      prompt: "Nomina una serie, parodia o rubrica storica di YouTube Italia (es. Scottecs, Cartoni Morti, Failcraft, Cotto e Frullato...)",
      add: {
        10: "Scottecs|Sio, Cartoni Morti, Cotto e Frullato, Failcraft, Minecraft ITA, The Lady, Sensualità a Corte, Mostarda, Mario, Padre Maronno, Mariottide, Yotobi, Late Show, Farenz, Parliamo di Videogiochi, PlayerInside, QDSS|Quei Due Sul Server, Sabaku|Anima Oscura, Cydonia, Dario Moccia, TheShow|Esperimenti Sociali, iPantellas, The Jackal, Gli Effetti di Gomorra, Casa Surace, Maccio Capatonda|Trailer di Maccio, Favij, Happy Wheels, CiccioGamer, Lyon|SCP Lyon, Kendal, Surry, St3pNy, Mates, Luis Sal, Muschio Selvaggio, Breaking Italy, Geopop, Barbascura|Scienza Brutta, Human Safari, Zeb89|Giochi di Merda, Capobastone, YouTube Poop|YTP, Nocoldiz, Poldo, Awed, Riccardo Dose, Jakidale, Marcello Ascani, GioPizzi, Space Valley, Le Coliche, Una Pezza di Lundini|Lundini, Cerbero Podcast, Sdrumox, IlMasseo, Tumblurr|Blur, Homyatol"
      }
    },

    // ==================== 2. CATEGORIE CORE QUOTIDIANE & GRANDI EREDITÀ ====================
    stati_mondo: {
      add: {
        10: "Regno Unito|UK|Gran Bretagna|Inghilterra, Stati Uniti|USA|America, Paesi Bassi|Olanda, Corea del Sud|Corea, Corea del Nord, Emirati Arabi Uniti|Emirati Arabi|Emirati, Arabia Saudita|Arabia, Repubblica Ceca|Cechia, Iran, Iraq, Israele, Palestina, Taiwan, Filippine, Indonesia, Vietnam, Thailandia, Malesia, Singapore, Pakistan, Afghanistan, Bangladesh, Sri Lanka, Myanmar|Birmania, Tunisia, Libia, Algeria, Marocco, Egitto, Sudafrica|Sud Africa, Camerun, Tanzania, Kenya, Nigeria, Etiopia, Ghana, Senegal, Costa d'Avorio, Venezuela, Paraguay, Uruguay, Bolivia, Ecuador, Colombia, Perù, Cile, Giamaica, Cuba, Panama, Costa Rica, Siria, Libano, Giordania, Kuwait, Qatar, Oman, Yemen, Bahrein, Bosnia ed Erzegovina|Bosnia, Macedonia del Nord|Macedonia|Nord Macedonia, Kosovo, Montenegro, Serbia, Croazia, Slovenia, Slovacchia, Albania, Bielorussia, Moldavia, Georgia, Armenia, Azerbaigian, Città del Vaticano|Vaticano, San Marino, Principato di Monaco|Monaco, Malta, Cipro, Lussemburgo, Islanda, Andorra, Liechtenstein",
        30: "Nepal, Bhutan, Cambogia, Laos, Brunei, Timor Est, Mongolia, Kazakistan, Uzbekistan, Kirghizistan, Tagikistan, Turkmenistan, Papua Nuova Guinea, Figi, Samoa, Tonga, Vanuatu, Isole Salomone, Kiribati, Tuvalu, Nauru, Palau, Micronesia, Isole Marshall, Sudan, Sud Sudan, Ciad, Niger, Mali, Mauritania, Burkina Faso, Benin, Togo, Sierra Leone, Liberia, Guinea, Guinea-Bissau, Guinea Equatoriale, Gambia, Capo Verde, Gabon, Congo|Repubblica del Congo, Repubblica Democratica del Congo, Repubblica Centrafricana, Ruanda, Burundi, Uganda, Somalia, Eritrea, Gibuti, Malawi, Zambia, Zimbabwe, Mozambico, Botswana, Namibia, Angola, Lesotho, Eswatini|Swaziland, Mauritius, Seychelles, Comore, Sao Tome e Principe, Madagascar, Honduras, Guatemala, El Salvador, Nicaragua, Belize, Haiti, Repubblica Dominicana, Bahamas, Barbados, Trinidad e Tobago, Grenada, Santa Lucia, Antigua e Barbuda, Dominica, Saint Kitts e Nevis, Saint Vincent e Grenadine, Guyana, Suriname, Maldive"
      }
    },

    oggetti_cucina: {
      add: {
        10: "Ciotola, Lavello|Lavandino, Rubinetto, Fornelli|Piano Cottura, Forbici, Vassoio, Bottiglia, Barattolo, Tovagliolo, Tovaglia, Spugna, Detersivo, Pellicola, Carta Forno, Alluminio|Stagnola, Scottex|Carta Assorbente, Strofinaccio|Canovaccio, Guanti, Friggitrice ad Aria|Air Fryer, Bimby, Macchina del Caffè, Mixer, Tupperware|Contenitore, Timer, Tazzina, Piattino, Insalatiera, Caraffa, Brocca, Scolapiatti, Pattumiera|Bidone, Saliera, Pepiera, Oliera, Zuccheriera, Presina, Grembiule, Sottopentola, Apribottiglie, Schiaccianoci, Schiacciapatate, Imbuto, Colapasta, Setaccio, Accendigas, Stuzzicadenti, Cannuccia",
        30: "Planetaria, Impastatrice, Tritatutto, Spremiagrumi, Centrifuga, Estrattore, Macinacaffè, Tostiera, Piastra, Wok, Bistecchiera, Pentola a Pressione, Padellino, Tegame, Pirofila, Stampo, Sac à Poche, Pennello da Cucina, Pinze, Forchettone, Schiumarola, Rotella Pizza, Affettatrice, Mandolina, Mortaio, Pestello, Termometro da Cucina, Dosatore, Bilancino, Portapane, Fiammiferi"
      }
    },

    oggetti_scuola_ufficio: {
      add: {
        10: "Computer|PC, Portatile|Laptop, Tablet, Monitor|Schermo, Mouse, Tastiera, Stampante, Scanner, Fotocopiatrice, Proiettore|LIM, Chiavetta USB|USB|Pennetta, Scrivania, Sedia, Banco, Cattedra, Lavagna, Gesso|Gessetto, Cancellino, Registro, Pagella, Dizionario|Vocabolario, Atlante, Mappamondo, Borraccia, Merenda, Risma, Bloc Notes|Block Notes, Pinzatrice|Spillatrice, Fermaglio|Graffetta, Post-it|Postit, Faldone|Raccoglitore, Busta, Quadernone, Foglio Protocollo|Protocollo, Pennarello, Bianchetto|Sbianchetto, Taglierino, Temperamatite",
        30: "Hard Disk, Cavo, Caricabatterie, Ciabatta, Webcam, Cuffie, Microfono, Pennarello Lavagna, Libretto, Portalistino, Cartoncino, Album da Disegno, Tempere, Acquerelli, Pennello, Tavolozza, Plastilina, DAS, Colla Stick, Colla Vinilica|Vinavil, Punti Metallici, Puntina, Calcolatrice Scientifica, Squadretta, Stilografica, Portapenne, Portadocumenti, Cestino, Distruggidocumenti, Timbro, Tampone, Etichette, Badge, Lanyard"
      }
    },

    cose_in_bagno: {
      add: {
        10: "Docciaschiuma|Bagnodoccia, Rotolo|Rotolo di Carta Igienica, Lavabo|Lavandino, Tazza|Water|WC|Gabinetto, Piastra|Piastra Capelli, Lametta, Crema Mani, Crema Corpo, Dischetti|Dischetti Struccanti, Trucco|Trucchi|Make Up, Rossetto, Mascara, Smalto, Acetone, Limetta, Tenda|Tenda Doccia, Cestino|Pattumiera, Candeggina, Detersivo, Asciugatrice, Cesto Panni|Cesta Panni, Assorbenti, Tamponi, Gel|Gel Capelli, Lacca, Phon|Asciugacapelli, Rasoio Elettrico, Spazzolino Elettrico, Cotone|Ovatta, Salviette",
        30: "Arricciacapelli, Epilatore, Crema Solare, Burrocacao, Eyeliner, Ombretto, Fondotinta, Correttore, Cipria, Blush, Matita Occhi, Matita Labbra, Pennelli Trucco, Forbicine, Ammorbidente, Anticalcare, Spray Bagno, Stendino, Mollette, Salvaslip, Pannolini, Spuma, Cera Capelli, Olio Capelli, Maschera Capelli, Maschera Viso, Scrub, Tonico, Siero, Acqua Micellare, Olio Corpo, Disinfettante, Alcol, Acqua Ossigenata, Garze, Portasapone, Dispenser, Portaspazzolini, Mensola, Armadietto, Termosifone|Scaldasalviette, Stufetta, Profumatore, Paperella, Pietra Pomice, Cuffia Doccia, Elastico Capelli, Molletta Capelli, Pinza Capelli, Fascia Capelli, Lenti a Contatto, Liquido Lenti, Occhiali, Idropulsore"
      }
    },

    parti_corpo_esterne: {
      add: {
        10: "Capo, Lingua, Gola, Torace, Seno, Bacino, Anca, Pianta|Pianta del Piede, Pelle, Guancia|Guance, Tempia, Zigomo, Mascella, Mandibola, Palpebra, Pupilla, Iride, Narice, Clavicola, Ascella, Nocca, Dorso, Costato, Inguine, Rotula, Tendine d'Achille, Alluce, Peli, Cuoio Capelluto, Scapola, Colonna Vertebrale, Lobo, Pomo d'Adamo, Polpastrello, Basette, Bicipite, Tricipite"
      }
    },

    mobili_arredamento: {
      add: {
        10: "Sofà|Sofa, Guardaroba, Buffet, Orologio|Orologio da Parete, Pianta|Pianta d'Appartamento, Isola|Isola Cucina, Cucina, Pensile, Fasciatoio, Specchiera, Consolle, Portaombrelli, Attaccapanni, Svuotatasche, Parete Attrezzata, Vetrinetta, Cristalliera, Cassettone, Testiera, Rete, Doghe, Zerbino, Veneziane, Tapparella, Persiana, Plaid, Copridivano, Centrotavola, Candeliere, Cornice, Poster, Applique, Faretti, Striscia LED, Ventilatore, Stufa, Camino|Caminetto, Termosifone|Radiatore, Condizionatore|Climatizzatore, Letto Matrimoniale, Letto Singolo, Brandina, Sedia da Gaming, Sedia da Ufficio, Carrello, Cantinetta"
      }
    },

    capi_abbigliamento: {
      add: {
        10: "Maglia, Boxer, Intimo|Biancheria, Costume|Costume da Bagno, Stivaletti, Borsa, Zaino, Occhiali|Occhiali da Sole, Orologio, Marsupio, Portafoglio, Berretto|Beanie, Bandana, Foulard, Sciarpa, Poncho, Parka, Bomber, Chiodo, Giubbotto di Pelle, Giacca di Jeans, Smanicato, Pile, Dolcevita, Lupetto, Crop Top, Body, Salopette, Pantalone Cargo|Cargo, Chino, Jogger, Minigonna, Tubino, Tailleur, Completo, Frac, Bretelle, Collana, Bracciale, Anello, Orecchini, Scarpe da Ginnastica, Décolleté, Ballerine, Espadrillas, Anfibi, Crocs, Pantofole, Fantasmini, Parigine, Vestaglia, Camicia da Notte, Pareo, Kimono, K-Way|KWay, Tuta da Sci, Muta"
      }
    },

    dispositivi_tecnologici: {
      inheritFrom: [{ id: "console_videogiochi", maxTier: 30 }],
      add: {
        10: "iPhone, iPad, MacBook, iMac, Mac, Apple Watch, AirPods, Smart TV, Orologio|Orologio Digitale, Cassa|Cassa Bluetooth|Speaker, PlayStation|PS5|PS4, Xbox, Nintendo Switch|Switch, Steam Deck, eBook|e-Reader, Visore VR|VR, GPS|Navigatore, Lavatrice, Asciugatrice, Lavastoviglie, Frigorifero|Frigo, Freezer|Congelatore, Forno, Microonde|Forno a Microonde, Aspirapolvere, Roomba|Robot Aspirapolvere, Phon|Asciugacapelli, Ferro da Stiro, Climatizzatore|Condizionatore, Ventilatore, Alexa|Echo, Google Home, GoPro, Fire Stick, Chromecast, Apple TV",
        30: "Rasoio Elettrico, Spazzolino Elettrico, Termometro Digitale, Bilancia Smart, Citofono, Videocitofono, Telecamera, Dashcam, Ring Light, Giradischi, Stereo, Hi-Fi, Soundbar, Decoder, NAS, Ripetitore Wi-Fi, Caricatore Wireless, Tavoletta Grafica, Stampante 3D, Lettore DVD, Lettore Blu-ray, Walkman, iPod, MP3, Walkie Talkie, POS|Bancomat, Telepass, Sveglia, Lampadina Smart, Presa Smart, Termostato Smart"
      }
    },

    videogiochi_famosi: {
      add: {
        10: "GTA|GTA 5|GTA V|Grand Theft Auto, EA FC|EA Sports FC|FC 24|FC 25|FIFA, PES|eFootball, Angry Birds, Candy Crush|Candy Crush Saga, Subway Surfers, Temple Run, Fruit Ninja, Flappy Bird, Jetpack Joyride, Geometry Dash, Plants vs Zombies, Clash of Clans, Clash Royale, Brawl Stars, Pokemon Go, PUBG, Call of Duty Warzone|Warzone, Mario Kart, Super Smash Bros|Smash Bros, Five Nights at Freddy's|FNAF, Fall Guys, Spider-Man|Marvel's Spider-Man, Need for Speed|NFS, Forza Horizon, Genshin Impact|Genshin, Honkai Star Rail|Honkai, Palworld, Helldivers 2|Helldivers, Baldur's Gate 3|Baldur's Gate, Batman Arkham, Rayman, Rust, ARK|Ark Survival Evolved, Hearthstone, World of Warcraft|WoW, Dota 2|Dota, Apex Legends|Apex, The Sims|Sims, The Witcher|Witcher, The Last of Us|Last of Us, Red Dead Redemption|Red Dead, Cyberpunk 2077|Cyberpunk, Metal Gear Solid|Metal Gear, Counter-Strike|CSGO|CS2, Rainbow Six Siege|R6, Dead by Daylight|DBD, Lethal Company, Poppy Playtime, Phasmophobia, Hogwarts Legacy, Black Myth Wukong|Wukong",
        15: "Super Mario Bros, Super Mario Odyssey, Super Mario 64, Mario Party, Luigi's Mansion, Splatoon, Pikmin, Fire Emblem, Xenoblade, NBA 2K, F1, Forza Motorsport, Burnout, Wii Sports, Just Dance, Guitar Hero, Beat Saber, osu!, Bloodborne, Sekiro, Demon's Souls, Lies of P, Ghost of Tsushima, Horizon Zero Dawn|Horizon, Days Gone, Death Stranding, Detroit Become Human, Heavy Rain, Until Dawn, Life is Strange, It Takes Two, A Way Out, Ratchet and Clank, Jak and Daxter, Sly Cooper, Shadow of the Colossus, Persona 5|Persona, Yakuza|Like a Dragon, Monster Hunter, Devil May Cry|DMC, Bayonetta, Nier Automata, Dragon Quest, Chrono Trigger, Deltarune, Dead Cells, Binding of Isaac, Vampire Survivors, Balatro, Slay the Spire, Ori, Limbo, Inside, Little Nightmares, Outer Wilds, Subnautica, No Man's Sky, Starbound, DayZ, The Forest, Sons of the Forest, Valheim, Deep Rock Galactic, Sea of Thieves, Escape from Tarkov|Tarkov, Zenless Zone Zero, Wuthering Waves, Starcraft, Age of Empires, Civilization, Total War, Crusader Kings, Cities Skylines, SimCity, RollerCoaster Tycoon, Football Manager, Euro Truck Simulator, Flight Simulator, Farming Simulator, Goat Simulator, Human Fall Flat, Gang Beasts, Overcooked, Dragon Ball Sparking Zero|Budokai Tenkaichi, Dragon Ball FighterZ, WWE 2K, UFC, Team Fortress 2|TF2, Titanfall, Destiny, Borderlands, Bioshock, Dishonored, Far Cry, Watch Dogs, Splinter Cell, Prince of Persia, Max Payne, Alan Wake, Control, Hitman, Mafia, Sleeping Dogs, Saints Row, Bully, L.A. Noire, Dead Space, Alien Isolation, Dying Light, Project Zomboid, RimWorld, Factorio, Satisfactory, Kerbal Space Program, Spore, Papers Please, Disco Elysium, Firewatch, Journey, Stray, Untitled Goose Game, Dave the Diver, Inscryption, Omori, Doki Doki Literature Club|DDLC, Hay Day, Boom Beach, Cut the Rope, Outlast, Amnesia, Bendy, Left 4 Dead, Starfield, Star Wars Jedi, Mass Effect, Dragon Age, Divinity"
      }
    },

    serie_tv: {
      add: {
        10: "The Office|Office, The Walking Dead|Walking Dead, The Boys|Boys, The Witcher|Witcher, The Last of Us|Last of Us, The Mandalorian|Mandalorian, The Crown|Crown, The Big Bang Theory|Big Bang Theory, How I Met Your Mother|HIMYM, Dr. House|Dottor House|House, Lupin, Cobra Kai, Sex Education, You, Riverdale, Elite, Skam|Skam Italia, 13 Reasons Why|Tredici, Brooklyn Nine-Nine|Brooklyn 99, Loki, WandaVision, The Bear|Bear, The White Lotus|White Lotus, Severance, Ted Lasso, Un Posto al Sole, I Soprano|Sopranos, The Wire|Wire, House of the Dragon, Gli Anelli del Potere|Rings of Power, One Piece, Fallout, Shogun, La Regina degli Scacchi|Queen's Gambit, Dahmer, Baby Reindeer, Young Sheldon, Doc - Nelle tue mani|Doc, Blanca, Il Paradiso delle Signore, Che Dio ci Aiuti, L'Amica Geniale, Strappare lungo i bordi|ZeroCalcare, Hanno ucciso l'Uomo Ragno, Romanzo Criminale, Camera Café",
        15: "Moon Knight, Hawkeye, Andor, Ahsoka, Obi-Wan Kenobi, 3 Body Problem|Il Problema dei 3 Corpi, Ripley, Imma Tataranni, Lolita Lobosco, I Medici, La Legge di Lidia Poët, The Bad Guy, Prisma, Baby, Summertime, Squadra Antimafia, RIS, Distretto di Polizia, Carabinieri, Elisa di Rivombrosa, Love Bugs, I Soliti Idioti, The Good Doctor, New Amsterdam, ER, Law & Order, CSI, NCIS, Criminal Minds, Bones, Castle, The Mentalist|Mentalist, Monk, Psych, White Collar, Suits, The Good Wife, Le Regole del Delitto Perfetto|How to Get Away with Murder, Scandal, Homeland, 24, Jack Ryan, Reacher, The Night Agent, Yellowstone, Tulsa King, Billions, Silicon Valley, Entourage, Californication, Shameless, Skins, Misfits, Gossip Girl, Pretty Little Liars, The Vampire Diaries|Vampire Diaries, The Originals, Teen Wolf, Shadowhunters, Lucifer, Sabrina, Buffy, Streghe|Charmed, Dawson's Creek, The O.C.|OC, One Tree Hill, Una Mamma per Amica|Gilmore Girls, Desperate Housewives, Sex and the City, Emily in Paris, Glee, High School Musical, Hannah Montana, iCarly, Victorious, Drake & Josh, Malcolm, Tutto in Famiglia, La Tata, Willy il Principe di Bel-Air|Principe di Bel-Air, Otto Sotto un Tetto, Happy Days, Supercar, A-Team, MacGyver, Baywatch, Walker Texas Ranger, La Signora in Giallo, Colombo, Rex|Il Commissario Rex, Band of Brothers, Chernobyl, Mindhunter, Hannibal, Mr. Robot, Westworld, The Handmaid's Tale, Cyberpunk Edgerunners, Invincible, Hazbin Hotel, Bluey, Peppa Pig, SpongeBob"
      }
    },

    oscar_film_famosi: {
      inheritFrom: ["premi_oscar_miglior_film"],
      add: {
        10: "Il Padrino|Padrino, Il Gladiatore|Gladiatore, Il Miglio Verde|Miglio Verde, Bohemian Rhapsody, Top Gun|Top Gun Maverick, Fast and Furious, Mission Impossible, James Bond|007, Mamma ho perso l'aereo, Ghostbusters, Grease, Dirty Dancing, Pretty Woman, Notting Hill, Il Diavolo Veste Prada|Diavolo Veste Prada, Mamma Mia, The Truman Show|Truman Show, Lo Hobbit|Hobbit, Batman, Iron Man, Avengers Endgame|Endgame, Spider-Man, E.T.|ET, The Wolf of Wall Street|Wolf of Wall Street, Django Unchained|Django, Quo Vado, Che Bella Giornata, Sole a Catinelle, Benvenuti al Sud, Chiedimi se sono felice, Tre Uomini e una Gamba, Così è la Vita, La Leggenda di Al John e Jack, Fantozzi, Vacanze di Natale, Natale sul Nilo, Perfetti Sconosciuti, Lo Squalo|Squalo, Le Ali della Libertà|Ali della Libertà, Il Silenzio degli Innocenti|Silenzio degli Innocenti, Il Cavaliere Oscuro|Cavaliere Oscuro, Il Signore degli Anelli|Signore degli Anelli",
        15: "John Wick, Deadpool, Guardiani della Galassia, Black Panther, Doctor Strange, Captain America, Thor, Aquaman, Wonder Woman, Suicide Squad, Venom, X-Men, Logan, Hunger Games, Twilight, Divergent, Maze Runner, Percy Jackson, Le Cronache di Narnia|Narnia, Pirati dei Caraibi, La Mummia, Jumanji, Men in Black, Transformers, Pacific Rim, Godzilla, King Kong, Il Pianeta delle Scimmie, Mad Max, Blade Runner, 2001 Odissea nello Spazio, Alien, Predator, Robocop, Die Hard, Arma Letale, Scarface, Quei Bravi Ragazzi, Casinò, The Departed, Gangs of New York, C'era una volta a Hollywood, Bastardi senza Gloria, Kill Bill, Le Iene, Seven, Zodiac, Gone Girl, The Social Network, La Teoria del Tutto, The Imitation Game, A Beautiful Mind, Will Hunting, L'Attimo Fuggente, Ragazze Interrotte, American Beauty, American Psycho, Donnie Darko, Eternal Sunshine|Se mi lasci ti cancello, Her, Ex Machina, Arrival, Gravity, The Martian, Tenet, Dunkirk, Memento, The Prestige, Shutter Island, Prova a Prendermi, Cast Away, Salvate il Soldato Ryan, 1917, Full Metal Jacket, Apocalypse Now, Platoon, Braveheart, Troy, 300, Il Patriota, L'Ultimo Samurai, Gran Torino, Million Dollar Baby, Rocky, Creed, Rambo, Karate Kid, Scuola di Polizia, Una Notte da Leoni, Superbad, American Pie, Borat, Scary Movie, Una Settimana da Dio, The Mask, Ace Ventura, Mrs. Doubtfire, Hook, I Goonies, Stand by Me, La Storia Infinita, Edward Mani di Forbice, La Fabbrica di Cioccolato, Beetlejuice, La Sposa Cadavere, L'Esorcista, Halloween, Nightmare, Venerdì 13, Scream, Saw, The Conjuring, It, Annabelle, The Ring, Get Out, Us, Midsommar, Hereditary, A Quiet Place, Train to Busan, Oldboy, C'è ancora domani, Io Capitano, La Stranezza, Il Ragazzo Invisibile, Lo Chiamavano Jeeg Robot, Smetto Quando Voglio, Suburra, Gomorra, Mine Vaganti, La Meglio Gioventù, Manuale d'Amore, Notte Prima degli Esami, Tre Metri Sopra il Cielo, Bianco Rosso e Verdone, Un Sacco Bello, Borotalco, Febbre da Cavallo, Amici Miei, Il Marchese del Grillo, Non ci Resta che Piangere, Il Postino, Mediterraneo, Nuovo Cinema Paradiso, La Dolce Vita, 8 e Mezzo, Ladri di Biciclette, Roma Città Aperta, Il Sorpasso, I Soliti Ignoti, Totò Peppino e la Malafemmina, Per un Pugno di Dollari, Il Buono il Brutto il Cattivo, C'era una Volta il West, Lo Chiamavano Trinità"
      }
    },

    film_disney_pixar: {
      add: {
        10: "Monsters & Co.|Monsters Inc|Monsters, Alla Ricerca di Nemo|Nemo, Alla Ricerca di Dory|Dory, Inside Out 2, Elemental, Red|Turning Red, Lightyear, Onward, Wish, Raya e l'Ultimo Drago|Raya, Oceania|Moana, Oceania 2, Zootropolis|Zootopia, Big Hero 6, Ralph Spaccatutto|Wreck-It Ralph, Frozen 2, Toy Story 2, Toy Story 3, Toy Story 4, Cars 2, Cars 3, Gli Incredibili 2, Ribelle|Brave, Lilo & Stitch|Lilo e Stitch, Koda Fratello Orso|Fratello Orso, Atlantis, Tarzan, Mulan, Hercules, Pocahontas, Winnie the Pooh, Nightmare Before Christmas, Mary Poppins, Chi ha Incastrato Roger Rabbit, Alice nel Paese delle Meraviglie|Alice, Peter Pan|Le Avventure di Peter Pan, A Bug's Life, Strange World, Mucche alla Riscossa, Chicken Little, I Robinson, Bolt, Red e Toby, Robin Hood, Oliver & Company, Basil l'Investigatopo, Taron e la Pentola Magica, Le Avventure di Bianca e Bernie, Lilli e il Vagabondo, Fantasia, Dinosauri"
      }
    },

    supereroi: {
      add: {
        10: "Doctor Strange|Dottor Strange|Strange, Tempesta|Storm, Magneto, Punisher|Punitore, Rocket Raccoon|Rocket, Gamora, Drax, Mr. Fantastic|Mister Fantastic, Venom, Miles Morales, Eternals, Spawn, Invincible, Homelander|Patriota, Omni-Man, Blade, Ghost Rider, Moon Knight, She-Hulk, Shang-Chi, Ms. Marvel, Soldato d'Inverno|Winter Soldier|Bucky Barnes, War Machine, Nebula, Mantis, Freccia Verde|Green Arrow, Lanterna Verde|Green Lantern, Star-Lord|Starlord, Ant-Man|Antman, Spider-Man|Spiderman|Uomo Ragno, Iron Man|Ironman, Capitan America|Captain America, Vedova Nera|Black Widow, Occhio di Falco|Hawkeye, Pantera Nera|Black Panther, La Cosa|Cosa",
        15: "Starlight, Queen Maeve, Hellboy, Kick-Ass, Rorschach, Dottor Manhattan, Kate Bishop, Yelena Belova, Adam Warlock, Sentry, Nova, Quicksilver, Cable, Domino, Psylocke, Jubilee, Kitty Pryde, Emma Frost, Namor, Elektra, Jessica Jones, Luke Cage, Iron Fist, Squirrel Girl, Superboy, Kid Flash, Red Hood, Red Robin, Batwoman, Huntress, Black Canary, Hawkman, Hawkgirl, Atom, Firestorm, Booster Gold, Blue Beetle, Zatanna, John Constantine|Constantine, Swamp Thing, Doctor Fate, Lobo, Peacemaker, Power Girl, Krypto, Rat-Man, Diabolik, Paperinik|PK, Zorro, Tartarughe Ninja, Power Rangers, Ben 10, All Might, Deku, Saitama, Ladybug, Chat Noir"
      }
    },

    app_social: {
      inheritFrom: [{ id: "siti_forum_storici_web", maxTier: 30 }],
      add: {
        10: "Instagram|Insta|IG, WhatsApp|WA, YouTube|YT, Facebook|FB, TikTok|Tik Tok, Gmail, Google Maps|Maps, Google Meet|Meet, Google Drive|Drive, Google Chrome|Chrome, FaceTime, iMessage, Messenger, ChatGPT|OpenAI, Claude, Gemini, Perplexity, Depop, Vinted, Subito, Wallapop, Uber Eats, Deliveroo, Glovo, Just Eat, Satispay, PayPal, Revolut, PostePay, Hype, N26, Klarna, Apple Pay, Google Pay, Spotify, Apple Music, Amazon Music, Shazam, SoundCloud, Netflix, Prime Video, Disney+, DAZN, NOW, RaiPlay, Mediaset Infinity, Crunchyroll, Duolingo, Canva, Notion, Trello, Slack, Zoom, Microsoft Teams|Teams, Skype, Discord, Telegram, Signal, Viber, WeChat, Line, KakaoTalk, Snapchat, BeReal, Threads, Bluesky, Mastodon, Tumblr, Reddit, Pinterest, LinkedIn, Tinder, Bumble, Hinge, Grindr, Badoo, Airbnb, Booking, TripAdvisor, Ryanair, Trenitalia, Italo, Uber, Waze, Moovit, Strava, Komoot, Too Good To Go, TheFork, Shein, Temu, AliExpress, Zalando, IKEA, Steam, Epic Games, Twitch, Kick, OnlyFans, Patreon, GitHub, Figma, CapCut, App IO|IO"
      }
    },

    squadre_calcio: {
      add: {
        10: "Juventus|Juve, Fiorentina|Viola, Torino|Toro, Sampdoria|Samp, Real Madrid|Real, Barcellona|Barca|Barça, Atletico Madrid|Atletico, Athletic Bilbao|Bilbao, Manchester City|City, Manchester United|United, Tottenham|Spurs, Bayern Monaco|Bayern, Borussia Dortmund|Dortmund|BVB, Bayer Leverkusen|Leverkusen, Sporting Lisbona|Sporting, Paris Saint-Germain|PSG, Boca Juniors|Boca, River Plate|River, Flamengo, Santos, Inter Miami, Al Nassr, Shakhtar Donetsk|Shakhtar, Como, Monza, Venezia, Empoli, Parma, Cremonese, Spezia, Pisa, Modena, Cesena, Palermo, Bari, Brescia, Catania, Salernitana, Frosinone",
        15: "Palmeiras, San Paolo|Sao Paulo, Corinthians, Gremio, Internacional, Botafogo, Fluminense, Cruzeiro, Atletico Mineiro, Racing, Independiente, San Lorenzo, Penarol, Nacional, LA Galaxy, Al Hilal, Al Ittihad, Dinamo Kiev, Dinamo Zagabria, Stella Rossa, Partizan, Olympiacos, Panathinaikos, PAOK, AEK Atene, Galatasaray, Fenerbahce, Besiktas, Celtic, Rangers, Anderlecht, Club Bruges, Salisburgo, Rapid Vienna, Basilea, Young Boys, Copenaghen, Bodo Glimt, Rosenborg, Sparta Praga, Slavia Praga, Ferencvaros, Steaua Bucarest, Zenit, Reggiana, Catanzaro, Cosenza, Mantova, Juve Stabia, Carrarese, Sudtirol, Cittadella, Padova, Vicenza, Triestina, Perugia, Ternana, Pescara, Ascoli, Spal, Avellino, Benevento, Foggia, Taranto, Crotone, Messina, Livorno, Siena, Arezzo, Novara, Chievo, Reggina"
      }
    },

    marche_auto: {
      add: {
        10: "Alfa Romeo|Alfa, Volkswagen|VW, Range Rover, DR, EVO, Omoda, Jaecoo, BYD, MG, Cupra, Polestar, Dacia, Smart, Mini, Abarth, DS, Alpine, Iveco, Citroen, Mahindra, Daewoo, KGM|SsangYong, Tata, Lada, Rivian, Lucid, Genesis, XPeng, NIO, Xiaomi, Chery, Geely, Leapmotor, Lynk & Co, Koenigsegg, Pagani, Rimac, De Tomaso, Hummer, Pontiac, Saab, Rover, Aixam, Ligier"
      }
    },

    sport_olimpici: {
      add: {
        10: "Formula 1|F1, MotoGP, Motocross, Rally, Karting|Go-Kart, Skateboard|Skate, Pattinaggio|Rollerblade, CrossFit, Palestra|Fitness|Bodybuilding, Calisthenics, Powerlifting, Running|Corsa|Jogging, Maratona, Ciclismo|Bici|Mountain Bike|BMX, UFC|MMA|Arti Marziali Miste, Kickboxing, Muay Thai, Brazilian Jiu-Jitsu|BJJ, Kung Fu, Capoeira, Sumo, Padel, Pickleball, Beach Volley, Beach Tennis, Squash, Badminton, Ping Pong|Tennistavolo, Calcio a 5|Calcetto|Futsal, Beach Soccer, Rugby, Football Americano, Baseball, Softball, Cricket, Hockey, Hockey su Ghiaccio, Sci|Sci Alpino, Sci di Fondo, Snowboard, Biathlon, Bob, Slittino, Curling, Surf, Windsurf, Kitesurf, SUP, Vela, Canottaggio, Canoa, Kayak, Rafting, Nuoto, Pallanuoto, Tuffi, Sub|Subacquea|Apnea, Arrampicata|Bouldering|Alpinismo, Trekking|Escursionismo, Parkour, Paracadutismo, Parapendio, Equitazione|Ippica, Polo, Golf, Bowling, Biliardo|Snooker, Freccette, Bocce, Scacchi, Dama, Poker, eSports, Danza Sportiva, Breakdance|Breaking, Ginnastica Artistica, Ginnastica Ritmica, Pilates, Yoga, Zumba, Scherma, Triathlon, Atletica, Pugilato|Boxe, Lotta, Judo, Karate, Taekwondo, Sollevamento Pesi, Braccio di Ferro"
      }
    },

    scienziati_famosi: {
      add: {
        10: "Leonardo da Vinci|Da Vinci|Leonardo, Galileo Galilei|Galileo|Galilei, Antonio Meucci|Meucci, Margherita Hack|Hack, Alfred Nobel|Nobel, Alessandro Volta|Volta, Guglielmo Marconi|Marconi, Enrico Fermi|Fermi, Rita Levi-Montalcini|Montalcini|Levi Montalcini, Albert Einstein|Einstein, Isaac Newton|Newton, Nikola Tesla|Tesla, Thomas Edison|Edison, Marie Curie|Curie, Charles Darwin|Darwin, Stephen Hawking|Hawking, Alan Turing|Turing, Robert Oppenheimer|Oppenheimer, Archimede, Pitagora, Antoine Lavoisier|Lavoisier, Dmitrij Mendeleev|Mendeleev, Gregor Mendel|Mendel, Louis Pasteur|Pasteur, Alexander Fleming|Fleming, Niccolò Copernico|Copernico, Johannes Keplero|Keplero, Michael Faraday|Faraday, James Clerk Maxwell|Maxwell, Richard Feynman|Feynman, Niels Bohr|Bohr, Werner Heisenberg|Heisenberg, Max Planck|Planck, Erwin Schrödinger|Schrodinger, Ettore Majorana|Majorana, Amedeo Avogadro|Avogadro, Evangelista Torricelli|Torricelli",
        15: "Carlo Rubbia, Fabiola Gianotti, Giorgio Parisi, Federico Faggin, Camillo Golgi, Renato Dulbecco, Emilio Segrè, Giulio Natta, Pierre Curie, Paul Dirac, Rosalind Franklin, James Watson, Francis Crick, Jennifer Doudna, Emmanuelle Charpentier, Katalin Karikó, Ada Lovelace, Grace Hopper, Tim Berners-Lee, Claude Shannon, John von Neumann, Linus Torvalds, Steve Wozniak, Katherine Johnson, Carl Sagan, Edwin Hubble, Neil deGrasse Tyson, Vera Rubin, Tolomeo, Eratostene, Euclide, Talete, Ippocrate, Aristotele, Ipazia, Blaise Pascal, Cartesio|René Descartes, Pierre de Fermat|Fermat, Eulero|Leonhard Euler, Carl Friedrich Gauss|Gauss, Bernhard Riemann, Ramanujan, Fibonacci, John Nash, Kurt Gödel, Georg Ohm, André-Marie Ampère, Charles Coulomb, Heinrich Hertz, Wilhelm Röntgen, Ernest Rutherford, Robert Hooke, Carl Linneo|Linneo, Alfred Wegener, Benjamin Franklin, James Watt, Fratelli Wright, Johannes Gutenberg, Alexander Graham Bell, Hedy Lamarr, Jane Goodall, Sigmund Freud, Ivan Pavlov"
      }
    },

    animali_fattoria_domestici: {
      add: {
        10: "Porco, Pony, Papera, Ape|Api, Colombo|Piccione, Ratto|Topo, Iguana, Geco, Serpente, Cincillà, Furetto, Porcellino d'India|Cavia, Pesce Rosso, Tartaruga, Pappagallo, Cocorita, Inseparabile, Calopsita, Canarino, Oca, Anatra, Cigno, Faraona, Quaglia, Fagiano, Pavone, Struzzo, Tacchino, Galletto, Pulcino, Vitello, Manzo, Bue, Bufalo|Bufala, Montone, Ariete, Agnello, Capretto, Puledro, Stallone, Asino|Ciuco, Mulo, Lama, Alpaca, Baco da Seta, Lumaca|Chiocciola, Camaleonte, Drago Barbuto, Riccio, Gerbillo, Gatto|Micio, Cane|Cagnolino"
      }
    },

    elettronica_circuiti_porte: {
      add: {
        10: "Filo|Filo Elettrico, CPU|Processore, GPU|Scheda Video, RAM, SSD, HDD|Hard Disk, Scheda Madre|Motherboard, Alimentatore, Ventola, Dissipatore, Jack|Jack Audio, Bluetooth, Wi-Fi|WiFi, Ethernet|RJ45, USB-C|Type-C, USB-A, Micro USB, Lightning, Thunderbolt, DisplayPort, VGA, DVI, AUX, RCA, SCART, Arduino, Raspberry Pi|Raspberry, ESP32, Pila, Pannello Solare, Motore Elettrico, Trasformatore, Inverter, UPS, Ciabatta, Prolunga, Adattatore, Hub USB, Scheda SD|MicroSD, Scheda di Rete, Scheda Audio, Resistenza|Resistore, Condensatore, Diodo, Transistor, Bobina|Induttore, Relè, Fusibile, Salvavita|Differenziale, Magnetotermico, LED, Display OLED, Display LCD, Altoparlante, Microfono, Pulsante, Interruttore, Potenziometro, Breadboard, Saldatore, Multimetro|Tester, Oscilloscopio, PCB|Circuito Stampato"
      }
    },

    pianeti_stelle_universo_base: {
      prompt: "Nomina qualcosa che esiste nello spazio o nel cielo (es. cometa, stella, razzo, nuvola...)",
      add: {
        10: "Razzo, Navicella|Astronave, Astronauta|Cosmonauta, Telescopio, Satellite, Stazione Spaziale|ISS, Sonda, Rover, Lampo|Fulmine, Tuono, Cielo, Spazio, Universo, Cosmo, Infinito, UFO|Disco Volante, Alieni|Extraterrestri, Pioggia, Neve, Grandine, Nebbia, Vento, Arcobaleno, Nuvola, Tramonto, Alba, Aurora Boreale, Eclissi, Luna Piena, Luna Nuova, Mezzaluna, Stella Cadente, Costellazione, Anelli di Saturno, Cintura di Asteroidi, Buco Bianco, Wormhole, Materia Oscura, Energia Oscura, Big Bang, Supernova, Pulsar, Quasar, Stella di Neutroni, Nana Bianca, Gigante Rossa, Nebulosa, Via Lattea, Andromeda, Gravità, Orbita, Luce, Raggi Cosmici, Vento Solare, Atmosfera, Ozono, Aereo, Mongolfiera, Uccelli, Aquilone, Drone, Elicottero"
      }
    },

    luoghi_citta_negozi: {
      add: {
        10: "Market|Minimarket, Ipermercato, Discount, Piscina, Parco|Giardini, Piazza, Hotel|Albergo, Ostello, B&B, Distributore|Benzinaio|Area di Servizio, Negozio, IKEA, Centro Commerciale, Outlet, Mercato, Dentista, Studio Medico, Ambulatorio, Pronto Soccorso, Clinica, Veterinario, Oculista, Ottico, Fisioterapista, Avvocato, Notaio, Autoscuola|Scuola Guida, Palestra, Stadio, Campo Sportivo, Bowling, Sala Giochi, Discoteca, Pub, Birreria, Enoteca, Osteria, Trattoria, Rosticceria, Kebab|Kebabbaro, Hamburgeria, Fast Food, Sushi, Piadineria, Paninoteca, Creperia, Yogurteria, Caffetteria, Forno|Panetteria|Panificio, Pasticceria, Gelateria, Salumeria, Gastronomia, Macelleria, Pescheria, Fruttivendolo|Ortolano, Erboristeria, Parafarmacia, Profumeria, Gioielleria, Merceria, Sartoria, Calzolaio, Ferramenta, Brico, Vivaio, Fioraio|Fiorista, Cartoleria, Copisteria, Fotografo, Lavanderia, Tintoria, Barbiere, Parrucchiere, Estetista, Spa, Terme, Meccanico, Officina, Carrozzeria, Gommista, Autolavaggio, Concessionaria, Parcheggio, Garage, Stazione, Metro|Metropolitana, Porto, Aeroporto, Comune|Municipio, Questura, Carabinieri, Polizia, Vigili del Fuoco, Tribunale, Carcere, Cimitero, Chiesa, Duomo, Cattedrale, Moschea, Sinagoga, Asilo, Liceo, Università, Biblioteca, Museo, Cinema, Teatro, Circo, Acquario, Zoo, Banca, Bancomat, Posta|Poste, Tabaccheria|Tabaccaio, Edicola"
      }
    },

    cantanti_italiani: {
      inheritFrom: ["rapper_freestyle_italia", "cantautori_italiani_storici", "gruppi_band_italiani"],
      add: {
        10: "Vasco Rossi|Vasco, Luciano Ligabue|Ligabue, Eros Ramazzotti|Ramazzotti, Laura Pausini|Pausini, Tiziano Ferro|Ferro, Cesare Cremonini|Cremonini, Max Pezzali|Pezzali, 883, Pinguini Tattici Nucleari|PTN, Marco Mengoni|Mengoni, Fedez, J-Ax|JAx, Sfera Ebbasta|Sfera, Fabri Fibra|Fibra, Gianna Nannini, Andrea Bocelli|Bocelli, Il Volo, Elio e le Storie Tese|Elii|Elio, Nomadi, Raf, Nek, Riccardo Cocciante, Umberto Tozzi, Nino D'Angelo, Emma|Emma Marrone, Alessandra Amoroso, Arisa, Noemi, Levante, Malika Ayane, Francesca Michielin, Chiara Galiazzo, Gaia, Clara, Annalisa, Elodie, Angelina Mango, Rose Villain, Mahmood, Blanco, Ultimo, Irama, Sangiovanni, Tananai, Alfa, Gazzelle, Calcutta, Coez, Frah Quintale, Carl Brave, Franco126, Ariete, Madame, Achille Lauro, Dargen D'Amico, Colapesce Dimartino, Coma Cose, The Kolors, Boomdabash, Francesco Gabbani|Gabbani, Diodato, Ermal Meta, Fabrizio Moro, Michele Bravi, Lorenzo Fragola, Bresh, Olly, Kid Yugi, Anna|Anna Pepe, Artie 5ive, Simba La Rue, Baby Gang, Rondodasosa|Rondo, Paky, Rhove, VillaBanks, Luchè, Rocco Hunt, Clementino, Sal Da Vinci, TonyPitony|Tony Pitony, Lucio Battisti|Battisti, Fabrizio De André|De André, Lucio Dalla|Dalla, Franco Battiato|Battiato, Adriano Celentano|Celentano, Antonello Venditti|Venditti, Francesco De Gregori|De Gregori, Claudio Baglioni|Baglioni, Gianni Morandi|Morandi, Al Bano|Albano, Tha Supreme|thasup"
      }
    },

    band_cantanti_internazionali: {
      inheritFrom: ["rapper_hiphop_internazionali", "cantanti_latini_reggaeton", "gruppi_kpop_jpop", "dj_produttori_elettronica"],
      add: {
        10: "Red Hot Chili Peppers|RHCP, System of a Down|SOAD, My Chemical Romance|MCR, David Bowie|Bowie, Celine Dion, Lady Gaga|Gaga, Ed Sheeran|Sheeran, The Weeknd|Weeknd, Justin Bieber|Bieber, Sabrina Carpenter, Chappell Roan, Charli XCX, Jennifer Lopez|JLo, One Direction, Kanye West|Kanye|Ye, Biggie|Notorious B.I.G., 50 Cent, Avicii, Martin Garrix, Marshmello, Skrillex, Tiesto, Alan Walker, Pitbull, Flo Rida, Jason Derulo, Charlie Puth, Sam Smith, Lewis Capaldi, Hozier, Nicki Minaj, Cardi B, Megan Thee Stallion, Ice Spice, Central Cee, Stormzy, Burna Boy, Aya Nakamura, Scorpions, Blink-182|Blink 182, Sum 41, Paramore, Evanescence, Twenty One Pilots, Panic at the Disco, Fall Out Boy, The Strokes|Strokes, The Killers|Killers, Kings of Leon, The Cure|Cure, The Smiths|Smiths, The Police|Police, Sting, Phil Collins, Bruce Springsteen|Springsteen, Eric Clapton, Kurt Cobain, Dolly Parton, Willie Nelson, Morgan Wallen, Luke Combs, Zach Bryan, Noah Kahan, Benson Boone, Teddy Swims, Gracie Abrams, Tate McRae, Troye Sivan, SZA, Doja Cat, Olivia Rodrigo, Dua Lipa, Billie Eilish, Ariana Grande, Taylor Swift, Beyoncé, Rihanna, Bruno Mars, Adele, Coldplay, Queen, The Beatles|Beatles, Rolling Stones, Pink Floyd, Led Zeppelin, AC/DC|ACDC, Nirvana, Metallica, Guns N' Roses, Linkin Park, Green Day, Imagine Dragons, Maroon 5, Oasis, Arctic Monkeys, Muse, Daft Punk, ABBA, Michael Jackson, Madonna, Elvis Presley|Elvis, Elton John, Freddie Mercury, Prince, Bob Marley, Frank Sinatra, Amy Winehouse, Eminem, Drake, Kendrick Lamar, Travis Scott, Snoop Dogg, Tupac|2Pac, Post Malone, Bad Bunny, J Balvin, Maluma, Daddy Yankee, Karol G, Rosalía, Feid, Peso Pluma"
      }
    },

    canzoni_italiane_famose: {
      inheritFrom: ["canzoni_sanremo_celebri"],
      add: {
        10: "Nel blu dipinto di blu|Volare, 50 Special|Cinquanta Special, La Noia|Noia, Tuta Gold, Sinceramente, Bellissima, Italodisco, Sesso e Samba, Brividi, Zitti e Buoni, Soldi, Fai Rumore, Due Vite, Cenere, Supereroi, Ovunque Sarai, Chiamami per Nome, Musica Leggerissima, Balorda Nostalgia, Battito, Cuoricini, La Cura|Cura, Il Cielo in una Stanza, Rimmel, Generale, Caruso, Sally, Vita Spericolata, Certe Notti, Albachiara, Azzurro, L'Italiano, Felicità, Sarà perché ti amo, La Canzone del Sole, O Sole Mio, Gloria, Sapore di Sale, Hanno Ucciso l'Uomo Ragno"
      }
    },

    piatti_tipici_italiani: {
      inheritFrom: ["primi_piatti_italiani", "piatti_regionali_rari_italia"]
    },

    musei_famosi: {
      inheritFrom: ["musei_italia_arte"]
    },

    personaggi_videogiochi: {
      inheritFrom: ["boss_nemici_videogiochi"]
    },

    animali_marini: {
      inheritFrom: ["pesci_crostacei_cucina"]
    },

    marche_tecnologia: {
      inheritFrom: [{ id: "case_sviluppo_videogiochi", maxTier: 30 }]
    },

    case_sviluppo_videogiochi: {
      add: {
        10: "Rockstar Games|Rockstar, Electronic Arts|EA, Epic Games|Epic, CD Projekt Red|CD Projekt|CDPR, Riot Games|Riot, 2K|2K Games|Take-Two, PlayStation Studios|PlayStation|Sony, Xbox Game Studios|Xbox|Microsoft, FromSoftware|From Software, Bethesda, Supercell, Mojang, Sega, Konami, Bandai Namco|Bandai|Namco, Blizzard, Activision, Ubisoft, Capcom, Square Enix, Valve, Nintendo, Bungie, Naughty Dog, Insomniac, Santa Monica Studio, Guerrilla Games, Remedy, Larian Studios|Larian, Kojima Productions, Atlus, Arc System Works, Gearbox, BioWare, Obsidian, Respawn, Treyarch, Infinity Ward, Sledgehammer, Polyphony Digital, Game Freak, HAL Laboratory, Intelligent Systems, Monolith Soft, Rare, Rovio, King, Gameloft, Zynga, Niantic, MiHoYo|HoYoverse, Tencent, NetEase, Krafton, Behaviour Interactive, Team Cherry, Supergiant Games, ConcernedApe, Re-Logic, Innersloth, Mediatonic, Psyonix, Iron Gate, Pocketpair, Arrowhead, Devolver Digital, Annapurna Interactive, Paradox Interactive, Creative Assembly, Firaxis, Bohemia Interactive, SCS Software, Crytek, Techland, Bloober Team, Milestone"
      }
    },

    case_editrici_libri: {
      add: {
        10: "Sergio Bonelli Editore|Sergio Bonelli|Bonelli, Star Comics, J-Pop|JPop, Planet Manga, Panini|Panini Comics, Marvel Comics|Marvel, DC Comics|DC, Mondadori, Feltrinelli, Einaudi, Rizzoli, Adelphi, Bompiani, Garzanti, Giunti, Zanichelli, Salani, Hoepli, Laterza, Longanesi, Guanda, Sellerio, Marsilio, Newton Compton, Sperling & Kupfer, Piemme, Nord, Fazi, Neri Pozza, Iperborea, Minimum Fax, Sur, Bao Publishing|BAO, Coconino Press, Edizioni BD, Shockdom, Tunué, SaldaPress, Dynit, Goen, Magic Press, Rizzoli Lizard, De Agostini, UTET, Il Mulino, Carocci, Bollati Boringhieri, Raffaello Cortina, FrancoAngeli, Erickson, Loescher, Pearson, Penguin, HarperCollins, Scholastic, Shueisha, Kodansha, Shogakukan"
      }
    },

    frutti: {
      add: {
        10: "Oliva, Dragon Fruit|Pitaya, Maracuja|Frutto della Passione, Litchi|Lychee, Guava, Cedro, Bergamotto, Chinotto, Pomelo, Kumquat, Cachi|Kaki, Cocomero|Anguria, Susina|Prugna, Amarena, Fico d'India, Ribes, Uva Spina, Noce, Nocciola, Mandorla, Pistacchio, Castagna, Arachide, Pinolo, Dattero, Pomodoro"
      }
    },

    verdure_ortaggi: {
      add: {
        10: "Tartufo, Capperi, Prezzemolo, Basilico, Zenzero, Friarielli, Cime di Rapa, Valeriana|Songino, Catalogna, Bietola|Biete, Cavoletti di Bruxelles, Cavolo Nero, Patata Dolce|Batata, Edamame, Topinambur, Scalogno, Porro, Fungo|Funghi, Olive"
      }
    },

    ingredienti_pizza: {
      add: {
        10: "Prosciutto, Salame, Grana|Grana Padano, Provola, Brie, Emmental, Asiago, Gamberi|Gamberetti, Vongole, Cozze, Calamari, Frutti di Mare, Salmone, Panna, Zucca, Pomodorini|Pachino, Kebab, Pollo, Mozzarella di Bufala|Bufala, Burrata, Stracciatella, Scamorza, Ricotta, Pecorino, Gorgonzola, Fontina, Taleggio, Bresaola, Speck, Pancetta, Guanciale, Mortadella, Pistacchio, Nduja, Salsiccia, Wurstel, Patatine, Patate, Funghi, Carciofi, Olive, Capperi, Acciughe|Alici, Tonno, Cipolla, Peperoni, Melanzane, Zucchine, Rucola, Friarielli, Spinaci, Mais, Uovo|Uova, Ananas, Nutella, Pesto, Tartufo, Peperoncino, Radicchio, Noci, Miele, Fichi"
      }
    },

    dolci_italiani: {
      add: {
        10: "Torta Margherita, Torta di Mele, Torta al Cioccolato, Torta Mimosa, Torta Paradiso, Ciambellone, Bombolone|Krapfen, Graffa, Savoiardi, Pavesini, Pan di Spagna, Baci Perugina, Brutti ma Buoni, Lingue di Gatto, Paste di Mandorla, Marzapane, Semifreddo, Tartufo|Tartufo di Pizzo, Budino, Crema Catalana, Biscotti, Crostata, Cornetto|Brioche, Plumcake, Muffin, Cheesecake, Brownie, Waffle, Crêpes|Crepes, Pancake, Nutella"
      }
    },

    primi_piatti_italiani: {
      add: {
        10: "Pasta al Ragù|Ragù, Pasta al Pesto|Pesto|Trofie al Pesto, Risotto, Orecchiette alle Cime di Rapa|Orecchiette|Cime di Rapa, Penne all'Arrabbiata|Arrabbiata, Pasta alla Norma|Norma, Spaghetti alle Vongole|Vongole, Spaghetti allo Scoglio|Scoglio, Pasta alla Puttanesca|Puttanesca, Ribollita, Pappa al Pomodoro, Pizzoccheri, Pasta e Fagioli, Minestrone, Cannelloni, Tortellini, Ravioli, Gnocchi, Lasagna|Lasagne, Cacio e Pepe, Gricia, Amatriciana, Carbonara"
      }
    },

    cose_al_mare_spiaggia: {
      add: {
        10: "Bikini, Occhiali|Occhiali da Sole, Crema|Crema Solare, Doposole, Borsa|Borsa Mare, Borsa Frigo|Frigo, Acqua, Borraccia, Mare, Onde, Sabbia, Sassi, Scogli, Alghe, Pesci, Medusa, Granchio, Gabbiano, Stella Marina, Conchiglia, Palla|Pallone, Racchette|Racchettoni, Frisbee, Carte, UNO, Surf|Tavola da Surf, SUP, Gommone, Moto d'Acqua, Barca, Pedalò, Canoa, Boetta|Boa, Torretta, Bagnino, Cabina, Doccia, Chiosco, Bar, Gelato, Libro, Settimana Enigmistica, Cuffie, Cassa, Telefono, Powerbank, Ventaglio, Tenda, Occhialini, Cuffia, Maschera, Boccaglio, Pinne, Braccioli, Ciambella, Materassino, Salvagente, Ombrellone, Sdraio, Lettino, Telo Mare|Asciugamano, Ciabatte|Infradito, Cappello|Cappellino, Paletta, Secchiello, Rastrello, Formine, Castello di Sabbia"
      }
    },

    mezzi_trasporto: {
      add: {
        10: "Mountain Bike, Bici Elettrica|eBike|e-Bike, Skateboard|Skate, Pullman, Corriera, Italo, Frecciarossa, Uber, TIR, Van, Furgone, Cavallo, Ascensore, Scala Mobile, Tapis Roulant, Shuttle|Space Shuttle, Nave da Crociera, Motoscafo, Zattera, Sommergibile|Sottomarino, Moto d'Acqua, Catamarano, Pedalò, Hovercraft, Segway, Monopattino, Pattini, Vespa, Scooter, Motorino, Quad, Apecar|Ape, Carrozza, Slitta, Funivia, Seggiovia, Funicolare, Cabinovia, Jet, Idrovolante, Aliante, Deltaplano, Parapendio, Mongolfiera, Dirigibile, Traghetto, Aliscafo, Yacht, Gommone, Canoa, Kayak, Gondola, Camper, Roulotte, Trattore, Ruspa, Ambulanza, Autopompa"
      }
    },

    sculture_statue_celebri: {
      add: {
        10: "Venere di Milo|Venere, David di Michelangelo|David, Pietà di Michelangelo|Pietà, Mosè di Michelangelo|Mosè, Il Pensatore|Pensatore, Sfinge di Giza|Sfinge, Nike di Samotracia|Nike"
      }
    },

    leggi_teorie_scientifiche: {
      add: {
        10: "Entropia|Secondo Principio della Termodinamica, Paradosso del Gatto di Schrödinger|Gatto di Schrödinger|Schrödinger|Schrodinger, Leggi di Mendel|Mendel, Legge di Lavoisier|Lavoisier|Conservazione della Massa, Legge di Ohm|Ohm, Teoria della Relatività|Relatività, Legge di Gravità|Gravità|Gravitazione Universale, Principio di Archimede|Archimede, Teorema di Pitagora|Pitagora, Effetto Doppler|Doppler, Effetto Farfalla|Farfalla, Teoria del Caos|Caos, Legge di Murphy|Murphy, Teoria delle Stringhe|Stringhe, Principio di Indeterminazione|Heisenberg, Leggi di Keplero|Keplero, Equazioni di Maxwell|Maxwell, Legge di Faraday|Faraday, Legge di Boyle|Boyle"
      }
    },

    proverbi_modi_di_dire: {
      add: {
        10: "Acqua in bocca, In bocca al lupo, Rompere il ghiaccio, Cadere dalle nuvole, Avere le mani in pasta, Gettare la spugna, Tagliare la corda, Essere al settimo cielo, Prendere due piccioni con una fava, Non avere peli sulla lingua, Fare orecchie da mercante, Essere in alto mare, Mettere il dito nella piaga, Chiudere un occhio, Fare di tutta l'erba un fascio, Volere è potere, L'abito non fa il monaco, Tra i due litiganti il terzo gode, Chi trova un amico trova un tesoro, Non è tutto oro quel che luccica, Il lupo perde il pelo ma non il vizio, Meglio un uovo oggi che una gallina domani, Aiutati che Dio t'aiuta, Chi semina vento raccoglie tempesta, La notte porta consiglio, Paese che vai usanza che trovi, Ride bene chi ride ultimo, Chi la dura la vince"
      }
    },

    battaglie_guerre_storia: {
      add: {
        10: "Bombardamento di Hiroshima|Hiroshima, Bombardamento di Nagasaki|Nagasaki, Sbarco in Normandia|Normandia|D-Day, Pearl Harbor, Battaglia di Stalingrado|Stalingrado, Battaglia di Waterloo|Waterloo, Battaglia delle Termopili|Termopili, Guerra di Troia|Troia, Guerra del Vietnam|Vietnam, Guerra Civile Americana|Guerra Civile"
      }
    }
  });
})();
