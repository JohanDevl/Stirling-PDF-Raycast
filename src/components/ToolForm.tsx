import { Action, ActionPanel, Form, showToast, Toast } from "@raycast/api";
import { useEffect, useState, type ReactNode } from "react";
import { filterFiles, getSelectedFiles, PDF_EXTENSIONS } from "../lib/finder";
import { runRequests } from "../lib/run";
import type { ToolRequest } from "../lib/tools";

interface ToolFormProps<Values extends Form.Values> {
  submitTitle: string;
  progressTitle: string;
  /** Extensions accepted for the files; null when the form takes no file */
  extensions?: string[] | null;
  /** Extensions taken from the Finder selection, when wider than `extensions` */
  selectableExtensions?: string[];
  /** Called once with the Finder selection */
  onSelection?: (files: string[]) => void;
  /** Returns a message when the values are not usable */
  validate?: (values: Values) => string | undefined;
  buildRequests: (files: string[], values: Values) => ToolRequest[];
  children?: ReactNode;
}

/** Form shared by the commands: files from Finder or the picker, options, then one run. */
export function ToolForm<Values extends Form.Values>(props: ToolFormProps<Values>) {
  const { extensions = PDF_EXTENSIONS } = props;
  const [files, setFiles] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    async function loadSelection() {
      const selectable = props.selectableExtensions ?? extensions ?? [];
      const selected = await getSelectedFiles(selectable);
      // A file picked before Finder answers wins.
      setFiles((current) => (current.length > 0 ? current : selected));
      setIsLoading(false);
      props.onSelection?.(selected);
    }
    loadSelection();
  }, []);

  async function handleSubmit(values: Values) {
    const accepted = extensions ? filterFiles(files, extensions) : [];
    const problem =
      extensions && accepted.length === 0
        ? `Choose at least one file (${extensions.join(", ")})`
        : accepted.length < files.length && extensions
          ? `Some files are not supported (${extensions.join(", ")})`
          : props.validate?.(values);
    if (problem) {
      await showToast({ style: Toast.Style.Failure, title: problem });
      return;
    }
    setIsRunning(true);
    try {
      await runRequests(props.progressTitle, props.buildRequests(accepted, values));
    } finally {
      setIsRunning(false);
    }
  }

  return (
    <Form
      isLoading={isLoading || isRunning}
      actions={
        <ActionPanel>
          {!isLoading && !isRunning && <Action.SubmitForm title={props.submitTitle} onSubmit={handleSubmit} />}
        </ActionPanel>
      }
    >
      {extensions && (
        <Form.FilePicker
          id="files"
          title="Files"
          value={files}
          onChange={setFiles}
          allowMultipleSelection
          canChooseDirectories={false}
        />
      )}
      {props.children}
    </Form>
  );
}
