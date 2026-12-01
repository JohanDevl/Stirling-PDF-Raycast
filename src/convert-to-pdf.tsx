import { Form } from "@raycast/api";
import { useState } from "react";
import { ToolForm } from "./components/ToolForm";
import { filterFiles, IMAGE_EXTENSIONS, sortByName } from "./lib/finder";
import { imagesToPdf, officeToPdf, urlToPdf } from "./lib/tools";

type Source = "office" | "images" | "url";

const OFFICE_EXTENSIONS = [
  ".doc",
  ".docx",
  ".odt",
  ".rtf",
  ".xls",
  ".xlsx",
  ".ods",
  ".csv",
  ".ppt",
  ".pptx",
  ".odp",
  ".txt",
];

const EXTENSIONS: Record<Source, string[] | null> = { office: OFFICE_EXTENSIONS, images: IMAGE_EXTENSIONS, url: null };

const SELECTABLE_EXTENSIONS = [...OFFICE_EXTENSIONS, ...IMAGE_EXTENSIONS];

interface Values extends Form.Values {
  url?: string;
  fitOption?: string;
  autoRotate?: boolean;
}

export default function Command() {
  const [source, setSource] = useState<Source>("office");

  return (
    <ToolForm<Values>
      submitTitle="Convert to PDF"
      progressTitle="Converting to PDF"
      extensions={EXTENSIONS[source]}
      selectableExtensions={SELECTABLE_EXTENSIONS}
      onSelection={(files) => {
        if (files.length > 0 && filterFiles(files, IMAGE_EXTENSIONS).length === files.length) setSource("images");
      }}
      validate={({ url }) => (source === "url" && !isWebUrl(url) ? "Enter a URL starting with http(s)://" : undefined)}
      buildRequests={(files, values) => {
        if (source === "url") return [urlToPdf((values.url ?? "").trim())];
        if (source === "office") return files.map(officeToPdf);
        return [
          imagesToPdf(sortByName(files), {
            fitOption: values.fitOption ?? "maintainAspectRatio",
            autoRotate: values.autoRotate ?? false,
          }),
        ];
      }}
    >
      <Form.Dropdown id="source" title="Source" value={source} onChange={(value) => setSource(value as Source)}>
        <Form.Dropdown.Item value="office" title="Documents" />
        <Form.Dropdown.Item value="images" title="Images" />
        <Form.Dropdown.Item value="url" title="Web Page" />
      </Form.Dropdown>
      {source === "images" && (
        <>
          <Form.Description text="All images go into one PDF, sorted by file name." />
          <Form.Dropdown id="fitOption" title="Fit" defaultValue="maintainAspectRatio">
            <Form.Dropdown.Item value="maintainAspectRatio" title="Keep Proportions" />
            <Form.Dropdown.Item value="fillPage" title="Fill the Page" />
            <Form.Dropdown.Item value="fitDocumentToImage" title="Page Size from Image" />
          </Form.Dropdown>
          <Form.Checkbox id="autoRotate" label="Rotate images to fit the page" defaultValue={false} />
        </>
      )}
      {source === "url" && (
        <>
          <Form.TextField id="url" title="URL" placeholder="https://example.com" />
          <Form.Description text="Saved in Downloads. Many servers disable this tool, Stirling Cloud included." />
        </>
      )}
    </ToolForm>
  );
}

function isWebUrl(value: string | undefined): boolean {
  return /^https?:\/\/\S+$/i.test(value?.trim() ?? "");
}
