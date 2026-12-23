/* ---------- Was das Kätzchen zu euren Erinnerungen schreibt ---------- */
// Reine Texte. Ein Text wird aus mehreren Sätzen zusammengesetzt, [a|b|c] wählt eine Variante.
// {w} Wochentag, {m} Monat, {p} Ort, {n} schönster Moment, {i} wer das Foto geschickt hat, {o} der andere, {z} Zahl der Fotos, {t} Überschrift, {d} Datum, {j} „einem Jahr“ oder „3 Jahren“, {s} Seite
// Das Kätzchen sieht die Fotos nicht, darum behauptet kein Satz, was darauf zu sehen ist.
{
const T = {
  start: [
    'Oh, was für ein [schönes|feines|liebes] Geschenk!', 'Ich habe mich [riesig|so sehr|wie verrückt] über diese Erinnerung gefreut.', 'Moment, ich muss erst mal [schnurren|tief durchatmen|meine Pfoten sortieren]. So schön!',
    'Pssst, ich schreibe gerade. Es ist wichtig.', 'Diese Seite habe ich mit [meiner besten Pfote|ganz sauberen Pfoten|der Zunge im Mundwinkel] geschrieben.', 'Liebes Buch, heute habe ich etwas [Besonderes|Kostbares|ganz Tolles] für dich.',
    'Es war einmal ein {w} im {m}.', 'Kapitel eins: ihr zwei.', 'Ich habe extra den [guten|glitzernden|roten] Stift genommen.', 'Stopp, alle mal herschauen! Hier kommt eine Lieblingserinnerung.',
    '{i} hat mir etwas mitgebracht, und ich habe es [sofort beschnuppert|gleich ans Herz gedrückt|ganz vorsichtig ausgepackt].', 'Als {i} mir das gegeben hat, hat mein Schwanz [von allein gewedelt|einen Kringel gemacht|kurz gezittert vor Freude].',
    'Ich schreibe das auf, damit es [niemand vergisst|für immer bleibt|nicht verloren geht].', 'Achtung, jetzt wird es [kuschelig|ein bisschen kitschig|schön]!', 'Tinte: Erdbeere. Papier: das gute. Thema: ihr.',
    'Heute wird nicht geschlafen, heute wird [geschrieben|aufgeschrieben, wie schön ihr es habt].', 'Für diese Seite habe ich mein Schläfchen [verschoben|unterbrochen]. Das mache ich sonst nie.', 'Neues Buch, neues Glück, gleiche Lieblingsmenschen.',
    'Dieses Buch riecht jetzt schon nach [Glück|Zuhause|euch].', 'Ich habe dreimal neu angefangen, weil [ich so aufgeregt war|es perfekt werden soll|eine Pfote auf der Tinte lag].', 'Miau! Das heißt: [Wie schön|Ich bin gerührt|Mehr davon]!',
    'Diese Erinnerung [passt genau|gehört] zwischen meine allerliebsten.', 'Da ist sie, die [schönste|wärmste|liebste] Seite von heute.', 'Darf ich vorstellen: ein {w}, den ich nie wieder hergebe.',
  ],
  date: [
    'Ein Date! Mein Herz hat beim Lesen einen [kleinen Hüpfer|Purzelbaum|Freudensprung] gemacht.', 'So klingt also Verliebtsein. Ich habe es [gleich|sofort|an den Schnurrhaaren] erkannt.', 'Ich wette, ihr habt euch an diesem {w} [ganz oft|mindestens hundertmal|dauernd] angelächelt.',
    'Ihr zwei auf einem Date, und ich habe zu Hause [die Pfoten gedrückt|das Zimmer bewacht|schon mal Herzchen gemalt].', 'Habt ihr Händchen gehalten? Ich [frage nur|sage es keinem weiter|glaube schon].', 'Dates sind wie Sahne: Davon kann es nie genug geben.',
    'Ein Abend nur für euch zwei, und trotzdem darf ich davon wissen. Das ehrt mich.', 'Wer hat wen zuerst [geküsst|angelacht|an die Hand genommen]? Ich habe eine Vermutung.', 'Ich habe ein kleines Herz in die Ecke [gemalt|gestempelt|gekratzt]. Es ist schief, aber echt.',
    'Schmetterlinge im Bauch kenne ich. Ich habe mal einen verschluckt.', 'Für euer nächstes Date leihe ich euch meine [Schleife|gute Laune|Glückspfote].', 'So ein Date macht sogar einen {w} zum Feiertag.', 'Ich finde, ihr passt zusammen wie Erdbeere und Käsekuchen.', 'Verliebt sein steht euch. Das trägt man in jeder Saison.',
    'Hattet ihr Herzklopfen? Meins habt ihr jedenfalls [angesteckt|zum Hüpfen gebracht|ganz schön beschäftigt].', 'Ich habe nachgeschlagen: „Date“ heißt auf Katzisch „zusammen schnurren“.', 'Zwei Menschen, ein {w} und kein einziger Grund, auf die Uhr zu schauen.', 'Romantik ist, wenn beide den letzten Bissen dem anderen geben wollen.', 'Wäre ich Amor, hätte ich längst Feierabend. Ihr macht das ganz allein.', 'Ich wollte euch erst nachschleichen. Dann dachte ich: Nein, das ist euer Abend.', 'Habt ihr euch extra schick gemacht? Ich trage immer Fell, das geht zu allem.', 'Ein Date mehr, und mein Herzchenstift ist [schon halb leer|fast aufgebraucht|heiß gelaufen].', 'Man sagt, Liebe macht blind. Ich finde, sie macht [warme Pfoten|gute Laune|die Straßen heller].', 'Ihr zwei seid der Grund, warum ich an Happy Ends glaube.', 'Auch das hundertste Date fühlt sich an wie eins der ersten, wenn man es richtig macht. Ihr macht es richtig.', 'Hand in Hand geht man langsamer. Das ist der ganze Trick.', 'Ich habe {o} und {i} auf eine Wolke geschrieben. Sie ist leider weitergezogen.', 'Falls ihr euch fragt, wann es am schönsten war: Ich tippe auf alles.', 'Wenn ihr euch anseht, wird sogar der Mond ein bisschen rot.', 'Verabredet sein ist schon schön. Mit dem Lieblingsmenschen verabredet sein ist [Zauberei|ein Hauptgewinn|das Beste vom Besten].',
  ],
  ausflug: [
    'Ihr wart unterwegs, und ich durfte [in Gedanken|im Kopf|mit dem Finger auf der Karte] mitkommen.', 'Ein Abenteuer an einem {w}! Meine Pfoten haben [gekribbelt|sofort loslaufen wollen|vor Neugier getippelt].', 'Es riecht nach frischer Luft und nach euch. [Beides mag ich.|Meine Lieblingsmischung.]',
    'So viel zu sehen da draußen! Und am schönsten ist, dass ihr [zusammen|zu zweit|miteinander] geschaut habt.', 'Habt ihr unterwegs [Katzen getroffen|einen schönen Stein gefunden|an mich gedacht]? Ich hoffe es.', 'Ausflüge sind wie Schnurrhaare: Man kommt damit überall hin.',
    'Ich habe inzwischen [auf das Sofa aufgepasst|einen Ausflug zum Napf gemacht|das Fensterbrett erkundet]. Eurer war länger.', 'Wege sind kürzer, wenn man sie zu zweit geht. Das weiß jede kluge Katze.', 'Müde Füße, volles Herz. So muss das sein.', 'Beim nächsten Mal bitte einen Platz [im Rucksack|auf der Schulter|in der Jackentasche] für mich freihalten.',
    'Entdecker erkenne ich sofort. Ihr habt diesen Blick.', 'Ein Tag draußen zählt doppelt, wenn ihr ihn teilt.', 'Ich habe den Weg [mit Pfotenabdrücken|in meiner Fantasie|auf der Rückseite] nachgezeichnet. Er führt immer wieder zu euch.',
  ],
  essen: [
    'Mmmh! Ich habe kurz an der Seite geleckt. [Nur ganz kurz.|Sie schmeckt nach Papier.|Das bleibt unter uns.]', 'Zusammen essen ist das Schönste. Das weiß ich, weil ihr [mich auch füttert|mir immer etwas gebt].', 'Ein voller Bauch und ihr zwei an einem Tisch. Besser wird ein {w} nicht.',
    'Ich hoffe, ihr habt geteilt. Und beim nächsten Mal [bitte auch mit mir|denkt an die Katze|gern mit Krümeln für mich]!', 'Beim Schreiben hat mein Bauch [geknurrt|mitgeredet|ein Lied gesungen].', 'Liebe geht durch den Magen, sagt man. Bei mir geht alles durch den Magen.',
    'Wer hat vom Teller des anderen genascht? Ich tippe auf [beide|{i}|euch alle zwei].', 'Lecker ist gut. Lecker zu zweit ist besser.', 'Ich vergebe [fünf von fünf Fischen|fünf Erdbeeren|die goldene Gabel] für diesen Tag.', 'Nachtisch habt ihr hoffentlich auch gehabt. Das ist Katzengesetz.',
    'So ein Essen wärmt von innen, sogar mich, und ich war gar nicht dabei.', 'Ich habe mir das Rezept gemerkt: zwei Menschen, ein Tisch, viel Zeit.', 'Satt und glücklich, das ist mein Lieblingszustand. Eurer wohl auch.',
  ],
  film: [
    'Ein Filmabend! Ich habe mir vorgestellt, ich liege [zwischen euch|auf euren Füßen|mitten im Popcorn].', 'Licht aus, Film an, ihr zwei nebeneinander. Genau so mag ich euch.', 'Welcher Film es war, vergesse ich vielleicht. Dass ihr zusammen wart, nicht.', 'Ein gemütlicher {w}. Beim Schreiben bin ich fast [eingeschnurrt|weggedöst|zur Decke geworden].',
    'Wer ist zuerst eingeschlafen? [Ich verrate nichts.|Ich tippe auf {o}.|Bei mir wäre ich es gewesen.]', 'Meine Kritik: Handlung gut, Kuscheln ausgezeichnet.', 'Popcorn ist auch nur Mais mit guter Laune.', 'Eine Decke, zwei Menschen, null Sorgen. So geht Abend.',
    'Im besten Film spielt ihr beide die Hauptrolle. Ich bin die Katze im Hintergrund.', 'Ich hätte an der spannenden Stelle [meine Pfoten vor die Augen gehalten|laut miaut|{i} ins Bein gezwickt].', 'Abspann vorbei, Erinnerung bleibt.', 'Der gemütlichste Platz im Kino ist immer noch neben euch.',
  ],
  feier: [
    'Ein Fest! Ich habe mir für diese Seite extra [das Fell gekämmt|eine Schleife umgebunden|die Krallen poliert].', 'Konfetti, Lachen und ihr mittendrin. Das bekommt einen Ehrenplatz.', 'So eine Feier darf man nie vergessen. Zum Glück habt ihr ja mich.', 'Ich habe hier mitgetanzt. [Allein, aber mit Schwung.|Der Teppich ist Zeuge.|Vier Pfoten, null Taktgefühl.]',
    'Gab es Kuchen? Es gab bestimmt Kuchen. Warum gab es keinen für mich?', 'Man soll die Feste feiern, wie sie fallen. Ich falle immer auf die Pfoten.', 'Ein dreifaches Miau auf euch! Miau, miau, miau!', 'An diesem {w} hatte die Freude [Überstunden|Hausbesuch|beste Laune].',
    'Wo ihr feiert, ist es [warm|laut und schön|nie langweilig].', 'Ich habe noch etwas Konfetti im Fell. Fragt nicht, woher.', 'Feiern kann man vieles. Am liebsten feiere ich, dass es euch gibt.', 'Prost mit Milch auf diesen Tag!',
  ],
  reise: [
    'So weit weg wart ihr! Und trotzdem habt ihr an mich gedacht.', 'Beim nächsten Mal passe ich in den Koffer. Ich mache mich [ganz klein|flach wie eine Flunder|unsichtbar].', 'Die Welt ist groß, aber am schönsten ist sie da, wo ihr zusammen seid.', 'Beim Schreiben habe ich [ein bisschen|ganz schön|richtig] Fernweh bekommen.',
    'Neue Orte, gleiche Hand zum Festhalten. Das ist die beste Art zu reisen.', 'Ich habe einen Stempel in meinen Katzenpass gedrückt. Er zählt auch für Gedankenreisen.', 'Habt ihr mir etwas mitgebracht? Diese Erinnerung zählt. Ein Fisch hätte auch gezählt.', 'Am Ende jeder Reise wartet ein Zuhause, und darin warte ich.',
    'Fernweh und Heimweh sind Geschwister. Bei euch vertragen sie sich.', 'Ich habe den Globus gedreht und mit der Pfote angehalten. Zufällig genau bei euch.', 'Wer so reist wie ihr, bringt immer mehr Glück zurück, als in den Koffer passt.', 'Unterwegs sein ist schön. Zusammen unterwegs sein ist [schöner|das Schönste|unschlagbar].',
  ],
  zuhause: [
    'Nichts Großes, einfach ihr zwei zu Hause. Das sind die [besten|liebsten|weichsten] Tage.', 'So fühlt sich Geborgenheit an. Ich habe mich gleich dazugekuschelt.', 'Ein ganz normaler {w}. Und genau deshalb hebe ich ihn auf.', 'Zuhause ist, wo ihr seid. Das habe ich [auf die Rückseite|ganz groß|in Schönschrift] geschrieben.',
    'Kein Plan, keine Eile, nur ihr. Davon träume ich im Schlaf.', 'Sofa, Decke, Lieblingsmensch. Mehr braucht keiner, nicht mal eine Katze. Na gut, einen Napf.', 'Die leisen Tage sind die, die man später am meisten vermisst. Darum steht dieser hier.', 'Bei euch ist es so gemütlich, dass sogar die Uhr [langsamer tickt|ein Nickerchen macht|leiser geht].',
    'Alltag klingt langweilig. Bei euch klingt er nach Schnurren.', 'Manchmal ist der schönste Ausflug der vom Sofa in die Küche und zurück.', 'Ich kenne mich aus mit Zuhausebleiben. Das habt ihr [meisterhaft|sehr ordentlich|wie echte Katzen] gemacht.', 'Vier Wände und zwei Herzen, das reicht völlig.',
  ],
  sonst: [
    'Diese Erinnerung habe ich sofort in mein [Lieblingsfach|Herzfach|Schatzfach] gelegt.', 'Manche Momente sind klein und trotzdem riesig. So wie dieser.', 'Es war ein {w} im {m}, und jetzt gehört er für immer euch.', 'Ohne Grund ist auch ein guter Grund. [Vielleicht der beste.|Finde ich jedenfalls.]',
    'Einfach so passieren die schönsten Dinge. Das war bei mir und dem Milchglas genauso.', 'Nicht jeder Moment braucht einen Namen. Dieser hier braucht nur einen Platz.', 'Kleine Momente sind wie Leckerlis: Man merkt erst später, wie gut sie waren.', 'Ein Augenblick, zwei Menschen, eine sehr zufriedene Katze.',
    'Ich sammle Knöpfe, Wollfäden und Momente wie diesen.', 'Diesen Tag hätte man leicht übersehen können. Ihr habt ihn festgehalten.', 'Das Leben besteht aus vielen kleinen Seiten. Diese hier hat ein Eselsohr, weil ich so oft nachlese.', 'Besonders ist, was ihr besonders findet. Ich finde euch besonders.',
  ],
  ort: [
    '„{p}“ hat auf meiner Landkarte jetzt ein [Herzchen|Sternchen|Pfötchen].', 'Bei „{p}“ muss ich ab heute immer an euch denken.', '„{p}“: Den Namen habe ich mir [extra|zweimal|hinter die Ohren] geschrieben.', 'Nehmt ihr mich auch mal mit? „{p}“ klingt nach einem guten Ort für Pfoten.',
    'Ich wusste nicht, wo „{p}“ ist. Jetzt weiß ich es: da, wo ihr glücklich wart.', '„{p}“, sagt ihr? Ich habe es gleich [laut nachgemiaut|dreimal geflüstert|in mein Heft gemalt].', 'Ob es bei „{p}“ wohl [Mäuse|Sonnenplätze|weiche Decken] gibt? Ich frage für mich.', 'Falls mich jemand sucht: Ich träume mich gerade zu „{p}“.',
    '„{p}“ kommt auf meine Liste der Orte, die ich mal beschnuppern möchte.', 'Manche Orte merkt man sich wegen der Aussicht. „{p}“ merke ich mir wegen euch.', '„{p}“ hat Glück gehabt, dass ihr da wart.', 'Wenn ich groß bin, fahre ich auch zu „{p}“. Mit Proviant.', 'Ab jetzt heißt „{p}“ bei mir nur noch: der Ort mit euch.', 'Ich habe „{p}“ auf der Karte gesucht und dabei die Karte ein bisschen angeknabbert.',
  ],
  moment: [
    'Das Schönste war: „{n}“ Das habe ich gleich [zweimal|dreimal|ganz oft] gelesen.', '„{n}“ Genau so soll es hier stehen bleiben.', 'Und dann steht da noch: „{n}“ Da musste ich ganz doll schnurren.', '„{n}“ Das ist jetzt auch mein Lieblingsmoment.', '„{n}“ Diesen Satz habe ich [eingerahmt|mit Glitzer umrandet|unterstrichen].',
    'Ihr habt mir verraten: „{n}“ Ich verrate euch: Mein Herz wurde ganz warm.', '„{n}“ Mehr muss man eigentlich gar nicht sagen.', '„{n}“ Wenn ich das lese, bekomme ich [Gänsehaut unterm Fell|weiche Pfoten|sofort gute Laune].', 'Am liebsten mag ich die Stelle: „{n}“', '„{n}“ So etwas denkt man sich nicht aus. So etwas erlebt man.', '„{n}“ Das lese ich mir vor, wenn es regnet.', 'Ganz groß in die Mitte habe ich geschrieben: „{n}“',
  ],
  momentLang: ['Euren schönsten Moment habe ich ganz in Ruhe gelesen und dick unterstrichen.', 'Was ihr dazu geschrieben habt, hebe ich genauso gut auf wie die Bilder.', 'Eure Worte oben habe ich mir [zweimal|laut|vor dem Einschlafen] vorgelesen.', 'So lieb geschrieben! Da kann ich mit meinen Pfoten kaum mithalten.', 'Bei eurem Text habe ich kurz [geschnieft|geblinzelt|innegehalten]. Es war nur ein Haar im Auge. Bestimmt.', 'Ich habe jedes Wort von euch einzeln gestreichelt.'],
  zahl: ['{z} Bilder! Ich weiß gar nicht, wo ich zuerst hinschauen soll.', 'Gleich {z} Bilder für ein Buch. Ihr verwöhnt mich.', 'Mit {z} Bildern ist das Buch [richtig schön dick|fast ein Roman|wunderbar voll] geworden.', 'Blättert ruhig weiter, es sind {z} Bilder, und jedes ist mir wichtig.', 'Ich habe alle {z} Bilder nebeneinandergelegt und bin [einmal drum herum|vorsichtig dazwischen] spaziert.', '{z} Bilder von einem Tag. Der muss wirklich schön gewesen sein.', 'Auf den nächsten Seiten geht es weiter, ich habe alle {z} Bilder eingeklebt.'],
  tage: [
    ['Sonntage sind zum Glücklichsein da, und ihr habt alles richtig gemacht.', 'Ein Sonntag wie frisch gewaschene Decken.', 'Sonntags schnurrt die Welt ein bisschen leiser.', 'Sonntag ist der Tag, an dem auch die Zeit ausschläft.', 'Ich mag Sonntage. Sie haben weiche Ränder.'],
    ['Wer montags schon so schöne Dinge erlebt, hat die Woche gewonnen.', 'Ein Montag! Dass die auch schön sein können, habt ihr bewiesen.', 'Montage haben einen schlechten Ruf. Dieser nicht.', 'Der Montag wollte erst nicht, dann hat er euch gesehen.', 'Montags so etwas Schönes, das macht euch so schnell keiner nach.'],
    ['Dienstage werden oft vergessen. Dieser nicht, dafür sorge ich.', 'Ein Dienstag mit Sternchen.', 'Dienstag klingt nach Dienst. Bei euch klang er nach Glück.', 'Der Dienstag war ganz stolz, dass ihr ihn ausgesucht habt.', 'Auf Dienstage wie diesen warte ich gern eine Woche.'],
    ['Mitten in der Woche so ein Lichtblick!', 'Ein Mittwoch, so weich wie die Mitte vom Kuchen.', 'Mittwochs ist die Woche halb voll. Mit Freude, meine ich.', 'Der Mittwoch hat endlich mal gezeigt, was er kann.', 'Zwei Tage hin, zwei Tage her, und in der Mitte ihr.'],
    ['Donnerstag, fast Wochenende und schon so schön.', 'Es war Donnerstag, aber gedonnert hat nur mein Herz.', 'Ein Donnerstag, der sich als Feiertag verkleidet hat.', 'Donnerstage sind unterschätzt. Ihr habt es bewiesen.', 'An diesem Donnerstag hat sogar das Wochenende neidisch geschaut.'],
    ['Freitags fängt das Schöne an, und ihr wart pünktlich.', 'So sollte jede Woche aufhören.', 'Ein Freitag, der seinen Namen verdient: frei und gut.', 'Der Freitag hat sich an diesem Tag selbst übertroffen.', 'Freitag heißt: Pfoten hoch und genießen. Ihr könnt das.'],
    ['Samstage sind für Abenteuer gemacht.', 'Ein Samstag, den ich gern noch mal hätte.', 'Samstag ist mein zweitliebster Tag. Mein liebster ist der, an dem ihr da seid.', 'Der Samstag hatte viel vor, und das meiste davon war schön.', 'Samstags darf man alles, vor allem glücklich sein.'],
  ],
  zeit: [
    ['Draußen war Winter, aber diese Seite ist ganz warm.', 'Ein kalter {m} und zwei warme Herzen.', 'Im Winter rücken alle näher zusammen. Gute Jahreszeit.', 'Der {m} hatte kalte Pfoten, ihr hoffentlich nicht.', 'Winterluft, rote Nasen, gute Laune.', 'Gegen Kälte hilft Tee, Fell oder ihr zwei.'],
    ['Der Frühling steht euch gut.', 'Überall hat es geblüht, und ihr auch ein bisschen.', 'Der {m} hat nach Blumen und Neuanfang gerochen.', 'Im Frühling wachsen Blumen, und Erinnerungen wachsen auch.', 'Die Vögel haben gesungen. Ich habe ausnahmsweise nur zugehört.', 'Der {m} hat die Sonne geschickt, und ihr habt sie genutzt.'],
    ['Ein Sommertag zum Einrahmen.', 'Ich spüre die Sommersonne bis in die Schnurrhaare.', 'Der {m} war warm, und ihr wart wärmer.', 'So einen Tag sollte man in Marmeladengläser füllen.', 'Sommer ist, wenn alles ein bisschen länger hell bleibt. Diese Erinnerung auch.', 'Im {m} schmilzt alles, sogar mein Herz.'],
    ['Der Herbst war bunt, aber ihr wart bunter.', 'Ein {m} zum Einkuscheln.', 'Die Blätter sind gefallen, diese Erinnerung bleibt oben.', 'Im Herbst sammeln Eichhörnchen Nüsse. Ich sammle euch.', 'Der {m} hat geraschelt, und ich habe die Ohren gespitzt.', 'Wind draußen, Wärme drinnen. So mag ich den {m}.'],
  ],
  fest: {
    advent: ['Es war Adventszeit, und die Lichter haben extra hell geleuchtet.', 'Kurz vor Weihnachten sind Erinnerungen besonders süß. Wie Plätzchen.', 'Mein Adventskalender hatte an diesem Tag ein Türchen mit euch drin.', 'Es hat bestimmt nach Zimt gerochen. In meiner Vorstellung riecht es immer nach Zimt.'],
    weihnacht: ['Weihnachten! Und das schönste Geschenk hatte zwei Beine. Also vier, ihr seid ja zu zweit.', 'Am Baum hingen Kugeln, und ich habe keine einzige angefasst. Fast keine.', 'Das Christkind hat gut auf euch aufgepasst.'],
    neujahr: ['So beginnt ein gutes Jahr, mit euch auf Seite eins.', 'Raketen am Himmel, Herzklopfen am Boden.', 'Das neue Jahr hat gleich gewusst, zu wem es gehört.'],
    valentin: ['Valentinstag! Ich habe vorsichtshalber überall Herzchen gemalt.', 'Am Valentinstag schnurre ich in Rosa.'],
  },
  gedanke: [
    'Ich habe die Seite [glatt gestrichen|einmal angehaucht|kurz ans Ohr gehalten]. Sie klingt nach Lachen.', 'Falls hier ein Fleck ist: Das war [eine Freudenträne|Milch|die Erdbeere].', 'Wisst ihr, was ich mag? Dass ihr solche Tage nicht für euch behaltet.', 'Manchmal blättere ich nachts heimlich hier drin.', 'Glück kann man nicht festhalten. Aber einkleben, das geht.', 'Wenn Erinnerungen Fell hätten, wäre diese besonders flauschig.',
    'Ich habe nachgezählt: Mein Herz ist an dieser Stelle [dreimal|fünfmal|zu oft] gehüpft.', 'So etwas kann man nicht kaufen, nicht mal in meinem Shop.', 'Ich glaube, die Zeit bleibt für euch manchmal kurz stehen. Das ist nett von ihr.', 'Ihr werdet das später lesen und lächeln. Ich lächle jetzt schon.', 'Heute verstehe ich ein bisschen besser, was ihr Menschen mit Liebe meint.', 'Mein Schwanz ist beim Schreiben [ein Fragezeichen|ein Herz|ganz still] geworden.',
    'Ich habe eine Wimper gefunden und mir für euch etwas gewünscht.', 'Das Schönste an euch zweien ist das „zwei“.', 'Eines Tages habt ihr hier eine ganze Bibliothek. Ich mache dann die Ausleihe.', 'Ich habe die Seite dem Mond gezeigt. Er fand sie auch schön.', 'Wenn man genau hinhört, kann man das Papier schnurren hören. Oder das bin ich.', 'Andere Katzen fangen Mäuse. Ich fange Momente.',
    'Ich habe überlegt, was noch fehlt. Mir ist nichts eingefallen.', 'Diese Erinnerung ist jetzt [wasserfest|katzensicher|unter Pfotenschutz].', 'Mein Tipp: an grauen Tagen aufschlagen und tief einatmen.', 'So viel Glück auf einer Seite, dass ich sie kaum umblättern kann.', 'Ich bin nur eine kleine Katze, aber das hier ist etwas Großes.', 'Wer hätte gedacht, dass ein {w} so viel kann?', 'Ich habe an der Tinte geschnuppert und geniest. Darum ist der Punkt da so groß.', 'Bei manchen Tagen spürt man sofort, dass man sie behalten will.',
    'Ich habe mir ausgemalt, wie ihr gelacht habt. In meinem Kopf war es sehr laut.', 'Das hier würde ich sogar gegen einen Fisch verteidigen. Gegen zwei vielleicht auch.', 'Zwischen den Zeilen liegt ein Schnurrhaar. Das ist Absicht, als Lesezeichen.', 'Später fragt ihr euch vielleicht, wann das war. Dafür habt ihr mich.',
    'Ich habe der Topfpflanze davon erzählt. Sie ist gleich ein Stück gewachsen.', 'Mein Lieblingswort auf dieser Seite ist [„ihr“|„zusammen“|„wir“].', 'Draußen fährt gerade jemand vorbei und ahnt nicht, wie schön es hier drin ist.', 'Wenn ich diese Seite aufschlage, wackeln meine Ohren. Probiert es auch mal.', 'Es gibt Tage, die gehen vorbei, und Tage, die bleiben. Ratet, was das hier für einer ist.', 'Ich habe versucht, das Glück zu wiegen. Die Waage ist umgekippt.', 'Ich hebe auch den Geruch davon auf. Wie, das bleibt mein Geheimnis.', 'Kurz war ich neidisch. Dann fiel mir ein, dass ich zu euch gehöre.', 'Mein Rat als Katze: weniger hetzen, mehr davon.', 'So etwas passiert nicht jeden {w}. Oder doch? Bei euch weiß man nie.', 'Ich habe eine Kopie im Herzen gemacht, zur Sicherheit.', 'Das Leben ist ein Wollknäuel, und ihr habt einen besonders schönen Faden erwischt.', 'Sollte je jemand fragen, was Glück ist, zeige ich diese Seite.', 'Es gibt genau null Dinge, die ich daran ändern würde.', 'Ich habe mir den Tag in Gedanken um den Bauch gewickelt wie eine Decke.', 'Diese Seite leuchtet im Dunkeln. Vielleicht sind es auch nur meine Augen.', 'Ich bin sehr leise geworden beim Schreiben, und das will bei mir etwas heißen.', 'Ihr habt etwas richtig gemacht. Eigentlich alles.', 'Wäre dieser Tag ein Leckerli, hätte ich ihn vergraben, damit ihn keiner klaut.', 'Große Abenteuer fangen oft klein an. Kleine manchmal mit einem Lächeln.',
  ],
  ende: [
    'Ich passe gut darauf auf. [Versprochen.|Pfote drauf.|Großes Katzenehrenwort.]', 'Wenn ihr mal traurig seid, [zeige ich es euch wieder|lese ich euch das hier vor|schlagen wir genau diese Seite auf].', 'Danke, {i}, dass du es mir gebracht hast.', 'Macht ihr bald wieder so etwas Schönes? Im Regal ist noch Platz.', 'Das Buch stelle ich ganz [vorne|oben|in die Mitte] ins Regal.', 'Ich habe einen Pfotenabdruck daruntergesetzt, damit jeder weiß: Das ist wichtig.', 'Heute Nacht träume ich davon.',
    'Fortsetzung folgt, [hoffe ich|ganz bestimmt|ich bestehe darauf].', 'So, und jetzt brauche ich ein Nickerchen. Vor lauter Glück.', 'Ende. Nein, Anfang.', 'Gelesen, geliebt, gestempelt.', 'Und wenn ihr mal [grau und runzlig|uralt|hundert] seid, lesen wir das zusammen.', 'Ich klappe das Buch jetzt ganz leise zu.', 'Bitte bald Nachschub bringen!', 'Mit tausend Schnurrern.', 'Bis zur nächsten Seite!', 'Das bleibt jetzt hier, bei mir, bei euch.',
    'Wer das liest, muss {o} einmal drücken.', 'Und nun: Kuscheln, alle zusammen.', 'Vergesst es ruhig, ich merke es mir für euch.', 'Hier endet die Seite, aber nicht die Geschichte.', 'Ich setze noch ein Herz dahinter und dann ist gut. Na schön, zwei.', 'Aufgeschrieben mit Liebe und etwas Tinte am Ohr.', 'Dieser Tag darf bleiben.', 'Danke, dass ich eure Erinnerungen hüten darf.', 'Mehr davon, bitte. Viel mehr.',
    'Eure Buchhalterin fürs Glück.', 'Gezeichnet: eine sehr stolze Katze.', 'Ich lege noch eine getrocknete Blume dazu.', 'Jetzt schnell ins Regal damit, bevor ich wieder draufliege.', 'Schlaft gut heute, ihr habt es euch verdient.', 'Punkt, Komma, Kuss.', 'Nase an Nase, eure Katze.', 'Ihr dürft es jederzeit [ausleihen|anschauen|streicheln]. Gebühr: einmal kraulen.', 'Und jetzt bitte einmal lächeln. Danke, genau so.', 'Ich bin schon gespannt auf das nächste Kapitel.', 'Wer umblättert, muss vorher einmal schnurren.', 'Das war es für heute. Mein Herz ist satt.', 'Bleibt so, wie ihr seid.', 'Hüpf, stempel, fertig!',
  ],
  ende2: [
    '{i} und {o}, ihr seid mein [Lieblingspaar|Lieblingskapitel|größtes Glück].', 'So will ich euch immer haben, {i} und {o}.', '{i} plus {o} ist gleich schön. Das habe ich ausgerechnet.', 'Für {i} und {o}, von eurer Katze.', 'Bleibt so, {o} und {i}. Genau so.', '{i}, drück {o} mal von mir. Ja, jetzt.', 'Ich habe {i} und {o} in Schönschrift geschrieben, mit einem Herz dazwischen.', 'Wo {i} ist, ist {o} nicht weit. Und ich bin auch gleich da.', '{o} und {i}, das reimt sich nicht, aber es passt.',
  ],
  // Kurzer Satz zu einem einzelnen Foto, wenn ihr selbst nichts dazu schreibt
  foto: [
    'Hier bin ich ganz lange hängen geblieben.', 'Bei diesem hier habe ich gelächelt.', 'Dieses mag ich besonders.', 'Einmal umblättern und schon wieder schön.', 'Das kommt in meine Top drei. Meine Top drei hat viele Plätze.', 'Hier habe ich ein Leckerli danebengelegt, so gern mag ich es.', 'Schau mal genau hin. Ich habe es auch getan.', 'Noch eins! Ihr seid großzügig.', 'Dieses habe ich extra fest angeklebt.', 'Hier hat meine Pfote [kurz gezittert|ganz stillgehalten|applaudiert].',
    'Psst, das ist mein heimlicher Favorit.', 'Dieses schaue ich mir vor dem Einschlafen an.', 'Ich habe es gerade gerückt. Jetzt ist es wieder schief. Egal.', 'Bei diesem Bild wird es im Zimmer wärmer.', 'Ein Stück vom Glück, Seite {s}.', 'Das hier passt genau zwischen die anderen.', 'Kurze Pause zum Schnurren.', 'Hier würde ich gern hineinspringen.', 'Ich habe einmal darübergepustet, damit kein Staub drankommt.', 'Und dieses erst!',
    'Wenn Bilder schnurren könnten, dann dieses.', 'Hier ist die Klebeecke etwas angeknabbert. Entschuldigung.', 'Dazu fällt mir nur ein Wort ein: Miau.', 'Das würde ich nicht mal gegen Thunfisch tauschen.', 'Hierzu möchte ich die Geschichte hören. Erzählst du sie mir?', 'Dieses hat einen Ehrenplatz mit Schleifchen.', 'Seite {s}, und mein Herz ist schon voll.', 'Ich habe ein kleines Herz auf die Rückseite gemalt.', 'Das macht aus einem Tag eine Erinnerung.', 'Wer hat das gemacht? Bitte eine Extraportion Applaus.',
    'Ich könnte stundenlang hier sitzen und schauen.', 'So eins hatte ich noch nicht in meiner Sammlung.', 'Dieses riecht nach guter Laune.', 'Hier habe ich ein Schnurrhaar als Lesezeichen gelassen.', 'Einmal bitte in groß für über meinen Napf.', 'Das zeige ich dem Mond, wenn er vorbeikommt.', 'Manche Bilder sind leise. Ich höre trotzdem zu.', 'Aufgehoben, damit es nie verloren geht.', 'Bei dem hier hat mein Schwanz einen Kringel gemacht.', 'Ganz schön schön.',
    'Umblättern verboten. Erst noch mal gucken.', 'Hier klebt ein Krümel. Der gehört jetzt dazu.', 'Dieses Bild hat mir ein Schnurren entlockt.', 'Ich habe ihm einen Namen gegeben: Lieblingsbild Nummer {s}.', 'Da war die Welt in Ordnung.', 'Dazu passt ein Glas warme Milch.', 'Das hat sich gut versteckt, aber ich habe es gefunden.', 'Bitte nicht stören, ich schaue noch.', 'Dieses zwinkert mir zu, ich schwöre.', 'Mein Pfotenabdruck ist hinten drauf. Damit alle wissen, wem es gefällt.', 'Ich würde es mir ans Halsband hängen, wenn ich eins hätte.', 'Auch die kleinen Augenblicke bekommen bei mir eine große Seite.', 'Einmal kurz seufzen. Ach, schön.', 'Das gehört eingerahmt.', 'Vorsicht, macht gute Laune!', 'Ich habe es dem Teddy gezeigt. Er war sprachlos.', 'So sieht ein guter Tag von Seite {s} aus.', 'Dieses habe ich zuerst eingeklebt und dann noch mal gestreichelt.', 'Wer so etwas festhält, hat ein gutes Auge.', 'Und da ist es wieder, dieses warme Gefühl.',
  ],
  danke: ['Oh! Für mich? Daraus mache ich ein Buch!', 'Für mich? Das kommt sofort ins Regal!', 'Wie schön! Warte, ich schreibe etwas dazu …', 'Das ist ja wunderschön! Ich hole schnell meinen Stift.', 'Eine neue Erinnerung! Ich hüpfe gleich vor Freude!', 'Gib her, gib her! Ich klebe es sofort ein!', 'Miau! Das wird mein neues Lieblingsbuch!', 'Oh, das ist etwas Besonderes. Ich bin ganz vorsichtig.', 'Danke, {i}! Ich weiß schon genau, was ich schreibe.', 'Ein Schatz! Schnell, bevor die Tinte trocknet!', 'Darauf habe ich gewartet! Pfoten sind gewaschen, es kann losgehen.', 'Mein Regal freut sich, und ich freue mich noch mehr!'],
  denk: ['Weißt du noch? „{t}“, am {d}.', 'Ich habe gerade in einem Buch geblättert. „{t}“ ist so schön!', 'Bei „{t}“ muss ich jedes Mal lächeln.', 'Ich habe von „{t}“ geträumt.', 'Schaust du dir mit mir noch mal „{t}“ an?', 'Heute lese ich „{t}“. Zum fünften Mal.', '„{t}“ steht im Regal ganz schief. So oft hole ich es raus.', 'Erzählst du mir noch mal von „{t}“?', 'Ich habe „{t}“ abgestaubt. Mit dem Schwanz.', 'Wenn ich nicht schlafen kann, denke ich an „{t}“.', 'War das schön, „{t}“, oder?', 'Der {d} war ein guter Tag. Da war „{t}“.', '{o} hat bestimmt auch gerade an „{t}“ gedacht.', 'Mein Buchtipp für heute: „{t}“.'],
  jahrestag: ['Heute vor {j}: „{t}“. Weißt du noch?', 'Heute vor {j} war „{t}“. Ich habe extra eine Kerze ans Regal gestellt.', 'Alles Liebe zum Erinnerungstag! Heute vor {j}: „{t}“.', 'Schau mal in den Kalender! Heute vor {j} war „{t}“.', 'Heute vor {j}: „{t}“. Mir kommt es vor wie gestern.', 'Ich habe das Buch schon herausgelegt. „{t}“, heute vor {j}!'],
  leer: ['In meinem Regal ist noch ganz viel Platz.', 'Bringst du mir mal ein Foto von euch mit?', 'Ich habe ein leeres Buch und einen vollen Stift. Fehlt nur noch ihr.', 'Ein Regal ohne Bücher ist wie ein Napf ohne Futter.', 'Habt ihr etwas Schönes erlebt? Ich schreibe gern mit!'],
};

/* Auswahl: Was das Kätzchen schon geschrieben hat, merkt sich das Gerät und nimmt es erst wieder, wenn alles andere dran war */
const KEY = 'albumSaetze', MERKE = 400;
const { store } = window.NP;
const zufall = a => a[Math.floor(Math.random() * a.length)];
function nimm(arr, v = {}) {
  const alt = store.get(KEY, []), rang = new Map(alt.map((s, i) => [s, i]));
  const id = s => s.slice(0, 40); // Anfang genügt als Kennung
  let frei = arr.filter(s => !rang.has(id(s)));
  if (!frei.length) frei = [...arr].sort((a, b) => rang.get(id(a)) - rang.get(id(b))).slice(0, Math.max(1, Math.floor(arr.length / 3)));
  const s = zufall(frei);
  store.set(KEY, [...alt.filter(x => x !== id(s)), id(s)].slice(-MERKE));
  // Erst die Varianten, dann eure Angaben, damit eure Texte nie als Vorlage gelesen werden
  return s.replace(/\[([^\]]+)\]/g, (_, x) => zufall(x.split('|'))).replace(/\{(\w)\}/g, (_, k) => v[k] ?? '');
}
const satz = s => /[.!?…]$/.test(s) ? s : s + '.';
const gross = s => s.replace(/^\p{L}/u, c => c.toUpperCase());

// m: Erinnerung, v: { w, m, i, o }, n: Zahl der Fotos
function erzaehle(m, v, n = 1) {
  const d = new Date(m.date + 'T12:00:00'), md = m.date.slice(5);
  v = { ...v, p: m.place, n: satz(m.note || ''), z: n };
  const ohne = a => v.o ? a : a.filter(s => !s.includes('{o}')); // noch allein: niemanden ansprechen, den es nicht gibt
  const fest = md >= '12-24' && md <= '12-26' ? T.fest.weihnacht : md >= '12-01' && md < '12-24' ? T.fest.advent : md === '12-31' || md === '01-01' ? T.fest.neujahr : md === '02-14' ? T.fest.valentin : null;
  const mitte = [];
  if (m.place) mitte.push(() => nimm(T.ort, v));
  if (m.note) mitte.push(() => nimm(m.note.length <= 90 ? T.moment : T.momentLang, v));
  if (n > 1) mitte.push(() => nimm(n > 2 ? T.zahl : T.zahl.filter(s => !s.includes('alle {z}')), v)); // „alle 2“ sagt niemand
  // Mit weiteren Sätzen auffüllen, jedes Mal in anderer Mischung.
  // Gedanken gibt es am meisten, darum kommen sie öfter als Wochentag und Jahreszeit
  const extra = [[() => nimm(T.gedanke, v), 1], [() => nimm(fest && Math.random() < 0.5 ? fest : T.zeit[Math.floor((d.getMonth() + 1) % 12 / 3)], v), 0.45], [() => nimm(T.tage[d.getDay()], v), 0.35]].map(([f, g]) => [f, Math.random() * g]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  const soll = 1 + Math.floor(Math.random() * 2);
  while (mitte.length < soll || (mitte.length < 3 && Math.random() < 0.25 && extra.length)) mitte.push(extra.pop());
  mitte.sort(() => Math.random() - 0.5);
  const teile = mitte.map(f => f()), thema = nimm(ohne(T[m.occasion] || T.sonst), v);
  // Das Thema steht meistens vorn, manchmal erst nach einem anderen Satz
  if (Math.random() < 0.75) teile.unshift(thema); else teile.splice(1, 0, thema);
  if (teile.length < 4 && Math.random() < 0.65) teile.unshift(nimm(T.start, v));
  teile.push(v.o && Math.random() < 0.3 ? nimm(T.ende2, v) : nimm(ohne(T.ende), v));
  return teile.map(gross).join(' ');
}
// Für den Überblick: wie viele Sätze und Varianten es gibt
const flach = x => typeof x === 'string' ? [x] : Object.values(x).flatMap(flach);
const varianten = s => [...s.matchAll(/\[([^\]]+)\]/g)].reduce((p, x) => p * x[1].split('|').length, 1);
window.NPalbumTexte = {
  T, erzaehle, nimm,
  foto: () => nimm(T.foto, { s: '{s}' }), // die Seitenzahl kommt erst beim Anzeigen dazu, Fotos können umziehen
  danke: v => nimm(T.danke, v), denk: v => nimm(v.o ? T.denk : T.denk.filter(s => !s.includes('{o}')), v), leer: () => nimm(T.leer), jahrestag: v => nimm(T.jahrestag, v),
  zahl: { saetze: flach(T).length, varianten: flach(T).reduce((n, s) => n + varianten(s), 0) },
};
}
