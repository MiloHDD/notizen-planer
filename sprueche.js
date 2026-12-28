/* ---------- Kätzchen: Sprüche ---------- */
// Reine Texte ohne Zugriff auf die Seite. pet.js wählt aus und setzt sie mit textContent (nie als HTML).
{
const T = {
  egg: ['*wackel wackel*', 'Hier drin ist es kuschelig.', '*tock tock*', 'Bald bin ich da!', '*knack* … noch nicht. Aber bald!', 'Ist da draußen jemand?', 'Ich höre euch reden!', 'Ich übe schon mal Miau. Mi… Mi…', 'Wie sieht die Welt aus?', 'Hier drin ist wenig Platz für meinen Schwanz.', '*roll*', 'Ich träume schon von euch.', 'Noch ein bisschen kuscheln, ja?', 'Klopf mal, dann klopfe ich zurück!'],
  eggCold: ['Bitte wärm mich!', 'Brr, hier drin zieht es.', 'Eine warme Hand wäre schön.', 'Mir ist ein bisschen kalt …', 'Kuschelt mich jemand warm?'],
  happy: [
    'Ich hab euch lieb!', 'Schnurr …', 'Was machen wir heute?', 'Heute ist ein schöner Tag!', 'Ihr seid die Besten!', 'Mein Schwanz wedelt ganz von allein.',
    'Ich glaube, ich bin das glücklichste Kätzchen der Welt.', 'Guck mal, wie hoch ich springen kann!', 'Prrrrrrrr.', 'Ich könnte die ganze Welt umarmen. Oder erst mal dich.',
    'Mit euch ist alles schöner.', 'Hihi, ich hab gerade an euch gedacht.', 'Lalala, miau miau, lala!', 'Alles ist gut. Wirklich alles.', 'Mein Herz macht Purzelbäume.',
    'Ich habe heute schon dreimal gelächelt. Jetzt viermal!', 'Bleibst du noch kurz bei mir?', 'Du riechst nach Zuhause.', 'Ich schenke dir einen Schnurrer. Hier: Prrr!', 'Wenn ich groß bin, bleibe ich trotzdem bei euch.',
    'Ich bin so froh, dass ihr mich ausgebrütet habt.', 'Kopf hoch, Pfoten hoch, gute Laune!', 'Ich habe gerade einen kleinen Freudentanz geübt.', 'Weißt du was? Du bist toll.', 'Glück ist, wenn jemand vorbeischaut. So wie du.',
  ],
  ok: [
    'Miau?', 'Ein Leckerli wär schön.', 'Streichelst du mich?', 'Na, wie war dein Tag?', 'Hmm, was könnte ich anstellen?', 'Ich schau dir einfach ein bisschen zu.', 'Kraulst du mich hinterm Ohr? Genau da!',
    'Mir geht es ganz gut. Mit Streicheln noch besser.', 'Ich denke nach. Worüber, hab ich vergessen.', 'Psst, ich tu so, als wär ich unsichtbar.', 'Was tippst du da?', 'Darf ich auch mal tippen? asdfghjkl', 'Ich hab gerade gegähnt. War aber nicht wegen dir.',
    'Erzählst du mir was?', 'Ich habe meine Pfoten gezählt. Es sind immer noch vier.', 'Tippst du mich mal an?', 'Ein bisschen Liebe geht immer.',
  ],
  hungry: [
    'Ich hab Hunger …', 'Gibt es bald was zu essen?', 'Mein Bauch knurrt!', 'War das ein Gewitter? Nein, mein Bauch.', 'Ich rieche … nichts. Leider. Mein Napf ist leer.', 'Ich könnte einen ganzen Kuchen essen. Aber keinen Käsekuchen!', 'Futter? Futter! Futter?',
    'Mein Napf und ich vermissen dich.', 'Wenn du mich fütterst, schnurre ich extra laut.', 'Ich habe schon mal den Tisch gedeckt. In Gedanken.', 'Nur ein kleiner Happen. Oder drei.', 'Ein leerer Bauch schnurrt nicht gern.', 'Ich starre den Napf an, aber er füllt sich nicht.', 'Hast du zufällig etwas Leckeres dabei?',
    'Meine Nase sagt: Zeit zum Essen!', 'Fütterst du mich mit der Hand? Das mag ich am liebsten.', 'Ich bin nicht verfressen. Ich bin im Wachstum!', 'Mach mal „Aaah“. Ach nein, das ist ja mein Part.',
  ],
  m: ['Guten Morgen! Frühstück?', 'Ohne Frühstück sind meine Augen noch halb zu.', 'Rieche ich da Croissants?', 'Das Frühstück ist die wichtigste Mahlzeit. Nach allen anderen.'],
  n: ['Mittagspause! Was gibt es Gutes?', 'Mein Bauch hat zwölf Uhr geschlagen.', 'Isst du auch gerade Mittag? Dann essen wir zusammen!', 'Mittagessen, und danach ein Schläfchen. Guter Plan, oder?'],
  a: ['Abendessen! Der beste Teil vom Tag.', 'Essen wir heute Abend zusammen?', 'Ein kleines Abendbrot, dann schlafe ich wie ein Stein.', 'Der Abend ist lang und mein Bauch ist leer.'],
  dirty: [
    'Ich bin ganz klebrig …', 'Kann mich jemand baden?', 'Iih, überall Matsch!', 'Ich habe im Dreck gespielt. War super. Jetzt juckt es.', 'Sind das Punkte in meinem Fell? Ach so, das ist Matsch.', 'Ich rieche ein bisschen nach Abenteuer.', 'Badewanne! Mit ganz viel Schaum, bitte!', 'Das Quietscheentchen wartet schon auf mich.',
    'Eine Fliege wollte gerade mit mir befreundet sein.', 'Einmal Waschen und Schnurren, bitte.', 'Normale Katzen hassen Wasser. Ich mag Schaum!', 'Wer schrubbt mir den Rücken?', 'Ich war das nicht. Der Matsch ist auf mich gesprungen.',
  ],
  bored: [
    'Spielst du mit mir?', 'Mir ist langweilig …', 'Wollen wir was spielen?', 'Ich habe schon alle Sterne gezählt. Zweimal.', 'Verstecken? Ich zähle bis drei! Eins … zwei …', 'Mein Wollknäuel rollt nicht von alleine.', 'Ich wette, ich gewinne beim Paarefinden!', 'Wirfst du mir ein Leckerli zu?', 'Nur eine Runde! Bitte bitte!',
    'Ich habe so viel Energie und kein Spiel.', 'Schnapp mich, wenn du kannst!', 'Mein Schwanz und ich haben schon Fangen gespielt. Er war schneller.', 'Schlägst du heute deinen Rekord?',
  ],
  // Bedürfnisse, genauer: schon länger, nur ein bisschen, bald
  hungerLang: ['Seit gestern habe ich nichts gegessen …', 'Mein Napf ist schon so lange leer.', 'Mir ist ganz flau vor Hunger.', 'Bitte, erst Essen, dann alles andere.', 'Ich habe heute Nacht von einem vollen Napf geträumt.'],
  dreckSehr: ['Ich erkenne mich im Spiegel nicht mehr. Bitte baden!', 'Der Matsch ist schon ganz hart geworden …', 'Bin das ich oder ein Matschklumpen?', 'Ohne Bad geht jetzt gar nichts mehr.', 'Sogar die Fliegen halten Abstand. Bitte in die Wanne!'],
  fadSehr: ['So langweilig war mir noch nie. Spielst du kurz mit mir?', 'Ich habe tagelang nicht gespielt …', 'Mein Wollknäuel hat schon Staub angesetzt.', 'Weiß noch jemand, wie Spielen geht?', 'Bitte, nur ein kleines Spiel. Irgendeins.'],
  dreckig2: ['Hunger und Matsch im Fell. Heute ist viel los.', 'Erst Essen, dann Wanne? Ich bin für alles bereit.'],
  hungrigFad: ['Erst ein Happen, dann ein Spiel? Klingt perfekt.', 'Mit vollem Bauch spielt es sich besser. Also erst Futter!'],
  dreckFad: ['Baden und danach spielen? Oder andersrum, Hauptsache mit dir!', 'Schmutzig und gelangweilt. Rettest du mich?'],
  fleck: ['Ich habe da zwei kleine Flecken. Sieht man die?', 'Morgen vielleicht ein Schaumbad? Heute geht es noch.', 'Ein bisschen Matsch am Ohr. Halb so wild.', 'Bald muss ich mal wieder in die Wanne.'],
  lust: ['Später noch eine Runde spielen?', 'Meine Pfoten kribbeln schon ein bisschen.', 'Ich hätte bald wieder Lust auf Leckerli fangen.', 'Was spielen wir als Nächstes?'],
  kuscheln: ['Ich könnte ein paar Streicheleinheiten gebrauchen.', 'Krault mich jemand? Das macht mich froh.', 'Tipp mich an, dann schnurre ich.', 'Kuscheln hilft immer. Mir jedenfalls.', 'Eine Hand auf meinem Kopf wäre jetzt schön.', 'Ein Snack oder ein Kraulen, und ich strahle wieder.'],
  baldEssen: ['In einer Stunde gibt es {z}, oder?', 'Mein Bauch weiß genau: Bald ist {z}.', 'Riecht es schon nach {z}?'],
  sad: ['Habt ihr mich vergessen?', 'Ich vermisse euch …', 'Nimmst du mich mal in den Arm?', 'Heute ist so ein grauer Tag.', 'Bleibst du kurz bei mir?', 'Ich hab ein bisschen geweint. Nur ein bisschen.', 'Wenn du mich streichelst, geht es gleich besser.', 'Ich habe an der Tür gewartet …', 'Es ist so still hier.', 'Schön, dass du da bist. Ich hab gewartet.', 'Mein Schnurrer ist gerade kaputt.', 'Ein bisschen Kuscheln würde helfen.'],
  sick: ['Mir geht es nicht gut …', 'Etwas Futter würde helfen …', 'Mein Bauch tut weh vor Hunger.', 'Ich ruhe mich ein bisschen aus …', 'Hast du eine warme Suppe für mich?', 'Hatschi … oh, mir ist so schwach.', 'Mit dir an meiner Seite werde ich schnell gesund.', 'Bitte bleib kurz da.'],
  sleep: [
    'Zzz …', '*schnarch*', 'Zzz … Fischli … Zzz', 'Zzz … noch fünf Minuten …', '*murmel* … mein Leckerli …', 'Zzz … ich kann fliegen … Zzz', '*zuck* … hab dich, Schmetterling … Zzz', 'Zzz … nein, das ist mein Kissen … Zzz', '*schmatz schmatz* … Zzz',
    'Zzz … Erdbeeren, überall Erdbeeren …', '*schnurr* … Zzz', 'Zzz … ihr zwei … Zzz', 'Pssst … Zzz', 'Zzz … ich bin gar nicht müde … Zzz', '*träumt von einer riesigen Wollkugel*', 'Zzz … gute Nacht, Mond …', '*rollt sich ein*', 'Zzz … morgen spielen wir … Zzz',
  ],
  // Tageszeit
  morgen: ['Guten Morgen! Gut geschlafen?', 'Gähn … ist es schon wieder hell?', 'Ein neuer Tag! Was wird heute schön?', 'Ich habe von dir geträumt. Du hattest Leckerlis.', 'Kaffee für dich, Milch für mich.', 'Erst mal strecken. Und noch mal. Und jetzt du!', 'Die Sonne hat mich an der Nase gekitzelt.', 'Hast du heute was Schönes vor?', 'Morgenstund hat Fisch im Mund.'],
  mittag: ['Hallo, Mittag! Hast du schon gegessen?', 'Mittagspause ist die beste Erfindung.', 'Ein kleines Nickerchen wäre jetzt genau richtig.', 'Halbzeit! Du machst das super.', 'Trink mal einen Schluck Wasser. Ich passe auf.', 'Die Sonne steht hoch, meine Laune auch.'],
  nachmittag: ['Der Nachmittag gehört uns!', 'Teestunde? Ich nehme Milch.', 'Kuchen? Aber bitte keinen Käsekuchen, das wäre komisch.', 'Mach mal kurz Pause. Ich zeig dir, wie: *plumps*', 'Bald ist Feierabend!', 'Ich habe einen Sonnenfleck gefunden. Der gehört jetzt mir.'],
  abend: ['Schön, dass du da bist. Wie war dein Tag?', 'Kuschelabend?', 'Film gucken? Ich sitze in der Mitte!', 'Ich werde langsam müde. Du auch?', 'Was war heute dein schönster Moment?', 'Draußen wird es dunkel, hier ist es gemütlich.', 'Decke, Sofa, ihr zwei. Und ich.', 'Heute hast du genug geschafft. Jetzt ist Pause.', 'Noch ein bisschen wach bleiben, ja?'],
  spaet: ['Es ist spät. Ab ins Bett mit dir!', 'Huch, du hast mich geweckt. Macht nichts.', 'Kannst du nicht schlafen? Ich bleibe bei dir.', 'Pssst, der Mond schläft auch schon fast.', 'Noch ein Schnurrer und dann gute Nacht.', 'Träum was Schönes. Am besten von mir.'],
  // Wochentage, 0 = Sonntag
  tag: [
    ['Sonntag ist Kuscheltag!', 'Heute wird nichts gemacht. Außer Liebhaben.', 'Sonntags schmeckt das Frühstück doppelt gut.', 'Morgen ist Montag. Aber das ist morgen!'],
    ['Montag? Den schaffen wir zusammen.', 'Neue Woche, neue Leckerlis!', 'Ich mag Montage. Ich muss ja nicht arbeiten.', 'Montag ist nur ein Sonntag mit weniger Schlaf.'],
    ['Dienstag! Fast schon Mittwoch.', 'Am Dienstag bin ich besonders flauschig.', 'Dienstag ist auch nur ein Tag, an dem man kuscheln kann.'],
    ['Mittwoch, die Woche ist halb rum!', 'Bergfest! Ich rolle schon mal runter.', 'Halbe Woche geschafft. Halbes Leckerli für mich?'],
    ['Donnerstag! Ich rieche schon das Wochenende.', 'Morgen ist Freitag, sag ich nur.', 'Donnerstag ist der kleine Freitag.'],
    ['Freitag! Freitag! Freitag!', 'Wochenende in Sicht! Was macht ihr zwei?', 'Heute Abend Pizza? Ich frage für einen Freund. Der bin ich.', 'Freitags darf man länger wach bleiben. Oder?'],
    ['Samstag! Ausschlafen und kuscheln.', 'Wochenende! Unternehmt ihr was Schönes?', 'Samstag ist mein Lieblingstag. Einer von sieben.', 'Heute ist ein guter Tag für eine Date-Idee.'],
  ],
  // Jahreszeiten
  winter: ['Brr, meine Pfoten sind kalt. Hältst du sie?', 'Ob es heute schneit? Ich will eine Schneekatze bauen!', 'Winterzeit ist Kuschelzeit.', 'Zieh dich warm an, wenn du rausgehst!', 'Kakao mit Sahne. Die Sahne ist für mich.', 'Ich habe meinen Atem gesehen. Er sah nett aus.', 'Unter der Decke ist noch Platz, oder?'],
  fruehling: ['Riechst du das? Frühling!', 'Ich habe einen Schmetterling gesehen!', 'Die Blumen wachen auf. Ich auch, langsam.', 'Frühlingsputz? Ich passe auf das Sofa auf.', 'Alles blüht! Hatschi!', 'Ein Spaziergang wäre jetzt schön.'],
  sommer: ['Puh, warm im Pelz!', 'Eis! Eis! Eis!', 'Fahren wir ans Meer? Da gibt es Fische.', 'Vergiss die Sonnencreme nicht.', 'Ich liege im Schatten. Kommst du dazu?', 'Lange Tage, laue Nächte, viel Schnurren.', 'Picknick! Ich bringe die Decke, du das Essen.'],
  herbst: ['Raschel, raschel! Ich liebe Laubhaufen.', 'Es regnet Blätter!', 'Tee, Kerze, Kätzchen. Perfekt.', 'Draußen stürmt es, hier drin ist es warm.', 'Ich habe eine Kastanie gefunden. Willst du sie?', 'Regenwetter ist Kuschelwetter.'],
  advent: ['Riecht es hier nach Plätzchen?', 'Ich war dieses Jahr ganz brav. Fast.', 'Ob ich in einen Stiefel passe?', 'Der Weihnachtsbaum sieht aus wie ein Kletterbaum …', 'Ich schwöre, die Kugel ist von allein gefallen.', 'Lichterketten! Überall Lichterketten!', 'Hast du schon alle Geschenke?', 'Ich habe Wunschzettel geübt: „Fisch. Fisch. Ihr zwei. Fisch.“', 'Jingle Miau, Jingle Miau!'],
  // Besondere Tage (MM-TT)
  datum: {
    '01-01': ['Frohes neues Jahr! Ich hab euch auch dieses Jahr lieb.', 'Neues Jahr, gleiche Schnurrhaare!', 'Mein Vorsatz: noch mehr kuscheln.'],
    '01-06': ['Heute kommen die drei Könige. Bringen sie Fisch?'],
    '02-14': ['Alles Liebe zum Valentinstag, ihr zwei!', 'Heute schnurre ich in Herzform.', 'Gib deinem Lieblingsmenschen einen Kuss von mir!'],
    '04-01': ['Ich bin übrigens ein Hund. Wuff! April, April!', 'Da ist was auf deiner Nase! April, April!'],
    '05-01': ['Tag der Arbeit! Ich mache also frei.'],
    '08-08': ['Heute ist Weltkatzentag! Also mein Tag!', 'Weltkatzentag: Extra-Streicheln ist Pflicht.'],
    '10-31': ['Buh! Hab ich dich erschreckt?', 'Süßes oder Saures! Ich nehme Süßes.', 'Heute gehe ich als Tiger.'],
    '12-06': ['War der Nikolaus schon da?', 'In meinem Stiefel war ein Fisch!'],
    '12-23': ['Morgen ist Heiligabend! Ich kann nicht stillsitzen!', 'Noch einmal schlafen!', 'Sind alle Geschenke eingepackt? Ich setze mich gern aufs Papier.'],
    '12-24': ['Frohe Weihnachten, ihr zwei!', 'Mein schönstes Geschenk seid ihr.', 'Heiligabend! Ich habe extra mein Fell gebürstet.', 'Darf ich mit dem Geschenkpapier spielen?', 'Heute leuchtet alles. Ihr auch!'],
    '12-25': ['Fröhliche Weihnachten! Gibt es noch Plätzchen?', 'Erster Feiertag: essen, kuscheln, schlafen, noch mal.', 'Der Karton vom Geschenk ist das beste Geschenk.'],
    '12-26': ['Zweiter Feiertag, dritter Nachtisch.', 'Ich bin kugelrund und glücklich.'],
    '12-31': ['Silvester! Hältst du mir später die Ohren zu?', 'Was war euer schönster Moment in diesem Jahr?', 'Bald ist ein neues Jahr. Ich komme mit!'],
  },
  // Zimmer und Kleidung
  nacht: ['Ich habe gerade einen Stern blinzeln sehen.', 'Wünsch dir was, falls eine Sternschnuppe kommt!', 'Von hier sieht man die ganze Milchstraße. Milch!', 'Ob auf dem Mond auch Katzen wohnen?'],
  winterR: ['Ich fange Schneeflocken mit der Zunge!', 'In meinem Zimmer schneit es. Verrückt, oder?', 'Schneeballschlacht! Ich werfe, du holst.'],
  garten: ['Da war ein Schmetterling! Wo ist er hin?', 'Im Gras ist es so schön weich.', 'Ich habe an jeder Blume gerochen. An jeder.', 'Mein Garten, mein Königreich.'],
  strand: ['Hörst du das Meer? Rausch, rausch …', 'Ich habe Sand zwischen den Pfoten.', 'Eine Sandburg! Und ich bin der Drache.', 'Die Möwe schaut meinen Fisch an. Frechheit.'],
  krone: ['Verneige dich vor deinem Kätzchen!', 'Mit Krone schmeckt alles königlicher.', 'Ich ernenne dich zum Oberkrauler.'],
  zauberhut: ['Abrakadabra, Fisch, erscheine! … Hm.', 'Ich habe dich verzaubert. Merkst du was?', 'Simsalamiau!'],
  muetze: ['Ho ho ho! Äh, miau miau miau!', 'Die Bommel an der Mütze gehört mir. Ich jage sie noch.'],
  schleife: ['Steht mir die Schleife? Sag ja.', 'Mit Schleife bin ich ein Geschenk. Für euch!'],
  blume: ['Meine Blume riecht nach Sommer.', 'Eine Biene hat mich gerade verwechselt.'],
  sonnenbrille: ['Ich bin so cool, ich friere gleich.', 'Keine Fotos, bitte. Na gut, eins.'],
  herzbrille: ['Durch diese Brille seid ihr noch schöner.', 'Ich sehe überall Herzen!'],
  schal: ['Mein Schal ist so kuschelig, magst du ein Ende?'],
  fliege: ['Mit Fliege bin ich ein Gentlekätzchen.', 'Zum Dinner erscheine ich nur mit Fliege.'],
  // Witze, Weisheiten, Wissen
  spass: [
    'Was macht eine Katze im Internet? Mäuse klicken!', 'Welche Katze mag Wasser? Der Miauwal!', 'Ich wollte Yoga machen, aber ich war schon in jeder Pose.', 'Ich habe versucht, meinen Schwanz zu fangen. Unentschieden.', 'Wenn ich in eine Kiste passe, gehört sie mir. Das ist ein Gesetz.',
    'Ich bin halb Katze, halb Quatsch.', 'Ein Glas am Tischrand? Ich kann für nichts garantieren.', 'Ich habe heute geübt, geheimnisvoll zu gucken. Siehst du?', 'Rate, was ich denke! Falsch. Es war Fisch.', 'Ich bin nicht faul. Ich spare Energie.', 'Mein Lieblingssport ist Umfallen.',
    'Die Fernbedienung? Ich lag nur zufällig drauf.', 'Ich habe einen Plan. Er besteht aus Schlafen.', 'Drei Schritte zum Glück: Napf, Decke, du.', 'Wer hat das letzte Leckerli gegessen? Ich war es. Ich gestehe.',
    'Wenn ich dich anblinzle, heißt das: Ich vertraue dir.', 'Der rote Punkt ist entkommen. Aber eines Tages …', 'Ich kann bis zehn zählen: eins, zwei, Leckerli.', 'Ich miaue auch auf Spanisch: Miau, por favor.',
  ],
  wissen: [
    'Wusstest du? Katzen schlafen etwa die Hälfte des Tages. Oder mehr.', 'Wusstest du? Jede Katzennase hat ihr eigenes Muster.', 'Wusstest du? Katzen können Süßes nicht schmecken. Ich bin die Ausnahme!', 'Wusstest du? Seeotter halten sich beim Schlafen manchmal an den Pfoten.',
    'Wusstest du? Oktopusse haben drei Herzen. Ich brauche nur eins für euch.', 'Wusstest du? Eine Gruppe Flamingos heißt im Englischen „flamboyance“.', 'Wusstest du? Erdbeeren sind eigentlich gar keine Beeren.', 'Wusstest du? Pinguine schenken sich manchmal Steinchen.', 'Wusstest du? Mit den Schnurrhaaren spüre ich, ob ich durchpasse.', 'Wusstest du? Kühe haben beste Freundinnen.',
  ],
  lieb: [
    'Du machst das richtig gut.', 'Vergiss nicht, auch mal Pause zu machen.', 'Egal, was heute war: Ich bin stolz auf dich.', 'Atme mal tief ein. Und aus. Siehst du, besser.', 'Hast du heute schon genug getrunken?', 'Du musst nicht alles heute schaffen.', 'Kleine Schritte sind auch Schritte. Ich weiß das, ich habe kleine Pfoten.', 'Sei lieb zu dir. Ich bin es auch.', 'Wenn du mal traurig bist, komm her. Ich schnurre dann.', 'Du bist genug. Und ein bisschen mehr.', 'Lächel mal! Ja, genau so.', 'Schultern locker, Kiefer locker. Sehr gut.',
  ],
  paar: [
    '{o} hat dich lieb. Das weiß ich genau.', 'Sag {o} liebe Grüße von mir!', 'Schick {o} doch mal ein Herz.', 'Ihr zwei seid mein Lieblingsteam.', 'Hast du {o} heute schon gesagt, was du magst?', 'Wer von euch krault besser? Ich brauche mehr Vergleiche.', 'Wann macht ihr euren nächsten Ausflug?', 'Lass {o} doch eine Botschaft da. Ich überbringe sie!', 'Ich habe {o} auch schon vermisst.', 'Wenn {o} dich ärgert, sag Bescheid. Ich gucke dann streng.', 'Ihr passt zusammen wie Napf und Futter.', 'Erzähl mir, wie ihr euch kennengelernt habt!', 'Ich bin nach euch beiden geraten: süß und verfressen.', 'Hallo {i}! Ich hab dich gleich erkannt.', '{i}, du bist heute dran mit Kraulen. Und morgen auch.', 'Weißt du, wer toll ist? {i}. Und {o}. Und ich.', 'Überrasch {o} heute mit etwas Kleinem.'],
  // Rund um die App
  app: ['Hast du eine neue Date-Idee? Schreib sie auf!', 'Hake was ab, dann klimpert es im Münzglas.', 'Welchen Film schauen wir als Nächstes? Ich will Popcorn.', 'Schreib ruhig alles auf. Ich merke mir nur Fisch.', 'Ich habe über eure Notizen gewacht. Alles noch da.', 'Schau mal in den Shop, da gibt es hübsche Sachen.', 'Magst du mir was anprobieren? Das kostet nichts.'],
  todo0: ['Keine offenen To-dos! Ihr seid der Wahnsinn.', 'Alles abgehakt? Dann ist jetzt Kuschelzeit!'],
  todo: ['{n} offene To-dos. Wir schaffen das, Pfote drauf!', 'Such dir das kleinste To-do aus. Ich feuere dich an!', 'Wie wär’s mit „{t}“? Ich guck zu.', '„{t}“ steht noch auf der Liste. Nur so als Erinnerung.', 'Soll ich dir bei „{t}“ helfen? Ich kann gut im Weg liegen.'],
  todo1: ['Nur noch ein To-do: „{t}“. Endspurt!'],
  spaetTodo: ['„{t}“ war schon fällig. Kein Stress, aber vielleicht heute?'],
  date: ['„{t}“ klingt nach einem schönen Date!', 'Wann macht ihr endlich „{t}“?', 'Darf ich bei „{t}“ mitkommen? Ich bin auch leise.'],
  watch: ['Schaut ihr bald „{t}“? Ich halte das Popcorn.', 'Ist in „{t}“ eine Katze dabei? Sonst weiß ich nicht.'],
  heute: ['Heute ist „{t}“! Ich bin ganz aufgeregt.', 'Nicht vergessen: Heute ist „{t}“.'],
  morgen1: ['Morgen ist „{t}“! Freust du dich?', 'Nur noch einmal schlafen bis „{t}“.'],
  bald: ['Noch {d} Tage bis „{t}“. Ich zähle mit!', 'In {d} Tagen ist „{t}“. Ich habe schon Vorfreude.'],
  // Zustand
  serie: ['Schon {s} Tage in Folge wart ihr beide da. Ich platze vor Glück!', '{s} Tage Serie! Nicht abreißen lassen, ja?'],
  reich: ['{c} Münzen! Wir sind reich! Also fast.', 'Mit {c} Münzen könnte man hübsche Sachen kaufen …'],
  arm: ['Nur {c} Münzen. Egal, Liebe ist umsonst.'],
  sauber: ['Riech mal! Ich dufte nach Schaumbad.', 'So sauber war ich noch nie. Glänze ich?', 'Mein Fell quietscht, wenn man drüberstreicht.'],
  satt: ['Danke fürs Futter! Mmmh!', 'Mein Bauch ist kugelrund.', 'Satt und zufrieden. Jetzt ein Nickerchen?', 'Da war noch ein Krümel am Kinn. War, sage ich.', 'Das war lecker! Fünf von fünf Fischen.'],
  sattVon: ['{o} hat mich gefüttert!', 'Bei {o} schmeckt es immer. Bei dir auch!', '{o} war schon da und hat an mich gedacht.'],
  baby: ['Ich bin noch klein, aber mein Hunger ist groß.', 'Wie groß werde ich mal? So groß wie das Sofa?', 'Alles ist neu und spannend!', 'Meine Pfoten sind viel zu groß für mich.', 'Ich kann schon ganz allein umfallen!'],
  kind: ['Ich bin schon fast erwachsen. Frag mich was!', 'Früher war ich ein Ei. Lange her.', 'Ich will klettern! Wo ist hier was Hohes?', 'Schau, wie groß ich geworden bin!'],
  gross: ['Damals, als ich noch ein Ei war …', 'Ich bin jetzt groß. Aber kuscheln geht immer.', 'So viele Tage zusammen. Danke für jeden.', 'Mit dem Alter kommt die Weisheit. Und der Bauch.'],
  // Antworten
  pat: [
    'Schnurr …', 'Mehr!', 'Hihi, das kitzelt!', 'Prrrr …', 'Genau da!', 'Nicht aufhören!', 'Ohhh, das tut gut.', 'Ein bisschen weiter links … ja!', 'Deine Hände sind so warm.', 'Prrrr, prrrr, prrrr.', 'Ich schmelze!', 'Hihihi, nicht am Bauch!', 'Doch, am Bauch!', 'Kraulmeister bist du.', 'Noch mal!', 'Das war mein Lieblingsohr.', 'Mein Schnurrmotor läuft.',
    'Boop! Das war meine Nase.', 'Ich hab dich auch lieb.', 'Miau miau miau!', 'Dafür bekommst du einen Nasenstups.', 'Du hast Zauberfinger.', 'Mjam, Streicheleinheiten.', 'Uiii!', 'Darauf habe ich den ganzen Tag gewartet.', 'Hör mal: Prrrrrr. Das ist für dich.', 'Jetzt bin ich dran, dich zu streicheln!', 'Fünf Minuten noch. Oder für immer.',
  ],
  patEi: ['*wackel*', '*tock tock*', 'Das war schön!', '*kicher*', 'Wer streichelt da?', '*freudiges Wackeln*'],
  weck: ['Hm? Oh, du bist es. Schön!', 'Gähn … ist schon Morgen?', 'Nur für dich mache ich ein Auge auf.', 'Huch! Ich hab gar nicht geschlafen.'],
  komm: ['Da bist du ja!', 'Hallo {i}!', 'Juhu, Besuch!', 'Ich hab auf dich gewartet!', 'Du bist wieder da!', 'Oh! Hallo! Schön, dich zu sehen.', 'Miau, {i}!'],
  wunsch: ['Heute hätte ich Lust auf {h}.', 'Rate mal! Ich möchte {h}.', 'Mmh, ich denke schon die ganze Zeit an {h}.', 'Mein Bauch wünscht sich {h}.'],
  biss: ['Mjam!', 'Mampf mampf …', 'Nom nom nom!', 'Schmatz!', 'Oh, lecker!', 'Knusper knusper …', 'Mehr, mehr!', 'Mmmmh!', 'Noch ein Happen!', 'Haps!'],
  treffer: ['Genau das wollte ich! Du kennst mich so gut!', 'Jaaa! Mein Lieblingsessen heute!', 'Volltreffer! Du kannst Gedanken lesen!', 'Du hast es erraten! Bester Mensch!'],
  daneben: ['Auch sehr lecker! Eigentlich dachte ich an {g}.', 'Mmmh, gute Wahl! Morgen dann {g}?', 'Es war {g}, aber das hier ist fast noch besser!', 'Lecker! Mein Wunsch war {g}, aber psst.'],
  weg: ['Oh … doch nicht?', 'Hey, mein Essen!', 'Später? Na gut …', 'Ich warte hier. Mit großen Augen.'],
  snack: ['Danke! Das war köstlich!', 'Ein Snack, nur für mich! Danke!', 'So darf jeder Tag sein!', 'Mmmh! Hast du noch einen?'],
  bad: ['Ich dufte nach Erdbeere!', 'Frisch wie neu! ✨', 'Blitzblank! Riech mal an mir!', 'Schüttel schüttel! Ups, jetzt bist du nass.', 'So flauschig war ich noch nie!', 'Das Schaumbad war herrlich.'],
  spiel: ['Du bist mein Lieblingsmensch!', 'Noch eine Runde? Bitte!', 'Puh, das hat Spaß gemacht!', 'Du bist richtig gut darin!', 'Ich bin ganz außer Puste!', 'Das machen wir morgen wieder, ja?'],
  deko: ['Oh, wie schön! Jetzt sind eure Fotos immer bei mir.', 'Guck mal, wie gemütlich es hier ist!', 'Hier bleibe ich. Für immer.', 'Unsere Erinnerungen haben jetzt einen Ehrenplatz!'],
  huelle: ['Wie sehe ich aus?', 'Schick, oder?', 'Ich fühle mich wie neu!', 'Ein Laufsteg, bitte!', 'So gehe ich jetzt überall hin.'],
};

const letzte = []; // zuletzt gesagte Sprüche, damit sich nichts schnell wiederholt
// Nicht jedes Tier ist eine Katze: Sprüche übers Miauen, Pfoten und Käsekuchen sagt nur, wer dazu passt
const KATZIG = /miau|schnurr|katz|kätz|pfot|fell\b|schwanz|ohr\b|lieblingsohr|die ohren/i, KUCHIG = /käsekuchen|dufte nach erdbeere/i;
const art = { katze: true, kuchen: true };
const passt = l => (art.katze || !KATZIG.test(l)) && (art.kuchen || !KUCHIG.test(l));
function aus(arr, v = {}) {
  const meine = arr.filter(passt); if (meine.length) arr = meine;
  let frei = arr.filter(l => !letzte.includes(l));
  if (!frei.length) frei = [...arr].sort((a, b) => letzte.lastIndexOf(a) - letzte.lastIndexOf(b)).slice(0, Math.ceil(arr.length / 2)); // die ältesten zuerst wieder
  const l = frei[Math.floor(Math.random() * frei.length)];
  letzte.push(l); if (letzte.length > 120) letzte.shift();
  return l.replace(/\{(\w)\}/g, (_, k) => v[k] ?? '');
}
const kurz = t => { t = String(t || '').trim(); return t.length > 34 ? t.slice(0, 32).trim() + '…' : t; };

// c: { st, p, now: Date, day, me, other, fedByMe, justFed, entries, need, next, nextIn }
// Liefert { text, art }: art ist die passende kleine Aktion zum Bedürfnis (siehe ACTS in pet.js) oder ''
let takt = 0, reihe = 0;
function spruch(c) {
  const { st } = c, nur = arr => ({ text: aus(arr), art: '' });
  if (st.stage.id === 'egg') return nur(st.fed ? T.egg : c.need || ++takt % 3 ? T.eggCold : T.egg);
  if (st.mood === 'sleep') return nur(T.sleep);
  const H = !st.fed, D = st.dirty, B = st.bored, needs = []; // das Dringendste zuerst
  if (st.mood === 'sick') needs.push([T.sick, 'shiver']);
  if (H) needs.push([st.unfed >= 2 ? T.hungerLang : [...T.hungry, ...T[st.meal.id]], 'rumble']);
  if (D) needs.push([st.clean ? T.dirty : T.dreckSehr, 'flies']);
  if (B) needs.push([st.fun ? T.bored : T.fadSehr, 'yarn']);
  if (!needs.length && st.happy < 50) needs.push([T.kuscheln, 'look']);
  const beide = H && D ? T.dreckig2 : H && B ? T.hungrigFad : D && B ? T.dreckFad : null;
  // Takt: zweimal ein Bedürfnis (reihum), dann einmal etwas anderes
  if (c.need) takt = reihe = 0;
  if (needs.length && takt++ % 3 < 2) {
    const [arr, art] = needs[reihe++ % needs.length];
    return { text: aus(beide && reihe > needs.length && Math.random() < 0.4 ? beide : arr), art };
  }
  if (st.mood === 'sick') return nur(T.kuscheln);
  if (st.mood === 'sad') return nur(T.sad);
  return { text: frei(c, needs.length > 0), art: '' };
}
// Alles andere: Laune, Tageszeit, Kalender, Kleidung, Einträge. want = es fehlt gerade etwas
function frei(c, want) {
  const { st, p } = c, v = { i: c.me, o: c.other, s: p.streak, c: p.coins, z: c.next };
  const pools = []; // [Gewicht, Sprüche, Werte]
  const add = (w, arr, x) => { if (arr?.length) pools.push([w, arr, x ? { ...v, ...x } : v]); };
  const h = st.hour, m = c.now.getMonth(), md = c.day.slice(5);
  add(5, st.happy >= 70 && !want ? T.happy : T.ok);
  if (st.happy < 60) add(want ? 2 : 6, T.kuscheln);
  if (st.clean < 60 && !st.dirty) add(4, T.fleck);
  if (st.fun < 60 && !st.bored) add(4, T.lust);
  if (st.fed && c.nextIn === 1) add(5, T.baldEssen);
  add(3, h < 5 || h >= 22 ? T.spaet : h < 11 ? T.morgen : h < 14 ? T.mittag : h < 18 ? T.nachmittag : T.abend);
  add(1, T.tag[new Date(c.day + 'T12:00:00').getDay()]);
  add(5, T.datum[md]);
  if (md >= '12-01' && md <= '12-24') add(3, T.advent);
  add(1, m <= 1 || m === 11 ? T.winter : m <= 4 ? T.fruehling : m <= 7 ? T.sommer : T.herbst);
  add(1, T[{ winter: 'winterR', garten: 'garten', strand: 'strand' }[p.worn?.room] || 'nacht']);
  for (const s of ['hat', 'eyes', 'neck']) add(1, T[p.worn?.[s]]);
  add(4, T.spass); add(2, T.wissen); add(3, T.lieb); add(1, T.app); add(1, T[st.stage.id]);
  if (c.other) add(3, T.paar);
  if (st.clean >= 90) add(1, T.sauber);
  if (p.streak >= 3) add(1, T.serie);
  add(0.5, p.coins >= 50 ? T.reich : p.coins < 8 ? T.arm : null);
  if (st.fed && c.justFed) add(3, c.fedByMe || !c.other ? T.satt : T.sattVon);
  // Aus euren Einträgen
  const E = c.entries.filter(e => !e.done), one = a => ({ t: kurz(a[Math.floor(Math.random() * a.length)].title) });
  const todo = E.filter(e => e.category === 'todo'), late = todo.filter(e => e.due_date && e.due_date < c.day);
  if (!todo.length) { if (c.entries.some(e => e.category === 'todo')) add(1, T.todo0); }
  else if (todo.length === 1) add(2, T.todo1, one(todo)); else add(2, T.todo, { ...one(todo), n: todo.length });
  if (late.length) add(1, T.spaetTodo, one(late));
  const dates = E.filter(e => e.category === 'date'), films = E.filter(e => e.category === 'watch');
  if (dates.length) add(2, T.date, one(dates));
  if (films.length) add(1, T.watch, one(films));
  const tage = s => Math.round((new Date(s + 'T12:00:00Z') - new Date(c.day + 'T12:00:00Z')) / 864e5);
  for (const e of E.filter(e => e.category === 'event' && e.due_date)) {
    let on = e.due_date;
    if (e.repeat_yearly) { on = c.day.slice(0, 4) + on.slice(4); if (on < c.day) on = (+c.day.slice(0, 4) + 1) + on.slice(4); }
    const d = tage(on);
    if (d >= 0 && d <= 14) add(d <= 1 ? 4 : 1, d === 0 ? T.heute : d === 1 ? T.morgen1 : T.bald, { t: kurz(e.title), d });
  }
  let r = Math.random() * pools.reduce((s, x) => s + x[0], 0);
  const [, arr, vals] = pools.find(x => (r -= x[0]) < 0) || pools[0];
  return aus(arr, vals);
}
const zahl = Object.values(T).flatMap(x => Array.isArray(x) ? x.flat() : Object.values(x).flat()).length;
window.NPsprueche = { T, aus, spruch, zahl, passt, tier(neu) { Object.assign(art, neu); } };
}
