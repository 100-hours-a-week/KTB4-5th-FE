import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect } from "storybook/test";

import { IngredientRefrigeratorRequiredState } from "./ingredient-refrigerator-required-state";

const meta = {
  title: "entities/ingredient/IngredientRefrigeratorRequiredState",
  component: IngredientRefrigeratorRequiredState,
  parameters: { nextjs: { appDirectory: true } },
} satisfies Meta<typeof IngredientRefrigeratorRequiredState>;

export default meta;

type Story = StoryObj<typeof meta>;

export const RefrigeratorMissing: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByText("페이지를 찾을 수 없어요")).toBeVisible();
    await expect(
      canvas.getByText("주소가 잘못되었거나 더 이상 없는 페이지예요"),
    ).toBeVisible();
    await expect(
      canvas.getByRole("link", { name: "홈으로 가기" }),
    ).toHaveAttribute("href", "/");
  },
};
