# Tickets Please

A colorful map of where a US passport can take you. Hover over a country to see its visa rule, or open its flag ticket for a brief note and, where there is one, an official link.

It covers only the US passport for now, but I'm open to adding others. You can also [make your own version](#make-it-yours) for the passport you hold.

> This is not an official site. Visa rules change quickly, so confirm with the embassy before you book anything.

## Why I made this

I love to travel. I've been to many different countries on different continents, and that experience is what inspired this project and shaped what I know about entry rules. With a US passport, I can visit a lot of places visa-free. Others need an e-visa, a visa on arrival, or a full application at an embassy. And some have odd exceptions, such as China letting you in without a visa for a set number of days if you're flying on to a third country.

When I needed a capstone project for Anthropic's AI Fluency course, I wanted to build something I cared about and knew well enough to tell when the AI got it wrong. I also wanted the answer to be easy to find: one map, a few colors, and a short note for each country.

## How it was made

I set the idea, the scope and the design, then worked with Claude, Anthropic's AI assistant, to research and build it. I reviewed the drafts and sent back corrections.

### What I decided

- To start with the US passport, get the basics right, and leave bigger ideas for later.
- To sort countries into four groups: visa-free, visa-free with exceptions, e-visa or visa on arrival, and visa required.
- To show the stricter rule when sources disagree, with a note that it could be out of date.
- To keep each country to one brief note in a small dropdown.
- The name, the passport cover at the top, the fonts, the flag style and the Mercator map.

### Where I stepped in

These came from my own travel knowledge, or from looking at a draft and knowing something was off.

- **Libya:** the first draft made it look too easy for US passport holders. It turned out that you need a licensed tour company to sponsor your visa, plus a police escort. It moved to "Visa required."
- **Israeli stamps:** I asked for notes on countries that don't allow Israeli stamps or visas. Seven countries now say so, and Algeria has a softer warning.
- **China, Iran, North Korea and Vietnam:** I supplied the rules I knew as examples, including China's transit exception and applying for an Iranian visa through Pakistan's embassy. Claude then checked them against other sources.
- **The US and Canada border:** it was drawn with a bend, so I had it straightened.
- **Travel warnings:** I asked for the State Department's Level 4 wording in place of a vague "The US says do not travel." Checking that list also turned up ten Level 4 countries the notes had missed.
- **The home country:** I removed a label telling Americans that they don't need a visa for the United States.

### Where I let the AI do the work

- Collecting the rules for 198 countries and territories, and comparing about 80 of them with State Department pages.
- Finding sources and checking whether their terms allow reuse.
- Writing the code, drawing the map and the passport cover, and recoloring the flags.
- Suggesting the dark night-map look, which I agreed to.
- Testing the site at desktop and phone sizes.
- Drafting the country notes, and drafting this README from what I told it.

## Inspiration and sources

**Style**

- [Duolingo](https://www.duolingo.com/) inspired the flags: simple, softened and a little cartoonish, with rounded corners. None of its artwork is used here.
- Real passport covers inspired the illustration at the top.
- [Bebas Neue](https://fonts.google.com/specimen/Bebas+Neue) is used for headings and [Inter](https://fonts.google.com/specimen/Inter) for everything else.

**Information**

- [Wikipedia](https://en.wikipedia.org/wiki/Visa_requirements_for_United_States_citizens) is the main source for the visa rules.
- The [US State Department](https://travel.state.gov/) was used to check rules and for the Level 4 warnings.
- [Passport Index](https://www.passportindex.org/passport/united-states-of-america/) was a reference for spotting differences to look into. Its data isn't included, because its terms limit reuse.

**Artwork**

- Flags are adapted from [country-flag-icons](https://www.npmjs.com/package/country-flag-icons).
- The map comes from [Natural Earth](https://www.naturalearthdata.com/), by way of [world-atlas](https://github.com/topojson/world-atlas).

### Known limits

- The rules were last collected on December 30, 2026. They don't update by themselves.
- Most visa-free countries haven't been compared with State Department pages.
- Not every official visa link has been opened and tested.
- The notes cover short tourist trips on a regular passport.

## Run it

There's nothing to install or build. Download this folder (**Code**, then **Download ZIP**), open a terminal inside it, and run:

```
python3 -m http.server
```

Then open http://localhost:8000. Opening `index.html` by double-clicking won't work, because browsers block pages opened that way from loading the data files.

To put your copy online for free, open your repository's **Settings**, then **Pages**, and publish from the `main` branch.

## Make it yours

You can switch this to your own passport by editing text files. Fork or download the project, then:

1. **Set your country** in `data/passport.json`. Replace the codes in `home` with your country's two-letter code and any territories your passport covers. Change the intro, and the warning text to match your own government's.
2. **Update the rules** in `data/rules.csv`, which opens in any spreadsheet app. Delete your own country's row and add one for the United States (`US`). Then check every row, because the current rules apply only to US passports. Save it as a CSV (UTF-8) file.
3. **Check the territories** in `data/territories.csv`. These are places such as Greenland that appear on the map but don't have a ticket.
4. **Change the page** in `index.html`: the passport cover, the description near the top, and the sources and dates at the bottom.

Wikipedia has a "Visa requirements for ... citizens" page for most nationalities, which is a good place to start. An AI assistant can help you fill in the spreadsheet, but check its answers against official sources.

### Columns in `rules.csv`

| Column | What goes in it |
|---|---|
| `code` | Two-letter country code, such as `BR`. Kosovo is `XK`. |
| `name` | Country name |
| `category` | `visa-free`, `exceptions`, `e-visa`, `visa-required` or `banned` |
| `stay` | Longest stay, such as `90 days`. For `banned`, the label on the black ticket. |
| `note` | One or two short sentences |
| `link` | Official visa page, if there is one |
| `unconfirmed` | `yes` adds "Could be out of date." |
| `do_not_travel` | `yes` adds the warning from `passport.json` |
| `israeli_stamps` | `refused`, `caution` or blank |
| `israeli_stamps_note` | The explanation shown with it |

You only need the `tools` folder if you want to redraw the flags or map.

## What's next

- Other passports
- Automatic updates
- A safety view for the map
- A passport ranking with illustrated covers

## License

- **Code:** [MIT](LICENSE), so you're free to use and change it.
- **Visa rules** (`data/rules.csv` and `data/territories.csv`): [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), because they're based on Wikipedia. If you share a changed version, credit Wikipedia and keep the same license.
- **Flags:** MIT, from country-flag-icons. See `data/flags-LICENSE.txt`.

## Diligence statement

In creating this visa map website, I collaborated with Claude to assist with planning, researching visa rules and data sources, designing the map and flags, writing code, and drafting content. I affirm that all AI-generated and co-created content underwent thorough review and evaluation. The final output accurately reflects my understanding, expertise, and intended meaning. While AI assistance was instrumental in the process, I maintain full responsibility for the content, its accuracy, and its presentation. This disclosure is made in the spirit of transparency and to acknowledge the role of AI in the creation process.
