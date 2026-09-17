// @vitest-environment jsdom
import { it, expect } from "vitest";
import { render, fireEvent, screen } from "@testing-library/react";
import { FileTable } from "../web/FileTable.js";
import { scan } from "../src/scanner/index.js";
import { files } from "../src/tree.js";
import { fixture, count } from "./fixtures.js";

it("combines filters after sorting by token count", () => {
  const tree = scan(fixture({ "a.ts": "xx", "b.py": "xxxx", "c.ts": "x" }), {
    count,
  });
  render(
    <FileTable items={files(tree)} selected={new Set()} onToggle={() => {}} />,
  );
  const first = () => screen.getAllByRole("row")[1].textContent;
  expect(first()).toContain("b.py");
  fireEvent.click(screen.getByRole("button", { name: /Tokens/ }));
  expect(first()).toContain("c.ts");
  fireEvent.change(screen.getByLabelText("Extension"), {
    target: { value: ".ts" },
  });
  expect(screen.queryByText("b.py")).toBeNull();
  fireEvent.change(screen.getByLabelText("Search paths"), {
    target: { value: "A." },
  });
  expect(first()).toContain("a.ts");
  expect(screen.getAllByRole("row")).toHaveLength(2);
});
