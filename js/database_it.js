/* ==========================================================================
   ASTROLION — Database Italiano Pre-Compilato di Categorie & Rarità Cosmica
   52 Categorie Aperte · Migliaia di risposte valide, sinonimi/alias e 6 tier:
   10: Polvere Cosmica | 15: Troppo Furbo | 30: Meteora
   60: Cometa Rara     | 85: Nebulosa Oscura | 100: UNO SU UN QUASAR!
   ========================================================================== */
(function () {
  "use strict";

  const RAW_CATEGORIES = [
    // ==================== SETTORE 1: SPAZIO, SCIENZA & TECNOLOGIA ====================
    {
      id: "sistema_solare",
      pack: "space_sci",
      prompt: "Nomina un pianeta, pianeta nano o luna del Sistema Solare",
      tiers: {
        10: "Terra, Marte|Pianeta Rosso, Giove, Saturno, Venere, Luna, Mercurio, Nettuno",
        15: "Plutone, Urano",
        30: "Europa, Titano, Ganimede, Io, Callisto, Cerere",
        60: "Encelado, Fobos|Phobos, Deimos, Tritone, Caronte, Eris, Miranda",
        85: "Mimas, Giapeto, Oberon, Titania, Rea, Dione, Teti, Haumea, Makemake, Ariel, Umbriel",
        100: "Sedna, Iperione, Amaltea, Nereide, Proteo, Quaoar, Gonggong, Febe, Imalia, Calipso, Telesto, Dafni"
      }
    },
    {
      id: "costellazioni",
      pack: "space_sci",
      prompt: "Nomina una costellazione riconosciuta nel cielo",
      tiers: {
        10: "Orione, Orsa Maggiore|Grande Carro, Orsa Minore|Piccolo Carro, Leone, Scorpione, Toro, Gemelli, Sagittario, Acquario, Pesci, Ariete, Vergine, Bilancia, Cancro, Capricorno",
        15: "Cassiopea, Croce del Sud, Andromeda, Pegaso",
        30: "Cigno, Lira, Aquila, Centauro, Drago, Perseo, Ercole, Cane Maggiore, Fenice",
        60: "Cefeo, Auriga, Boote, Idra, Balena, Cane Minore, Corona Boreale, Ofiuco|Serpentario, Unicorno, Delfino",
        85: "Lucertola, Giraffa, Lince, Volpetta, Scudo, Freccia, Lepre, Colomba, Corvo, Cratere, Bussola, Vela, Poppa, Carena",
        100: "Microscopio, Telescopio, Orologio, Bulino, Cavalletto del Pittore, Macchina Pneumatica, Ottante, Mensa, Camaleonte, Tucano, Pesce Volante, Reticolo, Fornace"
      }
    },
    {
      id: "elementi_chimici",
      pack: "space_sci",
      prompt: "Nomina un elemento chimico della tavola periodica",
      tiers: {
        10: "Ossigeno, Idrogeno, Carbonio, Ferro, Oro, Argento, Rame, Azoto, Calcio, Sodio, Cloro, Alluminio, Piombo, Zinco",
        15: "Elio, Uranio, Plutonio, Mercurio, Krypton|Cripton, Titanio, Neon",
        30: "Litio, Silicio, Magnesio, Potassio, Fosforo, Zolfo, Nichel, Stagno, Platino, Cobalto, Fluoro, Iodio, Argon, Bromo, Cromo, Manganese, Tungsteno",
        60: "Cesio, Bario, Stronzio, Arsenico, Selenio, Cadmio, Antimonio, Bismuto, Radon, Xenon|Xeno, Palladio, Rodio, Iridio, Osmio, Berillio, Boro, Gallio, Germanio, Molibdeno, Vanadio",
        85: "Rubidio, Indio, Tellurio, Afnio, Tantalio, Renio, Tallio, Polonio, Astato, Francio, Radio, Attinio, Torio, Americio, Neodimio, Europio, Gadolinio, Scandio, Ittrio, Zirconio, Niobio",
        100: "Oganesson, Tennesso, Moscovio, Livermorio, Nihonio, Flerovio, Copernicio, Roentgenio, Darmstadtio, Meitnerio, Hassium|Assio, Bohrio, Seaborgio, Rutherfordio, Praseodimio, Disprosio, Itterbio, Lutezio, Tulio, Olmio, Erbio, Terbio, Samario, Promezio"
      }
    },
    {
      id: "stelle_famose",
      pack: "space_sci",
      prompt: "Nomina una stella reale conosciuta dagli astronomi",
      tiers: {
        10: "Sole, Stella Polare|Polaris, Sirio",
        15: "Proxima Centauri, Alfa Centauri|Alpha Centauri, Betelgeuse",
        30: "Vega, Rigel, Antares, Aldebaran, Altair, Arturo, Capella",
        60: "Canopo, Spica, Pollux|Polluce, Castore, Deneb, Fomalhaut, Bellatrix, Procione",
        85: "Regolo, Achernar, Mimosa, Hadar, Acrux, Alnilam, Alnitak, Mintaka, Mira, Algol, Stella di Barnard",
        100: "UY Scuti, VY Canis Majoris, Stephenson 2-18, Alcor, Mizar, Denebola, Albireo, Rasalhague, Zubenelgenubi, Wolf 359, Tau Ceti, Epsilon Eridani"
      }
    },
    {
      id: "organi_corpo",
      pack: "space_sci",
      prompt: "Nomina un organo o ghiandola del corpo umano",
      tiers: {
        10: "Cuore, Cervello, Polmone|Polmoni, Stomaco, Fegato, Rene|Reni, Intestino, Pelle|Cute",
        15: "Appendice, Milza, Pancreas, Vescica",
        30: "Esofago, Trachea, Laringe, Faringe, Tiroide, Occhio, Lingua, Orecchio, Utero, Ovaie|Ovaio, Prostata, Cistifellea|Colecisti",
        60: "Ipofisi|Ghiandola Pituitaria, Ipotalamo, Cervelletto, Duodeno, Colon, Timo, Surrene|Ghiandole Surrenali, Cornea, Diaframma, Placenta",
        85: "Epifisi|Ghiandola Pineale, Paratiroidi, Epiglottide, Amigdala, Ippocampo, Pericardio, Pleura, Uretere, Midollo Allungato",
        100: "Isole di Langerhans, Glomo Carotideo, Ghiandola di Bartolini, Ghiandola di Cowper, Corpo Calloso, Mesentere, Organo del Corti"
      }
    },
    {
      id: "dinosauri",
      pack: "space_sci",
      prompt: "Nomina un dinosauro o rettile preistorico famoso",
      tiers: {
        10: "Tirannosauro|T-Rex|Tyrannosaurus Rex, Velociraptor, Triceratopo, Brontosauro, Brachiosauro, Stegosauro",
        15: "Pterodattilo, Spinosauro, Diplodoco, Allosauro",
        30: "Anchilosauro, Iguanodonte, Carnotauro, Parasaurolofo, Gallimimo, Mosasauro, Plesiosauro, Archeoptèrige|Archaeopteryx",
        60: "Giganotosauro, Pachycephalosauro|Pachicefalosauro, Dilofosauro, Compsognato, Oviraptor, Deinonico, Baryonyx, Argentinosauro, Quetzalcoatlo",
        85: "Terizinosauro|Therizinosaurus, Utahraptor, Styracosauro, Corythosauro, Maiasaura, Kentrosauro, Ceratosauro, Microraptor, Carcharodontosauro",
        100: "Yi Qi, Amargasauro, Dreadnoughtus, Sauroposeidon, Sinosauropteryx, Epidexipteryx, Nigersauro, Irritator, Mononykus, Deinocheirus"
      }
    },
    {
      id: "linguaggi_programmazione",
      pack: "space_sci",
      prompt: "Nomina un linguaggio di programmazione",
      tiers: {
        10: "Python, Java, JavaScript|JS, C, C++, C#|C Sharp, PHP, HTML",
        15: "Assembly|Assembler, Binary, Scratch, Pascal",
        30: "TypeScript|TS, Go|Golang, Rust, Swift, Kotlin, Ruby, SQL, R, Dart, Lua, Bash",
        60: "Perl, Scala, Haskell, MATLAB, Cobol, Fortran, Objective-C, Elixir, GDScript, Visual Basic|VBA, Groovy",
        85: "Erlang, Clojure, F#|F Sharp, OCaml, Julia, Zig, Nim, Ada, Lisp|Common Lisp, Prolog, Solidity, Crystal, Delphi",
        100: "Brainfuck, Malbolge, Smalltalk, Forth, APL, Algol, Simula, Verilog, VHDL, Idris, Gleam, HolyC, Odin"
      }
    },
    {
      id: "missioni_spaziali",
      pack: "space_sci",
      prompt: "Nomina una missione, sonda, telescopio o programma spaziale reale",
      tiers: {
        10: "Apollo|Apollo 11, Hubble, Voyager|Voyager 1|Voyager 2, Sputnik|Sputnik 1, ISS|Stazione Spaziale Internazionale",
        15: "James Webb|JWST, Space Shuttle, Artemis, Curiosity",
        30: "Perseverance, Cassini|Cassini-Huygens, Galileo, Rosetta, New Horizons, Gemini, Mercury, Mir, Soyuz, Falcon 9, Starship",
        60: "Pioneer|Pioneer 10, Viking, Mariner, Juno, Parker Solar Probe, Kepler, Chandra, Pathfinder, Opportunity, Spirit, Skylab, Tiangong",
        85: "BepiColombo, Juice, Euclid, Gaia, Osiris-Rex, Hayabusa, Dart, Dawn, Messenger, Magellan|Magellano, Venera, Luna 2, Shenzhou, Chang'e",
        100: "Giotto, Ulysses, Akatsuki, BeppoSAX, Hipparcos, Spitzer, Compton, Genesis, Stardust, Deep Impact, Phobos-Grunt, Spektr-RG"
      }
    },
    {
      id: "scienziati_famosi",
      pack: "space_sci",
      prompt: "Nomina uno scienziato, fisico o inventore celebre nella storia",
      tiers: {
        10: "Albert Einstein|Einstein, Isaac Newton|Newton, Galileo Galilei|Galileo, Leonardo da Vinci|Leonardo, Nikola Tesla|Tesla, Marie Curie|Curie, Charles Darwin|Darwin, Thomas Edison|Edison",
        15: "Stephen Hawking|Hawking, Oppenheimer|Robert Oppenheimer, Archimede, Pitagora",
        30: "Guglielmo Marconi|Marconi, Enrico Fermi|Fermi, Alessandro Volta|Volta, Rita Levi-Montalcini|Levi-Montalcini, Alan Turing|Turing, Louis Pasteur|Pasteur, Alexander Fleming|Fleming, Copernico, Keplero",
        60: "Niels Bohr|Bohr, Max Planck|Planck, Werner Heisenberg|Heisenberg, Erwin Schrodinger|Schrodinger, Michael Faraday|Faraday, James Clerk Maxwell|Maxwell, Gregor Mendel|Mendel, Dmitrij Mendeleev|Mendeleev, Rosalind Franklin, Ada Lovelace",
        85: "Ettore Majorana|Majorana, Evangelista Torricelli|Torricelli, Luigi Galvani|Galvani, Amedeo Avogadro|Avogadro, Marcello Malpighi, Richard Feynman|Feynman, Paul Dirac|Dirac, Carl Friedrich Gauss|Gauss, Antoine Lavoisier, Lise Meitner",
        100: "Emmy Noether|Noether, Satyendra Nath Bose|Bose, Subrahmanyan Chandrasekhar|Chandrasekhar, Ignaz Semmelweis, Camillo Golgi|Golgi, Emilio Segre, Giulio Natta, Tullio Levi-Civita, Hedy Lamarr"
      }
    },
    {
      id: "unita_misura",
      pack: "space_sci",
      prompt: "Nomina un'unità di misura scientifica o fisica",
      tiers: {
        10: "Metro, Chilogrammo|Grammo, Secondo, Litro, Volt, Watt, Grado Celsius|Celsius, Chilometro",
        15: "Anno Luce, Parsec, Kelvin, Decibel",
        30: "Ampere, Ohm, Joule, Newton, Pascal, Hertz, Bar, Caloria, Nodo, Miglio, Pollice, Libbra",
        60: "Coulomb, Farad, Tesla, Weber, Henry, Candela, Mole, Lumen, Lux, Elettronvolt, Atmosfera, Cavallo Vapore, Angstrom",
        85: "Sievert, Becquerel, Gray, Curìe|Curie, Radian|Radiante, Steradiante, Poise, Gauss, Erg, Dina, Unità Astronomica",
        100: "Sverdrup, Barn, Shake, Janskij|Jansky, Katal, Lambert, Stilb, Gal, Torr, Debye, Darcy, Planck"
      }
    },

    // ==================== SETTORE 2: GEOGRAFIA, NATURA & ANIMALI ====================
    {
      id: "stati_mondo",
      pack: "geo_nat",
      prompt: "Nomina uno Stato sovrano del mondo",
      tiers: {
        10: "Italia, Francia, Germania, Spagna, Stati Uniti|USA|America, Regno Unito|Inghilterra, Giappone, Cina, Brasile, Russia, Canada, Australia, Messico, Argentina, India, Egitto, Grecia, Portogallo, Svizzera",
        15: "Città del Vaticano|Vaticano, San Marino, Lussemburgo, Madagascar, Islanda, Monaco|Principato di Monaco",
        30: "Svezia, Norvegia, Finlandia, Danimarca, Polonia, Olanda|Paesi Bassi, Belgio, Austria, Irlanda, Croazia, Turchia, Marocco, Sudafrica, Corea del Sud, Thailandia, Vietnam, Indonesia, Perù, Cile, Colombia, Cuba, Nuova Zelanda",
        60: "Estonia, Lettonia, Lituania, Slovenia, Slovacchia, Ungheria, Romania, Bulgaria, Serbia, Albania, Montenegro, Cipro, Malta, Giordania, Oman, Qatar, Kenya, Nigeria, Etiopia, Senegal, Uruguay, Bolivia, Ecuador, Panama, Costa Rica, Mongolia, Nepal",
        85: "Liechtenstein, Andorra, Moldavia, Macedonia del Nord, Georgia, Armenia, Azerbaigian, Kazakistan, Uzbekistan, Bhutan, Laos, Cambogia, Brunei, Timor Est, Botswana, Namibia, Ruanda, Ghana, Belize, Suriname, Guyana, Fiji|Figi, Samoa",
        100: "Kiribati, Tuvalu, Nauru, Palau, Vanuatu, Isole Marshall, Micronesia, Tonga, Comore, Sao Tome e Principe, Capo Verde, Lesotho, Eswatini|Swaziland, Gibuti, Eritrea, Kirghizistan, Tagikistan, Turkmenistan, Dominica, Saint Kitts e Nevis, Saint Vincent e Grenadine"
      }
    },
    {
      id: "capitali_europee",
      pack: "geo_nat",
      prompt: "Nomina una capitale europea",
      tiers: {
        10: "Roma, Parigi, Londra, Berlino, Madrid, Lisbona, Vienna, Atene, Amsterdam, Bruxelles, Dublino, Berna",
        15: "Città del Vaticano, San Marino, Monaco, Reykjavik",
        30: "Stoccolma, Oslo, Helsinki, Copenaghen, Varsavia, Praga, Budapest, Bucarest, Sofia, Belgrado, Zagabria, Kiev|Kyiv, Mosca, Ankara",
        60: " Lubiana, Bratislava, Tirana, Sarajevo, Tallinn, Riga, Vilnius, La Valletta|Valletta, Nicosia, Lussemburgo, Minsk",
        85: "Podgorica, Skopje, Chisinau, Andorra la Vella, Pristina, Tbilisi, Erevan|Yerevan, Baku",
        100: "Vaduz, Tórshavn, Mariehamn, Douglas, Saint Helier, Gibilterra"
      }
    },
    {
      id: "regioni_italia",
      pack: "geo_nat",
      prompt: "Nomina una delle 20 regioni d'Italia",
      tiers: {
        10: "Lombardia, Lazio, Sicilia, Toscana, Veneto, Campania, Piemonte, Emilia-Romagna|Emilia Romagna, Puglia, Sardegna",
        15: "Molise, Valle d'Aosta|Val d'Aosta",
        30: "Liguria, Calabria, Abruzzo, Umbria, Marche, Trentino-Alto Adige|Trentino",
        60: "Friuli-Venezia Giulia|Friuli, Basilicata|Lucania",
        85: "",
        100: ""
      }
    },
    {
      id: "capoluoghi_italia",
      pack: "geo_nat",
      prompt: "Nomina una città capoluogo di provincia in Italia",
      tiers: {
        10: "Roma, Milano, Napoli, Torino, Palermo, Genova, Bologna, Firenze, Venezia, Bari, Verona, Catania, Cagliari",
        15: "Aosta, Campobasso, L'Aquila, Potenza, Catanzaro",
        30: "Trieste, Trento, Bolzano, Perugia, Ancona, Parma, Modena, Reggio Emilia, Ravenna, Rimini, Pisa, Siena, Lucca, Livorno, Padova, Vicenza, Treviso, Brescia, Bergamo, Como, Pavia, Monza, Salerno, Lecce, Taranto, Messina, Siracusa, Sassari",
        60: "Udine, Pordenone, Gorizia, Belluno, Rovigo, Mantova, Cremona, Lodi, Sondrio, Varese, Lecco, Novara, Asti, Alessandria, Cuneo, Vercelli, Biella, Imperia, Savona, La Spezia, Piacenza, Ferrara, Forlì, Cesena, Arezzo, Grosseto, Prato, Pistoia, Massa, Terni, Pesaro, Macerata, Ascoli Piceno, Viterbo, Rieti, Latina, Frosinone, Caserta, Benevento, Avellino, Foggia, Brindisi, Matera, Cosenza, Reggio Calabria, Trapani, Agrigento, Ragusa, Nuoro, Oristano",
        85: "Verbania, Fermo, Isernia, Chieti, Pescara, Teramo, Crotone, Vibo Valentia, Caltanissetta, Enna, Barletta, Andria, Trani",
        100: "Carbonia, Lanusei, Urbino"
      }
    },
    {
      id: "fiumi_mondo",
      pack: "geo_nat",
      prompt: "Nomina un fiume d'Italia o del mondo",
      tiers: {
        10: "Po, Tevere, Arno, Nilo, Rio delle Amazzoni|Amazzoni, Mississippi, Danubio, Tamigi, Senna, Reno",
        15: "Rubicone, Giordano, Gange, Tigri, Eufrate",
        30: "Adige, Piave, Ticino, Adda, Tanaro, Volturno, Volga, Loira, Rodano, Ebro, Tago, Elba, Oder, Congo, Niger, Zambesi, Mekong, Fiume Giallo, Fiume Azzurro|Yangtze",
        60: "Oglio, Mincio, Brenta, Tagliamento, Isonzo, Reno Bolognese, Ombrone, Garigliano, Ofanto, Simeto, Tirso, Guadalquivir, Duero|Douro, Vistola, Dnepr, Don, Ural, Orinoco, Parana, Colorado, Yukon, Indo, Brahmaputra",
        85: "Dora Baltea, Sesia, Lambro, Serio, Brembo, Secchia, Panaro, Metauro, Tronto, Pescara, Bradano, Crati, Neto, Flumendosa, Coghinas, Garonna, Mosa, Moldava, Sava, Drava, Lena, Ob, Enisej, Amur, Irrawaddy, Limpopo, Okavango",
        100: "Bormida, Scrivia, Trebbia, Taro, Livenza, Bacchiglione, Chienti, Biferno, Fortore, Sele, Basento, Agri, Sinni, Platani, Belice, Pechora, Kolyma, Salween, Murray, Darling, Magdalena, Essequibo"
      }
    },
    {
      id: "isole_mondo",
      pack: "geo_nat",
      prompt: "Nomina un'isola o arcipelago del mondo",
      tiers: {
        10: "Sicilia, Sardegna, Capri, Ischia, Elba, Corsica, Creta, Ibiza, Maiorca, Cuba, Madagascar, Havaì|Hawaii, Groenlandia, Gran Bretagna, Irlanda",
        15: "Isola di Pasqua|Rapa Nui, Galapagos, Maldive, Bermuda, Atlantide",
        30: "Lampedusa, Pantelleria, Lipari, Stromboli, Vulcano, Procida, Murano, Burano, Malta, Cipro, Rodi, Santorini, Mykonos, Corfù, Tenerife, Lanzarote, Fuerteventura, Gran Canaria, Giamaica, Porto Rico, Bali, Giava, Sumatra, Borneo, Taiwan, Sri Lanka|Ceylon, Tasmania",
        60: "Giglio|Isola del Giglio, Ponza, Ventotene, Ustica, Favignana, Levanzo, Marettimo, Salina, Filicudi, Alicudi, Panarea, Maddalena|La Maddalena, Caprera, Asinara, San Pietro, Minorca, Formentera, Madeira, Azzorre, Svalbard, Fær Øer|Faroe, Zanzibar, Mauritius, Seychelles, Réunion, Phuket, Luzon, Mindanao, Hokkaido, Okinawa, Terranova",
        85: "Montecristo, Pianosa, Capraia, Gorgona, Giannutri, Palmarola, Linosa, Tremiti|Isole Tremiti, Sant'Antioco, Tavolara, Lussino, Krk|Veglia, Hvar|Lesina, Cefalonia, Zante, Naxos, Paros, Socotra, Comore, Kerguelen, Falkland|Malvine, Terra del Fuoco, Baffin, Ellesmere, Sulawesi, Timor, Nuova Caledonia, Tahiti",
        100: "Tristan da Cunha, Sant'Elena, Bouvet, Jan Mayen, Pitcairn, Norfolk, Isola di Natale, Nuova Zemlja, Wrangel, Sakhalin, Curili, Grande Comora, Aldabra, Chiloé, Robinson Crusoe, Gorgona Colombiana, Malpelo, Isola del Tino, Bergeggi"
      }
    },
    {
      id: "montagne_vulcani",
      pack: "geo_nat",
      prompt: "Nomina una montagna o un vulcano",
      tiers: {
        10: "Everest|Monte Everest, Monte Bianco, Vesuvio, Etna, K2, Cervino, Monte Fuji|Fuji, Kilimangiaro",
        15: "Olimpo|Monte Olimpo, Stromboli, Krakatoa, Yellowstone",
        30: "Monte Rosa, Gran Paradiso, Marmolada, Gran Sasso, Maiella, Monviso, Bernina, Ortles, Stelvio, Vulcano, Mont Saint-Helens, Mauna Loa, Mauna Kea, Aconcagua, Denali|McKinley, Elbrus",
        60: "Adamello, Tre Cime di Lavaredo, Tofane, Cristallo, Civetta, Sassolungo, Resegone, Grigna, Cimone, Amiata, Terminillo, Pollino, Aspromonte, Gennargentu, Limbara, Teide, Eyjafjallajokull, Hekla, Pinatubo, Tambora, Popocatepetl, Cotopaxi, Chimborazo, Annapurna, Nanga Parbat, Lhotse, Makalu",
        85: "Antelao, Pelmo, Catinaccio, Sella, Sciliar, Pizzo Badile, Disgrazia, Grignetta, Pisanino, Vettore, Velino, Sirente, Matese, Cervati, Sirino, Montiferru, Erebus, Ararat, Damavand, Kazbek, Kangchenjunga, Cho Oyu, Dhaulagiri, Manaslu, Shishapangma, Gasherbrum, Broad Peak, Fitz Roy",
        100: "Marsili, Empedocle, Ferdinandea, Rocciamelone, Argentera, Marguareis, Alpe di Succiso, Cusna, Nerone, Catria, Subasio, Epomeo, Vulture, Roccamonfina, Nevado Ojos del Salado, Huascaran, Illimani, Ruapehu, Nyiragongo, Ol Doinyo Lengai, Paricutin, Surtsey"
      }
    },
    {
      id: "mammiferi",
      pack: "geo_nat",
      prompt: "Nomina un mammifero",
      tiers: {
        10: "Cane, Gatto, Leone, Tigre, Elefante, Cavallo, Mucca|Vacca, Maiale, Pecora, Capra, Orso, Lupo, Volpe, Coniglio, Scimmia, Delfino, Balena, Giraffa, Zebra, Canguro",
        15: "Ornitorinco, Bradipo, Panda, Koala, Pipistrello, Uomo|Essere Umano",
        30: "Ghepardo, Leopardo, Giaguaro, Puma, Lince, Iena, Rinoceronte, Ippopotamo, Gorilla, Scimpanzé, Orango, Camello|Cammello, Dromedario, Lama, Alpaca, Cervo, Capriolo, Daino, Alce, Renna, Cinghiale, Scoiattolo, Riccio, Talpa, Castoro, Lontra, Foca, tricheco|Tricheco, Orca",
        60: "Tasso, Faina, Donnola, Ermellino, Furetto, Marmotta, Istrice, Ghiottone, Procione|Orsetto Lavatore, Suricato, Mangusta, Facocero, Antilope, Gazzella, Bisonte, Bufalo, Yak, Tapiro, Formichiere, Armadillo, Opossum, Wombat|Vombato, Diavolo della Tasmania, Echidna, Lemure, Gibbone, Babbuino, Mandrillo, Capodoglio, Beluga, Narvalo, Lamantino",
        85: "Pangolino, Okapi, Capibara, Cincillà, Mara, Ocelot, Serval, Caracal, Leopardo delle Nevi, Panda Rosso, Binturong, Fossa, Quokka, Wallaby, Petauro dello Zucchero, Dugongo, Oritteropo, Tarsio, Loris, Irace",
        100: "Aye-aye, Babirusa, Saiga, Gerenuk, Dik-dik, Numbat, Tenrec, Solenodonte, Desman, Crisocloride, Kinkajou|Cercoletto, Coati, Margay, Pallas|Gatto di Pallas, Vaquita, Indri, Sifaka, Bilby"
      }
    },
    {
      id: "uccelli",
      pack: "geo_nat",
      prompt: "Nomina una specie di uccello",
      tiers: {
        10: "Aquila, Piccione|Colombo, Passero, Gabbiano, Corvo, Gufo, Civetta, Pappagallo, Canarino, Rondine, Cigno, Anatra, Oca, Gallina|Pollo, Tacchino, Pavone, Struzzo, Pinguino, Fenicottero",
        15: "Dodo, Kiwi, Colibrì, Tucano, Pellicano",
        30: "Falco|Falco Pellegrino, Poiana, Barbagianni, Allocco, Merlo, Pettirosso, Usignolo, Cardellino, Gazza, Cornacchia, Ghiandaia, Picchio, Cuculo, Upupa, Martin Pescatore, Airone, Cicogna, Gru, Cormorano, Albatro, Fagiano, Quaglia, Pernice, Condor, Avvoltoio, Emù",
        60: "Gheppio, Sparviero, Astore, Nibbio, Assiolo, Cinciallegra, Fringuello, Verdone, Storno, Tordo, Capinera, Scricciolo, Ballerina Bianca, Gruccione, Rondone, Folaga, Germano Reale, Svasso, Pulcinella di Mare, Sula, Fregata, Ibis, Spatola, Marabù, Casuario, Nandù, Cacatua, Ara, Inseparabile, Cocorita",
        85: "Gipeto, Capovaccaio, Grifone, Falco Pescatore, Succiacapre, Torcicollo, Rigogolo, Codirosso, Saltimpalo, Beccafico, Regolo, Crociere, Ciuffolotto, Peppola, Beccaccia, Beccaccino, Pavoncella, Cavaliere d'Italia, Avocetta, Tarabuso, Piro Piro, Stercorario, Uria, Quetzal, Secretario|Sagittario, Kookaburra, Uccello Lira",
        100: "Kakapo, Shoebill|Becco a Scarpa, Hoatzin, Potù|otoo, Fratino, Pernice Bianca, Gallo Cedrone, Francolino, Occhione, Calandro, Spioncello, Cincita|Cincia dal Ciuffo, Picchio Muraiolo, Gracchio Alpino, Berta Maggiore, Uccello delle Tempeste, Kea, Takahe"
      }
    },
    {
      id: "animali_marini",
      pack: "geo_nat",
      prompt: "Nomina un pesce o creatura marina",
      tiers: {
        10: "Squalo|Squalo Bianco, Delfino, Balena, Polpo|Piovra, Medusa, Stella Marina, Granchio, Aragosta, Gambero, Tonno, Salmone, Pesce Pagliaccio, Tartaruga Marina, Cavalluccio Marino",
        15: "Pesce Palla, Krill, Narvalo, Pesce Blob, Axolotl",
        30: "Pesce Spada, Merluzzo, Orata, Branzino|Spigola, Sardina, Acciuga|Alice, Sgombro, Sogliola, Rombo, Razza, Manta, Murena, Anguilla, Seppia, Calamaro, Cozza, Vongola, Ostrica, Riccio di Mare, Corallo, Foca, Orca, Capodoglio, Squalo Martello, Squalo Tigre, Squalo Balena",
        60: "Cernia, Dentice, Ricciola, Sarago, Triglia, Scorfano, Gallinella, Rana Pescatrice|Coda di Rospo, Palamita, Lampuga, Barracuda, Pesce Volante, Pesce Luna, Pesce Chirurgo, Pesce Leone, Torpedine, Astice, Scampo, Canocchia|Cicala di Mare, Patella, Paguro, Anemone di Mare, Cetriolo di Mare|Oloturia, Beluga, Lamantino, Dugongo",
        85: "Celacanto, Nautilo|Nautilus, Pesce Abissale|Rana Pescatrice Abissale, Squalo Goblin, Squalo Groenlandese, Pesce Remo, Pesce Sega, Chimera, Lampreda, Gronco, Donzella, Bavosa, Ghiozzo, Sciarrano, Leccia, Aguglia, Pesce San Pietro, Nudibranco, Crinoide, Limulo, Calamaro Gigante, Vampiro degli Abissi",
        100: " Drago di Mare Foglia, Pesce Pipistrello dalle Labbra Rosse, Squalo Boccamagra, Squalo Frangiato, Pesce Vipera, Idiacanthus, Dumbo Octopus|Polpo Dumbo, Argonauta, Salpa, Sifonoforo|Caravella Portoghese, Glaucus Atlanticus, Verme Bobbit, Gambero Mantide"
      }
    },
    {
      id: "insetti_aracnidi",
      pack: "geo_nat",
      prompt: "Nomina un insetto o un aracnide",
      tiers: {
        10: "Ape, Vespa, Formica, Mosca, Zanzara, Farfalla, Coccinella, Ragno, Scorpione, Scarafaggio|Blatta, Grillo, Cavalletta",
        15: "Mantide Religiosa|Mantide, Vedova Nera, Tarantola, Lucciola",
        30: "Calabrone, Bombo, Libellula, Cicala, Falena, Bruco, Pulce, Pidocchio, Zecca, Termite, Maggiolino, Scarabeo, Cervo Volante, Cimice, Forbice|Forficula",
        60: " Insetto Stecco, Insetto Foglia, Scarabeo Ercole, Scarabeo Stercorario, Grillotalpa, Locusta, Tafano, Pappatacio, Efemera, Crisopa, Processionaria, Vanessa, Macaone, Acaro, Opilione, Ragno Violino, Ragno Saltatore",
        85: "Formica Panda, Vespa Smeraldo, Calabrone Asiatico, Scarabeo Golia, Cerambice, Tonchio, Punteruolo Rosso, Notonetta, Gerride|Insetto Pattinatore, Formicaleone, Pesciolino d'Argento, Solifugo, Amblypygi|Frusta Scorpione, Pseudoscorpione",
        100: "Membracide, Fulgora Laternaria, Bombiliide, Strepsittero, Embiidina, Grilloblatta, Zorattero, Ragno Pavone, Bagheera Kiplingi, Vespa Cinipide"
      }
    },
    {
      id: "frutti",
      pack: "geo_nat",
      prompt: "Nomina un frutto",
      tiers: {
        10: "Mela, Pera, Banana, Arancia, Fragola, Uva, Pesca, Limone, Ciliegia, Anguria|Cocomero, Melone, Ananas, Kiwi, Mandarino",
        15: "Pomodoro, Avocado, Cocco|Noce di Cocco, Frutto del Drago|Pitaya",
        30: "Albicocca, Prugna|Susina, Fico, Lampone, Mora, Mirtillo, Ribes, Melograno|Melagrana, Pompelmo, Clementina, Mango, Papaya, Maracuja|Frutto della Passione, Castagna, Noce, Nocciola, Mandorla, Pistacchio",
        60: "Kaki|Cachi, Nespola, Amarena, Visciola, Fico d'India, Cedro, Bergamotto, Lime, Litchi|Lychee, Guava, Dattero, Pinolo, Anacardo, Arachide, Noce Pecan, Carruba, Giuggiola, Corbezzolo, Sorba, Cotogna|Mela Cotogna",
        85: "Durian, Rambutan, Mangostano, Kumquat|Mandarino Cinese, Chinotto, Pomelo, Mano di Buddha, Alchechengi|Physalis, Gelso, Uva Spina, Azzeruola, Feijoa, Jackfruit|Giaca, Carambola|Frutto Stella, Tamarindo, Acai",
        100: "Jabuticaba, Cherimoya|Anona, Sapodilla, Salak|Frutto Serpente, Longan, Miracle Fruit|Frutto Miracoloso, Santol, Cupuacu, Camu Camu, Biribà, Kiwano, Lucuma, Pawpaw"
      }
    },
    {
      id: "fiori_piante",
      pack: "geo_nat",
      prompt: "Nomina un fiore o un albero",
      tiers: {
        10: "Rosa, Margherita, Girasole, Tulipano, Orchidea, Giglio, Violetta|Viola, Papavero, Pino, Quercia, Abete, Ulivo|Olivo, Palma",
        15: "Cactus, Bonsài|Bonsai, Stella Alpina, Fiore di Loto, Baobab, Sequoia",
        30: "Garofano, Geranio, Ciclamino, Lavanda, Gelsomino, Mimosa, Camelia, Ortensia, Iris, Narciso, Peonia, Ibisco, Magnolia, Betulla, Faggio, Castagno, Salice|Salice Piangente, Cipresso, Eucalipto, Acero, Platano, Tiglio, Larice",
        60: "Dalia, Crisantemo, Begonia, Petunia, Azalea, Rododendro, Glicine, Bouganville, Mughetto, Bucaneve, Anemone, Ranuncolo, Fiordaliso, Malva, Ginestra, Oleandro, Leccio, Sughera, Frassino, Olmo, Pioppo, Ontano, Carpino, Tasso, Ginepro, Cedro del Libano, Ginkgo Biloba, Jacaranda",
        85: "Rafflesia, Amorphophallus|Aro Titano, Passiflora, Strelitzia|Uccello del Paradiso, Fresia, Amarilli, Zinnia, Calendula, Verbena, Erica, Genziana, Nigritella, Cembro|Pino Cembro, Maggiociondolo, Sorbo degli Uccellatori, Corbezzolo, Carrubo, Tamerice, Mangrovia, Araucaria",
        100: "Welwitschia, Albero del Sangue di Drago, Protea Reale, Lisianthus, Alstroemeria, Plumeria|Frangipane, Nigella, Scabiosa, Fritillaria, Elleboro, Paulownia, Liquidambar, Metasequoia, Wollemia"
      }
    },
    {
      id: "razze_cani",
      pack: "geo_nat",
      prompt: "Nomina una razza di cane",
      tiers: {
        10: "Pastore Tedesco, Labrador|Labrador Retriever, Golden Retriever, Bulldog, Chihuahua, Bassotto, Barboncino|Barbone, Husky|Siberian Husky, Carlino|Pug, Dalmata, Beagle, Rottweiler, Boxer, Pitbull, Dobermann",
        15: "Shiba Inu|Shiba, Corgi|Welsh Corgi, Pomerania|Volpino di Pomerania, Mastino Napoletano",
        30: "Border Collie, Pastore Maremmano|Maremmano, Corso|Cane Corso, Alano, San Bernardo, Terranova, Cocker Spaniel, Setter Irlandese|Setter, Pointer, Bracco Italiano, Segugio, Levriero, Greyhound, Whippet, Jack Russell, Yorkshire|Yorkshire Terrier, Maltese, Pinscher, Schnauzer, Chow Chow, Akita|Akita Inu, Samoiedo, Alaskan Malamute",
        60: "Pastore Belga|Malinois, Pastore Australiano, Bovaro del Bernese, Bull Terrier, Staffordshire, Shar Pei, Pechinese, Shih Tzu, Bichon Frisé, Cavalier King, Basset Hound, Weimaraner, Vizsla|Bracco Ungherese, Breton|Epagneul Breton, Lagotto Romagnolo, Volpino Italiano, Spinone Italiano, Cirneco dell'Etna, Lupo Cecoslovacco, Rhodesian Ridgeback, Basenji",
        85: "Saluki, Borzoi, Levriero Afgano, Piccolo Levriero Italiano, Komondor, Kuvasz, Puli, Schipperke, Papillon, West Highland|Westie, Scottish Terrier, Airedale Terrier, Bedlington Terrier, Leonberger, Cane da Montagna dei Pirenei, Dogo Argentino, Fila Brasileiro, Tosa Inu, Eurasier",
        100: "Xoloitzcuintli|Cane Nudo Messicano, Lundehund Norvegese, Azawakh, Sloughi, Catalburun, Thai Ridgeback, Mudi, Kooikerhondje, Barbet, Otterhound, Pastore Bergamasco, Segugio Maremmano, Clumber Spaniel"
      }
    },

    // ==================== SETTORE 3: CULTURA POP, CINEMA, MUSICA & GAMING ====================
    {
      id: "videogiochi_famosi",
      pack: "pop_game",
      prompt: "Nomina un videogioco o una saga di videogiochi famosa",
      tiers: {
        10: "Minecraft, Fortnite, GTA|Grand Theft Auto, Super Mario|Mario, FIFA|EA Sports FC, Call of Duty|COD, Pokémon, Tetris, Pac-Man, The Sims, League of Legends|LoL, Roblox, Among Us",
        15: "Pong, Minesweeper|Campo Minato, Krillion, Flappy Bird",
        30: "The Legend of Zelda|Zelda, Sonic, Assassin's Creed, Red Dead Redemption, Elden Ring, Dark Souls, Skyrim|The Elder Scrolls, Fallout, God of War, The Last of Us, Uncharted, Halo, Counter-Strike|CSGO, Valorant, Overwatch, Apex Legends, Rocket League, Brawl Stars, Clash Royale, Clash of Clans, Resident Evil, Final Fantasy, Tomb Raider, Cyberpunk 2077, The Witcher",
        60: "Hollow Knight, Undertale, Cuphead, Terraria, Stardew Valley, Hades, Celeste, Baldur's Gate|Baldur's Gate 3, Portal, Half-Life, Team Fortress 2, Dota 2, World of Warcraft, Diablo, Starcraft, Doom, Quake, Metal Gear Solid, Silent Hill, Bioshock, Mass Effect, Monster Hunter, Persona, Kingdom Hearts, Crash Bandicoot, Spyro, Tekken, Street Fighter, Mortal Kombat, Gran Turismo, Content Warning, Lethal Company, PEAK",
        85: "Outer Wilds, Disco Elysium, Subnautica, Factorio, RimWorld, Dead Cells, Slay the Spire, Binding of Isaac, Balatro, Sekiro, Bloodborne, Armored Core, Chrono Trigger, EarthBound, Castlevania, Metroid, Xenoblade, Fire Emblem, Splatoon, Pikmin, Animal Crossing, Hitman, Dishonored, Prey, Deus Ex, Max Payne, Alan Wake, Control, Returnal",
        100: "Planescape Torment, Grim Fandango, Monkey Island, Myst, Okami, Shadow of the Colossus, Ico, Katamari Damacy, Papers Please, Return of the Obra Dinn, Baba Is You, Tunic, Rain World, Kenshi, Noita, Dwarf Fortress, Caves of Qud, Signalis, Inscryption, Crosscode"
      }
    },
    {
      id: "personaggi_videogiochi",
      pack: "pop_game",
      prompt: "Nomina un personaggio specifico dei videogiochi",
      tiers: {
        10: "Mario|Super Mario, Luigi, Pikachu, Sonic, Pac-Man, Steve, Lara Croft, Kratos, Link, Zelda",
        15: "Creeper, Sans, Waluigi, Herobrine",
        30: "Bowser, Peach|Principessa Peach, Yoshi, Donkey Kong, Wario, Toad, Charizard, Mewtwo, Tails, Knuckles, Shadow, Dottor Eggman|Robotnik, Master Chief, Geralt di Rivia|Geralt, Arthur Morgan, John Marston, CJ|Carl Johnson, Trevor, Ezio Auditore, Leon Kennedy, Jill Valentine, Cloud Strife, Sephiroth, Crash Bandicoot, Spyro, Ryu, Chun-Li, Scorpion, Sub-Zero",
        60: "Solid Snake, Big Boss, Nathan Drake, Ellie, Joel, Aloy, Jin Sakai, Dante, Vergil, Bayonetta, Doomguy|Doom Slayer, Gordon Freeman, GLaDOS, Chell, Tracer, Jinx, Yasuo, Teemo, Agent 47|Agente 47, Max Payne, Samus Aran, Kirby, Meta Knight, Fox McCloud, Sora, Roxas, Tifa, Aerith, 2B, Zagreus, Hornet",
        85: "Garrus Vakarian, Comandante Shepard, Handsome Jack, Claptrap, Vaas Montenegro, Andrew Ryan, Cortana, Arbiter, Solaire di Astora, Malenia, Ranni, Artorias, Kazuma Kiryu, Goro Majima, Phoenix Wright, Miles Edgeworth, Professor Layton, Guybrush Threepwood, Rayman, Globox, Banjo, Conker, PaRappa, Abe",
        100: "Kim Kitsuragi, Harrier Du Bois, Razputin Aquato, Manny Calavera, SHODAN, JC Denton, Nameless One, Kreia, HK-47, Vivi Orunitia, Kefka Palazzo, Lucas, Ness, Quote, Shovel Knight, Penitent One, Jacket, Peppino Spaghetti"
      }
    },
    {
      id: "film_disney_pixar",
      pack: "pop_game",
      prompt: "Nomina un film d'animazione Disney o Pixar",
      tiers: {
        10: "Il Re Leone|Re Leone, Frozen, Toy Story, Alla Ricerca di Nemo|Nemo, Cars, Biancaneve|Biancaneve e i Sette Nani, Cenerentola, Aladdin, La Sirenetta, La Bella e la Bestia, Monsters & Co, Up, Inside Out, Ratatouille",
        15: "Bambi, Dumbo, Pinocchio, WALL-E|Wall-E",
        30: "Mulan, Hercules, Tarzan, Rapunzel, Oceania|Moana, Encanto, Coco, Gli Incredibili, Ribelle|Brave, Alla Ricerca di Dory, Luca, Soul, Elemental, Zootropolis, Big Hero 6, Ralph Spaccatutto, Lilo & Stitch, Peter Pan, Il Libro della Giungla, La Carica dei 101, Gli Aristogatti, Robin Hood, La Bella Addormentata, Alice nel Paese delle Meraviglie",
        60: "Le Follie dell'Imperatore, Il Pianeta del Tesoro, Atlantis|Atlantis L'Impero Perduto, Koda Fratello Orso, Il Gobbo di Notre Dame, Pocahontas, La Principessa e il Ranocchio, Bolt, Raya e l'Ultimo Drago, Red|Turning Red, Onward, Il Viaggio di Arlo, A Bug's Life, La Spada nella Roccia, Lilli e il Vagabondo, Bianca e Bernie, Red e Toby, Fantasia",
        85: "Taron e la Pentola Magica, Basil l'Investigatopo, Oliver & Company, I Robinson|Una Famiglia Spaziale, Chicken Little, Mucche alla Riscossa, Dinosauri, Winnie the Pooh, Strange World, Wish, Elliot il Drago Invisibile, Frankweenie",
        100: "Saludos Amigos, I Tre Caballeros, Musica Maestro, Bongo e i Tre Avventurieri, Lo Scrigno delle Sette Perle, Le Avventure di Ichabod e Mr Toad, Pomi d'Ottone e Manici di Scopa, James e la Pesca Gigante, Valiant"
      }
    },
    {
      id: "supereroi",
      pack: "pop_game",
      prompt: "Nomina un supereroe dei fumetti Marvel o DC",
      tiers: {
        10: "Spider-Man|Uomo Ragno, Batman, Superman, Iron Man, Capitan America|Captain America, Thor, Hulk, Wonder Woman, Flash, Aquaman, Wolverine, Deadpool",
        15: "Robin, Groot, Rocket Raccoon, Ant-Man",
        30: "Vedova Nera|Black Widow, Occhio di Falco|Hawkeye, Pantera Nera|Black Panther, Doctor Strange, Scarlet Witch|Wanda, Visione, Star-Lord, Daredevil, Punisher, Lanterna Verde|Green Lantern, Freccia Verde|Green Arrow, Cyborg, Shazam, Supergirl, Batgirl, Nightwing, Catwoman, Professor X, Ciclope, Tempesta, Jean Grey",
        60: "Moon Knight, Shang-Chi, Ms. Marvel, Capitan Marvel, Falcon, Soldato d'Inverno|Winter Soldier, War Machine, Wasp, She-Hulk, Ghost Rider, Blade, Luke Cage, Jessica Jones, Iron Fist, Silver Surfer, Cosa|La Cosa, Torcia Umana, Mister Fantastic, Donna Invisibile, Bestia, Gambit, Rogue, Nightcrawler, Colosso, Martian Manhunter, Zatanna, Costantine|John Constantine, Blue Beetle, Hawkman, Black Canary",
        85: "Nova, Adam Warlock, Quicksilver, Namor, Sentry, Beta Ray Bill, Squirrel Girl, Cloak, Dagger, Psylocke, Havok, Banshee, Jubilee, Cable, Domino, Bishop, Booster Gold, Plastic Man, Doctor Fate, Etrigan, Swamp Thing, Animal Man, Red Tornado, Starfire, Raven, Beast Boy, Atom|Atomo, Rorschach",
        100: "Darkhawk, Speedball, Sleepwalker, Machine Man, Wonder Man, Tigra, Elsa Bloodstone, Doop, Fantomex, Longshot, Questione|The Question, Metamorpho, Deadman, Ragman, Creeper, Orion, Mister Miracle, Big Barda, Bwana Beast, Matter-Eater Lad"
      }
    },
    {
      id: "anime_manga",
      pack: "pop_game",
      prompt: "Nomina un anime o un manga",
      tiers: {
        10: "Dragon Ball|Dragon Ball Z, Naruto, One Piece, L'Attacco dei Giganti|Attack on Titan, Death Note, Demon Slayer, Pokémon, My Hero Academia, Jujutsu Kaisen, Detective Conan, Sailor Moon",
        15: "Heidi, Lupin III|Lupin, Doraemon, Capitan Tsubasa|Holly e Benji",
        30: "Bleach, Hunter x Hunter, Fullmetal Alchemist, Tokyo Ghoul, Chainsaw Man, Spy x Family, One Punch Man, Sword Art Online, Neon Genesis Evangelion|Evangelion, JoJo|Le Bizzarre Avventure di JoJo, Berserk, Yu-Gi-Oh, Inuyasha, Cavalieri dello Zodiaco|Saint Seiya, Ken il Guerriero, Lady Oscar, Mila e Shiro, Akira, La Città Incantata, Il Castello Errante di Howl",
        60: "Code Geass, Steins Gate, Cowboy Bebop, Trigun, Gurren Lagann, Kill la Kill, Mob Psycho 100, Vinland Saga, Black Clover, Fairy Tail, Seven Deadly Sins, Haikyuu, Blue Lock, Slam Dunk, Kuroko no Basket, GTO|Great Teacher Onizuka, Nana, Ranma 1/2, Lamù, Yu degli Spettri, Monster, Pluto, Frieren, Solo Leveling, Dandadan, Oshi no Ko, Violet Evergarden",
        85: "Serial Experiments Lain, Ergo Proxy, Psycho-Pass, Made in Abyss, Madoka Magica, Clannad, Your Lie in April, Toradora, Kaguya-sama, Gintama, Dorohedoro, Golden Kamuy, Baki, Kengan Ashura, Vagabond, Kingdom, 20th Century Boys, Claymore, Soul Eater, Fire Force, Noragami, Mushishi, Monogatari|Bakemonogatari, FLCL, Paranoia Agent, Redline",
        100: "Legend of the Galactic Heroes, Tatami Galaxy, Ping Pong the Animation, Kaiba, Mononoke, Texhnolyze, Haibane Renmei, Land of the Lustrous|Houseki no Kuni, Kaiji, Akagi, Ashita no Joe|Rocky Joe, Planetes, Odd Taxi, Sonny Boy, Ranking of Kings, Shouwa Genroku Rakugo Shinjuu"
      }
    },
    {
      id: "strumenti_musicali",
      pack: "pop_game",
      prompt: "Nomina uno strumento musicale",
      tiers: {
        10: "Pianoforte|Piano, Chitarra, Violino, Batteria, Flauto, Tromba, Sassofono|Sax, Basso, Arpa, Tamburo",
        15: "Triangolo, Ukulele, Kazoo, Maracas",
        30: "Violoncello, Contrabbasso, Viola, Clarinetto, Oboe, Fagotto, Trombone, Tuba, Corno|Corno Francese, Fisarmonica, Organo, Tastiera|Sintetizzatore, Mandolino, Banjo, Armonica a Bocca|Armonica, Xilofono, Tamburello, Congas, Bongo, Piatti, Gong",
        60: "Ottavino, Flauto di Pan, Flauto Dolce, Corno Inglese, Controfagotto, Flicorno, Eufonio, Clavicembalo,Liuto, Sitar, Balalaika, Bouzouki, Zampogna, Cornamusa, Ocarina, Vibrafono, Marimba, Timpani, Nacchere, Guiro, Djembe, Cajon, Didgeridoo, Kalimba, Theremin",
        85: "Ghironda, Arpa Celtica, Salterio, Cetra, Mandola, Charango, Shamisen, Koto, Erhu, Oud, Duduk, Bombarda, Cromorno, Viola da Gamba, Celesta, Glockenspiel, Hang|Handpan, Berimbau, Tabla, Bodhran, Launeddas",
        100: "Glassarmonica, Ondes Martenot, Nyckelharpa, Hardanger|Violino Hardanger, Gadulka, Morin Khuur, Guqin, Sheng, Shakuhachi, Cuica, Txalaparta, Scacciapensieri|Marranzano, Serpentone, Subcontrabbasso"
      }
    },
    {
      id: "cantanti_italiani",
      pack: "pop_game",
      prompt: "Nomina un cantante, rapper o gruppo musicale italiano",
      tiers: {
        10: "Vasco Rossi|Vasco, Ligabue, Laura Pausini, Eros Ramazzotti, Tiziano Ferro, Lucio Battisti, Adriano Celentano, Mina, Fabrizio De André|De André, Maneskin, Jovanotti, Marco Mengoni, Ultimo, Sfera Ebbasta, Lazza",
        15: "Domenico Modugno, Toto Cutugno, Al Bano, Gigi D'Alessio",
        30: "Lucio Dalla, Pino Daniele, Franco Battiato, Rino Gaetano, Francesco De Gregori, Antonello Venditti, Claudio Baglioni, Renato Zero, Gianni Morandi, Massimo Ranieri, Zucchero, Giorgia, Elisa, Annalisa, Elodie, Mahmood, Blanco, Cesare Cremonini, Max Pezzali|883, Pinguini Tattici Nucleari, Negramaro, Pooh, Ricchi e Poveri, Caparezza, Fabri Fibra, Marracash, Guè, Salmo, Geolier, Angelina Mango",
        60: "Ivano Fossati, Paolo Conte, Luigi Tenco, Gino Paoli, Bruno Lauzi, Mia Martini, Loredana Bertè, Patty Pravo, Ornella Vanoni, Caterina Caselli, Raffaella Carrà, Edoardo Bennato, Roberto Vecchioni, Francesco Guccini, Angelo Branduardi, Samuele Bersani, Daniele Silvestri, Max Gazzè, Carmen Consoli, Subsonica, Afterhours, Litfiba, Negrita, Le Vibrazioni, Modà, Thegiornalisti, Calcutta, Brunori Sas, Achille Lauro, Ghali, Tedua, Irama, Tananai, Rose Villain",
        85: "PFM|Premiata Forneria Marconi, Banco del Mutuo Soccorso, Area, Goblin, Le Orme, Matia Bazar, Stadio, Tiromancino, Baustelle, Verdena, Marlene Kuntz, Bluvertigo,CCCP, CSI, Modena City Ramblers, Bandabardò, Vinicio Capossela, Sergio Cammariere, Fiorella Mannoia, Nada, Alice, Giuni Russo, Mango, Alex Baroni, Ivan Graziani, Alberto Fortis, Lucio Corsi, Fulminacci, Venerus, Nayt, Rancore",
        100: "Iosonouncane, Piero Ciampi, Faust'O, Demetrio Stratos, Jacula, Museo Rosenbach, Osanna, Biglietto per l'Inferno, Massimo Volume, Giardini di Mirò, Zen Circus, Tre Allegri Ragazzi Morti, La Crus, Scisma, Cristina Donà, Giorgio Gaber, Enzo Jannacci, Fred Buscaglione"
      }
    },
    {
      id: "star_wars_lotr_hp",
      pack: "pop_game",
      prompt: "Nomina un personaggio di Star Wars, Harry Potter o Il Signore degli Anelli",
      tiers: {
        10: "Harry Potter, Hermione Granger|Hermione, Ron Weasley|Ron, Voldemort, Silente|Albus Silente, Darth Vader|Anakin Skywalker, Luke Skywalker, Yoda, Han Solo, Frodo|Frodo Baggins, Gandalf, Gollum|Smeagol, Aragorn, Legolas",
        15: "Dobby, Baby Yoda|Grogu, Jar Jar Binks, Sauron",
        30: "Severus Piton|Piton, Draco Malfoy, Hagrid, Sirius Black, Bellatrix Lestrange, Neville Paciock, Luna Lovegood, Obi-Wan Kenobi, Principessa Leila|Leia, Chewbecca|Chewbacca, R2-D2, C-3PO, Palpatine, Darth Maul, Boba Fett, Kylo Ren, Rey, Bilbo Baggins, Sam|Samvise Gamgee, Gimli, Boromir, Saruman, Arwen, Galadriel, Elrond",
        60: "Remus Lupin, Minerva McGranitt, Ginny Weasley, Fred Weasley, George Weasley, Cedric Diggory, Dolores Umbridge, Lucius Malfoy, Gellert Grindelwald, Newt Scamander, Qui-Gon Jinn, Mace Windu, Conte Dooku, Generale Grievous, Padmé Amidala, Lando Calrissian, Ahsoka Tano, Din Djarin|Mandaloriano, Cassian Andor, Jabba the Hutt, Merry, Pipino, Faramir, Eowyn, Theoden, Eomer, Re Stregone di Angmar, Balrog, Barbalbero, Thorin Scudodiquercia, Smaug",
        85: "Ninfadora Tonks, Mad-Eye Moody|Malocchio Moody, Kingsley Shacklebolt, Kreacher, Olivander, Gilderoy Allock, Rita Skeeter, Regulus Black, Grand'Ammiraglio Thrawn|Thrawn, Cal Kestis, Ezra Bridger, Kanan Jarrus, Cad Bane, Bo-Katan, Plo Koon, Kit Fisto, Ammiraglio Ackbar, Glorfindel, Tom Bombadil, Celeborn, Haldir, Denethor, Grima Vermilinguo, Radagast, Bard l'Arciere, Beorn, Ungoliant, Morgoth",
        100: "Faramir Took, Ghil-galad|Gil-galad, Feanor, Fingolfin, Turin Turambar, Luthien, Beren, Huan, Glorfindel di Gondolin, Elphias Doge, Aberforth Silente, Hepzibah Smith, Hondo Ohnaka, Glup Shitto, Max Rebo, Salacious Crumb, Wedge Antilles, Revan|Darth Revan, Nihilus|Darth Nihilus"
      }
    },
    {
      id: "giochi_tavolo_carte",
      pack: "pop_game",
      prompt: "Nomina un gioco da tavolo o un gioco di carte",
      tiers: {
        10: "Monopoly|Monopoli, Risiko, Scacchi, Dama, Uno, Briscola, Scopa, Poker, Blackjack, Cluedo, Forza 4, Indovina Chi, Battaglia Navale, Scarabeo|Scrabble",
        15: "Solitario, Tris, Gioco dell'Oca, Rubamazzetto",
        30: "Trivial Pursuit, Taboo, Pictionary, Jenga, Twister, Mercante in Fiera, Burraco, Scala 40, Tressette, Machiavelli, Ramino, Sette e Mezzo, Baccarat, Bridge, Backgammon, Domino, Mahjong, Catan|I Coloni di Catan, Ticket to Ride, Carcassonne, Dixit, Exploding Kittens, Lupus in Tabula|Werewolf",
        60: "7 Wonders, Azul, Pandemic, Splendor, Bang, Munchkin, Dobble, Jungle Speed, Codenames|Nome in Codice, Secret Hitler, Saboteur, Citadels, Puerto Rico, Agricola, Terraforming Mars, Wingspan, Gloomhaven, Scythe, Root, D&D|Dungeons & Dragons, Magic|Magic The Gathering, Yu-Gi-Oh, Lorcana, Peppa, Bestia, Cirulla, Marafone, Cucu",
        85: "Twilight Imperium, Brass Birmingham, Spirit Island, Ark Nova, Dune Imperium, Everdell, Viticulture, Concordia, Castles of Burgundy, Cascadia, Patchwork, Hive, Go, Shogi, Xiangqi, Mancala, Senet, Mulino, Tarocchi Piemontesi, Minchiate, Skat, Euchre, Cribbage, Hanabi, The Mind",
        100: "Campaign for North Africa, Food Chain Magnate, Diplomacy, Tak, Onitama,Santorini, Tigri ed Eufrate, El Grande, Hansa Teutonica, Crokinole, Carrom, Truco, Mus, Primiera, Calabresella, Madrasso"
      }
    },
    {
      id: "mitologia",
      pack: "pop_game",
      prompt: "Nomina una divinità o creatura mitologica",
      tiers: {
        10: "Zeus, Poseidone, Ade, Atena, Apollo, Afrodite, Ares, Ermes, Ercole|Eracle, Thor, Odino, Loki, Anubi, Ra, Drago, Unicorno, Sirena, Minotauro, Centauro, Fenice, Pegaso, Medusa",
        15: "Cupido, Kratos, Ciclope, Kraken",
        30: "Era|Giunone, Artemide|Diana, Efesto|Vulcano, Dioniso|Bacco, Demetra, Persefone, Crono, Urano, Gaia, Giove, Marte, Venere, Mercurio, Nettuno, Freya, Baldur, Fenrir, Valchiria, Osiride, Iside, Horus, Bastet, Thot, Sfinge, Idra, Cerbero, Chimera, Grifone, Arpia, Gorgone, Ninfa, Satiro",
        60: "Estia|Vesta, Ecate, Nemesi, Nike, Morfeo, Ipno, Tanato, Eros, Pan, Atlante, Prometeo, Achille, Ulisse, Perseo, Teseo, Heimdall, Tyr, Jormungandr|Serpente di Midgard, Sleipnir, Seth, Sobek, Sekhmet, Ptah, Quetzalcoatl, Shiva, Vishnu, Brahma, Ganesha, Gilgamesh, Ishtar, Marduk, Leviatano, Behemoth, Golem, Banshee, Leprecauno, Basilisco, Manticora, Viverna, Ippogrifo",
        85: "Asclepio, Ebe, Ilizia, Eris, Fobos, Deimos, Caronte, Moire|Parche, Erinni|Furie, Scilla, Cariddi, Echidna, Tifone, Ortro, Njord, Skadi, Mimir, Surtr, Ymir, Huginn, Muninn, Nephthys, Khepri, Khnum, Ammit, Tezcatlipoca, Tlaloc, Huitzilopochtli, Amaterasu, Susanoo, Tsukuyomi, Kitsune, Tengu, Kappa, Oni, Wendigo, Chupacabra, Selkie, Kelpie, Garuda, Naga",
        100: "Abraxas, Giano, Quirino, Pomona, Vertumno, Ratatoskr, Nidhogg, Audhumla, Kvasir, Ereshkigal, Enkidu, Pazuzu, Lamassu, Humbaba, Simurgh, Anzu, Baku, Tanuki,Tsukumogami, Thunderbird, Bunyip, Yara-ma-yha-who, Lou Carcolh, Tarasca"
      }
    },
    {
      id: "registi_cinema",
      pack: "pop_game",
      prompt: "Nomina un regista cinematografico famoso",
      tiers: {
        10: "Steven Spielberg|Spielberg, Christopher Nolan|Nolan, Quentin Tarantino|Tarantino, Martin Scorsese|Scorsese, James Cameron|Cameron, Stanley Kubrick|Kubrick, Alfred Hitchcock|Hitchcock, Tim Burton|Burton, Paolo Sorrentino|Sorrentino, Sergio Leone",
        15: "Walt Disney, George Lucas, Michael Bay",
        30: "Francis Ford Coppola|Coppola, Ridley Scott, Denis Villeneuve, David Fincher, Peter Jackson, Robert Zemeckis, Clint Eastwood, Woody Allen, Wes Anderson, Guillermo del Toro, Alfonso Cuaron, Alejandro Inarritu, Bong Joon-ho, Hayao Miyazaki|Miyazaki, Federico Fellini|Fellini, Luchino Visconti, Vittorio De Sica, Roberto Rossellini, Pier Paolo Pasolini, Giuseppe Tornatore, Roberto Benigni, Matteo Garrone, Luca Guadagnino, Gabriele Muccino",
        60: "Coen|Fratelli Coen, Paul Thomas Anderson, Damien Chazelle, Greta Gerwig, Sofia Coppola, Kathryn Bigelow, Spike Lee, Jordan Peele, Ari Aster, Robert Eggers, Yorgos Lanthimos, Lars von Trier, Pedro Almodovar, Luc Besson, Roman Polanski, Milos Forman, Brian De Palma, John Carpenter, David Lynch, David Cronenberg, Sam Raimi, Edgar Wright, Guy Ritchie, Danny Boyle, Akira Kurosawa, Bernardo Bertolucci, Michelangelo Antonioni, Dario Argento, Mario Monicelli, Ettore Scola, Dino Risi, Nanni Moretti",
        85: "Andrej Tarkovskij|Tarkovskij, Ingmar Bergman|Bergman, Francois Truffaut, Jean-Luc Godard, Fritz Lang, F.W. Murnau, Werner Herzog, Wim Wenders, Krzysztof Kieslowski, Michael Haneke, Thomas Vinterberg, Ruben Ostlund, Park Chan-wook, Wong Kar-wai, Yasujiro Ozu, Kenji Mizoguchi, Satoshi Kon, Abbas Kiarostami, Asghar Farhadi, Mario Bava, Lucio Fulci, Ermanno Olmi, Pietro Germi, Elio Petri, Marco Bellocchio, Fratelli Taviani, Alice Rohrwacher",
        100: "Sergej Ejzenstejn, Dziga Vertov, Carl Theodor Dreyer, Robert Bresson, Jacques Tati, Eric Rohmer, Agnès Varda, Chantal Akerman, Bela Tarr, Alejandro Jodorowsky, Apichatpong Weerasethakul, Edward Yang, Hou Hsiao-hsien, Vittorio De Seta, Antonio Pietrangeli, Luigi Comencini"
      }
    },

    // ==================== SETTORE 4: ITALIA, CUCINA & VITA QUOTIDIANA ====================
    {
      id: "formati_pasta",
      pack: "italia_food",
      prompt: "Nomina un formato di pasta italiana (lunga, corta o ripiena)",
      tiers: {
        10: "Spaghetti, Penne|Pennette, Fusilli, Rigatoni, Farfalle, Tortellini, Ravioli, Lasagne, Tagliatelle, Bucatini, Gnocchi, Orecchiette, Maccheroni",
        15: "Stelline, Alfabeto, Pasta all'Uovo",
        30: "Paccheri, Mezze Maniche, Tortiglioni, Sedani, Conchiglie, Lumache, Pipette, Ditalini, Orzo|Risoni, Capellini|Capelli d'Angelo, Linguine, Fettuccine, Pappardelle, Tonnarelli|Spaghetti alla Chitarra, Trofie, Cavatelli, Strozzapreti, Pici, Agnolotti, Cappelletti, Cannelloni, Passatelli",
        60: "Ziti, Candele, Mafalde|Reginette, Casarecce, Gemelli, Garganelli, Gramigna, Maltagliati, Pizzoccheri, Bigoli, Malloreddus|Gnocchetti Sardi, Fregola, Culurgiones, Pansotti, Tortelloni, Anolini, Marubini, Busiate, Scialatielli, Calamarata, Radiatori, Ruote, Tempestine",
        85: "Stringozzi|Strangozzi, Umbricelli, Ciriole, Sagne, Fileja, Stroncatura, Lagane, Lorighittas, Su Filindeu, Corzetti, Testaroli, Panigacci, Tajarin, Plin|Agnolotti del Plin, Casoncelli, Canederli, Spatzle, Casunziei, Cjarsons, Blecs, Ceppe, Maccheroni alla Molisana",
        100: "Andarini, Maccarones de Busa, Battolli, Pillus, Curzul, Spoja Lorda, Manfrigoli, Ingannapreti, Frascarelli, Cencioni, Strascinati, Sagne 'ncannulate, Tria, Raschiatelli"
      }
    },
    {
      id: "formaggi_italiani",
      pack: "italia_food",
      prompt: "Nomina un formaggio o latticino tipico italiano",
      tiers: {
        10: "Parmigiano Reggiano|Parmigiano, Grana Padano|Grana, Mozzarella|Mozzarella di Bufala, Gorgonzola, Ricotta, Pecorino|Pecorino Romano, Mascarpone, Stracchino, Provola|Provolone, Asiago, Fontina",
        15: "Sottiletta, Casu Marzu, Burrata",
        30: "Scamorza, Caciocavallo, Taleggio, Crescenza, Squacquerone, Robiola, Toma, Montasio, Bitto, Valtellina Casera, Castelmagno, Raschera, Bra, Ragusano, Pecorino Toscano, Pecorino Sardo, Fiore Sardo, Primo Sale|Primosale, Giuncata, Caciotta",
        60: "Puzzone di Moena, Spressa delle Giudicarie, Vezzena, Piave, Morlacco, Monte Veronese, Quartirolo Lombardo, Salva Cremasco, Bagòss, Bettelmatt, Murazzano, Roccaverano|Robiola di Roccaverano, Formai de Mut, Strachitunt, Canestrato Pugliese, Cacioricotta, Pallone di Gravina, Vastedda del Belice, Piacentinu Ennese, Casizolu",
        85: "Plaisentif|Formaggio delle Viole, Stelvio, Graukase, Silter, Nostrano Valtrompia, Ossolano, Maccagno, Cevrin di Coazze, Saras del Fen, Montebore, Raviggiolo, Formaggio di Fossa|Fossa di Sogliano, Maiorchino, Tuma Persa, Callu de Cabreddu, Axridda",
        100: "Çuç di Mont, Asìno, Fatulì, Furmai Nis, Bross, Conciato Romano, Marzolino di Lucardo, Cacio Moscio Avellinese, Casieddu di Moliterno, Salagnun"
      }
    },
    {
      id: "ingredienti_pizza",
      pack: "italia_food",
      prompt: "Nomina un ingrediente che si mette sopra la pizza",
      tiers: {
        10: "Pomodoro|Salsa di Pomodoro, Mozzarella, Basilico, Olio|Olio d'Oliva, Prosciutto Cotto, Prosciutto Crudo, Salame Piccante|Diavola|Salamino, Funghi|Champignon, Olive|Olive Nere, Würstel, Patatine Fritte, Tonno, Cipolla, Carciofini|Carciofi",
        15: "Ananas, Nutella, Ketchup, Maionese",
        30: "Origano, Acciughe|Alici, Capperi, Gorgonzola, Fontina, Scamorza, Parmigiano, Burrata, Bufala, Stracciatella, Ricotta, Salsiccia, Speck, Pancetta, Bresaola, Rucola, Pomodorini, Melanzane, Zucchine, Peperoni, Patate, Uovo, Mais, Frutti di Mare|Gamberetti",
        60: "Nduja|'Nduja, Friarielli|Cime di Rapa, Porcini|Funghi Porcini, Tartufo, Pesto, Fiori di Zucca, Radicchio, Spinaci, Asparagi, Crema di Zucca, Noci, Pistacchio|Granella di Pistacchio, Mortadella, Guanciale, Lardo, Soppressata, Ventricina, Salmone Affumicato, Cozze, Calamari, Aglio, Peperoncino",
        85: "Stracchino, Squacquerone, Taleggio, Pecorino, Provola Affumicata, Cipolla Caramellata|Cipolla di Tropea, Pomodori Secchi, Olive Taggiasche, Pinoli, Miele, Fichi, Pere, Culatello, Capocollo, Coppa, Porchetta, Finocchiona, Bottarga, Polpo",
        100: "Scarola, Papaccella Napoletana, Puntarelle, Conciato Romano, Lardo di Colonnata, Patanegra, Crema di Carciofi, Germogli di Soia, Caviale"
      }
    },
    {
      id: "dolci_italiani",
      pack: "italia_food",
      prompt: "Nomina un dolce o prodotto di pasticceria tipico italiano",
      tiers: {
        10: "Tiramisù, Cannolo|Cannolo Siciliano, Panettone, Pandoro, Colomba, Crostata, Gelato, Panna Cotta, Baba|Babà, Sfogliatella, Pastiera|Pastiera Napoletana, Cassata|Cassata Siciliana, Cornetto|Brioche, Bignè|Profiteroles",
        15: "Nutella, Ferrero Rocher, Fiesta",
        30: "Zuppa Inglese, Torta Caprese, Delizia al Limone, Struffoli, Zeppole|Zeppola di San Giuseppe, Chiacchiere|Frappe|Bugie, Castagnole, Cantucci|Cantuccini, Panforte, Ricciarelli, Torta della Nonna, Maritozzo, Bonet, Gianduiotto, Tartufo di Pizzo, Strudel, Sbrisolona, Torrone, Amaretti, Granita",
        60: "Seadas|Sebadas, Pardulas, Biancomangiare, Frutta Martorana, Iris, Setteveli, Pasticciotto|Pasticciotto Leccese, Cartellate, Mostaccioli, Roccocò, Migliaccio, Coda d'Aragosta, diplomatico|Diplomatico, Millefoglie, Salame di Cioccolato, Torta Tenerina, Zabaione, Pesche Dolci, Baci di Dama, Krumiri, Cuneesi al Rum, Gubana, Fregolotta, Pinza, Zelten",
        85: "Bostrengo, Cicerchiata, Pampapato|Panpepato, Certosino, Torta Barozzi, Torta Pazientina, Amor Polenta, Torta Paradiso, Pan dei Morti, Offella di Parona, Paste di Meliga, Torcetti, Tegole Valdostane, Presnitz, Putizza, Bocconotto, Sospiro di Bisceglie, Sporcamuss, Spumone, Minne di Sant'Agata, Gelo di Melone, Cuccìa, Papassini|Pabassinas",
        100: "Schiacciata alla Fiorentina, Zuckerkuchen, Cavallucci, Brigidini di Lamporecchio, Panficato, Ciaramicola, Torcolo, Attorta, Serpe, Parrozzo, Ferratelle|Pizzelle, Pepatelli, Caggionetti, Pitta 'mpigliata, Nacatole,Sanguinaccio Dolce"
      }
    },
    {
      id: "bevande_cocktail",
      pack: "italia_food",
      prompt: "Nomina una bevanda, un liquore o un cocktail famoso",
      tiers: {
        10: "Acqua, Caffè|Espresso, Cappuccino, Tè, Latte, Succo d'Arancia|Aranciata, Coca-Cola, Birra, Vino, Spritz|Aperol Spritz, Mojito, Margarita, Negroni, Limoncello, Grappa",
        15: "Acqua Tonica, Red Bull, Champagne, Spumante",
        30: " prosecco|Prosecco, Chianti, Barolo, Amarone, Lambrusco, Amaro|Montenegro, Sambuca, Amaretto|Disaronno, Mirto, Nocino, Gin Tonic, Moscow Mule, Cuba Libre, Piña Colada, Cosmopolitan, Daiquiri, Martini|Dry Martini, Americano, Bellini, Rossini, Hugo, Long Island, Caipirinha, Bloody Mary, Tequila, Vodka, Rum, Whisky, Gin, Sidro, Camomilla, Cioccolata Calda, Chinotto, Cedrata",
        60: "Negroni Sbagliato, Garibaldi, Manhattan, Old Fashioned, Whiskey Sour, Mai Tai, Sex on the Beach, Tequila Sunrise, Espresso Martini, White Russian, Irish Coffee, Mimosa, Gin Fizz, Tom Collins, Paloma, Mezcal, Cognac, Brandy, Armagnac, Calvados, Assenzio, Vermouth, Campari, Aperol, Cynar, Fernet, Genepì, Bargnolino, Centerba, Strega, Sakè, Matcha, Karkadè, Kombucha, Kefir, Latte di Mandorla, Orzata",
        85: "Boulevardier, Aviation, Last Word, Vesper, Sazerac, Mint Julep, Ramos Gin Fizz, Corpse Reviver, Penicillin, Pisco Sour, Dark 'n' Stormy, Bramble, Sidecar, French 75, Zombie, Hurricane, Chartreuse, Maraschino, Alchermes, Rosolio, Ratafià, Vespetrò, Braulio, Rabarbaro Zucca, Biancosarti, Marsala, Passito di Pantelleria, Vin Santo, Sagrantino, Franciacorta, Ayran, Mate|Yerba Mate",
        100: "Hanky Panky, Blood and Sand, Vieux Carré, Monkey Gland, Clover Club, Bijou, Oaxaca Old Fashioned, Paper Plane, Naked and Famous, Rigoni, Acqua di Cedro, Concerto, Varnelli, Mistrà, Filu 'e Ferru, Kvass, Boza, Kumis, Pulque, Tepache, Horchata de Chufa"
      }
    },
    {
      id: "sport_olimpici",
      pack: "italia_food",
      prompt: "Nomina uno sport o una disciplina sportiva",
      tiers: {
        10: "Calcio, Basket|Pallacanestro, Pallavolo|Volley, Tennis, Nuoto, Atletica|Corsa, Ciclismo, Rugby, Golf, Boxe|Pugilato, Formula 1, MotoGP, Sci, Pattinaggio",
        15: "Curling, Scacchi, Biliardo, Freccette, Ping Pong|Tennistavolo",
        30: "Pallanuoto, Pallamano, Baseball, Football Americano, Hockey su Ghiaccio, Hockey su Prato, Scherma, Judo, Karate, Taekwondo, Lotta, Ginnastica Artistica, Ginnastica Ritmica, Tuffi, Nuoto Sincronizzato, Canottaggio, Canoa|Kayak, Vela, Surf, Skateboard, Arrampicata, Equitazione, Tiro con l'Arco, Tiro a Segno, Tiro a Volo, Sollevamento Pesi, Triathlon, Maratona, Marcia, Salto in Alto, Salto in Lungo, Lancio del Giavellotto, Snowboard, Biathlon, Bob, Slittino, Padel",
        60: "Badminton, Squash, Cricket, Lacrosse, Polo, Softball, Beach Volley, Calcetto|Futsal, Salto con l'Asta, Salto Triplo, Getto del Peso, Lancio del Disco, Lancio del Martello, Decathlon, Eptathlon, Pentathlon Moderno, Skeleton, Combinata Nordica, Salto con gli Sci, Short Track, Sci di Fondo, Sci Alpinismo, BMX, Mountain Bike, Ciclismo su Pista, Motocross, Rally, Kart, Kitesurf, Windsurf, Subacquea|Apnea, Sumo, Muay Thai, Kickboxing, MMA, Jiu-Jitsu, Aikido, Kendo, Capoeira, Parkour",
        85: "Sepak Takraw, Kabaddi, Hurling, Calcio Gaelico, Football Australiano, Pelota Basca, Jai Alai, Tamburello, Pallapugno, Palla Eh, Tchoukball, Korfball, Floorball, Bandy, Broomball, Bossaball, Ultimate Frisbee, Disc Golf, Orienteering, Savate, Sambo, Krav Maga, Wushu, Bocce, Petanque, Croquet, Bowls",
        100: "Buzkashi, Calcio Storico Fiorentino, Hornussen, Pesapallo, Fierljeppen, Bo-taoshi, Yukigassen, Octopush|Hockey Subacqueo, Chess Boxing, Rogaining, Gouren, Dambe, Silambam"
      }
    },
    {
      id: "squadre_calcio",
      pack: "italia_food",
      prompt: "Nomina una squadra di calcio italiana o europea",
      tiers: {
        10: "Juventus, Milan, Inter, Napoli, Roma, Lazio, Fiorentina, Atalanta, Bologna, Torino, Real Madrid, Barcellona, Manchester City, Manchester United, Liverpool, Chelsea, Arsenal, Bayern Monaco, PSG|Paris Saint-Germain",
        15: "Poggibonsi, Borgorosso, Al-Nassr, Inter Miami",
        30: "Genoa, Sampdoria, Udinese, Verona|Hellas Verona, Cagliari, Lecce, Parma, Empoli, Monza, Como, Venezia, Sassuolo, Palermo, Bari, Salernitana, Catania, Atletico Madrid, Siviglia, Valencia, Villarreal, Athletic Bilbao, Real Sociedad, Borussia Dortmund, Bayer Leverkusen, Lipsia, Tottenham, Aston Villa, Newcastle, Everton, West Ham, Benfica, Porto, Sporting Lisbona, Ajax, PSV, Feyenoord, Marsiglia, Lione, Monaco, Lille, Celtic, Rangers, Galatasaray, Fenerbahce",
        60: "Cremonese, Brescia, Pisa, Spezia, Modena, Cesena, Reggiana, Catanzaro, Cosenza, Frosinone, Sudtirol, Cittadella, Mantova, Juve Stabia, Carrarese, Pescara, Perugia, Ternana, Avellino, Benevento, Vicenza, Padova, Triestina, Pro Vercelli, Alessandria, Livorno, Siena, Chievo, SPAL, Ascoli, Betis, Celta Vigo, Maiorca, Osasuna, Girona, Eintracht Francoforte, Stoccarda, Wolfsburg, Werder Brema, Schalke 04, Amburgo, Nottingham Forest, Leicester, Brighton, Fulham, Crystal Palace, Leeds, Nizza, Lens, Rennes, Braga, Anderlecht, Club Bruges, Shakhtar Donetsk, Dinamo Kiev, Olympiacos, Panathinaikos, Besiktas, Stella Rossa, Dinamo Zagabria, Salisburgo",
        85: "Casale, Novara, Lecco, Feralpisalò, Albinoleffe, Lumezzane, Renate, Virtus Entella, Lucchese, Arezzo, Gubbio, Vis Pesaro, Rimini, Campobasso, Audace Cerignola, Monopoli, Potenza, Picerno, Crotone, Trapani, Messina, Cavese, Turris, Latina, St. Pauli, Union Berlino, Friburgo, Borussia Monchengladbach, Colonia, Kaiserslautern, Ipswich Town, Southampton, Sunderland, Blackburn, Sheffield Wednesday, Deportivo La Coruna, Real Zaragoza, Malaga, Saint-Etienne, Nantes, Bordeaux, Auxerre, AZ Alkmaar, Twente, Standard Liegi, Basilea, Young Boys, Sparta Praga, Slavia Praga, Ferencvaros, Steaua Bucarest, Hajduk Spalato, Rosenborg, Bodo/Glimt, Malmo, Copenaghen",
        100: "Castel di Sangro, Alzano Virescit, Treviso, Pistoiese, Fidelis Andria, Savoia, Licata, Acireale, Giarre, Derthona, Legnano, Seregno, Rhodense, Clodiense, Caldiero Terme, Alcione Milano, Go Ahead Eagles, Heerenveen, Mechelen, Royal Union Saint-Gilloise, Viktoria Plzen, Ludogorets, Qarabag, Sheriff Tiraspol, Klaksvik, Ferencvaros, Aberdeen, Hearts"
      }
    },
    {
      id: "marche_auto",
      pack: "italia_food",
      prompt: "Nomina una casa automobilistica",
      tiers: {
        10: "Fiat, Ferrari, Lamborghini, Alfa Romeo, Maserati, Lancia, Ford, Volkswagen, BMW, Mercedes|Mercedes-Benz, Audi, Porsche, Toyota, Renault, Peugeot, Citroen, Tesla, Jeep",
        15: "Bugatti, Rolls-Royce, Bentley, McLaren",
        30: "Opel, Skoda, Seat, Cupra, Dacia, Volvo, Mini, Land Rover, Jaguar, Aston Martin, Nissan, Honda, Mazda, Suzuki, Mitsubishi, Subaru, Hyundai, Kia, Chevrolet, Dodge, Chrysler, Cadillac, Smart, Abarth, Pagani",
        60: "DR, Iveco, Autobianchi, Innocenti, De Tomaso, Dallara, Pininfarina, Lotus, MG, Rover, Triumph, Saab, Polestar, Koenigsegg, Rimac, Alpine, DS, Lexus, Infiniti, Acura, Daihatsu, Isuzu, SsangYong, Buick, GMC, Lincoln, Pontiac, Hummer, RAM, BYD, Nio, Chery, Geely",
        85: "Cisitalia, Iso Rivolta, Bizzarrini, Zagato, Bertone, Mazzanti, Kimera, Morgan, Caterham, TVR, Noble, Ariel, BAC, Donkervoort, Spyker, Wiesmann, Ruf, Alpina, Maybach, Trabant, Wartburg, Lada, GAZ, Tatra, Venturi, Delage, Talbot, Simca, Oldsmobile, Plymouth, DeLorean, Rivian, Lucid, Fisker, Genesis, Hongqi, Lynk & Co, Xpeng, Xiaomi",
        100: "OSCA, Siata, Stanguellini, ATS, Fornasari, Covini, Gumpert, Melkus, Hispano-Suiza, Pegaso, Facel Vega, Panhard, Matra, Jensen, Marcos, Bristol, Gilbern, Reliant, Borgward, NSU, Zastava, FSO, Studebaker, Packard, Duesenberg, Tucker, AMC, Saleen, Vector, Czinger, Gordon Murray"
      }
    },
    {
      id: "professioni",
      pack: "italia_food",
      prompt: "Nomina una professione o un mestiere",
      tiers: {
        10: "Medico|Dottore, Infermiere, Insegnante|Professore, Avvocato, Ingegnere, Architetto, Poliziotto, Pompiere|Vigile del Fuoco, Cuoco|Chef, Cameriere, Panettiere|Fornaio, Parrucchiere, Meccanico, Idraulico, Elettricista, Muratore, Contadino|Agricoltore, Pilota, Giornalista, Attore, Cantante",
        15: "Astronauta, Influencer|Youtuber, Presidente, Disoccupato",
        30: "Dentista, Veterinario, Farmacista, Psicologo, Fisioterapista, Chirurgo, Giudice, Notaio, Commercialista, Ragioniere, Bancario, Postino, Autista, Tassista, Camionista, Ferroviere, Marinaio, Pescatore, Falegname, Fabbro, Saldatore, Imbianchino, Giardiniere, Fioraio, Macellaio, Pescheria|Pescivendolo, Pasticciere, Pizzaiolo, Barista, Sarto, Calzolaio, Fotografo, Pittore, Scultore, Scrittore, Regista, Musicista, Ballerino, Programmatore|Sviluppatore, Grafico",
        60: "Ostetrica, Ottico, Logopedista, Nutrizionista, Biologo, Chimico, Fisico, Astronomo, Geologo, Archeologo, Storico, Traduttore, Interprete, Bibliotecario, Curatore, Restauratore, Liutaio, Orologiaio, Orafo|Gioielliere, Vetraio, Ceramista, Tappezziere, Spazzacamino, Arrotino, Boscaiolo, Apicoltore, Pastore, Sommelier, Enologo, Agronomo, Geometra, Perito, Assicuratore, Agente Immobiliare, Steward|Hostess, Controllore di Volo, Vigile Urbano, Carabiniere, Soldato, Detective, Guardia Giurata, Doppiatore, Fumettista",
        85: "Maniscalco, Bottaio, Cordaio, Cestaio, Impagliatore, Tassidermista, Imbalsamatore, Campanaro, Organaro, Accordatore, Tipografo, Rilegatore, Calligrafo, Cartografo, Topografo, Speleologo, Vulcanologo, Sismologo, Meteorologo, Oceanografo, Paleontologo, Antropologo, Attuario, Revisore, Doganiere, Ormeggiatore, Palombaro, Faro|Guardiano del Faro, Falconiere, Cantoniere, Casellante",
        100: "rammendatrice, Battiloro, Cesellatore, Incisore, Xilografo, Miniatore, Pergamenista, Coltellinaio, Armaiolo, Stuccatore, Selciatore, Carbonaio, Trecciaiolo, Gondoliere, Remèr, Maestro d'Ascia, Salinaio, Tartufaio, Resinaro, Seggiolaio"
      }
    },
    {
      id: "colori",
      pack: "italia_food",
      prompt: "Nomina un colore o una tonalità precisa",
      tiers: {
        10: "Rosso, Blu, Giallo, Verde, Nero, Bianco, Arancione, Viola, Rosa, Marrone, Grigio, Azzurro",
        15: "Trasparente, Arcobaleno, Oro|Dorato, Argento|Argentato",
        30: "Turchese, Ciano, Magenta, Fucsia, Lilla, Indaco, Celeste, Blu Notte, Bordeaux, Scarlatto, Cremisi, Corallo, Salmone, Pesca, Beige, Panna|Crema, Avorio, Ocra, Senape, Verde Oliva, Verde Smeraldo, Verde Acqua, Bronzo, Rame",
        60: "Amaranto, Carminio, Vermiglio, Granata, Rubino, Porpora, Malva, Lavanda, Glicine, Pervinca, Cobalto, Oltremare, Zaffiro, Petrolio, Ottanio, Acquamarina, Tiffany, Menta, Salvia, Lime, Pistacchio, Muschio, Chartreuse, Ambra, Zafferano, Kaki, Tortora, Nocciola, Cioccolato, Mogano, Terracotta, Siena|Terra di Siena, Antracite, Ardesia, Perla",
        85: " Borgogna, Sangria, Cinabro, Pompeiano, Solferino, Vinaccia, Melanzana, Eliotropo, Ametista, Blu di Prussia, Ceruleo, Pavone, Giada, Veronese, Celadon, Viridian, Bistrot|Bistro, Seppia, Fulvo, Isabella, Ecru, Champagne, Albicocca, Incarnato, Grafite, Piombo, Stagno",
        100: "Caput Mortuum, Sangue di Drago, Rosso Falun, Giallo di Napoli, Giallo Indiano, Blu Klein|IKB, Blu Egizio, Verde di Scheele, Verde Paolo Veronese, Verde Hooker, Grigio di Payne, Bianco di Zinco, Bruno Van Dyck, Zaffera, Gridellino, Amarantite, Blu YInMn"
      }
    },
    {
      id: "oggetti_cucina",
      pack: "italia_food",
      prompt: "Nomina un oggetto, utensile o elettrodomestico da cucina",
      tiers: {
        10: "Forchetta, Coltello, Cucchiaio, Cucchiaino, Piatto, Bicchiere, Tazza, Pentola, Padella, Frigorifero|Frigo, Forno, Microonde, Lavastoviglie, Frullatore, Tostapane",
        15: "Stuzzicadenti, Cavatappi, Apriscatole, Scolapasta",
        30: "Mestolo, Spatola, Frusta, Grattugia, Tagliere, Mattarello, Colino, Imbuto, Pelapatate, Schiacciapatate, Spremiagrumi, Caffettiera|Moka, Bollitore, Teiera, Caraffa, Insalatiera, Teglia, Casseruola, Coperchio, Presina, Grembiule, Bilancia, Impastatrice|Planetaria, Friggitrice ad Aria|Friggitrice, Congelatore|Freezer, Cappa",
        60: "Schiumarola, Ramaiolo, Pinza, Pennello, Rotella Tagliapizza, Tagliapasta, Sac à Poche, Stampo, Tortiera, Pirofila, Wok, Bistecchiera, Pentola a Pressione, Vaporiera, Paiolo, Terrina, Zuppiera, Salsiera, Olio|Oliera, Saliera, Pepaiola|Macinapepe, Mortaio|Pestello, Schiaccianoci, Snocciolatore, Affettatrice, Tritacarne, Passaverdure, Minipimer|Frullatore a Immersione, Estrattore, Centrifuga, Macchina del Pane, Piastra",
        85: "Mandolina, Rigagnocchi, Chitarra per Pasta, Speronella, Corzetti|Stampo per Corzetti, Mezzaluna, Batticarne, Lardoiatoio, Spago da Cucina, Termometro da Cucina, Sifone, Cannello, Roner, Pietra Ollare, Tajine, Coccio, Rame|Paiolo in Rame, Leccarda, Gratella, Setaccio, Chinois, Marisa|Leccapentole, Scavino, Zester",
        100: "Caccavella, Pignatta, Testo Romagnolo, Tigelliera, Cotolettiera, Stampa per Cialde, Ghiacciaia, Moscaiola, Spianatoia, Raschia, Tarocco, Pelapomodori, Sbucciamela, Rompighiaccio"
      }
    },
    {
      id: "lingue_mondo",
      pack: "geo_nat",
      prompt: "Nomina una lingua parlata nel mondo (antica o moderna)",
      tiers: {
        10: "Italiano, Inglese, Francese, Spagnolo, Tedesco, Portoghese, Russo, Cinese|Mandarino, Giapponese, Arabo",
        15: "Latino, Greco Antico, Esperanto, Linguaggio dei Segni|LIS",
        30: "Greco, Olandese, Svedese, Norvegese, Danese, Finlandese, Polacco, Ceco, Ungherese, Rumeno, Turco, Ebraico, Hindi, Coreano, Thailandese, Vietnamita, Indonesiano, Swahili, Persiano|Farsi, Ucraino, Croato, Serbo, Albanese, Catalano",
        60: "Sardo, Friulano, Ladino, Napoletano, Siciliano, Veneto, Basco, Galiziano, Gaelico|Irlandese, Scozzese, Gallese, Bretone, Islandese, Estone, Lettone, Lituano, Slovacco, Sloveno, Bulgaro, Macedone, Georgiano, Armeno, Urdu, Bengalese|Bengali, Tamil, Tagalog|Filippino, Malese, Mongolo, Tibetano, Amarico, Zulu, Afrikaans, Quechua, Sanscrito, Aramaico",
        85: "Maltese, Lussemburghese, Romancio, Corso, Occitano, Provenzale, Franco-Provenzale, Faroese, Sami|Lappone, Yiddish, Curdo, Pashto, Uzbeko, Kazako, Azero, Singalese, Telugu, Marathi, Punjabi, Gujarati, Kannada, Malayalam, Khmer, Birmano, Lao, Maori, Hawaiano, Samoano, Guarani, Nahuatl, Maya, Copto, Accadico, Sumero",
        100: "Piraha, Silbo Gomero, Xhosa, Khoisan, Hausa, Yoruba, Igbo, Wolof, Malgascio, Tok Pisin, Bislama, Dzongkha, Divehi, Abcaso, Osseto, Ceceno, Ciuvascio, Baschiro, Ainu, Burushaski, Etrusco, Ittita, Gotico, Griko, Arbëreshë"
      }
    },
    {
      id: "capi_abbigliamento",
      pack: "italia_food",
      prompt: "Nomina un capo d'abbigliamento o accessorio da indossare",
      tiers: {
        10: "Maglietta|T-Shirt, Camicia, Pantaloni, Jeans, Gonna, Vestito|Abito, Giacca, Cappotto, Felpa, Maglione, Scarpe, Stivali, Calzini|Calze, Mutande|Slip, Reggiseno, Cappello, Sciarpa, Guanti, Cintura, Cravatta",
        15: "Tuta Spaziale, Pigiama, Costume da Bagno|Bikini, Accappatoio",
        30: "Polo, Canottiera|Canotta, Top, Blusa, Cardigan, Gilet|Panciotto, Giubbotto, Piumino, Impermeabile, Trench, Tuta, Leggings, Shorts|Pantaloncini, Bermudà|Bermuda, Salopette, Tailleur, Smoking, Papillon, Bretelle, Foulard, Berretto, Basco, Cappello di Paglia, Sandali, Infradito, Ciabatte, Pantofole, Mocassini, Sneakers|Scarpe da Ginnastica, Tacchi|Décolleté",
        60: "Dolcevita|Lupetto, Bolero, Poncho, Mantella, K-Way, Parka, Bomber, Chiodo, Blazer, Frac, Tight, Kilt, Kimono, Sari, Tunica, Caftano, Pareo, Body, Corsetto|Bustino, Sottoveste, Collant, Gambaletti, Scaldamuscoli, Passamontagna, Paraorecchie, Fascia, Bandana, Turbante, Cilindro, Bombetta, Borsalino, Sombrero, Anfibi, Espadrillas, Zoccoli, Ballerine, Polacchine",
        85: "Redingote, Montgomery, Caban, Sahariana, Giaccone|Peacoat, Spencer, Casacca, Scamiciato, Culotte, Knickerbockers|Pantalone alla Zuava, Jodhpurs, Ghette, Uose, Crinolina, Guardinfante, Stola, Scialle, Pashmina, Ascot|Plastron, Fez, Colbacco, Kefiah, Papalìna, Tricorno, Galoscia, Babbuccia, Friulane|Furlane, Stringate, Sabot",
        100: " Tabarro, Ferraiolo, Zimarra, Giubba, Farsetto, Palandrana, Giornea, Pellanda, Bauta, Soggolo, Peplo, Chitone, Toga, Clamide, Sari, Hakama, Hanbok, Dirndl, Lederhosen, Ciocie"
      }
    },
    {
      id: "mezzi_trasporto",
      pack: "italia_food",
      prompt: "Nomina un mezzo di trasporto (di terra, mare, aria o spazio)",
      tiers: {
        10: "Auto|Automobile|Macchina, Moto|Motocicletta, Bicicletta|Bici, Autobus|Bus, Treno, Aereo|Aeroplano, Nave, Barca, Elicottero, Camion, Furgone, Taxi, Metropolitana|Metro, Tram, Monopattino",
        15: "Razzo|Astronave, Sottomarino, Mongolfiera, Gondola",
        30: "Scooter|Motorino, Vespa, Quad, Camper, Roulotte, Trattore, Ambulanza, Autopompa, Limousine, Pulmino, Filobus, Funivia, Cabinovia, Seggiovia, Funicolare, Traghetto, Aliscafo, Yacht, Barca a Vela, Gommone, Canoa, Kayak, Pedalò, Jet|Caccia, Aliante, Dirigibile, Slitta, Carrozza",
        60: "Tandem, Triciclo, Risciò, Tuk-Tuk, Ape|Ape Car, Sidecar, Motoslitta, Gatto delle Nevi, Segway, Hoverboard, Skateboard, Pattini, Carrello Elevatore|Muletto, Escavatore, Ruspa, Betoniere|Betoniera, Treno ad Alta Velocità|Frecciarossa, Maglev|Treno a Levitazione, Cremagliera, Vaporetto, Catamarano, Trimarano, Peschereccio, Rompighiaccio, Petroliera, Portaerei, Transatlantico, Hovercraft, Idrovolante, Deltaplano, Parapendio, Ultraleggero, Space Shuttle",
        85: "Velocipede, Biciclo, Draisina, Calessino, Biga, Diligenza, Lettiga, Palanchino, Giunca, Sampan, Dhow, Feluca, Caicco, Bragozzo, Sandolo, Gozzo, Péniche, Batiscafo, Girocottero|Autogiro, Convertiplano, Ekranoplano, Rover Lunare, Capsula Soyuz",
        100: "trabaccolo, Tartana, Sciabecco, Galeazza, Caracca, Trireme, Piroga, Umiak, Coracle, Slittino da Ghiaccio, Aeroslitta, Monoruota, Velomobile, Carovana, Treggia"
      }
    },
    {
      id: "pietre_minerali",
      pack: "space_sci",
      prompt: "Nomina una pietra preziosa, gemma o minerale",
      tiers: {
        10: "Diamante, Rubino, Smeraldo, Zaffiro, Oro, Argento, Quarzo, Marmo, Granito, Ambra, Perla",
        15: "Kryptonite, Ossidiana, Cristallo, Carbone",
        30: "Ametista, Topazio, Acquamarina, Opale, Turchese, Giada, Agata, Onice, Lapislazzuli, Malachite, Corallo, Pirite, Grafite, Salgemma, Gesso, Talco, Mica, Calcite, Pomice, Basalto",
        60: "Granato, Peridoto|Olivina, Tormalina, Citrino, Quarzo Rosa, Occhio di Tigre, Corniola, Diaspro, Calcedonio, Cristallo di Rocca, Pietra di Luna, Labradorite, Amazzonite, Azzurrite, Crisocolla, Ematite, Magnetite, Galena, Cinabro, Fluorite, Barite, Zolfo, Alabastro, Travertino, Ardesia, Tufo, Porfido, Quarzo Fumé",
        85: "Tanzanite, Alessandrite, Spinello, Zircone, Morganite, Eliodoro, Kunzite, Crisoberillo, Iolite, Larimar, Rodocrosite, Rodonite, Sodalite, Avventurina, Crisoprasio, Elitropio, Nefrite, Giadeite, Celestina, Realgar, Orpimento, Stibnite, Bornite, Calcopirite, Blenda, Dolomite, Feldspato, Bauxite",
        100: "Painite, Benitoite, Grandidierite, Paraíba|Tormalina Paraiba, Bixbite, Jeremejevite, Taaffeite, Musgravite, Serendibite, Hauyna, Zoisite, Charoite, Sugilite, Pietersite, Moldavite, Folgorite, Crocoite, Wulfenite, Vanadinite, Dioptasio, Ulexite"
      }
    },
    {
      id: "app_social",
      pack: "pop_game",
      prompt: "Nomina un social network, app di messaggistica o piattaforma web famosa",
      tiers: {
        10: "Instagram, TikTok, WhatsApp, YouTube, Facebook, X|Twitter, Telegram, Snapchat, Discord, Netflix, Spotify, Google, Amazon, Twitch",
        15: "MySpace, MSN|Windows Live Messenger, Skype, Yahoo",
        30: "Reddit, LinkedIn, Pinterest, Threads, BeReal, Tinder, Bereal, Zoom, Teams|Microsoft Teams, Google Meet, Slack, Wikipedia, eBay, Subito, Vinted, Temu, Shein, AliExpress, PayPal, Revolut, Uber, Airbnb, TripAdvisor, Booking, Duolingo, Shazam, SoundCloud, Prime Video, Disney+|Disney Plus",
        60: "Tumblr, Quora, GitHub, Stack Overflow, Medium, Substack, Patreon, Ko-fi, Kickstarter, Twitch, Kick, Vimeo, Dailymotion, Letterboxd, Goodreads, Strava, Komoot, Waze, Maps|Google Maps, Deliveroo, Glovo, Just Eat, Too Good To Go, Trenitalia, WeChat, Line, Signal, Viber, Mastodon, Bluesky, ClubHouse|Clubhouse, Badoo, Bumble, Grindr, Hinge, Roblox, Steam, Epic Games",
        85: "Vine, Periscope, Google+|Google Plus, Orkut, Netlog, Badoo, Habbo, Second Life, Flickr, DeviantArt, Behance, Dribbble, ArtStation, Bandcamp, Last.fm, Mixcloud, Crunchyroll, Mubi, Notion, Obsidian, Trello, Asana, Figma, Canva, Vercel, ChatGPT, Claude, Gemini",
        100: "Friendster, Ello, Peach, Yik Yak, Marco Polo, Houseparty, ICQ, mIRC, Napster, Soulseek, Newgrounds, FurAffinity, Ravelry, Untappd, Vivino, Geocaching, Flightradar24, Chess.com, Lichess"
      }
    },
    {
      id: "verdure_ortaggi",
      pack: "italia_food",
      prompt: "Nomina una verdura, un ortaggio o un legume",
      tiers: {
        10: "Patata, Carota, Cipolla, Zucchina, Melanzana, Peperone, Lattuga|Insalata, Spinaci, Broccoli, Cavolfiore, Cetriolo, Piselli, Fagioli, Lenticchie, Ceci, Mais, Aglio",
        15: "Pomodoro, Zucca, Fungo|Funghi, Oliva",
        30: "Carciofo, Asparago, Finocchio, Sedano, Ravanello, Rucola, Radicchio, Verza, Cavolo|Cavolo Cappuccio, Cavolo Nero, Cavoletti di Bruxelles, Bietola|Bieta, Fagiolini, Fave, Soia, Porro, Scalogno, Peperoncino, Patata Dolce|Batata, Barbabietola",
        60: "Cime di Rapa|Friarielli, Scarola, Indivia, Valeriana|Songino, Cicoria, Catalogna, Puntarelle, Agretti|Barba di Frate, Cavolo Rapa, Cavolo Romano|Broccolo Romanesco, Pak Choi, Daikon, Topinambur, Sedano Rapa, Pastinaca, Rapa, Crescione, Lupini, Cicerchia, Azuki, Edamame, Gombo|Okra, Germogli di Bambù",
        85: "Cardo|Cardo Gobbo, Scorzonera, Salsefrica, Lampascioni, Borragine, Tarassaco, Portulaca, Ortica, Bruscandoli, Luppolo Selvatico|Asparago Selvatico, Carosello, Barattiere, Taccole, Piatttoni, Fagiolo dell'Occhio, Roveja, Chayote|Zucchina Spinosa, Jicama, Maniocà|Manioca, Taro",
        100: " Crosne|Carciofo Cinese, Oca del Perù, Ulluco, Arracacha, Moringa, Karela|Melone Amaro, Luffa, Samphire|Salicornia, Crithmum|Finocchio Marino, Buon Enrico,Rabarbaro"
      }
    },
    {
      id: "spezie_erbe",
      pack: "italia_food",
      prompt: "Nomina una spezia o un'erba aromatica usata in cucina",
      tiers: {
        10: "Sale, Pepe|Pepe Nero, Basilico, Rosmarino, Origano, Prezzemolo, Salvia, Menta, Peperoncino, Cannella, Zafferano, Zenzero, Vaniglia",
        15: "Aglio, Cipolla, Zucchero, Dado",
        30: "Timo, Alloro, Maggiorana, Erba Cipollina, Aneto, Finocchietto|Finocchio Selvatico, Coriandolo, Cumino, Curcuma, Curry, Paprika, Noce Moscata, Chiodi di Garofano, Anice|Anice Stellato, Cardamomo, Sesamo, Semi di Papavero, Senape",
        60: "Dragoncello|Estragone, Melissa, Nepitella|Mentuccia, Santoreggia, Cerfoglio, Levistico|Sedano di Monte, Issopo, Mirto, Ginepro|Bacche di Ginepro, Cappero, Pepe Rosa, Pepe Bianco, Pepe Verde, Pepe di Sichuan, Pimento|Pepe della Giamaica, Sommacco, Fieno Greco, Tamarindo, Liquirizia, Carvi|Cumino dei Prati, Nigella, Lemongrass|Citronella, Wasabi, Rafano",
        85: "Macis, Galanga, Assafetida, Grani del Paradiso, Pepe Lungo, Pepe di Cubebe, Tonka|Fava Tonka, Annatto|Achiote, Za'atar, Ras el Hanout, Garam Masala, Berbere, Baharat, Shichimi, Epazote, Shiso|Perilla, Foglie di Kaffir Lime, Pandan, Elicriso",
        100: "Mahleb, Mastice di Chio, Ajwain, Amchoor, Kalonji, Filé, Sansho, Silfio, Zedoaria, Radice di Angelica, Asperula, Ruta"
      }
    },
    {
      id: "monumenti_mondo",
      pack: "geo_nat",
      prompt: "Nomina un monumento, edificio storico o meraviglia famosa del mondo",
      tiers: {
        10: "Colosseo, Torre di Pisa, Torre Eiffel, Statua della Libertà, Piramidi di Giza|Piramide di Cheope, Grande Muraglia Cinese|Muraglia Cinese, Big Ben, Taj Mahal, Cristo Redentore, Duomo di Milano",
        15: "Torre di Babele, Faro di Alessandria, Colosso di Rodi",
        30: "Fontana di Trevi, Pantheon, Basilica di San Pietro, Piazza San Marco|Basilica di San Marco, Ponte di Rialto, Duomo di Firenze, Mole Antonelliana, Arena di Verona, Reggia di Caserta, Valle dei Templi, Pompei, Sagrada Familia, Arco di Trionfo, Louvre, Notre-Dame, Buckingham Palace, Stonehenge, Tower Bridge, Acropoli|Partenone, Porta di Brandeburgo, Cremlino, San Basilio, Empire State Building, Golden Gate, Casa Bianca, Machu Picchu, Petra, Chichen Itza, Opera House di Sydney",
        60: "Castel Sant'Angelo, Altare della Patria|Vittoriano, Castel del Monte, Trulli di Alberobello, Sassi di Matera, Palazzo Vecchio, Ponte Vecchio, Torre degli Asinelli, Palazzo Ducale, Castello Sforzesco, Sacra di San Michele, Bronzi di Riace, Alhambra, Alcazar, Museo Guggenheim, Atomium, Sirenetta di Copenaghen, Castello di Neuschwanstein, Palazzo di Schonbrunn, Ponte Carlo, Parlamento di Budapest, Santa Sofia, Moschea Blu, Burj Khalifa, Angkor Wat, Monte Rushmore, Moai, Alhambra",
        85: "Mausoleo di Teodorico, Basilica di Sant'Apollinare, Tempio di Nettuno a Paestum, Nuraghe Su Nuraxi|Barumini, Teatro Greco di Taormina, Villa d'Este, Villa Adriana, Palmanova, Rocca Calascio, Mont-Saint-Michel, Pont du Gard, Castello di Chambord, Monastero di Rila, Meteore, Cappadocia, Persepoli, Registan di Samarcanda, Borobudur, Tempio d'Oro di Kyoto, Potala di Lhasa, Lalibela, Grande Moschea di Djenné, Teotihuacan, Tikal, Nazca",
        100: "Sacro Bosco di Bomarzo, Scarzuola, Castello di Sammezzano, Tempio del Valadier, Ipogeo di Hal Saflieni, Göbekli Tepe, Newgrange, Sigiriya, Bagan, Nan Madol, Derinkuyu, Rani ki Vav, Bamiyan, Krak dei Cavalieri, Shibam"
      }
    },
    {
      id: "invenzioni_storia",
      pack: "space_sci",
      prompt: "Nomina una grande invenzione nella storia dell'umanità",
      tiers: {
        10: "Ruota, Lampadina, Telefono, Smartphone, Computer, Internet, Televisione|TV, Radio, Automobile, Aereo, Stampa, Fuoco, Orologio, Frigorifero, Bussola",
        15: "Macchina del Tempo, Bomba Atomica, Intelligenza Artificiale",
        30: "Carta, Polvere da Sparo, Telescopio, Microscopio, Motore a Vapore, Motore a Scoppio, Treno, Bicicletta, Fotografia|Macchina Fotografica, Cinema, Batteria|Pila, Elettricità, Penicillina|Antibiotico, Vaccino, Occhiali, Termometro, Barometro, Ascensore, Lavatrice, Condizionatore, Forno a Microonde, Plastica, Vetro, Scrittura",
        60: "Aratro, Vela, Mulino, Acquedotto, Cemento, Arco, Parafulmine, Telegrafo, Codice Morse, Fonografo, Grammofono, Transistor, Microchip, Laser, Radar, Sonar, Raggi X, Stetoscopio, Anestesia, Pastorizzazione, Dinamite, Macchina da Cucire, Telaio Meccanico, Macchina da Scrivere, Calcolatrice, Bancomat, Carta di Credito, Codice a Barre, GPS, Wi-Fi, Bluetooth, Fibra Ottica, Pannello Solare",
        85: "Astrolabio, Sestante, Anticitera|Macchina di Anticitera, Torchio Tipografico, Caratteri Mobili, Cronometro Marino, Telegrafo Ottico, Pila di Volta, Dinamo, Alternatore, Valvola Termoionica, Tubo Catodico, Olografia, Risonanza Magnetica, Pacemaker, Cuore Artificiale, Kevlar, Velcro, Teflon, Nylon, Cellophane, Post-it, Cerniera Lampo|Zip, Penna a Sfera|Biro, Semaforo, Braille",
        100: "Eolipila, Vite di Archimede, Sismoscopio di Zhang Heng, Fuoco Greco, Telaio Jacquard, Macchina Analitica, Coherer, Pantelegrafo, Telettrofono, Polipropilene Isotattico, CRISPR, Ciclotrone, Microscopio a Effetto Tunnel"
      }
    },
    {
      id: "generi_musicali",
      pack: "pop_game",
      prompt: "Nomina un genere o sottogenere musicale",
      tiers: {
        10: "Pop, Rock, Rap|Hip Hop, Jazz, Classica|Musica Classica, Blues, Metal|Heavy Metal, Reggae, Punk, Techno, House, Country, Trap, Disco, Latino|Reggaeton",
        15: "Liscio, Neomelodico, K-Pop, Karaoke",
        30: "Hard Rock, Punk Rock, Indie|Indie Rock, Grunge, Alternative Rock, Progressive Rock|Prog, Folk, Soul, R&B, Funk, Gospel, Swing, Bossa Nova, Salsa, Bachata, Tango, Flamenco, Samba, Ska, Dub, Drum and Bass, Dubstep, Trance, EDM, Ambient, Lo-Fi, Opera|Lirica, Cantautorato",
        60: "Thrash Metal, Death Metal, Black Metal, Power Metal, Nu Metal, Metalcore, Post-Punk, New Wave, Synthpop, Darkwave, Goth|Gothic Rock, Shoegaze, Britpop, Emo, Pop Punk, Garage Rock, Rockabilly, Psichedelica, Krautrock, Bebop, Cool Jazz, Fusion, Ragtime, Bluegrass, Chanson, Fado, Mariachi, Cumbia, Merengue, Afrobeat, Dancehall, Grime, Drill, Trip Hop, IDM, Eurodance, Italo Disco, Hardstyle, Gabber, Chiptune|8-bit, Vaporwave, Synthwave",
        85: "Math Rock, Post-Rock, Stoner Rock, Sludge, Doom Metal, Djent, Grindcore, Noise Rock, No Wave, Industrial, EBM, Witch House, Hyperpop, Glitch, Jungle, Breakcore, UK Garage, Minimal, Acid House, Chicago House, Detroit Techno, Free Jazz, Gypsy Jazz|Manouche, Klezmer, Tarantella, Pizzica, Rebetiko, Qawwali, Enka, City Pop, J-Rock",
        100: "Zeuhl, Canterbury Scene, Musique Concrète, Drone, Lowercase, Blackgaze, Dungeon Synth, Dariacore, Footwork,gqom|Gqom, Kuduro, Champeta, Tropicália, Forró, Canto a Tenore, Trallalero, Joik, Gamelan, Mugham"
      }
    },
    {
      id: "personaggi_storici",
      pack: "geo_nat",
      prompt: "Nomina un personaggio storico famoso (leader, esploratore, re o rivoluzionario)",
      tiers: {
        10: "Giulio Cesare|Cesare, Napoleone|Napoleone Bonaparte, Cristoforo Colombo|Colombo, Giuseppe Garibaldi|Garibaldi, Alessandro Magno, Cleopatra, Augusto|Ottaviano Augusto, Abramo Lincoln|Lincoln, George Washington, Winston Churchill, Nelson Mandela, Gandhi",
        15: "Nerone, Attila, Tutankhamon, Re Artù",
        30: "Annibale, Spartaco, Marco Antonio, Costantino, Traiano, Marco Aurelio, Carlo Magno, Federico II, Giovanna d'Arco, Marco Polo, Amerigo Vespucci, Ferdinando Magellano, Vasco da Gama, Elisabetta I, Elisabetta II, Enrico VIII, Luigi XIV|Re Sole, Maria Antonietta, Cavour|Camillo Benso di Cavour, Giuseppe Mazzini, Vittorio Emanuele II, Che Guevara, Martin Luther King, John Fitzgerald Kennedy|JFK, Regina Vittoria",
        60: "Pericle, Leonida, Temistocle, Ciro il Grande, Dario, Ramses II, Nefertiti, Scipione l'Africano, Cicerone, Pompeo, Caligola, Adriano, Diocleziano, Giustiniano, Teodorico, Saladino, Riccardo Cuor di Leone, Federico Barbarossa, Lorenzo il Magnifico, Cesare Borgia, Niccolò Machiavelli, Hernan Cortes, Francisco Pizarro, James Cook, Oliver Cromwell, Robespierre, George III, Pietro il Grande, Caterina la Grande, Otto von Bismarck, Sissi, Franklin Delano Roosevelt, Madre Teresa, Rosa Parks",
        85: "Hammurabi, Nabucodonosor, Ashoka, Qin Shi Huang, Gengis Khan, Kublai Khan, Tamerlano, Solimano il Magnifico, Mehmed II, Vercingetorige, Boudicca, Arminio, Zenobia, Ipazia, Matilde di Canossa, Eleonora d'Aquitania, Caterina Sforza, Bartolomeo Diaz, Giovanni Caboto, Roald Amundsen, Ernest Shackleton, Simon Bolivar, Toussaint Louverture, Meiji, Sun Yat-sen, Mustafa Kemal Ataturk, Haile Selassie, Luciano Manara, Carlo Cattaneo, Anita Garibaldi",
        100: "Hatshepsut, Akhenaton, Mitridate, Viriato, Jugurta, Belisario, Narsete, Liutprando, Arduino d'Ivrea, Cangrande della Scala, Giovanni dalle Bande Nere, Zheng He, Ibn Battuta, Mansa Musa, Shaka Zulu, Pachacuti, Lautaro, Nzinga, Cixi, Rasputin"
      }
    },
    {
      id: "scrittori_poeti",
      pack: "pop_game",
      prompt: "Nomina uno scrittore o poeta celebre",
      tiers: {
        10: "Dante Alighieri|Dante, Alessandro Manzoni|Manzoni, Giacomo Leopardi|Leopardi, Giovanni Boccaccio|Boccaccio, Francesco Petrarca|Petrarca, Luigi Pirandello|Pirandello, William Shakespeare|Shakespeare, Omero, J.K. Rowling, Stephen King, J.R.R. Tolkien|Tolkien",
        15: "Geronimo Stilton, Fabio Volo, Nostradamus",
        30: "Ugo Foscolo, Giosuè Carducci, Giovanni Pascoli, Gabriele D'Annunzio, Giovanni Verga, Italo Svevo, Giuseppe Ungaretti, Eugenio Montale, Salvatore Quasimodo, Italo Calvino, Umberto Eco, Primo Levi, Cesare Pavese, Alberto Moravia, Elsa Morante, Andrea Camilleri, Gianni Rodari, Carlo Collodi, Edmondo De Amicis, Oscar Wilde, Charles Dickens, Jane Austen, George Orwell, Agatha Christie, Arthur Conan Doyle, Edgar Allan Poe, Ernest Hemingway, Victor Hugo, Jules Verne, Franz Kafka, Fëdor Dostoevskij|Dostoevskij, Lev Tolstoj|Tolstoj, Gabriel Garcia Marquez, Miguel de Cervantes",
        60: "Ludovico Ariosto, Torquato Tasso, Carlo Goldoni, Vittorio Alfieri, Giuseppe Parini, Grazia Deledda, Leonardo Sciascia, Pier Paolo Pasolini, Dino Buzzati, Natalia Ginzburg, Dacia Maraini, Oriana Fallaci, Alda Merini, Elena Ferrante, Emilio Salgari, Virgilio, Ovidio, Orazio, Catullo, Seneca, Goethe, Hermann Hesse, Thomas Mann, Marcel Proust, Gustave Flaubert, Honoré de Balzac, Alexandre Dumas, Albert Camus, Jean-Paul Sartre, Antoine de Saint-Exupéry, Virginia Woolf, Mary Shelley, Sorelle Brontë|Emily Brontë, James Joyce, Samuel Beckett, Mark Twain, F. Scott Fitzgerald, John Steinbeck, H.P. Lovecraft, Isaac Asimov, Philip K. Dick, Ray Bradbury, George R.R. Martin, Haruki Murakami, Jorge Luis Borges, Pablo Neruda",
        85: "Guido Cavalcanti, Cecco Angiolieri, Matteo Maria Boiardo, Giambattista Marino, Ippolito Nievo, Carlo Emilio Gadda, Beppe Fenoglio, Elio Vittorini, Curzio Malaparte, Ennio Flaiano, Gesualdo Bufalino, Goffredo Parise, Guido Gozzano, Sandro Penna, Amelia Rosselli, Nikolaj Gogol', Anton Cechov, Michail Bulgakov, Vladimir Nabokov, Aleksandr Puskin, Charles Baudelaire, Arthur Rimbaud, Paul Verlaine, Stendhal, Emile Zola, Heinrich Heine, Rainer Maria Rilke, Robert Musil, Fernando Pessoa, Jose Saramago, Julio Cortazar, Italo Calvino, Yukio Mishima, Yasunari Kawabata, Ursula K. Le Guin, Frank Herbert, Kurt Vonnegut, Cormac McCarthy, Toni Morrison",
        100: "Guido Guinizzelli, Cino da Pistoia, Jacopone da Todi, Teofilo Folengo, Tommaso Landolfi, Antonio Delfini, Guido Morselli, Salvatore Satta, Anna Maria Ortese, Cristina Campo, Clemente Rebora, Dino Campana, Camillo Sbarbaro, Lautréamont, Gérard de Nerval, Witold Gombrowicz, Bruno Schulz, Bohumil Hrabal, Sandor Marai, Laszlo Krasznahorkai, Clarice Lispector, Roberto Bolano, Machado de Assis"
      }
    },
    {
      id: "pittori_artisti",
      pack: "pop_game",
      prompt: "Nomina un pittore o scultore famoso della storia dell'arte",
      tiers: {
        10: "Leonardo da Vinci|Leonardo, Michelangelo|Michelangelo Buonarroti, Raffaello|Raffaello Sanzio, Caravaggio, Vincent van Gogh|Van Gogh, Pablo Picasso|Picasso, Claude Monet|Monet, Salvador Dalì|Dalì, Sandro Botticelli|Botticelli, Giotto, Frida Kahlo, Andy Warhol",
        15: "Banksy, Bob Ross, Art Attack",
        30: "Donatello, Bernini|Gian Lorenzo Bernini, Canova|Antonio Canova, Tiziano, Tintoretto, Piero della Francesca, Mantegna, Masaccio, Giorgione, Veronese, Tiepolo, Canaletto, Hayez, Modigliani|Amedeo Modigliani, De Chirico|Giorgio de Chirico, Boccioni, Fontana|Lucio Fontana, Edvard Munch|Munch, Gustav Klimt|Klimt, Paul Cézanne, Edgar Degas, Pierre-Auguste Renoir, Édouard Manet, Paul Gauguin, Henri Matisse, Wassily Kandinsky, Joan Miró, René Magritte, Rembrandt, Johannes Vermeer, Francisco Goya, Diego Velázquez, Jackson Pollock, Keith Haring, Jean-Michel Basquiat",
        60: "Cimabue, Duccio di Buoninsegna, Simone Martini, Beato Angelico, Filippo Lippi, Ghirlandaio, Perugino, Signorelli, Antonello da Messina, Giovanni Bellini, Correggio, Parmigianino, Pontormo, Bronzino, Vasari, Guido Reni, Annibale Carracci, Artemisia Gentileschi, Guercino, Borromini, Segantini, Fattori, Boldini, Morandi, Burri, Guttuso, Schifano, Pistoletto, Cattelan, Hieronymus Bosch, Pieter Bruegel, Albrecht Dürer, Jan van Eyck, Peter Paul Rubens, Antoon van Dyck, William Turner, Caspar David Friedrich, Eugène Delacroix, Gustave Courbet, Henri de Toulouse-Lautrec, Georges Seurat, Egon Schiele, Piet Mondrian, Paul Klee, Marc Chagall, Edward Hopper, Roy Lichtenstein, Auguste Rodin",
        85: "Gentile da Fabriano, Pisanello, Paolo Uccello, Cosmè Tura, Crivelli, Carpaccio, Lorenzo Lotto, Dosso Dossi, Rosso Fiorentino, Domenico Beccafumi, Sofonisba Anguissola, Lavinia Fontana, Salvator Rosa, Luca Giordano, Mattia Preti, Pietro Longhi, Bellotto, Pellizza da Volpedo, Medardo Rosso, Balla, Severini, Carrà, Sironi, Savinio, Vedova, Manzoni|Piero Manzoni, Castellani, Boetti, Matthias Grünewald, Hans Holbein, Lucas Cranach, El Greco, Zurbarán, Murillo, Watteau, Fragonard, Jacques-Louis David, Ingres, Géricault, Millet, Camille Pissarro, Alfred Sisley, Odilon Redon, Gustave Moreau, Oskar Kokoschka, Kazimir Malevic, Max Ernst, Francis Bacon, Lucian Freud, Mark Rothko, Cy Twombly",
        100: "Sassetta, Maestro dell'Osservanza, Ercole de' Roberti, Bramantino, Tanzio da Varallo, Cerano, Morazzone, Fra Galgario, Magnasco, Ceruti|Pitocchetto, Cagnacci, Adolfo Wildt, Fausto Melotti, Osvaldo Licini, Tancredi Parmeggiani, Carol Rama, Zdzislaw Beksinski, Vilhelm Hammershoi, Hilma af Klint, Remedios Varo, Leonora Carrington, Ivan Ajvazovskij, Il'ja Repin"
      }
    },
    {
      id: "piatti_tipici_italiani",
      pack: "italia_food",
      prompt: "Nomina un piatto tipico della tradizione italiana (esclusi i dolci)",
      tiers: {
        10: "Pizza, Carbonara, Amatriciana, Cacio e Pepe, Lasagna|Lasagne alla Bolognese, Risotto alla Milanese|Risotto allo Zafferano, Cotoletta alla Milanese, Parmigiana di Melanzane|Parmigiana, Ragù|Pasta al Ragù, Polenta, Pesto|Trofie al Pesto, Fiorentina|Bistecca alla Fiorentina, Arancino|Arancina",
        15: "Spaghetti con le Polpette, Fettuccine Alfredo, Pizza con l'Ananas",
        30: "Gricia, Saltimbocca alla Romana, Supplì, Carciofi alla Giudia, Coda alla Vaccinara, Trippa, Ossobuco, Cassoeula, Pizzoccheri, Vitello Tonnato, Bagna Cauda, Agnolotti, Focaccia Genovese|Focaccia di Recco, Farinata, Tortellini in Brodo, Gnocco Fritto, Tigelle, Piadina Romagnola, Ribollita, Pappa al Pomodoro, Panzanella, Cacciucco, Lampredotto, Porchetta, Olive Ascolane, Arrosticini, Orecchiette alle Cime di Rapa, Focaccia Barese, Frisella, Pasta alla Norma, Caponata, Pane e Panelle, Porceddu",
        60: "Vignarola, Abbacchio, Coratella, Pajata, Mondeghili, Risotto al Nero di Seppia, Fegato alla Veneziana, Sarde in Saor, Baccalà alla Vicentina, Risi e Bisi, Bigoli in Salsa, Canederli, Spatzle, Frico, Jota, Bollito Misto, Finanziera, Brasato al Barolo, Panissa, Cappon Magro, Cima alla Genovese, Erbazzone, Borlengo, Passatelli, Vincisgrassi, Brodetto, Pallotte Cacio e Ova, Scrippelle 'Mbusse, Timballo, Tiella|Riso Patate e Cozze, Bombette Pugliesi, Purè di Fave e Cicoria, Morzello, 'Nduja, Sfincione, Pasta con le Sarde, Pani Ca Meusa, Stigghiola, Fregola con Arselle, Zuppa Gallurese, Culurgiones",
        85: "Polenta Taragna, Polenta Uncia, Sciatt, Casoncelli alla Bergamasca, Tortelli di Zucca, Anolini in Brodo, Pisarei e Fasò, Bomba di Riso, Torta Fritta, Testaroli al Pesto, Panigacci, Peposo dell'Impruneta, Scottiglia, Buglione, Acquacotta, Mazzarelle Teramane, Virtù Teramane, 'Mpilla, Pampanella, Torcinelli, Cutturidd, Lagane e Ceci, Ciambotta, Scapece, Macco di Fave, Falsomagro, Cordula, Sa Panada",
        100: "Seupetta di Cogne, Carbonada Valdostana, Tapulone, Cisrà, Tofeja, Mesciua, Buridda, Calandraca, Bartolaccio, Gobbi alla Parmigiana, Brustengo, Frascarelli, Ciaudedda, Rafanata, Pezzente della Montagna, Mazzacorde, Burrida alla Cagliaritana, Merca"
      }
    },
    {
      id: "serie_tv",
      pack: "pop_game",
      prompt: "Nomina una serie TV famosa (italiana o internazionale)",
      tiers: {
        10: "Stranger Things, Breaking Bad, Il Trono di Spade|Game of Thrones, La Casa di Carta, Squid Game, Friends, Grey's Anatomy, The Walking Dead, Peaky Blinders, Mare Fuori, Gomorra, Don Matteo, Il Commissario Montalbano|Montalbano, I Simpson, Mercoledì|Wednesday",
        15: "Beautiful, Peppa Pig, Teletubbies",
        30: "Better Call Saul, Lost, Prison Break, Dexter, House|Dr. House, Scrubs, How I Met Your Mother, The Big Bang Theory, The Office, Modern Family, Brooklyn Nine-Nine, Black Mirror, Dark, Narcos, The Crown, Bridgerton, The Witcher, The Mandalorian, The Boys, The Last of Us, Euphoria, Lucifer, Sherlock, Vikings, Sons of Anarchy, I Soprano, Boris, Romanzo Criminale, Suburra, L'Amica Geniale, Un Medico in Famiglia, I Cesaroni, Camera Café, Futurama, Rick and Morty, Griffin|I Griffin, South Park, Arcane",
        60: "True Detective, Fargo, Chernobyl, Severance|Scissione, Succession, Ted Lasso, The Bear, Mad Men, The Wire, Twin Peaks, X-Files, Buffy, Supernatural, Smallville, Arrow, Flash, Daredevil, Mr. Robot, Mindhunter, Ozark, Shameless, Skins, Misfits, Gossip Girl, Una Mamma per Amica|Gilmore Girls, O.C.|The O.C., Dawson's Creek, Beverly Hills 90210, Baywatch, Willy il Principe di Bel-Air, Otto Sotto un Tetto, Malcolm, BoJack Horseman, Invincible, Avatar La Leggenda di Aang, Strappare Lungo i Bordi, Ispettore Coliandro, La Piovra, 1992, Doc Nelle Tue Mani, Che Dio ci Aiuti",
        85: "Six Feet Under, Boardwalk Empire, Oz, The Shield, Battlestar Galactica, Firefly, Fringe, Person of Interest, The Leftovers, Watchmen, Westworld, Hannibal, Fleabag, Killing Eve, Utopia, Broadchurch, Peep Show, IT Crowd, Seinfeld, Arrested Development, Community, Parks and Recreation, Atlanta, Barry, Silicon Valley, Band of Brothers, The Expanse, Andor, Silo, Shogun, Fallout, L'Allieva, Rocco Schiavone, Christian, The Bad Guy, Il Miracolo",
        100: "Deadwood, Rome, Carnivàle, Halt and Catch Fire, Rectify, Patriot, Mr Inbetween, Lodge 49, Station Eleven, Dark Crystal, Riget|The Kingdom, Berlin Alexanderplatz, Dekalog|Decalogo, Le Avventure di Pinocchio di Comencini, Belfagor, Il Segno del Comando"
      }
    },
    {
      id: "mari_oceani",
      pack: "geo_nat",
      prompt: "Nomina un mare, oceano, golfo o stretto del mondo",
      tiers: {
        10: "Mar Mediterraneo|Mediterraneo, Mar Adriatico|Adriatico, Mar Tirreno|Tirreno, Mar Ionio|Ionio, Mar Ligure, Oceano Atlantico|Atlantico, Oceano Pacifico|Pacifico, Oceano Indiano, Mar Rosso, Mar Nero, Mar Morto",
        15: "Triangolo delle Bermude, Fossa delle Marianne, Atlantide",
        30: "Mar Egeo|Egeo, Mar di Sardegna, Mar di Sicilia|Canale di Sicilia, Mar Baltico|Baltico, Mare del Nord, Mar dei Caraibi, Mar Caspio, Mar Giallo, Mar del Giappone, Oceano Artico|Mar Glaciale Artico, Oceano Antartico, Stretto di Messina, Stretto di Gibilterra, Canale della Manica, Canale di Suez, Canale di Panama, Golfo di Napoli, Golfo del Messico, Golfo Persico",
        60: "Mar di Corsica, Stretto di Bonifacio|Bocche di Bonifacio, Canale d'Otranto, Golfo di Venezia, Golfo di Trieste, Golfo di Genova, Golfo di Taranto, Mar di Marmara, Bosforo, Dardanelli, Mar d'Azov, Mar Bianco, Mar di Barents, Mare di Norvegia, Mare d'Irlanda, Mar Celtico, Mar dei Sargassi, Stretto di Bering, Stretto di Magellano, Stretto di Malacca, Stretto di Hormuz, Baia di Hudson, Mar Cinese Meridionale, Mar Cinese Orientale, Mar dei Coralli, Mar di Tasman",
        85: "Mare di Alboran, Mar delle Baleari, Mar Libico, Mar di Levante, Mar di Creta, Mar Tracio, Mar di Kara, Mare di Laptev, Mare della Siberia Orientale, Mare di Chukchi, Mare di Okhotsk, Mare di Bering, Mare delle Andamane, Mar di Giava, Mar di Banda, Mar di Timor, Mare di Arafura, Mare di Weddell, Mare di Ross, Golfo di Biscaglia|Golfo di Guascogna, Golfo di Botnia, Golfo di Finlandia, Golfo di Aden, Golfo del Bengala, Stretto di Drake, Skagerrak, Kattegat",
        100: "Mar d'Aral|Lago d'Aral, Mare di Celebes, Mare di Sulu, Mare delle Molucche, Mare di Flores, Mare di Savu, Mare di Bohai, Mare di Pechora, Mare di Lincoln, Mare di Beaufort, Mare di Amundsen, Mare di Bellingshausen, Mare di Scotia, Stretto di Bab el-Mandeb, Stretto di Torres, Stretto di Bass, Stretto di Cook, Stretto dei Tartari"
      }
    },
    {
      id: "rettili_anfibi",
      pack: "geo_nat",
      prompt: "Nomina un rettile o un anfibio vivente",
      tiers: {
        10: "Serpente, Coccodrillo, Alligatore, Tartaruga, Lucertola, Camaleonte, Iguana, Rana, Rospo, Salamandra, Vipera, Cobra, Pitone, Boa, Geco",
        15: "Drago, Dinosauro, Axolotl",
        30: "Anaconda, Serpente a Sonagli|Crotalo, Mamba Nero|Mamba, Biscia|Natrice, Testuggine, Tartaruga Marina, Caimano, Gaviale, Drago di Komodo|Varano di Komodo, Varano, Tritone, Raganella, Orbettino",
        60: " ramarro|Ramarro, Biacco, Saettone, Cervone, Marasso, Taipan, Cobra Reale, Corallo|Serpente Corallo, Tartaruga Azzannatrice, Tartaruga Liuto, Caretta Caretta, Drago Barbuto, Basilisco, Mostro di Gila, Scinco, Moloch|Diavolo Spinoso, Ululone, Salamandra Pezzata, Geotritone, Proteo, Rana Toro",
        85: "Tuatara, Mata Mata, Tartaruga Alligatore, Gaviale del Gange, Caimano dagli Occhiali, Geco Tokay, Geco Leopardino, Anolide, Clamidiosauro|Lucertola dal Collare, Tegu, Chuckwalla, Lucertola Cornuta, Boomslang, Vipera del Gabon, Vipera Soffiante, Fer-de-Lance, Krait, Serpente Marino, Cecilia, Pipa Pipa|Rospo del Suriname, Dendrobate|Rana Freccia, Rana di Vetro, Salamandra Gigante Cinese",
        100: "Anfisbena, Lucertola Armadillo, Geco Satanico Coda a Foglia, Serpente Tentacolato, Vipera Coda di Ragno, Xenopeltis, Tartaruga dal Naso di Maiale, Olm, Rospo Ostetrico, Rana Viola Indiana, Rana Pelosa, Salamandrina dagli Occhiali"
      }
    },
    {
      id: "marchi_moda_lusso",
      pack: "italia_food",
      prompt: "Nomina un marchio di moda, abbigliamento o calzature",
      tiers: {
        10: "Nike, Adidas, Puma, Gucci, Prada, Versace, Armani|Giorgio Armani, Dolce & Gabbana, Valentino, Zara, H&M, Levi's, Louis Vuitton, Chanel, Dior",
        15: "Supreme, Crocs, Lidl",
        30: "Fendi, Balenciaga, Yves Saint Laurent|Saint Laurent, Hermès, Burberry, Cartier, Rolex, Bulgari, Tiffany, Moncler, Stone Island, Off-White, Diesel, Benetton, Calzedonia, Intimissimi, Tezenis, Oviesse|OVS, Bershka, Pull&Bear, Stradivarius, Mango, Uniqlo, Lacoste, Ralph Lauren, Tommy Hilfiger, Calvin Klein, Hugo Boss, Guess, Reebok, New Balance, Converse, Vans, Jordan, Asics, Fila, Kappa, Diadora, Lotto, North Face|The North Face, Timberland, Dr. Martens",
        60: "Bottega Veneta, Salvatore Ferragamo, Tod's, Hogan, Moschino, Missoni, Etro, Max Mara, Miu Miu, Ermenegildo Zegna|Zegna, Loro Piana, Brunello Cucinelli, Roberto Cavalli, Trussardi, Laura Biagiotti, Luisa Spagnoli, Liu Jo, Pinko, Twinset, Elisabetta Franchi, Patrizia Pepe, Napapijri, Colmar, Peuterey, Woolrich, Patagonia, Columbia, Carhartt, Dickies, Stussy, Fred Perry, Barbour, Givenchy, Celine, Loewe, Chloe, Balmain, Kenzo, Alexander McQueen, Stella McCartney, Vivienne Westwood, Jean Paul Gaultier, Maison Margiela, Skechers, Saucony, Mizuno, Salomon, Birkenstock, Ugg, Superga, Geox",
        85: "Schiaparelli, Emilio Pucci, Gianfranco Ferré, Romeo Gigli, Krizia, Capucci, Gattinoni, Sorelle Fontana, Kiton, Brioni, Marinella, Borrelli, Corneliani, Canali, Santoni, Church's, Berluti, Goyard, Moynat, Jacquemus, Rick Owens, Yohji Yamamoto, Comme des Garçons, Issey Miyake, Dries Van Noten, Ann Demeulemeester, Acne Studios, Ganni, CP Company, Golden Goose, Premiata, Sebago, Clarks, Blundstone, Karhu, Onitsuka Tiger, Hoka, On Running",
        100: "Mariano Fortuny, Biki, Galitzine, Simonetta, Walter Albini, Cinzia Ruggeri, Rubinacci, Talarico, Cesare Attolini, Bontoni, Silvano Lattanzi, Guidi, Carol Christian Poell, Geoffrey B. Small, Paul Harnden, Visvim, Kapital,Sacai, Undercover"
      }
    },
    {
      id: "elementi_spazio_astronomia",
      pack: "space_sci",
      prompt: "Nomina un fenomeno, oggetto o concetto dell'astronomia e dello spazio",
      tiers: {
        10: "Stella, Pianeta, Luna|Satellite, Sole, Buco Nero, Galassia, Via Lattea, Asteroide, Cometa, Meteora|Stella Cadente, Eclissi, Supernova, Nebulosa, Universo, Big Bang",
        15: "Alieno|UFO, Gravità, Astronauta, Segno Zodiacale",
        30: "Quasar, Pulsar, Nana Bianca, Gigante Rossa, Stella di Neutroni, Costellazione, Sistema Solare, Esopianeta, Fascia di Asteroidi, Meteorite, Cratere, Orbita, Anno Luce, Onda Gravitazionale, Materia Oscura, Energia Oscura, Aurora Boreale, Vento Solare, Raggi Cosmici, Stazione Spaziale",
        60: "Orizzonte degli Eventi, Singolarità, Wormhole|Ponte di Einstein-Rosen, Nana Bruna, Nana Nera, Supergigante, Ipergigante, Magnetar, Blazar, Ammasso Globulare, Nube di Oort, Fascia di Kuiper, Punto di Lagrange, Effetto Fionda, Redshift|Spostamento verso il Rosso, Radiazione Cosmica di Fondo, Lente Gravitazionale, Disco di Accrescimento, Getto Relativistico, Macchia Solare, Brillamento Solare, Esosfera, Parsec, Unità Astronomica",
        85: "Limite di Roche, Limite di Chandrasekhar, Raggio di Schwarzschild, Radiazione di Hawking, Sfera di Dyson, Paradosso di Fermi, Equazione di Drake, Kilonova, Ipernova, Variabile Cefeide, Stella di Wolf-Rayet, Oggetto di Herbig-Haro, Nebulosa Planetaria, Resto di Supernova, Vuoto di Boote, Grande Attrattore, Laniakea, Luce Zodiacale, Gegenschein, Transito, Occultazione, Afelio, Perielio",
        100: "Spaghettificazione, Stella di Quark, Stella di Bosoni, Blitzar, Oggetto di Thorne-Zytkow, Buco Bianco, Sfera Fotonica, Ergosfera, Instabilità di Jeans, Nucleosintesi Primordiale, Epoca della Ricombinazione, Oscillaizone Acustica Barionica, Effetto Yarkovsky, Sindrome di Kessler"
      }
    },
    {
      id: "cartoni_animati_occidentali",
      pack: "pop_game",
      prompt: "Nomina una serie animata o cartone animato occidentale (non giapponese)",
      tiers: {
        10: "I Simpson, I Griffin|Family Guy, Futurama, South Park, SpongeBob, Tom & Jerry, Scooby-Doo, Looney Tunes|Bugs Bunny, Peppa Pig, Winx|Winx Club, Tartarughe Ninja, Rick and Morty, Ben 10, Phineas e Ferb",
        15: "Topolino, Paperino, Shrek, Toy Story",
        30: "American Dad, BoJack Horseman, Arcane, Invincible, Avatar La Leggenda di Aang, Adventure Time, Lo Straordinario Mondo di Gumball|Gumball, Regular Show, Steven Universe, Gravity Falls, Le Superchicche, Il Laboratorio di Dexter, Leone il Cane Fifone, Johnny Bravo, Ed Edd & Eddy, Samurai Jack, Due Fantagenitori, Danny Phantom, Jimmy Neutron, Kim Possible, Ricreazione, Gargoyles, Batman|Batman La Serie Animata, Spider-Man, X-Men, Teen Titans, I Flinstones|Gli Antenati, I Jetson|I Pronipoti, Braccio di Ferro, La Pantera Rosa, Alvin Superstar, Puffi|I Puffi, Pimpa, Geronimo Stilton, Gormiti",
        60: "hazbin Hotel|Hazbin Hotel, Helluva Boss, Bluey, Miraculous|Ladybug, Total Drama|A Tutto Reality, Ninjago, My Little Pony, Monster High, Totally Spies, Martin Mystère, W.I.T.C.H., Huntik, Lupo Alberto, Cocco Bill, La Linea, Calimero, Grisù, Mio Mini Pony, He-Man, She-Ra, Transformers, Thundercats, Ispettore Gadget, DuckTales, Cip & Ciop Agenti Speciali, Darkwing Duck, TaleSpin, Animaniacs, Mignolo e Prof, Tazmania, Wacky Races, Dastardly e Muttley, Orso Yoghi, Beavis and Butt-Head, King of the Hill, Daria, Archer, Bob's Burgers, Big Mouth, Disincanto, Final Space, Star Wars The Clone Wars",
        85: "Over the Garden Wall, Infinity Train, Owl House|The Owl House, Amphibia, Star vs le Forze del Male, Hilda, Carmen Sandiego, Kipo, Primal, Scavengers Reign, Pantheon, Blue Eye Samurai, Castlevania, Vox Machina, Smiling Friends, Aqua Teen Hunger Force, Venture Bros, Metalocalypse, Moral Orel, Ren & Stimpy, La Vita Moderna di Rocko, CatDog, Hey Arnold, Rugrats|I Rugrats, Aaahh Real Monsters, La Famiglia della Giungla, Nome in Codice Kommando Nuovi Diavoli, Chowder, Flapjack, Foster's Home|Gli Amici Imaginari di Casa Foster, Billy & Mandy, Xiaolin Showdown, Code Lyoko, Wakfu, Galactik Football, Oggy e i Maledetti Scarafaggi",
        100: "Xavier Renegade Angel, Home Movies, Mission Hill, Clone High, Undergrads, Downtown, Aeon Flux, The Maxx, Gargoyles, Pirates of Dark Water, Swat Kats, Biker Mice da Marte, Street Sharks, Extreme Dinosaurs, Fantaghirò Animazione, Sandokan Animazione, Corto Maltese, Monsieur Rossi"
      }
    },
    {
      id: "festivita_ricorrenze",
      pack: "italia_food",
      prompt: "Nomina una festività, festa comandata o ricorrenza celebrata nel mondo",
      tiers: {
        10: "Natale, Capodanno, Pasqua, Pasquetta, Ferragosto, Halloween, Carnevale, San Valentino, Epifania|Befana, Festa della Mamma, Festa del Papà, Festa della Donna, Primo Maggio|Festa dei Lavoratori, 25 Aprile|Festa della Liberazione, 2 Giugno|Festa della Repubblica",
        15: "Compleanno, Domenica, Black Friday",
        30: "Ognissanti|Tutti i Santi, Commemorazione dei Defunti|Giorno dei Morti, Immacolata|8 Dicembre, Santo Stefano, Vigilia di Natale, Domenica delle Palme, Mercoledì delle Ceneri, Pentecoste, Ascensione, Corpus Domini, San Silvestro, San Lorenzo, San Giuseppe, San Giovanni, Sant'Ambrogio, San Gennaro, Santa Lucia, Giorno del Ringraziamento|Thanksgiving, 4 Luglio, San Patrizio, Capodanno Cinese, Ramadan, Eid al-Fitr, Hanukkah, Yom Kippur, Giorno della Memoria, Pesce d'Aprile",
        60: "Martedì Grasso, Giovedì Grasso, Candelora, San Martino, San Marco, San Petronio, Santa Rosalia, Sant'Agata, San Nicola, San Francesco, Assunzione, Giorno dell'Unità Nazionale|4 Novembre, Festa dei Nonni, Giorno della Terra, Oktoberfest, Dia de los Muertos, Cinco de Mayo, Bastiglia|14 Luglio, Guy Fawkes Night, Boxing Day, Diwali, Holi, Vesak, Rosh Hashanah, Pesach|Pasqua Ebraica, Nowruz, Solstizio d'Estate|Midsommar",
        85: "Giovedì Santo, Venerdì Santo, Sabato Santo, Quaresima, Avvento, Ottava, Ferragosto Antico|Feriae Augusti, Calendimaggio, Sennori|Sartiglia, Palio di Siena, Redentore, Sensa, Perdonanza Celestiniana, Infiorata, Giubileo, Purim, Sukkot, Shavuot, Eid al-Adha, Mawlid, Ashura, Tanabata, Obon, Chuseok, Songkran, Kwanzaa, Juneteenth, Giorno della Marmotta, Pi Greco Day",
        100: "Lupercali, Saturnali, Baccanali, Lemuria, Samhain, Beltane, Imbolc, Lughnasadh, Yule, Ostara, Inti Raymi, Loy Krathong, Thaipusam, Hornbill, Up Helly Aa, Sechselauten, Scoppio del Carro"
      }
    },
    {
      id: "oscar_film_famosi",
      pack: "pop_game",
      prompt: "Nomina un film celebre della storia del cinema (live-action)",
      tiers: {
        10: "Titanic, Avatar, Il Padrino, Star Wars|Guerre Stellari, Il Signore degli Anelli, Harry Potter, Jurassic Park, Ritorno al Futuro, Matrix, Il Gladiatore, Forrest Gump, Pulp Fiction, Inception, Interstellar, Avengers|Avengers Endgame, La Vita è Bella, Joker, Oppenheimer",
        15: "Natale sul Nilo, Vacanze di Natale, Fantozzi, Sharknado",
        30: "Le Ali della Libertà, Schindler's List, Il Cavaliere Oscuro, Fight Club, Seven, Il Silenzio degli Innocenti, Quei Bravi Ragazzi|Goodfellas, Taxi Driver, The Wolf of Wall Street, Shutter Island, Django Unchained, Bastardi Senza Gloria, Kill Bill, Salvate il Soldato Ryan, Lo Squalo, E.T., Indiana Jones, Terminator, Alien, Blade Runner, Rocky, Rambo, Scarface, Shining, Arancia Meccanica, 2001 Odissea nello Spazio, Psycho, Casablanca, Via col Vento, Pirati dei Caraibi, Spider-Man, Barbie, Dune, Parasite, Nuovo Cinema Paradiso, La Grande Bellezza, La Dolce Vita, C'era una Volta il West, Il Buono il Brutto il Cattivo, Amici Miei, Tre Uomini e una Gamba",
        60: "Apocalypse Now, Full Metal Jacket, Platoon, Il Cacciatore, Toro Scatenato, Casinò, The Departed, C'era una Volta in America, Per un Pugno di Dollari, 8 e Mezzo, Amarcord, Ladri di Biciclette, Roma Città Aperta, Il Gattopardo, Mediterraneo, Il Postino, Perfetti Sconosciuti, Chiamami col Tuo Nome, La Strada, Quarto Potere|Citizen Kane, Vertigo|La Donna che Visse Due Volte, La Finestra sul Cortile, Gli Uccelli, Qualcuno Volò sul Nido del Cuculo, Amadeus, Braveheart, Trainspotting, Il Grande Lebowski, Fargo, Non è un Paese per Vecchi, Truman Show, Se Mi Lasci Ti Cancello, L'Attimo Fuggente, Will Hunting, American Beauty, Requiem for a Dream, Donnie Darko, Memento, The Prestige, La La Land, Whiplash, Everything Everywhere All at Once, Mad Max Fury Road, La Cosa, Halloween, L'Esorcista, Ritorno al Futuro",
        85: "I Sette Samurai, Rashomon, Ran, Il Settimo Sigillo, Il Posto delle Fragole, Persona, Stalker, Solaris, Andrei Rublev, Fino all'Ultimo Respiro, I 400 Colpi, Metropolis, M il Mostro di Dusseldorf, Nosferatu, Viale del Tramonto|Sunset Boulevard, A Qualcuno Piace Caldo, L'Appartamento, Cantando Sotto la Pioggia, Sentieri Selvaggi, Lawrence d'Arabia, Dottor Stranamore, Barry Lyndon, Mulholland Drive, Velluto Blu, Eraserhead, Brazil, I Figli degli Uomini, Il Petroliere|There Will Be Blood, Magnolia, Boogie Nights, In the Mood for Love, Oldboy, Memorie di un Assassino, La Città di Dio, Il Labirinto del Fauno, Roma, Povere Creature, La Zona d'Interesse, Indagine su un Cittadino al di Sopra di Ogni Sospetto, Il Sorpasso, I Soliti Ignoti, La Grande Guerra, L'Albero degli Zoccoli",
        100: "Satantango, Le Armonie di Werckmeister, Va' e Vedi, Lo Specchio, La Passione di Giovanna d'Arco, Ordet, Diario di un Curato di Campagna, Au Hasard Balthazar, Playtime, Viaggio a Tokyo, Ugetsu|I Racconti della Luna Pallida, Harakiri, La Condizione Umana, Yi Yi, A Brighter Summer Day, El Topo, La Montagna Sacra, Aguirre Furore di Dio, Fitzcarraldo, Paris Texas, Il Cielo sopra Berlino, Salvatore Giuliano, Le Mani sulla Città, Io la Conoscevo Bene"
      }
    },
    {
      id: "alberi_bosco_frutto",
      pack: "geo_nat",
      prompt: "Nomina una parte di una pianta o di un albero",
      tiers: {
        10: "Foglia, Radice, Tronco, Ramo, Fiore, Frutto, Seme, Corteccia, Petalo, Spina",
        15: "Legno, Erba, Terra, Ossigeno",
        30: "Stelo|Gambo, Chioma, Linfa, Polline, Pistillo, Stame, Bocciolo, Gemma, Bulbo, Tubero, Nocciolo, Buccia, Polpa, Ghianda, Pigna, Resina, Ago",
        60: "Clorofilla, Stoma, Sepalo, Corolla, Calice, Antera, Ovario, Nettare, Rizoma, Stolone, Viticcio, Fronda, Picciolo, Nervatura, Midollo, Cambio, Alburno, Durame, Baccello, Siliqua, Samara, Drupa, Bacca, Achenio",
        85: "Xilema, Floema, Meristema, Cotiledone, Endosperma, Tegumento, Pericarpo, Mesocarpo, Endocarpo, Epicarpo, Ricettacolo, Peduncolo, Brattea, Stipola, Lenticella, Cuffia Radicale, Pelo Radicale, Micorriza",
        100: "sclerenchima, Collenchima, Parenchima a Palizzata, Caspary|Banda del Caspary, Austorio, Pneumatoforo, Fillocladio, Cladodio, Sicono, Cipsela, Esperidio, Peponide"
      }
    },
    {
      id: "sportivi_leggendari",
      pack: "italia_food",
      prompt: "Nomina uno sportivo o atleta famoso (di qualsiasi epoca o sport)",
      tiers: {
        10: "Cristiano Ronaldo|Ronaldo, Lionel Messi|Messi, Diego Armando Maradona|Maradona, Pelé, Francesco Totti|Totti, Roberto Baggio|Baggio, Gianluigi Buffon|Buffon, Valentino Rossi, Michael Schumacher|Schumacher, Jannik Sinner|Sinner, Roger Federer|Federer, Rafael Nadal|Nadal, Novak Djokovic|Djokovic, Michael Jordan|Jordan, LeBron James, Kobe Bryant, Usain Bolt, Federica Pellegrini",
        15: "Capitan Tsubasa, Rocky Balboa, Saetta McQueen",
        30: "Paolo Maldini, Alessandro Del Piero|Del Piero, Andrea Pirlo, Fabio Cannavaro, Marco van Basten, Zinedine Zidane, Ronaldinho, Ronaldo il Fenomeno, Kylian Mbappé, Erling Haaland, Neymar, Zlatan Ibrahimovic, Lewis Hamilton, Max Verstappen, Charles Leclerc, Ayrton Senna, Niki Lauda, Marc Marquez, Pecco Bagnaia|Francesco Bagnaia, Giacomo Agostini, Matteo Berrettini, Carlos Alcaraz, Serena Williams, Marcell Jacobs, Gianmarco Tamberi, Pietro Mennea, Alberto Tomba, Sofia Goggia, Federica Brignone, Gregorio Paltrinieri, Thomas Ceccon, Simone Biles, Michael Phelps, Muhammad Ali, Mike Tyson, Stephen Curry, Shaquille O'Neal, Marco Belinelli, Danilo Gallinari, Paola Egonu, Yuri Chechi, Bebe Vio, Alex Zanardi, Marco Pantani, Fausto Coppi, Gino Bartali, Vincenzo Nibali, Tadej Pogacar",
        60: "Gigi Riva, Gianni Rivera, Sandro Mazzola, Giacinto Facchetti, Franco Baresi, Dino Zoff, Paolo Rossi, Johan Cruijff, Michel Platini, Franz Beckenbauer, George Best, Lev Jascin, Luka Modric, Andres Iniesta, Xavi, Thierry Henry, Fernando Alonso, Sebastian Vettel, Alain Prost, Juan Manuel Fangio, Gilles Villeneuve, Casey Stoner, Jorge Lorenzo, Loris Capirossi, Max Biaggi, Adriano Panatta, Nicola Pietrangeli, Jasmine Paolini, Flavia Pennetta, Francesca Schiavone, Bjorn Borg, John McEnroe, Pete Sampras, Andre Agassi, Steffi Graf, Carl Lewis, Jesse Owens, Eliud Kipchoge, Armand Duplantis, Sara Simeoni, Fiona May, Deborah Compagnoni, Gustav Thoeni, Dominik Paris, Massimiliano Rosolino, Domenico Fioravanti, Tania Cagnotto, Vanessa Ferrari, Valentina Vezzali, Arianna Errigo, Aldo Montano, Nino Benvenuti, Primo Carnera, Rocky Marciano, Floyd Mayweather, Manny Pacquiao, Magic Johnson, Larry Bird, Kareem Abdul-Jabbar, Nikola Jokic, Luka Doncic, Dino Meneghin, Andrea Zorzi, Lorenzo Bernardi, Eddy Merckx, Jonas Vingegaard, Filippo Ganna, Tiger Woods, Tom Brady, Jonah Lomu, Sergio Parisse",
        85: "Giuseppe Meazza, Silvio Piola, Valentino Mazzola, Gaetano Scirea, Marco Tardelli, Bruno Conti, Roberto Mancini, Gianluca Vialli, Ferenc Puskas, Alfredo Di Stefano, Eusebio, Garrincha, Socrates, Tazio Nuvolari, Alberto Ascari, Michele Alboreto, Jim Clark, Jackie Stewart, Marco Simoncelli, Angel Nieto, Kevin Schwantz, Wayne Rainey, Mats Wilander, Ivan Lendl, Guillermo Vilas, Martina Navratilova, Billie Jean King, Emil Zatopek, Abebe Bikila, Haile Gebrselassie, Sergei Bubka, Dick Fosbury, Jonathan Edwards, Livio Berruti, Gelindo Bordin, Stefano Baldini, Ondina Valla, Manuela Di Centa, Stefania Belmondo, Kristian Ghedina, Klaus Dibiasi, Novella Calligaris, Jury Chechi, Igor Cassina, Edoardo Mangiarotti, Reinhold Messner, Walter Bonatti, Agostino Straulino, Felice Gimondi, Francesco Moser, Giuseppe Saronni, Ottavio Bottecchia, Wilt Chamberlain, Bill Russell, Tim Duncan, Dirk Nowitzki, Wayne Gretzky, Babe Ruth, Shohei Ohtani, Kelly Slater, Tony Hawk, Nadia Comaneci, Aleksandr Karelin",
        100: "Dorando Pietri, Luigi Beccali, Adolfo Consolini, Abdon Pamich, Gabriella Dorio, Alberto Cova, Franco Nones, Maurilio De Zolt, Zeno Colò, Eugenio Monti, Cesare Rubini, Romeo Menti, Virginio Rosetta, Learco Guerra, Costante Girardengo, Alfonsina Strada, Libero Liberati, Tarquinio Provini, Jarno Saarinen, Paavo Nurmi, Lasse Viren, Viktor Saneev, Jan Zelezny, Irena Szewinska, Fanny Blankers-Koen, Ferenc Csik, Sonja Henie, Eric Heiden, Ingemar Stenmark, Matti Nykanen, Drazen Petrovic, Arvydas Sabonis, Valerij Charlamov, Don Bradman, Jahangir Khan, Eddy Ottoz"
      }
    },
    {
      id: "cose_nello_spazio_scifi",
      pack: "space_sci",
      prompt: "Nomina un film, serie o videogioco ambientato nello spazio",
      tiers: {
        10: "Star Wars|Guerre Stellari, Interstellar, Avatar, Alien, Guardiani della Galassia, Star Trek, Gravity, Wall-E, Among Us, Halo, Mass Effect, Dune",
        15: "E.T., Men in Black, Transformers, Superman",
        30: "2001 Odissea nello Spazio, Apollo 13, Sopravvissuto|The Martian, Arrival, Passengers, Armageddon, Il Quinto Elemento, Prometheus, Solaris, Moon, Ad Astra, First Man, Il Pianeta del Tesoro, Buzz Lightyear|Lightyear, Futurama, The Mandalorian, The Expanse, Battlestar Galactica, Doctor Who, No Man's Sky, Starfield, Dead Space, Destiny, Metroid, Starcraft, Outer Wilds, Kerbal Space Program",
        60: "Event Horizon|Punto di Non Ritorno, Sunshine, Contact, Gattaca, Starship Troopers|Fanteria dello Spazio, Total Recall|Atto di Forza, Il Pianeta delle Scimmie, Barbarella, Flash Gordon, Serenity|Firefly, Stargate, Babylon 5, Red Dwarf, Lost in Space, For All Mankind, Foundation|Fondazione, Cowboy Bebop, Planetes, Space Invaders, Asteroids, Galaga, FTL|Faster Than Light, Eve Online, Elite Dangerous, Stellaris, Homeworld, Prey, System Shock, Alien Isolation, Returnal, Helldivers|Helldivers 2, Astroneer, Space Engineers, Ratchet & Clank, Star Fox",
        85: "Silent Running|2002 La Seconda Odissea, Dark Star, Il Pianeta Proibito|Forbidden Planet, Ultimatum alla Terra, Enemy Mine|Il Mio Nemico, Outland|Atmosfera Zero, Lifeforce, Pandorum, High Life, Aniara, Prospect, Cargo, Europa Report, Coherence, Farscape, Lexx, Andromeda, Space 1999|Spazio 1999, UFO, Capitan Harlock, Galaxy Express 999, Gundam, Macross, Legend of the Galactic Heroes, Space Station 13, RimWorld, Dyson Sphere Program, Sins of a Solar Empire, X4 Foundations, Wing Commander, Freespace, Chorus, Everspace, Hardspace Shipbreaker, Observation, Deliver Us The Moon, Signalis",
        100: "Kin-dza-dza, Ikarie XB 1, Sul Globo d'Argento|On the Silver Globe, Terrore nello Spazio, La Decima Vittima, Starcrash, Il Pianeta Selvaggio|La Planète Sauvage, Les Maîtres du Temps, Starflight, Star Control 2, Master of Orion, Escape Velocity, Sid Meier's Alpha Centauri, Tacoma, Voices of the Void, Duskers, Barotrauma, Citizen Sleeper, Ixion"
      }
    },
    {
      id: "feste_giochi_infanzia",
      pack: "italia_food",
      prompt: "Nomina un gioco da cortile o passatempo tradizionale per bambini",
      tiers: {
        10: "Nascondino, Acchiapparella|Ce l'hai, Un Due Tre Stella, Campana|Settimana, Salto della Corda, Rubabandiera, Mosca Cieca, Strega Comanda Colore, Palla Avvelenata|Dodgeball, Girotondo, Biglie, Lego",
        15: "Fortnite, PlayStation, Tablet, TikTok",
        30: "Rialzo, Strega Ghiaccio|Belle Statuine, Guardie e Ladri, Lupo Mangiafrutta, Regina Reginella, telefono Senza Fili|Telefono Senza Fili, Sasso Carta Forbici|Morra Cinese, Pari o Dispari, Braccio di Ferro, Elastico, Hula Hoop, Yo-Yo, Trottola, Aquilone, Bolle di Sapone, Altalena, Scivolo, Sabbièra, Figurine|Scambio Figurine, Shangai|Mikado, Palla Prigioniera, Tiro alla Fune, Corsa coi Sacchi",
        60: "Quattro Cantoni, Palla Muro, Tedesca, Portiere Volante, Torello, Cavallina, Carriola, Schiaffo del Soldato, Mano Calda, Battaglia di Cuscini, Costruire un Fortino, Treccine, Piste per le Biglie, Tappi|Corsa coi Tappi, Cerbottana, Fionda, Aeroplanino di Carta, Barchetta di Carta, Origami, Pasta di Sale, Pongo|Didò, Subbuteo, Meccano, Tamagotchi, Beyblade, Bambole, Soldatini",
        85: "Lippa, Ruzzola, Morra, Piastrelle, Cinque Pietre|Aliossi, Gioco del Cerchio, Diabolo, Bilboquet, Kendama, Caleidoscopio, Zootropio, Gioco della Campana a Chiocciola, Palla Tabellone, Roverino, Bandiera Genovese, Spacca Mattoni, Scalpo, Mondo",
        100: " Sussi, Pandolo, Fiolet, Rebatta, Tsàn, Palla Eh, Trucco da Terra, Borella, Gioco dei Noccioli, Battimuro, Nizarda"
      }
    },
    {
      id: "elementi_meteo_natura",
      pack: "geo_nat",
      prompt: "Nomina un fenomeno atmosferico, meteorologico o naturale",
      tiers: {
        10: "Pioggia, Neve, Grandine, Vento, Temporale, Fulmine|Saetta, Tuono, Nebbia, Arcobaleno, Sole, Nuvola, Uragano, Tornado|Tromba d'Aria, Terremoto, Tsunami",
        15: "Pioggia di Rane, Apocalisse, Fine del Mondo",
        30: "Rugiada, Brina, Ghiaccio, Gelata, Tormenta|Bufera di Neve, Acquazzone, Pioggerella, Monsone, Tifone, Ciclone, Bora, Scirocco, Maestrale, Libeccio, Tramontana, Grecale, Levante, Ponente, Afa, Canicola, Siccità, Alluvione, Frana, Valanga|Slavina, Eruzione Vulcanica, Marea, Aurora Boreale, Eclissi",
        60: "Foschia, Caligine, Galaverna, Calabrosa, Nevischio, Graupel, Pioggia Gelata, Fulmine Globulare, Tromba Marina, Haboob|Tempesta di Sabbia, Ghibli, Föhn|Favonio, Brezza, Aliseo, Jet Stream|Corrente a Getto, Anticiclone, Bassa Pressione, Inversione Termica, Miraggio|Fata Morgana, Alone Solare, Parelio|Cane Solare, Raggio Verde, Geyser, Fumarola, Solfatara, Bradisismo",
        85: "Fuoco di Sant'Elmo, Spettro di Brocken, Gloria, Arco Circumzenitale, Nubi Lenticolari, Nubi Mammatus, Nubi Nottilucenti, Virga, Downburst, Microburst, Supercella, Derecho, Medicane, El Niño, La Niña, Vortice Polare, Pioggia di Sangue|Pioggia Rossa, Neve d'Anguria, Fulmine Catatumbo, Penitenzi|Penitentes, Bioluminescenza Marina",
        100: "Spettro Rosso|Sprite, Getto Blu|Blue Jet, Elfo Atmosferico|ELVES, Arcobaleno Lunare|Moonbow, Arcobaleno di Nebbia|Fogbow, Brinicle|Dito della Morte, Fiori di Ghiaccio, Capelli di Pele, Lacrime di Pele, Lahar, Piroclasto, Seiche|Sessa, Morning Glory"
      }
    },
    {
      id: "dessert_frutta_secca_gelato",
      pack: "italia_food",
      prompt: "Nomina un gusto classico o famoso di gelato in gelateria",
      tiers: {
        10: "Cioccolato, Fragola, Limone, Vaniglia, Crema, Nocciola, Pistacchio, Stracciatella, Fior di Latte|Fiordilatte, Caffè, Cocco, Menta, Puffo, Bacio, Amarena",
        15: "Acqua, Pollo, Pizza",
        30: "Zuppa Inglese, Tiramisù, Gianduia, Nutella, Cioccolato Fondente, Cioccolato Bianco, Yogurt, Frutti di Bosco, Lampone, Mango, Melone, Anguria, Pesca, Banana, Ananas, Mandorla, Noce, Pinolo, Malaga, Torrone, Croccantino, Caramello Salato|Caramello, Biscotto|Cookies, Oreo, Kinder, Cassata, Spagnola, Variegato all'Amarena",
        60: "Zabaione, Crema Fiorentina|Buontalenti, Crema Catalana, Panna Cotta, Mascarpone, Ricotta e Fichi, Ricotta e Pere, Setteveli, Sacher, Rocher, Raffaello, Snickers, After Eight, Liquirizia, Cannella, Zenzero, Tè Matcha|Matcha, Sesamo Nero, Marron Glacé|Castagna, Fico, Maracuja|Frutto della Passione, Pompelmo Rosa, Mandarino, Bergamotto, Mela Verde, Pera, Mora, Mirtillo, Ribes",
        85: "Pino Mugo, Lavanda, Rosa, Violetta, Gelsomino, Fiori di Sambuco, Basilico, Rosmarino, Olio d'Oliva, Gorgonzola, Parmigiano, Zafferano, Mosto, Vin Santo, Passito, Birra, Spritz, Mojito, Malaga Antico, Crema di Santa Fina, Bacio di Dama, Panera Genovese, Tartufo Nero, Puffo Naturale alla Spirulina",
        100: "Pera Volpina, Giuggiola, Corbezzolo, Mirto Sardo, Fico d'India dell'Etna, Chinotto di Savona, Mandorla d'Avola, Nocciola Piemonte IGP, Cipolla di Tropea Caramellata, Agliata Dolce, Pane Segale e Burro"
      }
    },
    {
      id: "mobili_arredamento",
      pack: "italia_food",
      prompt: "Nomina un mobile o complemento d'arredo della casa",
      tiers: {
        10: "Tavolo, Sedia, Divano, Letto, Armadio, Comodino, Scrivania, Libreria, Poltrona, Specchio, Lampada|Lampadario, Tappeto, Tenda, Mensola, Credenza, Scarpiera",
        15: "Pavimento, Muro, Soffitto, Finestra",
        30: "Cassettiera|Comò, Tavolino, Sgabello, Panca|Panchina, Pouf, Chaise Longue, Letto a Castello, Culla, Materasso, Cabina Armadio, Vetrina, Madia, Cristalliera, Mobile TV, Consolle, Appendiabiti|Attaccapanni, Portaombrelli, Orologio a Pendolo, Quadro, Vaso, Cuscino, Coperta, Piantana, Abat-jour, Scaffale",
        60: "Divano Letto, Futon, Amaca, Dondolo, Sedia a Dondolo, Cassapanca, Baule, Secrétaire, Ribalta, Scrittoio, Toeletta|Specchiera, Paravento|Separé, Servomuto, Portariviste, Carrello Bar, Isola Cucina, Penisola, Credenzone, Plataia|Piattaia, Angoliera, Boiserie, Caminetto, Stufa, Comodino Sospeso, Baldacchino",
        85: "Bergère, Dormeuse, Méridienne, Capitonnè|Chesterfield, Ottomana, Prie-Dieu|Inginocchiatoio, Étagère, Guéridon, Trumeau, Canterano, Stipo, Settimino, Chiffonnier, Credenza Arte Povera, Savonarola, Dantesca, Sgabello Tolix, Wassily, Barcelona, Eames Lounge",
        100: "Genoise, Bonheur-du-jour, Davenport, Credenza a Doppio Corpo, Cassone Nuziale, Arcile, Madia Impastatrice, Panchetto, Trespolo, Cantoria, Letto a Barca, Alcova"
      }
    },
    {
      id: "supercattivi_cinema_fumetti",
      pack: "pop_game",
      prompt: "Nomina un cattivo (villain) famoso di film, fumetti o cartoni",
      tiers: {
        10: "Joker, Thanos, Darth Vader, Voldemort, Sauron, Loki, Malefica, Ursula, Scar, Crudelia De Mon, Capitan Uncino, Jafar, Ade, Magneto, Lex Luthor, Green Goblin|Goblin, Venom, Bowser",
        15: "Gargamella, Plankton, Wile E. Coyote, Team Rocket",
        30: "Bane, Enigmista|Riddler, Pinguino, Due Facce, Harley Quinn, Poison Ivy, Spaventapasseri, Ra's al Ghul, Deathstroke, Darkseid, General Zod, Doomsday, Sinestro, Black Adam, Ultron, Kang, Dottor Destino|Doctor Doom, Galactus, Teschio Rosso|Red Skull, Kingpin, Dottor Octopus, Mysterio, Electro, Sandman, Carnage, Hela, Killmonger, Palpatine, Darth Maul, Kylo Ren, Generale Grievous, Saruman, Gollum, Smaug, Piton, Bellatrix Lestrange, Gaston, Grimilde|Regina Cattiva, Matrigna di Cenerentola, Dottor Facilier, Madre Gothel, Yzma, Ade, Syndrome, Lotso, Hopper, Vecna, Pennywise, Freddy Krueger, Jason Voorhees, Michael Myers, Hannibal Lecter, Terminator, Agent Smith",
        60: "Apocalisse|Apocalypse, Sinistro|Mister Sinister, Sabretooth, Juggernaut|Fenomeno, Mefisto, Dormammu, Gorr, Alto Evoluzionario, Ego, Ronan, Modok, Bullseye, Taskmaster, Kraven, Avvoltoio, Lizard, Shocker, Black Manta, Ocean Master, Reverse-Flash| Anti-Flash, Brainiac, Bizarro, Lobo, Cheetah, Hush, Corte dei Gufi, Homelander| Patriota, Omni-Man, Freezer|Frieza, Cell, Majin Bu, Dio Brando, Kira|Light Yagami, Madara Uchiha, Pain, Orochimaru, Aizen, Muzan, Sukuna, Griffith, Re Ghiaccio, Bill Cipher, Azula, Ozai, Megatron, Skeletor, Shredder, Dottor Male, Hans Landa, Anton Chigurh, Gustavo Fring, Vaas, Sephiroth, Albert Wesker, Ganondorf",
        85: "Annihilus, Mangog, Knull, Maestro, Kang il Conquistatore, Beyonder|Arcano, Molecola, Onslaught, Arcade, Purple Man|Kilgrave, Hobgoblin, Camaleonte, Morlun, Trigon, Nekron, Anti-Monitor, Superboy-Prime, Atrocitus, Larfleeze, Vandal Savage, Solomon Grundy, Calendar Man, Hugo Strange, Professor Pyg, Toyman, Metallo, Parasite, Mongul, Starro, Aku, Lich, Belos, Toffee, Horde Prime, Nox, Yoshikage Kira, Pucci, Funny Valentine, Meruem, Chrollo, Hisoka, Johan Liebert, Makima, Padre|Il Padre, Shou Tucker, Bondrewd, Ragyo Kiryuin, Kefka, Handsome Jack, Glados, SHODAN, Dagoth Ur, Gaunter O'Dimm",
        100: "Stilt-Man, Big Wheel, Paste-Pot Pete, Turner D. Century, Asbestos Lady, Condiment King, Kite Man, Polka-Dot Man, Bat-Mite, Mister Mxyzptlk, Matter-Eater, Ambush Bug, Snowflame, Marquise of Death, Monarch, Judge Death, Nemesis the Warlock, Maldoror, XANA, Rubilax, Qilby, Desty Nova, Friend|L'Amico, Legato Bluesummers"
      }
    },
    {
      id: "fiumi_laghi_italiani",
      pack: "geo_nat",
      prompt: "Nomina un lago d'Italia o del mondo",
      tiers: {
        10: "Lago di Garda|Garda, Lago Maggiore|Verbano, Lago di Como|Lario, Lago Trasimeno|Trasimeno, Lago di Bolsena|Bolsena, Lago di Bracciano|Bracciano, Lago d'Iseo|Iseo, Lago Vittoria, Loch Ness",
        15: "Mar Caspio, Mar Morto, Lago dei Cigni",
        30: "Lago d'Orta|Orta, Lago di Lugano|Ceresio, Lago di Varese, Lago d'Idro, Lago di Ledro, Lago di Molveno, Lago di Braies, Lago di Carezza, Lago di Resia, Lago di Caldaro, Lago di Misurina, Lago di Albano|Castel Gandolfo, Lago di Nemi, Lago di Vico, Lago di Lesina, Lago di Varano, Lago Omodeo, Lago di Ginevra|Lemano, Lago di Costanza, Lago Balaton, Lago Superiore, Lago Michigan, Lago Huron, Lago Erie, Lago Ontario, Lago Titicaca, Lago Baikal, Lago Tanganica",
        60: "Lago di Mergozzo, Lago di Viverone, Lago di Candia, Lago di Avigliana, Lago di Pusiano, Lago di Annone, Lago di Endine, Lago di Mezzola, Lago di Tovel, Lago di Levico, Lago di Caldonazzo, Lago di Alleghe, Lago di Santa Croce, Lago di Sauris, Lago di Cavazzo, Lago di Massaciuccoli, Lago di Bilancino, Lago di Chiusi, Lago di Piediluco, Lago di Scanno, Lago di Barrea, Lago del Turano, Lago del Salto, Lago di Campotosto, Lago del Matese, Lago Ampollino, Lago Arvo, Lago di Pergusa, Lago Coghinas, Lago Flumendosa, Lago Ladoga, Lago Onega, Lago di Bled, Lago di Ohrid, Lago Malawi|Niassa, Lago Ciad, Lago Turkana, Gran Lago Salato, Lago Tahoe, Lago Crater, Lago Nicaragua, Lago Maracaibo",
        85: "Lago del Moncenisio, Lago della Rovina, Lago del Mucrone, Lago di Monate, Lago di Comabbio, Lago del Segrino, Lago di Montorfano, Lago di Garlate, Lago Moro, Lago di Fimon, Lago di Dobbiaco, Lago di Anterselva, Lago Verde, Lago Santo, Lago Baccio, Lago Scaffaiolo, Lago di Pilato, Lago di Posta Fibreno, Lago di Fondi, Lago di Sabaudia, Lago Laceno, Lago di Monticchio, Lago Cecita, Lago di Piana degli Albanesi, Lago di Ancipa, Lago di Baratz, Lago Vättern, Lago Vänern, Lago Saimaa, Lago Inari, Lago Peipus, Lago di Scutari, Lago Van, Lago di Urmia, Lago Issyk-Kul, Lago Balkhash, Lago Qinghai, Lago Biwa, Lago Eyre, Lago Taupo, Lago Winnipeg, Grande Lago degli Orsi, Grande Lago degli Schiavi, Lago Athabasca, Lago Vostok",
        100: "Lago d'Arpy, Lago Blu di Cervinia, Lago delle Streghe, Lago d'Antrona, Lago del Barbellino, Lago della Vacca, Lago di Bordaglia, Lago di Fusine, Lago della Ninfa, Lago di Fiastra, Lago Sinizzo, Lago Pantaniello, Lago Maulazzo, Lago Biviere di Cesarò, Lago Natron, Lago Kivu, Lago Mweru, Lago Bangweulu, Lago Khanka, Lago Tonlé Sap, Lago Toba, Lago Argentino, Lago Nahuel Huapi, Lago Poopó, Lago Pingualuit"
      }
    },
    {
      id: "marche_tecnologia",
      pack: "space_sci",
      prompt: "Nomina un marchio di elettronica, computer, smartphone o videogiochi",
      tiers: {
        10: "Apple, Samsung, Xiaomi, Huawei, Sony, Nintendo, Microsoft, Google, LG, Asus, Acer, HP, Lenovo, Dell, Philips, Nokia",
        15: "Olivetti, Brionvega, Commodore, Atari",
        30: "Motorola, Oppo, Honor, Realme, Vivo, OnePlus, Nothing, BlackBerry, HTC, Ericsson, Panasonic, Toshiba, Sharp, Fujitsu, MSI, Razer, Alienware, Logitech, Corsair, Kingston, SanDisk, Western Digital, Seagate, Intel, AMD, Nvidia, Qualcomm, Canon, Nikon, GoPro, DJI, Bose, JBL, Sennheiser, Marshall, Beats, Dyson, Bosch, Siemens, Braun, Whirlpool, Electrolux, Sega, Valve, PlayStation, Xbox",
        60: "ZTE, Meizu, Poco, Redmi, Nubia, RedMagic, Fairphone, Alcatel, Wiko, Garmin, Fitbit, Polar, Suunto, TomTom, Fujifilm, Olympus, Pentax, Leica, Hasselblad, Polaroid, Kodak, Ricoh, Epson, Brother, Xerox, BenQ, ViewSonic, AOC, Gigabyte, ASRock, Zotac, EVGA, Cooler Master, NZXT, Noctua, Seasonic, Thermaltake, HyperX, SteelSeries, Roccat, Thrustmaster, Fanatec, Elgato, Wacom, Bang & Olufsen, Bowers & Wilkins, Sonos, Harman Kardon, Audio-Technica, Shure, AKG, Pioneer, Yamaha, Roland, Korg, Casio, Citizen, Seiko, Texas Instruments, IBM, Cisco, TP-Link, Netgear, Fritz!Box, Ubiquiti, Synology, Arduino, Raspberry Pi",
        85: "Sinclair, Amiga, Neo Geo, SNK, NEC, Bandai, Tamagotchi, Palm, Psion, Compaq, Gateway, Packard Bell, Silicon Graphics|SGI, Sun Microsystems, Next|NeXT, DEC, 3dfx, Matrox, Sound Blaster|Creative, Plextor, Iomega, Maxtor, OCZ, Lian Li, Fractal Design, Be Quiet, Arctic, Keychron, Ducky, Focal, Klipsch, Kef, Denon, Marantz, Technics, Nakamichi, McIntosh, Genelec, Behringer, Moog, Teenage Engineering, Analogue, Framework, Steam Deck, Ayaneo, Anbernic, Retroid, Mivar, Geloso, Voxson",
        100: "Phonola, Irradio, Magnadyne, Seleco, Autovox, CGE, Marelli, Ducati Energia, Acorn, Oric, Dragon 32, Vectrex, ColecoVision, Intellivision, WonderSwan, PC Engine, Sharp X68000, FM Towns, BeBox, Symbolics, Cray, Osborne, Kaypro, Nagra, Revox, Studer, Buchla"
      }
    },
    {
      id: "parti_astronave_auto",
      pack: "space_sci",
      prompt: "Nomina un componente di un'auto, di un aereo o di un'astronave",
      tiers: {
        10: "Motore, Ruota|Pneumatico|Gomma, Volante, Freno, Acceleratore, Frizione, Cambio, Sedile, Cintura di Sicurezza, Specchietto, Faro, Parabrezza, Tergicristallo, Batteria, Portiera, Bagagliaio, Ala, Elica, Razzo, Casco",
        15: "Clacson, Autoradio, Tappetino, Portabicchieri",
        30: "Marmitta|Scarico, Radiatore, Pistone, Cilindro, Candela, Carburatore, Filtro, Alternatore, Ammortizzatore, Molla, Cerchione, Paraurti, Cofano, Tettuccio, Finestrino, Cruscotto, Tachimetro, Contagiri, Airbag, Freno a Mano, Pedale, Serbatoio, Antenna, Turbina, Reattore, Timone, Carrello d'Atterraggio, Cabina di Pilotaggio|Cockpit, Scatola Nera, Paracadute, Scudo Termico, Pannello Solare, Propulsore",
        60: "Albero a Camme, Albero Motore, Biella, Valvola, Testata, Guarnizione, Coppa dell'Olio, Cinghia di Distribuzione, Turbocompressore|Turbo, Intercooler, Catalizzatore, Differenziale, Semiasse, Giunto, Cardano, Scatola dello Sterzo, Cremagliera, Pinza Freno, Disco Freno, Pastiglia, Servosterzo, ABS, ESP, Centralina, Bobina, Fusibile, Spinterogeno, Alettone|Spoiler, Minigonna, Estrattore, Fusoliera, Flaps|Ipersostentatori, Alettoni, Stabilizzatore, Pitot|Tubo di Pitot, Altimetro, Orizzonte Artificiale, Giroscopio, Ugello, Camera di Combustione, Stadio, Modulo Lunare, Cupola, Airlock|Camera di Equilibrio",
        85: "Volano Bimassa, Spingidisco, Sincronizzatore, Ripartitore di Coppia, Torsen, Giunto Omocinetico, Barra Antirollio, Braccio Oscillante, Silent Block, Mozzo, Cuscinetto, Debimetro, Sonda Lambda, Valvola EGR, Filtro Antiparticolato|FAP, Iniettore, Common Rail, Collettore, Wastegate, Pop-off, Carter, Monoscocca, Halo, DRS, Winglet, Slats, Deriva, Nacelle|Gondola Motore, APU, Avionica, Transponder, Giroscopio a Momento di Controllo|CMG, Ruota di Reazione, Propulsore Ionico, Motore Hall, Scudo Whipple, Umbilical|Cavo Ombelicale",
        100: "Desmodromico, Variatore di Fase, Corpo Farfallato, Punteria Idraulica, Bronzina, Raschiaolio, Prigioniero, Albero Controrotante, Differenziale Autobloccante Lamellare, Panhard|Barra Panhard, Watt|Parallelogramma di Watt, De Dion|Ponte De Dion, Turbopompa Criogenica, Rigeneratore Termico, Ablatore Fenolico, Sistema RCS, Sensore Stellare|Star Tracker, Magnetotorquer"
      }
    },
    {
      id: "capitali_mondo_extra_eu",
      pack: "geo_nat",
      prompt: "Nomina una capitale del mondo FUORI dall'Europa",
      tiers: {
        10: "Washington|Washington D.C., Tokyo, Pechino|Beijing, Il Cairo|Cairo, Buenos Aires, Brasilia, Città del Messico, Ottawa, Canberra, Nuova Delhi|New Delhi, Seul|Seoul, Bangkok",
        15: "New York, Sydney, Rio de Janeiro, Dubai, Istanbul",
        30: "L'Avana|Avana, Lima, Santiago|Santiago del Cile, Bogotà, Caracas, Quito, Montevideo, Rabat, Algeri, Tunisi, Tripoli, Nairobi, Pretoria, Città del Capo, Dakar, Addis Abeba, Gerusalemme, Tel Aviv, Beirut, Damasco, Baghdad, Teheran, Riad, Doha, Abu Dhabi, Giacarta|Jakarta, Manila, Hanoi, Singapore, Kuala Lumpur, Taipei, Wellington",
        60: "Panama|Città di Panama, San José, Città del Guatemala, San Salvador, Tegucigalpa, Managua, Santo Domingo, Kingston, Port-au-Prince, Nassau, La Paz, Sucre, Asuncion, Georgetown, Paramaribo, Luanda, Maputo, Harare, Lusaka, Kampala, Dar es Salaam, Kigali, Accra, Abuja, Abidjan, Yaoundé, Kinshasa, Antananarivo, Mogadiscio, Khartoum, Amman, Mascate, Kuwait City, Sana'a, Kabul, Islamabad, Dacca|Dhaka, Kathmandu, Colombo, Katmandu, Astana, Tashkent, Ulan Bator|Ulaanbaatar, Pyongyang, Phnom Penh, Vientiane",
        85: "Belmopan, Bridgetown, Castries, Roseau, Saint George's, Basseterre, Kingstown, Port of Spain, Praia, Bissau, Conakry, Freetown, Monrovia, Bamako, Ouagadougou, Niamey, N'Djamena, Bangui, Libreville, Brazzaville, Malabo, Sao Tomé, Windhoek, Gaborone, Maseru, Mbabane, Lilongwe, Moroni, Victoria, Port Louis, Gibuti, Asmara, Giuba|Juba, Dodoma, Yamoussoukro, Gitega, Manama, Bishkek, Dushanbe, Ashgabat, Thimphu, Naypyidaw, Bandar Seri Begawan, Dili, Suva, Port Moresby, Apia, Nuku'alofa",
        100: "Ngerulmud, Palikir, Majuro, Tarawa Sud, Funafuti, Yaren, Honiara, Port Vila, Nouakchott, Porto-Novo, Lomé, Banjul, Sri Jayawardenepura Kotte, Putrajaya, Bloemfontein, Nusantara"
      }
    },
    {
      id: "danze_balli",
      pack: "pop_game",
      prompt: "Nomina un ballo o uno stile di danza",
      tiers: {
        10: "Danza Classica|Balletto, Hip Hop, Breakdance, Salsa, Bachata, Tango, Valzer, Samba, Cha Cha Cha, Flamenco, Reggaeton, Twist, Macarena, Pizzica, Tarantella",
        15: "Ballo del Qua Qua, YMCA, Gangnam Style, Moonwalk",
        30: "Danza Contemporanea, Danza Moderna, Tip Tap|Tap Dance, Jazz|Modern Jazz, Charleston, Boogie-Woogie, Swing, Lindy Hop, Rock and Roll, Rumba, Mambo, Merengue, Paso Doble, Foxtrot, Quickstep, Jive, Polka, Mazurka, Quadriglia, Can-Can, Danza del Ventre, Capoeira, Zumba, Twerk, Balli di Gruppo, Liscio, Sirtaki, Hula",
        60: "Voguing, Waacking, Locking, Popping, Krumping, House Dance, Electro Dance|Tecktonik, Shuffle, Jumpstyle, C-Walk, Lambada, Kizomba, Zouk, Cumbia, Forró, Bolero, Milonga, Gavotta, Minuetto, Sarabanda, Giga, Pavana, Saltarello, Tammurriata, Furlana, Monferrina, Trescone, Ballu Tundu, Danza Irlandese, Cossack|Hopak, Bharatanatyam, Kathak, Bollywood, Haka, Pole Dance, Burlesque",
        85: "Butoh, Contact Improvisation, Gaga, Danza Sufi|Dervisci Rotanti, Kabuki, Noh, Nihon Buyo, Legong, Kecak, Bhangra, Kuchipudi, Odissi, Morris Dance, Sardana, Jota, Sevillanas, Cueca, Marinera, Chacarera, Malambo, Frevo, Maxixe, Cakewalk, Shimmy, Jitterbug, Balboa, Shag, Hustle, Danza delle Spade",
        100: "N'dop, Zaouli, Eskista, Cham, Tinikling, Singkil, Dabke, Lezginka, Khorumi, Zeibekiko, Pentozali, Ndlamu, Resia|Ballo Resiano, Bal da Sabre, Spadonari, Baìo"
      }
    },
    {
      id: "creature_fantasy_horror",
      pack: "pop_game",
      prompt: "Nomina una creatura tipica dei mondi fantasy o horror",
      tiers: {
        10: "Vampiro, Lupo Mannaro|Licantropo, Zombie|Zombi, Fantasma|Spettro, Strega, Drago, Elfo, Nano, Orco, Goblin, Troll, Gigante, Fata, Sirena, Unicorno, Scheletro, Demone, Mummia, Alieno",
        15: "Babbo Natale, Befana, Uomo Nero, Slenderman",
        30: "Hobbit|Mezzuomo, Gnomo, Folletto, Leprecauno, Banshee, Golem, Gargoyle, Grifone, Ippogrifo, Fenice, Pegaso, Centauro, Minotauro, Ciclope, Idra, Kraken, Chimera, Basilisco, Manticora, Viverna, Negromante, Lich, Ghoul, Poltergeist, Wendigo, Yeti|Uomo delle Nevi, Bigfoot|Sasquatch, Mostro di Frankenstein, Dracula, Mutante, Mannaro, Sirenetta, Ninfa, Driade, Ent|Uomo Albero",
        60: "Coboldo, Bugbear, Gnoll, Ogre, Ettin, Tiefling, Dragonide, Drow|Elfo Oscuro, Halfling, Changeling|Mutaforma, Doppelganger, Mimic, Beholder, Mind Flayer|Illithid, Gelatina Ocra|Cubo Gelatinoso, Owlbear|Orsogufo, Tarrasque, Balrog, Nazgul|Spettro dell'Anello, Warg, Striga, Leshen, Djinn|Genio, Efreet, Rakshasa, Naga, Lamia, Arpia, Succube, Incubo, Revenant, Wight, Wraith, Chupacabra, Mothman|Uomo Falena, Loch Ness|Nessie, Leviatano, Cthulhu, Kaiju|Godzilla",
        85: "Slaad, Aboleth, Displacer Beast|Belva Distorcente, Rust Monster|Mostro Ruggine, Bulette, Umber Hulk, Githyanki, Modron, Flumph, Kenku, Tabaxi, Aarakocra, Firbolg, Draugr, Fomoriano, Redcap, Kelpie, Selkie, Puca, Dullahan|Cavaliere Senza Testa, Nuckelavee, Barghest, Segugio Nero, Rusalka, Kikimora, Baba Yaga, Koschei, Vodyanoy, Strigoi, Nosferatu, Jiangshi, Rokurokubi, Yuki-onna, Noppera-bo, Skinwalker, Jackalope, Jersey Devil, Shoggoth, Deep One|Abissale, Mi-Go, Nyarlathotep",
        100: "False Hydra, Ropers, Chuul, Otyugh, Remorhaz, Yrthak, Catoblepas, Leucrotta, Peryton, Bonnacon, Anfisbena, Monopode|Sciapode, Blemmi, Cinocefalo, Almiraj, Wolpertinger, Skvader, Hidebehind, Fearsome Critter, Squonk, Tatzelwurm, Badalisc, Mazapégul, Aguana, Linchetto, Monaciello"
      }
    },
    {
      id: "materie_scolastiche",
      pack: "italia_food",
      difficulty: "easy",
      prompt: "Nomina una materia scolastica o universitaria",
      tiers: {
        10: "Matematica, Italiano, Storia, Geografia, Inglese, Scienze, Educazione Fisica|Ginnastica|Motoria, Arte|Disegno, Musica, Religione, Francese, Spagnolo, Fisica, Chimica, Informatica",
        15: "Ricreazione, Intervallo, Educazione Civica",
        30: "Latino, Greco, Filosofia, Biologia, Astronomia, Scienze della Terra, Tecnologia|Tecnica, Diritto, Economia, Psicologia, Sociologia, Pedagogia, Storia dell'Arte, Letteratura, Tedesco, Russo, Cinese, Geometria, Algebra, Statistica",
        60: "Elettronica, Elettrotecnica, Meccanica, Topografia, Estimo, Ragioneria, Merceologia, Agraria, Anatomia, Fisiologia, Biochimica, Genetica, Astrofisica, Antropologia, Archeologia, Filologia, Linguistica, Semiotica, Logica, Estetica, Teologia",
        85: "Papirologia, Paleografia, Numismatica, Epigrafia, Glottologia, Ermeneutica, Econometria, Attuaria, Geodesia, Petrografia, Sismologia, Cristallografia, Meccatronica, Bioingegneria, Neuroscienze",
        100: "Sfragistica, Diplomatica, Codicologia, Araldica, Briologia, Micologia, Tassonomia, Metrica, Prosodia, Ecdotica"
      }
    },
    {
      id: "oggetti_scuola_ufficio",
      pack: "italia_food",
      difficulty: "easy",
      prompt: "Nomina un oggetto di cancelleria, scuola o ufficio",
      tiers: {
        10: "Penna, Matita, Gomma, Temperino|Temperamatite, Righello, Quaderno, Libro, Zaino, Astuccio, Diario, Forbici, Colla, Scotch|Nastro Adesivo, Evidenziatore, Pennarello, Foglio|Carta",
        15: "Banco, Cattedra, Lavagna, Gesso",
        30: "Compasso, Goniometro, Squadra, Calcolatrice, Spillatrice|Cucitrice, Graffetta|Clip, Post-it, Bianchetto|Correttore, Cartellina, Raccoglitore, Busta, Francobollo, Timbro, Calendario, Agenda, Blocco Note, Penna Stilografica, Pastello, Acquerelli, Pennello, Cartoncino, Puntina",
        60: "Perforatore, Levapunti, Fermacarte, Taglierino|Cutter, Tempera, Carboncino, Chinà|Inchiostro di China, Carta Carbone, Carta Millimetrata, Carta Lucida, Etichettatrice, Plastificatrice, Distruggidocumenti, Lavagna Luminosa, Proiettore, Valigetta, Portapenne, Segnalibro, Copertina",
        85: "Curvilineo, Normografo, Pantografo, Regolo Calcolatore, Ceralacca, Sigillo, Calamaio, Pennino, Carta Assorbente, Tagliacarte, Pressacarte, Rubrica, Schedario, Dymo",
        100: "Stilo, Poligrafo, Ciclostile, Mimeografo, Tecnigrafo, Rapidograph, Puntasecca, Bulino, Gomma Pane, Sfumino"
      }
    },
    {
      id: "ossa_scheletro",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Nomina un osso specifico dello scheletro umano",
      tiers: {
        10: "Cranio, Femore, Tibia, Costola|Costa, Colonna Vertebrale|Vertebra, Mandibola, Mascella, Bacino, Omero, Radio, Ulna, Clavicola, Scapola, Rotula|Patella, Sterno",
        15: "Dente, Cartilagine, Spina Dorsale",
        30: "Perone|Fibula, Falange, Carpo, Metacarpo, Tarso, Metatarso, Coccige, Osso Sacro|Sacro, Atlante, Epistrofeo, Zigomo|Osso Zigomatico, Osso Nasale, Osso Frontale, Osso Parietale, Osso Occipitale, Osso Temporale, Calcagno, Astragalo",
        60: "Martello, Incudine, Staffa, Ioide|Osso Ioide, Sfenoide, Etmoide, Vomere, Palatino, Lacrimale, Ileo, Ischio, Pube, Scafoide, Semilunare, Piramidale, Pisiforme, Trapezio, Trapezoide, Capitato, Uncinato, Navicolare, Cuboide, Cuneiforme",
        85: "Manubrio dello Sterno, Processo Xifoideo, Acromion, Processo Coracoideo, Grande Trocantere, Malleolo, Olecrano, Acetabolo, Condilo, Sesamoide, Cornetto Nasale|Turbinato",
        100: "Osso Wormiano|Osso Suturale, Osso Trigonum, Fabella, Osso Centrale del Carpo, Osso Inka"
      }
    },
    {
      id: "filosofi_pensatori",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Nomina un filosofo o pensatore celebre della storia",
      tiers: {
        10: "Socrate, Platone, Aristotele, Friedrich Nietzsche|Nietzsche, Karl Marx|Marx, Immanuel Kant|Kant, Cartesio|René Descartes, Sigmund Freud|Freud, Sant'Agostino|Agostino, San Tommaso|Tommaso d'Aquino",
        15: "Confucio, Buddha, Seneca, Marco Aurelio",
        30: "Pitagora, Talete, Eraclito, Parmenide, Democrito, Epicuro, Zenone, Diogene, Arthur Schopenhauer|Schopenhauer, Georg Wilhelm Friedrich Hegel|Hegel, Søren Kierkegaard|Kierkegaard, Jean-Jacques Rousseau|Rousseau, Voltaire, John Locke, Thomas Hobbes, David Hume, Baruch Spinoza|Spinoza, Gottfried Wilhelm Leibniz|Leibniz, Blaise Pascal, Jean-Paul Sartre|Sartre, Simone de Beauvoir, Hannah Arendt, Martin Heidegger|Heidegger, Ludwig Wittgenstein|Wittgenstein, Karl Popper, Benedetto Croce, Giambattista Vico, Giordano Bruno",
        60: "Anassimandro, Anassimene, Empedocle, Anassagora, Protagora, Gorgia, Plotino, Epitteto, Lucrezio, Cicerone, Boezio, Guglielmo di Ockham|Ockham, Pietro Abelardo, Averroè, Avicenna, Erasmo da Rotterdam, Tommaso Moro, Francesco Bacone, Montesquieu, Diderot, Johann Gottlieb Fichte, Friedrich Schelling, Ludwig Feuerbach, Auguste Comte, John Stuart Mill, Jeremy Bentham, Henri Bergson, Edmund Husserl, Bertrand Russell, Michel Foucault, Jacques Derrida, Albert Camus, Theodor Adorno, Jürgen Habermas, Antonio Gramsci, Giovanni Gentile, Norberto Bobbio, Umberto Galimberti, Massimo Cacciari",
        85: "Senofane, Melisso, Leucippo, Carneade, Pirrone, Sesto Empirico, Porfirio, Giamblico, Proclo, Scoto Eriugena, Anselmo d'Aosta, Duns Scoto, Marsilio Ficino, Pico della Mirandola, Tommaso Campanella, Bernardino Telesio, Nicolas Malebranche, Giordano Bruno, George Berkeley, Giandomenico Romagnosi, Antonio Rosmini, Vincenzo Gioberti, Carlo Cattaneo, Max Weber, Walter Benjamin, Herbert Marcuse, Max Horkheimer, Hans-Georg Gadamer, Emmanuel Lévinas, Gilles Deleuze, Slavoj Zizek, Zygmunt Bauman, Emil Cioran, Simone Weil",
        100: "Alcidamante, Antifonte, Crizia, Prodico, Ippia, Aristippo, Antistene, Crantore, Enesidemo, Agrippa, Numenio, Damascio, Simplicio, Roscellino, Sigeri di Brabante, Niccolò Cusano, Pietro Pomponazzi, Jacopo Zabarella, Arnold Geulincx, Johann Georg Hamann, Friedrich Jacobi, Karl Jaspers, Maurice Merleau-Ponty, Paul Ricoeur, Richard Rorty, Saul Kripke, Hilary Putnam, Willard Van Orman Quine, Carlo Michelstaedter, Piero Martinetti, Enzo Paci"
      }
    },
    {
      id: "imperatori_romani",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Nomina un imperatore romano",
      tiers: {
        10: "Augusto|Ottaviano, Nerone, Caligola, Traiano, Adriano, Marco Aurelio, Costantino, Commodo, Claudio, Tiberio, Vespasiano, Tito, Diocleziano",
        15: "Giulio Cesare, Romolo, Romolo Augustolo",
        30: "Domiziano, Antonino Pio, Caracalla, Settimio Severo, Aureliano, Teodosio, Giustiniano, Massimino il Trace, Gallieno, Giuliano|Giuliano l'Apostata, Galba, Otone, Vitellio, Nerva, Lucio Vero, Eliogabalo, Alessandro Severo, Massenzio",
        60: "Pertinace, Didio Giuliano, Geta, Macrino, Filippo l'Arabo, Decio, Valeriano, Claudio il Gotico, Probo, Caro, Carino, Numeriano, Massimiano, Costanzo Cloro, Galerio, Licinio, Costante, Costanzo II, Valentiniano I, Valente, Graziano, Onorio, Arcadio, Valentiniano III, Maggioriano",
        85: "Treboniano Gallo, Emiliano, Quintillo, Tacito, Floriano, Severo II, Massimino Daia, Gioviano, Valentiniano II, Eugenio, Costantino III, Giovino, Petronio Massimo, Avito, Libio Severo, Antemio, Olibrio, Glicerio, Giulio Nepote, Zenone, Anastasio",
        100: " Pescennio Nigro, Clodio Albino, Diadumeniano, Gordiano I, Gordiano II, Gordiano III, Pupieno, Balbino, Ostiliano, Volusiano, Salonino, Postumo, Tetrico, Carausio, Alletto, Magnenzio, Vetranione, Procopio, Magno Massimo, Prisco Attalo, Giovanni Primicerio"
      }
    },
    {
      id: "compositori_classici",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Nomina un compositore di musica classica o d'opera",
      tiers: {
        10: "Wolfgang Amadeus Mozart|Mozart, Ludwig van Beethoven|Beethoven, Johann Sebastian Bach|Bach, Antonio Vivaldi|Vivaldi, Giuseppe Verdi|Verdi, Giacomo Puccini|Puccini, Fryderyk Chopin|Chopin, Pëtr Il'ič Čajkovskij|Tchaikovsky|Cajkovskij, Gioachino Rossini|Rossini, Ennio Morricone",
        15: "Leonardo da Vinci, Pavarotti, Andrea Bocelli",
        30: "Richard Wagner|Wagner, Johannes Brahms|Brahms, Franz Schubert|Schubert, Robert Schumann|Schumann, Franz Liszt|Liszt, Claude Debussy|Debussy, Maurice Ravel|Ravel, Igor Stravinskij|Stravinsky, Georg Friedrich Händel|Handel, Franz Joseph Haydn|Haydn, Vincenzo Bellini|Bellini, Gaetano Donizetti|Donizetti, Pietro Mascagni, Ruggero Leoncavallo, Claudio Monteverdi, Niccolò Paganini, Gustav Mahler, Richard Strauss, Antonín Dvořák, Edvard Grieg, Sergej Rachmaninov, Dmitrij Šostakovič|Shostakovich, Sergej Prokof'ev, Ludovico Einaudi, Hans Zimmer",
        60: "Domenico Scarlatti, Alessandro Scarlatti, Arcangelo Corelli, Tomaso Albinoni, Giovanni Battista Pergolesi, Luigi Boccherini, Muzio Clementi, Luigi Cherubini, Arrigo Boito, Ottorino Respighi, Amilcare Ponchielli, Umberto Giordano, Francesco Cilea, Nino Rota, Luciano Berio, Luigi Nono, Giovanni Pierluigi da Palestrina, Henry Purcell, Jean-Philippe Rameau, Jean-Baptiste Lully, Christoph Willibald Gluck, Felix Mendelssohn, Hector Berlioz, Georges Bizet, Camille Saint-Saëns, Gabriel Fauré, Erik Satie, Modest Musorgskij, Nikolaj Rimskij-Korsakov, Aleksandr Borodin, Bedřich Smetana, Jean Sibelius, Béla Bartók, Arnold Schönberg, George Gershwin, Leonard Bernstein, Philip Glass",
        85: "Carlo Gesualdo|Gesualdo da Venosa, Girolamo Frescobaldi, Giacomo Carissimi, Giuseppe Tartini, Baldassare Galuppi, Giovanni Paisiello, Domenico Cimarosa, Gaspare Spontini, Saverio Mercadante, Alfredo Catalani, Ferruccio Busoni, Ildebrando Pizzetti, Gian Francesco Malipiero, Alfredo Casella, Goffredo Petrassi, Luigi Dallapiccola, Bruno Maderna, Giacinto Scelsi, Salvatore Sciarrino, Dietrich Buxtehude, Georg Philipp Telemann, Carl Maria von Weber, César Franck, Anton Bruckner, Hugo Wolf, Aleksandr Skrjabin, Leoš Janáček, Manuel de Falla, Isaac Albéniz, Heitor Villa-Lobos, Aaron Copland, Benjamin Britten, Olivier Messiaen, Pierre Boulez, Karlheinz Stockhausen, György Ligeti, Arvo Pärt, John Cage",
        100: "Jacopo Peri, Giulio Caccini, Emilio de' Cavalieri, Francesco Cavalli, Antonio Cesti, Alessandro Stradella, Pietro Locatelli, Francesco Geminiani, Giovanni Battista Sammartini, Niccolò Piccinni, Antonio Salieri, Simone Mayr, Giuseppe Martucci, Franco Alfano, Riccardo Zandonai, Ermanno Wolf-Ferrari, Guillaume de Machaut, Josquin Desprez, Orlando di Lasso, Thomas Tallis, William Byrd, Heinrich Schütz, Marin Marais, François Couperin, Karol Szymanowski, Bohuslav Martinů, Iannis Xenakis, Krzysztof Penderecki, Witold Lutosławski, Morton Feldman, Conlon Nancarrow"
      }
    },
    {
      id: "stati_usa",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Nomina uno dei 50 Stati degli Stati Uniti d'America",
      tiers: {
        10: "California, Texas, Florida, New York, Hawaii, Alaska, Nevada, Washington, Arizona, Colorado, Illinois, Massachusetts, Ohio, Georgia, Virginia",
        15: "Miami, Los Angeles, Chicago, Hollywood, Porto Rico",
        30: "Alabama, Nuovo Messico|New Mexico, Oregon, Utah, Montana, Wyoming, Michigan, Pennsylvania, New Jersey, Carolina del Nord|North Carolina, Carolina del Sud|South Carolina, Tennessee, Kentucky, Louisiana, Mississippi, Missouri, Indiana, Minnesota, Wisconsin, Kansas, Oklahoma, Nebraska, Iowa, Maryland",
        60: "Maine, Vermont, New Hampshire, Connecticut, Rhode Island, Delaware, Virginia Occidentale|West Virginia, Arkansas, Dakota del Nord|North Dakota, Dakota del Sud|South Dakota, Idaho",
        85: "",
        100: ""
      }
    },
    {
      id: "deserti_mondo",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Nomina un deserto reale del mondo",
      tiers: {
        10: "Sahara, Gobi, Atacama, Mojave, Kalahari, Antartide|Deserto Antartico",
        15: "Deserto dei Tartari, Accona|Deserto di Accona",
        30: "Deserto Arabico, Rub' al-Khali, Sinai, Negev, Sonora, Chihuahua, Namib, Victoria|Gran Deserto Victoria, Gibson, Simpson, Thar, Taklamakan, Karakum, Kyzylkum, Siriano, Libico, Nubiano",
        60: "Gran Bacino|Great Basin, Deserto Dipinto|Painted Desert, Patagonico|Deserto della Patagonia, Sechura, Monte, Danakil|Dancalia, Dasht-e Kavir, Dasht-e Lut, Tanami, Gran Deserto Sabbioso, Artico",
        85: "Tabernas|Deserto di Tabernas, Błędów|Deserto di Bledow, Piscinas, Ordos, Lop, Registan, Thal, Cholistan, Rann di Kutch, Chalbi, Karoo, Richtersveld, Strzelecki, Tirari, Pedirka, Black Rock, Alvord",
        100: "Accona, Bardenas Reales, Monegros, Oleshky, Ryn, Betpak-Dala, Ustyurt, Muyunkum, Badain Jaran, Tengger, Mu Us, Qaidam, Siloli, La Guajira, Médanos de Coro, Jalapão, Kaokoveld, Nyiri"
      }
    },
    {
      id: "valute_monete",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Nomina una valuta o moneta del mondo (attuale o storica)",
      tiers: {
        10: "Euro, Dollaro|Dollaro Statunitense, Sterlina, Yen, Franco Svizzero, Lira|Lira Italiana, Rublo, Peso, Yuan|Renminbi, Bitcoin",
        15: "Oro, Carta di Credito, Moneta del Monopoly",
        30: "Dollaro Canadese, Dollaro Australiano, Corona Svedese, Corona Norvegese, Corona Danese, Zloty, Fiorino|Fiorino Ungherese, Rupia|Rupia Indiana, Won, Real|Real Brasiliano, Lira Turca, Dirham, Riyal, Dinaro, Shekel, Marco Tedesco, Franco Francese, Peseta, Dracma, Scudo, Ducato",
        60: "Lev Bulgaro, Leu Rumeno, Corona Ceca, Kuna, Lek Albanese, Grivnia|Hryvnia, Baht Thailandese, Dong Vietnamita, Rupia Indonesiana, Ringgit, Peso Filippino, Dollaro di Singapore, Dollaro di Hong Kong, Dollaro Neozelandese, Rand Sudafricano, Naira, Scellino, Peso Messicano, Peso Argentino, Peso Cileno, Peso Colombiano, Sol Peruviano, Bolivar, Sesterzio, Denario, Talento, Doblone, Zecchino",
        85: "Forint, Lari Georgiano, Dram Armeno, Manat, Tenge, Som, Tugrik, Taka, Rupia Pakistana, Ngultrum, Kyat, Kip, Riel, Pataca, Ariary, Birr, Cedi, Pula, Kwacha, Kwanza, Metical, Lilangeni, Ouguiya, Dalasi, Quetzal, Cordoba, Balboa, Lempira, Colon, Guarani, Boliviano, Gourde, Marengo, Carlino, Tari, Grosso, Soldo, Baiocco",
        100: "Kina, Vatu, Pa'anga, Tala, Rufiyaa, Nakfa, Franco CFA, Franco CFP, Dobra, Leone, Somoni, Franco Congolese, Solido Bizantino, Bezante, Augustale, Genovino, Ambrogino, Testone, Piastre, Tallero di Maria Teresa"
      }
    },
    {
      id: "vini_vitigni_italiani",
      pack: "italia_food",
      difficulty: "hard",
      prompt: "Nomina un vino DOC/DOCG o vitigno italiano",
      tiers: {
        10: "Chianti, Prosecco, Barolo, Amarone, Lambrusco, Brunello di Montalcino, Montepulciano|Montepulciano d'Abruzzo, Franciacorta, Pinot Grigio|Pinot, Moscato|Moscato d'Asti, Nero d'Avola, Primitivo|Primitivo di Manduria",
        15: "Tavernello, Spumante, Champagne, Vino Bianco",
        30: "Barbaresco, Barbera, Nebbiolo, Dolcetto, Arneis|Roero Arneis, Gavi, Valpolicella, Ripasso, Soave, Bardolino, Lugana, Gewürztraminer|Traminer, Müller-Thurgau, Lagrein, Teroldego, Ribolla Gialla, Friulano|Tocai, Vermentino, Sangiovese, Nobile di Montepulciano, Bolgheri|Sassicaia, Morellino di Scansano, Vernaccia di San Gimignano, Verdicchio, Passerina, Pecorino, Orvieto, Sagrantino di Montefalco, Frascati, Falanghina, Greco di Tufo, Fiano di Avellino, Taurasi, Aglianico, Negroamaro, Salice Salentino, Cirò, Etna Rosso, Marsala, Passito di Pantelleria, Cannonau",
        60: "Gattinara, Ghemme, Carema, Boca, Bramaterra, Freisa, Grignolino, Ruchè, Timorasso, Erbaluce di Caluso, Brachetto d'Acqui, Sforzato di Valtellina|Sfursat, Inferno, Sassella, Oltrepò Pavese, Bonarda, Gutturnio, Pignoletto, Albana di Romagna, Custoza, Recioto, Raboso, Picolit, Schioppettino, Refosco, Malvasia, Vitovska, Rossese di Dolceacqua, Pigato, Ormeasco, Sciacchetrà, Carmignano, Pomino, Montecucco, Rosso Conero, Lacrima di Morro d'Alba, Rosso Piceno, Cesanese, Est! Est!! Est!!!, Tintilia, Cerasuolo d'Abruzzo, Trebbiano, Castel del Monte, Nero di Troia, Susumaniello, Magliocco, Gaglioppo, Cerasuolo di Vittoria, Frappato, Nerello Mascalese, Grillo, Catarratto, Zibibbo,Inzolia, Carignano del Sulcis, Monica di Sardegna, Nuragus, Vernaccia di Oristano",
        85: "Fara, Lessona, Sizzano, Pelaverga di Verduno, Nascetta, Vespolina, Croatina, Groppello, Marzemino, Nosiola, Schiava, Kerner, Sylvaner, Vespaiolo, Durello, Torcolato, Fior d'Arancio, Terrano, Tazzelenghe, Pignolo, Bianchello del Metauro, Ciliegiolo, Pugnitello, Grechetto, Torgiano, Gamay del Trasimeno, Bellone, Cacchione, Biancolella, Forastera, Piedirosso, Lacryma Christi, Asprinio d'Aversa, Pallagrello, Casavecchia, Pampanuto, Bombino, Verdeca, Minutolo, Mantonico, Pecorello, Perricone, Carricante, Minnella,Malvasia delle Lipari, Faro, Mamertino, Bovale, Nasco, Semidano, Torbato, Cagnulari",
        100: "Avanà, Becuet, Baratuciat, Blanc de Morgex|Prié Blanc, Fumin, Petit Rouge, Cornalin, Mayolet, Vuillermin, Rossola, Pignola, Merlara, Enantio, Foja Tonda, Casetta, Recantina, Grapariol, Boschera, Ucelùt, Scimiscià, Pollera Nera, Barsaglina, Foglia Tonda, Colorino, Mammolo, Orpicchio, Centesimino, Famoso, Longanesi|Bursôn, Sagrantino Passito, Caprettone, Catalanesca, Fenile, Ripoli, Ginestra, Sciascinoso, Tintore di Tramonti, Coda di Volpe, Notardomenico, Ottavianello, Prunesta, Nocera, Nieddera, Girò, Caddiu, Arvisionadu"
      }
    },

    // ==================== MEGA SET EXTRA (+30 CATEGORIE: FACILI, MEDIE E DIFFICILI) ====================
    {
      id: "animali_fattoria_domestici",
      pack: "geo_nat",
      difficulty: "easy",
      prompt: "Nomina un animale domestico o da fattoria",
      tiers: {
        10: "Cane, Gatto, Mucca|Vacca, Maiale, Pecora, Capra, Cavallo, Gallina|Pollo, Gallo, Coniglio, Asino, Anatra, Oca, Pesce Rosso, Criceto",
        15: "Unicorno, Drago, Scimmia, Maialino Nano",
        30: "Tacchino, Faraona, Quaglia, Piccione, Canarino, Pappagallo, Cocorita, Porcellino d'India|Cavia, Tartaruga, Furetto, Mulo, Bardotto, Bufalo, Toro, Vitello, Agnello, Pulcino, Maialino",
        60: "Alpaca, Lama, Struzzo, Pavone, Cigno, Fagiano, Cincillà, Gerbillo, Ratto Domestico, Topolino, Degù, Riccio Africano, Gechi|Geco Leopardino, Drago Barbuto, Axolotl, Ape Domestica, Baco da Seta",
        85: "Bantam, Anatra Muta, Oca di Tolosa, Capra Tibetana, Capra Girgentana, Pecora Sarda, Cinta Senese, Chianina, Piemontese, Frisona, Cavallo Avelignese|Haflinger, Cavallo Murgese, Asino dell'Amiata",
        100: "Zebù, Yak Domestico, Banteng, Gayal, Maiale Mangalica, Gallina Moroseta, Gallina Padovana, Coniglio d'Angora, Coniglio Gigante di Fiandra, Colomba Viaggiatrice, Cane della Prateria"
      }
    },
    {
      id: "cose_in_bagno",
      pack: "italia_food",
      difficulty: "easy",
      prompt: "Nomina un oggetto o prodotto che si trova normalmente in bagno",
      tiers: {
        10: "Spazzolino, Dentifricio, Sapone|Saponetta, Shampoo, Asciugamano, Carta Igienica, Specchio, Doccia, Vasca|Vasca da Bagno, Lavandino, Water|WC, Bidet, Phon|Asciugacapelli, Pettine, Spazzola",
        15: "Paperella di Gomma, Cellulare|Smartphone, Rivista",
        30: "Bagnoschiuma, Balsamo, Deodorante, Profumo, Rasoio, Schiuma da Barba, Dopobarba, Crema Viso|Crema, Cotton Fioc, Filo Interdentale, Collutorio, Accappatoio, Tappetino, Bilancia, Lavatrice, Cesto dei Panni, Scopino, Dispenser, Pinzette, Tagliaunghie, Forbicine, Lima per Unghie, Piastra per Capelli, Spugna",
        60: "Scrub, Maschera Viso, Tonico, Siero, Acqua Micellare, Struccante, Dischetti di Cotone, Burrocacao, Smalto, Acetone, Cerotto, Disinfettante, Termometro, Sali da Bagno, Bomba da Bagno, Guanto di Crine, Pietra Pomice, Specchio Ingranditore, Portaspazzolini, Portasapone, Tenda da Doccia, Soffione, Rubinetto, Scarico, Sturalavandini, Deodorante Ambiente",
        85: "Idropulsore, Nettalingua, Pennello da Barba, Rasoio a Mano Libera, Allume di Rocca, Talco|Borotalco, Olio di Argan, Olio di Mandorle, Bigodini, Diffusore, Epilatore, Ceretta, Lampada Specchio, Scaldasalviette|Termoarredo, Tappo Vasca, Pedana Antiscivolo",
        100: "Luffa Naturale, Sapone di Aleppo, Sapone di Marsiglia, Ghassoul, Acqua di Rose, Brillantina, Cera per Baffi, Coramella, Portarotolo a Piantana, Vasino, Sgabello da Bagno"
      }
    },
    {
      id: "stanze_parti_casa",
      pack: "italia_food",
      difficulty: "easy",
      prompt: "Nomina una stanza, ambiente o parte strutturale di una casa",
      tiers: {
        10: "Cucina, Bagno, Camera da Letto|Camera, Salotto|Soggiorno, Ingresso, Corridoio, Balcone, Terrazzo|Terrazza, Giardino, Garage|Box, Cantina, Soffitta, Scala|Scale, Tetto, Muro, Pavimento, Finestra, Porta",
        15: "Bunker, Stanza Segreta, Piscina, Ascensore",
        30: "Sala da Pranzo, Studio, Cameretta, Ripostiglio|Sgabbuzzino, Lavanderia, Dispensa, Cabina Armadio, Veranda, Portico|Porticato, Cortile, Mansarda, Taverna, Seminterrato, Pianerottolo, Atrio, Anticamera, Disimpegno, Soffitto, Camino|Caminetto, Soglia, Davanzale, Persiana, Tapparella, Ringhiera",
        60: "Soppalco, Loggia, Patio, Pergolato, Gazebo, Serra, Rimessa, Legnaia, Centrale Termica, Caldaia|Locale Caldaia, Vano Scale, Androne, Chiostro, Ballatoio, Abbaino, Lucernario, Grondaia, Comignolo, Cornicione, Facciata, Zoccolino|Battiscopa, Architrave, Stipite, Trave, Pilastro, Colonna",
        85: "Bovindo|Bay Window, Erker, Altanà|Altana, Belvedere, Tinello, Salone, Sala Giochi, Palestra Domestica, Sauna, Caveau, Ghiacciaia, Sottoscala, Intercapedine, Vespaio, Solaio, Massetto, Controsoffitto, Parapetto, Balconata, Pensilina",
        100: "Impluvio, Tablino, Triclinio, Gineceo, Solarium, Orangerie, Giardino d'Inverno, Limonaia, Torretta, Colombaia, Passavivande, Montavivande, Bocca di Lupo, Cavedio, Chiostrina"
      }
    },
    {
      id: "cose_al_mare_spiaggia",
      pack: "italia_food",
      difficulty: "easy",
      prompt: "Nomina qualcosa che porti o trovi in spiaggia al mare",
      tiers: {
        10: "Ombrellone, Lettino, Sdraio, Asciugamano|Telo Mare, Costume|Costume da Bagno, Crema Solare, Occhiali da Sole, Ciabatte|Infradito, Cappello, Sabbia, Conchiglia, Secchiello, Paletta, Pallone, Racchettoni, Materassino, Maschera, Pinne",
        15: "Squalo, Medusa, Granchio, Gabbiano",
        30: "Borsa Mare, Frigo Portatile|Borsa Frigo, Borraccia, Braccioli, Salvagente, Ciambella, Boccaglio|Tubo, Cuscino Gonfiabile, Pareo, Bandana, Libro, Settimana Enigmistica, Cuffie, Cassa Bluetooth, Powerbank, Doccia, Cabina, Torretta del Bagnino, Bagnino, Pedalò, Sup|Stand Up Paddle, Canoa, Barca, Boe|Boa, Scoglio, Alga, Castello di Sabbia",
        60: "Doposole, Olio Abbronzante, Acqua Termale, Spray Antizanzare, Tenda da Spiaggia, Stuoia, Mollette per Asciugamano, Posacenere Portatile, Custodia Impermeabile, Scarpette da Scoglio, Muta, Retino, Rastrello, Formine, Frisbee, Aquilone, Tavola da Surf, Bodyboard, Boogie Board, Passerella, Chiosco, Pattino, Moscone, Bandiera Rossa, Bandiera Blu",
        85: "Vetro di Mare, Legno alla Deriva, Osso di Seppia, Posidonia, Stella Marina, Riccio di Mare, Paguro, Patella, Cicala di Mare, Capanno, Trabocco, Frangiflutti, Duna, Battigia, Risacca, Bagnasciuga, Ombraio, Lettino Prendisole, Amaca da Mare",
        100: "Bussola Subacquea, Boa Segnasub, Pallone da Beach Tennis, Telo in Microfibra, Sacca Stagna, Calzari in Neoprene, Gavitello, Bitta, Fanale di Molo, Palla Tamburello da Spiaggia"
      }
    },
    {
      id: "cose_in_supermercato",
      pack: "italia_food",
      difficulty: "easy",
      prompt: "Nomina un prodotto confezionato o reparto tipico del supermercato",
      tiers: {
        10: "Pasta, Pane, Latte, Uova, Zucchero, Sale, Farina, Olio, Burro, Biscotti, Patatine, Cioccolato, Acqua, Birra, Caffè, Riso, Tonno in Scatola, Passata di Pomodoro, Yogurt, Formaggio, Prosciutto, Detersivo, Carta Igienica",
        15: "Carrello, Cestino, Cassa, Scontrino",
        30: "Cereali, Fette Biscottate, Marmellata, Miele, Nutella|Crema Spalmabile, Merendine, Cracker, Grissini, Taralli, Pancarrè, Piadina, Pesto, Maionese, Ketchup, Senape, Aceto, Dado da Brodo, Legumi in Scatola, Piselli Surgelati, Pizza Surgelata, Bastoncini di Pesce, Gelato, Succhi di Frutta, Bibite, Tè Freddo, Camomilla, Sapone, Candeggina, Ammorbidente, Scottex|Carta da Cucina, Pellicola, Carta Forno, Alluminio, Sacchetti",
        60: "Lievito, Bicarbonato, Amido di Mais|Maizena, Pangrattato, Cous Cous, Polenta Istantanea, Zuppa Pronta, Ragù Pronto, Olive in Salamoia, Sottoli, Sottaceti, Cetriolini, Capperi, Acciughe, Sgombro, Carne in Scatola|Simmenthal, Tofu, Latte di Soia, Latte d'Avena, Panna da Cucina, Besciamella, Pasta Sfoglia, Pasta Brisée, Gnocchi Freschi, Tortellini Freschi, Sgrassatore, Anticalcare, Pastiglie Lavastoviglie, Spugnette, Panni Microfibra, Pile|Batterie, Lampadine",
        85: "Gastronomia, Macelleria, Pescheria, Ortofrutta, Panetteria, Surgelati, Salumeria, Enoteca, Parafarmacia, Casse Automatiche|Self Checkout, Bilancia Ortofrutta, Carta Fedeltà, Volantino, Sottocosto, Reparto Bio, Senza Glutine, Scaffale, Corsia",
        100: "Agar Agar, Lecitina di Soia, Farina di Ceci, Farina di Castagne, Farina Manitoba, Cremor Tartaro, Zucchero a Velo, Zucchero Muscovado, Sciroppo d'Acero, Melassa, Olio di Sesamo, Salsa di Soia, Salsa Worcestershire, Salsa Teriyaki, Tahina, Hummus"
      }
    },
    {
      id: "parti_corpo_esterne",
      pack: "space_sci",
      difficulty: "easy",
      prompt: "Nomina una parte visibile esterna del corpo umano",
      tiers: {
        10: "Testa, Occhio|Occhi, Naso, Bocca, Orecchio|Orecchie, Capelli, Collo, Spalla|Spalle, Braccio|Braccia, Mano|Mani, Dito|Dita, Petto, Pancia|Addome, Schiena, Gamba|Gambe, Ginocchio, Piede|Piedi, Labbra, Denti",
        15: "Ombelico, Sedere|Glutei, Ascella, Pomo d'Adamo",
        30: "Fronte, Guancia, Mento, Sopracciglia, Ciglia, Palpebra, Barba, Baffi, Gomito, Polso, Avambraccio, Palmo, Unghia|Unghie, Pollice, Indice, Medio, Anulare, Mignolo, Nocche, Fianco, Vita, Coscia, Polpaccio, Caviglia, Tallone, Alluce, Nuca, Tempia, Mascella",
        60: "Lobo dell'Orecchio, Padiglione Auricolare, Narice, Setto Nasale, Iride, Pupilla, Sclera, Gengiva, Palato, Ugola, Scapola, Clavicola, Sterno, Bicipite, Tricipite, Stinco, Collo del Piede, Pianta del Piede, Arco Plantare, Fossetta, Nei|Neo, Cuticola, Pori, Peli",
        85: "Filtro Labiale, Glabella, Trago, Antitrago, Elice, Frenulo, Eminentia Tenar, Fossa Poplitea|Cavo Popliteo, Tendine d'Achille, Malleolo, Lunula, Eponichio, Cresta Iliaca, Solco Nasolabiale, Commissura Labiale",
        100: "Cantus|Canto dell'Occhio, Caruncola Lacrimale, Tabacchiera Anatomica, Fossa Cubitale, Solco Sottomammario, Fossette di Venere, Protuberanza Occipitale, Tubercolo di Darwin, Plica Epicantica"
      }
    },
    {
      id: "attrezzi_lavoro_fai_da_te",
      pack: "italia_food",
      difficulty: "easy",
      prompt: "Nomina un attrezzo da lavoro, officina o fai-da-te",
      tiers: {
        10: "Martello, Cacciavite, Trapano, Sega, Pinza, Chiave Inglese, Metro, Forbici, Scala, Pennello, Rullo, Chiodo, Vite, Bullone, Nastro Isolante, Colla, Torcia",
        15: "Motosega, Martello Pneumatico, Saldatrice, Gru",
        30: "Tenaglia, Tronchese, Chiave a Brugola|Brugola, Chiave a Bussola, Chiave a Cricchetto, Livella, Bolla, Squadra, Lima, Raspa, Carta Vetrata, Pialla, Scalpello, Seghetto, Seghetto Alternativo, Smerigliatrice|Flessibile|Frullino, Avvitatore, Morsetto, Morsa, Cutter|Taglierino, Spatola, Cazzuola, Frattazzo, Pala, Badile, Piccone, Zappa, Rastrello, Carriola, Cesoie, Forbici da Potatura, Pistola per Colla a Caldo",
        60: "Calibro, Micrometro, Filo a Piombo, Trapano a Colonna, Tassellatore, Levigatrice, Pialla Elettrica, Fresatrice, Sega Circolare, Troncatrice, Compressore, Aerografo, Pistola Termica, Saldatore a Stagno, Tester|Multimetro, Cercafase, Spelafili, Crimpatrice, Rivettatrice, Graffatrice, Estrattore, Piede di Porco, Mazzetta, Mazza, Incudine, Mantice, Tornio",
        85: "Chiave Dinamometrica, Chiave a Pappagallo|Giratubi, Chiave a Stella, Chiave a Forchetta, Chiave a T, Maschio per Filettare, Filiera, Punta a Tazza, Fresa a Tazza, Bulino, Punzone, Cacciaspine, Compasso da Officina, Goniometro Digitale, Livella Laser, Distanziometro Laser, Rilevatore di Metalli, Paranco, Verricello, Cuneo, Ascia, Accetta, Roncola, Falce",
        100: "Sponderuola, Sgorbia, Bedano, Grauschietto|Graffietto, Succhiello, Menarola|Trapano a Mano, Rabot, Vastringa, Morsa da Banco, Incudine a Due Corni, Scuffina, Pialla a Denti, Strettoio a Vite, Cagna da Falegname, Giramaschi"
      }
    },
    {
      id: "brand_fast_food_catene",
      pack: "italia_food",
      difficulty: "easy",
      prompt: "Nomina una catena di fast food, caffetteria o ristoranti famosa",
      tiers: {
        10: "McDonald's|McDonalds, Burger King, KFC, Starbucks, Subway, Domino's|Domino's Pizza, Pizza Hut, Old Wild West, Roadhouse, Poke House, Autogrill",
        15: "Krusty Krab, Los Pollos Hermanos, Central Perk",
        30: "Five Guys, Wendy's, Taco Bell, Popeyes, Dunkin' Donuts|Dunkin, Krispy Kreme, Rossopomodoro, Spontini, Alice Pizza, La Piadineria, Löwengrube, Wiener Haus, America Graffiti, Grom, Venchi, Eataly, Panino Giusto, Miscusi, Pescaria, Da Michele, Sorbillo",
        60: "Shake Shack, In-N-Out, Chipotle, Chick-fil-A, Arby's, Sonic, Dairy Queen, Panda Express, Little Caesars, Papa John's, Nando's, Pret a Manger, Greggs, Costa Coffee, Tim Hortons, Hard Rock Cafe, Hooters, TGI Fridays, Outback Steakhouse, Olive Garden, Denny's, IHOP, Cioccolatitaliani, Doppio Malto, Kebhouze, Flower Burger, Billy Tacos, Trapizzino, Berberè, Fradiavolo",
        85: "Carl's Jr, Hardee's, Jack in the Box, Whataburger, Culver's, Raising Cane's, Zaxby's, Bojangles, Wingstop, Jersey Mike's, Jimmy John's, Firehouse Subs, Panera Bread, Cheesecake Factory, Cracker Barrel, Waffle House, Red Lobster, Jollibee, Yoshinoya, Mos Burger, Quick, Paul, Vapiano, Nordsee, Telepizza, 100 Montaditos, Burgez, Bun Burgers, Toast Amore",
        100: "White Castle, Checkers, Rally's, Del Taco, El Pollo Loco, Wienerschnitzel, Church's Chicken, Long John Silver's, Captain D's, Steak 'n Shake, Freddy's, Portillo's, Cook Out, Wimpy, Burghy, Italy & Italy, Spizzico, Brek, Ciao Ristorante"
      }
    },
    {
      id: "dispositivi_tecnologici",
      pack: "space_sci",
      difficulty: "easy",
      prompt: "Nomina un dispositivo o apparecchio tecnologico di uso quotidiano",
      tiers: {
        10: "Smartphone|Cellulare|Telefono, Computer|PC, Tablet, Televisore|TV, Smartwatch, Cuffie|Auricolari, Mouse, Tastiera, Monitor|Schermo, Stampante, Console, PlayStation, Xbox, Nintendo Switch, Router|Modem, Powerbank, Caricabatterie",
        15: "Telecomando, Sveglia, Calcolatrice, Torcia",
        30: "Laptop|Portatile, Fotocamera|Macchina Fotografica, Videocamera, Webcam, Microfono, Cassa Bluetooth|Altoparlante, Soundbar, Proiettore, Chiavetta USB, Hard Disk|SSD, Lettore eBook|Kindle, Drone, Visore VR, Assistente Vocale|Alexa, Termostato Smart, Robot Aspirapolvere, Navigatore GPS, Radio, Giradischi, Lettore DVD, Decoder, Scannner|Scanner, Fax",
        60: "Scheda Video|GPU, Processore|CPU, Scheda Madre, Memoria RAM, Alimentatore, Nas|NAS, Switch di Rete, Ripetitore Wi-Fi, Scheda SD, Adattatore, Hub USB, Tavoletta Grafica, E-reader, Action Cam|GoPro, Gimbal, Ring Light, Walkie-Talkie, Cercapersone, Lettore MP3|iPod, Walkman, Discman, Videoregistratore|VHS, Segreteria Telefonica, Pos|POS, Lettore Codici a Barre, Metal Detector",
        85: "Raspberry Pi, Arduino, Oscilloscopio, Stazione Meteo Digitale, Sveglia con Proiezione, Cornice Digitale, Traduttore Istantaneo, Penna Ottica, Lettore Smart Card, Token Bancario, Smartwatch Subacqueo, Ciclocomputer, Fascia Cardio, Ecoscandaglio, Telemetro Laser, Visore Notturno, Termocamera, Stampante 3D",
        100: "Palmtop, Pocket PC, MiniDisc, LaserDisc, Betamax, Registratore DAT, Polaroid Istantanea, Macchina Fotografica Stenopeica, Sintetizzatore Modulare, Sequencer MIDI, Drum Machine, Campionatore, Teletype, Modem 56k"
      }
    },
    {
      id: "emozioni_sentimenti",
      pack: "pop_game",
      difficulty: "easy",
      prompt: "Nomina un'emozione, un sentimento o uno stato d'animo",
      tiers: {
        10: "Felicità|Gioia, Tristezza, Rabbia, Paura, Amore, Odio, Sorpresa, Disgusto, Ansia, Noia, Invidia, Gelosia, Vergogna, Orgoglio, Speranza, Calma|Serenità",
        15: "Fame, Sonno, Stress, Imbarazzo",
        30: "Entusiasmo, Euforia, Allegria, Nostalgia, Malinconia, Solitudine, Rimorso, Rimpianto, Senso di Colpa, Frustrazione, Delusione, Stupore, Meraviglia, Curiosità, Empatia, Compassione, Gratitudine, Affetto, Tenerezza, Passione, Fiducia, Diffidenza, Sospetto, Panico, Terrore, Orrore, Disperazione, Rassegnazione, Soddisfazione, Sollievo",
        60: "Ammirazione, Venerazione, Devozione, Estasi, Beatitudine, Appagamento, Ottimismo, Pessimismo, Cinismo, Apatia, Indifferenza, Rancore, Risentimento, Vendetta, Disprezzo, Ripugnanza, Indignazione, Esasperazione, Irritazione, Fastidio, Impazienza, Inquietudine, Angoscia, Tormento, Sconforto, Sgomento, Smarrimento, Confusione, Esitazione, Perplessità, Timidezza, Pudore, Umiliazione",
        85: "Saudade, Weltschmerz, Schadenfreude, Sehnsucht, Acedia|Accidia, Spleen, Ennui, Catarsi, Straniamento, Vertigine, Estro, Fervore, Esaltazione, Inebriamento, Commozione, Intenerimento, Contrizione, Compunzione, Costernazione, Sbigottimento, Inorridimento, Raccapriccio, Ribrezzo, Sdegno, Astio, Livore, Acrimonia",
        100: "Sonder, Fernweh, Saudade, Mono no Aware, Wabi-Sabi, Hiraeth, Toska, Saudade, Kummerspeck, Verschlimmbesserung, Jamais Vu, Presque Vu, L'Appel du Vide"
      }
    },
    {
      id: "attori_attrici_hollywood",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Nomina un attore o un'attrice cinematografica famosa",
      tiers: {
        10: "Leonardo DiCaprio|DiCaprio, Brad Pitt, Tom Cruise, Johnny Depp, Robert Downey Jr, Tom Hanks, Will Smith, Morgan Freeman, Al Pacino, Robert De Niro, Meryl Streep, Scarlett Johansson, Angelina Jolie, Margot Robbie, Zendaya, Keanu Reeves, Dwayne Johnson|The Rock",
        15: "Checco Zalone, Massimo Boldi, Christian De Sica, Bud Spencer, Terence Hill",
        30: "Matt Damon, George Clooney, Christian Bale, Cillian Murphy, Ryan Gosling, Ryan Reynolds, Hugh Jackman, Chris Hemsworth, Chris Evans, Tom Holland, Timothée Chalamet, Joaquin Phoenix, Heath Ledger, Matthew McConaughey, Samuel L. Jackson, Denzel Washington, Anthony Hopkins, Jack Nicholson, Marlon Brando, Clint Eastwood, Harrison Ford, Arnold Schwarzenegger, Sylvester Stallone, Bruce Willis, Jim Carrey, Adam Sandler, Robin Williams, Emma Stone, Jennifer Lawrence, Natalie Portman, Anne Hathaway, Julia Roberts, Nicole Kidman, Charlize Theron, Cate Blanchett, Sandra Bullock, Emma Watson, Florence Pugh, Anya Taylor-Joy, Sophia Loren, Marcello Mastroianni, Alberto Sordi, Totò, Roberto Benigni, Toni Servillo, Pierfrancesco Favino, Paola Cortellesi",
        60: "Edward Norton, Jake Gyllenhaal, Benedict Cumberbatch, Eddie Redmayne, Andrew Garfield, Robert Pattinson, Pedro Pascal, Oscar Isaac, Adam Driver, Willem Dafoe, Gary Oldman, Ralph Fiennes, Daniel Day-Lewis, Javier Bardem, Benicio del Toro, Viggo Mortensen, Ian McKellen, Patrick Stewart, Liam Neeson, Ewan McGregor, Colin Farrell, Brendan Gleeson, Mads Mikkelsen, Christoph Waltz, Michael Fassbender, James McAvoy, Paul Mescal, Barry Keoghan, Austin Butler, Jacob Elordi, Amy Adams, Jessica Chastain, Kate Winslet, Saoirse Ronan, Viola Davis, Frances McDormand, Tilda Swinton, Helena Bonham Carter, Marion Cotillard, Penelope Cruz, Salma Hayek, Monica Bellucci, Anna Magnani, Vittorio Gassman, Nino Manfredi, Ugo Tognazzi, Gian Maria Volonté, Elio Germano, Alessandro Borghi, Luca Marinelli, Alba Rohrwacher",
        85: "Philip Seymour Hoffman, River Phoenix, James Dean, Humphrey Bogart, Cary Grant, James Stewart, Gregory Peck, Henry Fonda, Paul Newman, Robert Redford, Dustin Hoffman, Gene Hackman, Harvey Keitel, Christopher Walken, Steve Buscemi, John Turturro, John Goodman, Jeff Bridges, Bill Murray, Ethan Hawke, Sam Rockwell, Paul Dano, Jesse Plemons, Michael Shannon, Ben Foster, Mahershala Ali, Lakeith Stanfield, Daniel Kaluuya, Dev Patel, Riz Ahmed, Audrey Hepburn, Katharine Hepburn, Bette Davis, Ingrid Bergman, Grace Kelly, Marilyn Monroe, Elizabeth Taylor, Faye Dunaway, Sigourney Weaver, Jodie Foster, Michelle Yeoh, Isabelle Huppert, Juliette Binoche, Liv Ullmann, Monica Vitti, Claudia Cardinale, Stefania Sandrelli, Virna Lisi, Mariangela Melato, Massimo Troisi",
        100: "Klaus Kinski, Bruno Ganz, Max von Sydow, Toshiro Mifune, Tatsuya Nakadai, Tony Leung, Song Kang-ho, Choi Min-sik, Jean-Paul Belmondo, Alain Delon, Jean Gabin, Louis de Funès, Fernando Fernán Gómez, Ricardo Darín, Gael García Bernal, Buster Keaton, Charlie Chaplin, Lon Chaney, Bela Lugosi, Boris Karloff, Vincent Price, Peter Cushing, Christopher Lee, Gena Rowlands, Giulietta Masina, Silvana Mangano, Lea Massari, Gianrico Tedeschi"
      }
    },
    {
      id: "band_cantanti_internazionali",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Nomina una band o cantante internazionale famoso (fuori dall'Italia)",
      tiers: {
        10: "The Beatles|Beatles, Queen, Michael Jackson, Madonna, Elvis Presley|Elvis, Taylor Swift, Beyoncé, Rihanna, Eminem, Coldplay, Rolling Stones|The Rolling Stones, Pink Floyd, Nirvana, AC/DC, Metallica, Ed Sheeran, Adele, Lady Gaga, Bruno Mars, The Weeknd, Drake, Billie Eilish, Dua Lipa, Justin Bieber, Shakira",
        15: "BTS, Blackpink, PSY, ABBA",
        30: "Led Zeppelin, David Bowie, Freddie Mercury, Elton John, Bob Marley, John Lennon, Paul McCartney, Frank Sinatra, Stevie Wonder, Prince, Whitney Houston, Mariah Carey, Britney Spears, Katy Perry, Ariana Grande, Miley Cyrus, Selena Gomez, Olivia Rodrigo, Harry Styles, Shawn Mendes, Post Malone, Travis Scott, Kanye West|Ye, Kendrick Lamar, Snoop Dogg, Tupac|2Pac, Notorious B.I.G., Jay-Z, U2, Guns N' Roses, Red Hot Chili Peppers, Linkin Park, Green Day, Foo Fighters, Oasis, Radiohead, Arctic Monkeys, Imagine Dragons, Maroon 5, Daft Punk, David Guetta, Calvin Harris, Bad Bunny, Rosalía",
        60: "The Doors, Jimi Hendrix, Janis Joplin, Bob Dylan, Bruce Springsteen, Dire Straits, Deep Purple, Black Sabbath, Iron Maiden, Judas Priest, Slayer, Megadeth, System of a Down, Slipknot, Korn, Rage Against the Machine, Pearl Jam, Soundgarden, Alice in Chains, Smashing Pumpkins, R.E.M., Blur, Pulp, The Smiths, The Cure, Depeche Mode, Joy Division, New Order, Talking Heads, Blondie, Ramones, Sex Pistols, The Clash, The Police, Genesis, Yes, King Crimson, Fleetwood Mac, Eagles, Lynyrd Skynyrd, Aerosmith, Bon Jovi, Kiss, Van Halen, Muse, The Strokes, The Killers, Gorillaz, Tame Impala, Lana Del Rey, Frank Ocean, Tyler the Creator, SZA, Doja Cat, Amy Winehouse, Stromae, Angèle",
        85: "Velvet Underground, Sonic Youth, Pixies, My Bloody Valentine, Slowdive, Cocteau Twins, Portishead, Massive Attack, Björk, Aphex Twin, Boards of Canada, Kraftwerk, Can, Neu!, Brian Eno, Nick Cave, Tom Waits, Leonard Cohen, Johnny Cash, Nina Simone, Aretha Franklin, Ray Charles, James Brown, Miles Davis, John Coltrane, Chet Baker, Ella Fitzgerald, Billie Holiday, Louis Armstrong, Tool, Nine Inch Nails, Deftones, Gojira, Opeth, Mastodon, Meshuggah, Rammstein, Nightwish, Sigur Rós, Arcade Fire, Vampire Weekend, Fleet Foxes, Bon Iver, Sufjan Stevens, Phoebe Bridgers, Mitski, Mac DeMarco, King Gizzard, MF DOOM, Nas, Wu-Tang Clan, Outkast, A Tribe Called Quest",
        100: "Fugazi, Slint, Swans, Godspeed You! Black Emperor, Talk Talk, Scott Walker, Nick Drake, Elliott Smith, Jeff Buckley, Tim Buckley, Rodriguez, Vashti Bunyan, Arthur Russell, Burial, Four Tet, Floating Points, Flying Lotus, J Dilla, Madlib, Nujabes, Fishmans, Lamp, Ichiko Aoba, Haruomi Hosono, Ryuichi Sakamoto, Fela Kuti, Mulatu Astatke, Ali Farka Touré, Cesária Évora, Astor Piazzolla, Caetano Veloso, Gilberto Gil, Chico Buarque"
      }
    },
    {
      id: "pokemon_famosi",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Nomina un Pokémon",
      tiers: {
        10: "Pikachu, Charizard, Bulbasaur, Charmander, Squirtle, Eevee, Mewtwo, Mew, Jigglypuff, Meowth, Snorlax, Gengar, Magikarp, Gyarados, Psyduck",
        15: "Ditto, Bidoof, Wobbuffet, MissingNo",
        30: "Raichu, Pichu, Ivysaur, Venusaur, Charmeleon, Wartortle, Blastoise, Caterpie, Butterfree, Pidgey, Pidgeotto, Rattata, Ekans, Zubat, Oddish, Diglett, Growlithe, Arcanine, Abra, Kadabra, Alakazam, Machamp, Geodude, Onix, Gastly, Haunter, Cubone, Koffing, Chansey, Lapras, Vaporeon, Jolteon, Flareon, Dragonite, Articuno, Zapdos, Moltres, Chikorita, Cyndaquil, Totodile, Lugia, Ho-Oh, Treecko, Torchic, Mudkip, Gardevoir, Rayquaza, Lucario, Garchomp, Greninja, Umbreon, Espeon",
        60: "Sandshrew, Vulpix, Ninetales, Clefairy, Poliwag, Poliwhirl, Bellsprout, Tentacool, Ponyta, Slowpoke, Magnemite, Farfetch'd, Doduo, Seel, Grimer, Shellder, Cloyster, Drowzee, Krabby, Voltorb, Exeggutor, Hitmonlee, Hitmonchan, Lickitung, Rhyhorn, Tangela, Kangaskhan, Horsea, Staryu, Scyther, Jynx, Electabuzz, Magmar, Pinsir, Tauros, Porygon, Omanyte, Kabuto, Aerodactyl, Dratini, Togepi, Mareep, Marill, Sudowoodo, Heracross, Sneasel, Houndoom, Tyranitar, Celebi, Blaziken, Swampert, Sceptile, Metagross, Salamence, Absol, Milotic, Flygon, Jirachi, Deoxys, Piplup, Chimchar, Turtwig, Luxray, Darkrai, Arceus, Zoroark, Mimikyu, Rowlet, Sylveon, Dragapult, Tinkaton",
        85: "Parasect, Venomoth, Golduck, Primeape, Dewgong, Muk, Hypno, Kingler, Marowak, Weezing, Seadra, Seaking, Mr. Mime, Omastar, Kabutops, Furret, Noctowl, Ledian, Ariados, Crobat, Lanturn, Xatu, Ampharos, Bellossom, Azumarill, Politoed, Jumpluff, Aipom, Sunflora, Yanma, Quagsire, Murkrow, Slowking, Misdreavus, Unown, Girafarig, Forretress, Dunsparce, Gligar, Steelix, Granbull, Qwilfish, Scizor, Shuckle, Ursaring, Magcargo, Piloswine, Corsola, Octillery, Delibird, Mantine, Skarmory, Kingdra, Donphan, Stantler, Smeargle, Miltank, Raikou, Entei, Suicune, Breloom, Shedinja, Aggron, Mawile, Medicham, Manectric, Torkoal, Altaria, Zangoose, Seviper, Claydol, Banette, Dusclops, Tropius, Chimecho, Walrein, Relicanth, Latias, Latios, Kyogre, Groudon, Spiritomb, Rotom, Volcarona, Hydreigon, Chandelure, Aegislash, Toxtricity, Clodsire",
        100: "Lumineon, Maractus, Heatmor, Durant, Cryogonal, Stunfisk, Sigilyph, Elgyem, Beheeyem, Bouffalant, Basculin, Alomomola, Bruxish, Comfey, Pyukumuku, Minior, Dhelmise, Falinks, Pincurchin, Eiscue, Stonjourner, Morpeko, Spidops, Squawkabilly, Kilowattrel, Mabosstiff, Grafaiai, Brambleghast, Toedscruel, Klawf, Rabsca, Espathra, Bombirdier, Orthworm, Veluza, Tatsugiri"
      }
    },
    {
      id: "armi_storiche_scifi",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Nomina un'arma storica, medievale, moderna o fantascientifica",
      tiers: {
        10: "Spada, Arco, Freccia, Lancia, Ascia, Pugnale|Coltello, Pistola, Fucile, Mitragliatrice, Bomba, Granata, Cannone, Scudo, Spada Laser, Katana",
        15: "Fionda, Cerbottana, Bazooka, Bomba Atomica",
        30: "Spadone, Sciabola, Fioretto, Stocco, Alabarda, Mazza, Mazzafrusto, Martello da Guerra, Balestra, Daga, Scimitarra, Machete, Tomahawk, Shuriken, Kunai, Nunchaku, Boomerang, Revolver, Fucile a Pompa, Fucile da Cecchino, Mortaio, Lanciarazzi, Lanciafiamme, Mina, Siluro, Missile, Blaster, Fucile al Plasma, Phaser, Raggio Laser",
        60: "Gladio, Pilum, Falcata, Claymore, Zweihander, Flamberga, Striscia, Picca, Partigiana, Ronca, Giavellotto, Tridente, Falce da Guerra, Stella del Mattino|Morning Star, Tirapugni, Manganello, Frusta, Bolas, Moschetto, Archibugio, Trombone, Colubrina, Trabucco, Catapulta, Balista, Ariete, Onagro, C4, Napalm, Taser, Railgun|Cannone a Rotaia, BFG",
        85: "Kopis, Xiphos, Rhomphaia, Spatha, Seax, Francisca, Bec de Corbin, Lucerna|Martello di Lucerna, Glaive, Naginata, Yari, Tanto, Wakizashi, Odachi, Kusarigama, Sai, Tonfa, Kris, Kukri, Katar, Chakram, Urumi, Macuahuitl, Atlatl, Kpinga, Khopesh, Shotel, Pata, Gatling, Maxim, Luger, Mauser, Thompson, Kalashnikov|AK-47, M16, Desert Eagle, Uzi, P90",
        100: "Estoc, Misericordia, Cinquedea, Schiavona, Katzbalger, Grosses Messer, Goedendag, Bardiche, Voulge, Guisarme, Fauchard, Lochaber Axe, Kama, Manriki-Gusari, Tekko-Kagi, Bagh Nakh, Haladie, Zaghnal, Tabarzin, Talwar, Shamshir, Kilij, Yatagan, Barong, Kampilan, Woomera, Taiaha, Mere, Bolter, Chainsword"
      }
    },
    {
      id: "citta_mondo_non_capitali",
      pack: "geo_nat",
      difficulty: "medium",
      prompt: "Nomina una grande città del mondo che NON è una capitale",
      tiers: {
        10: "Milano, Napoli, Torino, Firenze, Venezia, New York, Los Angeles, Chicago, Miami, Barcellona, Monaco di Baviera, Manchester, Liverpool, Sydney, Melbourne, Rio de Janeiro, San Paolo, Dubai, Istanbul, Shanghai, Hong Kong, Osaka, Kyoto",
        15: "Las Vegas, Hollywood, Ibiza, Cancún",
        30: "Genova, Bologna, Palermo, Verona, Bari, Catania, Lione, Marsiglia, Nizza, Bordeaux, Tolosa, Siviglia, Valencia, Bilbao, Malaga, Francoforte, Amburgo, Colonia, Stoccarda, Zurigo, Ginevra, Basilea, Anversa, Rotterdam, Porto, Salonicco, Cracovia, Danzica, San Pietroburgo, San Francisco, Boston, Seattle, Houston, Dallas, Atlanta, Filadelfia, Detroit, Toronto, Montreal, Vancouver, Monterrey, Guadalajara, Medellin, Rosario, Casablanca, Marrakech, Johannesburg, Mumbai, Bangalore, Calcutta, Canton|Guangzhou, Shenzhen, Chengdu, Yokohama, Sapporo, Busan, Auckland",
        60: "Strasburgo, Lilla, Nantes, Saragozza, Palma di Maiorca, Dresda, Lipsia, Norimberga, Hannover, Brema, Salisburgo, Graz, Innsbruck, Gand, Bruges, Utrecht, Eindhoven, Goteborg, Malmo, Bergen, Tampere, Turku, Brno, Poznan, Breslavia, Timisoara, Cluj-Napoca, Spalato, Ragusa|Dubrovnik, Smirne, Adalia, Odessa, Leopoli, Kazan, Ekaterinburg, Novosibirsk, Vladivostok, Alessandria d'Egitto, Luxor, Orano, Lagos, Mombasa, Durban, Gedda, La Mecca, Medina, Haifa, Aleppo, Basra, Isfahan, Lahore, Karachi, Chennai, Hyderabad, Ho Chi Minh|Saigon, Cebu, Surabaya, Chiang Mai, Penang, Fukuoka, Nagoya, Hiroshima, Nagasaki, Perth, Brisbane, Adelaide, Valparaiso, Cusco, Cordoba, Belo Horizonte, Salvador, Recife, Curitiba, Manaus, Calgary, Quebec City, Denver, Phoenix, Austin, Nuova Orleans, Minneapolis, Baltimora, Pittsburgh",
        85: "Aquisgrana, Friburgo, Heidelberg, Lubecca, Ratisbona, Digione, Avignone, Rouen, Rennes, Montpellier, Granada, Cordova, Salamanca, Toledo, Coimbra, Braga, Patrasso, Candia, Plovdiv, Varna, Costanza, Novi Sad, Maribor, Kosice, Debrecen, Seghedino, Kaunas, Tartu, Aarhus, Odense, Trondheim, Stavanger, Uppsala, Oulu, Cork, Galway, Edimburgo, Glasgow, Belfast, Birmingham, Bristol, Leeds, Sheffield, Newcastle, Fez, Tangeri, Sfax, Bengasi, Kano, Ibadan, Kumasi, Douala, Lubumbashi, Bulawayo, Blantyre, Beira, Tamatave, Shiraz, Tabriz, Mashhad, Mosul, Erbil, Samarcanda, Bukhara, Almaty, Peshawar, Faisalabad, Jaipur, Varanasi, Pune, Ahmedabad, Xi'an, Nanchino, Wuhan, Hangzhou, Chongqing, Harbin, Shenyang, Qingdao, Tianjin, Da Nang, Daegu, Incheon, Sendai, Kanazawa, Kobe, Davao, Medan, Bandung, Christchurch, Queenstown, Arequipa, Trujillo, Guayaquil, Cali, Barranquilla, Maracaibo, Santa Cruz de la Sierra, Mendoza, Mar del Plata, Florianopolis, Fortaleza, Porto Alegre, Puebla, Oaxaca, Tijuana, Merida, Edmonton, Winnipeg, Halifax, Portland, Nashville, Memphis, Cleveland, Cincinnati, St. Louis, Tampa, Orlando, San Diego, Sacramento, Salt Lake City, Anchorage",
        100: "Klagenfurt, Linz, Winterthur, Lugano, Liegi, Charleroi, Groninga, Maastricht, Linkoping, Norrkoping, Tromso, Aalborg, Szeged, Pecs, Bydgoszcz, Lodz, Ostrava, Plzen, Rijeka, Zadar, Niš, Kavala, Volos, Trebisonda, Gaziantep, Konya, Bursa, Samara, Perm, Omsk, Irkutsk, Murmansk, Sochi, Aswan, Essaouira, Meknes, Bobo-Dioulasso, Bouaké, Sekondi-Takoradi, Kisumu, Arusha, Mwanza, Goma, Pointe-Noire, Walvis Bay, Francistown, Multan, Quetta, Chittagong, Sylhet, Kandy, Galle, Mandalay, Luang Prabang, Siem Reap, Ipoh, Kuching, Kota Kinabalu, Yogyakarta, Makassar, Urumqi, Lhasa, Kunming, Dalian, Xiamen, Suzhou, Matsuyama, Takamatsu, Hakodate, Hobart, Darwin, Cairns, Dunedin, Punta Arenas, Ushuaia, Bariloche, Salta, Sucre, Iquitos, Cuenca, Cartagena, Bucaramanga, Leon, Querétaro, Veracruz, Saskatoon, Victoria, St. John's, Tucson, Albuquerque, Omaha, Tulsa, Raleigh, Charlotte, Savannah, Charleston, Milwaukee, Indianapolis, Columbus"
      }
    },
    {
      id: "parchi_divertimento_attrazioni",
      pack: "italia_food",
      difficulty: "medium",
      prompt: "Nomina un parco divertimenti famoso o un'attrazione da luna park",
      tiers: {
        10: "Gardaland, Mirabilandia, Disneyland|Disneyland Paris, Montagne Russe|Ottovolante, Ruota Panoramica, Autoscontro, Giostra dei Cavalli|Carosello, Casa Stregata|Treno Fantasma, Acquascivolo, Toro Meccanico",
        15: "Caneva, Aquafan, Zoomarine, Italia in Miniatura",
        30: "Cinecittà World, MagicLand|Rainbow MagicLand, Leolandia, Movieland, Etnaland, Cavallino Matto, Fiabilandia, Oltremare, Caribe Bay|Aqualandia, Acqua Village, Europa-Park, PortAventura, Efteling, Legoland, Universal Studios, Disney World, Six Flags, SeaWorld, Calcinculo|Seggiolini Volanti, Tagadà, Nave Pirata|Galeone, Torre a Caduta Libera, Tronchi|Log Flume, Rapide|Gommoni, Tazze Rotanti, Labirinto di Specchi, Tiro a Segno, Pesca delle Paperelle, Tappeto Elastico, Gonfiabili, Cinema 4D",
        60: "Phantasialand, Heide Park, Movie Park Germany, Alton Towers, Thorpe Park, Chessington, Parc Astérix, Futuroscope, Puy du Fou, Tivoli|Giardini di Tivoli, Liseberg, Grona Lund, Energylandia, Prater|Prater di Vienna, Warner Madrid, Parque de Atracciones, Terra Mitica, Cedar Point, Busch Gardens, Knott's Berry Farm, Hershey Park, Tokyo DisneySea, Ferrari World, Warner Bros World, Blue Tornado, Raptor, Oblivion, Shaman, iSpeed, Katun, Divertical, Fuga da Atlantide, Colorado Boat, Jungle Rapids, Corsari|I Corsari, Pendolo|Frisbee, Top Spin, Booster, Breakdance, Brucomela, Drago, Slingshot|Catapulta, Bungee Jumping, Casa Capovolta",
        85: "Walibi, Plopsaland, Bobbejaanland, Bellewaerde, Toverland, Slagharen, Hansa-Park, Tripsdrill, Holiday Park, Nigloland, Vulcania, PortAventura Ferrari Land, Tibidabo, Isla Magica, Blackpool Pleasure Beach, Drayton Manor, Flamingo Land, Oakwood, TusenFryd, Bakken, Linnanmaki, Sarkanniemi, Legendia, Miragica, Felifonte, Edenlandia, Luneur, Parco della Preistoria, Safari Park, Zoosafari, Fasano|Fasanolandia, Cowboyland, Volo dell'Angelo, Bob su Rotaia, Rotor, Gravitron, Enterprise, Music Express, Matterhorn, Calypso, Polipo, Ragno, Crazy Mouse|Wild Mouse, Inverted Coaster, Flying Coaster, Wing Coaster, Launch Coaster, Dark Ride",
        100: "Knoebels, Kennywood, Dollywood, Silver Dollar City, Lagoon, Carowinds, Kings Island, Kings Dominion, Canada's Wonderland, La Ronde, Everland, Lotte World, Fuji-Q Highland, Nagashima Spa Land, Universal Studios Japan, Ocean Park Hong Kong, Chimelong, Sunway Lagoon, Beto Carrero World, Hopi Hari, Fantasilandia, Coney Island, Luna Park Sydney, Dreamworld, Warner Bros Movie World, Wooden Coaster, Dive Coaster, Hypercoaster, Gigacoaster, Stratacoaster, Tilt Coaster, Boomerang Coaster, Spinning Coaster"
      }
    },
    {
      id: "marche_moto_bici",
      pack: "italia_food",
      difficulty: "medium",
      prompt: "Nomina una marca di moto, scooter o biciclette",
      tiers: {
        10: "Ducati, Yamaha, Honda, Kawasaki, Suzuki, Aprilia, Vespa, Piaggio, BMW, Harley-Davidson, KTM, Bianchi, Graziella, Decathlon|B'Twin",
        15: "Ciao, Sì, Bravo, Ape",
        30: "MV Agusta, Moto Guzzi, Benelli, Cagiva, Beta, Husqvarna, Triumph, Indian, Royal Enfield, Sym, Kymco, Malaguti, Gilera, Derbi, Fantic, TM Racing, GasGas, Pinarello, Colnago, Specialized, Trek, Cannondale, Scott, Giant, Canyon, Orbea, Merida, Cube, Santa Cruz, Atala, Bottecchia, Cinelli, Wilier|Wilier Triestina, De Rosa, Campagnolo, Shimano, Brompton",
        60: "Bimota, Moto Morini, Laverda, Mondial|FB Mondial, SWM, Italjet, Lambretta, Innocenti, Garelli, Morini, Minarelli, Polini, Sherco, Rieju, Bultaco, Montesa, Ossa, Norton, BSA, Matchless, Vincent, Enfield, Bajaj, Hero, TVS, CFMoto, Voge, Zontes, QJ Motor, Zero Motorcycles, Energica, Cervélo, BMC, Focus, Ghost, Haibike, Lapierre, Look, Time, Ridley, Felt, Fuji, Kona, Marin, Norco, Rocky Mountain, Yeti, Pivot, Ibis, Transition, Commencal, YT Industries, Rose, Radon, Marinoni, Olmo, Moser, Coppi, Legnano, Umberto Dei, Torpado, Olympia, Lombardo, Carrera, Kuota, Cipollini, Basso, Guerciotti, Daccordi, Alan, Viner, Casati, Scapin, Lee Cougan",
        85: "Aermacchi, Parilla, Rumi, Ceccato, Motom, Iso, Sertum, Frera, Bianchi Moto, Benelli Armi, Magni, Paton, Vyrus, Borile, Terra Modena, Vertemati, VOR, Highland, Munch, Horex, MZ, Simson, Zundapp, Kreidler, Sachs, Puch, Maico, Jawa, CZ, Ural, Dnepr, Izh, Voskhod, Minsk, Motobécane, Peugeot Motocycles, Voxan, Sherco, Scorpa, Gas Gas, Sanglas, Derbi, Rieju, Hyosung, Daelim, Lifan, Loncin, Zongshen, Keeway, Brixton, Mash, Bullit, Herald, Sinnis, Sur-Ron, Talaria, Stark Varg, Coluer, Mondraker, BH Bikes, MMR, Megamo, Berria, Factor, Argon 18, Devinci, Cervelo, Parlee, Allied, Moots, Seven, Litespeed, Ritchey, Surly, Salsa, All-City, Rivendell, Crust, Marin, Niner, Evil, Knolly, Banshee, Nicolai, Liteville, Storck, Simplon, Corratec, Stevens, Bergamont, Winora, Kalkhoff, Gazelle, Batavus, Sparta, VanMoof, Cowboy, Riese & Müller, Tern, Dahon, Strida, Moulton",
        100: "Ghezzi & Brian, NCR, Tamburini Corse, Arch Motorcycle, Confederate, Curtiss, Boss Hoss, Buell, EBR, Erik Buell Racing, Lightning, Damon, Tarform, Cake, Verge, Brough Superior, Ariel, Excelsior, Henderson, Crocker, Merkel, Pope, Reading Standard, Thor, Cleveland, Ace, Rudge, Sunbeam, Velocette, AJS, Francis-Barnett, Greeves, Rickman, Silk, Hesketh, Langen, CCM, Megelli, Condors, Motosacoche, Terrot, Monet-Goyon, Gnome et Rhone, Gillet Herstal, FN, Saroléa, Nimbus, Husqvarna Vintage, Monark, Alcyon, Automoto, Hirondelle, Peugeot Cycles, Gitane, Mercier, Motobecane, Lejeune, Urago, Alex Singer, René Herse, Pegoretti, Zullo, Tommasini, Gios, Masi, Pogliahi, Marastoni, Galmozzi, Grandis, Chesini, Pelà, Freschi, Stelbel, Passoni, Crisp, Legend, Sarto, Titici, Officina Battaglin"
      }
    },
    {
      id: "tipi_pane_focacce",
      pack: "italia_food",
      difficulty: "medium",
      prompt: "Nomina un tipo di pane, focaccia o prodotto da forno salato",
      tiers: {
        10: "Baguette, Ciabatta, Rosetta|Michetta, Focaccia, Pizza Bianca, Piadina, Grissini, Taralli, Pancarrè|Pane in Cassetta, Panini|Panino, Pane Integrale, Pane Toscano, Pane Pugliese, Pane di Altamura, Tigella|Crescentina, Brezel|Pretzel",
        15: "Crostini, Fette Biscottate, Pangrattato, Cracker",
        30: "Pane Carasau, Pane Guttiau, Schiacciata, Focaccia Genovese, Focaccia Barese, Focaccia di Recco, Gnocco Fritto, Crescenta, Torta al Testo, Pita, Naan, Tortilla, Bagel, Brioche Salata, Cornetto Salato, Pan Brioche, Pane di Segale, Pane ai Cereali, Pane alle Noci, Pane alle Olive, Filone, Sfilatino, Pagnotte|Pagnotta, Mantovana, Coppia Ferrarese, Biova, Tartaruga, Ciriole, Mafalda, Frisella, Puccia, Panino al Latte, Hamburger Bun, Hot Dog Bun, Pane Azimo",
        60: "Pane Cafone, Pane di Matera, Pane di Genzano, Pane di Lariano, Pane di Laterza, Pane di Monte Sant'Angelo, Pane di Cerchiara, Pane di Castelvetrano, Pane di Lentini, Pane di Dittaino, Pane di Piana degli Albanesi, Pane di Altopascio, Pane Sciocco, Pane di Terni, Pane di Chiaserna, Pane di Maiolo, Pane di Montegemoli, Pane di Triora, Pane di Carpasio, Pane di Coimo, Pane Nero di Coimo, Miccone Pavese, Pan Tramvai, Pane di Como, Schüttelbrot, Vinschger Paarl, Bretzel, Kaisersemmel, Biga, Pane Ciabatta, Lingua di Suocera, Rubatà, Stirati, Streghe, Borlengo, Farinata, Panissa, Cecina, Torta di Ceci, Panelle, Sfincione, Scaccia, Rianata, Cuddura, Pani Cunzatu, Coccodi, Civraxiu, Moddizzosu, Pistoccu, Spianata Sarda, Chiffari, Chapati, Roti, Paratha, Lavash, Khachapuri, Injera, Arepa, Pupusa, Empanada, Challah, Matzah, Pumpernickel, Sourdough|Pane a Lievitazione Naturale, Fougasse, Pain de Campagne, Pain de Mie, Bâtard, Boule, Épi",
        85: "Bavarese, Bocconcino, Brescianella, Busa, Caciocavallo Impiccato, Calzone, Casatiello, Tortano, Crescia, Cudduraci, Erbazzone, Ficattola, Focaccia Messinese, Focaccia Veneta, Focaccia con i Ciccioli, Garibaldina, Guastedda, Lonzino, Mariconda, Miasse, Michetta Milanese, Miga, Pan Caciato, Pan di Ramerino, Pan co' Santi, Pane Cotto, Pane al Mais, Pane di Patate, Pane di Castagne, Pane di Grano Saraceno, Pane di Farro, Pane di Kamut, Pane al Carbone Vegetale, Pane alla Curcuma, Panigaccio, Pitta, Pitta Calabra, Pizza al Taglio, Pizza alla Pala, Pizza a Portafoglio, Pizza Fritta, Pizzetta, Rustico Leccese, Sardenaira, Piscialandrea, Schiacciatina Mantovana, Sgabeo, Stiaccia, Torta Pasqualina, Torta d'Erbi, Torta di Riso, Torta Baciocca, Vol-au-vent, Quiche, Galette, Blinis, Bao|Baozi, Mantou, Roti Canai, Puri, Bhatura, Appam, Dosa, Idli, Simit, Pide, Bazlama, Tandoori Roti, Sangak, Barbari, Taftoon, Bolani, Damper, Bannock, Soda Bread, Irish Brown Bread, Anadama, Cornbread, Johnnycake, Hushpuppy, Biscuit, Scone, Crumpet, English Muffin, Knäckebröd, Limpa, Rugbrød, Lefse, Flatbrød, Ruisleipä, Karjalanpiirakka",
        100: "Su Coccoi, Pani Pintau, Zichi, Pane di Villaurbana, Pane di Ozieri, Pane di Bono, Pane di Oliena, Pane di Orgosolo, Pane di Sanluri, Pane di Senorbì, Pane di Guspini, Pane di Arbus, Pane di Teulada, Pane di Sant'Antioco, Pane di Carloforte, Pane di Alghero, Pane di Bosa, Pane di Castelsardo, Pane di Tempio, Pane di Olbia, Pane di Nuoro, Pane di Lanusei, Pane di Tortolì, Pane di Iglesias, Pane di Carbonia, Pane di Oristano, Pane di Sassari, Pane di Cagliari, Pane di Rimini, Pane di Cesena, Pane di Forlì, Pane di Ravenna, Pane di Ferrara, Pane di Modena, Pane di Reggio Emilia, Pane di Parma, Pane di Piacenza, Pane di Bologna, Pane di Imola, Pane di Faenza, Pane di Lugo, Pane di Comacchio, Pane di Cento, Pane di Carpi, Pane di Sassuolo, Pane di Vignola, Pane di Mirandola, Pane di Pavullo, Pane di Guastalla, Pane di Correggio, Pane di Scandiano, Pane di Fidenza, Pane di Salsomaggiore, Pane di Borgotaro, Pane di Fiorenzuola, Pane di Bobbio, Pane di Castell'Arquato"
      }
    },
    {
      id: "salumi_affettati",
      pack: "italia_food",
      difficulty: "medium",
      prompt: "Nomina un salume, insaccato o affettato",
      tiers: {
        10: "Prosciutto Crudo|Prosciutto di Parma|Prosciutto di San Daniele, Prosciutto Cotto, Salame|Salame Milano|Salame Napoli, Mortadella, Bresaola, Speck, Pancetta, Guanciale, Salsiccia, Würstel, Lardo|Lardo di Colonnata, Coppa, Capocollo, Soppressata",
        15: "Bacon, Hot Dog, Polpetta, Tacchino",
        30: "Culatello|Culatello di Zibello, Fiocco di Prosciutto, Salame Felino, Salame Ungherese, Salame Piccante, Salame Toscano, Finocchiona, Spianata Calabra, Ventricina, 'Nduja|Nduja, Cotechino, Zampone, Strolghino, Lonza, Lonzino, Porchetta, Ciccioli, Strutto, Sanguinaccio, Fesa di Tacchino, Petto di Pollo, Roast Beef, Carpaccio, Pastrami, Jamón Serrano, Jamón Ibérico|Patanegra, Chorizo",
        60: "Prosciutto Toscano, Prosciutto di Norcia, Prosciutto di Carpegna, Prosciutto di Sauris, Prosciutto Veneto Berico-Euganeo, Prosciutto di Modena, Prosciutto dei Nebrodi, Prosciutto Cotto di Praga, Culatta|Culaccia, Spalla Cotta di San Secondo, Spalla Cruda di Palasone, Salame di Varzi, Salame Brianza, Salame d'Oca di Mortara, Salame Mantovano, Salame Cremonese, Salame Piacentino, Salame di Sant'Angelo, Salame di Fabriano, Salame Corallina, Salame Cacciatore|Cacciatorino, Salame Gentili, Soppressa Vicentina, Soppressa Veneta, Ciauscolo, Salama da Sugo, Mariola, Bondiola, Capocollo di Martina Franca, Capocollo di Calabria, Capocollo di Cinta Senese, Lardo d'Arnad, Mocetta|Motzetta, Violino di Capra, Carne Salada, Bresaola della Valtellina, Bresaola di Cavallo, Bresaola di Cervo, Pitina, Slinzega, Coppa Piacentina, Coppa di Parma, Coppa di Testa, Soprassata Toscana, Buristo, Biroldo, Zampina, Luganega, Cervellata, Verzino, Salamella",
        85: "Prosciutto di Bassiano, Prosciutto di Montagnana, Prosciutto di Faeto, Prosciutto del Casentino, Prosciutto di Cinghiale, Culatello di Cinta Senese, Salame di Suino Nero Casertano, Salame di Mora Romagnola, Salame di Grigio del Casentino, Salame di Cioccolato Salato, Salame Rosa di Bologna, Mortadella di Prato, Mortadella di Campotosto, Mortadella di Amatrice, Mortadella della Val d'Ossola, Mortadella di Fegato, Fegatello, Mazzafegato, Susianella di Viterbo, Ventricina del Vastese, Ventricina Teramana, Annoia, Pezzente, Salsiccia di Bra, Salsiccia di Calabria, Salsiccia di Monte San Biagio, Salsiccia di Castro dei Volsci, Salsiccia di Cinghiale, Salsiccia di Fegato, Salsiccia Passita, Lucanica di Picerno, Mustela, Sartizzu, Guanciale Amatriciano, Guanciale dei Monti Nebrodi, Pancetta Piacentina, Pancetta di Calabria, Pancetta Coppata, Pancetta Arrotolata, Pancetta Tesa, Rigatino Toscano, Lardo di Patanegra, Lardo di Cinta Senese, Ossocollo, Bondola, Figalet, Musetto, Cotechino Modenese, Cappello del Prete, Salame da Pentola, Testina, Lingua Salmistrata, Bündnerfleisch, Cecina de León, Lomo, Fuet, Sobrasada, Saucisson Sec, Rillettes, Andouillette, Boudin Noir, Boudin Blanc, Merguez, Bratwurst, Weisswurst, Currywurst, Frankfurter, Leberkäse, Mettwurst, Teewurst, Kielbasa, Kabanos, Sujuk, Pastirma, Biltong, Beef Jerky",
        100: "Salame di Giora, Salame della Duja, Salame di Patate, Salame di Turgia, Salame di Testa, Salame di Lardello, Salame di Fabriano Antico, Salame di San Felice, Salame di Cascia, Salame di Norcia, Salame di Visso, Salame di Preci, Salame di Leonessa, Salame di Amatrice, Salame di Accumoli, Salame di Rieti, Salame di Viterbo, Salame di Tuscia, Salame di Maremma, Salame di Chianti, Salame di Mugello, Salame di Garfagnana, Salame di Lunigiana, Salame di Versilia, Salame di Valdichiana, Salame di Val d'Orcia, Salame di Crete Senesi, Salame di Amiata, Salame di Elba, Salame di Corsica, Figatellu, Lonzu, Coppu, Prisuttu, Salsiccia Sarda, Prosciutto di Villagrande, Prosciutto di Talana, Prosciutto di Desulo, Prosciutto di Fonni, Prosciutto di Orgosolo, Prosciutto di Oliena, Prosciutto di Mamoiada"
      }
    },
    {
      id: "programmi_tv_italiani",
      pack: "pop_game",
      difficulty: "medium",
      prompt: "Nomina un programma TV, quiz, talent o show televisivo italiano",
      tiers: {
        10: "Festival di Sanremo|Sanremo, Striscia la Notizia, Le Iene, Grande Fratello, Amici|Amici di Maria De Filippi, Uomini e Donne, C'è Posta per Te, L'Eredità, Affari Tuoi, Avanti un Altro, MasterChef|MasterChef Italia, X Factor, Italia's Got Talent, Chi Vuol Essere Milionario, L'Isola dei Famosi, Ballando con le Stelle, Tu Sì Que Vales, Ciao Darwin, Temptation Island",
        15: "Telegiornale|TG1|TG5, Meteo, Carosello, Bim Bum Bam",
        30: "Reazione a Catena, Caduta Libera, La Ruota della Fortuna, Sarabanda, Passaparola, Soliti Ignoti, Rischiatutto, Ok il Prezzo è Giusto, Giochi Senza Frontiere, Paperissima, Zelig, Colorado, Lol|LOL Chi Ride è Fuori, Tale e Quale Show, The Voice, Pechino Express, 4 Ristoranti|Quattro Ristoranti, 4 Hotel, Cucine da Incubo, Bake Off Italia, Cortesie per gli Ospiti, Matrimonio a Prima Vista, Primo Appuntamento, Forum, Pomeriggio Cinque, Verissimo, Domenica In, Che Tempo Che Fa, Report, PresaDiretta, Chi l'ha Visto, Quarto Grado, Porta a Porta, Otto e Mezzo, DiMartedì, PiazzaPulita, Propaganda Live, Belve, Stasera Tutto è Possibile, GialappaShow, Mai Dire Gol, Mai Dire Banzai, Quark|Superquark, Ulisse, Geo, Linea Verde, Linea Blu, Kilimangiaro, Alberto Angela|Noos",
        60: "Lascia o Raddoppia, Campanile Sera, Canzonissima, Fantastico, Studio Uno, Milleluci, Drive In, Colpo Grosso, Non è la Rai, Festivalbar, Top of the Pops, TRL, MTV Cribs, Saranno Famosi, Music Farm, La Talpa, La Fattoria, La Pupa e il Secchione, Il Collegio, La Caserma, Ex on the Beach, Geordie Shore, Riccanza, Vite al Limite, Malattie Imbarazzanti, Affari di Famiglia, Banco dei Pugni, Banco di Prova, Affari a Quattro Ruote, Come è Fatto, Top Gear, Alessandro Borghese Kitchen Sound, Bruno Barbieri 4 Hotel, Antonino Chef Academy, Hell's Kitchen Italia, Junior MasterChef, Celebrity MasterChef, Drag Race Italia, Boomerissima, Da Grande, Benedetta Primavera, Viva Rai2, Edicola Fiore, Fiorello Show, Stasera Casa Mika, Danza con Me, Uno Mattina, La Vita in Diretta, Storie Italiane, Detto Fatto, È Sempre Mezzogiorno, La Prova del Cuoco, Cotto e Mangiato, Fatto in Casa per Voi, Melaverde, Mela Verde, Ricette all'Italiana, Voyager, Freedom, Mistero, Lucignolo, Le invasioni Barbariche, Matrix, Ballarò, Annozero, Servizio Pubblico, CartaBianca, Dritto e Rovescio, Fuori dal Coro, Quarta Repubblica, Zona Bianca, Controcorrente, Piazzapulita, In Onda, Tagadà, L'Aria che Tira, Coffee Break, Agorà, Mi Manda Raitre, Elisir, Chi l'ha Visto, Un Giorno in Pretura, Amore Criminale, Storie Maledette, Blu Notte, Lucarelli Racconta, Indagini, Blob, Fuori Orario, Schegge, Techetechetè, Art Attack, L'Albero Azzurro, Melevisione, Solletico, Disney Club, Zecchino d'Oro",
        85: "Il Musichiere, Telemike, Bis, Il Gioco dei 9, Tra Moglie e Marito, Il Pranzo è Servito, Tira e Molla, Quiz Show, In Bocca al Lupo, Luna Park, Per Tutta la Vita, Furore, Beato tra le Donne, Scherzi a Parte, Candid Camera, La Corrida, Bravo Bravissimo, Chi ha Incastrato Peter Pan, Io Canto, Ti Lascio una Canzone, The Masked Singer|Il Cantante Mascherato, All Together Now, Name That Tune, Don't Forget the Lyrics, Guess My Age, 100% Italia, Chissà Chi È, Cash or Trash, Casa a Prima Vista, Vendo Casa Disperatamente, Ma Come ti Vesti, Cerco Casa Disperatamente, Cambio Casa Cambio Vita, Fratelli in Affari, Abito da Sposa Cercasi, Boss delle Torte, Cake Star, Camionisti in Trattoria, Unti e Bisunti, Little Big Italy, Gino Cerca Chef, Foodish, Dinner Club, Celebrity Hunted, The Traitors, Back to School, La Talpa, Nudi e Crudi, Separati alla Nascita, Indietro Tutta, Quelli della Notte, L'Altra Domenica, Odeon, Portobello, Pronto Raffaella, Pronto chi Gioca, Bontà Loro, Maurizio Costanzo Show, Mixer, Samarcanda, Milano Italia, Rosso e Nero, Tempo Reale, Pinocchio, Sciuscià, L'Infedele, Niente di Personale, Gazebo, Le Parole, Tv Talk, Kilimangiaro, Overland, Turisti per Caso, Donnavventura, Pianeta Mare, Melaverde, Linea Bianca, Bell'Italia, Paesi che Vai, Sulla Via di Damasco, A Sua Immagine, Domenica Sportiva, 90° Minuto, Controcampo, Pressing, Tiki Taka, Quelli che il Calcio, Novantesimo Minuto, Processo del Lunedì, Diretta Stadio",
        100: "Chissà Chi Lo Sa, Il Rischiatutto di Mike, Scommettiamo Che, I Cervelloni, Numero Uno, C'era una Volta il Festival, Azzurro, Vota la Voce, Telegatti, Gran Premio Internazionale dello Spettacolo, Premiatissima, Risatissima, Bucce di Banana, Biberon, Crème Caramel, Saluti e Baci, Champagne, Rose Rosse, Miconsenta, Pippo Chennedy Show, L'Ottavo Nano, Il Caso Scafroglia, Tunnel, Avanzi, La TV delle Ragazze, Scusate l'Interruzione, Su la Testa, Ciro il Figlio di Target, Bulldozer, Convenscion, Superconvenscion, Made in Sud, Eccezionale Veramente, Stand Up Comedy, Comedy Central Presents, Natural Born Comedians, Battistas, Fratelli di Crozza, Crozza nel Paese delle Meraviglie, Italialand, Crozza Italia, Stracult, Supercinema, Cinematografo, Effetto Notte, Wonderland, Rai Storia, Passato e Presente, Il Tempo e la Storia, La Grande Storia, Correva l'Anno, La Storia Siamo Noi, Sfide, Storie di Sport, Buffa Racconta, Federico Buffa, I Signori del Calcio, Calciomercato l'Originale"
      }
    },
    {
      id: "premi_nobel",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Nomina un vincitore del Premio Nobel (italiano o internazionale)",
      tiers: {
        10: "Albert Einstein|Einstein, Marie Curie|Curie, Rita Levi-Montalcini|Levi-Montalcini, Guglielmo Marconi|Marconi, Enrico Fermi|Fermi, Nelson Mandela, Martin Luther King, Barack Obama, Madre Teresa|Madre Teresa di Calcutta, Dario Fo, Bob Dylan, Luigi Pirandello, Giosuè Carducci, Eugenio Montale, Salvatore Quasimodo",
        15: "Alfred Nobel, Gandhi, Leonardo da Vinci",
        30: "Giorgio Parisi|Parisi, Carlo Rubbia|Rubbia, Emilio Segrè, Giulio Natta, Renato Dulbecco, Camillo Golgi, Grazia Deledda, Niels Bohr, Max Planck, Alexander Fleming, Louis Pasteur, Ernest Hemingway, Gabriel Garcia Marquez, Albert Camus, Jean-Paul Sartre, George Bernard Shaw, Rudyard Kipling, Thomas Mann, Hermann Hesse, Winston Churchill, Malala Yousafzai, Dalai Lama, Mikhail Gorbaciov, Jimmy Carter, Al Gore, Kofi Annan, Aung San Suu Kyi, Richard Feynman, Stephen Hawking, Peter Higgs, James Watson, Francis Crick, Linus Pauling",
        60: "Riccardo Giacconi, Mario Capecchi, Franco Modigliani, Daniel Bovet, Salvador Luria, Ernesto Teodoro Moneta, Pierre Curie, Irène Joliot-Curie, Wilhelm Röntgen, Henri Becquerel, Hendrik Lorentz, Pieter Zeeman, J.J. Thomson, Ernest Rutherford, Max von Laue, William Henry Bragg, Albert Michelson, Robert Millikan, Arthur Compton, Louis de Broglie, Werner Heisenberg, Erwin Schrödinger, Paul Dirac, James Chadwick, Carl Anderson, Wolfgang Pauli, Enrico Fermi, Felix Bloch, John Bardeen, William Shockley, Murray Gell-Mann, Abdus Salam, Steven Weinberg, Sheldon Glashow, Subrahmanyan Chandrasekhar, Kip Thorne, Roger Penrose, Donna Strickland, Alain Aspect, Anton Zeilinger, John Clauser, Jennifer Doudna, Emmanuelle Charpentier, Katalin Karikó, Drew Weissman, Svante Pääbo, Tu Youyou, Shinya Yamanaka, Elizabeth Blackburn, Barbara McClintock, Dorothy Hodgkin, Fritz Haber, Otto Hahn, Robert Koch, Ivan Pavlov, Emil von Behring, Paul Ehrlich, Karl Landsteiner, Frederick Banting, Hans Krebs, Konrad Lorenz, Nikolaas Tinbergen, Karl von Frisch, Milton Friedman, Paul Samuelson, John Nash, Amartya Sen, Joseph Stiglitz, Paul Krugman, Daniel Kahneman, Richard Thaler, Claudia Goldin, Samuel Beckett, William Faulkner, John Steinbeck, T.S. Eliot, W.B. Yeats, Pablo Neruda, Octavio Paz, José Saramago, Günter Grass, Toni Morrison, Kazuo Ishiguro, Olga Tokarczuk, Annie Ernaux, Jon Fosse, Han Kang, Orhan Pamuk, Mario Vargas Llosa, Alice Munro, Svetlana Aleksievič, Boris Pasternak, Aleksandr Solženicyn, Michail Šolochov, Iosif Brodskij, Wisława Szymborska, Czesław Miłosz, Seamus Heaney, Rabindranath Tagore, Yasunari Kawabata, Kenzaburo Oe, Mo Yan, Naguib Mahfouz, Wole Soyinka, Nadine Gordimer, J.M. Coetzee, Doris Lessing, Harold Pinter, Elfriede Jelinek, Imre Kertész, V.S. Naipaul, Gao Xingjian, Patrick Modiano, Peter Handke, Louise Glück, Abdulrazak Gurnah",
        85: "Henry Dunant, Frédéric Passy, Bertha von Suttner, Theodore Roosevelt, Woodrow Wilson, Fridtjof Nansen, Aristide Briand, Gustav Stresemann, Jane Addams, Carl von Ossietzky, George Marshall, Albert Schweitzer, Lester Pearson, Dag Hammarskjöld, Willy Brandt, Henry Kissinger, Le Duc Tho, Menachem Begin, Anwar Sadat, Lech Wałęsa, Desmond Tutu, Elie Wiesel, Óscar Arias, Rigoberta Menchú, Yitzhak Rabin, Shimon Peres, Yasser Arafat, John Hume, David Trimble, Kim Dae-jung, Shirin Ebadi, Wangari Maathai, Mohamed ElBaradei, Muhammad Yunus, Martti Ahtisaari, Liu Xiaobo, Ellen Johnson Sirleaf, Leymah Gbowee, Tawakkol Karman, Kailash Satyarthi, Juan Manuel Santos, Denis Mukwege, Nadia Murad, Abiy Ahmed, Maria Ressa, Dmitrij Muratov, Ales Bialiatski, Narges Mohammadi, John Hopfield, Geoffrey Hinton, Demis Hassabis, John Jumper, David Baker, Victor Ambros, Gary Ruvkun, Daron Acemoglu, Simon Johnson, James Robinson, Pierre Agostini, Ferenc Krausz, Anne L'Huillier, Moungi Bawendi, Louis Brus, Aleksej Ekimov, Benjamin List, David MacMillan, Syukuro Manabe, Klaus Hasselmann, Andrea Ghez, Reinhard Genzel, Michel Mayor, Didier Queloz, James Peebles, Arthur Ashkin, Gérard Mourou, Rainer Weiss, Barry Barish, David Thouless, Duncan Haldane, Michael Kosterlitz, Takaaki Kajita, Arthur McDonald, Isamu Akasaki, Hiroshi Amano, Shuji Nakamura, François Englert, Serge Haroche, David Wineland, Saul Perlmutter, Brian Schmidt, Adam Riess, Andre Geim, Konstantin Novoselov, Charles Kao, Willard Boyle, George Smith, Yoichiro Nambu, Makoto Kobayashi, Toshihide Maskawa, Albert Fert, Peter Grünberg, John Mather, George Smoot, Roy Glauber, John Hall, Theodor Hänsch, David Gross, David Politzer, Frank Wilczek",
        100: "Sully Prudhomme, Theodor Mommsen, Bjørnstjerne Bjørnson, Frédéric Mistral, José Echegaray, Henryk Sienkiewicz, Rudolf Eucken, Selma Lagerlöf, Paul Heyse, Maurice Maeterlinck, Gerhart Hauptmann, Romain Rolland, Verner von Heidenstam, Karl Gjellerup, Henrik Pontoppidan, Carl Spitteler, Knut Hamsun, Anatole France, Jacinto Benavente, Władysław Reymont, Henri Bergson, Sigrid Undset, Sinclair Lewis, Erik Axel Karlfeldt, John Galsworthy, Ivan Bunin, Eugene O'Neill, Roger Martin du Gard, Pearl S. Buck, Frans Eemil Sillanpää, Johannes V. Jensen, Gabriela Mistral, André Gide, Bertrand Russell, Pär Lagerkvist, François Mauriac, Halldór Laxness, Juan Ramón Jiménez, Saint-John Perse, Ivo Andrić, Giorgos Seferis, Shmuel Yosef Agnon, Nelly Sachs, Miguel Ángel Asturias, Heinrich Böll, Patrick White, Eyvind Johnson, Harry Martinson, Saul Bellow, Vicente Aleixandre, Isaac Bashevis Singer, Odysseas Elytis, Elias Canetti, William Golding, Jaroslav Seifert, Claude Simon, Camilo José Cela, Derek Walcott, Wislawa Szymborska, Ragnar Frisch, Jan Tinbergen, Kenneth Arrow, Wassily Leontief, Gunnar Myrdal, Friedrich Hayek, Leonid Kantorovich, Tjalling Koopmans, Bertil Ohlin, James Meade, Herbert Simon, Theodore Schultz, Arthur Lewis, Lawrence Klein, James Tobin, George Stigler, Gérard Debreu, Richard Stone, James Buchanan, Robert Solow, Maurice Allais, Trygve Haavelmo, Harry Markowitz, Merton Miller, William Sharpe, Ronald Coase, Gary Becker, Robert Fogel, Douglass North, John Harsanyi, Reinhard Selten, Robert Lucas, James Mirrlees, William Vickrey, Robert Merton, Myron Scholes, Robert Mundell, James Heckman, Daniel McFadden, George Akerlof, Michael Spence, Vernon Smith, Robert Engle, Clive Granger, Finn Kydland, Edward Prescott, Robert Aumann, Thomas Schelling, Edmund Phelps, Leonid Hurwicz, Eric Maskin, Roger Myerson, Elinor Ostrom, Oliver Williamson, Peter Diamond, Dale Mortensen, Christopher Pissarides, Thomas Sargent, Christopher Sims, Alvin Roth, Lloyd Shapley, Eugene Fama, Lars Peter Hansen, Robert Shiller, Jean Tirole, Angus Deaton, Oliver Hart, Bengt Holmström, William Nordhaus, Paul Romer, Abhijit Banerjee, Esther Duflo, Michael Kremer, Paul Milgrom, Robert Wilson, David Card, Joshua Angrist, Guido Imbens, Ben Bernanke, Douglas Diamond, Philip Dybvig"
      }
    },
    {
      id: "opere_letterarie_classiche",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Nomina un romanzo, poema o opera teatrale classica della letteratura",
      tiers: {
        10: "La Divina Commedia|Divina Commedia, I Promessi Sposi, Iliade, Odissea, Eneide, Romeo e Giulietta, Amleto, Pinocchio, Il Piccolo Principe, 1984, Orgoglio e Pregiudizio, Don Chisciotte, Frankenstein, Dracula, Alice nel Paese delle Meraviglie",
        15: "Bibbia, Harry Potter, Il Signore degli Anelli, La Bibbia",
        30: "Decameron, Canzoniere, Orlando Furioso, Gerusalemme Liberata, I Malavoglia, Il Fu Mattia Pascal, Uno Nessuno e Centomila, La Coscienza di Zeno, Il Nome della Rosa, Se Questo è un Uomo, Il Gattopardo, Il Barone Rampante, Le Città Invisibili, Il Sentiero dei Nidi di Ragno, Cuore, Il Deserto dei Tartari, Macbeth, Otello, Re Lear, Sogno di una Notte di Mezza Estate, Il Mercante di Venezia, La Tempesta, Guerra e Pace, Anna Karenina, Delitto e Castigo, I Fratelli Karamazov, L'Idiota, I Miserabili, Il Conte di Montecristo, I Tre Moschettieri, Madame Bovary, Il Rosso e il Nero, Alla Ricerca del Tempo Perduto, Lo Straniero, La Peste, Il Processo, La Metamorfosi, Faust, I Dolori del Giovane Werther, Siddhartha, Il Grande Gatsby, Il Vecchio e il Mare, Furore, Moby Dick, Le Avventure di Huckleberry Finn, Tom Sawyer, Piccole Donne, Cime Tempestose, Jane Eyre, Oliver Twist, Canto di Natale, Il Ritratto di Dorian Gray, La Fattoria degli Animali, Il Mondo Nuovo, Fahrenheit 451, Il Giovane Holden, Cent'Anni di Solitudine, Lolita, Ulisse, Il Maestro e Margherita",
        60: "Vita Nuova, De Monarchia, Orlando Innamorato, Aminta, La Locandiera, Il Servitore di Due Padroni, Il Giorno, Ultime Lettere di Jacopo Ortis, Dei Sepolcri, I Sepolcri, Canti, Operette Morali, Mastro-don Gesualdo, Novelle Rusticane, Le Confessioni d'un Italiano, Piccolo Mondo Antico, Il Piacere, Alcyone, Senilità, Sei Personaggi in Cerca d'Autore, Enrico IV, L'Allegria, Ossi di Seppia, Cristo si è Fermato a Eboli, La Luna e i Falò, La Bella Estate, Gli Indifferenti, La Ciociara, La Storia, L'Isola di Arturo, Lessico Famigliare, Il Giardino dei Finzi-Contini, Il Giorno della Civetta, Ragazzi di Vita, Una Vita Violenta, Quer Pasticciaccio Brutto de Via Merulana, Il Visconte Dimezzato, Il Cavaliere Inesistente, Marcovaldo, Le Cosmicomiche, La Tregua, Il Sistema Periodico, Le Tigri di Mompracem, Il Corsaro Nero, Antigone, Edipo Re, Medea, Orestea, Le Baccanti, Lisistrata, Le Nuvole, Metamorfosi di Ovidio, Georgiche, Bucoliche, Satyricon, L'Asino d'Oro, De Rerum Natura, Gargantua e Pantagruel, Candido, Le Relazioni Pericolose, Papà Goriot, La Commedia Umana, Germinal, Nana, Bel-Ami, Notre-Dame de Paris, Ventimila Leghe Sotto i Mari, Il Giro del Mondo in 80 Giorni, Viaggio al Centro della Terra, I Fiori del Male, Una Stagione all'Inferno, Il Piccolo Lord, Robinson Crusoe, I Viaggi di Gulliver, L'Isola del Tesoro, Lo Strano Caso del Dottor Jekyll e del Signor Hyde, Il Mastino dei Baskerville, La Guerra dei Mondi, La Macchina del Tempo, Cuore di Tenebra, Passaggio in India, Gita al Faro, La Signora Dalloway, Gente di Dublino, Aspettando Godot, La Montagna Incantata, La Morte a Venezia, I Buddenbrook, Il Lupo della Steppa, Il Tamburo di Latta, L'Uomo Senza Qualità, Il Castello, Le Anime Morte, Il Cappotto, Padri e Figli, Il Giardino dei Ciliegi, Il Gabbiano, Zio Vanja, Il Dottor Zivago, Arcipelago Gulag, La Lettera Scarlatta, I Racconti di Edgar Allan Poe, Il Richiamo della Foresta, Zanna Bianca, L'Amore ai Tempi del Colera, Finzioni, L'Aleph, Pedro Páramo, Il Gioco del Mondo|Rayuela, La Casa degli Spiriti, Cecità, Il Libro dell'Inquietudine, I Lusiadi, La Celestina, La Vita è Sogno, Don Giovanni, Casa di Bambola, Peer Gynt, La Signorina Julie, La Scimmia|Viaggio in Occidente, Il Romanzo dei Tre Regni, Storia di Genji, Norwegian Wood, Kafka sulla Spiaggia, Neve di Primavera, Il Padiglione d'Oro, Il Cacciatore di Aquiloni, Mattatoio n. 5, Comma 22, Sulla Strada, Meridiano di Sangue, La Strada, Il Buio Oltre la Siepe, Beloved|Amatissima, Dune, Fondazione, Io Robot, Neuromante, Le Cronache di Narnia, Lo Hobbit",
        85: "Convivio, De Vulgari Eloquentia, Filocolo, Filostrato, Corbaccio, Trionfi, Morgante, Stanze per la Giostra, La Mandragola, Il Principe, Il Cortegiano, Galateo, La Vita di Benvenuto Cellini, Adone, La Secchia Rapita, Le Baruffe Chiozzotte, I Rusteghi, Saul, Mirra, Vita di Vittorio Alfieri, Le Mie Prigioni, Pinocchio, Le Avventure di Pinocchio, I Viceré, Malombra, Daniele Cortis, Fosca, Cuore, Canne al Vento, Elias Portolu, Una Donna, Rubè, Con gli Occhi Chiusi, Tre Croci, Il Podere, La Cognizione del Dolore, Conversazione in Sicilia, Uomini e No, Il Compagno, Il Garofano Rosso, Fontamara, Vino e Pane, Una Questione Privata, Il Partigiano Johnny, La Malora, Kaputt, La Pelle, Tempo di Uccidere, Il Bell'Antonio, Don Giovanni in Sicilia, Menzogna e Sortilegio, Le Parole Sono Pietre, Il Mare non Bagna Napoli, Diceria dell'Untore, Il Padrone, La Vita Agra, Memoriale, Il Sergente nella Neve, Il Peso della Farfalla, La Chimera, Sostiene Pereira, Notturno Indiano, Oceano Mare, Novecento, Seta, Caos Calmo, Gomorra, L'Amica Geniale, Il Colibrì, Le Otto Montagne, Beowulf, La Canzone di Rolando, La Canzone dei Nibelunghi, Cantar de Mio Cid, I Racconti di Canterbury, La Regina delle Fate, Il Paradiso Perduto, Tom Jones, Tristram Shandy, Pamela, Clarissa, Ragione e Sentimento, Emma, Mansfield Park, Persuasione, L'Abbazia di Northanger, Grandi Speranze, David Copperfield, Casa Desolata, Tempi Difficili, Racconto di Due Città, La Fiera della Vanità, Middlemarch, Tess dei d'Urberville, Jude l'Oscuro, Il Sindaco di Casterbridge, Lord Jim, Nostromo, L'Agente Segreto, Figli e Amanti, L'Amante di Lady Chatterley, Ritratto dell'Artista da Giovane, Finnegans Wake, Le Onde, Orlando, Ritorno a Brideshead, Sotto il Vulcano, Il Potere e la Gloria, Il Nostro Agente all'Avana, Il Signor delle Mosche, Arancia Meccanica, Espiazione, I Versi Satanici, I Figli della Mezzanotte, La Certosa di Parma, La Pelle di Zigrino, Illusioni Perdute, Eugénie Grandet, L'Educazione Sentimentale, Tre Racconti, Bouvard e Pécuchet, L'Assommoir, La Bestia Umana, Una Vita, Palla di Sego, Controcorrente, I Canti di Maldoror, Le Memorie d'Oltretomba, Adolphe, La Principessa di Clèves, Manon Lescaut, Jacques il Fatalista, Il Nipote di Rameau, La Condizione Umana, Viaggio al Termine della Notte, Morte a Credito, La Nausea, Il Secondo Sesso, Memorie di Adriano, L'Opera al Nero, Zazie nel Metrò, Esercizi di Stile, La Vita Istruzioni per l'Uso, L'Amante, Le Particelle Elementari, Gli Anni, I Masnadieri, Don Carlos, Maria Stuarda, Guglielmo Tell, Le Affinità Elettive, Wilhelm Meister, Enrico di Ofterdingen, Gli Elisir del Diavolo, Woyzeck, La Morte di Danton, Effi Briest, Berlin Alexanderplatz, La Marcia di Radetzky, Giobbe, Il Mondo di Ieri, Novella degli Scacchi, La Confusione dei Sentimenti, I Turbamenti del Giovane Törless, Auto da Fé, Anni di Cane, Opinioni di un Clown, La Pianista, Austerlitz, Eugenij Onegin, Un Eroe del Nostro Tempo, Oblomov, I Demoni, Memorie dal Sottosuolo, Umiliati e Offesi, Resurrezione, La Morte di Ivan Il'ič, Noi, L'Armata a Cavallo, Vita e Destino, Mosca-Petuški, Il Giorno dell'Opričnik, I Racconti di Kolyma, Le Storie di Erodoto, La Guerra del Peloponneso, Anabasi, Apologia di Socrate, Simposio, Repubblica, Etica Nicomachea, Poetica, Le Vite Parallele, Annales, Germania, De Bello Gallico, Confessioni di Sant'Agostino, La Città di Dio, Summa Theologiae, Utopia, Elogio della Follia, Saggi di Montaigne, Epopea di Gilgamesh, Mahabharata, Ramayana, Le Mille e una Notte, Shahnameh, Rubaiyat, Popol Vuh",
        100: "Il Milione, Fiore, Detto d'Amore, Tesoretto, Novellino, Baldus, Hypnerotomachia Poliphili, Ragionamenti, La Città del Sole, Dialogo sopra i Due Massimi Sistemi, Il Saggiatore, Scienza Nuova, Dei Delitti e delle Pene, Viaggio Sentimentale, Canti Orfici, Ossi di Seppia, Pianissimo, Frammenti Lirici, Il Codice di Perelà, L'Incendiario, Lemmonio Boreo, Un Uomo Finito, Il Mio Carso, La Persuasione e la Rettorica, Gente in Aspromonte, Il Gioco dei Regni, Il Giorno del Giudizio, Horcynus Orca, Dissipatio H.G., Petrolio, Le Mosche del Capitale, Aracoeli, La Chimera, Ferito a Morte, Il Male Oscuro, La Pietra Lunare, Racconto d'Autunno, Il Ricordo della Basca, Il Compagno dagli Occhi Senza Cigli, Senza Cielo, La Casa in Collina, Paese d'Ombre, Passatore, Il Deserto, Satantango, La Malattia dell'Olanda, Ferdydurke, Le Botteghe Color Cannella, L'Insostenibile Leggerezza dell'Essere, Lo Scherzo, Il Buon Soldato Sc'vèik, Treni Strettamente Sorvegliati, Ho Servito il Re d'Inghilterra, Le Braci, La Famiglia Moskat, Il Mago di Lublino, Il Golem, Il Ponte sulla Drina, Dizionario dei Chazari, Memorie Postume di Brás Cubas, Dom Casmurro, Grande Sertão, La Passione Secondo G.H., L'Ora della Stella, 2666, I Detective Selvaggi, Stella Distante, Il Tunnel, Sopra Eroi e Tombe, L'Invenzione di Morel, I Passi Perduti, Il Regno di Questo Mondo, Il Secolo dei Lumi, Conversazione nella Cattedrale, La Città e i Cani, La Festa del Capro, L'Autunno del Patriarca, Cronaca di una Morte Annunciata, Il Labirinto della Solitudine, La Regione Più Trasparente, Aura, La Morte di Artemio Cruz, El Aleph, Finzioni, Il Libro di Sabbia, Storia Universale dell'Infamia, Il Mulino sul Po, Le Sorelle Materassi, Fontamara, Pane e Vino, Il Seme Sotto la Neve, L'Avventura d'un Povero Cristiano, Il Gattopardo, L'Eredità della Priora, Il Viceré, I Vecchi e i Giovani, Suo Marito, Quaderni di Serafino Gubbio Operatore"
      }
    },
    {
      id: "battaglie_guerre_storia",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Nomina una battaglia o guerra celebre della storia",
      tiers: {
        10: "Prima Guerra Mondiale, Seconda Guerra Mondiale, Guerra Fredda, Guerra del Vietnam, Guerra di Troia, Battaglia di Waterloo|Waterloo, Sbarco in Normandia|D-Day, Pearl Harbor, Guerra Civile Americana, Crociate",
        15: "Guerra dei Cent'Anni, Guerra delle Rose, Guerra del Golfo",
        30: "Battaglia delle Termopili|Termopili, Battaglia di Maratona|Maratona, Battaglia di Salamina, Battaglia di Canne|Canne, Battaglia di Zama, Battaglia di Alesia, Battaglia di Azio, Battaglia di Teutoburgo, Battaglia di Legnano, Battaglia di Lepanto, Battaglia di Trafalgar, Battaglia di Austerlitz, Battaglia di Gettysburg, Battaglia di Stalingrado, Battaglia di El Alamein, Battaglia di Midway, Battaglia di Caporetto, Battaglia di Vittorio Veneto, Battaglia del Piave, Battaglia di Solferino, Spedizione dei Mille, Guerre Puniche, Guerra dei Trent'Anni, Guerra d'Indipendenza Americana, Rivoluzione Francese, Guerra di Corea, Guerra d'Iraq, Guerra in Afghanistan, Guerra delle Falkland, Guerra dei Sei Giorni, Guerra del Kippur",
        60: "Battaglia di Platea, Battaglia di Cheronea, Battaglia di Gaugamela, Battaglia di Isso, Battaglia del Granico, Battaglia dell'Idaspe, Battaglia del Trasimeno, Battaglia della Trebbia, Battaglia del Metauro, Battaglia di Farsalo, Battaglia di Filippi, Battaglia di Ponte Milvio, Battaglia di Adrianopoli, Battaglia dei Campi Catalaunici, Battaglia di Poitiers, Battaglia di Roncisvalle, Battaglia di Hastings, Battaglia di Manzikert, Battaglia di Hattin, Battaglia di Bouvines, Battaglia di Benevento, Battaglia di Tagliacozzo, Battaglia di Campaldino, Battaglia di Crecy, Battaglia di Azincourt, Assedio di Orléans, Caduta di Costantinopoli, Battaglia di Pavia, Battaglia di Marignano, Battaglia di Vienna, Battaglia di Poltava, Battaglia di Saratoga, Battaglia di Yorktown, Battaglia di Marengo, Battaglia di Jena, Battaglia di Borodino, Battaglia di Lipsia, Battaglia di Custoza, Battaglia di San Martino, Battaglia di Calatafimi, Battaglia del Volturno, Battaglia di Lissa, Battaglia di Adua, Battaglia di Tsushima, Battaglia della Marna, Battaglia di Verdun, Battaglia della Somme, Battaglia di Gallipoli, Battaglia dello Jutland, Battaglia d'Inghilterra, Battaglia di Kursk, Battaglia di Montecassino, Battaglia di Anzio, Battaglia delle Ardenne, Battaglia di Iwo Jima, Battaglia di Okinawa, Battaglia di Berlino, Guerra del Peloponneso, Guerre Persiane, Guerre Galliche, Guerra dei Sette Anni, Guerra di Successione Spagnola, Guerra di Crimea, Guerra Franco-Prussiana, Guerra Russo-Giapponese, Guerra Civile Spagnola, Guerra d'Algeria, Guerra d'Indocina, Guerra Iran-Iraq, Guerre Jugoslave",
        85: "Battaglia di Qadesh, Battaglia di Megiddo, Battaglia di Leuttra, Battaglia di Mantinea, Battaglia di Ipso, Battaglia di Eraclea, Battaglia di Ascoli, Battaglia di Benevento, Battaglia delle Isole Egadi, Battaglia di Cinocefale, Battaglia di Magnesia, Battaglia di Pidna, Battaglia di Carre, Battaglia di Tapso, Battaglia di Munda, Battaglia di Bedriaco, Battaglia di Tapae, Battaglia di Edessa, Battaglia del Frigido, Battaglia di Tagina, Battaglia del Vesuvio, Battaglia dello Yarmuk, Battaglia di al-Qadisiyya, Battaglia di Talas, Battaglia di Lechfeld, Battaglia di Stamford Bridge, Battaglia di Las Navas de Tolosa, Battaglia di Muret, Battaglia di Cortenuova, Battaglia di Montaperti, Battaglia della Meloria, Battaglia di Curzola, Battaglia di Bannockburn, Battaglia di Morgarten, Battaglia di Sempach, Battaglia di Kosovo Polje, Battaglia di Nicopoli, Battaglia di Grunwald|Tannenberg, Battaglia di Varna, Battaglia di Castillon, Battaglia di Bosworth, Battaglia di Fornovo, Battaglia di Cerignola, Battaglia del Garigliano, Battaglia di Agnadello, Battaglia di Ravenna, Battaglia di Bicocca, Battaglia di Gavinana, Battaglia di Mühlberg, Battaglia di San Quintino, Battaglia di Alcácer Quibir, Invincibile Armata, Battaglia della Montagna Bianca, Battaglia di Breitenfeld, Battaglia di Lützen, Battaglia di Rocroi, Battaglia di Naseby, Battaglia del Boyne, Battaglia di Blenheim, Battaglia di Torino, Battaglia di Culloden, Battaglia di Rossbach, Battaglia di Leuthen, Battaglia di Plassey, Battaglia di Valmy, Battaglia di Rivoli, Battaglia delle Piramidi, Battaglia del Nilo|Abukir, Battaglia di Hohenlinden, Battaglia di Friedland, Battaglia di Wagram, Battaglia di Salamanca, Battaglia di Vitoria, Battaglia di New Orleans, Battaglia di Boyacá, Battaglia di Ayacucho, Battaglia di Navarino, Battaglia di Alamo, Battaglia di Novara, Battaglia di Balaclava, Battaglia di Magenta, Battaglia di Antietam, Battaglia di Vicksburg, Battaglia di Königgrätz|Sadowa, Battaglia di Sedan, Battaglia di Little Bighorn, Battaglia di Isandlwana, Battaglia di Rorke's Drift, Battaglia di Omdurman, Battaglia di Tannenberg, Battaglia di Gorlice-Tarnów, Battaglia di Passchendaele, Battaglia di Cambrai, Battaglia di Amiens, Battaglia di Varsavia, Battaglia di Guadalajara, Battaglia dell'Ebro, Battaglia di Khalkhin Gol, Battaglia di Dunkerque, Battaglia di Creta, Battaglia di Mosca, Battaglia di Singapore, Battaglia del Mar dei Coralli, Battaglia di Guadalcanal, Battaglia di Salerno, Battaglia di Ortona, Battaglia di Tarawa, Battaglia del Mare delle Filippine, Battaglia del Golfo di Leyte, Battaglia di Dien Bien Phu, Battaglia di Inchon, Offensiva del Tet, Battaglia di Khe Sanh, Guerra del Vespro, Guerra di Chioggia, Guerre d'Italia, Guerra degli Ottant'Anni, Guerra di Successione Austriaca, Guerra dell'Oppio, Guerra Boera, Guerra Ispano-Americana, Guerra Italo-Turca, Guerre Balcaniche, Guerra d'Inverno, Guerra del Biafra",
        100: "Battaglia di Alalia, Battaglia di Cuma, Battaglia di Imera, Battaglia del Crimiso, Battaglia del Sentino, Battaglia di Telamone, Battaglia di Clastidium, Battaglia di Baecula, Battaglia di Ilipa, Battaglia di Campi Magni, Battaglia di Aquae Sextiae, Battaglia di Vercellae, Battaglia di Cheronea, Battaglia di Porta Collina, Battaglia di Pistoria, Battaglia di Bibracte, Battaglia di Gergovia, Battaglia del Monte Graupio, Battaglia di Watling Street, Battaglia di Ctesifonte, Battaglia di Strasburgo, Battaglia di Soissons, Battaglia di Vouillé, Battaglia di Tricamaro, Battaglia di Badon Hill, Battaglia di Karbala, Battaglia del Guadalete, Battaglia di Covadonga, Battaglia di Clontarf, Battaglia di Civitate, Battaglia di Dyrrhachium, Battaglia di Dorileo, Battaglia di Ager Sanguinis, Battaglia di Arsuf, Battaglia di Kalka, Battaglia di Ain Jalut, Battaglia di Falkirk, Battaglia degli Speroni d'Oro, Battaglia di Aljubarrota, Battaglia di Ankara, Battaglia di Anghiari, Battaglia di Maclodio, Battaglia di Caravaggio, Battaglia di Towton, Battaglia di Morat, Battaglia di Nancy, Battaglia di Barletta, Battaglia di Flodden, Battaglia di Chaldiran, Battaglia di Panipat, Battaglia di Mohács, Battaglia di Sekigahara, Battaglia di Nagashino, Battaglia di Noryang, Battaglia di White Mountain, Battaglia di Nördlingen, Battaglia di Marston Moor, Battaglia di Zenta, Battaglia di Malplaquet, Battaglia di Fontenoy, Battaglia di Kunersdorf, Battaglia delle Piane di Abramo, Battaglia di Bunker Hill, Battaglia di Trenton, Battaglia di Cowpens, Battaglia di Fleurus, Battaglia di Lodi, Battaglia di Arcole, Battaglia di Zurich, Battaglia di Eylau, Battaglia di Aspern-Essling, Battaglia di Talavera, Battaglia di Bautzen, Battaglia di Dresden, Battaglia di Quatre Bras, Battaglia di Ligny, Battaglia di Maipú, Battaglia di Carabobo, Battaglia di Junín, Battaglia di San Jacinto, Battaglia di Chancellorsville, Battaglia di Chickamauga, Battaglia di Shiloh, Battaglia di Fredericksburg, Battaglia di Cold Harbor, Battaglia di Mars-la-Tour, Battaglia di Gravelotte, Battaglia di Plevna, Battaglia di Mukden, Battaglia di Coronel, Battaglia delle Falkland, Battaglia di Mons, Battaglia di Ypres, Battaglia dell'Isonzo, Battaglia degli Altipiani, Battaglia di Megiddo, Battaglia di Gazala, Battaglia di Bir Hakeim, Battaglia di Prokhorovka, Battaglia di Kohima, Battaglia di Imphal, Battaglia di Peleliu, Battaglia di Hurtgen, Battaglia di Remagen, Battaglia di Seelow, Battaglia di Goose Green, Battaglia di 73 Easting"
      }
    },
    {
      id: "civilta_popoli_antichi",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Nomina una civiltà o un popolo dell'antichità",
      tiers: {
        10: "Romani, Greci, Egizi|Antichi Egizi, Maya, Aztechi, Inca, Vichinghi, Celti, Etruschi, Fenici, Babilonesi, Persiani, Spartani, Ateniesi",
        15: "Atlantidei, Troiani, Amazzoni, Barbari",
        30: "Sumeri, Assiri, Ittiti, Cartaginesi, Galli, Germani, Goti, Visigoti, Ostrogoti, Vandali, Unni, Longobardi, Franchi, Sassoni, Angli, Normanni, Bizantini, Ebrei, Filistei, Cinesi Antichi, Mongoli, Giapponesi Antichi, Indiani Antichi, Nuragici|Sardi Antichi, Sanniti, Sabini, Latini, Volsci, Liguri, Veneti Antichi, Siculi, Sicani, Elimi, Messapi, Dauni, Peucezi, Lucani, Bruzi, Umbri, Piceni, Osci",
        60: "Minoici|Cretesi, Micenei, Dori, Ioni, Eoli, Achei, Macedoni, Traci, Illiri, Daci, Sciti, Sarmati, Parti, Sasanidi, Medi, Elamiti, Accadi, Amorrei, Cananei, Aramei, Nabatei, Edomiti, Moabiti, Ammoniti, Nubiani|Kushiti, Aksumiti, Berberi|Numidi, Mauri, Garamanti, Iberi, Celtiberi, Lusitani, Vasconi, Britanni, Pitti, Scoti, Calèdoni, Batavi, Cherusci, Suebi|Svevi, Marcomanni, Quadi, Alemanni, Burgundi, Gepidi, Eruli, Alani, Avari, Bulgari, Magiari, Slavi Antichi, Variaghi, Rus', Cazari, Peceneghi, Cumani, Olmechi, Toltechi, Zapotechi, Mixtechi, Teotihuacani, Moche, Nazca, Chimu, Chavin, Tiwanaku, Wari, Muisca, Mapuche, Taino, Caribi, Anasazi|Pueblo, Hopewell, Mississippiani, Irochesi, Cherokee, Sioux, Apache, Navajo, Inuit, Polinesiani, Maori, Aborigeni, Khmer, Champa, Srivijaya, Majapahit, Goguryeo, Baekje, Silla, Yayoi, Jomon, Harappa|Civiltà della Valle dell'Indo, Arii, Maurya, Gupta, Tamil|Chola",
        85: "Hurriti, Mitanni, Cassiti, Caldei, Frigi, Lidi, Lici, Cari, Misi, Bitini, Paflagoni, Cappadoci, Urartei, Colchi, Iberi Caucasici, Albani Caucasici, Battriani, Sogdiani, Tocari, Xiongnu, Xianbei, Rouran, Göktürk, Uiguri Antichi, Tangut, Jurchen, Khitan, Ainu, Lapita, Nok, Ife, Benin, Songhai, Mali, Ghana Antico, Kanem-Bornu, Grande Zimbabwe, Swahili Antichi, Khoisan, Bantu, Guanci, Tartessi, Turdetani, Cantabri, Asturi, Galleci, Vettoni, Vaccei, Carpetani, Oretani, Edetani, Ilergeti, Aquitani, Arverni, Edui, Elvezi, Sequani, Belgi, Nervi, Treveri, Veneti Gallici, Iceni, Briganti, Siluri, Ordovici, Cimbri, Teutoni, Ambroni, Rugi, Sciri, Turcilingi, Turingi, Frisi, Iuti, Geati, Svear, Dani, Reti, Camuni, Leponti, Insubri, Cenomani, Boi, Senoni, Lingoni, Falisci, Capenati, Equi, Ernici, Aurunci, Ausoni, Marsi, Peligni, Marrucini, Vestini, Frentani, Irpini, Campani, Enotri, Morgeti, Itali, Choni, Japigi, Salentini, Ausoni, Corsi, Balari, Iliensi",
        100: "Natufiani, Çatalhöyük, Vinča, Cucuteni-Trypillia, Yamnaya, Cultura del Vaso Campaniforme, Cultura dei Campi di Urne, Cultura di Hallstatt, Cultura di La Tène, Cultura Villanoviana, Cultura di Golasecca, Cultura di Este, Cultura Appenninica, Cultura delle Terramare, Cultura di Polada, Cultura di Ozieri, Cultura di Monte Claro, Cultura di Bonnanaro, Civiltà di Caral-Supe, Civiltà di Valdivia, Civiltà di San Agustín, Civiltà di Marajoara, Civiltà di Paracas, Civiltà di Recuay, Civiltà di Vicús, Civiltà di Lambayeque, Civiltà di Chincha, Civiltà di Chachapoya, Civiltà di Tairona, Civiltà di Quimbaya, Civiltà di Calima, Civiltà di Tolima, Civiltà di Purépecha|Taraschi, Civiltà di Huasteca, Civiltà di Totonaca, Civiltà di Colima, Civiltà di Nayarit, Civiltà di Jalisco, Civiltà di Hohokam, Civiltà di Mogollon, Civiltà di Adena, Civiltà di Poverty Point, Civiltà di Clovis, Civiltà di Folsom, Civiltà di Dilmun, Civiltà di Magan, Civiltà di Meluhha, Civiltà di BMAC|Oxus, Civiltà di Jiroft, Civiltà di Shahr-e Sukhteh, Civiltà di Sialk, Civiltà di Ban Chiang, Civiltà di Dong Son, Civiltà di Sa Huynh, Civiltà di Pyu, Civiltà di Mon, Civiltà di Funan, Civiltà di Chenla, Civiltà di Tarumanagara, Civiltà di Kutai, Civiltà di Kalinga, Civiltà di Pandya, Civiltà di Chera, Civiltà di Satavahana, Civiltà di Kushan, Civiltà di Indo-Greci, Civiltà di Saka, Civiltà di Eftaliti, Civiltà di Göbekli Tepe, Popoli del Mare, Peleset, Sherden, Shekelesh, Lukka, Denyen, Weshesh, Tjeker, Teresh, Ekwesh"
      }
    },
    {
      id: "fobie_paure",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Nomina una fobia reale riconosciuta (es. claustrofobia, aracnofobia...)",
      tiers: {
        10: "Claustrofobia, Aracnofobia, Agorafobia, Acrofobia, Idrofobia, Aerofobia, Ofidiofobia, Cinofobia, Emofobia, Nictofobia",
        15: "Tripofobia, Nomofobia, Coulrofobia, Fobofobia",
        30: "Talassofobia, Entomofobia, Musofobia, Ornitofobia, Zoofobia, Germofobia|Misofobia, Patofobia, Nosofobia, Tanatofobia, Necrofobia, Pirofobia, Astrafobia|Brontofobia, Fotofobia, Fonofobia, Xenofobia, Omofobia, Sociofobia|Fobia Sociale, Glossofobia, Amaxofobia, Belonefobia|Aicmofobia, Odontofobia, Iatrofobia, Emetofobia, Scopofobia, Erotofobia, Gamofobia, Autofobia|Monofobia, Aticifobia, Caculofobia",
        60: "Megalofobia, Microfobia, Batofobia, Vertigofobia, Basofobia, Ablutofobia, Algofobia, Androfobia, Ginofobia, Antropofobia, Apifobia, Spheksophobia, Lepidopterofobia, Batracofobia, Erpetofobia, Ittiologia|Ittiofobia, Selacofobia, Equinofobia, Felinofobia|Ailurofobia, Chirottofobia, Pediofobia, Automatonofobia, Pupafobia, Mascherafobia, Spectrofobia, Phasmofobia, Demonofobia, Cacodemofobia, Triscaidecafobia, Tetrafobia, Esakosioiexekontaexafobia, Cronofobia, Gerascofobia, Gerontofobia, Pedofobia, Filofobia, Pistanthrofobia, Atelofobia, Decidofobia, Ergofobia, Scolionofobia, Bibliophobia|Bibliofobia, Logofobia, Grafofobia, Aritmofobia, Tecnofobia, Ciberfobia, Eletrofobia, Radiofobia, Chemo-fobia|Chemofobia, Farmacofobia, Cibofobia|Sitofobia, Fagofobia, Disfagia, Obesofobia, Eisoptrofobia|Catoptrofobia, Ommetafobia, Podofobia, Tricofobia, Pogonofobia, Chionofobia, Anemofobia, Ombrofobia, Eliophobia|Eliofobia, Selenofobia, Cosmofobia, Astrofobia, Apeirofobia, Kenofobia",
        85: "Submechanophobia|Submeccanofobia, Casadastrafobia, Anatidaefobia, Hippopotomonstrosesquippedaliofobia, Koumpounofobia, Turofobia, Arachibutyrofobia, Pogonofobia, Xantofobia, Eritrofobia, Leucofobia, Melanofobia, Cromofobia, Somnifobia, Oneirofobia, Clinofobia, Pnigofobia, Anginofobia, Cardiofobia, Traumatofobia, Siderodromofobia, Hodofobia, Gefirofobia, Batmofobia, Climacofobia, Cinetofobia, Tachofobia, Stasofobia, Ambulofobia, Dromofobia, Barofobia, Gravofobia, Oclofobia, Demofobia, Enochlofobia, Cleptofobia, Harpaxofobia, Scelerofobia, Merintofobia, Hamartofobia, Enosiofobia, Peccatofobia, Teofobia, Ecclesiofobia, Agiofobia, Stauro-fobia, Coimetrofobia, Tafofobia, Placofobia, Cremnofobia, Ilofobia, Dendrofobia, Antofobia, Botanofobia, Micofobia, Spermatofobia, Parassitofobia, Vermifobia, Scolecifobia, Elmintofobia, Pediculofobia, Acarofobia, Mirmechofobia, Blattofobia, Katsaridafobia, Muscifobia, Culicofobia, Ostraconofobia, Molluscofobia, Bufonofobia, Ranidafobia, Saurofobia, Alektorofobia, Columbafobia, Mottefobia, Lutrafobia, Lupofobia, Agrizoofobia",
        100: "Allodoxafobia, Anuptafobia, Atychiphobia, Aulofobia, Aurofobia, Barofobia, Caliginefobia, Venustrafobia, Ceraunofobia, Cherofobia, Chorofobia, Cibofobia, Coprofobia, Cristallofobia, Deipnofobia, Didaskaleinofobia, Dikephobia, Dorafobia, Doxofobia, Eleuterofobia, Epistassi-fobia, Epistemofobia, Euphobia, Franchofobia, Geliophobia|Geliofobia, Geniofobia, Geumafobia, Gimnofobia, Hagiophobia, Haphefobia|Afefobia, Hedonofobia, Hellenologofobia, Hierofobia, Hypsiphobia, Ideofobia, Ithyphallofobia, Kainolofobia, Kakorrhaphiofobia, Kathisofobia, Koinonifobia, Kopofobia, Kymofobia, Laliophobia|Laliofobia, Leprofobia, Ligirofobia, Lilapsofobia, Limnofobia, Linonofobia, Liticofobia, Lockiofobia, Luifobia, Lygofobia, Macrofobia, Mageirocofobia, Maieusiofobia, Maniofobia, Mastigofobia, Meccanofobia, Medomalacufobia, Melofobia, Meningitofobia, Menofobia, Metallofobia, Metatesiofobia, Metrofobia, Mnemofobia, Molismofobia, Monopatofobia, Musicofobia, Mythofobia, Nebulafobia, Nelofobia, Neofobia, Nefofobia, Noctifobia, Nomatofobia, Novercafobia, Nucleomitufobia, Nudofobia, Numerofobia"
      }
    },
    {
      id: "malattie_condizioni_mediche",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Nomina una malattia, virus o condizione medica conosciuta",
      tiers: {
        10: "Influenza, Raffreddore, Covid-19|Coronavirus, Diabete, Cancro|Tumore, Asma, Allergia, Varicella, Morbillo, Polmonite, Bronchite, Appendicite, Otite, Congiuntivite, Gastrite, Emicrania, Anemia, Alzheimer, Parkinson, Peste, Ebola, AIDS|HIV",
        15: "Mal di Testa, Febbre, Tosse, Mal di Pancia",
        30: "Rosolia, Scarlattina, Parotite|Orecchioni, Pertosse, Tetano, Meningite, Epatite, Tubercolosi, Malaria, Colera, Tifo, Rabbia, Vaiolo, Poliomielite, Difterite, Mononucleosi, Herpes, Fuoco di Sant'Antonio, Celiachia, Intolleranza al Lattosio, Ipertensione, Ipotensione, Infarto, Ictus, Trombosi, Embolia, Aritmia, Tachicardia, Artrosi, Artrite, Osteoporosi, Scoliosi, Ernia, Sciatica, Tendinite, Psoriasi, Dermatite, Eczema, Acne, Vitiligine, Alopecia, Cataratta, Glaucoma, Miopia, Astigmatismo, Presbiopia, Epilessia, Sclerosi Multipla, SLA, Depressione, Schizofrenia, Bipolarismo, Autismo, ADHD, Dislessia, Insonnia, Narcolessia, Anoressia, Bulimia",
        60: "Dengue, Zika, Chikungunya, Febbre Gialla, Lebbra, Sifilide, Gonorrea, Clamidia, Candidosi, Toxoplasmosi, Brucellosi, Salmonellosi, Botulismo, Listeriosi, Legionellosi, Malattia di Lyme, Encefalite, Miocardite, Pericardite, Endocardite, Insufficienza Renale, Calcoli Renali, Calcoli Biliari, Cirrosi, Pancreatite, Colite, Morbo di Crohn, Rettocolite Ulcerosa, Ulcera, Reflusso Gastroesofageo, Diverticolite, Peritonite, Cistite, Prostatite, Endometriosi, Fibroma, Fibromialgia, Lupus, Gotta, Rachitismo, Scorbuto, Pellagra, Beriberi, Emofilia, Talassemia, Leucemia, Linfoma, Melanoma, Sarcoma, Glioblastoma, Fibrosi Cistica, Distrofia Muscolare, Sindrome di Down, Sindrome di Tourette, Sindrome di Asperger, Sindrome di Stoccolma, Sindrome di Stendhal, Daltonismo, Strabismo, Acufene, Labirintite, Vertigini, Sinusite, Rinite, Faringite, Tonsillite, Laringite, Pleurite, Enfisema, BPCO, Apnea Notturna, Piede d'Atleta, Micosi, Scabbia, Pediculosi, Orticaria, Rosacea, Cheratocono",
        85: "Progeria, Elefantiasi, Malattia di Huntington, Malattia di Creutzfeldt-Jakob|Mucca Pazza, Kuru, Sindrome di Guillain-Barré, Miastenia Gravis, Sindrome di Marfan, Sindrome di Ehlers-Danlos, Sindrome di Turner, Sindrome di Klinefelter, Sindrome di Prader-Willi, Sindrome di Angelman, Sindrome di Williams, Sindrome di Rett, Fenilchetonuria, Galattosemia, Porfiria, Emocromatosi, Malattia di Wilson, Malattia di Gaucher, Malattia di Tay-Sachs, Malattia di Fabry, Malattia di Pompe, Sindrome di Reye, Malattia di Kawasaki, Malattia di Behçet, Sindrome di Sjögren, Sclerodermia, Dermatomiosite, Polimialgia Reumatica, Spondilite Anchilosante, Morbo di Paget, Osteogenesi Imperfetta, Acondroplasia, Gigantismo, Acromegalia, Sindrome di Cushing, Morbo di Addison, Morbo di Basedow-Graves, Tiroidite di Hashimoto, Ipotiroidismo, Ipertiroidismo, Feocromocitoma, Diabete Insipido, Sindrome dell'Ovaio Policistico, Sindrome di Raynaud, Sindrome del Tunnel Carpale, Fascite Plantare, Epicondilite, Borsite, Neuroma di Morton, Spondilolistesi, Stenosi Spinale, Aneurisma, Arteriosclerosi, Aterosclerosi, Vene Varicose, Flebite, Linfedema, Sepsi|Setticemia, Shock Anafilattico, Rabdomiolisi, Edema Polmonare, Pneumotorace, Sarcoidosi, Silicosi, Asbestosi, Mesotelioma, Esfagite di Barrett, Acalasia, Sindrome di Gilbert, Sindrome di Crigler-Najjar, Colangite, Steatosi Epatica, Malattia di Whipple, Sprue Tropicale, Pielonefrite, Glomerulonefrite, Sindrome Nefrosica, Rene Policistico, Tripanosomiasi|Malattia del Sonno, Malattia di Chagas, Leishmaniosi, Schistosomiasi, Oncocercosi, Dracunculosi, Filariosi, Trichinosi, Echinococcosi, Cisticercosi, Giardiasi, Amebiasi, Cryptosporidiosi, Istoplasmosi, Aspergillosi, Criptococcosi, Tularemia, Carbonchio|Antrace, Morva, Melioidosi, Febbre Q, Febbre delle Montagne Rocciose, Tifo Esantematico, Febbre Ricorrente, Leptospirosi, Psittacosi, Bartonellosi, Nocardiosi, Actinomicosi, Virus di Marburg, Febbre di Lassa, Hantavirus, Virus Nipah, Virus Hendra, Vaiolo delle Scimmie|Mpox, SARS, MERS, Virus West Nile, Encefalite Giapponese, Encefalite da Zecche",
        100: "Fibrodisplasia Ossificante Progressiva, Insonnia Familiare Fatale, Sindrome di Cotard, Sindrome di Capgras, Sindrome di Alice nel Paese delle Meraviglie, Sindrome della Mano Aliena, Sindrome dell'Accento Straniero, Sindrome di Munchausen, Sindrome di Diogene, Sindrome di Lesch-Nyhan, Sindrome di Proteus, Sindrome di Treacher Collins, Sindrome di Waardenburg, Sindrome di Moebius, Sindrome di Alport, Sindrome di Brugada, Sindrome di Wolff-Parkinson-White, Sindrome di Takotsubo|Sindrome del Cuore Infranto, Sindrome di Budd-Chiari, Sindrome di Zollinger-Ellison, Sindrome di Peutz-Jeghers, Sindrome di Lynch, Sindrome di Li-Fraumeni, Sindrome di Von Hippel-Lindau, Neurofibromatosi, Sclerosi Tuberosa, Atassia di Friedreich, Atassia-Teleangectasia, Malattia di Charcot-Marie-Tooth, Malattia di Niemann-Pick, Malattia di Krabbe, Leucodistrofia Metacromatica, Adrenoleucodistrofia, Malattia di Batten, Malattia di Menkes, Sindrome di Zellweger, Xeroderma Pigmentoso, Epidermolisi Bollosa, Ittiosi Arlecchino, Ipertricosi, Argiria, Metemoglobinemia, Alcaptonuria, Trimetilaminuria, Anosmia Congenita, Insensibilità Congenita al Dolore, Prosopagnosia, Afasia di Broca, Afasia di Wernicke, Sinestesia, Sindrome di Savant, Sindrome di Kleine-Levin, Parasonnia, Catalessia, Sindrome delle Gambe Senza Riposo"
      }
    },
    {
      id: "figure_retoriche",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Nomina una figura retorica della lingua italiana",
      tiers: {
        10: "Metafora, Similitudine, Iperbole, Ossimoro, Onomatopea, Allitterazione, Personificazione, Ironia, Anafora, Antitesi, Allegoria, Metonimia, Sineddoche, Sinestesia",
        15: "Rima, Verso, Strofa, Poesia",
        30: "Climax, Anticlimax, Chiasmo, Anastrofe, Iperbato, Enjambement, Ellissi, Asindeto, Polisindeto, Perifrasi, Eufemismo, Litote, Sarcasmo, Apostrofe, Domanda Retorica|Interrogazione Retorica, Reticenza|Aposiopesi, Paronomasia, Bisticcio, Gioco di Parole, Pleonasmo, Tautologia, Ridondanza, Epifora, Anadiplosi, Enumerazione, Accumulazione, Parallelo|Parallelismo, Antonomasia, Prosopopea, Ipallage",
        60: "Catacresi, Zeugma, Sillessi, Anacoluto, Prolessi, Isteron Proteron, Endiadi, Figura Etimologica, Poliptoto, Omoteleuto, Omoarcto, Assonanza, Consonanza, Paradosso, Adynaton, Preterizione, Correzione|Epanortosi, Dubitazione, Concessione, Epifonema, Epiplexis, Epanalessi, Epanadiplosi, Diafora, Antanaclasi, Asteismo, Antifrase, Meiosi, Tapinosi, Ipotiposi, Ekphrasis, Descriptio, Simbolo, Analogia, Sineddoche Particolarizzante, Metalepsi",
        85: "Aferesi, Sincope, Apocope, Prostesi, Epentesi, Epitesi, Metatesi, Tmesi, Sineresi, Dieresi, Sinalefe, Dialefe, Elisione, Crasi, Palindromo, Anagramma, Acrostico, Lipogramma, Pangramma, Centone, Calembour, Spoonerismo, Malapropismo, Anfibologia, Equivoco, Brachylogia|Brachilogia, Laconismo, Perissologia, Battologia, Macrologia, Isocolo, Tricolon, Tetracolon, Concinnitas, Variatio, Simmetria, Raddoppiamento, Geminatio, Congeries, Distributio, Redditio, Simploche, Mesodiplosi, Traductio, Derivatio, Parechesi, Cacofonia, Eufonia, Armonia Imitativa",
        100: "Anantapodoton, Apodossia, Asimmetria, Bdelygmia, Catacosmesi, Diacope, Diallage, Diasyrmus, Diatyposis, Ecphonesis, Enallage, Enargia, Energia, Epanodo, Eperotesi, Epizeusi, Erotema, Exergasia, Hendiadys, Homeoptoton, Hypophora, Hypozeuxis, Insinuatio, Isocolon, Litotes, Merismo, Metabole, Mimesi, Noema, Occupatio, Oxymoron, Parabola, Paradiastole, Paralepsi, Parecbasis, Paregmenon, Parentesi, Parison, Paroemia, Parrhesia, Periergia, Ploce, Polyptoton, Procatalepsi, Prodiorthosis, Prosapodosi, Protasi, Prozeugma, Scesis Onomaton, Sententia, Solecismo, Sorite, Synathroesmus, Synchysis, Syncrisis, Synoeciosis, Systrophe, Tapinosis, Tautotes, Topografia, Topotesia, Transumptio"
      }
    },
    {
      id: "stili_architettonici_artistici",
      pack: "pop_game",
      difficulty: "hard",
      prompt: "Nomina una corrente artistica o stile architettonico",
      tiers: {
        10: "Rinascimento, Barocco, Gotico, Romanico, Neoclassicismo, Romanticismo, Impressionismo, Cubismo, Surrealismo, Futurismo, Pop Art, Astrattismo, Realismo, Espressionismo, Minimalismo, Street Art",
        15: "Pixel Art, Arte Moderna, Arte Contemporanea, Graffiti",
        30: "Rococò, Manierismo, Post-Impressionismo, Puntinismo|Pointillisme, Divisionismo, Simbolismo, Art Nouveau|Liberty|Jugendstil, Art Déco, Dadaismo|Dada, Metafisica|Pittura Metafisica, Astrattismo Geometrico, Costruttivismo, Suprematismo, De Stijl|Neoplasticismo, Bauhaus, Razionalismo, Brutalismo, Postmodernismo, Decostruttivismo, High-Tech, Fauvismo, Macchiaioli, Verismo, Naturalismo, Preraffaelliti, Iperrealismo, Fotorealismo, Informale, Espressionismo Astratto, Action Painting, Arte Povera, Arte Concettuale, Land Art, Body Art, Performance Art, Op Art|Arte Ottica, Arte Cinetica, Arte Bizantina, Arte Paleocristiana, Arte Greca, Arte Romana, Arte Egizia, Arte Etrusca, Arte Islamica",
        60: "Gotico Internazionale, Gotico Fiammeggiante, Gotico Perpendicolare, Neogotico, Neoromanico, Neobarocco, Neorinascimento, Eclettismo, Secessione Viennese, Scuola di Barbizon, Scapigliatura, Purismo, Nazareni, Biedermeier, Storicismo, Caravaggismo, Tenebrismo, Classicismo, Accademismo, Pompier, Orienalismo|Orientalismo, Cloisonnisme, Sintetismo, Nabis, Die Brücke, Der Blaue Reiter, Nuova Oggettività, Ritorno all'Ordine, Novecento Italiano, Valori Plastici, Aeropittura, Raggismo, Orfismo, Vorticismo, Precisionismo, Muralismo Messicano, Realismo Socialista, Realismo Magico, Spazialismo, Nuclearismo, CoBrA, Tachisme, Color Field, Hard-Edge, Fluxus, Nouveau Réalisme, Transavanguardia, Neo-Espressionismo, Giovani Selvaggi, Bad Painting, Graffiti Art, Vaporwave, Cyberpunk, Solarpunk, Steampunk, Architettura Organica, Stile Internazionale, Metabolismo Giapponese, Parametricismo, Bioarchitettura",
        85: "Arte Rupestre, Arte Cicladica, Arte Minoica, Arte Micenea, Stile Severo, Ellenismo, Arte Carolingia, Arte Ottoniana, Arte Longobarda, Arte Merovingia, Arte Mozarabica, Arte Mudéjar, Stile Manuelino, Plateresco, Churrigueresco, Stile Elisabettiano, Stile Giacobiano, Stile Georgiano, Stile Vittoriano, Stile Edoardiano, Stile Federale, Palladianesimo, Stile Impero, Stile Luigi XIV, Stile Luigi XV, Stile Luigi XVI, Stile Direttorio, Stile Reggenza, Stile Tudor, Stile Shingle, Stile Prairie, Stile Mission, Stile Coloniale, Stile Beaux-Arts, Scuola di Chicago, Funzionalismo, Brutalismo Sovietico, Costruttivismo Russo, Strutturalismo, Regionalismo Critico, Neoclassicismo Semplificato, Stile Littorio, Stile Umbertino, Stile Coppedè, Barocco Siciliano, Barocco Leccese, Gotico Veneziano, Romanico Pisano, Romanico Lombardo, Romanico Pugliese, Stile Arabo-Normanno, Arte Ottomana, Arte Moghul, Arte Safavide, Ukiyo-e, Pittura a Inchiostro|Sumi-e, Wabi-Sabi, Arte Precolombiana, Arte Tribale, Arte Naïf, Art Brut|Outsider Art, Pittura Analitica, Iperrealismo Scultoreo, Neo-Geo, Young British Artists, Arte Relazionale, Net Art, Crypto Art, Glitch Art, Lowbrow|Pop Surrealism, Kitsch",
        100: "Arte Asturiana, Arte Visigota, Arte Insulare|Iberno-Sassone, Stile Urnes, Stile Borre, Stile Jelling, Stile Mammen, Stile Ringerike, Stile Oseberg, Gotico Rayonnant, Gotico Brabançonne, Backsteingotik|Gotico Baltico, Sondergotik, Stile Isabellino, Stile Cisneros, Stile Herreriano, Stile Pombalino, Barocco Petrino, Barocco Naryškin, Barocco Cosacco, Stile Luigi XIII, Stile Enrico II, Stile Francesco I, Stile Regina Anna, Stile Adam, Stile Regency, Stile Biedermeier, Rundbogenstil, Heimatstil, National Romantic Style, Jugendsil, Modernisme Català, Stile Floreale, Stile Nazionale, Amsterdam School, Nieuwe Zakelijkheid, De Ploeg, Bergense School, Scuola dell'Aia, Scuola di Pont-Aven, Scuola di Posillipo, Scuola di Resina, Scuola di Rivara, Scuola Romana, Corrente, Forma 1, Gruppo Origine, Gruppo Enne, Gruppo T, Gruppo Zero, Gutai, Mono-ha, Dansaekhwa, Tropicalismo, Concretismo Brasiliano, Neoconcretismo, Madí, Arte Generativa, Mail Art, Sound Art, Bio Art, Arte Frattale, Massurrealismo, Stuckism, Remodernism, Superflat, Kitsch Movement, Neomodernismo, Blobitecture, Googie, Streamline Moderne, Zigzag Moderne, Tropical Deco"
      }
    },
    {
      id: "protocolli_informatica",
      pack: "space_sci",
      difficulty: "hard",
      prompt: "Nomina un concetto, protocollo, algoritmo o termine dell'informatica",
      tiers: {
        10: "Algoritmo, Bug, Virus, Firewall, Server, Database, Cloud, Wi-Fi, Bluetooth, IP|Indirizzo IP, HTTP|HTTPS, URL, Cookie, Cache, Pixel, Bit, Byte, RAM, CPU, Backup, Password, Hacker, Phishing, Spam, Download, Upload, Streaming, Chat, Email, Link",
        15: "Matrice, Matrix, Blockchain, Metaverso, AI|Intelligenza Artificiale",
        30: "TCP, UDP, DNS, FTP, SSH, VPN, SSL|TLS, API, REST, JSON, XML, YAML, CSV, SQL, NoSQL, Git, Commit, Branch, Merge, Pull Request, Docker, Container, Kubernetes, Linux, Kernel, Terminale|Shell, Compilatore, Interprete, Variabile, Funzione, Array, Oggetto, Classe, Ciclo|Loop, Ricorsione, Puntatore, Thread, Processo, Socket, WebSocket, Proxy, Load Balancer, CDN, Crittografia, Hash, Token, JWT, OAuth, CAPTCHA, Malware, Ransomware, Trojan, Spyware, DDoS, Machine Learning, Deep Learning, Rete Neurale, LLM, Prompt, Open Source, Frontend, Backend, Full Stack, Framework, Libreria, SDK, IDE, Debugging",
        60: "MQTT, SMTP, IMAP, POP3, DHCP, ARP, ICMP, BGP, NAT, CIDR, IPv4, IPv6, gRPC, GraphQL, WebRTC, WebAssembly|WASM, WebGL, DOM, AJAX, CORS, CSRF, XSS, SQL Injection, Buffer Overflow, Zero-Day, Brute Force, Man-in-the-Middle, AES, RSA, SHA-256, MD5, Diffie-Hellman, Chiave Pubblica, Chiave Privata, Firma Digitale, Certificato Digitale, Lista Concatenata|Linked List, Pila|Stack, Coda|Queue, Albero Binario, Grafo, Tabella Hash|Hash Map, Heap, Trie, QuickSort, MergeSort, BubbleSort, Ricerca Binaria, Dijkstra, A-Star|A*, BFS, DFS, Programmazione Dinamica, Big O|Notazione O-Grande, Complessità Temporale, Deadlock, Race Condition, Mutex, Semaforo, Garbage Collector, Memory Leak, Polimorfismo, Ereditarietà, Incapsulamento, Astrazione, Design Pattern, Singleton, Observer, Factory, MVC, MVVM, Microservizi, Serverless, CI/CD, DevOps, Agile, Scrum, Refactoring, Unit Test, Regex|Espressione Regolare, Unicode, UTF-8, ASCII, Endianness, Floating Point, Bitwise",
        85: "QUIC, HTTP/3, SCTP, WebTransport, CoAP, AMQP, STOMP, LDAP, Kerberos, SAML, OpenID Connect, PKI, HSTS, CSP, SameSite, Sandbox, Hypervisor, Macchina Virtuale, Microkernel, Monolitic Kernel, System Call, Interrupt, DMA, Pipelining, Branch Prediction, Cache Miss, Cache Hit, L1 Cache, NUMA, SIMD, AVX, CUDA, Shader, Ray Tracing, Rasterizzazione, Z-Buffer, Frustum Culling, Quadtree, Octree, BVH, Albero Rosso-Nero, Albero AVL, B-Tree, Bloom Filter, Skip List, Disjoint Set|Union-Find, Bellman-Ford, Floyd-Warshall, Kruskal, Prim, Knuth-Morris-Pratt|KMP, Rabin-Karp, Aho-Corasick, Huffman, LZ77, LZW, FFT|Trasformata di Fourier Veloce, Monte Carlo, Minimax, Alpha-Beta Pruning, Backtracking, Greedy, Divide et Impera, Teorema CAP, Consenso Raft, Paxos, Byzantine Fault Tolerance, Eventual Consistency, ACID, BASE, Sharding, Partizionamento, Replica, Indice B-Tree, MVCC, Write-Ahead Logging|WAL, ORM, Dependency Injection, Inversion of Control, Monade, Funtore, Currying, Closure, Lambda, Coroutine, Async/Await, Promise, Event Loop, Actor Model, CSP, Lock-Free, Wait-Free, Compare-and-Swap|CAS, ABA Problem, Spectre, Meltdown, Rowhammer, Fuzzing, Static Analysis, AST|Abstract Syntax Tree, Lexer, Parser, Bytecode, JIT|Just-in-Time, AOT, LLVM, Linker, Loader, ELF",
        100: "CRDT, Merkle Tree, Patricia Trie, Rope, Fenwick Tree|Binary Indexed Tree, Segment Tree, Treap, Splay Tree, Fibonacci Heap, Binomial Heap, Pairing Heap, Van Emde Boas Tree, Suffix Array, Suffix Tree, Burrows-Wheeler Transform, Timsort, Introsort, Radix Sort, Counting Sort, TimSort, Bogosort, Stooge Sort, Tarjan, Kosaraju, Edmonds-Karp, Dinic, Ford-Fulkerson, Hopcroft-Karp, Hungarian Algorithm, CYK Algorithm, Earley Parser, LR Parser, LL Parser, Pratt Parser, Hindley-Milner, Lambda Calcolo, Macchina di Turing, Problema della Fermata, Teorema di Rice, Classe NP-Completa, Riduzione Polinomiale, Teorema di Cook-Levin, P vs NP, Automi a Stati Finiti, Espressione S-Expression, Homoiconicità, Continuazione|Call/cc, Tail Call Optimization, Trampoline, Defunctionalization, Affine Types, Linear Types, Dependent Types, Zero-Knowledge Proof, zk-SNARK, Homomorphic Encryption, Elliptic Curve Cryptography|ECC, ChaCha20, Poly1305, Argon2, Bcrypt, Scrypt, PBKDF2, HMAC, TOTP, HOTP, FIDO2, WebAuthn"
      }
    },
    {
      id: "catene_montuose",
      pack: "geo_nat",
      difficulty: "hard",
      prompt: "Nomina una catena montuosa o massiccio del mondo",
      tiers: {
        10: "Alpi, Appennini, Dolomiti, Himalaya, Ande, Montagne Rocciose, Pirenei, Monti Urali|Urali, Caucaso, Carpazi",
        15: "Alpi Apuane, Atlante, Kilimangiaro",
        30: "Alpi Marittime, Alpi Cozie, Alpi Graie, Alpi Pennine, Alpi Lepontine, Alpi Retiche, Alpi Carniche, Alpi Giulie, Alpi Orobie, Prealpi, Appalachi, Sierra Nevada, Sierra Madre, Alpi Scandinave, Monti Balcani, Alpi Dinariche, Rodopi, Pindo, Monti Tatra, Sudeti, Selva Nera, Giura, Vosgi, Massiccio Centrale, Monti Cantabrici, Sistema Iberico, Cordigliera Betica, Monti del Tauro, Monti Zagros, Hindu Kush, Karakoram, Pamir, Kunlun, Tian Shan, Altai, Monti del Drago|Drakensberg, Grande Catena Divisoria, Alpi Meridionali",
        60: "Alpi Liguri, Alpi Svizzere, Alpi Austriache, Alpi Bavaresi, Alpi Bernesi, Alpi Glaronesi, Alpi Venoste, Alpi Breonie, Alpi Aurine, Alpi Pusteresi, Alpi Atesine, Alpi Dolomitiche, Alpi Cadorine, Alpi Tolmezzine, Appennino Ligure, Appennino Tosco-Emiliano, Appennino Umbro-Marchigiano, Appennino Abruzzese, Appennino Sannita, Appennino Campano, Appennino Lucano, Appennino Calabro, Appennino Siculo, Madonie, Nebrodi, Peloritani, Monti Iblei, Monti Sicani, Supramonte, Gennargentu, Sila, Aspromonte, Pollino, Gargano, Monti Sibillini, Monti della Laga, Monti Simbruini, Monti Ernici, Monti Lepini, Monti Ausoni, Monti Aurunci, Monti Lattari, Monti Picentini, Monti del Matese, Catena delle Cascate|Cascade Range, Catena Costiera, Monti Brooks, Catena dell'Alaska, Monti Mackenzie, Monti Laurenziani, Monti Ozark, Sierra Madre Occidentale, Sierra Madre Orientale, Sierra Madre del Sud, Cordigliera Centrale, Cordigliera Orientale, Cordigliera Occidentale, Cordigliera Bianca, Cordigliera Reale, Sierra de Córdoba, Altopiano della Guiana, Monti dell'Atlante, Rif, Anti-Atlante, Alto Atlante, Medio Atlante, Hoggar|Ahaggar, Tibesti, Monti Marra, Acrocoro Etiopico, Monti Simien, Monti Bale, Ruwenzori, Monti Virunga, Monti Mitumba, Monti Kipengere, Monti Lebombo, Monti Cederberg, Monti Elburz, Monti del Ponto, Monti del Libano, Anti-Libano, Monti dell'Hegiaz, Monti dell'Asir, Monti dell'Hajar, Monti Sulaiman, Monti Kirthar, Ghati Occidentali, Ghati Orientali, Monti Vindhya, Monti Satpura, Monti Aravalli, Monti Patkai, Monti Arakan, Monti Tenasserim, Catena Annamitica, Monti Titiwangsa, Monti Barisan, Monti Jayawijaya, Monti Maoke, Monti Owen Stanley, Monti Qinling, Monti Hengduan, Monti Daxue, Monti Qilian, Monti Taihang, Monti Changbai, Monti Wuyi, Monti Nanling, Alpi Giapponesi, Monti Hidaka, Monti Ou, Monti Taebaek, Monti Sobaek, Monti Saiani, Monti Stanovoj, Monti Jablonovyj, Monti di Verchojansk, Monti Čerskij, Monti Kolyma, Monti dei Coriachi, Catena Centrale della Kamčatka, Monti Sikhote-Alin, Monti Byrranga, Monti Putorana, Monti Pennini, Grampiani, Highlands, Monti Cambrici, Monti Wicklow, Monti Macgillycuddy's Reeks, Monti Harz, Monti Metalliferi|Erzgebirge, Selva Boema, Selva di Turingia, Taunus, Eifel, Ardenne, Monti Fichtel, Alpi di Svevia, Giura Francone, Alpi di Stiria, Alpi di Salisburgo, Alti Tauri, Bassi Tauri, Alpi della Zillertal, Alpi di Tux, Alpi di Kitzbühel, Alpi del Dachstein, Alpi di Berchtesgaden, Alpi di Kamnik, Caravanche, Velebit, Prokletije, Monti Šar, Monti Rila, Monti Pirin, Monti Strandža, Monti Apuseni, Monti Făgăraș, Monti Bucegi, Monti Retezat, Monti Beschidi, Monti Fatra, Monti Transantartici, Monti Ellsworth, Monti Gamburtsev, Monti Prince Charles, Monti Queen Maud, Monti Watkins, Monti Stauning, Monti Torngat, Monti Blue Ridge, Monti Adirondack, Monti Catskill, Monti White, Monti Green, Monti Allegheny, Monti Cumberland, Monti Teton, Monti Wasatch, Monti Uinta, Monti Sangre de Cristo, Monti San Juan, Monti Sawatch, Monti Bitterroot, Monti Absaroka, Monti Bighorn, Monti Wind River, Black Hills, Monti Olympic, Monti Klamath, Monti Santa Lucia, Monti San Gabriel, Monti San Bernardino, Monti Chugach, Monti Wrangell, Monti Saint Elias, Monti Aleutini, Monti Flinders, Monti MacDonnell, Monti Hamersley, Monti Darling, Alpi Australiane, Monti Snowy, Blue Mountains, Monti Tararua, Monti Ruahine, Monti Kaikoura, Monti Remarkables",
        85: "Monti Berici, Colli Euganei, Monti Lessini, Piccole Dolomiti, Altopiano di Asiago, Massiccio del Grappa, Cansiglio, Monti della Tolfa, Monti Sabatini, Monti Cimini, Monti Volsini, Colli Albani, Monti Prenestini, Monti Lucretili, Monti Sabini, Monti Reatini, Monti Martani, Monti Amerini, Monti della Calvana, Pratomagno, Alpe di Catenaia, Monti del Chianti, Colline Metallifere, Monti dell'Uccellina, Monti Pisani, Monti della Daunia, Murge, Serre Calabresi, Catena Costiera Calabra, Monti del Sulcis, Monti del Sarrabus, Monti di Alà, Monti del Limbara, Monti del Marghine, Monti del Goceano, Monti del Montiferru, Monti di Oliena, Monti della Gallura, Sierra Morena, Sistema Centrale, Sierra de Guadarrama, Sierra de Gredos, Picos de Europa, Serra da Estrela, Serra de Sintra, Serra de Monchique, Serra do Gerês, Serra de Tramuntana, Monti Maures, Esterel, Luberon, Alpilles, Cevenne, Monts Dore, Cantal, Morvan, Monti del Beaujolais, Monti del Lione, Massiccio dell'Armorica, Alpi di Provenza, Massiccio degli Écrins, Massiccio del Vanoise, Massiccio del Monte Bianco, Massiccio del Beaufortain, Massiccio degli Aravis, Massiccio dello Chablais, Massiccio della Chartreuse, Massiccio del Vercors, Massiccio dei Bauges, Massiccio di Belledonne, Alpi del Delfinato, Alpi di Savoia, Alpi Urane, Alpi Ticinesi, Alpi dell'Adula, Alpi del Bernina, Alpi dell'Albula, Alpi del Silvretta, Alpi del Plessur, Alpi di Livigno, Alpi dell'Ortles, Alpi dell'Adamello, Dolomiti di Brenta, Dolomiti di Sesto, Dolomiti di Braies, Dolomiti d'Ampezzo, Dolomiti di Zoldo, Dolomiti Bellunesi, Pale di San Martino, Gruppo della Marmolada, Gruppo del Sella, Gruppo del Catinaccio, Gruppo del Sassolungo, Gruppo delle Odle, Gruppo del Puez, Gruppo del Cristallo, Gruppo del Sorapiss, Gruppo dell'Antelao, Gruppo del Pelmo, Gruppo della Civetta, Gruppo della Moiazza, Gruppo dello Schiara, Gruppo del Bosconero, Gruppo del Duranno, Gruppo del Preti, Gruppo del Coglians, Gruppo del Canin, Gruppo del Montasio, Gruppo del Mangart, Gruppo del Triglav, Alpi di Sarentino, Alpi di Vizze, Alpi di Pusteria, Monti di Fundres, Vedrette di Ries, Gruppo del Tessa, Gruppo dell'Ortles-Cevedale, Gruppo del Sobretta-Gavia, Gruppo dell'Adamello-Presanella, Prealpi Luganesi, Prealpi Bergamasche, Prealpi Bresciane, Prealpi Gardesane, Prealpi Venete, Prealpi Bellunesi, Prealpi Carniche, Prealpi Giulie, Prealpi Slovene",
        100: "Monti Cantabrici Orientali, Montes de León, Montes de Toledo, Sierra de Albarracín, Sierra de Cazorla, Sierra de Segura, Sierra de las Nieves, Sierra de Grazalema, Sierra de Aracena, Sierra de Francia, Sierra de Béjar, Sierra de Ayllón, Sierra de la Demanda, Sierra de Urbión, Sierra del Moncayo, Sierra de Javalambre, Sierra de Gúdar, Serra do Marão, Serra do Alvão, Serra da Peneda, Serra do Soajo, Serra da Lousã, Serra do Açor, Serra de São Mamede, Monti di Krkonoše, Monti Jizera, Monti Lusaziani, Monti Orlické, Monti Jeseníky, Monti Beskydy, Piccoli Carpazi, Carpazi Bianchi, Monti Javorníky, Monti Strážov, Piccola Fatra, Grande Fatra, Bassi Tauri, Bassi Tatra, Monti Metalliferi Slovacchi, Monti Vihorlat, Monti Bieszczady, Monti Gorgany, Monti Čornohora, Monti Maramureș, Monti Rodna, Monti Călimani, Monti Gurghiu, Monti Harghita, Monti Vrancea, Monti Ciucaș, Monti Piatra Craiului, Monti Parâng, Monti Godeanu, Monti Țarcu, Monti Banato, Monti Semenic, Monti Poiana Ruscă, Monti Bihor, Monti Gilău, Monti Trascău, Monti Vlădeasa, Monti Meseș, Monti Plopiș, Monti Codru-Moma, Monti Zarand, Monti Metaliferi, Monti Cindrel, Monti Lotru, Monti Latoriței, Monti Căpățânii, Monti Cozia, Monti Iezer-Păpușa, Monti Leaota, Monti Baiului, Monti Grohotiș, Monti Tătaru, Monti Siriu, Monti Podu Calului, Monti Buzău, Monti Penteleu, Monti Ivănețu, Monti Brețcu, Monti Nemira, Monti Berzunți, Monti Tarcău, Monti Goșmanu, Monti Stânișoara, Monti Bistrița, Monti Ceahlău, Monti Hășmaș, Monti Giurgeu, Monti Suhard, Monti Giumalău, Monti Rarău, Monti Obcina Mare, Monti Obcina Feredeului, Monti Obcina Mestecăniș"
      }
    }
  ];

  // Mappa difficoltà domande ("easy" | "medium" | "hard") per tutte le categorie
  const DIFFICULTY_BY_ID = {
    // FACILI
    sistema_solare: "easy",
    stati_mondo: "easy",
    regioni_italia: "easy",
    capoluoghi_italia: "easy",
    mammiferi: "easy",
    uccelli: "easy",
    animali_marini: "easy",
    insetti_aracnidi: "easy",
    frutti: "easy",
    razze_cani: "easy",
    videogiochi_famosi: "easy",
    film_disney_pixar: "easy",
    supereroi: "easy",
    strumenti_musicali: "easy",
    formati_pasta: "easy",
    ingredienti_pizza: "easy",
    dolci_italiani: "easy",
    sport_olimpici: "easy",
    squadre_calcio: "easy",
    marche_auto: "easy",
    professioni: "easy",
    colori: "easy",
    oggetti_cucina: "easy",
    capi_abbigliamento: "easy",
    mezzi_trasporto: "easy",
    app_social: "easy",
    verdure_ortaggi: "easy",
    festivita_ricorrenze: "easy",
    elementi_meteo_natura: "easy",
    dessert_frutta_secca_gelato: "easy",
    mobili_arredamento: "easy",
    marche_tecnologia: "easy",
    materie_scolastiche: "easy",
    oggetti_scuola_ufficio: "easy",

    // MEDIE
    organi_corpo: "medium",
    dinosauri: "medium",
    invenzioni_storia: "medium",
    elementi_spazio_astronomia: "medium",
    cose_nello_spazio_scifi: "medium",
    parti_astronave_auto: "medium",
    capitali_europee: "medium",
    isole_mondo: "medium",
    fiori_piante: "medium",
    lingue_mondo: "medium",
    monumenti_mondo: "medium",
    mari_oceani: "medium",
    rettili_anfibi: "medium",
    personaggi_videogiochi: "medium",
    anime_manga: "medium",
    cantanti_italiani: "medium",
    star_wars_lotr_hp: "medium",
    giochi_tavolo_carte: "medium",
    mitologia: "medium",
    generi_musicali: "medium",
    serie_tv: "medium",
    cartoni_animati_occidentali: "medium",
    oscar_film_famosi: "medium",
    supercattivi_cinema_fumetti: "medium",
    creature_fantasy_horror: "medium",
    formaggi_italiani: "medium",
    bevande_cocktail: "medium",
    spezie_erbe: "medium",
    piatti_tipici_italiani: "medium",
    marchi_moda_lusso: "medium",
    sportivi_leggendari: "medium",
    feste_giochi_infanzia: "medium",

    // DIFFICILI
    costellazioni: "hard",
    elementi_chimici: "hard",
    stelle_famose: "hard",
    linguaggi_programmazione: "hard",
    missioni_spaziali: "hard",
    scienziati_famosi: "hard",
    unita_misura: "hard",
    pietre_minerali: "hard",
    fiumi_mondo: "hard",
    montagne_vulcani: "hard",
    personaggi_storici: "hard",
    alberi_bosco_frutto: "hard",
    fiumi_laghi_italiani: "hard",
    capitali_mondo_extra_eu: "hard",
    registi_cinema: "hard",
    scrittori_poeti: "hard",
    pittori_artisti: "hard",
    danze_balli: "hard",
    ossa_scheletro: "hard",
    filosofi_pensatori: "hard",
    imperatori_romani: "hard",
    compositori_classici: "hard",
    stati_usa: "hard",
    deserti_mondo: "hard",
    valute_monete: "hard",
    vini_vitigni_italiani: "hard"
  };

  // Compilazione del database in memoria con indice O(1) e statistiche
  const TIER_META = {
    10:  { key: "plankton", label: "Comune",            points: 10, shards: 1, css: "t-plankton" },
    15:  { key: "clever",   label: "Scontata",          points: 15, shards: 2, css: "t-clever"   },
    30:  { key: "schooler", label: "Buona",             points: 30, shards: 3, css: "t-schooler" },
    60:  { key: "rare",     label: "Rara",              points: 60, shards: 6, css: "t-rare"     },
    85:  { key: "deep",     label: "Molto Rara",        points: 85, shards: 10, css: "t-deep"    },
    100: { key: "quasar",   label: "Uno su un Quasar!", points: 100, shards: 18, css: "t-quasar" }
  };

  function basicNormalize(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[’'`]/g, " ")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // ==================== NORMALIZZAZIONE SMART & INDICI ANTI-AMBIGUITÀ ====================
  const LEADING_ARTICLE_RE = /^(il|lo|la|i|gli|le|un|uno|una|l|the|a|an|el|los|las|les)\s+/;
  const LEADING_TITLE_RE = /^(san|santa|santo|sant|dottor|dott|dr|doctor|mr|mrs|ms|mister|commissario|ispettore)\s+/;
  const GENERIC_CATEGORY_PREFIX_RE = /^(ponte|museo|musei|musee|galleria|pinacoteca|palazzo|castello|reggia|teatro|parco nazionale|parco|legge|leggi|teoria|teorema|principio|effetto|paradosso|equazione|battaglia|guerra|assedio|rivoluzione|trattato|sbarco|bombardamento|terremoto|eruzione|premio|medaglia|coppa|trofeo|stella|pasta|spaghetti|penne|rigatoni|tagliatelle|fusilli|farfalle|linguine|bucatini|trofie|orecchiette|risotto|zuppa|faccina|emoji)\s+(?:(?:di|del|della|dello|dei|degli|delle|d|al|alla|allo|ai|agli|alle|sul|sullo|sulla|su|in|con|che|da)\s+)?/;
  const TRAILING_COMPANY_RE = /\s+(games|studios|studio|entertainment|interactive|comics|pictures|films|records|software|corp|corporation|inc|ltd|group|motors|airlines|awards|award|podcast|show|mod|beer)$/;
  const TRAILING_VERSION_RE = /\s+(20\d\d|19\d\d|[1-9]\d?|ii|iii|iv|v|vi|vii|viii|ix|x)$/;
  const PEOPLE_CAT_RE = /(scienziat|attor|regist|cantant|cantaut|chitarrist|rapper|sportiv|calciat|pittor|scrittor|filosof|composit|astronaut|personagg|youtuber|streamer|tiktoker|imperator|pilot|tennist|comic|storic|dj_produtt|bibbia|trash)/i;
  const PHRASE_CAT_RE = /(proverbi|frasi_cult|tormentoni|spot_slogan|canzoni_meme|serie_parodie|canzoni_italiane|canzoni_internazionali|canzoni_sanremo|canzoni_natale|fiabe_favole)/i;
  const NO_MORPH_CAT_RE = /(elementi_chimici|linguaggi_programmazione|unita_misura|criptovalute|protocolli_informatica|sistema_solare|stelle_famose)/i;

  const NUM_WORD_TO_DIGIT = {
    zero: "0", uno: "1", una: "1", due: "2", tre: "3", quattro: "4", cinque: "5",
    sei: "6", sette: "7", otto: "8", nove: "9", dieci: "10", undici: "11", dodici: "12",
    tredici: "13", quattordici: "14", quindici: "15", sedici: "16", diciassette: "17",
    diciotto: "18", diciannove: "19", venti: "20", trenta: "30", quaranta: "40",
    cinquanta: "50", sessanta: "60", settanta: "70", ottanta: "80", novanta: "90",
    cento: "100", mille: "1000"
  };
  const ROMAN_TO_DIGIT = {
    ii: "2", iii: "3", iv: "4", v: "5", vi: "6", vii: "7", viii: "8", ix: "9", x: "10"
  };

  const GENERIC_STOPWORDS = Object.create(null);
  [
    "il", "lo", "la", "i", "gli", "le", "un", "uno", "una", "di", "del", "della", "dello", "dei", "degli", "delle",
    "da", "dal", "dalla", "in", "nel", "nella", "con", "su", "sul", "sulla", "per", "tra", "fra", "che", "chi", "non",
    "piu", "come", "cosa", "tutto", "tutti", "senza", "sempre", "molto", "bene", "male", "gran", "grande", "piccolo",
    "nuovo", "nuova", "vecchio", "vecchia", "primo", "prima", "secondo", "seconda", "terzo", "terza", "ultimo", "ultima",
    "the", "and", "for", "with", "from", "you", "your", "are", "not", "all", "one", "two", "new", "old", "big", "super",
    "san", "santa", "santo", "torre", "statua", "chiesa", "ponte", "castello", "museo", "musei", "parco", "lago", "monte",
    "fiume", "isola", "isole", "mare", "golfo", "stretto", "deserto", "vulcano", "citta", "paese", "stato", "regno",
    "repubblica", "premio", "coppa", "medaglia", "stella", "guerra", "battaglia", "legge", "teoria", "teorema", "principio",
    "effetto", "paradosso", "pasta", "pizza", "torta", "zuppa", "risotto", "salsa", "crema", "olio", "acqua", "vino", "birra",
    "faccina", "emoji", "cane", "gatto", "pesce", "uccello", "uomo", "donna", "casa", "storia", "vita", "mondo", "tempo",
    "giorno", "notte", "sole", "luna", "terra", "fuoco", "aria", "cuore", "mano", "occhio", "testa", "porta", "strada",
    "piazza", "palazzo", "teatro", "villa", "fontana", "arco", "tempio", "libro", "film", "serie", "gioco", "canzone",
    "festa", "sagra", "palio", "carnevale", "re", "regina", "principe", "dottore", "signore", "signora", "capitano",
    "maestro", "padre", "madre", "figlio", "figlia", "fratello", "sorella", "amico", "amore", "morte", "dio", "santo",
    "italia", "italiano", "italiana", "europa", "america", "mondo", "nord", "sud", "est", "ovest", "rosso", "rossa",
    "nero", "nera", "bianco", "bianca", "verde", "blu", "giallo", "gialla", "oro", "argento", "ferro", "pietra",
    "sport", "club", "team", "band", "music", "video", "game", "games", "world", "star", "wars", "man", "woman", "boy", "girl",
    "king", "queen", "dark", "black", "white", "red", "blue", "green", "gold", "silver", "iron", "fire", "ice", "dead",
    "last", "first", "good", "bad", "best", "real", "city", "united", "inter", "fc", "ac", "as", "ss", "sc",
    "stati", "paesi", "torri", "statue", "ponti", "laghi", "monti", "fiumi", "leggi", "teorie", "principi", "effetti",
    "guerre", "battaglie", "premi", "coppe", "stelle", "paste", "pizze", "torte", "faccine", "ciao", "salve",
    "buongiorno", "buonasera", "grazie", "prego", "scusa", "bello", "bella", "brutto", "brutta", "povero", "povera",
    "ricco", "ricca", "fatto", "fatta", "dire", "fare", "andare", "stare", "essere", "avere", "zona", "parte", "tipo",
    "modo", "nome", "roba", "gente", "niente", "nulla", "nessuno", "qualcosa", "qualcuno", "altro", "altra", "ogni",
    "quale", "quanto", "quando", "dove", "perche", "allora", "quindi", "anche", "ancora", "solo", "sola", "molti",
    "molte", "poco", "poca", "tanto", "tanta", "troppo", "troppa", "stesso", "stessa", "proprio", "meglio", "peggio",
    "fuori", "dentro", "sopra", "sotto", "avanti", "dietro", "vicino", "lontano", "marmo", "scienza", "fisica"
  ].forEach(function (w) { GENERIC_STOPWORDS[w] = true; });

  const SURNAME_PARTICLES = Object.create(null);
  ["da", "di", "de", "del", "della", "dello", "dei", "degli", "delle", "van", "von", "la", "le", "el", "al", "san", "mc", "mac", "o", "d"].forEach(function (w) {
    SURNAME_PARTICLES[w] = true;
  });

  function stripLeadingArticles(normStr) {
    let cur = String(normStr || "").trim();
    for (let step = 0; step < 2; step++) {
      const next = cur.replace(LEADING_ARTICLE_RE, "").trim();
      if (!next || next === cur) break;
      cur = next;
    }
    return cur;
  }

  function stripLeadingTitle(normStr) {
    const cur = String(normStr || "").trim();
    const next = cur.replace(LEADING_TITLE_RE, "").trim();
    return (next && next !== cur && next.length >= 4) ? next : "";
  }

  function normalizeNumbersInText(normStr) {
    const parts = String(normStr || "").split(" ");
    let changed = false;
    const out = parts.map(function (tok, idx) {
      if (NUM_WORD_TO_DIGIT[tok]) {
        changed = true;
        return NUM_WORD_TO_DIGIT[tok];
      }
      if (idx > 0 && ROMAN_TO_DIGIT[tok]) {
        changed = true;
        return ROMAN_TO_DIGIT[tok];
      }
      return tok;
    });
    return changed ? out.join(" ") : "";
  }

  const IRREGULAR_MORPH_PAIRS = [
    ["uomo", "uomini"], ["dito", "dita"], ["braccio", "braccia"], ["labbro", "labbra"],
    ["ginocchio", "ginocchia"], ["osso", "ossa"], ["uovo", "uova"], ["mano", "mani"],
    ["bue", "buoi"], ["piede", "piedi"], ["ala", "ali"], ["arma", "armi"], ["tempio", "templi"],
    ["dio", "dei"], ["occhio", "occhi"], ["orecchio", "orecchie"], ["orecchia", "orecchie"],
    ["sopracciglio", "sopracciglia"], ["ciglio", "ciglia"], ["riso", "risa"], ["muro", "mura"]
  ];
  const IRREGULAR_MORPH_MAP = Object.create(null);
  IRREGULAR_MORPH_PAIRS.forEach(function (pair) {
    if (!IRREGULAR_MORPH_MAP[pair[0]]) IRREGULAR_MORPH_MAP[pair[0]] = [];
    if (!IRREGULAR_MORPH_MAP[pair[1]]) IRREGULAR_MORPH_MAP[pair[1]] = [];
    IRREGULAR_MORPH_MAP[pair[0]].push(pair[1]);
    IRREGULAR_MORPH_MAP[pair[1]].push(pair[0]);
  });

  function expandItalianWordMorph(word) {
    const w = String(word || "");
    if (w.length < 3) return [];
    const out = [];
    function add(v) {
      if (v && v !== w && v.length >= 3 && out.indexOf(v) === -1) out.push(v);
    }

    if (IRREGULAR_MORPH_MAP[w]) {
      IRREGULAR_MORPH_MAP[w].forEach(add);
    }

    // Regole plurali/singolari italiane mirate (sicure: -co/-chi, -ca/-che, -go/-ghi, -ga/-ghe, -cia/-ce, -gia/-ge, -io/-i, -o/-i, -a/-e, -e/-i)
    if (w.endsWith("chi") && w.length >= 4) { add(w.slice(0, -3) + "co"); add(w.slice(0, -3) + "ca"); }
    else if (w.endsWith("che") && w.length >= 4) { add(w.slice(0, -3) + "ca"); add(w.slice(0, -3) + "co"); }
    else if (w.endsWith("ghi") && w.length >= 4) { add(w.slice(0, -3) + "go"); add(w.slice(0, -3) + "ga"); }
    else if (w.endsWith("ghe") && w.length >= 4) { add(w.slice(0, -3) + "ga"); add(w.slice(0, -3) + "go"); }
    else if (w.endsWith("co") && w.length >= 3) { add(w.slice(0, -2) + "chi"); add(w.slice(0, -2) + "ci"); }
    else if (w.endsWith("ca") && w.length >= 3) { add(w.slice(0, -2) + "che"); }
    else if (w.endsWith("go") && w.length >= 3) { add(w.slice(0, -2) + "ghi"); add(w.slice(0, -2) + "gi"); }
    else if (w.endsWith("ga") && w.length >= 3) { add(w.slice(0, -2) + "ghe"); }

    if (w.endsWith("cia") && w.length >= 5) { add(w.slice(0, -3) + "ce"); add(w.slice(0, -3) + "cie"); }
    else if (w.endsWith("gia") && w.length >= 5) { add(w.slice(0, -3) + "ge"); add(w.slice(0, -3) + "gie"); }
    else if (w.endsWith("cie") && w.length >= 5) { add(w.slice(0, -3) + "cia"); add(w.slice(0, -3) + "ce"); }
    else if (w.endsWith("gie") && w.length >= 5) { add(w.slice(0, -3) + "gia"); add(w.slice(0, -3) + "ge"); }
    else if (w.endsWith("ce") && w.length >= 4) { add(w.slice(0, -2) + "cia"); }
    else if (w.endsWith("ge") && w.length >= 4) { add(w.slice(0, -2) + "gia"); }

    if (w.endsWith("io") && w.length >= 4) { add(w.slice(0, -1)); }
    else if (w.endsWith("o")) { add(w.slice(0, -1) + "i"); }
    else if (w.endsWith("a")) { add(w.slice(0, -1) + "e"); add(w.slice(0, -1) + "i"); }
    else if (w.endsWith("e")) { add(w.slice(0, -1) + "i"); add(w.slice(0, -1) + "a"); }
    else if (w.endsWith("i")) { add(w.slice(0, -1) + "o"); add(w.slice(0, -1) + "e"); add(w.slice(0, -1) + "a"); add(w + "o"); }

    return out;
  }

  function expandItalianPhraseMorph(normStr) {
    const words = String(normStr || "").split(" ").filter(Boolean);
    if (words.length === 0 || words.length > 2) return [];
    if (words.length === 1) return expandItalianWordMorph(words[0]);

    const w0Vars = [words[0]].concat(expandItalianWordMorph(words[0]).slice(0, 3));
    const w1Vars = [words[1]].concat(expandItalianWordMorph(words[1]).slice(0, 3));
    const out = [];
    for (let i = 0; i < w0Vars.length; i++) {
      for (let j = 0; j < w1Vars.length; j++) {
        if (i === 0 && j === 0) continue;
        const cand = w0Vars[i] + " " + w1Vars[j];
        if (out.indexOf(cand) === -1) out.push(cand);
      }
    }
    return out;
  }

  let totalCanonicalAnswers = 0;
  let totalAliases = 0;

  function buildCategoryIndexes(catObj) {
    const exactMap = Object.create(null);
    const noSpaceMap = Object.create(null);
    const aliasBuckets = Object.create(null);
    const isPeopleCat = PEOPLE_CAT_RE.test(catObj.id + " " + catObj.prompt);
    const allowMorph = !NO_MORPH_CAT_RE.test(catObj.id);
    const isKnownPhraseCat = PHRASE_CAT_RE.test(catObj.id);

    function addExact(key, entry) {
      if (!key) return;
      if (!exactMap[key]) {
        exactMap[key] = entry;
      }
      const ns = key.replace(/\s+/g, "");
      if (ns.length >= 3 && !noSpaceMap[ns]) {
        noSpaceMap[ns] = entry;
      }
    }

    function addBucket(key, entry, allowIconicTieBreak) {
      if (!key || key.length < 3 || GENERIC_STOPWORDS[key]) return;
      if (exactMap[key]) return;
      if (!aliasBuckets[key]) {
        aliasBuckets[key] = { entries: [entry], iconic: !!allowIconicTieBreak };
      } else {
        const b = aliasBuckets[key];
        if (b.entries.indexOf(entry) === -1) b.entries.push(entry);
        if (allowIconicTieBreak) b.iconic = true;
      }
    }

    // Pass 1: indicizza tutte le forme esatte + senza articoli + senza titoli + numeri normalizzati
    catObj.entries.forEach(function (entry) {
      const bareSet = [];
      entry.norms.forEach(function (nv) {
        addExact(nv, entry);

        const bare = stripLeadingArticles(nv);
        if (bare && bare !== nv) {
          addExact(bare, entry);
          if (bareSet.indexOf(bare) === -1) bareSet.push(bare);
        }

        const noTitle = stripLeadingTitle(bare || nv);
        if (noTitle && noTitle !== nv && !GENERIC_STOPWORDS[noTitle]) {
          addExact(noTitle, entry);
          if (bareSet.indexOf(noTitle) === -1) bareSet.push(noTitle);
        }

        const numNorm = normalizeNumbersInText(nv);
        if (numNorm && numNorm !== nv) {
          addExact(numNorm, entry);
          const numBare = stripLeadingArticles(numNorm);
          if (numBare && numBare !== numNorm) addExact(numBare, entry);
        }
      });
      entry.bareNorms = bareSet;
    });

    // Pass 2: forme brevi sicure non ambigue (prefissi generici, suffissi, cognomi, acronimi)
    // Nota: la morfologia singolare/plurale viene espansa on-demand sulla singola query in validator_it.js (10x più veloce al boot!)
    let totalWords = 0;
    catObj.entries.forEach(function (entry) {
      const words = entry.canonicalKey.split(" ").filter(Boolean);
      totalWords += words.length;

      // 2a. Rimozione prefissi generici di categoria (es. "Ponte di Rialto" -> "rialto", "Legge di Ohm" -> "ohm", "Musée d'Orsay" -> "orsay")
      entry.norms.forEach(function (nv) {
        const bare = stripLeadingArticles(nv);
        const prefStripped = bare.replace(GENERIC_CATEGORY_PREFIX_RE, "").trim();
        if (prefStripped && prefStripped !== bare && prefStripped.length >= 3 && !GENERIC_STOPWORDS[prefStripped]) {
          addBucket(prefStripped, entry, true);
          const prefStrippedBare = stripLeadingArticles(prefStripped);
          if (prefStrippedBare && prefStrippedBare !== prefStripped && prefStrippedBare.length >= 3 && !GENERIC_STOPWORDS[prefStrippedBare]) {
            addBucket(prefStrippedBare, entry, true);
          }
        }

        // 2b. Rimozione suffissi aziendali / franchise / numeri di versione (es. "Rockstar Games" -> "rockstar", "Cyberpunk 2077" -> "cyberpunk", "Zeb89" -> "zeb")
        const noComp = bare.replace(TRAILING_COMPANY_RE, "").trim();
        if (noComp && noComp !== bare && noComp.length >= 4 && !GENERIC_STOPWORDS[noComp]) {
          addBucket(noComp, entry, true);
        }
        const noVer = bare.replace(TRAILING_VERSION_RE, "").trim();
        if (noVer && noVer !== bare && noVer.length >= 4 && !GENERIC_STOPWORDS[noVer]) {
          addBucket(noVer, entry, true);
        }
        const noTrailingDigits = bare.replace(/\d+$/, "").trim();
        if (noTrailingDigits && noTrailingDigits !== bare && noTrailingDigits.length >= 3 && !GENERIC_STOPWORDS[noTrailingDigits]) {
          addBucket(noTrailingDigits, entry, false);
        }

        // 2c. Rimozione complemento "di/del/della <Autore/Luogo>" (es. "David di Michelangelo" -> "david", "Sfinge di Giza" -> "sfinge")
        const prepMatch = bare.match(/^([a-z0-9]+(?:\s+[a-z0-9]+)?)\s+(?:di|del|della|dello|dei|degli|delle)\s+.+$/);
        if (prepMatch && prepMatch[1]) {
          const head = prepMatch[1].trim();
          if (head.length >= 4 && !GENERIC_STOPWORDS[head]) {
            addBucket(head, entry, true);
          }
        }

        // 2d. Forme brevi a 1-2 parole per titoli/saghe/squadre (escluse categorie a frasi/meme che usano sub-phrase matching!)
        const toks = bare.split(" ").filter(Boolean);
        if (!isPeopleCat && !isKnownPhraseCat) {
          if (toks.length === 2) {
            const t0 = toks[0];
            const t1 = toks[1];
            if (t0.length >= 4 && !GENERIC_STOPWORDS[t0]) {
              addBucket(t0, entry, false);
            }
            if (t1.length >= 5 && !GENERIC_STOPWORDS[t1] && !SURNAME_PARTICLES[t0]) {
              addBucket(t1, entry, false);
            }
          } else if (toks.length === 3) {
            const firstTwo = toks[0] + " " + toks[1];
            if (firstTwo.length >= 6 && !GENERIC_STOPWORDS[toks[0]]) {
              addBucket(firstTwo, entry, false);
            }
          }
        }

        // 2e. Cognomi non ambigui (+ particelle nobiliari "da vinci", "van gogh", "de andre" e nomi iconici T10/T15) per categorie di persone
        if (isPeopleCat && toks.length >= 2) {
          const last = toks[toks.length - 1];
          if (last.length >= 3 && !GENERIC_STOPWORDS[last] && !SURNAME_PARTICLES[last]) {
            addBucket(last, entry, entry.tier <= 15);
          }
          if (toks.length >= 3 && SURNAME_PARTICLES[toks[toks.length - 2]]) {
            const compSurname = toks[toks.length - 2] + " " + last;
            if (compSurname.length >= 5) addBucket(compSurname, entry, true);
          }
          if (toks.length === 3 && toks[1].length >= 3 && !SURNAME_PARTICLES[toks[1]]) {
            addBucket(toks[1] + " " + last, entry, true);
          }
          if (entry.tier <= 15 && toks[0].length >= 5 && !GENERIC_STOPWORDS[toks[0]] && !SURNAME_PARTICLES[toks[0]]) {
            addBucket(toks[0], entry, false);
          }
        }

        // 2f. Acronimi automatici sicuri (es. "World of Warcraft" -> "wow", "How I Met Your Mother" -> "himym")
        if (toks.length >= 3 && toks.length <= 6) {
          const acro = toks.map(function (t) { return t[0]; }).join("");
          if (acro.length >= 3 && acro.length <= 6 && !GENERIC_STOPWORDS[acro]) {
            addBucket(acro, entry, false);
          }
        }
      });
    });

    // Compila safeAliasMap risolvendo le ambiguità in modo rigoroso
    const safeAliasMap = Object.create(null);
    Object.keys(aliasBuckets).forEach(function (key) {
      const b = aliasBuckets[key];
      if (b.entries.length === 1) {
        safeAliasMap[key] = b.entries[0];
        const ns = key.replace(/\s+/g, "");
        if (ns.length >= 4 && !noSpaceMap[ns]) noSpaceMap[ns] = b.entries[0];
      } else if (b.iconic) {
        const top = b.entries.filter(function (e) { return e.tier <= 15; });
        const mid = b.entries.filter(function (e) { return e.tier > 15 && e.tier < 60; });
        if (top.length === 1 && mid.length === 0) {
          safeAliasMap[key] = top[0];
        }
      }
    });

    const avgWords = catObj.entries.length > 0 ? (totalWords / catObj.entries.length) : 1;
    catObj.exactMap = exactMap;
    catObj.noSpaceMap = noSpaceMap;
    catObj.safeAliasMap = safeAliasMap;
    catObj.isPeopleCat = isPeopleCat;
    catObj.allowMorph = allowMorph;
    catObj.isPhraseCat = isKnownPhraseCat || avgWords >= 2.85;
    catObj._indexed = true;
  }

  function ensureCategoryIndexed(catObj) {
    if (catObj && !catObj._indexed) {
      buildCategoryIndexes(catObj);
    }
    return catObj;
  }

  function parseTierEntriesIntoCategory(catObj, tiersObj, seenCanonical, allowAliasAugment) {
    if (!tiersObj) return;
    [10, 15, 30, 60, 85, 100].forEach(function (tierNum) {
      const rawLine = tiersObj[tierNum];
      if (!rawLine) return;
      const items = rawLine.split(",");
      items.forEach(function (item) {
        const trimmed = item.trim();
        if (!trimmed) return;
        const variants = trimmed.split("|").map(function (v) { return v.trim(); }).filter(Boolean);
        if (variants.length === 0) return;

        const canonicalDisplay = variants[0];
        const canonicalKey = basicNormalize(canonicalDisplay);
        if (!canonicalKey) return;

        const normVariants = [];
        variants.forEach(function (v) {
          const nv = basicNormalize(v);
          if (nv && normVariants.indexOf(nv) === -1) {
            normVariants.push(nv);
          }
        });

        if (seenCanonical[canonicalKey]) {
          // Se la voce esiste già (es. in una patch), arricchisci comunque gli eventuali nuovi alias!
          if (allowAliasAugment) {
            const existing = seenCanonical[canonicalKey];
            normVariants.forEach(function (nv) {
              if (existing.norms.indexOf(nv) === -1) {
                existing.norms.push(nv);
                totalAliases++;
              }
            });
          }
          return;
        }

        const entry = {
          canonical: canonicalDisplay,
          canonicalKey: canonicalKey,
          tier: tierNum,
          meta: TIER_META[tierNum],
          norms: normVariants,
          bareNorms: []
        };

        seenCanonical[canonicalKey] = entry;
        catObj.entries.push(entry);
        totalCanonicalAnswers++;
        totalAliases += normVariants.length;
      });
    });
  }

  function compileSingleCategory(cat) {
    const seenCanonical = Object.create(null);
    const compiled = {
      id: cat.id,
      pack: cat.pack,
      difficulty: cat.difficulty || DIFFICULTY_BY_ID[cat.id] || "medium",
      prompt: cat.prompt,
      entries: [],
      _seenCanonical: seenCanonical,
      _indexed: false,
      exactMap: Object.create(null),
      noSpaceMap: Object.create(null),
      safeAliasMap: Object.create(null)
    };

    parseTierEntriesIntoCategory(compiled, cat.tiers, seenCanonical, false);
    return compiled;
  }

  const COMPILED_CATEGORIES = RAW_CATEGORIES.map(compileSingleCategory);
  const REGISTERED_IDS = Object.create(null);
  COMPILED_CATEGORIES.forEach(function (c) { REGISTERED_IDS[c.id] = true; });

  function registerExtraCategories(extraList) {
    if (!Array.isArray(extraList)) return;
    extraList.forEach(function (cat) {
      if (!cat || !cat.id || REGISTERED_IDS[cat.id]) return;
      REGISTERED_IDS[cat.id] = true;
      COMPILED_CATEGORIES.push(compileSingleCategory(cat));
    });
    window.AstroDB.stats.categoryCount = COMPILED_CATEGORIES.length;
    window.AstroDB.stats.canonicalCount = totalCanonicalAnswers;
    window.AstroDB.stats.aliasCount = totalAliases;
  }

  function patchCategories(patchMap) {
    if (!patchMap || typeof patchMap !== "object") return;
    const byId = Object.create(null);
    COMPILED_CATEGORIES.forEach(function (c) { byId[c.id] = c; });

    Object.keys(patchMap).forEach(function (catId) {
      const target = byId[catId];
      const spec = patchMap[catId];
      if (!target || !spec) return;

      if (spec.prompt && typeof spec.prompt === "string") {
        target.prompt = spec.prompt;
      }

      // Eredita voci da categorie figlie compatibili (senza sovrascrivere voci già presenti)
      if (Array.isArray(spec.inheritFrom)) {
        spec.inheritFrom.forEach(function (srcSpec) {
          const srcId = typeof srcSpec === "string" ? srcSpec : srcSpec.id;
          const maxTier = (typeof srcSpec === "object" && srcSpec.maxTier) ? srcSpec.maxTier : 100;
          const srcCat = byId[srcId];
          if (!srcCat) return;
          srcCat.entries.forEach(function (srcEntry) {
            if (srcEntry.tier > maxTier) return;
            if (target._seenCanonical[srcEntry.canonicalKey]) {
              const ex = target._seenCanonical[srcEntry.canonicalKey];
              srcEntry.norms.forEach(function (nv) {
                if (ex.norms.indexOf(nv) === -1) ex.norms.push(nv);
              });
              return;
            }
            const cloned = {
              canonical: srcEntry.canonical,
              canonicalKey: srcEntry.canonicalKey,
              tier: srcEntry.tier,
              meta: srcEntry.meta,
              norms: srcEntry.norms.slice(),
              bareNorms: []
            };
            target._seenCanonical[cloned.canonicalKey] = cloned;
            target.entries.push(cloned);
            totalCanonicalAnswers++;
          });
        });
      }

      if (spec.add) {
        parseTierEntriesIntoCategory(target, spec.add, target._seenCanonical, true);
      }

      target._indexed = false;
    });

    window.AstroDB.stats.categoryCount = COMPILED_CATEGORIES.length;
    window.AstroDB.stats.canonicalCount = totalCanonicalAnswers;
    window.AstroDB.stats.aliasCount = totalAliases;
  }

  function getCategoryById(id) {
    for (let i = 0; i < COMPILED_CATEGORIES.length; i++) {
      if (COMPILED_CATEGORIES[i].id === id) return ensureCategoryIndexed(COMPILED_CATEGORIES[i]);
    }
    return ensureCategoryIndexed(COMPILED_CATEGORIES[0]);
  }

  function getCategoriesForPack(pack, difficulty) {
    let list = COMPILED_CATEGORIES;
    if (difficulty && difficulty !== "all") {
      const byDiff = list.filter(function (c) { return c.difficulty === difficulty; });
      if (byDiff.length > 0) list = byDiff;
    }
    if (pack && pack !== "all") {
      const byPack = list.filter(function (c) { return c.pack === pack; });
      if (byPack.length > 0) list = byPack;
    }
    return list;
  }

  window.AstroDB = {
    TIER_META: TIER_META,
    CATEGORIES: COMPILED_CATEGORIES,
    basicNormalize: basicNormalize,
    stripLeadingArticles: stripLeadingArticles,
    stripLeadingTitle: stripLeadingTitle,
    normalizeNumbersInText: normalizeNumbersInText,
    expandItalianPhraseMorph: expandItalianPhraseMorph,
    GENERIC_STOPWORDS: GENERIC_STOPWORDS,
    TRAILING_VERSION_RE: TRAILING_VERSION_RE,
    getCategoryById: getCategoryById,
    getCategoriesForPack: getCategoriesForPack,
    registerExtraCategories: registerExtraCategories,
    patchCategories: patchCategories,
    stats: {
      categoryCount: COMPILED_CATEGORIES.length,
      canonicalCount: totalCanonicalAnswers,
      aliasCount: totalAliases
    }
  };
})();
