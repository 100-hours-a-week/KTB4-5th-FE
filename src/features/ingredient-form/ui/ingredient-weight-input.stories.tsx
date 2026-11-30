import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { IngredientWeightInput } from "./ingredient-weight-input";

const meta = {
  title: "features/ingredient-form/IngredientWeightInput",
  component: IngredientWeightInput,
  args: {
    id: "weight",
    name: "weight",
    value: "",
    describedBy: "weight-helper",
    invalid: false,
    inputRef: null,
    onValueChange: fn(),
    onBlur: fn(),
    unitName: "weightUnit",
    unitValue: "G",
    unitRef: null,
    onUnitChange: fn(),
    onUnitBlur: fn(),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    const [unit, setUnit] = useState(args.unitValue);
    return (
      <IngredientWeightInput
        {...args}
        value={value}
        unitValue={unit}
        onValueChange={(next) => {
          setValue(next);
          args.onValueChange(next);
        }}
        onUnitChange={(next) => {
          setUnit(next);
          args.onUnitChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof IngredientWeightInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const UnitIsGramOrMilliliterOnly: Story = {
  play: async ({ canvas }) => {
    const options = within(canvas.getByRole("combobox")).getAllByRole("option");
    await expect(options.map((option) => option.textContent)).toEqual([
      "g",
      "ml",
    ]);
  },
};

export const KeepsInvalidInputForHelper: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await userEvent.type(input, "-1.5");
    await expect(input).toHaveValue("-1.5");
  },
};

export const AcceptsLargeGramValue: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await userEvent.type(input, "10000");
    await expect(input).toHaveValue("10000");
  },
};
