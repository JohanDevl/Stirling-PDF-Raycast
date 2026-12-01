import { Form } from "@raycast/api";
import { ToolForm } from "./components/ToolForm";
import { sanitize } from "./lib/tools";

interface Values extends Form.Values {
  removeJavaScript: boolean;
  removeEmbeddedFiles: boolean;
  removeMetadata: boolean;
  removeXMPMetadata: boolean;
  removeLinks: boolean;
  removeFonts: boolean;
}

export default function Command() {
  return (
    <ToolForm<Values>
      submitTitle="Sanitize PDF"
      progressTitle="Sanitizing PDF"
      validate={(values) => (Object.values(pickOptions(values)).some(Boolean) ? undefined : "Choose what to remove")}
      buildRequests={(files, values) => files.map((file) => sanitize(file, pickOptions(values)))}
    >
      <Form.Checkbox id="removeJavaScript" title="Remove" label="JavaScript" defaultValue={true} />
      <Form.Checkbox id="removeEmbeddedFiles" label="Embedded files" defaultValue={true} />
      <Form.Checkbox id="removeMetadata" label="Document metadata" defaultValue={true} />
      <Form.Checkbox id="removeXMPMetadata" label="XMP metadata" defaultValue={true} />
      <Form.Checkbox id="removeLinks" label="Links" defaultValue={false} />
      <Form.Checkbox id="removeFonts" label="Fonts" defaultValue={false} />
    </ToolForm>
  );
}

function pickOptions(values: Values) {
  const { removeJavaScript, removeEmbeddedFiles, removeXMPMetadata, removeMetadata, removeLinks, removeFonts } = values;
  return { removeJavaScript, removeEmbeddedFiles, removeXMPMetadata, removeMetadata, removeLinks, removeFonts };
}
