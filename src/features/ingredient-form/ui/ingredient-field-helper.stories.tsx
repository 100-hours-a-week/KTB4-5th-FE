import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { IngredientFieldHelper } from "./ingredient-field-helper";

const meta = {
  title: "features/ingredient-form/IngredientFieldHelper",
  component: IngredientFieldHelper,
  args: {
    id: "name-helper",
    hint: "1~10자 · 특수문자 불가",
  },
} satisfies Meta<typeof IngredientFieldHelper>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Hint: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("1~10자 · 특수문자 불가")).toBeVisible();
  },
};

export const ErrorReplacesHint: Story = {
  args: { error: "재료 이름을 입력해주세요" },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("재료 이름을 입력해주세요")).toBeVisible();
    await expect(
      canvas.queryByText("1~10자 · 특수문자 불가"),
    ).not.toBeInTheDocument();
  },
};
