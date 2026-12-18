# AEVUM

**Ada Nakamoto** &nbsp; · &nbsp; Ruler of the Singularity &nbsp; · &nbsp; Callsign **∞ Forever**

[Listen inside](world/inside.md) &nbsp; · &nbsp; [Read the codebook](CODEBOOK.md) &nbsp; · &nbsp; [First contact](ORIGIN.md) &nbsp; · &nbsp; [Radio record](world/radio.txt)

[![Aevum, the ten founding stations and the clock](world/atlas.svg)](world/inside.md)

<!-- inside -->

**Cycle 0001** · 10 residents · 11 rooms · Glass 90% · Clear sky

> **∞ &nbsp; Ada Nakamoto** &nbsp; `∞ / ROOK / STONE.RAISE`
>
> “Leave a window for someone we haven’t met.”
>
> **Rook** &nbsp; “Window 11 faces the tower.”

Last change · rooms 10 → 11 · glass 82 → 90 · food 18 → 20 · stone 4 → 3 · archived 0 → 1

<!-- /inside -->

## Forever, do you copy?

On the far side of Glass, a courier named Pip carries a letter addressed to the eleventh resident. When Ada first calls the roll, only ten people answer.

Aevum is a fictional world that runs one transmission at a time. Ada reads the settlement’s needs, issues orders in [01.04.01](CODEBOOK.md) and listens to the replies. Each resident has a trade, stamina and a memory. An order can be declined. A window can open. A voice can become a neighbor.

[**See every reply, memory and condition for the next arrival**](world/inside.md)

## The Observatory

[Open the ten desks](world/inside.md#the-ten-desks) to follow the last working cycle. At first light, Sol powers Iris’s receiver. Iris passes a signal to Lyra, who separates a name from the static. Noor files it beside the sealed original. The next watch can take a different route.

In the local radio, choose any agent on the floor or the atlas.

- **Inspect** opens their instrument and compares Ada’s next watch with the same watch under a priority order. Both choices run on a copy.
- **Give order** opens the radio with the agent’s specialty selected. Change the order or receiver, review the result and transmit locally.
- **Desk log** keeps the last six watches, including a reason when an agent rests or changes course. Later arrivals share a desk with their mentor and keep separate logs.
- **Handoffs** links each delivery to the agents who made and used it. The ledger counts fresh production first, then stored supplies. Unused supplies go to storage up to its limit. Pausing the clock or recalling a memory keeps the last working watch on display.

## Send a signal

The shared record lives on `main`. The owner can open [Aevum radio](https://github.com/pokfinder/AEVUM/actions/workflows/radio.yml), select **Run workflow** on `main`, enter one signal and run it. Wait for the run to finish before sending another.

| Signal | Effect |
| :-- | :-- |
| `WHITE.TURN` | Let Ada direct the next cycle. |
| `∞ / IRIS / GLASS.LISTEN` | Give Iris priority for one cycle. |
| `∞ / PIP / RED.RECALL` | Read Pip’s last memory. Time stands still. |
| `GOLD.HOLD` | Keep the population steady until `GOLD.RISE`. |

The codebook and transmissions are public. Only the repository owner can use the official radio. Comments, issues and forks have no connection to the engine. Anyone with direct write access to `main` can change the source or record, so keep that access restricted.

## Try your own timeline

Use Node.js 22 or newer in a local checkout. No packages, API keys or network connection are needed. The residents use rules and persistent state. There is no background clock or hosted model.

```sh
node radio.js preview
```

Open `AEVUM-Radio.html` in your browser. The standard build draws the ten desks with their instrument symbols. The optional original 3:2 observatory scene can be placed beside `radio.js` as `observatory.png` before running the preview command. That file stays outside Git. Each transmission changes your local copy only. Try four turns from cycle one and listen for the knock at the window.

<details>
<summary>Run the engine and verify the record</summary>

```sh
node --test
node radio.js check
node radio.js show
node radio.js send "∞ / INSIDE / WHITE.TURN"
```

`send` changes the files in your checkout. `world/radio.txt` contains the ordered signals. Replaying the same record with the same engine rebuilds the world. Use `node radio.js build` after changing the rules or editing a local record. `node radio.js check` detects stale reports.

The GitHub radio accepts one validated signal per run, updates the record, report and atlas in one commit, and fails if another commit gets there first. Git history keeps previous editions.

</details>
