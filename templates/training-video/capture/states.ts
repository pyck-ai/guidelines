// Every phone screen of the video: a real .rfwtxt of the project repo (REPO), rendered by
// `pyck ui preview` with sample data, cropped to the phone. One entry per state the video
// shows; `scroll` scrolls the screen down before the shot. Use made-up references, numbers
// and EANs; real article names only when the customer agrees.
export type State = { id: string; file: string; widget: string; data: Record<string, unknown>; scroll?: number };

export const STATES: State[] = [
  // {
  //   id: "item-empty",
  //   file: "workflows/221-book-goods/mobile/scan-item.rfwtxt",
  //   widget: "ScanItem",
  //   data: { attempt: 1, booked: 0, reference: "WE-0001", deliveryNote: "LS-0001", ean: "" },
  // },
];
