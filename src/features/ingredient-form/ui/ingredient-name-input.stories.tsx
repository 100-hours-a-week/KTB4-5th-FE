import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";

import { IngredientNameInput } from "./ingredient-name-input";

const meta = {
  title: "features/ingredient-form/IngredientNameInput",
  component: IngredientNameInput,
  args: {
    id: "name",
    name: "name",
    value: "",
    describedBy: "name-helper",
    invalid: false,
    inputRef: null,
    onValueChange: fn(),
    onBlur: fn(),
  },
  render: function Render(args) {
    const [value, setValue] = useState(args.value);
    return (
      <IngredientNameInput
        {...args}
        value={value}
        onValueChange={(next) => {
          setValue(next);
          args.onValueChange(next);
        }}
      />
    );
  },
} satisfies Meta<typeof IngredientNameInput>;

export default meta;

type Story = StoryObj<typeof meta>;

export const AllowsKoreanEnglishDigits: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await userEvent.type(input, "Milk우유1");
    await expect(input).toHaveValue("Milk우유1");
  },
};

export const BlocksSpecialCharactersAndEmoji: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await userEvent.type(input, "우유!@#🥛");
    await expect(input).toHaveValue("우유");
  },
};

export const LimitsToTenCharacters: Story = {
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox");
    await userEvent.type(input, "가나다라마바사아자차카");
    await expect(input).toHaveValue("가나다라마바사아자차");
  },
};
