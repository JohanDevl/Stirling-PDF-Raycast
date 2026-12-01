import { Form } from "@raycast/api";
import { useState } from "react";
import { ToolForm } from "./components/ToolForm";
import { splitAfterPages, splitBy, type SplitType } from "./lib/tools";
import { isPositiveInteger, isSize, isSplitPoints, sortSplitPoints } from "./lib/validation";

type Mode = "after" | SplitType;

const FIELDS: Record<
  Mode,
  { title: string; placeholder: string; problem: string; isValid: (value: string) => boolean }
> = {
  after: {
    title: "Split After Pages",
    placeholder: "2,5",
    problem: "Enter page numbers such as 2,5",
    isValid: isSplitPoints,
  },
  size: { title: "Maximum Size", placeholder: "10MB", problem: "Enter a size such as 10MB", isValid: isSize },
  pages: { title: "Pages per File", placeholder: "5", problem: "Enter a whole number", isValid: isPositiveInteger },
  files: { title: "Number of Files", placeholder: "3", problem: "Enter a whole number", isValid: isPositiveInteger },
};

export default function Command() {
  const [mode, setMode] = useState<Mode>("after");
  const field = FIELDS[mode];

  return (
    <ToolForm<{ mode: Mode; value: string }>
      submitTitle="Split PDF"
      progressTitle="Splitting PDF"
      validate={({ value }) => (field.isValid(value) ? undefined : field.problem)}
      buildRequests={(files, values) => {
        const value = values.value.replace(/\s/g, "");
        return files.map((file) =>
          values.mode === "after" ? splitAfterPages(file, sortSplitPoints(value)) : splitBy(file, values.mode, value),
        );
      }}
    >
      <Form.Dropdown id="mode" title="Split" value={mode} onChange={(value) => setMode(value as Mode)}>
        <Form.Dropdown.Item value="after" title="After Given Pages" />
        <Form.Dropdown.Item value="size" title="By File Size" />
        <Form.Dropdown.Item value="pages" title="By Pages per File" />
        <Form.Dropdown.Item value="files" title="By Number of Files" />
      </Form.Dropdown>
      <Form.TextField id="value" title={field.title} placeholder={field.placeholder} />
      <Form.Description text="The result is a ZIP file saved next to the original." />
    </ToolForm>
  );
}
