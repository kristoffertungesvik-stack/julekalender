# Julekalender

Ein digital julekalender med 24 luker som opnar seg éi og éi klokka 07.00 kvar morgon frå 1. til 24. desember. Før 1. desember syner sida ei nedteljing. Lukene er skorne ut av eit vinterbilete, og innhaldet blir redigert på ei eiga admin-side.

## Filer

| Fil | Kva |
| --- | --- |
| `index.html` | Kalenderen. Denne lenkja sender du til ho. |
| `admin.html` | Admin-sida der du skriv innhaldet og lastar opp bilete. |
| `data/luker.json` | Alt innhaldet i lukene. Admin-sida skriv hit. |
| `bilete/` | Bileta du lastar opp via admin. |
| `assets/` | Stil og kode. |
| `ikon/`, `manifest.webmanifest` | Ikon når sida blir lagd til på heimeskjermen. |

## Slik set du det opp

1. **Lag repoet.** Opprett eit nytt repo på GitHub, til dømes `julekalender`, og last opp alle filene.
2. **Slå på GitHub Pages.** I repoet: *Settings* → *Pages* → under *Build and deployment* vel du *Deploy from a branch*, greina `main` og mappa `/ (root)`. Trykk *Save*. Etter eit par minutt ligg kalenderen på `https://BRUKARNAMN.github.io/julekalender/`.
3. **Lag eit token.** På GitHub: profilbiletet → *Settings* → *Developer settings* → *Personal access tokens* → *Fine-grained tokens* → *Generate new token*.
   - *Expiration*: ein dato etter jul.
   - *Repository access*: *Only select repositories*, og vel julekalender-repoet.
   - *Permissions* → *Repository permissions* → *Contents*: *Read and write*.
4. **Opne admin.** Gå til `https://BRUKARNAMN.github.io/julekalender/admin.html`, lim inn tokenet og trykk *Kopla til*.
5. **Fyll inn lukene.** Skriv tekstar, vel bilete og trykk *Lagra*. Endringane syner på kalenderen etter eit par minutt.
6. **Test.** Opne kalenderen på same eining som du er logga inn i admin på. Øvst kjem ei linje som berre du ser, der du kan opne alle lukene for å sjå korleis dei blir.
7. **Send lenkja** til `https://BRUKARNAMN.github.io/julekalender/`. På iPhone kan ho trykkje *Del* → *Legg til på Hjem-skjerm*, så ligg kalenderen der som ein app.

## Tips når du skriv

- Tom linje gir nytt avsnitt.
- Skriv `[slik]` for noko du vil fylle inn seinare. Det syner gult, og oversikta i admin markerer luka som ikkje ferdig.
- Songluker: lim inn ei Spotify-lenkje (*Del* → *Kopier lenkje til song*), så kan songen spelast rett i luka.
- Bilete blir gjort mindre automatisk før dei blir lasta opp.

## Godt å vite

- **Repoet er offentleg** på ein gratis GitHub-konto. Alle som finn repoet, kan lese tekstane og sjå bileta. Vel eit nøytralt reponamn om du vil gøyme det litt.
- **Låsinga skjer i nettlesaren.** Kalenderen viser ikkje lukene før dagen deira, men innhaldet ligg i `data/luker.json`. Ein som veit kvar han skal sjå, kan lese det på førehand.
- **Tokenet** blir berre lagra i nettlesaren på eininga du loggar inn på, og aldri i repoet. Trykk *Logg ut* i admin for å fjerne det.
- **Opna luker** blir hugsa i nettlesaren hennar. Byter ho telefon eller tømer nettlesaren, startar det på nytt, men alle luker fram til dagens dato kan framleis opnast.
