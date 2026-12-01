import { Form } from "@raycast/api";
import { useState } from "react";
import { ToolForm } from "./components/ToolForm";
import { addPassword, removePassword } from "./lib/tools";

type Operation = "add" | "remove";

interface Values extends Form.Values {
  password: string;
  confirmation?: string;
  ownerPassword?: string;
  preventPrinting?: boolean;
  preventModify?: boolean;
  preventExtractContent?: boolean;
  removeAll?: boolean;
}

export default function Command() {
  const [operation, setOperation] = useState<Operation>("add");
  const isAdding = operation === "add";

  return (
    <ToolForm<Values>
      submitTitle={isAdding ? "Protect PDF" : "Unlock PDF"}
      progressTitle={isAdding ? "Protecting PDF" : "Unlocking PDF"}
      validate={(values) => (isAdding ? validateProtection(values) : undefined)}
      buildRequests={(files, values) =>
        files.map((file) =>
          isAdding
            ? addPassword(file, {
                password: values.password,
                ownerPassword: values.ownerPassword ?? "",
                preventPrinting: values.preventPrinting ?? false,
                preventModify: values.preventModify ?? false,
                preventExtractContent: values.preventExtractContent ?? false,
              })
            : removePassword(file, values.password, values.removeAll ?? false),
        )
      }
    >
      <Form.Dropdown
        id="operation"
        title="Operation"
        value={operation}
        onChange={(value) => setOperation(value as Operation)}
      >
        <Form.Dropdown.Item value="add" title="Add a Password" />
        <Form.Dropdown.Item value="remove" title="Remove the Password" />
      </Form.Dropdown>
      <Form.PasswordField
        id="password"
        title={isAdding ? "Password to Open" : "Current Password"}
        info={isAdding ? "Leave empty to only add restrictions." : undefined}
      />
      {!isAdding && (
        <Form.Checkbox
          id="removeAll"
          label="Also remove restrictions"
          info="Enter the permissions password above. Otherwise restrictions such as no printing are kept."
          defaultValue={false}
        />
      )}
      {isAdding && (
        <>
          <Form.PasswordField id="confirmation" title="Confirm Password" />
          <Form.PasswordField
            id="ownerPassword"
            title="Permissions Password"
            info="Needed to change the restrictions below. Must differ from the password to open."
          />
          <Form.Checkbox id="preventPrinting" title="Restrictions" label="Prevent printing" defaultValue={false} />
          <Form.Checkbox id="preventModify" label="Prevent modification" defaultValue={false} />
          <Form.Checkbox id="preventExtractContent" label="Prevent copying content" defaultValue={false} />
        </>
      )}
    </ToolForm>
  );
}

function validateProtection(values: Values): string | undefined {
  const { password, confirmation, ownerPassword } = values;
  const hasRestrictions = values.preventPrinting || values.preventModify || values.preventExtractContent;
  if (!password && !ownerPassword) return "Enter a password";
  if (password !== (confirmation ?? "")) return "The passwords do not match";
  if (hasRestrictions && !ownerPassword) return "Restrictions need a permissions password";
  if (ownerPassword && ownerPassword === password) return "The permissions password must be different";
  return undefined;
}
