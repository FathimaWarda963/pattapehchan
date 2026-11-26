# PattaPehchan HCI evaluation

PattaPehchan is a mobile-first learning prototype for interpreting land records and inheritance shares in Pakistan and Sri Lanka. It helps people identify what to check, understand unfamiliar terms, and prepare questions for a qualified person. The land and tracker datasets are fictional. Calculator output is illustrative, and its rules have yet to undergo legal review.

## Feature and principle map

| Implemented feature | HCI rationale | What to observe |
| --- | --- | --- |
| Guided Mode | Hick’s Law motivates a short task menu followed by progressive disclosure. Large controls apply Fitts’s Law. Optional narration offers a second way to consume instructions. The verification checklist offers one item at a time and a full list. | Can the participant start the intended task and move through a checklist without help? |
| Interactive onboarding | A skippable four-step tour supports Nielsen’s user control and freedom. Step numbers show system status. Familiar task names support recognition over recall. | Can the participant skip the tour, or replay it and identify where a task begins? |
| Smart Record Assistant | Deterministic rules constitute an intelligent user interface. Each flag exposes the triggering evidence and a suggested action. This supports Nielsen’s match with the real world and error prevention while keeping decisions under user control. | Can the participant explain a flag, point to the evidence, and choose a next action? |
| Visual record analysis | Gestalt proximity and common region group the four boundary entries, and continuity groups events along the timeline. Status text accompanies color so a flag can be identified without color perception. | Can the participant distinguish a listed road from a documented access right and explain a transfer from the ownership history? |
| Record comparison | Parallel rows align attributes by proximity and similarity. A textual difference label and explanation reduce working-memory demand. Relative area bars supplement exact numbers. | Can the participant identify a material difference and explain why it changes what they would ask for? |
| Saved records, progress, and recent searches | Device-local persistence supports recognition over recall and recovery after interruption. Visible progress gives feedback. Users can remove bookmarks and clear recent searches. | Can the participant return after a reload and resume the correct sample’s checklist? |
| Contextual Help and glossary | Short definitions and direct links support Nielsen’s help and documentation. Search and disclosures let users access detail at the point of need. | Can the participant define a deed or mortgage in their own words and return to their task? |
| Personalized next steps | An adaptive interface uses explicit country choice, record findings, and local checklist progress. The assistant highlights the first outstanding issue and Home surfaces an unfinished task. | Does a next step make sense to the participant, and can they choose a different path? |
| Inheritance answer review and family visualization | The review step supports error prevention and reversal. Gestalt connectedness links the estate to relative groups. Labels, exact fractions, bars, and selectable explanations offer multiple representations. | Can the participant distinguish a group’s total share from an individual share and explain the calculator’s limits? |
| Tracker simulation | Stage labels and action-specific feedback support visibility of system status. Sample IDs illustrate waiting, completion, and action needed. Unknown IDs provide an explicit recovery state. | Can the participant tell which example requires action and explain what they would do next? |
| Accessibility and consistent navigation | Focus indicators, skip link, route focus, semantic inputs, large targets, reduced-motion support, high contrast, adjustable text, and localized text support multiple interaction needs. Logical directions preserve Urdu RTL while compass directions retain their spatial meaning. | Complete the main task by keyboard and repeat it with Urdu, high contrast, and extra-large text on a narrow screen. |

## How the assistant works

The record assistant checks for an open dispute, missing deed reference, unnamed boundary, lack of a listed road side, a mortgage without a matching release in the sample history, and breaks in the recorded transfer chain. It normalizes names with case and whitespace and sorts transfers by year. Bookmarks and checklist marks affect what the interface suggests next and do not change the record. A finding describes the sample data and can never establish the legal status of a plot. The ownership view shows the transfer chain because the sample records do not provide co-ownership percentages.

## Demo sequence

1. Start with `npm ci` and `npm run dev`. Open the URL printed by Vite. Use a fresh browser profile to demonstrate first-run onboarding, or reopen the walkthrough from Help.
2. Choose English and Pakistan. From **Guided mode**, open sample record search and choose **Plot 31**. Show the missing deed, boundary, mortgage release, and transfer-history findings. Open a glossary explanation from the assistant.
3. Bookmark **Plot 31**. Open its checklist and switch to **One item at a time**. Mark an item done, reload, and show the saved progress. Return Home to show the resume recommendation.
4. Compare **Plot 31** with **Plot 24**. Explain why a different or missing deed reference and road listing change the next question. Open **Saved records** and return to the bookmarked sample.
5. Change to Sri Lanka. In the inheritance calculator, choose the general-law example. Select a spouse, two children, and no child who died earlier. Enter an optional land size, review the answers, and open the result. Choose a relative in the family visualization to display the explanation. In this illustrative scenario the spouse group has 50% and the children group has 50%, or 25% per child.
6. Try **PP-1003** for action needed, **PP-1002** for completed, and an unknown ID for recovery. Switch to Urdu and turn on high contrast and extra-large text. Try a Listen control and use the on-screen text if the device cannot speak the language.

## Evaluation protocol

Use fictional details throughout. Ask participants unfamiliar with the app to complete the main record task with their usual input method. If feasible, include older adults, participants who prefer a different interface language, and people who use keyboard navigation or text enlargement. Record independent completion, completion after a prompt, or non-completion. Also note time, wrong turns, requests for help, and whether the participant can describe the next step and the simulation limits. Ask for a one-to-five ease rating after each task and one improvement in their own words. Compare guided and full checklist modes using different records and alternate which mode participants see first.

## Verification and limitations

- `node tools/verify-product.mjs` checks the rule engine, activity persistence behavior, supported inheritance arithmetic, tracker states, route rendering, translation-key parity, and language direction. `npm run lint` and `npm run build` check source and production output.
- Automated route checks render markup from the app. Physical-device layout, keyboard-only traversal, screen-reader behavior, speech playback, and user-study outcomes require live verification. Browser access was unavailable during implementation.
- Recorded speech coverage varies. The app falls back to device speech where available and shows a text message when playback fails. Bookmarks, checklist progress, and recent searches are stored in the current browser.
