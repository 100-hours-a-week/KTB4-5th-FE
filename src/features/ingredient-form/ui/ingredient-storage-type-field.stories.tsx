import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";

import { IngredientStorageTypeField } from "./ingredient-storage-type-field";

const meta = {
  title: "features/ingredient-form/IngredientStorageTypeField",
  component: IngredientStorageTypeField,
  args: {
    name: "storageType",
    value: "REFRIGERATED",
    inputRef: null,
    onValueChange: fn(),
    onBlur: fn(),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <IngredientStorageTypeField
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          args.onValueChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof IngredientStorageTypeField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const TwoChoicesRefrigeratedOrFrozen: Story = {
  play: async ({ canvas }) => {
    const radios = canvas.getAllByRole("radio");
    await expect(radios).toHaveLength(2);
    await expect(canvas.getByRole("radio", { name: "냉장" })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "냉동" })).not.toBeChecked();
  },
};

export const SwitchToFrozen: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "냉동" }));
    await expect(args.onValueChange).toHaveBeenCalledWith("FROZEN");
    await expect(canvas.getByRole("radio", { name: "냉동" })).toBeChecked();
    await expect(canvas.getByRole("radio", { name: "냉장" })).not.toBeChecked();
  },
};
