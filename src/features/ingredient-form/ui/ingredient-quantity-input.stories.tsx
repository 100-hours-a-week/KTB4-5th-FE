import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";

import { IngredientQuantityInput } from "./ingredient-quantity-input";

const meta = {
  title: "features/ingredient-form/IngredientQuantityInput",
  component: IngredientQuantityInput,
  args: {
    id: "quantity",
    name: "quantity",
    value: "",
    describedBy: "quantity-helper",
    invalid: false,
    inputRef: null,
    onValueChange: fn(),
    onBlur: fn(),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <IngredientQuantityInput
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          args.onValueChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof IngredientQuantityInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const NumericKeypadWithFixedUnit: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("textbox")).toHaveAttribute(
      "inputmode",
      "numeric",
    );
    await expect(canvas.getByText("개")).toBeVisible();
  },
};

export const KeepsInvalidInputForHelper: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await userEvent.type(input, "-1.5");
    await expect(input).toHaveValue("-1.5");
  },
};
