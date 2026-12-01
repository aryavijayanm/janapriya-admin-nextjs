import { Input } from "@/components/ui/Input";
import {
    PAYMENT_MODE_MAX_LENGTH,
    PAYMENT_MODE_PLACEHOLDER,
    PAYMENT_MODE_SUGGESTIONS,
} from "@/server/validators/text";

interface PaymentModeInputProps {
    /** Also used for the label's htmlFor and to name the suggestion list. */
    id: string;
    value: string;
    onChange: (value: string) => void;
}

/**
 * "How it was paid": a text box that suggests the usual values as you type
 * (Cash-Office, Cash-Owner, JF, SF...). Anything else can still be typed;
 * picking a suggestion just keeps the spelling the same every time.
 *
 * The suggestions are the browser's own <datalist> -- no library, no
 * JavaScript of ours. One component for all five forms: customer payment,
 * refund, staff Paid / Received entry, Clear salary, accounts book entry.
 */
export function PaymentModeInput({ id, value, onChange }: PaymentModeInputProps) {
    const listId = `${id}-suggestions`;
    return (
        <>
            <Input
                id={id}
                list={listId}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={PAYMENT_MODE_PLACEHOLDER}
                maxLength={PAYMENT_MODE_MAX_LENGTH}
                // The browser's own history would crowd out our suggestions.
                autoComplete="off"
            />
            <datalist id={listId}>
                {PAYMENT_MODE_SUGGESTIONS.map((suggestion) => (
                    <option key={suggestion} value={suggestion} />
                ))}
            </datalist>
        </>
    );
}
