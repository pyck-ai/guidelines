<!-- Generated from docs/workflow-screens.md (sha256 66d3f0d58d4d) by scripts/generate-skills.sh. DO NOT EDIT: edit docs/workflow-screens.md and run task generate. -->
# Workflow Screen Guidelines

The rules for the screens of a workflow's user tasks and for the documents it generates. The rules for the BPMN model
are in [workflow-modeling.md](~/.pyck/guidelines/docs/workflow-modeling.md), the rules for `Validate` in
[workflow-runs.md](~/.pyck/guidelines/docs/workflow-runs.md#keep-validate-pure-and-tie-every-submit-to-its-screen). Read
this page when a build step or a check names it, not up front.

## Write every text for a warehouse worker

Every text on a screen and on a document is written for the people in the warehouse: titles, hints, choices and error
messages. It names the order, the pallet, the slot and what to do next. It never shows an error code, a GraphQL message,
a stack trace, an id that nobody reads or a word such as "activity", "update" or "workflow".

The API returns generic errors, and the real error is reachable through a separate error details API (planned,
`limitation:raw-api-errors`). Until then the screen shows a plain worker text, and the technical cause goes to the log
together with the run id, never to a user field, so a person can find it from the run.

Checked by: a string check on screen definitions (planned, `limitation:no-workflow-analyzers`) for forbidden words,
codes and ids.

## Give every run a title a person reads

The device and the web app list each open run by its title, the `pyck_title` search attribute. A run without a title is
listed under its raw workflow type, such as `OrderPickingWorkflow`, which tells a warehouse worker nothing.

- Set the title in the run's setup, before the first user task, with `workflowsdk.SetWorkflowTitle`. Never clear it: an
  empty title brings the raw type back.
- Name the work and the record it is about, in the words of the screens: "Pick order 4711", "Relocate pallet P-0815".
  Not the workflow type, the folder name or an id that nobody reads.
- Keep personal data out of the title, such as a customer's name: it is a search attribute, indexed and listed
  ([workflow-runs.md](~/.pyck/guidelines/docs/workflow-runs.md#keep-the-workflow-function-deterministic-and-thin)).
- A workflow that has open runs gets a title through a version gate: the call is a new search-attribute upsert
  ([workflow-runs.md](~/.pyck/guidelines/docs/workflow-runs.md#treat-open-runs-as-users-of-the-code)).

## Show one physical step per screen

A screen asks for what one person does with their hands in one place: scan the pallet, count the pieces, put the label
on. A crowded screen means a split is missing.

## Ask for the minimum

"Everything is OK" is one tap. Fields for details appear only after the warehouse worker flags a deviation: a missing
piece, a damaged pallet, a wrong slot.

## Let Pyck propose and the scan confirm

Pyck proposes the pallet split, the sort field and the storage location, and the screen shows the proposal. The scan of
the label confirms the screen: avoid an extra tap after the scan where you can. A scan that does not match the proposal
is refused on the spot.

## Validate a scan on its screen

A bad scan shows an error on the same screen and asks again. It never moves the flow on. A check that needs the platform
runs after the submit, and the workflow awaits the same screen again with the reason, as in [Keep Validate
pure](workflow-runs.md#keep-validate-pure-and-tie-every-submit-to-its-screen).

## Send a whole unit of work to the device

Send the device everything one unit of work needs, such as a whole pick list, and sync at natural pauses: the end of a
pallet, the end of a tour. A round trip per scan is slow on a warehouse network and costs API calls. Checks on the
screen are a convenience: the binding checks run in service tasks.

## Avoid the Remote Flutter Widget traps

- A `NumberInput` with a `max` changes a larger typed value to the maximum without a message (a typed 120 books 40).
  Show the error with `When` and refuse the value in `Validate` instead.
- The device sends 0 for a number the warehouse worker did not touch. Refuse it in `Validate` where 0 is not a real
  answer.
- Never name a context value like an input field. The two collide in the widget's data.
- A `ScanField` copies numbers as text. Parse the scan on purpose, and compare it with the context as text where leading
  zeros matter.

## Attach every generated document to its record

A label, a delivery note or a packing list that the workflow generates is attached to the record it belongs to: the
order, the pallet, the shipment. A reprint reads the attachment and never generates the document again. A second
generation can buy a second carrier label or draw a second number.

## Print once, and let the warehouse worker confirm it

A print job has no job id, so nobody can ask the printer whether it printed.

- Never retry a print after its first byte went out. Run it with one attempt, as in [Keep an outside call alone in its
  activity](workflow-activities.md#keep-an-outside-call-alone-in-its-activity).
- "Printed" is the warehouse worker's confirmation on the screen after the print, not the result of the call.
- The screen offers a reprint of the attached document, so a jammed or lost print never needs the office.

## Mark a stand-in document so nobody mistakes it

When the real document cannot be generated, for example a carrier refuses the label, a stand-in may let the work go on.
This holds for every document the workflow generates. A stand-in carries a large bold error text, such as "NOT A VALID
LABEL: carrier refused", so that nobody can confuse it with a real document. The run tells a person and offers the
recovery path that replaces it with the real one.
