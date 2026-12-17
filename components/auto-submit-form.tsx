"use client";

import type { FormHTMLAttributes } from "react";

/**
 * A plain GET form (it works without JavaScript) that also submits itself as soon as a select,
 * radio or checkbox changes. Text fields still wait for Enter or the button.
 */
export function AutoSubmitForm(props: FormHTMLAttributes<HTMLFormElement>) {
  return (
    <form
      {...props}
      onChange={(event) => {
        const target = event.target as unknown as HTMLInputElement;
        if (target.tagName === "SELECT" || target.type === "checkbox" || target.type === "radio") {
          event.currentTarget.requestSubmit();
        }
      }}
    />
  );
}
