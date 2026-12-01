import { Form } from "@raycast/api";
import { useState } from "react";
import { ToolForm } from "./components/ToolForm";
import { pdfToImages, pdfToMarkdown, pdfToPdfa, pdfToText, pdfToWord, type ToolRequest } from "./lib/tools";
import { isPageList } from "./lib/validation";

interface Values extends Form.Values {
  format: string;
  singleOrMultiple?: string;
  colorType?: string;
  dpi?: string;
  pageNumbers?: string;
  pdfaFormat?: string;
}

const IMAGE_FORMATS = ["png", "jpg", "webp", "gif"];

export default function Command() {
  const [format, setFormat] = useState("docx");
  const isImage = IMAGE_FORMATS.includes(format);
  // The server ignores the page list for one WebP image per page.
  const hasPages = isImage && format !== "webp";

  return (
    <ToolForm<Values>
      submitTitle="Convert PDF"
      progressTitle="Converting PDF"
      validate={({ pageNumbers }) =>
        hasPages && !isPageList(pageNumbers ?? "") ? "Enter pages such as 1,3,5-9 or all" : undefined
      }
      buildRequests={(files, values) => files.map((file) => buildRequest(file, values))}
    >
      <Form.Dropdown id="format" title="Format" value={format} onChange={setFormat}>
        <Form.Dropdown.Section title="Document">
          <Form.Dropdown.Item value="docx" title="Word (.docx)" />
          <Form.Dropdown.Item value="odt" title="OpenDocument (.odt)" />
          <Form.Dropdown.Item value="rtf" title="Rich Text (.rtf)" />
          <Form.Dropdown.Item value="txt" title="Plain Text (.txt)" />
          <Form.Dropdown.Item value="md" title="Markdown (.md)" />
          <Form.Dropdown.Item value="pdfa" title="PDF/A" />
        </Form.Dropdown.Section>
        <Form.Dropdown.Section title="Images">
          <Form.Dropdown.Item value="png" title="PNG" />
          <Form.Dropdown.Item value="jpg" title="JPEG" />
          <Form.Dropdown.Item value="webp" title="WebP" />
          <Form.Dropdown.Item value="gif" title="GIF" />
        </Form.Dropdown.Section>
      </Form.Dropdown>
      {format === "pdfa" && (
        <Form.Dropdown id="pdfaFormat" title="PDF/A Version" defaultValue="pdfa-2b">
          <Form.Dropdown.Item value="pdfa-1" title="PDF/A-1b" />
          <Form.Dropdown.Item value="pdfa-2b" title="PDF/A-2b" />
          <Form.Dropdown.Item value="pdfa-3b" title="PDF/A-3b" />
        </Form.Dropdown>
      )}
      {isImage && (
        <>
          {hasPages && <Form.TextField id="pageNumbers" title="Pages" defaultValue="all" placeholder="1,3,5-9" />}
          <Form.Dropdown id="singleOrMultiple" title="Output" defaultValue="multiple">
            <Form.Dropdown.Item value="multiple" title="One Image per Page (ZIP)" />
            <Form.Dropdown.Item value="single" title="One Image with All Pages" />
          </Form.Dropdown>
          <Form.Dropdown id="dpi" title="Resolution" defaultValue="300">
            <Form.Dropdown.Item value="72" title="72 DPI" />
            <Form.Dropdown.Item value="150" title="150 DPI" />
            <Form.Dropdown.Item value="300" title="300 DPI" />
          </Form.Dropdown>
          <Form.Dropdown id="colorType" title="Color" defaultValue="color">
            <Form.Dropdown.Item value="color" title="Color" />
            <Form.Dropdown.Item value="greyscale" title="Grayscale" />
            <Form.Dropdown.Item value="blackwhite" title="Black and White" />
          </Form.Dropdown>
        </>
      )}
    </ToolForm>
  );
}

function buildRequest(file: string, values: Values): ToolRequest {
  switch (values.format) {
    case "docx":
    case "odt":
      return pdfToWord(file, values.format);
    case "rtf":
    case "txt":
      return pdfToText(file, values.format);
    case "md":
      return pdfToMarkdown(file);
    case "pdfa":
      return pdfToPdfa(file, values.pdfaFormat ?? "pdfa-2b");
    default:
      return pdfToImages(file, {
        imageFormat: values.format,
        singleOrMultiple: values.singleOrMultiple ?? "multiple",
        colorType: values.colorType ?? "color",
        dpi: Number(values.dpi ?? 300),
        pageNumbers: (values.format === "webp" ? "all" : (values.pageNumbers ?? "all")).replace(/\s/g, ""),
      });
  }
}
