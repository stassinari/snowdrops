# Snowdrops

Open coffee minerals: four single-salt concentrates to mix at home, modelled on Lotus Drops.

The [website](https://stassinari.github.io/snowdrops/) covers how to make them, how to use them, how
they were tested, and how to test your own.

| Where | What |
| --- | --- |
| [`docs/design.md`](docs/design.md) | What the website does, and the decisions behind it |
| [`docs/notebook.md`](docs/notebook.md) | How they were worked out and tested, mistakes included |
| [`data/`](data/README.md) | Every test reading |
| [`BACKLOG.md`](BACKLOG.md) | Outstanding work |

## Running the website

Needs Node 22 or later and pnpm.

| Command | What it does |
| --- | --- |
| `pnpm install` | Installs everything |
| `pnpm dev` | Runs the site at `localhost:4321` |
| `pnpm test` | Tests the calculations |
| `pnpm test:flows` | Builds the site and tests it in a browser. Run `pnpm exec playwright install chromium` once first. |

Snowdrops is independent and not affiliated with Lotus Coffee Products. It is a sister project
to [Lympha](https://github.com/stassinari/lympha), and neither needs the other.

## Licence

Code is under the [MIT licence](LICENSE). The recipe, text and test data are under
[CC BY 4.0](LICENSE-CC-BY-4.0): use them freely, with credit.
