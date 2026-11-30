import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent, within } from "storybook/test";

import { IngredientCategoryField } from "./ingredient-category-field";

const meta = {
  title: "features/ingredient-form/IngredientCategoryField",
  component: IngredientCategoryField,
  args: {
    id: "category",
    name: "category",
    value: "VEGETABLE",
    inputRef: null,
    onValueChange: fn(),
    onBlur: fn(),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <IngredientCategoryField
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          args.onValueChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof IngredientCategoryField>;

export default meta;

type Story = StoryObj<typeof meta>;

export const ElevenCategories: Story = {
  play: async ({ canvas }) => {
    const labels = within(canvas.getByRole("combobox"))
      .getAllByRole("option")
      .map((option) => option.textContent);
    await expect(labels).toHaveLength(11);
    await expect(labels.slice(0, 5)).toEqual([
      "채소",
      "과일",
      "육류",
      "수산물",
      "유제품",
    ]);
    await expect(labels).toContain("기타");
  },
};

export const AnyCategoryCanBeChosen: Story = {
  play: async ({ args, canvas }) => {
    await userEvent.selectOptions(canvas.getByRole("combobox"), "기타");
    await expect(args.onValueChange).toHaveBeenCalledWith("OTHER");
  },
};
