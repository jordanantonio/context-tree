// @vitest-environment jsdom
import { it, expect, vi } from "vitest";
import { render, fireEvent, screen } from "@testing-library/react";
import { Export } from "../web/Export.js";
import { scan } from "../src/scanner/index.js";
import { files } from "../src/tree.js";
import { fixture, count } from "./fixtures.js";

it("copies the active selection using the chosen format", async () => {
  const items = files(
    scan(fixture({ "a.ts": "hello" }), { count, content: true }),
  );
  const writeText = vi.fn().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  const view = render(<Export items={items} />);
  const copy = screen.getByText("Copy");
  fireEvent.click(copy);
  await screen.findByText("Copied");
  expect(writeText).toHaveBeenCalledWith(
    expect.stringContaining('<file path="a.ts">hello</file>'),
  );
  fireEvent.change(screen.getByLabelText("Bundle format"), {
    target: { value: "markdown" },
  });
  fireEvent.click(copy);
  expect(writeText).toHaveBeenLastCalledWith(
    expect.stringContaining("## a.ts"),
  );
  view.rerender(<Export items={[]} />);
  expect(copy.hasAttribute("disabled")).toBe(true);
});
