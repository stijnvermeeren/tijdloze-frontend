<template lang="pug">
Title Website
div
  h2 Over tijdloze.rocks

  p Tijdloze.rocks verzamelt alle lijsten en bijhorende statistieken van De Tijdloze. De Tijdloze is sinds 1987 de allertijdenlijst van de Vlaamse radiozender #[a(href='http://stubru.be' title='Website Studio Brussel') Studio Brussel]. De Tijdloze wordt bepaald door stemmen van de luisteraars van Studio Brussel en wordt op het einde van elk jaar uitgezonden.
  p Tijdloze.rocks is volledig #[strong onafhankelijk van Studio Brussel] en de #[a(href='http://vrt.be') VRT]. Tijdloze.rocks heeft niets te maken met de samenstelling of het uitzenden van de Tijdloze. Tijdloze.rocks dankt wel Studio Brussel voor de hulp met het vervolledigen van de database van deze website.

  ui-card(title="Team")
    template(#buttons)
      nuxt-link(to="/website/contact")
        v-btn(rounded variant="tonal" size="small") Contact
    p Tijdloze.rocks wordt beheerd door #[strong Stijn Vermeeren] (#[a(href='http://www.stijnvermeeren.be' title='Persoonlijke website Stijn Vermeeren') persoonlijke website]). Je kunt hem een berichtje sturen via het #[nuxt-link(to='/website/contact') contactformulier]. Suggesties of verbeteringen voor de website worden ten zeerste geapprecieerd.
    p Sinds 2014 krijgt Stijn hulp van #[strong Wouter #[em "Link"] Verbeke] bij het onderhouden en updaten van de website tijdens de uitzending van de Tijdloze, en sinds 2021 ook van #[strong Dries Wellekens].
    p Speciale dank aan...
    ul
      li #[a(href='http://stubru.be' title='Website Studio Brussel') Studio Brussel] - voor het uitzenden van de Tijdloze, zonder wie er geen Tijdloze Website zou zijn, en voor de hulp bij het vervolledigen van de statistieken.
      li De site gebruikt gegevens uit de volgende databases en websites:
        ul
          li #[a(href='https://www.musicbrainz.org') Musicbrainz]
          li #[a(href='https://coverartarchive.org') Cover Art Archive] (albumhoezen)
          li #[a(href='https://www.wikidata.org') Wikidata]
          li #[a(href='https://www.wikipedia.org') Wikipedia] (info over nummers, albums en artiesten)
          li #[a(href='https://www.spotify.com') Spotify]
          li #[a(href='https://www.youtube.com') Youtube] (muziekvideo's)
          li #[a(href='https://flagpedia.net') Flagpedia] (vlag-icoontjes)
      li De website wordt gehost door #[a(href='https://www.transip.nl/') TransIP].
      li Alle bezoekers die ooit feedback hebben gegeven of suggesties hebben gedaan voor deze website.

  section#geschiedenis
    ui-card(title="Geschiedenis")
      dl.history-timeline
        div.history-entry
          dt 1987
          dd Stijn Vermeeren, oprichter van tijdloze.rocks, is toevallig geboren in hetzelfde jaar als de eerste Tijdloze 100.
        div.history-entry
          dt 2001
          dd Stijn begint met het verzamelen van alle Tijdloze lijsten, om er nieuwe muziek in te ontdekken, en ook uit nieuwsgierigheid naar de trends in de #[em tijdloze] muziek door de jaren heen. Omdat Stijn net ook aan het leren is om websites te bouwen, besluit hij meteen een website maken rond de Tijdloze. #[em De Tijdloze Website] (oorspronkelijk te vinden op de url #[em tijdloze.stijnshome.be]) is meteen een succes, en het regent tips, suggesties en complimentjes van de bezoekers.
        div.history-entry
          dt 2004
          dd De website verdwijnt gedurende enkele maanden van het internet door problemen met de hosting provider. Tegen december is de site echter in vernieuwde vorm terug, en tijdens de Tijdloze van 2004 wordt de site voor het eerst live aangepast. Dat lokt meer dan 1000 unieke bezoekers op die dag.
        div.history-entry
          dt 2005
          dd Er is voor het eerst een chatbox beschikbaar tijdens de Tijdloze 100. Meer dan dubbel zoveel mensen als in 2004 volgen de lijst op deze website, ook omdat de officiële website van Studio Brussel de vele bezoekers tijdens de uitzending niet aankan en vaak onbereikbaar is.
        div.history-entry
          dt 2006
          dd Ook bij Studio Brussel is men onder de indruk van deze website. #[a(href='http://www.stijnvermeeren.be/download/tijdloze.mp3') Stijn wordt geïnterviewd] tijdens de uitzending van de Tijdloze 100 (in feite was het gesprek de dag ervoor al opgenomen). De website lag even plat door de grote belangstelling, maar ondanks die problemen vonden meer dan 5000 unieke bezoekers hun weg naar de site op de dag van de Tijdloze.
        div.history-entry
          dt 2013
          dd Stijn kan wegens andere verplichtingen de website zelf niet live aanpassen tijdens de Tijdloze. Twee trouwe bezoekers - Wibren #[em "Munz"] Moens en Wouter #[em "Link"] Verbeke - zetten meteen een #[a(href='http://tijdloze.weebly.com/') plaatsvervangende website] op, met live updates en een chatbox. Stijn en Wouter besluiten om in toekomst samen te werken aan het updaten van de originele website, zodat die niet meer helemaal afhankelijk is van één persoon.
        div.history-entry
          dt 2014
          dd Op 24 november, tijdens de stemweek voor de Tijdloze, wordt #[a(href='http://www.stijnvermeeren.be/download/tijdloze20141124.mp3') Stijn live opgebeld door Studio Brussel].
        div.history-entry
          dt 2018
          dd De technologie van de website wordt volledig vernieuwd. Een moderne &quot;single page application&quot; op basis van Vue.js komt in de plaats van de oude PHP-technologie.
        div.history-entry
          dt 2020
          dd De website is nu volledig #[nuxt-link(to="/website/opensource") open source].
        div.history-entry
          dt 2021
          dd Met Dries Wellekens krijgt het team een derde medewerker. Ondertussen is er niet enkel elk jaar een Tijdloze 100, maar ook een Countdown met inmiddels meer dan 2000 nummers. De extra hulp is meer dan welkom om ook de hele Countdown in de database toe te voegen.
        div.history-entry
          dt 2022
          dd De website krijgt een #[em rebranding] van "De Tijdloze Website" naar "tijdloze.rocks", wat ook de nieuwe domeinnaam is. Dit geeft de site een herkenbare identiteit en URL, die duidelijker losstaat van de Studio Brussel en de VRT, waar #[em De Tijdloze] ondertussen niet alleen een allertijdenlijst is, maar ook een digitaal radiostation.
        div.history-entry
          dt 2023
          dd Het aantal unieke bezoekers van tijdloze.rocks op de dag van de Tijdloze 100 ligt al vele jaren rond de 10 000, maar nu zijn het er opeens 28 000. Dit veroorzaakt enige technische problemen en de website is soms onbereikbaar. De belangrijkste oorzaak is waarschijnlijk het feit dat Studio Brussel geen eigen website meer heeft, en op de nieuwe website van VRT MAX de informatie over de Tijdloze minder gemakkelijk te vinden is, zodat veel bezoekers naar tijdloze.rocks uitwijken.
        div.history-entry
          dt 2024
          dd Op de #[a(href='https://www.instagram.com/p/DEKANLQi_fg/') Instagram]- en #[a(href='https://www.facebook.com/photo.php?fbid=994661486042984&id=100064974240435&set=a.601482202027583') Facebook]pagina's van Studio Brussel wordt tijdloze.rocks in de kijker gezet. Het bezoekersrecord van 2023 wordt niet geëvenaard, maar 19 600 unieke bezoekers op de 31ste december is nog steeds een mooi getal.

</template>

<style scoped>
.history-timeline {
  display: grid;
  gap: 1rem;
  margin: 0;
}

.history-entry {
  display: grid;
  grid-template-columns: 3.5rem minmax(0, 1fr);
  column-gap: 1rem;
}

.history-entry dt {
  font-variant-numeric: tabular-nums;
  font-weight: bold;
}

.history-entry dd {
  margin: 0;
}

@media (max-width: 600px) {
  .history-entry {
    grid-template-columns: 3rem minmax(0, 1fr);
    column-gap: 0.75rem;
  }
}
</style>
