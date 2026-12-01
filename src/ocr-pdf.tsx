import { Form } from "@raycast/api";
import { ToolForm } from "./components/ToolForm";
import { ocr } from "./lib/tools";

const LANGUAGES = [
  ["fra", "French"],
  ["eng", "English"],
  ["deu", "German"],
  ["spa", "Spanish"],
  ["ita", "Italian"],
  ["por", "Portuguese"],
  ["nld", "Dutch"],
  ["pol", "Polish"],
  ["rus", "Russian"],
  ["ukr", "Ukrainian"],
  ["ara", "Arabic"],
  ["chi_sim", "Chinese (Simplified)"],
  ["jpn", "Japanese"],
  ["kor", "Korean"],
];

interface Values extends Form.Values {
  languages: string[];
  ocrType: string;
  deskew: boolean;
  rotatePages: boolean;
}

export default function Command() {
  return (
    <ToolForm<Values>
      submitTitle="Run OCR"
      progressTitle="Running OCR"
      validate={({ languages }) => (languages.length > 0 ? undefined : "Choose at least one language")}
      buildRequests={(files, { languages, ocrType, deskew, rotatePages }) =>
        files.map((file) => ocr(file, { languages, ocrType, deskew, rotatePages }))
      }
    >
      <Form.TagPicker
        id="languages"
        title="Languages"
        defaultValue={["fra", "eng"]}
        info="Languages that are not installed on the server are ignored."
      >
        {LANGUAGES.map(([value, title]) => (
          <Form.TagPicker.Item key={value} value={value} title={title} />
        ))}
      </Form.TagPicker>
      <Form.Dropdown id="ocrType" title="Pages" defaultValue="skip-text">
        <Form.Dropdown.Item value="skip-text" title="Only Pages without Text" />
        <Form.Dropdown.Item value="force-ocr" title="Every Page" />
      </Form.Dropdown>
      <Form.Checkbox id="deskew" label="Straighten pages" defaultValue={false} />
      <Form.Checkbox id="rotatePages" label="Correct page orientation" defaultValue={false} />
    </ToolForm>
  );
}
