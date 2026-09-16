// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { render, fireEvent, screen, cleanup } from "@testing-library/react";
import { App } from "../web/App.js";
import { scan } from "../src/scanner/index.js";
import { fixture, count } from "./fixtures.js";

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      constructor(private cb: ResizeObserverCallback) {}
      observe() {
        this.cb(
          [{ contentRect: { width: 700, height: 400 } } as ResizeObserverEntry],
          this as unknown as ResizeObserver,
        );
      }
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("retains selection after zooming and applies alternative capacities", () => {
  const tree = scan(
    fixture({ "src/a.ts": "a".repeat(1000), "b.py": "b".repeat(1000) }),
    { count, content: true },
  );
  render(<App tree={tree} model="fast" />);
  expect(screen.getByText("1.0%")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /src .*Open folder/ }));
  fireEvent.click(screen.getByLabelText("Include src/a.ts"));
  expect(screen.getByText("1 selected")).toBeTruthy();
  expect(screen.getByText("0.5%")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Context window"), {
    target: { value: "1" },
  });
  expect(screen.getByText("0.1%")).toBeTruthy();
  fireEvent.click(screen.getByText(tree.name, { selector: "button" }));
  expect(
    (screen.getByLabelText("Include src") as HTMLInputElement).checked,
  ).toBe(false);
});
