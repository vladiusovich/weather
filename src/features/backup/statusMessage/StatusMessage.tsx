import UI from "@shared/components/ui";

interface StatusMessageProps {
    kind: "success" | "error";
    children: React.ReactNode;
}

/** A short centered line under an action: "Saved", "Couldn't import"… */
const StatusMessage = ({ kind, children }: StatusMessageProps) => (
    <UI.Typo.Text color={kind === "success" ? "$green10" : "$red10"} text="center" fontSize="$2">
        {children}
    </UI.Typo.Text>
);

export default StatusMessage;
