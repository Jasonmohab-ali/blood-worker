<div align="center">

# Blood Worker

**Zet een openbare webpagina om in Markdown, haal tabellen uit HTML of doorzoek een hele website met je eigen Vercel-worker.**

[![MIT](https://img.shields.io/badge/licentie-MIT-18794e)](LICENSE)
[![Vercel](https://img.shields.io/badge/Vercel-Node.js-black)](worker/README.md)

[Snelstart](#snelstart) · [Website crawlen](#website-crawlen) · [API](worker/README.md) · [Blood Browser](BLOOD-BROWSER.md)

</div>

## Snelstart

Open na de deployment je eigen productie-URL voor de [Nederlandstalige webwerkplaats](worker/README.md#webwerkplaats). Je kunt daar pagina’s ophalen, crawls stoppen en resultaten downloaden.


Je hebt Node.js, de Vercel CLI en een Vercel-account nodig. De browser draait op Linux x64. Gebruik alleen de map `worker` als projectmap op Vercel.

```bash
git clone https://github.com/Jasonmohab-ali/blood-worker.git
cd blood-worker/worker
vercel link
vercel env add WORKER_TOKEN production
vercel deploy --prod
```

Voer bij de vraag om een token een lang, willekeurig geheim in. Bewaar dit ook lokaal. Gebruik in Bash de productie-URL van je eigen deployment.

```bash
export WORKER_URL=https://jouw-project.vercel.app
read -rs -p "Worker-token: " WORKER_TOKEN
export WORKER_TOKEN
curl -fsS "$WORKER_URL/api/render" \
  -H "Authorization: Bearer $WORKER_TOKEN" \
  --json '{"url":"https://www.iana.org/","format":"markdown"}'
```

## Wat kun je ophalen?

| Doel | Waarde van `format` |
| --- | --- |
| Leesbare tekst, broncode of alle drie tegelijk | `markdown`, `text`, `html`, `scrape` |
| Links, metadata of ontbrekende SEO-velden | `links`, `metadata`, `audit` |
| Tabellen of een PNG-afbeelding in Base64 | `tables`, `screenshot` |
| Tekstwijzigingen vergelijken met een eerdere hash | `changes` |
| Interne links volgen | `crawl` |
| Zoeken via Context.dev met het veld `query` | `search` |

## Website crawlen

Voer dit vanuit de map `worker` uit met de variabelen uit de snelstart.

```bash
node ../tools/crawl.mjs https://books.toscrape.com/ > boeken.jsonl
```

Elke regel bevat één pagina of foutmelding. De crawler volgt links met hetzelfde protocol, dezelfde host en dezelfde poort. Hij verwijdert dubbele URL’s en vraagt resterende pagina’s in volgende batches op.

Er is geen vast totaal aantal pagina’s. Dynamische filters en kalenders kunnen eindeloos nieuwe URL’s opleveren. Stop met Ctrl+C en houd je Vercel-verbruik in de gaten. Respecteer de toegangsregels en verzoeklimieten van de website.

## Zelf bijdragen

Draai op Linux x64 in de map `worker` eerst `npm ci` en daarna `npm test`. Voeg bij een bugmelding een openbare voorbeeldpagina toe en laat tokens weg.

De worker gebruikt de gepubliceerde Linux-versie van [Blood Browser](https://github.com/context-dot-dev/blood-browser) en [Tablextract](https://github.com/context-dot-dev/tablextract). De browserbroncode is gebaseerd op commit `39f1214`. De zoekfunctie verstuurt de zoekterm naar Context.dev. [Bekijk de bronnen](worker/SOURCES.md).

Dit project valt onder de [MIT-licentie](LICENSE). Voor onderdelen van derden gelden [aanvullende voorwaarden](THIRD-PARTY.md).

## Made by

[Jason Mohab-Ali](https://jasonmohabali.nl) · [AI Buildprint](https://aibuildprint.nl/gratis) · [Geef dit project een ster op GitHub](https://github.com/Jasonmohab-ali/blood-worker)

<a href="https://jasonmohabali.nl"><img src="docs/images/buttons/website.gif" height="44" alt="Website van Jason Mohab-Ali"></a>
<a href="https://www.youtube.com/@jasonmohabali"><img src="docs/images/buttons/youtube.gif" height="44" alt="YouTube"></a>
<a href="https://www.instagram.com/jasonmohabali/"><img src="docs/images/buttons/instagram.gif" height="44" alt="Instagram"></a>
<a href="https://www.linkedin.com/in/jasonmohab-ali/"><img src="docs/images/buttons/linkedin.gif" height="44" alt="LinkedIn"></a>
<a href="https://www.tiktok.com/@jason.mohabali"><img src="docs/images/buttons/tiktok.gif" height="44" alt="TikTok"></a>
<a href="https://www.threads.com/@jasonmohabali"><img src="docs/images/buttons/threads.gif" height="44" alt="Threads"></a>
<a href="https://aibuildprint.nl"><img src="docs/images/buttons/ai-buildprint.gif" height="44" alt="AI Buildprint"></a>
<a href="https://github.com/Jasonmohab-ali/blood-worker"><img src="docs/images/buttons/star.gif" height="44" alt="Geef dit project een ster op GitHub"></a>

De acht knoppen komen uit [Prestige Player](https://github.com/Jasonmohab-ali/prestige-player) en vallen onder de [MIT-licentie](docs/images/buttons/LICENSE).

<!-- jason-projects:start -->

## Meer projecten van Jason Mohab-Ali

| [AI Buildprint](https://aibuildprint.nl) | [Prestige Player](https://github.com/Jasonmohab-ali/prestige-player) |
| :---: | :---: |
| <a href="https://aibuildprint.nl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/ai-buildprint.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/ai-buildprint.gif" alt="Volg een offerteaanvraag van invoer via controle naar resultaat." width="420"></picture></a> | <a href="https://github.com/Jasonmohab-ali/prestige-player"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/prestige-player.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/prestige-player/1c5632268c1dbc83f652e33fc093d13f0b641ff3/docs/images/demo.gif" alt="Zoek een woord in de ondertiteling, kies een hoofdstuk en wissel van spelerstijl." width="420"></picture></a> |

| [AI Buildprint Studio](https://studio.aibuildprint.nl) | [AI Buildprint Agent](https://agent.aibuildprint.nl) |
| :---: | :---: |
| <a href="https://studio.aibuildprint.nl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/studio.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/studio.gif" alt="Kies een offertetool en bekijk de voorbeeldapps van Studio." width="420"></picture></a> | <a href="https://agent.aibuildprint.nl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/agent.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/agent.gif" alt="Wissel tussen een conceptmail, een afspraak en een offerte." width="420"></picture></a> |

| [AI Buildprint MCP’s](https://aibuildprint.nl/gratis/mcp) | [Jason Mohab-Ali](https://jasonmohabali.nl) |
| :---: | :---: |
| <a href="https://aibuildprint.nl/gratis/mcp"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/mcp.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/mcp.gif" alt="Bekijk de uitleg over MCP-servers en de verwijzing naar Notion." width="420"></picture></a> | <a href="https://jasonmohabali.nl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/jason.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/jason.gif" alt="Open de menu’s Software en Cases op de website van Jason." width="420"></picture></a> |

| [Servicedesk](https://jasonmohabali.dev) | [SEOs.studio](https://seos.studio) |
| :---: | :---: |
| <a href="https://jasonmohabali.dev"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/servicedesk.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/servicedesk.gif" alt="Kies automatisering en bekijk de vraag over de gewenste startdatum." width="420"></picture></a> | <a href="https://seos.studio"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/seos.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/seos.gif" alt="Bekijk de voorbeeldscore van een homepage en de bijbehorende controles." width="420"></picture></a> |

| [FirstReply.nl](https://firstreply.nl) | [1Creation.app](https://1creation.app) |
| :---: | :---: |
| <a href="https://firstreply.nl"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/firstreply.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/firstreply.gif" alt="Bekijk de voorbeeldinbox met gesprekken en klantgegevens." width="420"></picture></a> | <a href="https://1creation.app"><picture><source media="(prefers-reduced-motion: reduce)" srcset="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/1creation.png"><img src="https://raw.githubusercontent.com/Jasonmohab-ali/anti-slop-nl/a8d215836973904af6789e1c68da430fc8729b07/docs/images/screens/1creation.gif" alt="Bekijk de voorbeeldpagina en de onderdelen van de werkruimte." width="420"></picture></a> |

[Prestige Player](https://github.com/Jasonmohab-ali/prestige-player) · [Big Buck Bunny](https://peach.blender.org/) © Blender Foundation · [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/)

<!-- jason-projects:end -->
