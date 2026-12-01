import { Form } from "@raycast/api";
import { useState } from "react";
import { ToolForm } from "./components/ToolForm";
import { extractPages, rearrangePreset, removePages, rotate, type ToolRequest } from "./lib/tools";
import { isPageList } from "./lib/validation";

type Operation = "rotate" | "remove" | "extract" | "preset";

interface Values extends Form.Values {
  operation: Operation;
  angle?: string;
  pages?: string;
  preset?: string;
}

const PRESETS = [
  ["REVERSE_ORDER", "Reverse Order"],
  ["REMOVE_FIRST", "Remove First Page"],
  ["REMOVE_LAST", "Remove Last Page"],
  ["REMOVE_FIRST_AND_LAST", "Remove First and Last Pages"],
  ["ODD_EVEN_SPLIT", "Odd Pages, Then Even Pages"],
  ["DUPLEX_SORT", "Duplex Scan Order"],
];

export default function Command() {
  const [operation, setOperation] = useState<Operation>("rotate");
  const needsPages = operation === "remove" || operation === "extract";

  return (
    <ToolForm<Values>
      submitTitle="Organize Pages"
      progressTitle="Organizing pages"
      validate={({ pages }) => (needsPages && !isPageList(pages ?? "") ? "Enter pages such as 1,3,5-9" : undefined)}
      buildRequests={(files, values) => files.map((file) => buildRequest(file, values))}
    >
      <Form.Dropdown
        id="operation"
        title="Operation"
        value={operation}
        onChange={(value) => setOperation(value as Operation)}
      >
        <Form.Dropdown.Item value="rotate" title="Rotate All Pages" />
        <Form.Dropdown.Item value="remove" title="Remove Pages" />
        <Form.Dropdown.Item value="extract" title="Extract or Reorder Pages" />
        <Form.Dropdown.Item value="preset" title="Apply a Preset Order" />
      </Form.Dropdown>
      {operation === "rotate" && (
        <Form.Dropdown id="angle" title="Clockwise" defaultValue="90">
          <Form.Dropdown.Item value="90" title="90°" />
          <Form.Dropdown.Item value="180" title="180°" />
          <Form.Dropdown.Item value="270" title="270°" />
        </Form.Dropdown>
      )}
      {needsPages && (
        <Form.TextField
          id="pages"
          title={operation === "remove" ? "Pages to Remove" : "Pages to Keep, in Order"}
          placeholder="1,3,5-9"
        />
      )}
      {operation === "preset" && (
        <Form.Dropdown id="preset" title="Preset" defaultValue="REVERSE_ORDER">
          {PRESETS.map(([value, title]) => (
            <Form.Dropdown.Item key={value} value={value} title={title} />
          ))}
        </Form.Dropdown>
      )}
    </ToolForm>
  );
}

function buildRequest(file: string, values: Values): ToolRequest {
  const pages = (values.pages ?? "").replace(/\s/g, "");
  switch (values.operation) {
    case "rotate":
      return rotate(file, Number(values.angle ?? 90));
    case "remove":
      return removePages(file, pages);
    case "extract":
      return extractPages(file, pages);
    case "preset":
      return rearrangePreset(file, values.preset ?? "REVERSE_ORDER");
  }
}
