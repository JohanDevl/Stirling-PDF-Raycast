import { Form } from "@raycast/api";
import { ToolForm } from "./components/ToolForm";
import { redact } from "./lib/tools";

interface Values extends Form.Values {
  terms: string;
  useRegex: boolean;
  wholeWordSearch: boolean;
  caseSensitive: boolean;
  convertPDFToImage: boolean;
}

export default function Command() {
  return (
    <ToolForm<Values>
      submitTitle="Redact PDF"
      progressTitle="Redacting PDF"
      validate={({ terms }) => (cleanTerms(terms) ? undefined : "Enter at least one term")}
      buildRequests={(files, { terms, useRegex, wholeWordSearch, caseSensitive, convertPDFToImage }) =>
        files.map((file) =>
          redact(file, {
            listOfText: cleanTerms(terms),
            useRegex,
            wholeWordSearch,
            caseSensitive,
            convertPDFToImage,
          }),
        )
      }
    >
      <Form.TextArea id="terms" title="Text to Redact" placeholder="One term per line" />
      <Form.Checkbox id="useRegex" label="Use regular expressions" defaultValue={false} />
      <Form.Checkbox id="wholeWordSearch" label="Match whole words only" defaultValue={false} />
      <Form.Checkbox id="caseSensitive" label="Match case" defaultValue={false} />
      <Form.Checkbox
        id="convertPDFToImage"
        label="Convert pages to images"
        info="No text stays selectable in the result."
        defaultValue={false}
      />
      <Form.Description text="Only text can be found: run OCR first on scanned pages, and check the result before sharing it." />
    </ToolForm>
  );
}

/** Blank lines are dropped: the server reads one term per line. */
function cleanTerms(value: string): string {
  return value
    .split(/\r?\n/)
    .filter((line) => line.trim() !== "")
    .join("\n");
}
