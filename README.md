# Dashjoin Demo: Northwind Traders

An app built entirely from configuration on the [Dashjoin platform](https://github.com/dashjoin/platform):
the customers, orders and products of Northwind Traders, a small food trading company. It shows what a
Dashjoin app consists of: only the essential logic (queries, rules and integrations) plus page layouts,
all in readable files, whether AI or a person builds them. Every page shows a few platform
features in a setting where they make sense, and ends with **How this page works**: which widgets
and expressions it uses. The data is the Northwind sample database, which ships with the platform
(an in-memory H2 database, created at startup from the platform's scripts, see
[model/dj-database/dj%2Fnorthwind.json](model/dj-database/dj%2Fnorthwind.json)).

## Run it

With Docker - the platform clones this repository at startup:

```
docker run -p 8080:8080 -e DJ_ADMIN_PASS=djdjdj -e DASHJOIN_HOME=dashjoin-demo -e DASHJOIN_APPURL=https://github.com/dashjoin/dashjoin-demo dashjoin/platform
```

Then open http://localhost:8080 and sign in as `admin` / `djdjdj`.

* `DJ_ADMIN_PASS`: the admin password
* `DASHJOIN_HOME`: the app folder (./dashjoin-demo)
* `DASHJOIN_APPURL`: the repository cloned into it

With the executable platform version the app folder is `<userhome>/.dashjoin`: clone this
repository there, then start Dashjoin. On Windows:

```
git clone https://github.com/dashjoin/dashjoin-demo .dashjoin
set DJ_ADMIN_PASS=djdjdj
Dashjoin.exe
```

## What is where

| Page | Shows | Files |
|---|---|---|
| Dashboard | a React widget with animated KPIs, charts, a table with links, a key / value display | `model/page/Home.json`, `model/widget/hero-kpis.{json,tsx}`, `model/dj-query-catalog/nw-*.sql` |
| Customers | a map colored by country, a click that sets a variable, a table that follows it, search in one table | `model/page/Customers.json` |
| Orders | table filters, actions on selected rows, progress bars | `model/page/Orders.json` |
| Products | tabs per category, tables edited in place, a server function, a write query | `model/page/Products.json`, `model/dj-function/low-stock.json`, `model/dj-query-catalog/nw-reorder.*` |
| Team | org chart as tree, diagram (edit it by drawing lines) and graph | `model/page/Team.json`, `model/dj-query-catalog/orgchart.json` |
| Sales | a form that filters the page, stacked charts, ad hoc analytics | `model/page/Sales.json`, `model/dj-query-catalog/nw-sales.*` |
| Price list | a REST service as a function, a library function with unit tests | `model/page/PriceList.json`, `model/dj-function/exchange-rates.json`, `model/dj-library/discount.json` |
| New order | a wizard, forms with lookups, a trigger that sets the order date | `model/page/NewOrder.json`, `before-create` in `dj%2Fnorthwind.json` |
| Customer service | form fields: lookups, dates, dictation, photos, files, QR codes; computed forms; dialogs | `model/page/Service.json` |
| Newsletter | a markdown editor with actions, an AI assistant | `model/page/Newsletter.json`, `model/dj-function/aia.json` |
| Import | importing spreadsheets into the database, uploading files | `model/page/Import.json` |
| Kiosk | a full-screen page that refreshes itself, a widget written as a JSON layout | `model/page/Kiosk.json`, `model/widget/stat.json` |
| Layout and style | the grid, cards, colors, lists, HTML, images, roles and conditions | `model/page/Layout.json` |
| Record pages | customer, order, product and employee pages: forms, maps, order lines, links, a shelf label with a barcode library | `instanceLayout` in `model/dj-database/dj%2Fnorthwind.json`, `model/widget/product-label.{json,tsx}`, `assets/lib/` |

The frame: the sidebar is the widget `northwind-nav` ([model/widget/northwind-nav.json](model/widget/northwind-nav.json)),
set for the whole app in `model/widget/dj-frame.json`. Its Admin section is visible to admins and every signed-in user (roles `admin` and `authenticated`), so visitors of the online demo can look behind the scenes.

## Reference

Next to the app, the **Reference** section of the sidebar has one page per topic that shows all
options side by side, with short explanations - less of a story, more to look things up:

| Page | Shows | File |
|---|---|---|
| Table filters | the filter syntax (equals, contains, compare, not equal, arrays) and what runs on the server | `model/page/ref-filters.json` |
| Tables and lists | lists, tables edited in place (`onChange`, `onCreate`, `onDelete`), widgets repeated with `foreach` | `model/page/ref-tables.json` |
| Forms | every form control: objects, maps, lists, dates, lookups, validation, files, dictation, QR codes, computed forms | `model/page/ref-forms.json` |
| Dialogs and progress | `$dialog`, `$progress`, `$alert` / `$confirm` / `$prompt`, actions on selected rows, record keys | `model/page/ref-dialogs.json` |
| Maps | points, popups, lines, areas, GeoJSON, countries, heat maps, clusters, map styles | `model/page/ref-maps.json` |
| Trees | a recursive query, a recursive expression, a static tree | `model/page/ref-trees.json` |
| Variables | widget communication, `onRender`, settings per session | `model/page/ref-variables.json` |
| Languages | `${locale}`, `$translate()`, dates and numbers per language | `model/page/ref-i18n.json` |
| Styling | grid, equal heights, responsive visibility, theme colors, own classes in `theme.css`, inline style, value formats | `model/page/ref-styling.json`, `assets/theme.css` |
| App frame | toolbar, sidebar and header per page, titles | `model/page/ref-frame.json` |
| Widgets in widgets | a React widget that renders built-in widgets and nested children | `model/page/ref-compose.json`, `model/widget/action-panel.{json,tsx}` |

The login page is [assets/logincfg.json](assets/logincfg.json): a welcome text next to the sign-in
form, in English and German. The German texts of the app are in
[model/dj-config/de.json](model/dj-config/de.json). The look is
[assets/theme.css](assets/theme.css): a copy of the platform's default (Material, as in the
classic UI) plus dark mode and two classes of the app at its end.

Each config record is one file named by its URL-encoded `ID`. A key `X-pointer` with value
`suffix` loads field `X` from `<ID>.<suffix>`: that is how the SQL of the queries and the React
widgets stay real `.sql` and `.tsx` files. The platform picks up edits to these files.

## The AI assistant

The assistant on the Newsletter page calls the AI app `aia`, which needs an AI model configured in
the platform and the knowledge base service in [aikb](aikb) running on port 8001. Without them, the
chat shows the error; the rest of the app works.

## Tests

Backend: [discount.json](model/dj-library/discount.json) is a JSONata library function with unit
tests. Admins run them on the *Lint and tests* page, which also checks every layout and expression.

Frontend: [test/](test) has app tests that click through the UI and check the results in the
database (`npx @dashjoin/test`, see the `@dashjoin/test` package).

## About Dashjoin

[Dashjoin](https://dashjoin.com): build the software you need with AI, on an open ontology of your data. Verifiable agentic engineering, open source. See the [platform](https://github.com/dashjoin/platform) and the [documentation](https://dashjoin.github.io/platform).
